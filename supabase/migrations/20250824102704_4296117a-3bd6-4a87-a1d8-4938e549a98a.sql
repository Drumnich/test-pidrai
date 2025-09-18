-- Add error_message column to suno_tasks table for error handling
ALTER TABLE public.suno_tasks ADD COLUMN IF NOT EXISTS error_message text;