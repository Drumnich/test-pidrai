-- Add status column to messages table for tracking completion state
ALTER TABLE public.messages 
ADD COLUMN status text DEFAULT 'completed';

-- Add retry_count column to track retry attempts
ALTER TABLE public.messages 
ADD COLUMN retry_count integer DEFAULT 0;

-- Add error_details column for storing error information
ALTER TABLE public.messages 
ADD COLUMN error_details jsonb;

-- Add index on status for querying failed messages
CREATE INDEX idx_messages_status ON public.messages(status) WHERE status != 'completed';

-- Update existing messages to have completed status
UPDATE public.messages SET status = 'completed' WHERE status IS NULL;