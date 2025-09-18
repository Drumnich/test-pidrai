-- Enable pgcrypto UUIDs if not already
create extension if not exists "pgcrypto";

-- PROJECTS: add columns the function expects (non-destructive)
alter table public.projects
  add column if not exists user_id uuid,
  add column if not exists session_id uuid references public.chat_sessions(id) on delete set null,
  add column if not exists title text,
  add column if not exists status text not null default 'draft';

-- If you used `name` previously, backfill `title` once
update public.projects
set title = coalesce(title, name)
where title is null and (select count(*) from information_schema.columns
                         where table_schema='public' and table_name='projects' and column_name='name') > 0;

-- Optional: if projects.user_id is NULL for old rows, backfill from related session
update public.projects p
set user_id = cs.user_id
from public.chat_sessions cs
where p.session_id = cs.id and p.user_id is null;

-- Indexes that help
create index if not exists projects_user_id_idx   on public.projects(user_id);
create index if not exists projects_session_id_idx on public.projects(session_id);

-- PLANS: create table expected by the function
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  steps jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  created_by uuid not null
);

-- Helpful indexes
create index if not exists plans_session_id_idx on public.plans(session_id);
create index if not exists plans_project_id_idx on public.plans(project_id);
create index if not exists plans_created_by_idx on public.plans(created_by);
create index if not exists plans_created_at_idx on public.plans(created_at);
create index if not exists plans_steps_gin      on public.plans using gin(steps);

-- RLS
alter table public.plans enable row level security;
alter table public.projects enable row level security;

-- Plans policies (owner = created_by)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='plans' and policyname='plans_select_own') then
    create policy plans_select_own on public.plans
      for select using (created_by = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='plans' and policyname='plans_insert_own') then
    create policy plans_insert_own on public.plans
      for insert with check (created_by = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='plans' and policyname='plans_update_own') then
    create policy plans_update_own on public.plans
      for update using (created_by = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='plans' and policyname='plans_delete_own') then
    create policy plans_delete_own on public.plans
      for delete using (created_by = auth.uid());
  end if;
end$$;

-- Projects policies (owner = user_id)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='projects' and policyname='projects_select_own') then
    create policy projects_select_own on public.projects
      for select using (user_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='projects' and policyname='projects_cud_own') then
    create policy projects_cud_own on public.projects
      for all using (user_id = auth.uid()) with check (user_id = auth.uid());
  end if;
end$$;