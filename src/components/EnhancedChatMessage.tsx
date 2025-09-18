import React, { memo, useState, useCallback, useEffect } from 'react';
import { ConversationMessage } from '@/hooks/conversation/types';
import { PersonaBadge, getPersonaConfig } from '@/components/ui/persona-badge';
import { MessageActions } from '@/components/ui/message-actions';
import ConversationMessageRenderer from './ConversationMessageRenderer';
import { useStreamingAnimation } from '@/utils/streamingAnimation';
import { cn } from '@/lib/utils';

interface EnhancedChatMessageProps {
  message: ConversationMessage;
  testId?: string;
  onReply?: (parentMessageId: string) => void;
  onRetry?: (messageId: number | string) => void;
  onRegenerate?: (messageId: number | string) => void;
  onDelete?: (messageId: number | string) => void;
  persona?: string;
  className?: string;
}

/**
 * Enhanced chat message component with smooth streaming animation,
 * persona badges, and message actions
 */
const EnhancedChatMessage: React.FC<EnhancedChatMessageProps> = memo(({ 
  message, 
  testId,
  onReply,
  onRetry,
  onRegenerate,
  onDelete,
  persona = 'original',
  className
}) => {
  const [displayContent, setDisplayContent] = useState(message.content);
  const [isAnimationComplete, setIsAnimationComplete] = useState(!message.streaming);
  
  const personaConfig = getPersonaConfig(persona);

  // Streaming animation for assistant messages
  const {
    appendContent,
    complete,
    reset,
    getCurrentText,
    isAnimating
  } = useStreamingAnimation(
    setDisplayContent,
    () => setIsAnimationComplete(true),
    60 // chars per second
  );

  // Handle content updates for streaming messages
  useEffect(() => {
    if (message.streaming && message.type === 'assistant') {
      // If content changed and we're streaming, append new content
      const currentText = getCurrentText();
      if (message.content.length > currentText.length) {
        const newContent = message.content.slice(currentText.length);
        appendContent(newContent);
      }
    } else if (!message.streaming && message.type === 'assistant') {
      // Streaming completed
      if (isAnimating()) {
        complete();
      } else {
        setDisplayContent(message.content);
        setIsAnimationComplete(true);
      }
    } else {
      // User message or non-streaming
      setDisplayContent(message.content);
      setIsAnimationComplete(true);
    }
  }, [message.content, message.streaming, appendContent, complete, getCurrentText, isAnimating]);

  // Reset animation when message changes
  useEffect(() => {
    if (message.streaming && message.type === 'assistant') {
      reset();
      setIsAnimationComplete(false);
      if (message.content) {
        appendContent(message.content);
      }
    }
  }, [message.id, reset, appendContent]);

  const formatTime = useCallback((timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }, []);

  const handleCopy = useCallback((content: string, messageId: number | string) => {
    // Copy handled by MessageActions component
  }, []);

  const isUserMessage = message.type === 'user';
  const isAssistantMessage = message.type === 'assistant';

  return (
    <div className={cn(
      "group relative",
      message.parentMessageId && "ml-8 border-l-2 border-border/30 pl-4",
      className
    )}>
      <div className={cn(
        "flex gap-3",
        isUserMessage ? "justify-end" : "justify-start"
      )}>
        {/* Assistant Avatar */}
        {isAssistantMessage && (
          <div className="w-8 h-8 bg-gradient-to-br from-primary/80 to-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-primary-foreground text-sm">
              {personaConfig.emoji}
            </span>
          </div>
        )}

        {/* Message Content */}
        <div className={cn(
          "flex flex-col max-w-[80%]",
          isUserMessage && "items-end"
        )}>
          {/* Persona Badge for Assistant */}
          {isAssistantMessage && (
            <div className="flex items-center justify-between w-full mb-1">
              <PersonaBadge persona={persona} size="sm" />
              <MessageActions
                messageId={message.id}
                content={message.content}
                onCopy={handleCopy}
                onRetry={onRetry}
                onRegenerate={onRegenerate}
                onDelete={onDelete}
                variant="hover"
                className="ml-auto"
              />
            </div>
          )}

          {/* Reply Context */}
          {message.parentMessageId && (
            <div className="text-xs text-muted-foreground mb-2 italic opacity-60">
              In reply to assistant message
            </div>
          )}

          {/* Message Bubble */}
          <div
            data-testid={testId}
            className={cn(
              "relative rounded-2xl px-4 py-3 text-sm",
              isUserMessage ? (
                "bg-primary text-primary-foreground rounded-br-md"
              ) : (
                "bg-muted border border-border rounded-bl-md"
              ),
              message.streaming && "animate-pulse"
            )}
          >
            {isAssistantMessage ? (
              <div className="space-y-2">
                <ConversationMessageRenderer 
                  content={displayContent} 
                  className={cn(
                    "transition-opacity duration-200",
                    message.streaming && !isAnimationComplete && "opacity-90"
                  )}
                />
                
                {/* Streaming indicator */}
                {message.streaming && (
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce" />
                    </div>
                    <span>AI is typing...</span>
                  </div>
                )}
              </div>
            ) : (
              <div>{displayContent}</div>
            )}
          </div>

          {/* Timestamp */}
          <div className={cn(
            "text-xs text-muted-foreground mt-1",
            isUserMessage ? "text-right" : "text-left"
          )}>
            {formatTime(message.timestamp)}
            {message.provider && message.provider !== 'openai' && (
              <span className="ml-2 opacity-60">• {message.provider}</span>
            )}
          </div>
        </div>

        {/* User Avatar Placeholder */}
        {isUserMessage && (
          <div className="w-8 h-8 bg-gradient-to-br from-secondary/80 to-secondary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-secondary-foreground text-sm font-medium">
              You
            </span>
          </div>
        )}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Memoization: only re-render if essential properties changed
  return (
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.content === nextProps.message.content &&
    prevProps.message.streaming === nextProps.message.streaming &&
    prevProps.message.timestamp.getTime() === nextProps.message.timestamp.getTime() &&
    prevProps.testId === nextProps.testId &&
    prevProps.persona === nextProps.persona
  );
});

EnhancedChatMessage.displayName = 'EnhancedChatMessage';

export default EnhancedChatMessage;