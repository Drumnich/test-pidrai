import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Redirect all requests to ai-chat-stream for consistency
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('[ai-chat] Redirecting to ai-chat-stream for:', req.method, req.url);

  // Forward to the streaming endpoint
  const streamUrl = new URL("/functions/v1/ai-chat-stream", req.url).toString();
  
  try {
    return await fetch(streamUrl, {
      method: req.method,
      headers: req.headers,
      body: req.body,
    });
  } catch (error) {
    console.error('[ai-chat] Redirect failed:', error);
    return new Response(
      JSON.stringify({ error: 'Service temporarily unavailable' }), 
      { 
        status: 503, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});