-- songs table with proper structure
CREATE TABLE IF NOT EXISTS public.songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled',
  audio_url TEXT NOT NULL,
  album_cover TEXT,
  suno_id TEXT,         -- external id; may be null for manual uploads
  request_id TEXT,      -- optional correlation id
  duration NUMERIC,     -- seconds
  prompt JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- keep updated_at fresh
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_songs_updated ON public.songs;
CREATE TRIGGER trg_songs_updated
BEFORE UPDATE ON public.songs
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Idempotency indexes (avoid duplicates if realtime + polling both fire)
CREATE UNIQUE INDEX IF NOT EXISTS uniq_songs_user_suno
  ON public.songs (user_id, suno_id)
  WHERE suno_id IS NOT NULL;

-- Optional: also dedupe by (user, request_id) if you use it
CREATE UNIQUE INDEX IF NOT EXISTS uniq_songs_user_request
  ON public.songs (user_id, request_id)
  WHERE request_id IS NOT NULL;

-- RLS (owner-only)
ALTER TABLE public.songs ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "songs_read_own" ON public.songs;
DROP POLICY IF EXISTS "songs_insert_own" ON public.songs;
DROP POLICY IF EXISTS "songs_update_own" ON public.songs;
DROP POLICY IF EXISTS "songs_delete_own" ON public.songs;

-- Read your own songs
CREATE POLICY "songs_read_own"
  ON public.songs FOR SELECT
  USING (auth.uid() = user_id);

-- Insert your own songs
CREATE POLICY "songs_insert_own"
  ON public.songs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Update your own songs
CREATE POLICY "songs_update_own"
  ON public.songs FOR UPDATE
  USING (auth.uid() = user_id);

-- Delete your own songs
CREATE POLICY "songs_delete_own"
  ON public.songs FOR DELETE
  USING (auth.uid() = user_id);