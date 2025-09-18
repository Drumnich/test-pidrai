-- Add parent_message_id column to messages table for threaded replies
ALTER TABLE public.messages 
ADD COLUMN parent_message_id uuid REFERENCES public.messages(id) ON DELETE CASCADE;

-- Add index for better performance when querying threaded messages
CREATE INDEX idx_messages_parent_message_id ON public.messages(parent_message_id);

-- Add index for querying messages by session and parent for thread reconstruction
CREATE INDEX idx_messages_session_parent ON public.messages(session_id, parent_message_id);