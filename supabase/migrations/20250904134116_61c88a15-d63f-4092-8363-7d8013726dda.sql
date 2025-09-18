-- Fix function search_path security issues
-- Update existing functions to have proper search_path settings

-- Fix the create_or_get_session_id function
CREATE OR REPLACE FUNCTION create_or_get_session_id(p_user_id uuid, p_persona text DEFAULT 'pi')
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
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