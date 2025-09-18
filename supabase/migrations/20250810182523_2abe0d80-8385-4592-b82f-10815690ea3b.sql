-- Harden policies for subscribers and openai_events to service_role only and keep RLS strict

-- Ensure RLS is enabled (noop if already enabled)
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.openai_events ENABLE ROW LEVEL SECURITY;

-- Drop overly permissive policies if they exist
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'subscribers' AND policyname = 'service role manage subscribers'
  ) THEN
    DROP POLICY "service role manage subscribers" ON public.subscribers;
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'openai_events' AND policyname = 'Service role can manage openai_events'
  ) THEN
    DROP POLICY "Service role can manage openai_events" ON public.openai_events;
  END IF;
END $$;

-- Restrict writes to service_role only using JWT role claim
CREATE POLICY "service role manage subscribers"
ON public.subscribers
FOR ALL
USING ((auth.jwt() ->> 'role') = 'service_role')
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

CREATE POLICY "service role manage openai_events"
ON public.openai_events
FOR ALL
USING ((auth.jwt() ->> 'role') = 'service_role')
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');