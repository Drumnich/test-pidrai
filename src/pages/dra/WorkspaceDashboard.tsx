import React, { useEffect, useMemo, useState } from 'react';
import PageMeta from '@/ui/PageMeta';
import NavigationSidebar from '@/components/NavigationSidebar';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useProjects } from '@/hooks/useProjects';
import WorkspacePanel from '@/components/WorkspacePanel';
import CreateProjectModal from '@/components/CreateProjectModal';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

// Dra Workspace Dashboard page
// - Lists projects from DB (fallback to placeholders)
// - Provides a Create Project modal

const WorkspaceDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { getProjects, deleteProject } = useProjects();
  const [projects, setProjects] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      const data = await getProjects();
      setProjects(data || []);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteProject(id);
      await refresh(); // Refresh the list after deletion
      toast({
        title: "Project deleted",
        description: "The coding project has been successfully deleted.",
      });
    } catch (error) {
      console.error('Failed to delete project:', error);
      toast({
        title: "Error",
        description: "Failed to delete the project. Please try again.",
        variant: "destructive",
      });
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const visible = projects;

  return (
    <div className="flex min-h-screen">
      <NavigationSidebar />
      <div className="flex-1 flex flex-col overflow-auto">
        <PageMeta
          title="Workspace Dashboard – Dra"
          description="Manage AI coding projects in your Dra workspace."
          canonicalUrl={typeof window !== 'undefined' ? `${window.location.origin}/coding-studio` : undefined}
          openGraph={{
            title: 'Workspace Dashboard – Dra',
            description: 'Create and manage your AI coding projects.',
            url: typeof window !== 'undefined' ? `${window.location.origin}/coding-studio` : undefined,
            type: 'website',
          }}
        />

        <section className="px-6 py-6">
          <header className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold">My Projects</h1>
              <p className="text-muted-foreground mt-1">Create, view, and jump back into your coding sessions.</p>
            </div>
            <Button onClick={() => setOpen(true)}>
              ＋ Create Project
            </Button>
          </header>

          <WorkspacePanel
            loading={loading}
            projects={visible}
            onSelect={(id) => navigate(`/dra/coding?project=${id}`)}
            onDelete={handleDelete}
          />

          {(!loading && visible.length === 0) && (
            <div className="flex items-center justify-center min-h-[400px]">
              <p className="text-muted-foreground text-center">No projects yet. Click "＋ Create Project" to start.</p>
            </div>
          )}
        </section>

        <CreateProjectModal
          open={open}
          onOpenChange={setOpen}
          onCreated={() => {
            setOpen(false);
            refresh();
          }}
        />
      </div>
    </div>
  );
};

export default WorkspaceDashboard;