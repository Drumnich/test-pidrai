-- 1a) Ensure RLS policies exist for songs table
ALTER TABLE public.songs ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS songs_owner_select ON public.songs;
DROP POLICY IF EXISTS songs_owner_write ON public.songs;
DROP POLICY IF EXISTS songs_owner ON public.songs;

-- Create comprehensive RLS policies for songs
CREATE POLICY "songs_owner_select" ON public.songs
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "songs_owner_insert" ON public.songs
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "songs_owner_update" ON public.songs
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "songs_owner_delete" ON public.songs
FOR DELETE USING (auth.uid() = user_id);