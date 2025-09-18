import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = new Set([
  "https://www.pidrai.com",
  "https://pidrai.com",
  "https://264ac7f5-c82c-4279-981b-7392a48aab21.lovableproject.com",
  "https://264ac7f5-c82c-4279-981b-7392a48aab21.sandbox.lovable.dev",
  "https://cvxmrgfimsollzuakrfi.supabase.co",
  // Add localhost for development
  "http://localhost:5173",
  "http://localhost:3000",
]);

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY_ASSISTANT');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');

function cors(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const allowed = ALLOWED_ORIGINS.has(origin);
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };
  if (allowed) headers['Access-Control-Allow-Origin'] = origin;
  return { allowed, headers };
}

type AnalysisItem = { line?: number; message: string; patch?: string };
type AnalysisReport = {
  errors: AnalysisItem[];
  warnings: AnalysisItem[];
  suggestions: AnalysisItem[];
  refactoredCode: string;
};

function safeParseJSON(input: string): any {
  try { return JSON.parse(input); } catch (_) {
    const start = input.indexOf('{');
    const end = input.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try { return JSON.parse(input.slice(start, end + 1)); } catch { return null; }
    }
    return null;
  }
}

serve(async (req) => {
  console.log('🚀 codeAnalysis function started');
  console.log('📥 Request method:', req.method);
  console.log('🌐 Request origin:', req.headers.get('Origin'));
  
  const { allowed, headers } = cors(req);
  console.log('✅ CORS allowed:', allowed);
  
  if (req.method === 'OPTIONS') {
    console.log('✋ Handling OPTIONS preflight request');
    return new Response(null, { headers });
  }
  
  if (!allowed) {
    console.log('❌ Origin not allowed:', req.headers.get('Origin'));
    return new Response(JSON.stringify({ error: 'Origin not allowed' }), { status: 403, headers });
  }

  try {
    console.log('🔑 Checking API key availability...');
    if (!OPENAI_API_KEY) {
      console.error('❌ Missing OPENAI_API_KEY_ASSISTANT environment variable');
      return new Response(JSON.stringify({ error: 'Missing OPENAI_API_KEY_ASSISTANT' }), { status: 500, headers });
    }
    console.log('✅ API key is available');

    // Create Supabase client bound to the caller (for RLS)
    const authHeader = req.headers.get('Authorization') || '';
    const supabase = (SUPABASE_URL && SUPABASE_ANON_KEY)
      ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { global: { headers: { Authorization: authHeader } } })
      : null;

    console.log('📦 Parsing request payload...');
    const payload = await req.json();
    console.log('📝 Payload received:', { 
      hasCode: !!payload?.code || !!payload?.editorCode,
      language: payload?.language,
      hasProjectId: !!payload?.projectId,
      hasUserPrompt: !!payload?.userPrompt,
      requestId: payload?.requestId
    });
    
    const incomingCode: string | undefined = payload?.code ?? payload?.editorCode;
    const language: string | undefined = payload?.language;
    const projectId: string | undefined = payload?.projectId;
    const userPrompt: string | undefined = payload?.userPrompt;
    const requestId: string | undefined = payload?.requestId;

    if (!incomingCode || typeof incomingCode !== 'string' || incomingCode.trim().length === 0) {
      console.error('❌ Invalid payload: missing or empty code');
      return new Response(JSON.stringify({ error: 'Invalid payload: code is required' }), { status: 400, headers });
    }
    
    console.log('✅ Code validation passed, length:', incomingCode.length);

    const langHint = language && language !== 'auto' ? `\nTarget language: ${language}` : '';
    const systemPrompt = `You are a precise code review assistant.${langHint}\nAnalyze provided code, identify bugs, complexity issues, and security concerns, suggest refactors, and include concise before/after snippets when helpful.\n\nYou MUST respond with STRICT JSON only, no markdown, no backticks, no prose. Use this schema exactly:\n{\n  "errors": [{ "line": number, "message": string }],\n  "warnings": [{ "line": number, "message": string }],\n  "suggestions": [{ "message": string, "patch"?: string }],\n  "refactoredCode": string\n}`;

    const userPromptForModel = userPrompt
      ? `Analyze the following code in response to the user's prompt and return a JSON report matching the schema. If line numbers are unknown, omit the line field.\n\nUSER PROMPT:\n${userPrompt}\n\nCODE:\n\n${incomingCode}`
      : `Analyze the following code and return a JSON report matching the schema. If line numbers are unknown, omit the line field.\n\nCODE:\n\n${incomingCode}`;

    // Idempotent persistence (if projectId and userPrompt provided)
    let assistantId: string | null = null;
    if (supabase && projectId && userPrompt) {
      console.log('💾 Attempting to save user message to database...');
      // Insert USER message with request_id for dedupe
      const userPayload = { kind: 'prompt', prompt: userPrompt, code: incomingCode, language };
      const { error: insUserErr } = await supabase.from('code_messages').insert({
        project_id: projectId,
        role: 'user',
        content: userPayload as any,
        request_id: requestId,
      } as any);
      
      if (insUserErr && insUserErr.code !== '23505') {
        console.error('❌ Insert user message failed:', insUserErr);
        return new Response(JSON.stringify({ error: insUserErr.message }), { status: 400, headers });
      }
      if (insUserErr && insUserErr.code === '23505') {
        console.log('🔄 Duplicate request detected, skipping reprocessing');
        // Duplicate request: treat as success without reprocessing
        await supabase.from('drafts').delete().eq('kind', 'coding').eq('context_id', projectId);
        return new Response(JSON.stringify({ ok: true, deduped: true }), { status: 200, headers });
      }
      console.log('✅ User message saved successfully');

      // Insert ASSISTANT pending row
      console.log('💭 Creating assistant pending message...');
      const { data: assRows, error: insAiPendingErr } = await supabase
        .from('code_messages')
        .insert({ project_id: projectId, role: 'assistant', content: { status: 'pending' } as any })
        .select('id')
        .limit(1);
      if (insAiPendingErr) {
        console.error('❌ Insert assistant pending failed:', insAiPendingErr);
        return new Response(JSON.stringify({ error: insAiPendingErr.message }), { status: 400, headers });
      }
      assistantId = assRows?.[0]?.id ?? null;
      console.log('✅ Assistant pending message created, ID:', assistantId);
    }

    // Call OpenAI
    console.log('🤖 Calling OpenAI API...');
    console.log('📤 Request model: gpt-4o-mini');
    console.log('📤 Request length:', userPromptForModel.length);
    
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${OPENAI_API_KEY}`,'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        model: 'gpt-4o-mini', 
        input: `${systemPrompt}\n\nUser: ${userPromptForModel}`, 
        temperature: 0.1 
      }),
    });

    console.log('📥 OpenAI response status:', response.status);
    if (!response.ok) {
      const errTxt = await response.text();
      console.error('❌ OpenAI API error:', errTxt);
      return new Response(JSON.stringify({ error: `OpenAI error: ${errTxt}` }), { status: 502, headers });
    }

    console.log('✅ OpenAI response received successfully');
    const data = await response.json();
    const content: string = data?.output?.content ?? '';
    console.log('📝 OpenAI content length:', content.length);

    console.log('🔄 Parsing OpenAI response...');
    const parsed = safeParseJSON(content) as Partial<AnalysisReport> | null;
    console.log('📊 Parsed result:', { 
      hasErrors: !!parsed?.errors,
      hasWarnings: !!parsed?.warnings,
      hasSuggestions: !!parsed?.suggestions,
      hasRefactoredCode: !!parsed?.refactoredCode
    });
    
    const report: AnalysisReport = {
      errors: parsed?.errors && Array.isArray(parsed.errors) ? parsed.errors as AnalysisItem[] : [],
      warnings: parsed?.warnings && Array.isArray(parsed.warnings) ? parsed.warnings as AnalysisItem[] : [],
      suggestions: parsed?.suggestions && Array.isArray(parsed.suggestions) ? parsed.suggestions as AnalysisItem[] : [],
      refactoredCode: typeof parsed?.refactoredCode === 'string' ? parsed!.refactoredCode : '',
    };

    // Update assistant row to final and clear drafts
    if (supabase && assistantId) {
      console.log('💾 Updating assistant message with final result...');
      const { error: updateErr } = await supabase.from('code_messages').update({ content: report as any }).eq('id', assistantId);
      if (updateErr) {
        console.error('❌ Failed to update assistant message:', updateErr);
      } else {
        console.log('✅ Assistant message updated successfully');
      }
    }
    if (supabase && projectId) {
      console.log('🗑️ Clearing drafts...');
      const { error: deleteErr } = await supabase.from('drafts').delete().eq('kind', 'coding').eq('context_id', projectId);
      if (deleteErr) {
        console.error('❌ Failed to clear drafts:', deleteErr);
      } else {
        console.log('✅ Drafts cleared successfully');
      }
    }

    console.log('🎉 codeAnalysis function completed successfully');
    return new Response(JSON.stringify({ report, result: report }), { headers });
  } catch (e) {
    console.error('💥 codeAnalysis fatal error:', e);
    return new Response(JSON.stringify({ error: 'Unexpected error', details: e.message }), { status: 500, headers });
  }
});
