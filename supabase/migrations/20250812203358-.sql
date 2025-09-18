-- 1) Add manual override flag to subscribers
ALTER TABLE public.subscribers
ADD COLUMN IF NOT EXISTS manual_override boolean NOT NULL DEFAULT false;

-- 2) Upsert the requested subscriber with manual override, highest tier, unlimited chat
INSERT INTO public.subscribers (
  email,
  subscribed,
  subscription_tier,
  subscription_end,
  chat_usage_limit,
  chat_usage_count,
  manual_override,
  updated_at
) VALUES (
  'drumnich@gmail.com',
  true,
  'orchestrator',
  NULL,
  2147483647,
  0,
  true,
  now()
)
ON CONFLICT (email) DO UPDATE SET
  subscribed = EXCLUDED.subscribed,
  subscription_tier = EXCLUDED.subscription_tier,
  subscription_end = EXCLUDED.subscription_end,
  chat_usage_limit = EXCLUDED.chat_usage_limit,
  manual_override = true,
  updated_at = now();