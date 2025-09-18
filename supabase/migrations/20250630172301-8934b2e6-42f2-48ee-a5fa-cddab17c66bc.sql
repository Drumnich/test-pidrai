
-- Create table to store OpenAI webhook events
CREATE TABLE public.openai_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT NOT NULL,
  event_status TEXT NOT NULL,
  event_data JSONB NOT NULL,
  batch_id TEXT,
  response_id TEXT,
  assistant_id TEXT,
  job_id TEXT,
  model_id TEXT,
  eval_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for better query performance
CREATE INDEX idx_openai_events_event_type ON public.openai_events(event_type);
CREATE INDEX idx_openai_events_assistant_id ON public.openai_events(assistant_id);
CREATE INDEX idx_openai_events_batch_id ON public.openai_events(batch_id);
CREATE INDEX idx_openai_events_response_id ON public.openai_events(response_id);
CREATE INDEX idx_openai_events_created_at ON public.openai_events(created_at);

-- Add trigger to automatically update updated_at timestamp
CREATE TRIGGER handle_updated_at_openai_events
  BEFORE UPDATE ON public.openai_events
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable Row Level Security (optional - you can adjust policies as needed)
ALTER TABLE public.openai_events ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role to manage all records
CREATE POLICY "Service role can manage openai_events" 
  ON public.openai_events 
  FOR ALL 
  USING (true);
