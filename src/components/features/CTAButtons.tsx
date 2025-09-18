import React from 'react';
import { Button } from "@/components/ui/button";

interface CTAButtonsProps {
  primaryAction: {
    label: string;
    icon: React.ComponentType<any>;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

const CTAButtons: React.FC<CTAButtonsProps> = ({ primaryAction, secondaryAction }) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-in">
      <Button 
        onClick={primaryAction.onClick}
        className="btn-cosmic text-lg px-8 py-4 hover-scale"
      >
        {primaryAction.label}
        <primaryAction.icon className="ml-2 h-5 w-5" />
      </Button>
      {secondaryAction && (
        <Button 
          variant="outline" 
          onClick={secondaryAction.onClick}
          className="text-lg px-8 py-4 border-purple-500/30 bg-transparent hover:bg-purple-500/10 text-white hover-scale"
        >
          {secondaryAction.label}
        </Button>
      )}
    </div>
  );
};

export default CTAButtons;