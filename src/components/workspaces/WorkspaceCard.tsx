import React from 'react';
import { useNavigate } from 'react-router-dom';

interface WorkspaceStats {
  count: number;
  label: string;
  time: string;
}

interface Workspace {
  id: string;
  title: string;
  emoji: string;
  description: string;
  stats: WorkspaceStats;
  model: string;
  color: string;
  route: string;
  isActive: boolean;
}

interface WorkspaceCardProps {
  workspace: Workspace;
}

const WorkspaceCard: React.FC<WorkspaceCardProps> = ({ workspace }) => {
  const navigate = useNavigate();

  return (
    <div
      className="bg-card border rounded-xl p-6 hover:shadow-lg transition-all duration-200 cursor-pointer group"
      onClick={() => navigate(workspace.route)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${workspace.color} rounded-xl flex items-center justify-center`}>
          <span className="text-2xl">{workspace.emoji}</span>
        </div>
        {workspace.isActive && (
          <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
        )}
      </div>
      
      <h3 className="text-lg font-semibold mb-2">{workspace.title}</h3>
      <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{workspace.description}</p>
      
      <div className="flex items-center justify-between text-sm mb-4">
        <span className="text-foreground/80">{workspace.stats.count} {workspace.stats.label}</span>
        <span className="text-muted-foreground">{workspace.stats.time}</span>
      </div>
      
      <div className="flex items-center space-x-2 bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20">
        <div className="w-2 h-2 bg-primary rounded-full"></div>
        <span className="text-foreground text-xs font-medium">{workspace.model}</span>
      </div>
    </div>
  );
};

export default WorkspaceCard;