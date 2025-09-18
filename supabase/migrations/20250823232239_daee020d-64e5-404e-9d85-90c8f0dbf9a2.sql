-- Create unique index for song deduplication if it doesn't exist
CREATE UNIQUE INDEX IF NOT EXISTS uniq_songs_user_suno
  ON public.songs (user_id, suno_id) WHERE suno_id IS NOT NULL;