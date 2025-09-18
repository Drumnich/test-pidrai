UPDATE subscribers 
SET 
  subscription_tier = 'orchestrator',
  subscribed = true,
  chat_usage_limit = 500,
  subscription_end = '2026-01-01 00:00:00+00',
  updated_at = NOW()
WHERE email = 'cbosquin@gmail.com';