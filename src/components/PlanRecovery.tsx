import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';

interface PlanRecoveryProps {
  onRecover: (input: string) => void;
  onDismiss: () => void;
}

interface StoredError {
  at: number;
  msg: string;
  input: string;
}

const PlanRecovery: React.FC<PlanRecoveryProps> = ({ onRecover, onDismiss }) => {
  const [storedError, setStoredError] = useState<StoredError | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('pi.plan.lastError');
      if (stored) {
        const error = JSON.parse(stored) as StoredError;
        // Only show errors from the last 10 minutes
        if (Date.now() - error.at < 10 * 60 * 1000) {
          setStoredError(error);
        } else {
          // Clean up old errors
          localStorage.removeItem('pi.plan.lastError');
        }
      }
    } catch {
      // Invalid stored data, remove it
      localStorage.removeItem('pi.plan.lastError');
    }
  }, []);

  const handleRecover = () => {
    if (storedError) {
      onRecover(storedError.input);
      localStorage.removeItem('pi.plan.lastError');
      setStoredError(null);
    }
  };

  const handleDismiss = () => {
    localStorage.removeItem('pi.plan.lastError');
    setStoredError(null);
    onDismiss();
  };

  if (!storedError) return null;

  return (
    <Alert className="mb-4 border-orange-500/20 bg-orange-500/10">
      <AlertTriangle className="h-4 w-4 text-orange-500" />
      <AlertDescription className="flex items-center justify-between">
        <div className="flex-1 mr-4">
          <strong className="text-orange-500">Draft Available:</strong>
          <p className="text-sm text-gray-300 mt-1">
            Your previous plan attempt failed. Would you like to try again?
          </p>
          <p className="text-xs text-gray-400 mt-1 truncate">
            Input: "{storedError.input}"
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={handleRecover}
            className="text-orange-500 border-orange-500/30 hover:bg-orange-500/20"
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Retry
          </Button>
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={handleDismiss}
            className="text-gray-400 hover:text-white"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
};

export default PlanRecovery;