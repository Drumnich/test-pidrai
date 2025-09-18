
import React from 'react';

interface OrchestratorHeaderProps {
  currentSessionId: string | null;
}

const OrchestratorHeader: React.FC<OrchestratorHeaderProps> = ({ currentSessionId }) => {
  return (
    <div className="px-6 py-4 border-b border-gray-700 flex-shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img
            src="/lovable-uploads/d2b137f4-7c1d-4af4-95a1-7310bb0af056.png"
            alt="PI Logo"
            className="w-12 h-12 object-contain"
          />
          <div>
            <h1 className="text-2xl font-bold text-white">Pi AI Orchestrator</h1>
            <p className="text-gray-400 text-sm">Transform ideas into interconnected workflows</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-purple-600/20 px-3 py-1.5 rounded-lg border border-purple-600/30">
            <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
            <span className="text-white text-sm font-medium">Advanced Planning</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrchestratorHeader;
