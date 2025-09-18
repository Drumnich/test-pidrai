-- === AUTOSAVE & IDEMPOTENCY CORE ===========================================
-- 1) Idempotency for chat & coding messages
alter table public.messages
  add column if not exists request_id uuid;
create unique index if not exists uq_messages_request
  on public.messages(request_id) where request_id is not null;

alter table public.code_messages
  add column if not exists request_id uuid;
create unique index if not exists uq_code_messages_request
  on public.code_messages(request_id) where request_id is not null;

-- (Optional but recommended) Idempotent music prompt inserts
alter table public.songs
  add column if not exists request_id uuid;
create unique index if not exists uq_songs_request
  on public.songs(request_id) where request_id is not null;

-- 2) Drafts table: one row per user + context (chat/coding/music/image)
create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  kind text not null check (kind in ('chat','coding','music','image')),
  context_id uuid not null,              -- chat: session_id, coding: project_id, etc.
  content jsonb not null,                -- { text, code, cursor, language, ... }
  updated_at timestamptz not null default now(),
  unique (user_id, kind, context_id)
);
alter table public.drafts enable row level security;

do $$ begin
  create policy "read my drafts"
  on public.drafts for select
  using (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "insert my drafts"
  on public.drafts for insert
  with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "update my drafts"
  on public.drafts for update
  using (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

-- Optional convenience index
create index if not exists idx_drafts_user_kind_updated
  on public.drafts(user_id, kind, updated_at desc);

-- === UNIFIED USER ACTIVITY VIEW + RPC ======================================
create extension if not exists pgcrypto;

-- Drop & recreate view with security_invoker and correct chat model extraction
drop view if exists public.user_activity cascade;

create or replace view public.user_activity
with (security_invoker = on) as
with latest_coding as (
  select
    p.user_id,
    p.id as project_id,
    p.name,
    p.language,
    coalesce((
      select max(cm.created_at)
      from public.code_messages cm
      where cm.project_id = p.id
    ), p.created_at) as last_activity_at
  from public.projects p
),
coding_rows as (
  select
    lc.user_id,
    'coding:' || lc.project_id::text as id,
    'coding'::text                  as kind,
    lc.name                         as title,
    ('Language: ' || coalesce(lc.language, 'unknown'))::text as preview,
    ('/dra/coding?project=' || lc.project_id::text) as href,
    lc.last_activity_at             as created_at,
    jsonb_build_object('project_id', lc.project_id, 'language', lc.language) as metadata
  from latest_coding lc
),

chat_last as (
  select
    cs.user_id,
    cs.id as session_id,
    coalesce(cs.title, initcap(cs.persona) || ' Chat') as title,
    cs.persona,
    (cs.project ->> 'model') as model,  -- pull from JSON
    greatest(
      coalesce((
        select max(m2.created_at) from public.messages m2 where m2.session_id = cs.id
      ), cs.created_at),
      coalesce(cs.updated_at, cs.created_at)
    ) as last_activity_at,
    (
      select left(coalesce(m.content, ''), 180)
      from public.messages m
      where m.session_id = cs.id
      order by m.created_at desc
      limit 1
    ) as last_preview
  from public.chat_sessions cs
),
chat_rows as (
  select
    cl.user_id,
    'chat:' || cl.session_id::text        as id,
    'chat'::text                          as kind,
    cl.title                              as title,
    coalesce(cl.last_preview, 'Recent chat activity') as preview,
    case when cl.persona = 'pi'
         then '/ai-orchestrator/' || cl.session_id::text
         else '/dra-workspace/' || cl.persona
    end                                    as href,
    cl.last_activity_at                    as created_at,
    jsonb_build_object(
      'session_id', cl.session_id,
      'persona',    cl.persona,
      'model',      nullif(cl.model, '')
    )                                       as metadata
  from chat_last cl
),

music_rows as (
  select
    s.user_id,
    'music:' || s.id::text                as id,
    'music'::text                         as kind,
    coalesce(s.title, 'Generated track')  as title,
    coalesce(left(s.prompt::text, 180), 'Music generation') as preview,
    ('/dra-creative-studio?song=' || s.id::text) as href,
    s.created_at                          as created_at,
    jsonb_build_object('song_id', s.id, 'suno_id', s.suno_id) as metadata
  from public.songs s
)

select user_id, id, kind, title, preview, href, created_at, metadata from coding_rows
union all
select user_id, id, kind, title, preview, href, created_at, metadata from chat_rows
union all
select user_id, id, kind, title, preview, href, created_at, metadata from music_rows
;

-- Covering indexes for view sources (idempotent)
create index if not exists idx_projects_user_created_at
  on public.projects(user_id, created_at desc);
create index if not exists idx_code_messages_project_created_at
  on public.code_messages(project_id, created_at desc);
create index if not exists idx_chat_sessions_user_created_at
  on public.chat_sessions(user_id, created_at desc);
create index if not exists idx_messages_session_created_at
  on public.messages(session_id, created_at desc);
create index if not exists idx_songs_user_created_at
  on public.songs(user_id, created_at desc);

-- RPC for keyset pagination (applies auth.uid())
create or replace function public.get_user_activity(
  p_limit int default 50,
  p_before timestamptz default now()
) returns setof public.user_activity
language sql
stable
as $$
  select *
  from public.user_activity
  where user_id = auth.uid()
    and created_at < p_before
  order by created_at desc
  limit least(coalesce(p_limit, 50), 200);
$$;