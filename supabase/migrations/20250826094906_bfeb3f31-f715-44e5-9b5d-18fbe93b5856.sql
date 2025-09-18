-- Clean up inappropriate profile data defaults and add proper validation
UPDATE public.profiles 
SET 
  primary_ai_goal = CASE 
    WHEN primary_ai_goal IN ('Sex', 'sex', 'I am horny', 'horny') THEN ''
    ELSE primary_ai_goal
  END,
  bio = CASE 
    WHEN bio IN ('I am horny', 'horny', 'Sex', 'sex') THEN ''
    ELSE bio
  END
WHERE primary_ai_goal IN ('Sex', 'sex', 'I am horny', 'horny') 
   OR bio IN ('I am horny', 'horny', 'Sex', 'sex');

-- Add content validation function for profiles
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;