import React from 'react';
import { AITool } from '@/data/aiTools';
import ToolCard from './ToolCard';

interface DirectoryGridProps {
  tools: AITool[];
  onToolAction: (tool: AITool) => void;
}

const DirectoryGrid: React.FC<DirectoryGridProps> = ({ tools, onToolAction }) => {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tools.map((tool, index) => (
        <div 
          key={tool.id} 
          className="animate-fade-in"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <ToolCard 
            tool={tool} 
            onAction={onToolAction}
          />
        </div>
      ))}
    </div>
  );
};

export default DirectoryGrid;