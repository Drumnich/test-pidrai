-- Clean up the stuck task that's causing issues
UPDATE suno_tasks 
SET status = 'FAILED', updated_at = now()
WHERE id = 'ea325618dad376d9100ea68aadf3803e' 
AND status = 'PROCESSING';