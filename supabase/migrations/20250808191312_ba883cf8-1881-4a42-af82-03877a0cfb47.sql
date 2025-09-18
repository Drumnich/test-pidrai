-- Ensure stable search_path for newly created trigger function
ALTER FUNCTION public.set_project_user_id() SET search_path = public;