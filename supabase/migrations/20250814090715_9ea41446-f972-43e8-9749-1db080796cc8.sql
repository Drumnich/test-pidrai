-- Clean up stuck PENDING tasks that are older than 1 hour
UPDATE suno_tasks 
SET status = 'FAILED', updated_at = now()
WHERE status = 'PENDING' 
AND created_at < now() - interval '1 hour';