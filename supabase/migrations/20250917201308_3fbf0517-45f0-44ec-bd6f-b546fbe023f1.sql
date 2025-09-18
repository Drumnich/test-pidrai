-- Add message_hash column for deduplication
ALTER TABLE public.messages 
ADD COLUMN message_hash text;

-- Create unique index on message_hash to prevent duplicates
CREATE UNIQUE INDEX idx_messages_hash ON public.messages(message_hash) 
WHERE message_hash IS NOT NULL;

-- Add index on session_id + created_at for efficient history queries
CREATE INDEX idx_messages_session_created ON public.messages(session_id, created_at);

-- Create function to generate message hash
CREATE OR REPLACE FUNCTION public.generate_message_hash(
  p_content text,
  p_role text, 
  p_session_id uuid,
  p_request_id uuid DEFAULT NULL
) RETURNS text AS $$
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
$$ LANGUAGE plpgsql IMMUTABLE;