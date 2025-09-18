
-- To allow storing age ranges like '18-25', we'll change the 'age' column type to TEXT.
ALTER TABLE public.profiles 
ALTER COLUMN age TYPE TEXT;

-- We also need to update the handle_new_user function to stop casting 'age' to an integer.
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
    NEW.raw_user_meta_data->>'age',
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
