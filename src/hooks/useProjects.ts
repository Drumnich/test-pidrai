import { supabase } from '@/integrations/supabase/client';
import type { LanguageValue } from '@/constants/languages';

// Simple projects data-access hook
// RLS + trigger handle user_id automatically

export function useProjects() {
  async function getProjects() {
    const { data, error } = await (supabase
      .from('projects') as any)
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async function createProject({ name, language }: { name: string; language: LanguageValue }) {
    // Prefer calling the edge function for validation and auth context
    const { data, error } = await supabase.functions.invoke('projects', {
      body: { name, language },
    });
    if (error) throw error;
    const project = (data as any)?.project ?? null;
    return project;
  }

  async function updateProjectCode(projectId: string, content: string) {
    const { data, error } = await supabase
      .from('projects')
      .update({ content, updated_at: new Date().toISOString() })
      .eq('id', projectId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async function getProject(projectId: string) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single();
    if (error) throw error;
    return data;
  }

  async function deleteProject(projectId: string) {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId);
    if (error) throw error;
  }

  return { getProjects, createProject, updateProjectCode, getProject, deleteProject };
}
