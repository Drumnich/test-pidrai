-- Add trigger for profile content validation
CREATE TRIGGER validate_profile_content_trigger
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_profile_content();

-- Fix search path for existing functions to address security warnings
DROP FUNCTION IF EXISTS public.validate_profile_content();

CREATE OR REPLACE FUNCTION public.validate_profile_content()
RETURNS TRIGGER AS $$
BEGIN
  -- Clean inappropriate content
  IF NEW.primary_ai_goal ~* '(sex|horny|explicit|adult)' THEN
    NEW.primary_ai_goal = '';
  END IF;
  
  IF NEW.bio ~* '(sex|horny|explicit|adult|i am horny)' THEN
    NEW.bio = '';
  END IF;
  
  -- Set default values for empty fields
  IF NEW.primary_ai_goal IS NULL OR trim(NEW.primary_ai_goal) = '' THEN
    NEW.primary_ai_goal = 'Improve productivity and learn new skills';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public', 'pg_temp';