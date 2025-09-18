
-- Update the years_of_experience column to store text values instead of integers
-- to properly handle ranges like "6-10", "11-15", "20+", etc.
ALTER TABLE public.profiles 
ALTER COLUMN years_of_experience TYPE TEXT;

-- Update the handle_new_user function to handle the text type
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    email, 
    first_name, 
    last_name,
    employment_status,
    job_title,
    company_name,
    company_size,
    industry,
    years_of_experience,
    age,
    education_level,
    department,
    work_location,
    heard_about_source,
    primary_ai_goal,
    profile_completed
  )
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name',
    NEW.raw_user_meta_data->>'employment_status',
    NEW.raw_user_meta_data->>'job_title',
    NEW.raw_user_meta_data->>'company_name',
    NEW.raw_user_meta_data->>'company_size',
    NEW.raw_user_meta_data->>'industry',
    NEW.raw_user_meta_data->>'years_of_experience',
    COALESCE((NEW.raw_user_meta_data->>'age')::INTEGER, NULL),
    NEW.raw_user_meta_data->>'education_level',
    NEW.raw_user_meta_data->>'department',
    NEW.raw_user_meta_data->>'work_location',
    NEW.raw_user_meta_data->>'heard_about_source',
    NEW.raw_user_meta_data->>'primary_ai_goal',
    COALESCE((NEW.raw_user_meta_data->>'profile_completed')::BOOLEAN, FALSE)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
