-- Create monitoring and observability tables

-- Request metrics table for tracking individual API calls
CREATE TABLE IF NOT EXISTS request_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id TEXT NOT NULL,
  user_id UUID,
  session_id UUID,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE,
  latency_ms INTEGER,
  status TEXT NOT NULL CHECK (status IN ('started', 'success', 'error', 'timeout')),
  input_tokens INTEGER DEFAULT 0,
  output_tokens INTEGER DEFAULT 0,
  error_code TEXT,
  error_message TEXT,
  content_length INTEGER DEFAULT 0,
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Add constraints
  CONSTRAINT positive_latency CHECK (latency_ms >= 0),
  CONSTRAINT positive_tokens CHECK (input_tokens >= 0 AND output_tokens >= 0)
);

-- Enable RLS on request_metrics
ALTER TABLE request_metrics ENABLE ROW LEVEL SECURITY;

-- Users can view their own request metrics
CREATE POLICY "Users can view their own request metrics"
ON request_metrics
FOR SELECT
USING (auth.uid() = user_id);

-- Service role can manage all request metrics
CREATE POLICY "Service role can manage request metrics"
ON request_metrics
FOR ALL
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Session analytics table for aggregated session-level metrics
CREATE TABLE IF NOT EXISTS session_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL,
  user_id UUID NOT NULL,
  message_count INTEGER DEFAULT 0,
  total_input_tokens INTEGER DEFAULT 0,
  total_output_tokens INTEGER DEFAULT 0,
  avg_latency_ms INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  session_duration_ms INTEGER DEFAULT 0,
  providers_used TEXT[] DEFAULT ARRAY[]::TEXT[],
  models_used TEXT[] DEFAULT ARRAY[]::TEXT[],
  first_message_at TIMESTAMP WITH TIME ZONE,
  last_message_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(session_id)
);

-- Enable RLS on session_analytics
ALTER TABLE session_analytics ENABLE ROW LEVEL SECURITY;

-- Users can view their own session analytics
CREATE POLICY "Users can view their own session analytics"
ON session_analytics
FOR SELECT
USING (auth.uid() = user_id);

-- Service role can manage all session analytics
CREATE POLICY "Service role can manage session analytics"
ON session_analytics
FOR ALL
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Provider health table for tracking provider performance over time
CREATE TABLE IF NOT EXISTS provider_health (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  model TEXT,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  latency_ms INTEGER NOT NULL,
  error_rate DECIMAL(5,4) NOT NULL DEFAULT 0, -- e.g., 0.1234 = 12.34%
  request_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('healthy', 'degraded', 'down')),
  
  CONSTRAINT positive_latency_health CHECK (latency_ms >= 0),
  CONSTRAINT valid_error_rate CHECK (error_rate >= 0 AND error_rate <= 1),
  CONSTRAINT positive_request_count CHECK (request_count >= 0)
);

-- No RLS needed for provider_health as it's aggregate data
-- But add service role policy for security
CREATE POLICY "Service role can manage provider health"
ON provider_health
FOR ALL
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- System alerts table for tracking alerts and notifications
CREATE TABLE IF NOT EXISTS system_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  provider TEXT,
  model TEXT,
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Service role only for system alerts
CREATE POLICY "Service role can manage system alerts"
ON system_alerts
FOR ALL
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_request_metrics_user_created 
ON request_metrics (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_request_metrics_provider_status 
ON request_metrics (provider, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_request_metrics_session 
ON request_metrics (session_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_session_analytics_user 
ON session_analytics (user_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_provider_health_timestamp 
ON provider_health (provider, model, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_system_alerts_unresolved 
ON system_alerts (resolved, created_at DESC) WHERE NOT resolved;

-- Function to update session analytics
CREATE OR REPLACE FUNCTION update_session_analytics()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Insert or update session analytics based on request metrics
  INSERT INTO session_analytics (
    session_id,
    user_id,
    message_count,
    total_input_tokens,
    total_output_tokens,
    avg_latency_ms,
    error_count,
    session_duration_ms,
    providers_used,
    models_used,
    first_message_at,
    last_message_at
  )
  SELECT 
    NEW.session_id,
    NEW.user_id,
    COUNT(*) as message_count,
    COALESCE(SUM(input_tokens), 0) as total_input_tokens,
    COALESCE(SUM(output_tokens), 0) as total_output_tokens,
    COALESCE(AVG(latency_ms), 0)::INTEGER as avg_latency_ms,
    COUNT(*) FILTER (WHERE status = 'error') as error_count,
    COALESCE(
      EXTRACT(EPOCH FROM (MAX(end_time) - MIN(start_time))) * 1000, 
      0
    )::INTEGER as session_duration_ms,
    ARRAY_AGG(DISTINCT provider) as providers_used,
    ARRAY_AGG(DISTINCT model) as models_used,
    MIN(start_time) as first_message_at,
    MAX(COALESCE(end_time, start_time)) as last_message_at
  FROM request_metrics
  WHERE session_id = NEW.session_id
  GROUP BY session_id, user_id
  ON CONFLICT (session_id) DO UPDATE SET
    message_count = EXCLUDED.message_count,
    total_input_tokens = EXCLUDED.total_input_tokens,
    total_output_tokens = EXCLUDED.total_output_tokens,
    avg_latency_ms = EXCLUDED.avg_latency_ms,
    error_count = EXCLUDED.error_count,
    session_duration_ms = EXCLUDED.session_duration_ms,
    providers_used = EXCLUDED.providers_used,
    models_used = EXCLUDED.models_used,
    last_message_at = EXCLUDED.last_message_at,
    updated_at = NOW();

  RETURN NEW;
END;
$$;

-- Trigger to update session analytics when request metrics are inserted/updated
CREATE TRIGGER update_session_analytics_trigger
  AFTER INSERT OR UPDATE ON request_metrics
  FOR EACH ROW
  EXECUTE FUNCTION update_session_analytics();

-- Function to record system alerts
CREATE OR REPLACE FUNCTION record_system_alert(
  p_alert_type TEXT,
  p_severity TEXT,
  p_provider TEXT DEFAULT NULL,
  p_model TEXT DEFAULT NULL,
  p_message TEXT DEFAULT '',
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  alert_id UUID;
BEGIN
  INSERT INTO system_alerts (
    alert_type, severity, provider, model, message, metadata
  ) VALUES (
    p_alert_type, p_severity, p_provider, p_model, p_message, p_metadata
  ) RETURNING id INTO alert_id;
  
  RETURN alert_id;
END;
$$;

-- Function to get provider performance summary
CREATE OR REPLACE FUNCTION get_provider_performance(
  p_provider TEXT,
  p_hours INTEGER DEFAULT 24
)
RETURNS TABLE (
  provider TEXT,
  model TEXT,
  request_count BIGINT,
  success_rate DECIMAL,
  avg_latency_ms DECIMAL,
  p95_latency_ms DECIMAL,
  total_tokens BIGINT,
  error_count BIGINT
)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT 
    rm.provider,
    rm.model,
    COUNT(*) as request_count,
    ROUND(
      COUNT(*) FILTER (WHERE rm.status = 'success')::DECIMAL / 
      NULLIF(COUNT(*), 0), 4
    ) as success_rate,
    ROUND(AVG(rm.latency_ms), 2) as avg_latency_ms,
    ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY rm.latency_ms), 2) as p95_latency_ms,
    COALESCE(SUM(rm.input_tokens + rm.output_tokens), 0) as total_tokens,
    COUNT(*) FILTER (WHERE rm.status = 'error') as error_count
  FROM request_metrics rm
  WHERE rm.provider = p_provider
    AND rm.created_at > NOW() - (p_hours || ' hours')::INTERVAL
  GROUP BY rm.provider, rm.model
  ORDER BY request_count DESC;
$$;