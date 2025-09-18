import React, { useState } from 'react';
import { Button } from './button';
import { 
  Copy, 
  Check, 
  RotateCcw, 
  RefreshCw, 
  Trash2, 
  MoreHorizontal 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu';

interface MessageActionsProps {
  messageId: number | string;
  content: string;
  onCopy?: (content: string, messageId: number | string) => void;
  onRetry?: (messageId: number | string) => void;
  onRegenerate?: (messageId: number | string) => void;
  onDelete?: (messageId: number | string) => void;
  className?: string;
  variant?: 'hover' | 'always' | 'dropdown';
}

/**
 * Message action buttons for assistant responses
 * Provides copy, retry, regenerate, and delete functionality
 */
export const MessageActions: React.FC<MessageActionsProps> = ({
  messageId,
  content,
  onCopy,
  onRetry,
  onRegenerate,
  onDelete,
  className,
  variant = 'hover'
}) => {
  const [copiedId, setCopiedId] = useState<number | string | null>(null);
  const { toast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(messageId);
      onCopy?.(content, messageId);
      
      toast({
        title: "Copied to clipboard",
        description: "Message copied successfully",
        duration: 2000,
      });
      
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleRetry = () => {
    onRetry?.(messageId);
  };

  const handleRegenerate = () => {
    onRegenerate?.(messageId);
  };

  const handleDelete = () => {
    onDelete?.(messageId);
  };

  // Dropdown variant for mobile or compact layouts
  if (variant === 'dropdown') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity",
              className
            )}
          >
            <MoreHorizontal className="h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={handleCopy}>
            {copiedId === messageId ? (
              <Check className="h-3 w-3 mr-2" />
            ) : (
              <Copy className="h-3 w-3 mr-2" />
            )}
            Copy text
          </DropdownMenuItem>
          {onRegenerate && (
            <DropdownMenuItem onClick={handleRegenerate}>
              <RefreshCw className="h-3 w-3 mr-2" />
              Regenerate
            </DropdownMenuItem>
          )}
          {onRetry && (
            <DropdownMenuItem onClick={handleRetry}>
              <RotateCcw className="h-3 w-3 mr-2" />
              Retry
            </DropdownMenuItem>
          )}
          {onDelete && (
            <DropdownMenuItem onClick={handleDelete} className="text-destructive">
              <Trash2 className="h-3 w-3 mr-2" />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Individual button variant
  return (
    <div className={cn(
      "flex items-center space-x-1",
      variant === 'hover' && "opacity-0 group-hover:opacity-100 transition-opacity",
      variant === 'always' && "opacity-100",
      className
    )}>
      {/* Copy Button */}
      <Button
        onClick={handleCopy}
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 hover:bg-muted"
        title="Copy message"
      >
        {copiedId === messageId ? (
          <Check className="h-3 w-3 text-green-600" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </Button>

      {/* Regenerate Button */}
      {onRegenerate && (
        <Button
          onClick={handleRegenerate}
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-muted"
          title="Regenerate response"
        >
          <RefreshCw className="h-3 w-3" />
        </Button>
      )}

      {/* Retry Button */}
      {onRetry && (
        <Button
          onClick={handleRetry}
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-muted"
          title="Retry request"
        >
          <RotateCcw className="h-3 w-3" />
        </Button>
      )}

      {/* Delete Button */}
      {onDelete && (
        <Button
          onClick={handleDelete}
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-destructive/10 text-destructive"
          title="Delete message"
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
};