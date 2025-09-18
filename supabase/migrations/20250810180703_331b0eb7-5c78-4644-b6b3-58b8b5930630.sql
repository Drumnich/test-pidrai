-- Security hardening migration
-- 1) Tighten RLS on subscribers (service role manages writes)
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

-- Drop overly permissive policies if they exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='subscribers' AND policyname='update_own_subscription') THEN
    DROP POLICY "update_own_subscription" ON public.subscribers;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='subscribers' AND policyname='insert_subscription') THEN
    DROP POLICY "insert_subscription" ON public.subscribers;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='subscribers' AND policyname='service role manage subscribers') THEN
    DROP POLICY "service role manage subscribers" ON public.subscribers;
  END IF;
END$$;

-- Allow only service_role to manage writes to subscribers
CREATE POLICY "service role manage subscribers"
ON public.subscribers
AS PERMISSIVE
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Keep existing SELECT own policy (select_own_subscription) as-is
-- If it does not exist, create a safe SELECT policy
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' AND tablename='subscribers' AND policyname='select_own_subscription'
  ) THEN
    CREATE POLICY "select_own_subscription"
    ON public.subscribers
    FOR SELECT
    TO authenticated
    USING ((user_id = auth.uid()) OR (email = auth.email()));
  END IF;
END$$;

-- 2) Ensure openai_events is RLS-protected for service role only
ALTER TABLE public.openai_events ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='openai_events' AND policyname='Service role can manage openai_events') THEN
    DROP POLICY "Service role can manage openai_events" ON public.openai_events;
  END IF;
END$$;

CREATE POLICY "Service role can manage openai_events"
ON public.openai_events
AS PERMISSIVE
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 3) Harden SECURITY DEFINER functions with safe search_path
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    email, 
    first_name, 
    last_name,
    employment_status,
    job_title,
    company_name,
    company_size,
    industry,
    years_of_experience,
    age,
    education_level,
    department,
    work_location,
    heard_about_source,
    primary_ai_goal,
    phone,
    linkedin_url,
    website_url,
    timezone,
    preferred_language,
    marketing_consent,
    terms_accepted,
    signup_source,
    referral_code,
    profile_completed
  )
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name',
    NEW.raw_user_meta_data->>'employment_status',
    NEW.raw_user_meta_data->>'job_title',
    NEW.raw_user_meta_data->>'company_name',
    NEW.raw_user_meta_data->>'company_size',
    NEW.raw_user_meta_data->>'industry',
    NEW.raw_user_meta_data->>'years_of_experience',
    NEW.raw_user_meta_data->>'age',
    NEW.raw_user_meta_data->>'education_level',
    NEW.raw_user_meta_data->>'department',
    NEW.raw_user_meta_data->>'work_location',
    NEW.raw_user_meta_data->>'heard_about_source',
    NEW.raw_user_meta_data->>'primary_ai_goal',
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'linkedin_url',
    NEW.raw_user_meta_data->>'website_url',
    NEW.raw_user_meta_data->>'timezone',
    COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'en'),
    COALESCE((NEW.raw_user_meta_data->>'marketing_consent')::BOOLEAN, false),
    COALESCE((NEW.raw_user_meta_data->>'terms_accepted')::BOOLEAN, false),
    NEW.raw_user_meta_data->>'signup_source',
    NEW.raw_user_meta_data->>'referral_code',
    COALESCE((NEW.raw_user_meta_data->>'profile_completed')::BOOLEAN, false)
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_chat_usage(user_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  current_usage INTEGER;
  usage_limit INTEGER;
BEGIN
  SELECT chat_usage_count, chat_usage_limit 
  INTO current_usage, usage_limit
  FROM public.subscribers 
  WHERE email = user_email;
  
  IF current_usage IS NULL THEN
    RETURN false; -- User not found
  END IF;
  
  IF current_usage >= usage_limit THEN
    RETURN false; -- Usage limit exceeded
  END IF;
  
  UPDATE public.subscribers 
  SET chat_usage_count = chat_usage_count + 1
  WHERE email = user_email;
  
  RETURN true;
END;
$$;