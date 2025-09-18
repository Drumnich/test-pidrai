-- Add indexes for performance and security
CREATE INDEX IF NOT EXISTS idx_messages_session_user_created 
ON messages (session_id, user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_user_created 
ON messages (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_updated 
ON chat_sessions (user_id, updated_at DESC);

-- Add function to encrypt sensitive content
CREATE OR REPLACE FUNCTION encrypt_sensitive_content(content TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Add audit log table for security events
CREATE TABLE IF NOT EXISTS security_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  event_type TEXT NOT NULL,
  event_details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on security_audit_log
ALTER TABLE security_audit_log ENABLE ROW LEVEL SECURITY;

-- Only service role and the user themselves can access their audit logs
CREATE POLICY "Users can view their own audit logs"
ON security_audit_log
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage audit logs"
ON security_audit_log
FOR ALL
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Add function to log security events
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

-- Add updated constraint to messages table for better security validation
ALTER TABLE messages 
ADD CONSTRAINT messages_content_length_check 
CHECK (char_length(content) <= 100000);

-- Add constraint to prevent empty sessions
ALTER TABLE chat_sessions 
ADD CONSTRAINT chat_sessions_title_not_empty 
CHECK (char_length(trim(title)) > 0);