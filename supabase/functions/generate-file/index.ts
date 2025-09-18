import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GenerateFileRequest {
  content: string;
  filename: string;
  contentType: string;
  userId: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content, filename, contentType, userId }: GenerateFileRequest = await req.json();

    console.log('Generating file:', { filename, contentType, userId });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Create file path with user ID folder
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filePath = `${userId}/${timestamp}-${filename}`;

    // Convert content to Uint8Array based on content type
    let fileData: Uint8Array;
    if (contentType.includes('text/') || contentType.includes('application/json')) {
      fileData = new TextEncoder().encode(content);
    } else {
      // For other types, assume content is already properly formatted
      fileData = new TextEncoder().encode(content);
    }

    // Upload file to storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('generated-files')
      .upload(filePath, fileData, {
        contentType,
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw new Error(`Failed to upload file: ${uploadError.message}`);
    }

    // Get public URL for the uploaded file
    const { data: urlData } = supabase.storage
      .from('generated-files')
      .getPublicUrl(filePath);

    console.log('File uploaded successfully:', { path: filePath, url: urlData.publicUrl });

    return new Response(JSON.stringify({
      success: true,
      downloadUrl: urlData.publicUrl,
      filename,
      filePath
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in generate-file function:', error);
    
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});