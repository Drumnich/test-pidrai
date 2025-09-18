-- Ensure extension exists (already confirmed, safe to re-run)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- A) Unique constraint for upsert conflict target
ALTER TABLE public.songs
ADD CONSTRAINT songs_user_id_suno_id_key UNIQUE (user_id, suno_id);

-- B) Auto-generate UUIDs when client omits id
ALTER TABLE public.songs
ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- C) Ensure jsonb NOT NULL column has a default object
ALTER TABLE public.songs
ALTER COLUMN prompt SET DEFAULT '{}'::jsonb;