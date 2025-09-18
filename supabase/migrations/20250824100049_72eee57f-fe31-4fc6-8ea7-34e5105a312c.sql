-- Add missing columns to songs table for the new structure
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'songs' AND column_name = 'suno_track_id') THEN
    ALTER TABLE public.songs ADD COLUMN suno_track_id TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'songs' AND column_name = 'suno_job_id') THEN
    ALTER TABLE public.songs ADD COLUMN suno_job_id TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'songs' AND column_name = 'cover_url') THEN
    ALTER TABLE public.songs ADD COLUMN cover_url TEXT;
  END IF;
END $$;

-- Now create the unique index
CREATE UNIQUE INDEX IF NOT EXISTS songs_suno_track_id_key ON public.songs(suno_track_id) WHERE suno_track_id IS NOT NULL;