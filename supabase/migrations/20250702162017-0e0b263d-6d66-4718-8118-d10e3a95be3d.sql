-- Create storage bucket for generated files
INSERT INTO storage.buckets (id, name, public) VALUES ('generated-files', 'generated-files', true);

-- Create storage policies for generated files
CREATE POLICY "Allow public access to generated files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'generated-files');

CREATE POLICY "Allow authenticated users to upload generated files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'generated-files' AND auth.uid() IS NOT NULL);

CREATE POLICY "Allow users to update their generated files" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'generated-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Allow users to delete their generated files" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'generated-files' AND auth.uid()::text = (storage.foldername(name))[1]);