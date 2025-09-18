-- Add audio_path column to songs table
ALTER TABLE songs ADD COLUMN IF NOT EXISTS audio_path TEXT;

-- Migrate existing audio_url to audio_path, removing host and bucket prefix
UPDATE songs 
SET audio_path = regexp_replace(
  audio_url,
  '^https?://[^/]+/storage/v1/object/(public|sign)/[^/]+/',
  ''
)
WHERE audio_path IS NULL AND audio_url IS NOT NULL;

-- Fix any double "songs/songs/" paths
UPDATE songs 
SET audio_path = regexp_replace(audio_path, '(^|/)songs/songs/', '\1songs/')
WHERE audio_path LIKE '%songs/songs/%';