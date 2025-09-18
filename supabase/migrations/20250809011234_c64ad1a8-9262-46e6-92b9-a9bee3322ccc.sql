-- Convert code_messages.content to jsonb without losing existing text
ALTER TABLE public.code_messages
ALTER COLUMN content TYPE jsonb
USING (
  CASE
    WHEN content IS NULL THEN NULL
    WHEN btrim(content) LIKE '{%' OR btrim(content) LIKE '[%'
      THEN content::jsonb
    ELSE to_jsonb(content)
  END
);

-- Add FK to projects on project_id if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'code_messages_project_id_fkey'
  ) THEN
    ALTER TABLE public.code_messages
    ADD CONSTRAINT code_messages_project_id_fkey
    FOREIGN KEY (project_id)
    REFERENCES public.projects (id)
    ON DELETE CASCADE;
  END IF;
END $$;

-- Helpful index for queries
CREATE INDEX IF NOT EXISTS idx_code_messages_project_created_at
  ON public.code_messages (project_id, created_at);
