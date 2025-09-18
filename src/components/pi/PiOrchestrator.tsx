import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Brain } from 'lucide-react';

const PiOrchestrator = () => {
  return (
    <div className="card-cosmic p-10 h-full hover-lift animate-fade-in animation-delay-200 min-h-[400px]">
      <div className="flex flex-col h-full">
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl flex items-center justify-center animate-glow-pulse">
              <Brain className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-semibold text-white">Pi Orchestrator</h2>
          </div>
          <p className="text-gray-300 mb-8 leading-relaxed">
            Coordinate tools, steps, and context in one place. Save sessions, revisit history, and manage complex projects.
          </p>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-gray-300 hover:text-purple-300 transition-colors duration-200">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
              <span>Multi-step workflows with clear status</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300 hover:text-purple-300 transition-colors duration-200">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse animation-delay-200"></div>
              <span>Context-aware task execution</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300 hover:text-purple-300 transition-colors duration-200">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse animation-delay-400"></div>
              <span>Session history and navigation</span>
            </div>
          </div>
        </div>
        
        <Button 
          onClick={() => (window.location.href = '/ai-orchestrator')} 
          className="btn-cosmic w-full text-lg py-4 hover-scale"
        >
          Open Orchestrator
        </Button>
      </div>
    </div>
  );
};

export default PiOrchestrator;