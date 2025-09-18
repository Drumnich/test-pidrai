-- Add performance indexes for chat_sessions queries
CREATE INDEX IF NOT EXISTS chat_sessions_user_id_persona_idx ON chat_sessions (user_id, persona);
CREATE INDEX IF NOT EXISTS chat_sessions_user_id_updated_at_idx ON chat_sessions (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS chat_sessions_user_id_starred_idx ON chat_sessions (user_id, starred DESC, updated_at DESC);

-- Add performance indexes for messages queries  
CREATE INDEX IF NOT EXISTS messages_session_id_created_at_idx ON messages (session_id, created_at);
CREATE INDEX IF NOT EXISTS messages_user_id_created_at_idx ON messages (user_id, created_at);

-- Optional: Create RPC function for atomic session creation
CREATE OR REPLACE FUNCTION create_or_get_session_id(p_user_id uuid, p_persona text DEFAULT 'pi')
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE 
  session_id uuid;
BEGIN
  -- Try to find existing active session
  SELECT id INTO session_id 
  FROM chat_sessions 
  WHERE user_id = p_user_id 
    AND persona = p_persona 
    AND updated_at > (now() - interval '1 hour')  -- Recent session
  ORDER BY updated_at DESC 
  LIMIT 1;
  
  -- If no recent session found, create new one
  IF session_id IS NULL THEN
    INSERT INTO chat_sessions (user_id, persona, title, starred)
    VALUES (p_user_id, p_persona, 'New Chat', false)
    RETURNING id INTO session_id;
  END IF;
  
  RETURN session_id;
END $$;