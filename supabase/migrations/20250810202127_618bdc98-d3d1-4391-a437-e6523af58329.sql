-- Surgical fix: preserve original view shape; set security_invoker; ensure chat_last.model extracts from cs.project->>'model'

CREATE OR REPLACE VIEW public.user_activity
WITH (security_invoker = on) AS
WITH latest_coding AS (
  SELECT
    p.user_id,
    p.id AS project_id,
    p.name,
    p.language,
    COALESCE((SELECT max(cm.created_at) FROM code_messages cm WHERE cm.project_id = p.id), p.created_at) AS last_activity_at
  FROM projects p
), coding_rows AS (
  SELECT
    lc.user_id,
    'coding:'::text || lc.project_id::text AS id,
    'coding'::text AS kind,
    lc.name AS title,
    'Language: '::text || COALESCE(lc.language, 'unknown'::text) AS preview,
    '/dra/coding?project='::text || lc.project_id::text AS href,
    lc.last_activity_at AS created_at,
    jsonb_build_object('project_id', lc.project_id, 'language', lc.language) AS metadata
  FROM latest_coding lc
), chat_last AS (
  SELECT
    cs.user_id,
    cs.id AS session_id,
    COALESCE(cs.title, initcap(cs.persona) || ' Chat'::text) AS title,
    cs.persona,
    (cs.project ->> 'model') AS model,
    GREATEST(
      COALESCE((SELECT max(m2.created_at) FROM messages m2 WHERE m2.session_id = cs.id), cs.created_at),
      COALESCE(cs.updated_at, cs.created_at)
    ) AS last_activity_at,
    (
      SELECT left(COALESCE(m.content, ''::text), 180)
      FROM messages m
      WHERE m.session_id = cs.id
      ORDER BY m.created_at DESC
      LIMIT 1
    ) AS last_preview
  FROM chat_sessions cs
), chat_rows AS (
  SELECT
    cl.user_id,
    'chat:'::text || cl.session_id::text AS id,
    'chat'::text AS kind,
    cl.title,
    COALESCE(cl.last_preview, 'Recent chat activity'::text) AS preview,
    CASE
      WHEN cl.persona = 'pi'::text THEN '/ai-orchestrator/'::text || cl.session_id::text
      ELSE '/dra-workspace/'::text || cl.persona
    END AS href,
    cl.last_activity_at AS created_at,
    jsonb_build_object(
      'session_id', cl.session_id,
      'persona', cl.persona,
      'model', NULLIF(cl.model, ''::text)
    ) AS metadata
  FROM chat_last cl
), music_rows AS (
  SELECT
    s.user_id,
    'music:'::text || s.id::text AS id,
    'music'::text AS kind,
    COALESCE(s.title, 'Generated track'::text) AS title,
    COALESCE(left(s.prompt::text, 180), 'Music generation'::text) AS preview,
    '/dra-creative-studio?song='::text || s.id::text AS href,
    s.created_at,
    jsonb_build_object('song_id', s.id, 'suno_id', s.suno_id) AS metadata
  FROM songs s
)
SELECT user_id, id, kind, title, preview, href, created_at, metadata FROM coding_rows
UNION ALL
SELECT user_id, id, kind, title, preview, href, created_at, metadata FROM chat_rows
UNION ALL
SELECT user_id, id, kind, title, preview, href, created_at, metadata FROM music_rows;