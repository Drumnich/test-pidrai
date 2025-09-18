import { renderHook, act, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useConversationManager } from '../useConversationManager';
import { ConversationMessage } from '../types';

// Mock Supabase with proper TypeScript syntax
const mockInsert = vi.fn().mockResolvedValue({ data: null, error: null });
const mockSelect = vi.fn();
const mockUpdate = vi.fn();
const mockEq = vi.fn();
const mockOrder = vi.fn();
const mockLimit = vi.fn().mockResolvedValue({ 
  data: [{ id: 'msg-1', content: 'Test', type: 'user' }], 
  error: null 
});

// Set up the chain
mockOrder.mockReturnValue({ limit: mockLimit });
mockEq.mockReturnValue({ order: mockOrder });
mockSelect.mockReturnValue({ eq: mockEq });
mockUpdate.mockReturnValue({ eq: vi.fn().mockResolvedValue({ data: null, error: null }) });

const mockFrom = vi.fn().mockReturnValue({
  insert: mockInsert,
  select: mockSelect,
  update: mockUpdate
});

const mockSupabase = {
  auth: {
    getUser: vi.fn().mockResolvedValue({
      data: { user: { id: 'user-123', email: 'test@example.com' } }
    })
  },
  from: mockFrom
};

vi.mock('@/integrations/supabase/client', () => ({
  supabase: mockSupabase
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: vi.fn() })
}));

describe('useConversationManager - Database Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Message Persistence Logic', () => {
    it('should save user messages to database immediately', async () => {
      const { result } = renderHook(() => useConversationManager('test'));

      const userMessage: ConversationMessage = {
        id: 1,
        type: 'user',
        content: 'Hello, AI!',
        timestamp: new Date()
      };

      await act(async () => {
        await result.current.addConversationMessage(userMessage);
      });

      await waitFor(() => {
        expect(mockSupabase.from).toHaveBeenCalledWith('messages');
      });
    });

    it('should NOT save streaming assistant placeholders to database', async () => {
      const { result } = renderHook(() => useConversationManager('test'));

      const assistantPlaceholder: ConversationMessage = {
        id: 2,
        type: 'assistant',
        content: '',
        timestamp: new Date(),
        streaming: true
      };

      // Reset mocks for this specific test
      const testInsert = vi.fn().mockResolvedValue({ data: null, error: null });
      const testFrom = vi.fn().mockReturnValue({
        insert: testInsert,
        select: mockSelect,
        update: mockUpdate
      });
      
      mockSupabase.from = testFrom;

      await act(async () => {
        await result.current.addConversationMessage(assistantPlaceholder);
      });

      // Should not call insert for streaming placeholders
      expect(testInsert).not.toHaveBeenCalled();
    });

    it('should save completed assistant messages to database', async () => {
      const { result } = renderHook(() => useConversationManager('test'));

      const completedAssistantMessage: ConversationMessage = {
        id: 3,
        type: 'assistant',
        content: 'Hello! How can I help you?',
        timestamp: new Date(),
        streaming: false
      };

      const testInsert = vi.fn().mockResolvedValue({ data: null, error: null });
      const testFrom = vi.fn().mockReturnValue({
        insert: testInsert,
        select: mockSelect,
        update: mockUpdate
      });
      
      mockSupabase.from = testFrom;

      await act(async () => {
        await result.current.addConversationMessage(completedAssistantMessage);
      });

      expect(testInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'assistant',
          content: 'Hello! How can I help you?',
          provider: 'openai',
          metadata: {}
        })
      );
    });
  });

  describe('Message State Management', () => {
    it('should update last assistant message immutably', async () => {
      const { result } = renderHook(() => useConversationManager('test'));

      // First add a streaming assistant message
      const assistantMessage: ConversationMessage = {
        id: 4,
        type: 'assistant',
        content: 'Partial response',
        timestamp: new Date(),
        streaming: true
      };

      await act(async () => {
        await result.current.addConversationMessage(assistantMessage);
      });

      // Then update it with new content
      act(() => {
        result.current.updateLastAssistantMessage(prev => ({
          ...prev,
          content: 'Complete response',
          streaming: false
        }));
      });

      const messages = result.current.conversationMessages;
      expect(messages).toHaveLength(1);
      expect(messages[0].content).toBe('Complete response');
      expect(messages[0].streaming).toBe(false);
    });

    it('should handle string-based updates for backward compatibility', async () => {
      const { result } = renderHook(() => useConversationManager('test'));

      const assistantMessage: ConversationMessage = {
        id: 5,
        type: 'assistant',
        content: '',
        timestamp: new Date(),
        streaming: true
      };

      await act(async () => {
        await result.current.addConversationMessage(assistantMessage);
      });

      // Test string-based update
      act(() => {
        result.current.updateLastAssistantMessage('Updated content');
      });

      const messages = result.current.conversationMessages;
      expect(messages[0].content).toBe('Updated content');
    });

    it('should prevent duplicate messages', async () => {
      const { result } = renderHook(() => useConversationManager('test'));

      const message1: ConversationMessage = {
        id: 6,
        type: 'user',
        content: 'Duplicate test',
        timestamp: new Date()
      };

      const message2: ConversationMessage = {
        id: 7,
        type: 'user',
        content: 'Duplicate test',
        timestamp: message1.timestamp // Same content and timestamp
      };

      await act(async () => {
        await result.current.addConversationMessage(message1);
        await result.current.addConversationMessage(message2);
      });

      // Should only have one message due to duplicate detection
      expect(result.current.conversationMessages).toHaveLength(1);
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      const { result } = renderHook(() => useConversationManager('test'));

      const insertError = new Error('Database connection failed');
      const errorInsert = vi.fn().mockRejectedValue(insertError);
      const errorFrom = vi.fn().mockReturnValue({
        insert: errorInsert,
        select: mockSelect,
        update: mockUpdate
      });
      
      mockSupabase.from = errorFrom;

      const userMessage: ConversationMessage = {
        id: 9,
        type: 'user',
        content: 'Test error handling',
        timestamp: new Date()
      };

      // Should not throw error, but should still add message to local state
      await act(async () => {
        await expect(result.current.addConversationMessage(userMessage)).resolves.not.toThrow();
      });

      // Message should still be in local state despite DB error
      expect(result.current.conversationMessages).toHaveLength(1);
      expect(result.current.conversationMessages[0].content).toBe('Test error handling');
    });
  });
});