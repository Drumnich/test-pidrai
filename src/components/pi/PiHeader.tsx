import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';

const PiHeader = () => {
  return (
    <header className="relative overflow-hidden">
      <div className="absolute inset-0 cosmic-dots opacity-30"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative">
        <div className="text-center animate-fade-in">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
            Pi: <span className="text-cosmic">Orchestrator</span> and <span className="text-cosmic">Optimizer</span>
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            One Pi, two powers. Orchestrate multi-step AI tasks, and optimize prompts with step-by-step guidance.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
            <Button 
              onClick={() => (window.location.href = '/ai-orchestrator')} 
              className="btn-cosmic hover-scale animate-glow-pulse"
            >
              Try Orchestrator
            </Button>
            <Button 
              onClick={() => (window.location.href = '/pi-prompt-provider')} 
              variant="outline" 
              className="text-white border-purple-500/40 hover:bg-purple-500/20 hover:border-purple-400 transition-all duration-300 hover-scale"
            >
              Try Optimizer
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default PiHeader;