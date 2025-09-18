-- Fix security linter errors for monitoring tables

-- Enable RLS on provider_health table
ALTER TABLE provider_health ENABLE ROW LEVEL SECURITY;

-- Enable RLS on system_alerts table  
ALTER TABLE system_alerts ENABLE ROW LEVEL SECURITY;