-- Create policy for public read access to generated-files bucket
CREATE POLICY "Public read generated-files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'generated-files');

-- Ensure no anon insert/update/delete policies exist for generated-files
-- (Only the service role should upload via edge functions)