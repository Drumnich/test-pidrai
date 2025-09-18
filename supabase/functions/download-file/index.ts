import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('Authorization header required');
    }

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      throw new Error('Invalid authentication');
    }

    const url = new URL(req.url);
    const fileId = url.searchParams.get('fileId');

    if (!fileId) {
      throw new Error('fileId parameter required');
    }

    // Get file metadata from database
    const { data: fileRecord, error: dbError } = await supabaseClient
      .from('user_files')
      .select('*')
      .eq('id', fileId)
      .eq('user_id', user.id)
      .single();

    if (dbError || !fileRecord) {
      throw new Error('File not found or access denied');
    }

    // Generate signed URL for download
    const { data: signedUrl, error: urlError } = await supabaseClient.storage
      .from('user-files')
      .createSignedUrl(fileRecord.storage_path, 3600, {
        download: true,
        transform: {
          width: undefined,
          height: undefined
        }
      });

    if (urlError) {
      throw new Error(`Failed to generate download URL: ${urlError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        downloadUrl: signedUrl.signedUrl,
        filename: fileRecord.filename,
        contentType: fileRecord.content_type,
        fileSize: fileRecord.file_size
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error) {
    console.error('Download error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      }
    );
  }
});