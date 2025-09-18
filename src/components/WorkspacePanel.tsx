import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2 } from 'lucide-react';
import { ConfirmationDialog } from '@/components/ConfirmationDialog';
import { LANGUAGE_OPTIONS } from '@/constants/languages';

interface Project {
  id: string;
  name: string;
  language: string;
  created_at?: string;
}

interface Props {
  loading?: boolean;
  projects: Project[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

// Panel to render a grid of projects
const WorkspacePanel: React.FC<Props> = ({ loading, projects, onSelect, onDelete }) => {
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const labelFor = (value: string) => LANGUAGE_OPTIONS.find(o => o.value === value)?.label || value;

  const handleDeleteClick = (projectId: string) => {
    setProjectToDelete(projectId);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (projectToDelete) {
      onDelete(projectToDelete);
      setProjectToDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="p-4 space-y-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {projects.map((p) => (
        <Card
          key={p.id}
          role="button"
          tabIndex={0}
          onClick={() => onSelect(p.id)}
          onKeyDown={(e) => e.key === 'Enter' && onSelect(p.id)}
          className="group p-4 hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-medium">{p.name}</h3>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-white">• {labelFor(p.language)}</Badge>
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteClick(p.id);
                }}
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="h-4 w-4 text-destructive hover:text-destructive-foreground" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}
          </p>
        </Card>
      ))}

      <ConfirmationDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Coding Project"
        description="Are you sure you want to delete this coding project? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
};

export default WorkspacePanel;
