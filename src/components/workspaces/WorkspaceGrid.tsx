import React from 'react';
import WorkspaceCard from './WorkspaceCard';
import { workspacesData } from '@/data/workspaces';

const WorkspaceGrid: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {workspacesData.map((workspace) => (
        <WorkspaceCard key={workspace.id} workspace={workspace} />
      ))}
    </div>
  );
};

export default WorkspaceGrid;