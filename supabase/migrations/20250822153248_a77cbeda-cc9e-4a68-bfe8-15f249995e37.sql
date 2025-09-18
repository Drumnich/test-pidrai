-- Add content column to projects table to store code
ALTER TABLE public.projects 
ADD COLUMN content TEXT DEFAULT '';

-- Add updated_at column to track when project was last modified
ALTER TABLE public.projects 
ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();