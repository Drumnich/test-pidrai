
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Plus, Lightbulb, Link, Target, Zap, Workflow } from 'lucide-react';

interface WelcomeScreenProps {
  userInput: string;
  setUserInput: (value: string) => void;
  isPlanning: boolean;
  onCreatePlan: (promptText?: string) => void;
  onExamplePromptClick: (prompt: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  userInput,
  setUserInput,
  isPlanning,
  onCreatePlan,
  onExamplePromptClick
}) => {
  const [elapsed, setElapsed] = useState(0);
  
  // Progress tracking during planning
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlanning) {
      setElapsed(0);
      interval = setInterval(() => {
        setElapsed(prev => prev + 1);
      }, 1000);
    } else {
      setElapsed(0);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlanning]);

  const getProgressStage = () => {
    if (elapsed < 10) return "Analyzing request";
    if (elapsed < 20) return "Generating tasks";
    return "Saving plan";
  };

  const getProgressValue = () => {
    if (elapsed < 10) return (elapsed / 10) * 33;
    if (elapsed < 20) return 33 + ((elapsed - 10) / 10) * 33;
    return 66 + ((elapsed - 20) / 10) * 34;
  };

  const getRemainingTime = () => {
    return Math.max(0, 30 - elapsed);
  };

  const examplePrompts = [
    "Create a marketing campaign with research, visuals, and promotional video",
    "Build a complete website with content, images, and presentation",
    "Design a mobile app with code, visuals, and demo video",
    "Create a brand package with research, logo, music, and presentation",
    "Plan a product launch with content, website, video, and presentation",
    "Develop a course with research, code examples, and presentation materials"
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 max-w-2xl mx-auto">
      {/* Simple Hero */}
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-purple-600 rounded-xl flex items-center justify-center mx-auto">
          <Workflow className="h-8 w-8 text-white" />
        </div>
        
        <h2 className="text-2xl font-bold text-white">
          Project Orchestrator
        </h2>
        
        <p className="text-gray-400">
          Describe your project and I'll create a step-by-step plan
        </p>
      </div>

      {/* Simple Input */}
      <div className="w-full space-y-4">
        <Input
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="What would you like to create?"
          className="text-lg p-4 bg-gray-800 border-gray-600 text-white"
          onKeyPress={(e) => e.key === 'Enter' && onCreatePlan()}
        />
        
        {isPlanning ? (
          <div className="w-full space-y-4 p-4 bg-gray-800 rounded-lg border border-gray-600">
            <ProgressBar
              value={getProgressValue()}
              stage={getProgressStage()}
              estimatedTime={getRemainingTime()}
              className="text-white"
            />
          </div>
        ) : (
          <Button 
            onClick={() => onCreatePlan()}
            disabled={isPlanning || !userInput.trim()}
            className="w-full p-4 bg-purple-600 hover:bg-purple-700"
          >
            Create Plan
          </Button>
        )}

        {/* Simple Examples */}
        <div className="text-center space-y-2">
          <p className="text-sm text-gray-500">Try:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {["Marketing campaign", "Build a website", "Design an app"].map((example, index) => (
              <button
                key={index}
                onClick={() => onExamplePromptClick(`Create a ${example.toLowerCase()} with research, content, and visuals`)}
                className="text-xs px-3 py-1 bg-gray-700 text-gray-300 rounded-full hover:bg-gray-600"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
