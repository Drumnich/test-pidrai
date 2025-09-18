UPDATE subscribers 
SET 
  subscription_end = '2026-01-01 00:00:00+00',
  chat_usage_count = 0,
  updated_at = NOW()
WHERE email = 'alexandrasayegh@icloud.com';