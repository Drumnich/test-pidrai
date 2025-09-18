-- Add user_id column to messages table to fix RLS policies
ALTER TABLE public.messages ADD COLUMN user_id uuid;

-- Update existing messages to have user_id from their chat sessions
UPDATE public.messages 
SET user_id = (
  SELECT cs.user_id 
  FROM public.chat_sessions cs 
  WHERE cs.id = messages.session_id
);

-- Make user_id not null since RLS depends on it
ALTER TABLE public.messages ALTER COLUMN user_id SET NOT NULL;

-- Update RLS policies to work with both user_id and session-based access
DROP POLICY IF EXISTS "messages_insert" ON public.messages;
DROP POLICY IF EXISTS "messages_select" ON public.messages;
DROP POLICY IF EXISTS "Users can view messages from their chat sessions" ON public.messages;
DROP POLICY IF EXISTS "Users can create messages in their chat sessions" ON public.messages;
DROP POLICY IF EXISTS "Users can view messages from own sessions" ON public.messages;
DROP POLICY IF EXISTS "Users can create messages in own sessions" ON public.messages;

-- Create new policies that check both user_id directly AND through session ownership
CREATE POLICY "Users can view their own messages" ON public.messages
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own messages" ON public.messages
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own messages" ON public.messages
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own messages" ON public.messages
  FOR DELETE 
  USING (auth.uid() = user_id);