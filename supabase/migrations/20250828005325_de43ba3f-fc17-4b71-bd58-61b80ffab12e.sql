-- Unique keys for upserts to ensure proper conflict resolution
ALTER TABLE public.suno_tasks
  ADD CONSTRAINT suno_tasks_task_id_key UNIQUE (task_id);

ALTER TABLE public.songs
  ADD CONSTRAINT songs_suno_audio_id_key UNIQUE (suno_audio_id);