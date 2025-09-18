import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';

const PiOptimizer = () => {
  return (
    <div className="card-cosmic p-10 h-full hover-lift animate-fade-in animation-delay-400 min-h-[400px]">
      <div className="flex flex-col h-full">
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center animate-glow-pulse">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-semibold text-white">Pi Optimizer</h2>
          </div>
          <p className="text-gray-300 mb-8 leading-relaxed">
            Generate precise, ready-to-use prompts with examples, tool links, and one-click copy.
          </p>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-gray-300 hover:text-blue-300 transition-colors duration-200">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
              <span>Step-by-step prompt refinement</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300 hover:text-blue-300 transition-colors duration-200">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse animation-delay-200"></div>
              <span>Direct "Take Me" to target tools</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300 hover:text-blue-300 transition-colors duration-200">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse animation-delay-400"></div>
              <span>One-click copy for prompts</span>
            </div>
          </div>
        </div>
        
        <Button 
          onClick={() => (window.location.href = '/pi-prompt-provider')} 
          variant="outline" 
          className="border-purple-500/40 text-white hover:bg-purple-500/20 hover:border-purple-400 w-full text-lg py-4 hover-scale transition-all duration-300"
        >
          Open Optimizer
        </Button>
      </div>
    </div>
  );
};

export default PiOptimizer;