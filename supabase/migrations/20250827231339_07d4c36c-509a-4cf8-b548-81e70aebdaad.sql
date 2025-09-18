-- Create suno_tasks table
CREATE TABLE IF NOT EXISTS public.suno_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  type TEXT NOT NULL DEFAULT 'GENERATE',
  param JSONB,
  response JSONB,
  error_code TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS suno_tasks_task_idx ON public.suno_tasks(task_id);

-- Create songs table
CREATE TABLE IF NOT EXISTS public.songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  suno_task_id TEXT,
  suno_audio_id TEXT,
  title TEXT,
  cover_url TEXT,
  audio_url TEXT,
  duration_seconds NUMERIC,
  prompt JSONB,
  status TEXT DEFAULT 'PENDING',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS songs_user_idx ON public.songs(user_id);
CREATE INDEX IF NOT EXISTS songs_task_idx ON public.songs(suno_task_id);

-- Enable RLS
ALTER TABLE public.suno_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.songs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for suno_tasks
DROP POLICY IF EXISTS "tasks_owner" ON public.suno_tasks;
CREATE POLICY "tasks_owner" ON public.suno_tasks
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for songs
DROP POLICY IF EXISTS "songs_owner" ON public.songs;
CREATE POLICY "songs_owner" ON public.songs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Create storage bucket for songs
INSERT INTO storage.buckets (id, name, public) 
VALUES ('songs', 'songs', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies
DROP POLICY IF EXISTS "Users can upload their own songs" ON storage.objects;
CREATE POLICY "Users can upload their own songs" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'songs' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users can view their own songs" ON storage.objects;
CREATE POLICY "Users can view their own songs" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'songs' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Songs are publicly readable" ON storage.objects;
CREATE POLICY "Songs are publicly readable" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'songs');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_suno_tasks_updated_at ON public.suno_tasks;
CREATE TRIGGER update_suno_tasks_updated_at
  BEFORE UPDATE ON public.suno_tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_songs_updated_at ON public.songs;
CREATE TRIGGER update_songs_updated_at
  BEFORE UPDATE ON public.songs
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();