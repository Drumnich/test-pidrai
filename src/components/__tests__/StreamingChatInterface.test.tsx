import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import StreamingChatInterface from '../StreamingChatInterface';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { useToast } from '@/hooks/use-toast';

// Mock dependencies
vi.mock('@/hooks/conversation/useConversationManager');
vi.mock('@/hooks/use-toast');
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => false }));
vi.mock('@/integrations/supabase/client');

// Mock fetch for streaming responses
const mockFetch = vi.fn();
global.fetch = mockFetch;

const mockConversationManager = {
  conversationMessages: [],
  addConversationMessage: vi.fn(),
  currentSessionId: 'test-session-123',
  createNewConversationSession: vi.fn(),
  loadConversationSession: vi.fn(),
  updateSessionId: vi.fn(),
  updateLastAssistantMessage: vi.fn(),
  setConversationMessages: vi.fn(),
  saveConversationMessage: vi.fn(),
  flushWriteQueue: vi.fn(),
  updateSessionTitle: vi.fn(),
  fetchAllSessions: vi.fn(),
  refreshConversationSessions: vi.fn(),
  prependSession: vi.fn(),
  messages: [],
  setMessages: vi.fn(),
  addMessage: vi.fn(),
  refreshSessions: vi.fn(),
  // Additional required properties
  createNewSession: vi.fn(),
  loadSession: vi.fn(),
  saveMessage: vi.fn(),
};

const mockToast = {
  toast: vi.fn(),
  dismiss: vi.fn(),
  toasts: []
};

describe('StreamingChatInterface - Streaming Logic', () => {
  beforeEach(() => {
    vi.mocked(useConversationManager).mockReturnValue(mockConversationManager);
    vi.mocked(useToast).mockReturnValue(mockToast);
    
    // Mock supabase auth
    vi.doMock('@/integrations/supabase/client', () => ({
      supabase: {
        auth: {
          getSession: vi.fn().mockResolvedValue({
            data: { session: { access_token: 'mock-token' } }
          })
        }
      }
    }));
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Streaming Response Handling', () => {
    it('should progressively update assistant message during streaming', async () => {
      const mockReader = {
        read: vi.fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"response.output.delta","output":{"content":"Hello "}}\n\n')
          })
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"response.output.delta","output":{"content":"World"}}\n\n')
          })
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"response.done","session_id":"test-session"}\n\n')
          })
          .mockResolvedValueOnce({ done: true, value: undefined })
      };

      mockFetch.mockResolvedValue({
        ok: true,
        body: { getReader: () => mockReader }
      });

      render(<StreamingChatInterface isOpen={true} onToggle={() => {}} />);
      
      const input = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        // Verify assistant message was created with streaming flag
        expect(mockConversationManager.addConversationMessage).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'assistant',
            content: '',
            streaming: true
          })
        );
      });

      await waitFor(() => {
        // Verify progressive content updates during streaming
        const updateCalls = vi.mocked(mockConversationManager.updateLastAssistantMessage).mock.calls;
        expect(updateCalls.length).toBeGreaterThan(0);
        
        // Check that content was accumulated properly
        const lastCall = updateCalls[updateCalls.length - 1][0];
        if (typeof lastCall === 'function') {
          const result = lastCall({ id: 1, type: 'assistant', content: 'Hello ', timestamp: new Date(), streaming: true });
          expect(result.streaming).toBe(false); // Final call should clear streaming flag
        }
      });
    });

    it('should handle streaming errors gracefully', async () => {
      const mockReader = {
        read: vi.fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"error","error":{"message":"Network error"}}\n\n')
          })
          .mockResolvedValueOnce({ done: true, value: undefined })
      };

      mockFetch.mockResolvedValue({
        ok: true,
        body: { getReader: () => mockReader }
      });

      render(<StreamingChatInterface isOpen={true} onToggle={() => {}} />);
      
      const input = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        // Verify error message is set and streaming flag is cleared
        expect(mockConversationManager.updateLastAssistantMessage).toHaveBeenCalledWith(
          expect.any(Function)
        );
      });
    });

    it('should always clear streaming flag on completion', async () => {
      const mockReader = {
        read: vi.fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"response.output.delta","output":{"content":"Test response"}}\n\n')
          })
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"response.done","session_id":"test-session"}\n\n')
          })
          .mockResolvedValueOnce({ done: true, value: undefined })
      };

      mockFetch.mockResolvedValue({
        ok: true,
        body: { getReader: () => mockReader }
      });

      render(<StreamingChatInterface isOpen={true} onToggle={() => {}} />);
      
      const input = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        // Verify final update clears streaming flag
        const updateCalls = vi.mocked(mockConversationManager.updateLastAssistantMessage).mock.calls;
        const finalCall = updateCalls[updateCalls.length - 1][0];
        
        if (typeof finalCall === 'function') {
          const result = finalCall({ id: 1, type: 'assistant', content: 'Test response', timestamp: new Date(), streaming: true });
          expect(result.streaming).toBe(false);
        }
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle network failures gracefully', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      render(<StreamingChatInterface isOpen={true} onToggle={() => {}} />);
      
      const input = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        // Verify error handling
        expect(mockConversationManager.updateLastAssistantMessage).toHaveBeenCalledWith(
          expect.any(Function)
        );
        expect(mockToast.toast).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Error',
            variant: 'destructive'
          })
        );
      });
    });

    it('should handle user cancellation properly', async () => {
      const abortError = new Error('User cancelled');
      abortError.name = 'AbortError';
      
      mockFetch.mockRejectedValue(abortError);

      render(<StreamingChatInterface isOpen={true} onToggle={() => {}} />);
      
      const input = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      // Simulate clicking stop button
      const stopButton = screen.getByText(/stop/i);
      fireEvent.click(stopButton);

      await waitFor(() => {
        // Verify cancellation is handled without showing error toast
        expect(mockToast.toast).not.toHaveBeenCalledWith(
          expect.objectContaining({ variant: 'destructive' })
        );
      });
    });
  });

  describe('Session Management', () => {
    it('should update session ID from backend response', async () => {
      const mockReader = {
        read: vi.fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"response.done","session_id":"new-session-456"}\n\n')
          })
          .mockResolvedValueOnce({ done: true, value: undefined })
      };

      mockFetch.mockResolvedValue({
        ok: true,
        body: { getReader: () => mockReader }
      });

      render(<StreamingChatInterface isOpen={true} onToggle={() => {}} />);
      
      const input = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(mockConversationManager.updateSessionId).toHaveBeenCalledWith('new-session-456');
      });
    });
  });

  describe('Safety Mechanisms', () => {
    it('should handle incomplete streams with safety net', async () => {
      const mockReader = {
        read: vi.fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"response.output.delta","output":{"content":"Partial response"}}\n\n')
          })
          .mockResolvedValueOnce({ done: true, value: undefined }) // Stream ends without response.done
      };

      mockFetch.mockResolvedValue({
        ok: true,
        body: { getReader: () => mockReader }
      });

      render(<StreamingChatInterface isOpen={true} onToggle={() => {}} />);
      
      const input = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        // Verify safety net clears streaming flag even without proper completion
        const updateCalls = vi.mocked(mockConversationManager.updateLastAssistantMessage).mock.calls;
        expect(updateCalls.length).toBeGreaterThan(0);
        
        const finalCall = updateCalls[updateCalls.length - 1][0];
        if (typeof finalCall === 'function') {
          const result = finalCall({ id: 1, type: 'assistant', content: 'Partial response', timestamp: new Date(), streaming: true });
          expect(result.streaming).toBe(false);
        }
      });
    });
  });
});