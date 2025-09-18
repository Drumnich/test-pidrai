import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UploadRequest {
  filename: string;
  contentType: string;
  fileData: string; // base64 encoded
}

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

    const { filename, contentType, fileData }: UploadRequest = await req.json();

    // Validate file type
    const allowedTypes = ['text/csv', 'application/pdf'];
    if (!allowedTypes.includes(contentType)) {
      throw new Error('Only CSV and PDF files are allowed');
    }

    // Decode base64 file data
    const fileBuffer = new Uint8Array(
      atob(fileData)
        .split('')
        .map(char => char.charCodeAt(0))
    );

    // Validate file size (25MB limit)
    const maxSize = 25 * 1024 * 1024; // 25MB
    if (fileBuffer.length > maxSize) {
      throw new Error('File size exceeds 25MB limit');
    }

    // Generate storage path
    const timestamp = Date.now();
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storagePath = `${user.id}/${timestamp}-${sanitizedFilename}`;

    // Upload to storage
    const { data: uploadData, error: uploadError } = await supabaseClient.storage
      .from('user-files')
      .upload(storagePath, fileBuffer, {
        contentType,
        upsert: false
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // Generate preview data based on file type
    let previewData = null;
    if (contentType === 'text/csv') {
      const csvText = new TextDecoder().decode(fileBuffer);
      const lines = csvText.split('\n').slice(0, 21); // First 20 rows + header
      const rows = lines.map(line => line.split(',').map(cell => cell.trim()));
      previewData = { type: 'csv', rows, totalLines: csvText.split('\n').length };
    } else if (contentType === 'application/pdf') {
      // For PDF, we'll just store basic info for now
      // In a production environment, you'd use a PDF parser
      previewData = { type: 'pdf', pageCount: 1, extractedText: 'PDF preview not available' };
    }

    // Save file metadata to database
    const { data: fileRecord, error: dbError } = await supabaseClient
      .from('user_files')
      .insert({
        user_id: user.id,
        filename,
        content_type: contentType,
        file_size: fileBuffer.length,
        storage_path: storagePath,
        preview_data: previewData
      })
      .select()
      .single();

    if (dbError) {
      // Clean up uploaded file if database insert fails
      await supabaseClient.storage.from('user-files').remove([storagePath]);
      throw new Error(`Database error: ${dbError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        fileId: fileRecord.id,
        filename: fileRecord.filename,
        contentType: fileRecord.content_type,
        fileSize: fileRecord.file_size,
        previewData: fileRecord.preview_data
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error) {
    console.error('Upload error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      }
    );
  }
});