import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY_ASSISTANT');
const MODEL_INLINE = Deno.env.get('MODEL_INLINE') || 'gpt-5-mini-2025-08-07';
const DEBUG = (Deno.env.get('DEBUG_OPENAI_PAYLOADS') || '').toLowerCase() === 'true';

// Validation guard to prevent API misuse
function assertResponsesParams(payload: any) {
  if ('max_completion_tokens' in payload) {
    throw new Error('Use max_output_tokens with Responses API, not max_completion_tokens');
  }
  if ('temperature' in payload) {
    throw new Error('Temperature parameter not supported with newer OpenAI models');
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { code, language, linePrefix, cursorOffset } = await req.json();
    
    if (!OPENAI_API_KEY) {
      console.error('[inline-suggest] Missing OPENAI_API_KEY_ASSISTANT');
      return new Response(JSON.stringify({ error: 'Missing OPENAI_API_KEY_ASSISTANT' }), { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    // Build proper message format for Responses API
    const systemMessage = 'You are a concise coding assistant. Return only the next few characters to complete the current line. Keep it short (max ~40 characters). No explanations.';
    const userMessage = `Language: ${language}\nCursor offset: ${cursorOffset}\nCurrent line prefix: ${linePrefix}\n\nContext:\n${String(code || '').slice(0, 4000)}`;
    
    const payload = {
      model: MODEL_INLINE,
      input: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: userMessage }
      ],
      max_output_tokens: 64,
    };

    // Validate payload before sending
    assertResponsesParams(payload);
    
    if (DEBUG) {
      console.log('[inline-suggest] payload:', JSON.stringify(payload, null, 2).slice(0, 800));
    }

    console.log(`[inline-suggest] Using model: ${MODEL_INLINE}, max_output_tokens: 64`);

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${OPENAI_API_KEY}`, 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[inline-suggest] OpenAI API error:', response.status, errorText);
      return new Response(JSON.stringify({ error: 'OpenAI API error' }), { 
        status: response.status, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    const data = await response.json();
    const suggestion = (data?.output_text || '').trim();

    if (!suggestion) {
      console.warn('[inline-suggest] Empty output_text', { 
        model: MODEL_INLINE, 
        promptLen: userMessage.length, 
        responseKeys: Object.keys(data || {}) 
      });
    }

    console.log(`[inline-suggest] Generated ${suggestion.length} chars for ${language}`);

    return new Response(JSON.stringify({ suggestion }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('[inline-suggest] Error:', e);
    return new Response(JSON.stringify({ error: 'inline-suggest failed' }), { 
      status: 500, 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
  }
});