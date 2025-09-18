import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AITool } from '@/data/aiTools';

interface ToolCardProps {
  tool: AITool;
  onAction: (tool: AITool) => void;
}

const getSkillLevelColor = (level: string) => {
  switch (level) {
    case 'beginner': return 'bg-green-900/30 text-green-400 border border-green-500/30';
    case 'intermediate': return 'bg-blue-900/30 text-blue-400 border border-blue-500/30';
    case 'advanced': return 'bg-purple-900/30 text-purple-400 border border-purple-500/30';
    default: return 'bg-gray-900/30 text-gray-400 border border-gray-500/30';
  }
};

const ToolCard: React.FC<ToolCardProps> = ({ tool, onAction }) => {
  const IconComponent = tool.icon;

  return (
    <Card className="card-cosmic hover-scale transition-all duration-300 animate-fade-in">
      <CardHeader className="glass-dark pb-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl flex items-center justify-center shadow-lg pulse">
            <IconComponent className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-xl font-bold text-white">{tool.name}</CardTitle>
            <CardDescription className="text-sm font-medium text-purple-400">{tool.category}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="glass-dark space-y-6">
        <p className="text-gray-300 leading-relaxed">{tool.description}</p>
        
        <div className="space-y-2">
          <p className="text-sm text-gray-300">{tool.useCases.join(', ')}</p>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-white bg-gray-800/50 px-3 py-1 rounded-full border border-purple-500/30">
            {tool.pricing}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getSkillLevelColor(tool.skillLevel)}`}>
            {tool.skillLevel}
          </span>
        </div>
        
        <div className="space-y-3">
          <p className="text-sm font-semibold text-white">How Pidrai uses it:</p>
          <p className="text-sm text-gray-400 bg-purple-900/20 p-3 rounded-lg border border-purple-500/30">
            {tool.pidraiIntegration}
          </p>
        </div>
        
        <Button 
          onClick={() => onAction(tool)}
          className="w-full btn-cosmic hover-scale"
        >
          Learn More
        </Button>
      </CardContent>
    </Card>
  );
};

export default ToolCard;