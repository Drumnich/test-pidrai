-- Fix security linter warnings - Set search_path for all functions

-- Fix function search paths to comply with security requirements
CREATE OR REPLACE FUNCTION public.encrypt_sensitive_content(content TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Simple obfuscation for PII (in production, use proper encryption)
  -- This is a placeholder - in real implementation you'd use pg_crypto
  RETURN regexp_replace(
    regexp_replace(
      regexp_replace(content, 
        '\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', 
        '[REDACTED_EMAIL]', 'g'),
      '\b\d{3}-?\d{2}-?\d{4}\b', 
      '[REDACTED_SSN]', 'g'),
    '(?:\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}', 
    '[REDACTED_PHONE]', 'g'
  );
END;
$$;

CREATE OR REPLACE FUNCTION log_security_event(
  p_user_id UUID,
  p_event_type TEXT,
  p_event_details JSONB DEFAULT NULL,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO security_audit_log (
    user_id, event_type, event_details, ip_address, user_agent
  ) VALUES (
    p_user_id, p_event_type, p_event_details, p_ip_address, p_user_agent
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

-- Fix existing functions with search_path
CREATE OR REPLACE FUNCTION public.create_or_get_session_id(p_user_id uuid, p_persona text DEFAULT 'pi'::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pg_temp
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

CREATE OR REPLACE FUNCTION public.generate_message_hash(p_content text, p_role text, p_session_id uuid, p_request_id uuid DEFAULT NULL::uuid)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN encode(
    digest(
      p_content || '|' || p_role || '|' || p_session_id::text || 
      COALESCE('|' || p_request_id::text, ''),
      'sha256'
    ),
    'hex'
  );
END;
$$;