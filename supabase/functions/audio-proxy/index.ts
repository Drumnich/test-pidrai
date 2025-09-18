import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0';
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const allowedOrigins = new Set([
  'https://www.pidrai.com',
  'https://pidrai.com',
  'https://digital-ai-mentor.lovable.app',
]);

// Check for Lovable sandbox domains
function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  
  // Check exact matches first
  if (allowedOrigins.has(origin)) return true;
  
  // Check for Lovable sandbox pattern
  if (origin.match(/^https:\/\/[a-f0-9-]+\.sandbox\.lovable\.dev$/)) {
    return true;
  }
  
  return false;
}

function getCorsHeaders(origin: string | null) {
  if (isAllowedOrigin(origin)) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
    } as const;
  }
  return null;
}

serve(async (req) => {
  const origin = req.headers.get('Origin');
  const cors = getCorsHeaders(origin);
  if (req.method === 'OPTIONS') {
    if (!cors) return new Response('Origin not allowed', { status: 403 });
    return new Response(null, { headers: cors });
  }

  if (!cors) {
    return new Response(JSON.stringify({ error: 'Origin not allowed' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
  const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return new Response(JSON.stringify({ error: 'Missing Supabase env vars' }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await req.json();
    console.log('Audio proxy request body:', body);
    const { audioUrl, songId } = body;
    if (!audioUrl) throw new Error('Audio URL is required');

    // Require authenticated user
    const authHeader = req.headers.get('Authorization') || '';
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    // Allow only audio from our Supabase storage domain
    const allowedHosts = [new URL(SUPABASE_URL).host];
    const target = new URL(audioUrl);
    if (!allowedHosts.includes(target.host)) {
      console.warn('Blocked audio from disallowed host:', target.host);
      return new Response(JSON.stringify({ error: 'Forbidden host' }), {
        status: 403,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    // Fetch audio with basic retry
    console.log('Fetching audio from URL:', audioUrl);
    let audioResponse: Response | undefined;
    let attempt = 1;
    const maxAttempts = 3;
    while (attempt <= maxAttempts) {
      console.log(`Attempt ${attempt} to fetch audio`);
      audioResponse = await fetch(audioUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Accept': 'audio/mpeg,audio/*;q=0.9',
          'Cache-Control': 'no-cache',
        },
        redirect: 'follow',
      });
      console.log(`Response status: ${audioResponse.status}`);
      if (audioResponse.ok) break;
      if (attempt === maxAttempts) {
        console.error(`Failed after ${maxAttempts} attempts with status: ${audioResponse.status}`);
        throw new Error(`Failed after ${maxAttempts}: ${audioResponse.status}`);
      }
      attempt++;
      await new Promise((r) => setTimeout(r, 800));
    }

    const contentType = audioResponse!.headers.get('content-type') || 'audio/mpeg';
    if (!contentType.startsWith('audio/')) {
      return new Response(JSON.stringify({ error: 'Unsupported media type' }), {
        status: 415,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    const contentLength = audioResponse!.headers.get('content-length');
    const maxBytes = 50 * 1024 * 1024; // 50MB
    if (contentLength && parseInt(contentLength) > maxBytes) {
      return new Response(JSON.stringify({ error: 'Payload too large' }), {
        status: 413,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    const audioBuffer = await audioResponse!.arrayBuffer();
    if (audioBuffer.byteLength === 0) {
      throw new Error('Empty audio response from external source');
    }

    return new Response(audioBuffer, {
      headers: {
        ...cors,
        'Content-Type': contentType,
        'Content-Length': audioBuffer.byteLength.toString(),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Content-Disposition',
        'Content-Disposition': `attachment; filename="${songId || 'audio'}.mp3"`,
      },
    });
  } catch (error) {
    console.error('Error in audio-proxy:', error);
    return new Response(JSON.stringify({
      error: (error as Error).message,
      details: 'Failed to proxy audio file'
    }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }
});
