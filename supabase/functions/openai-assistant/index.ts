import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";
import OpenAI from "https://esm.sh/openai@4.65.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY_ASSISTANT');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const openai = new OpenAI({ apiKey: openAIApiKey });

const ASSISTANT_ID = 'asst_Gy5iGeCNyJqAVqnDqAeqXW3R';

serve(async (req) => {
  console.log('🚀 openai-assistant function started');
  
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { projectId, userPrompt, editorCode, language, requestId } = body;
    
    console.log('📝 Payload received:', {
      hasProjectId: !!projectId,
      hasUserPrompt: !!userPrompt,
      hasEditorCode: !!editorCode,
      language,
      requestId
    });

    if (!openAIApiKey) {
      return new Response(JSON.stringify({ error: 'OpenAI API key missing' }), { 
        status: 500, 
        headers: corsHeaders 
      });
    }
    
    if (!userPrompt?.trim()) {
      return new Response(JSON.stringify({ error: 'User prompt is required' }), { 
        status: 400, 
        headers: corsHeaders 
      });
    }

    // Save user message to database (with duplicate handling)
    console.log('💾 Saving user message to database...');
    await saveMessage(projectId, 'user', userPrompt, requestId);

    // Prepare message for OpenAI Assistant
    const userMessage = [
      `User request: ${userPrompt}`,
      language ? `Programming language: ${language}` : undefined,
      editorCode?.trim() ? `Current code:\n\`\`\`${language || 'text'}\n${editorCode}\n\`\`\`` : undefined,
    ].filter(Boolean).join('\n\n');

    console.log('📤 Creating thread and sending to OpenAI Assistant...');
    
    // Create a thread
    const thread = await openai.beta.threads.create();
    console.log('✅ Thread created:', thread.id);

    // Add message to thread
    await openai.beta.threads.messages.create(thread.id, {
      role: 'user',
      content: userMessage,
    });

    // Create run with the specific assistant
    const run = await openai.beta.threads.runs.create(thread.id, {
      assistant_id: ASSISTANT_ID,
    });
    console.log('✅ Run created:', run.id);

    // Poll for completion
    let runStatus = run;
    const maxWaitTime = 180000; // 3 minutes
    const startTime = Date.now();
    
    while (runStatus.status === 'queued' || runStatus.status === 'in_progress') {
      if (Date.now() - startTime > maxWaitTime) {
        throw new Error('Assistant run timed out after 3 minutes');
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
      runStatus = await openai.beta.threads.runs.retrieve(thread.id, run.id);
      console.log('🔄 Run status:', runStatus.status);
    }

    if (runStatus.status === 'failed') {
      console.error('❌ Run failed:', runStatus.last_error);
      throw new Error(`Assistant run failed: ${runStatus.last_error?.message || 'Unknown error'}`);
    }

    if (runStatus.status === 'requires_action') {
      console.error('❌ Run requires action (tools not supported yet)');
      throw new Error('Assistant requires tools which are not yet supported in this implementation');
    }

    if (runStatus.status !== 'completed') {
      throw new Error(`Unexpected run status: ${runStatus.status}`);
    }

    // Get the assistant's messages
    const messages = await openai.beta.threads.messages.list(thread.id, {
      order: 'desc',
      limit: 1,
    });

    const assistantMessage = messages.data[0];
    if (!assistantMessage || assistantMessage.role !== 'assistant') {
      throw new Error('No assistant response found');
    }

    // Extract text content from the message
    const textContent = assistantMessage.content.find(content => content.type === 'text');
    const result = textContent?.text?.value || 'No response generated';
    
    console.log('✅ Assistant response received, length:', result.length);

    // Save assistant response to database
    await saveMessage(projectId, 'assistant', result, requestId);

    return new Response(JSON.stringify({ 
      result,
      requestId 
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    console.error('❌ Function error:', error?.message || error);
    return new Response(JSON.stringify({ 
      error: error?.message || 'Internal server error'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// Helper function

async function saveMessage(projectId: string, role: string, content: any, requestId?: string) {
  try {
    // If requestId is provided, check if it already exists to prevent duplicates
    if (requestId) {
      const { data: existing } = await supabase
        .from('code_messages')
        .select('id')
        .eq('request_id', requestId)
        .limit(1);
      
      if (existing && existing.length > 0) {
        console.log('⚠️ Message with requestId already exists, skipping:', requestId);
        return;
      }
    }

    const { error } = await supabase
      .from('code_messages')
      .insert({
        project_id: projectId,
        role,
        content: typeof content === 'string' ? content : JSON.stringify(content),
        request_id: requestId
      });

    if (error) {
      // Handle duplicate key error gracefully
      if (error.code === '23505' && error.message?.includes('request_id')) {
        console.log('⚠️ Duplicate request_id detected, message already saved');
        return;
      }
      console.error('Failed to save message:', error);
    } else {
      console.log('✅ Message saved successfully');
    }
  } catch (error) {
    console.error('Error saving message:', error);
  }
}
