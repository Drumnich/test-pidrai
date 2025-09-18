-- Update the user's subscription tier from 'orchestrator' to 'pidra-ai' 
-- since 'orchestrator' tier is being renamed to 'pidra-ai'
UPDATE subscribers 
SET subscription_tier = 'pidra-ai' 
WHERE subscription_tier = 'orchestrator';