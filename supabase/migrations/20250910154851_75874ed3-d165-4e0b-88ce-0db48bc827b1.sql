-- Update admin@pidrai.com to have full access to all features
UPDATE public.subscribers 
SET 
  subscription_tier = 'all-pidrai',
  subscribed = true,
  manual_override = true,
  chat_usage_limit = 999999,
  updated_at = now()
WHERE email = 'admin@pidrai.com';

-- Insert record if it doesn't exist
INSERT INTO public.subscribers (
  email,
  subscription_tier,
  subscribed,
  manual_override,
  chat_usage_limit,
  chat_usage_count,
  created_at,
  updated_at
) 
SELECT 
  'admin@pidrai.com',
  'all-pidrai',
  true,
  true,
  999999,
  0,
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM public.subscribers WHERE email = 'admin@pidrai.com'
);