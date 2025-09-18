import { useState, useCallback } from 'react';
import { ConversationMessage } from '@/hooks/conversation/types';

/**
 * Hook for managing threaded message replies
 */
export const useThreadedMessages = () => {
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const handleReply = useCallback((parentMessageId: string) => {
    setReplyingTo(parentMessageId);
  }, []);

  const clearReply = useCallback(() => {
    setReplyingTo(null);
  }, []);

  return {
    replyingTo,
    handleReply,
    clearReply
  };
};

/**
 * Filter and organize messages to show threaded structure
 */
export const organizeThreadedMessages = (messages: ConversationMessage[]): ConversationMessage[] => {
  // For now, just return messages as-is since threading is handled by indentation
  // In the future, this could do more complex organization like grouping threads
  return messages.sort((a, b) => {
    // Sort by timestamp, but keep replies after their parents
    if (a.parentMessageId === b.id.toString()) return 1;
    if (b.parentMessageId === a.id.toString()) return -1;
    return a.timestamp.getTime() - b.timestamp.getTime();
  });
};
