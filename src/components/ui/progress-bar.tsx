import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  className?: string;
  showPercentage?: boolean;
  stage?: string;
  estimatedTime?: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  className,
  showPercentage = true,
  stage,
  estimatedTime
}) => {
  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className={cn("w-full space-y-2", className)}>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{stage || 'Processing...'}</span>
        <div className="flex items-center gap-2">
          {showPercentage && <span>{Math.round(value)}%</span>}
          {estimatedTime && <span>~{formatTime(estimatedTime)}</span>}
        </div>
      </div>
      <div className="w-full bg-secondary rounded-full h-2">
        <div
          className="bg-primary h-2 rounded-full transition-all duration-300 ease-in-out"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
};

export { ProgressBar };