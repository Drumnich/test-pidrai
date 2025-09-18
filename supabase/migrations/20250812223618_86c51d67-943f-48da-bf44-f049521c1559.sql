
-- Create table to track idempotent Suno jobs
create table if not exists public.suno_jobs (
  job_id text primary key,
  client_request_id uuid unique,
  user_id uuid not null,
  status text not null default 'queued',
  payload jsonb,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS
alter table public.suno_jobs enable row level security;

-- Users can view their own jobs
create policy "Users can view their own suno_jobs"
  on public.suno_jobs
  for select
  using (auth.uid() = user_id);

-- Service role can manage suno_jobs (optional; service_role bypasses RLS, but this is explicit)
create policy "Service role can manage suno_jobs"
  on public.suno_jobs
  as permissive
  for all
  using ((auth.jwt() ->> 'role') = 'service_role')
  with check ((auth.jwt() ->> 'role') = 'service_role');

-- Maintain updated_at automatically
drop trigger if exists trg_suno_jobs_updated_at on public.suno_jobs;
create trigger trg_suno_jobs_updated_at
  before update on public.suno_jobs
  for each row
  execute function public.handle_updated_at();

-- Helpful indexes
create index if not exists idx_suno_jobs_client_request_id on public.suno_jobs (client_request_id);
create index if not exists idx_suno_jobs_user_id on public.suno_jobs (user_id);
