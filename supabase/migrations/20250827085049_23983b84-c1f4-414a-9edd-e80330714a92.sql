-- Delete all code messages for projects belonging to the current user
DELETE FROM code_messages 
WHERE project_id IN (
    SELECT id FROM projects WHERE user_id = auth.uid()
);

-- Delete all projects for the current user
DELETE FROM projects WHERE user_id = auth.uid();