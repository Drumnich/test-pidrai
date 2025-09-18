-- Add email column to password_reset_tokens if it doesn't exist
-- and make user_id nullable since we're using email for lookup

ALTER TABLE password_reset_tokens 
ADD COLUMN IF NOT EXISTS email text;

-- Make user_id nullable since we'll lookup by email
ALTER TABLE password_reset_tokens 
ALTER COLUMN user_id DROP NOT NULL;