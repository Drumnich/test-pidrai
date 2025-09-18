import { useState, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ConversationMessage } from './conversation/types';
import { uuidToNumericId } from '@/utils/messageUtils';

interface UseOptimizedMessagesProps {
  sessionId: string | null;
  pageSize?: number;
}

interface MessagesResponse {
  messages: ConversationMessage[];
  hasMore: boolean;
  total: number;
}

/**
 * Optimized hook for managing chat messages with pagination and caching
 * Reduces database load and improves performance for long conversations
 */
export const useOptimizedMessages = ({ 
  sessionId, 
  pageSize = 30 
}: UseOptimizedMessagesProps) => {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  // Query key for message caching
  const queryKey = useMemo(() => 
    ['messages', sessionId, page, pageSize], 
    [sessionId, page, pageSize]
  );

  // Fetch messages with pagination
  const {
    data: messagesData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey,
    queryFn: async (): Promise<MessagesResponse> => {
      if (!sessionId) {
        return { messages: [], hasMore: false, total: 0 };
      }

      const offset = page * pageSize;
      
      // Get total count
      const { count } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('session_id', sessionId);

      // Get paginated messages (most recent first)
      const { data: messages, error } = await supabase
        .from('messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false })
        .range(offset, offset + pageSize - 1);

      if (error) throw error;

      const conversationMessages: ConversationMessage[] = (messages || [])
        .reverse()
        .map(msg => ({
          id: uuidToNumericId(msg.id), // Convert UUID to numeric for compatibility
          type: msg.type as 'user' | 'assistant',
          content: msg.content,
          timestamp: new Date(msg.created_at)
        }));

      const total = count || 0;
      const hasMore = offset + pageSize < total;

      return {
        messages: conversationMessages,
        hasMore,
        total
      };
    },
    enabled: !!sessionId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
  });

  // Load more messages (earlier in history)
  const loadMoreMessages = useCallback(() => {
    if (messagesData?.hasMore) {
      setPage(prev => prev + 1);
    }
  }, [messagesData?.hasMore]);

  // Add new message to cache (for real-time updates)
  const addMessageToCache = useCallback((message: ConversationMessage) => {
    if (!sessionId) return;

    queryClient.setQueryData<MessagesResponse>(queryKey, (oldData) => {
      if (!oldData) return oldData;

      return {
        ...oldData,
        messages: [...oldData.messages, message],
        total: oldData.total + 1
      };
    });
  }, [queryClient, queryKey, sessionId]);

  // Update last message in cache (for streaming updates)
  const updateLastMessage = useCallback((content: string) => {
    if (!sessionId) return;

    queryClient.setQueryData<MessagesResponse>(queryKey, (oldData) => {
      if (!oldData || oldData.messages.length === 0) return oldData;

      const updatedMessages = [...oldData.messages];
      const lastMessage = updatedMessages[updatedMessages.length - 1];
      
      if (lastMessage && lastMessage.type === 'assistant') {
        updatedMessages[updatedMessages.length - 1] = {
          ...lastMessage,
          content
        };
      }

      return {
        ...oldData,
        messages: updatedMessages
      };
    });
  }, [queryClient, queryKey, sessionId]);

  // Clear cache for session
  const clearCache = useCallback(() => {
    queryClient.removeQueries({ 
      queryKey: ['messages', sessionId],
      exact: false 
    });
    setPage(0);
  }, [queryClient, sessionId]);

  // Prefetch next page
  const prefetchNextPage = useCallback(() => {
    if (messagesData?.hasMore) {
      const nextQueryKey = ['messages', sessionId, page + 1, pageSize];
      queryClient.prefetchQuery({
        queryKey: nextQueryKey,
        queryFn: async () => {
          if (!sessionId) return { messages: [], hasMore: false, total: 0 };
          
          const offset = (page + 1) * pageSize;
          
          const { data: messages, error } = await supabase
            .from('messages')
            .select('*')
            .eq('session_id', sessionId)
            .order('created_at', { ascending: false })
            .range(offset, offset + pageSize - 1);

          if (error) throw error;

          const conversationMessages: ConversationMessage[] = (messages || [])
            .reverse()
            .map(msg => ({
              id: uuidToNumericId(msg.id), // Convert UUID to numeric for compatibility
              type: msg.type as 'user' | 'assistant',
              content: msg.content,
              timestamp: new Date(msg.created_at)
            }));

          return {
            messages: conversationMessages,
            hasMore: messages?.length === pageSize,
            total: 0 // Not needed for prefetch
          };
        },
        staleTime: 1000 * 60 * 5,
      });
    }
  }, [messagesData?.hasMore, sessionId, page, pageSize, queryClient]);

  return {
    messages: messagesData?.messages || [],
    hasMore: messagesData?.hasMore || false,
    total: messagesData?.total || 0,
    isLoading,
    error,
    loadMoreMessages,
    addMessageToCache,
    updateLastMessage,
    clearCache,
    prefetchNextPage,
    refetch
  };
};