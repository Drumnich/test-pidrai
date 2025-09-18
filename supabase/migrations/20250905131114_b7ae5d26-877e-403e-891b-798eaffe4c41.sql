-- Enable pgcrypto for UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1) chat_sessions: add project_id FK (non-destructive)
ALTER TABLE public.chat_sessions
  ADD COLUMN IF NOT EXISTS project_id uuid;

-- Add constraint with proper PostgreSQL syntax
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'chat_sessions_project_id_fkey' 
    AND table_name = 'chat_sessions'
  ) THEN
    ALTER TABLE public.chat_sessions
      ADD CONSTRAINT chat_sessions_project_id_fkey
      FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE SET NULL;
  END IF;
END$$;

-- 2) projects: add fields the function expects
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS session_id uuid,
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'draft';

-- If your projects already have name, copy it into title once
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema='public' AND table_name='projects' AND column_name='name') THEN
    UPDATE public.projects SET title = COALESCE(title, name) WHERE title IS NULL;
  END IF;
END$$;

-- 3) Create indexes for performance
CREATE INDEX IF NOT EXISTS projects_user_id_idx ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS projects_session_id_idx ON public.projects(session_id);
CREATE INDEX IF NOT EXISTS chat_sessions_project_id_idx ON public.chat_sessions(project_id);

-- 4) Set up comprehensive RLS policies
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;

-- Projects policies
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='projects_select_own' AND tablename='projects') THEN
    CREATE POLICY projects_select_own ON public.projects FOR SELECT USING (user_id = auth.uid());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='projects_cud_own' AND tablename='projects') THEN
    CREATE POLICY projects_cud_own ON public.projects FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
  END IF;
END$$;

-- Chat sessions policies  
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='chat_sessions_update_own' AND tablename='chat_sessions') THEN
    CREATE POLICY chat_sessions_update_own ON public.chat_sessions
      FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
  END IF;
END$$;