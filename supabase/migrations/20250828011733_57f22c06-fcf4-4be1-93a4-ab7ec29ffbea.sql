-- Add unique constraints for safe upserts (correct syntax)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'suno_tasks_task_id_key'
  ) THEN
    ALTER TABLE public.suno_tasks ADD CONSTRAINT suno_tasks_task_id_key UNIQUE (task_id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'songs_suno_audio_id_key'
  ) THEN
    ALTER TABLE public.songs ADD CONSTRAINT songs_suno_audio_id_key UNIQUE (suno_audio_id);
  END IF;
END $$;