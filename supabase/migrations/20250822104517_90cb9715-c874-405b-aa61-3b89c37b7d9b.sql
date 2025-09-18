-- Grant Pi subscription access to michel.miko.ai@gmail.com with manual override
INSERT INTO public.subscribers (
  email,
  subscribed,
  subscription_tier,
  manual_override,
  chat_usage_limit,
  chat_usage_count,
  subscription_end,
  updated_at
)
VALUES (
  'michel.miko.ai@gmail.com',
  true,
  'orchestrator',
  true,
  500,
  0,
  null,
  now()
)
ON CONFLICT (email) 
DO UPDATE SET
  subscribed = true,
  subscription_tier = 'orchestrator',
  manual_override = true,
  chat_usage_limit = 500,
  chat_usage_count = 0,
  subscription_end = null,
  updated_at = now();