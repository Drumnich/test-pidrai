import React, { memo, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check, Reply } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ConversationMessageRenderer from './ConversationMessageRenderer';
import { ConversationMessage } from '@/hooks/conversation/types';
import { ProviderBadge } from '@/components/ui/ProviderBadge';

interface ChatMessageProps {
  message: ConversationMessage;
  testId?: string;
  onReply?: (parentMessageId: string) => void;
  // Optional props for backward compatibility with other components
  workspaceColor?: string;
  avatarLetter?: string;
  avatarGradient?: string;
  onOptionSelect?: (option: any) => void;
  assistantName?: string;
  assistantAvatarLetter?: string;
  bubbleClass?: string;
  onCopy?: (content: string, id: number) => void;
}

/**
 * Memoized chat message component to prevent unnecessary re-renders
 * Only re-renders when the message content actually changes
 */
const ChatMessage: React.FC<ChatMessageProps> = memo(({ 
  message, 
  testId,
  onReply,
  // Backward compatibility props (not used in this optimized version)
  workspaceColor,
  avatarLetter,
  avatarGradient,
  onOptionSelect,
  assistantName,
  assistantAvatarLetter,
  bubbleClass,
  onCopy
}) => {
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const { toast } = useToast();

  const handleCopy = useCallback(async (content: string, messageId: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      toast({
        title: "Copied to clipboard",
        description: "Message copied successfully",
        duration: 2000,
      });
      
      // Reset copy state after 2 seconds
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
        duration: 3000,
      });
    }
  }, [toast]);

  const handleReply = useCallback(() => {
    if (onReply && message.type === 'assistant') {
      onReply(message.id.toString());
    }
  }, [onReply, message.id, message.type]);

  const formatTime = useCallback((timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }, []);

  return (
    <div className={`${message.parentMessageId ? 'ml-8 border-l-2 border-border/30 pl-4' : ''}`}>
      <div className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div
          data-testid={testId}
          className={`max-w-[280px] p-3 rounded-lg ${
            message.type === 'user'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          {message.type === 'assistant' ? (
            <div className="space-y-2">
              <ConversationMessageRenderer content={message.content} />
              
              {message.parentMessageId && message.type === 'assistant' && (
                <div className="text-xs opacity-60 mb-2 italic">
                  In reply to assistant message
                </div>
              )}
              
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {formatTime(message.timestamp)}
                  </span>
                  {message.provider && message.provider !== 'openai' && (
                    <ProviderBadge provider={message.provider} className="scale-75" />
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {onReply && (
                    <Button
                      onClick={handleReply}
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 hover:bg-gray-200"
                      aria-label="Reply to message"
                    >
                      <Reply className="h-3 w-3" />
                    </Button>
                  )}
                  <Button
                    onClick={() => handleCopy(message.content, message.id)}
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 hover:bg-gray-200"
                    aria-label="Copy message"
                  >
                    {copiedMessageId === message.id ? (
                      <Check className="h-3 w-3 text-green-600" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              {message.parentMessageId && (
                <div className="text-xs opacity-60 mb-2 italic">
                  In reply to assistant message
                </div>
              )}
              <p>{message.content}</p>
              <span className="text-xs opacity-75">
                {formatTime(message.timestamp)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for memo
  // Only re-render if message content, id, or timestamp changed
  return (
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.content === nextProps.message.content &&
    prevProps.message.timestamp.getTime() === nextProps.message.timestamp.getTime() &&
    prevProps.testId === nextProps.testId
  );
});

ChatMessage.displayName = 'ChatMessage';

export default ChatMessage;