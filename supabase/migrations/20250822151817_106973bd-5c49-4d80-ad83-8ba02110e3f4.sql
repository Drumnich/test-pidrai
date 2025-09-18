-- Drop the custom password reset tokens table since we're switching to native Supabase auth
DROP TABLE IF EXISTS public.password_reset_tokens;