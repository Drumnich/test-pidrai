-- Enable required extensions for cron jobs
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create a scheduled job to run finalize-pending-suno-tasks every 5 minutes
-- This acts as a safety net to catch any tasks that weren't processed by callbacks
SELECT cron.schedule(
  'finalize-pending-suno-tasks',
  '*/5 * * * *', -- every 5 minutes
  $$
  SELECT
    net.http_post(
        url:='https://cvxmrgfimsollzuakrfi.supabase.co/functions/v1/finalize-pending-suno-tasks',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN2eG1yZ2ZpbXNvbGx6dWFrcmZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg5NDAxNjYsImV4cCI6MjA2NDUxNjE2Nn0.EPdWuW5-ufH9PYed-4UVleoOz38mN_8mk6aBPc4RjdM"}'::jsonb,
        body:=concat('{"time": "', now(), '", "source": "cron"}')::jsonb
    ) as request_id;
  $$
);