-- Harden function search_path across public functions
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_suno_tasks_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_project_user_id()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.user_id IS NULL THEN
    NEW.user_id := auth.uid();
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.reset_monthly_chat_usage()
RETURNS void
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE public.subscribers 
  SET 
    chat_usage_count = 0,
    chat_usage_reset_date = date_trunc('month', now()) + interval '1 month'
  WHERE chat_usage_reset_date <= now();
END;
$$;

CREATE OR REPLACE FUNCTION public.get_user_activity(p_limit integer DEFAULT 50, p_before timestamp with time zone DEFAULT now())
RETURNS SETOF user_activity
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
  select *
  from public.user_activity
  where user_id = auth.uid()
    and created_at < p_before
  order by created_at desc
  limit least(coalesce(p_limit, 50), 200);
$$;