-- Add blocked column to subscribers table for better user management
ALTER TABLE public.subscribers 
ADD COLUMN blocked boolean NOT NULL DEFAULT false;

-- Create index for better performance on blocked status queries
CREATE INDEX idx_subscribers_blocked ON public.subscribers(blocked);

-- Block the specific subscriber azizbekave25@gmail.com
UPDATE public.subscribers 
SET 
  blocked = true,
  chat_usage_limit = 0,
  manual_override = true,
  updated_at = now()
WHERE email = 'azizbekave25@gmail.com';

-- Update RLS policy to prevent blocked users from accessing their subscription data
DROP POLICY IF EXISTS "select_own_subscription" ON public.subscribers;

CREATE POLICY "select_own_subscription" 
ON public.subscribers 
FOR SELECT 
USING (
  ((user_id = auth.uid()) OR (email = auth.email())) 
  AND blocked = false
);