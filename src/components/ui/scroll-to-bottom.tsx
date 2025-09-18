import React from 'react';
import { Button } from './button';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ScrollToBottomProps {
  onClick: () => void;
  visible: boolean;
  className?: string;
  unreadCount?: number;
}

/**
 * Floating scroll-to-bottom button for chat interfaces
 * Appears when user scrolls up and new messages arrive
 */
export const ScrollToBottom: React.FC<ScrollToBottomProps> = ({
  onClick,
  visible,
  className,
  unreadCount = 0
}) => {
  if (!visible) return null;

  return (
    <div className={cn(
      "absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10",
      "transition-all duration-300 ease-out",
      visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2",
      className
    )}>
      <Button
        onClick={onClick}
        variant="outline"
        size="sm"
        className="bg-background/95 backdrop-blur-sm border-border hover:bg-muted shadow-lg rounded-full px-3 py-2 h-auto"
      >
        <ChevronDown className="h-4 w-4 mr-1" />
        <span className="text-sm font-medium">
          {unreadCount > 0 ? `${unreadCount} new` : 'Scroll to bottom'}
        </span>
        {unreadCount > 0 && (
          <div className="w-2 h-2 bg-primary rounded-full ml-2 animate-pulse" />
        )}
      </Button>
    </div>
  );
};