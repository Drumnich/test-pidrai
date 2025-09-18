-- Add missing updated_at column to suno_tasks table
ALTER TABLE public.suno_tasks
ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

-- Create function to automatically update the updated_at column
CREATE OR REPLACE FUNCTION public.update_suno_tasks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists and create new one
DROP TRIGGER IF EXISTS set_updated_at ON public.suno_tasks;
CREATE TRIGGER set_updated_at
BEFORE UPDATE ON public.suno_tasks
FOR EACH ROW
EXECUTE PROCEDURE public.update_suno_tasks_updated_at();