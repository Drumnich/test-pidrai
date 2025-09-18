-- Fix search path for other functions to address security warnings
CREATE OR REPLACE FUNCTION public.update_suno_tasks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public', 'pg_temp';

CREATE OR REPLACE FUNCTION public.set_project_user_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.user_id IS NULL THEN
    NEW.user_id = auth.uid();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public', 'pg_temp';

CREATE OR REPLACE FUNCTION public.cleanup_expired_password_reset_tokens()
RETURNS void AS $$
BEGIN
  DELETE FROM public.password_reset_tokens 
  WHERE expires_at < now() OR used = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public', 'pg_temp';

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public', 'pg_temp';

CREATE OR REPLACE FUNCTION public.get_user_activity(p_limit integer DEFAULT 50, p_before timestamp with time zone DEFAULT now())
RETURNS SETOF user_activity AS $$
  SELECT *
  FROM public.user_activity
  WHERE user_id = auth.uid()
    AND created_at < p_before
  ORDER BY created_at DESC
  LIMIT least(coalesce(p_limit, 50), 200);
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = 'public', 'pg_temp';

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public', 'pg_temp';