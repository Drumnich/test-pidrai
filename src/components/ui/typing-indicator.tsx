import React from 'react';
import { cn } from '@/lib/utils';

interface TypingIndicatorProps {
  className?: string;
  showPersonaBadge?: boolean;
  personaName?: string;
  personaEmoji?: string;
}

/**
 * Animated typing indicator for AI assistant responses
 * Shows animated dots while the assistant is thinking
 */
export const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  className,
  showPersonaBadge = false,
  personaName = "AI",
  personaEmoji = "🤖"
}) => {
  return (
    <div className={cn("flex items-start space-x-3", className)}>
      {/* Assistant Avatar */}
      <div className="w-8 h-8 bg-gradient-to-br from-primary/80 to-primary rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
        <span className="text-primary-foreground text-sm font-medium">
          {personaEmoji}
        </span>
      </div>
      
      <div className="flex flex-col space-y-1">
        {/* Persona Badge */}
        {showPersonaBadge && (
          <div className="flex items-center space-x-1">
            <span className="text-xs font-medium text-muted-foreground">
              {personaName}
            </span>
            <span className="text-xs">{personaEmoji}</span>
          </div>
        )}
        
        {/* Typing Bubble */}
        <div className="bg-muted border border-border rounded-2xl rounded-bl-md px-4 py-3 max-w-[200px]">
          <div className="flex items-center space-x-1">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce" />
            </div>
            <span className="text-sm text-muted-foreground ml-2">Thinking...</span>
          </div>
        </div>
      </div>
    </div>
  );
};