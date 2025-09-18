-- Remove duplicate policies on chat_sessions table
DROP POLICY IF EXISTS "Users can create own chat sessions" ON chat_sessions;
DROP POLICY IF EXISTS "Users can delete own chat sessions" ON chat_sessions;
DROP POLICY IF EXISTS "Users can view own chat sessions" ON chat_sessions;
DROP POLICY IF EXISTS "chat_sessions_update_own" ON chat_sessions;

-- The remaining policies already provide the correct functionality:
-- "Users can create their own chat sessions" - FOR INSERT
-- "Users can delete their own chat sessions" - FOR DELETE  
-- "Users can view their own chat sessions" - FOR SELECT
-- "Users can update their own chat sessions" - FOR UPDATE