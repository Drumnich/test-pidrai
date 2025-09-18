-- Migrate code_messages.content to jsonb and add FK to projects
-- 1) Safely convert content column to jsonb
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'code_messages' AND column_name = 'content'
  ) THEN
    BEGIN
      EXECUTE $$
        ALTER TABLE public.code_messages
        ALTER COLUMN content TYPE jsonb
        USING (
          CASE
            WHEN pg_typeof(content) = 'jsonb'::regtype THEN content
            WHEN (content IS NULL) THEN NULL
            ELSE (
              CASE
                WHEN (content)::text LIKE '{%' OR (content)::text LIKE '[%'
                THEN (content)::jsonb
                ELSE to_jsonb(content)
              END
            )
          END
        );
      $$;
    EXCEPTION WHEN others THEN
      -- If direct cast fails, try plain cast
      EXECUTE $$
        ALTER TABLE public.code_messages
        ALTER COLUMN content TYPE jsonb USING (content::jsonb)
      $$;
    END;
  END IF;
END $$;

-- 2) Add foreign key to projects(id) with ON DELETE CASCADE if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'code_messages_project_id_fkey'
  ) THEN
    ALTER TABLE public.code_messages
    ADD CONSTRAINT code_messages_project_id_fkey
    FOREIGN KEY (project_id)
    REFERENCES public.projects (id)
    ON DELETE CASCADE;
  END IF;
END $$;

-- 3) Helpful index for realtime queries
CREATE INDEX IF NOT EXISTS idx_code_messages_project_created_at
  ON public.code_messages (project_id, created_at);
