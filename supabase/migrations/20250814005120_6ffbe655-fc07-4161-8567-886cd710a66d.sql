-- Add job_id column to suno_tasks table to separate our task ID from Suno's job ID
ALTER TABLE public.suno_tasks 
ADD COLUMN job_id TEXT;

-- Create index for efficient job_id lookups
CREATE INDEX idx_suno_tasks_job_id ON public.suno_tasks(job_id);

-- Update existing rows to use suno_id as job_id for backwards compatibility
UPDATE public.suno_tasks 
SET job_id = suno_id 
WHERE job_id IS NULL;