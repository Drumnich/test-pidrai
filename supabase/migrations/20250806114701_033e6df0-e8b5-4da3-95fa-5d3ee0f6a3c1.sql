-- Enable realtime for suno_tasks table
ALTER TABLE suno_tasks REPLICA IDENTITY FULL;
ALTER publication supabase_realtime ADD TABLE suno_tasks;