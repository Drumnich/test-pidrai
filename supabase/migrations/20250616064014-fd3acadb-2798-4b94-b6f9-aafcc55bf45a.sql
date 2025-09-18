
-- Add persona column to chat_sessions table to track which Dra personality was used
ALTER TABLE public.chat_sessions 
ADD COLUMN persona text DEFAULT 'original';
