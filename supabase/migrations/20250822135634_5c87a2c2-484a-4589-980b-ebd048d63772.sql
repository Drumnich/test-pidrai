-- Fix the search path security warning for the cleanup function
DROP FUNCTION IF EXISTS public.cleanup_expired_password_reset_tokens();

CREATE OR REPLACE FUNCTION public.cleanup_expired_password_reset_tokens()
RETURNS void 
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $$
BEGIN
  DELETE FROM public.password_reset_tokens 
  WHERE expires_at < now() OR used = true;
END;
$$;