-- Grant Pidra Orchestrator access to alexandrasayegh@icloud.com
INSERT INTO public.subscribers (
  email,
  subscribed,
  subscription_tier,
  manual_override,
  chat_usage_limit,
  chat_usage_count,
  chat_usage_reset_date,
  created_at,
  updated_at
) VALUES (
  'alexandrasayegh@icloud.com',
  true,
  'orchestrator',
  true,
  1000,
  0,
  date_trunc('month', now()) + interval '1 month',
  now(),
  now()
) ON CONFLICT (email) DO UPDATE SET
  subscribed = true,
  subscription_tier = 'orchestrator',
  manual_override = true,
  chat_usage_limit = 1000,
  updated_at = now();