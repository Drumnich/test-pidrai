-- Add prompt field to songs table to store original generation parameters
ALTER TABLE public.songs ADD COLUMN IF NOT EXISTS prompt TEXT;
ALTER TABLE public.songs ADD COLUMN IF NOT EXISTS generation_params JSONB;