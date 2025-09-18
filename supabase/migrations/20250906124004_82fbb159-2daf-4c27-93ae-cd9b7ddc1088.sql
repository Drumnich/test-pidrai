-- Add correlation_id column to plans table for idempotency
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS correlation_id TEXT;

-- Create unique index on correlation_id for server-side idempotency
CREATE UNIQUE INDEX IF NOT EXISTS plans_correlation_unique
  ON public.plans (correlation_id)
  WHERE correlation_id IS NOT NULL;