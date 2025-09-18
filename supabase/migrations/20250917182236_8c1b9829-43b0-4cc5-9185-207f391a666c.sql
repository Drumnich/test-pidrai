-- Add missing provider and metadata columns for multi-provider support
ALTER TABLE public.messages 
ADD COLUMN provider text DEFAULT 'openai',
ADD COLUMN metadata jsonb DEFAULT '{}';

-- Add index for provider queries  
CREATE INDEX idx_messages_provider ON public.messages(provider);

-- Update existing messages to have proper provider values
UPDATE public.messages 
SET provider = 'openai' 
WHERE provider IS NULL;