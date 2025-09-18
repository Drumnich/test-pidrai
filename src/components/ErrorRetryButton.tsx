import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ErrorRetryButtonProps {
  error: {
    type: 'error';
    provider: string;
    code: string;
    message: string;
    retryable: boolean;
    sessionId?: string;
  };
  onRetry: () => Promise<void>;
  className?: string;
}

export const ErrorRetryButton: React.FC<ErrorRetryButtonProps> = ({
  error,
  onRetry,
  className = ""
}) => {
  const [isRetrying, setIsRetrying] = useState(false);
  const { toast } = useToast();

  const handleRetry = async () => {
    if (!error.retryable) return;
    
    setIsRetrying(true);
    try {
      await onRetry();
      toast({
        title: "Retry successful",
        description: "Message sent successfully",
      });
    } catch (retryError) {
      toast({
        title: "Retry failed",
        description: "Please try again or contact support",
        variant: "destructive"
      });
    } finally {
      setIsRetrying(false);
    }
  };

  const getErrorIcon = () => {
    if (error.code === 'RATE_LIMIT_EXCEEDED') {
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    }
    return <AlertTriangle className="h-4 w-4 text-destructive" />;
  };

  const getErrorMessage = () => {
    switch (error.code) {
      case 'RATE_LIMIT_EXCEEDED':
        return `${error.provider} rate limit exceeded. Please wait a moment.`;
      case 'AUTHENTICATION_ERROR':
        return `${error.provider} authentication failed. Please check API configuration.`;
      case 'SERVER_ERROR':
        return `${error.provider} server temporarily unavailable.`;
      case 'TIMEOUT_ERROR':
        return `Request timed out. Check your connection.`;
      default:
        return error.message || `${error.provider} error occurred.`;
    }
  };

  return (
    <div className={`flex flex-col gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg ${className}`}>
      <div className="flex items-center gap-2">
        {getErrorIcon()}
        <span className="text-sm text-destructive font-medium">
          Assistant Response Failed
        </span>
      </div>
      
      <p className="text-sm text-muted-foreground">
        {getErrorMessage()}
      </p>

      {error.retryable && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleRetry}
          disabled={isRetrying}
          className="self-start mt-2"
        >
          {isRetrying ? (
            <>
              <RefreshCw className="h-3 w-3 mr-2 animate-spin" />
              Retrying...
            </>
          ) : (
            <>
              <RefreshCw className="h-3 w-3 mr-2" />
              Retry
            </>
          )}
        </Button>
      )}

      {!error.retryable && (
        <p className="text-xs text-muted-foreground mt-1">
          This error cannot be automatically retried. Please try rephrasing your message.
        </p>
      )}
    </div>
  );
};