-- Add model column to chat_sessions for model persistence
ALTER TABLE public.chat_sessions
ADD COLUMN IF NOT EXISTS model text DEFAULT 'gpt-4o-mini';

-- No changes to RLS needed; existing policies still apply.
