import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, X, Clock, DollarSign, MapPin, Package, Phone, Star } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import MobileStreamingChatInterface from './mobile/MobileStreamingChatInterface';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { ConversationMessage } from '@/hooks/conversation/types';
import { setCurrentSessionId as setCurrentSessionIdInStorage } from '@/hooks/conversation/sessionPersistence';
import { generateMessageId } from '@/utils/messageUtils';
import EnhancedChatMessage from './EnhancedChatMessage';
import { TypingIndicator } from './ui/typing-indicator';
import { ScrollToBottom } from './ui/scroll-to-bottom';
import { useAutoScroll } from '@/hooks/useAutoScroll';

/**
 * Props for the StreamingChatInterface component
 */
interface StreamingChatInterfaceProps {
  isOpen: boolean;
  onToggle: () => void;
}

/**
 * Streaming chat interface component that provides real-time AI conversation
 * Supports both desktop and mobile layouts with auto-responsive behavior
 * Handles message streaming, user input, and chat history management
 * 
 * @param {StreamingChatInterfaceProps} props - Component configuration
 * @param {boolean} props.isOpen - Controls the visibility of the chat interface
 * @param {() => void} props.onToggle - Callback function to toggle chat visibility
 * 
 * @returns {JSX.Element} Responsive streaming chat interface
 * 
 * @example
 * ```tsx
 * <StreamingChatInterface 
 *   isOpen={true} 
 *   onToggle={() => setIsOpen(false)} 
 * />
 * ```
 */
const StreamingChatInterface: React.FC<StreamingChatInterfaceProps> = ({ isOpen, onToggle }) => {
  const isMobile = useIsMobile();
  if (isMobile) return <MobileStreamingChatInterface isOpen={isOpen} onToggle={onToggle} />;

  // Use centralized conversation manager for state management and persistence
  const {
    conversationMessages,
    addConversationMessage,
    currentSessionId,
    createNewConversationSession,
    loadConversationSession,
    updateSessionId,
    updateLastAssistantMessage,
  } = useConversationManager("dra");

  const [userInputMessage, setUserInputMessage] = useState('');
  const [isStreamingResponse, setIsStreamingResponse] = useState(false);
  const [shouldShowQuickQuestions, setShouldShowQuickQuestions] = useState(true);
  const { toast } = useToast();
  const [showHistory, setShowHistory] = useState(false);
  const [sessions, setSessions] = useState<{ id: string; title: string; updated_at: string }[]>([]);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [typingDots, setTypingDots] = useState('');
  
  // Enhanced auto-scroll with smart behavior
  const {
    containerRef: chatContainerRef,
    showScrollButton,
    newMessageCount,
    scrollToBottom,
    scrollToBottomInstant
  } = useAutoScroll([conversationMessages, isStreamingResponse]);

  // Handle message actions
  const handleRetry = useCallback((messageId: number | string) => {
    // Find the user message that preceded this assistant message
    const messageIndex = conversationMessages.findIndex(m => m.id === messageId);
    if (messageIndex > 0) {
      const userMessage = conversationMessages[messageIndex - 1];
      if (userMessage.type === 'user') {
        handleSendMessage(userMessage.content);
      }
    }
  }, [conversationMessages]);

  const handleRegenerate = useCallback((messageId: number | string) => {
    // Same as retry for now
    handleRetry(messageId);
  }, [handleRetry]);

  const handleDeleteMessage = useCallback((messageId: number | string) => {
    // Remove message and potentially its pair
    // This would need to be implemented in the conversation manager
    console.log('Delete message:', messageId);
  }, []);

  // Typing dots animation effect
  useEffect(() => {
    if (!isStreamingResponse) {
      setTypingDots('');
      return;
    }

    const interval = setInterval(() => {
      setTypingDots(prev => {
        if (prev === '...') return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isStreamingResponse]);

  const quickTopics = [
    { icon: DollarSign, text: 'Pricing', color: 'text-blue-600' },
    { icon: Clock, text: 'AI Features', color: 'text-green-600' },
    { icon: MapPin, text: 'Getting Started', color: 'text-purple-600' },
    { icon: Package, text: 'Tool Directory', color: 'text-orange-600' },
    { icon: Phone, text: 'Contact Us', color: 'text-pink-600' },
    { icon: Star, text: 'Premium Plans', color: 'text-yellow-600' },
  ];

  /**
   * Stops the current AI response generation
   */
  const handleStopGeneration = () => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
      
      // Update the placeholder message with a stop notice using immutable update
      updateLastAssistantMessage(prev => ({
        ...prev,
        content: prev.content.trim() || "⚠️ Generation stopped",
        streaming: false,
      }));
      
      setIsStreamingResponse(false);
    }
  };

  /**
   * Handles sending a message to the AI assistant with streaming response
   * 
   * Features:
   * - Immutable state updates for React compatibility
   * - Local content accumulation to prevent message loss
   * - Automatic streaming flag management
   * - Robust error handling with graceful fallbacks
   * - Session persistence and recovery
   * 
   * @param {string} [messageText] - Optional message text to send (uses input state if not provided)
   */
  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || userInputMessage;
    if (!textToSend.trim() || isStreamingResponse) return;

    // Create user message using the hook with unique ID
    const newUserMessage: ConversationMessage = {
      id: generateMessageId(),
      type: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    await addConversationMessage(newUserMessage);
    setUserInputMessage("");
    setIsStreamingResponse(true);
    setShouldShowQuickQuestions(false);

    try {
      // Create abort controller for this request
      const controller = new AbortController();
      setAbortController(controller);
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      if (!accessToken) throw new Error("Not authenticated");

      // ✅ Build history for API call (excluding new user message to avoid duplication)
      const history = conversationMessages.map(m => ({
        role: m.type === "user" ? "user" : "assistant",
        content: m.content,
      }));

      const response = await fetch(
        `https://cvxmrgfimsollzuakrfi.supabase.co/functions/v1/ai-chat-stream`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: textToSend,
            history,
            modelId: "gpt-5-mini",
            persona: "dra",
            enableWebSearch: true,
            sessionId: currentSessionId ?? undefined, // ✅ resume sessions
          }),
          signal: controller.signal, // Add abort signal
        }
      );

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";

      // Create a placeholder assistant message for streaming with unique ID
      const newAssistantMsg: ConversationMessage = {
        id: generateMessageId(),
        type: "assistant",
        content: "",
        timestamp: new Date(),
        streaming: true,
      };
      await addConversationMessage(newAssistantMsg);

      // Local accumulator for streaming content - prevents message loss
      let fullReply = "";
      let streamingCompleted = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const dataStr = line.slice(6);
          if (!dataStr || dataStr === "[DONE]") continue;

          try {
            const parsed = JSON.parse(dataStr);

            // Handle error events - update using immutable approach
            if (parsed.type === "error") {
              const errorText = "⚠️ An error occurred: " + (parsed.error?.message ?? "Unknown");
              
              updateLastAssistantMessage(prev => ({
                ...prev,
                content: errorText,
                streaming: false,
              }));
              
              setIsStreamingResponse(false);
              setAbortController(null);
              continue;
            }

            // Handle incremental deltas - accumulate locally and update immutably
            if (parsed.type === "response.output.delta") {
              const delta = parsed.output?.content ?? "";
              if (delta) {
                fullReply += delta;
                updateLastAssistantMessage(prev => ({
                  ...prev,
                  content: fullReply,
                  streaming: true,
                }));
              }
            }

            // Handle response completion and session ID persistence
            if (parsed.type === "response.done") {
              // Mark streaming as completed and finalize message
              streamingCompleted = true;
              updateLastAssistantMessage(prev => ({
                ...prev,
                content: fullReply || prev.content, // Use accumulated content or fallback to existing
                streaming: false,
              }));
              
              // Update session ID if received from backend
              if (parsed.session_id && parsed.session_id !== currentSessionId) {
                console.log('Updating session ID from backend:', parsed.session_id);
                updateSessionId(parsed.session_id);
              }
              
              setAbortController(null);
              break; // Exit the streaming loop when response is complete
            }
          } catch {
            // ignore malformed JSON
          }
        }
      }

      // Final safety net: ensure streaming flag is always cleared
      // This prevents messages from being stuck in "streaming" state
      if (!streamingCompleted) {
        console.log('Stream ended without proper completion event - finalizing message');
        updateLastAssistantMessage(prev => ({
          ...prev,
          content: fullReply || prev.content || "⚠️ Response incomplete",
          streaming: false,
        }));
      }

    } catch (error: any) {
      console.error("Error getting AI response:", error);
      
      // Handle different error types
      if (error.name === 'AbortError') {
        // User cancelled - streaming flag is already cleared in handleStopGeneration
        console.log('Streaming cancelled by user');
        return;
      }
      
      // For other errors, ensure message is marked as complete with error content
      updateLastAssistantMessage(prev => ({
        ...prev,
        content: prev.content || "⚠️ I'm having trouble connecting right now. Please try again.",
        streaming: false,
      }));
      
      toast({
        title: "Error",
        description: "Failed to get AI response",
        variant: "destructive",
      });

      setAbortController(null);
    } finally {
      setIsStreamingResponse(false);
    }
  };

  /**
   * Handles clicking on quick topic suggestions
   * 
   * @param {string} topic - The topic that was clicked
   */
  const handleQuickTopicClick = (topic: string) => {
    const prompts: Record<string, string> = {
      Pricing: "What are your pricing plans and what's included?",
      'AI Features': 'What AI features and tools do you offer?',
      'Getting Started': 'How do I get started with Pidrai?',
      'Tool Directory': 'Show me your AI tools directory',
      'Contact Us': 'How can I contact support?',
      'Premium Plans': 'Tell me about your premium subscription plans',
    };
    handleSendMessage(prompts[topic] || topic);
  };

  /**
   * Handles keyboard input for sending messages
   * 
   * @param {React.KeyboardEvent} e - The keyboard event
   */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  /**
   * Starts a new chat session using the conversation manager
   */
  const handleNewChat = async () => {
    // Stop any ongoing generation
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }
    
    await createNewConversationSession();
    setShouldShowQuickQuestions(true); // Reset quick suggestions for new chat
    setShowHistory(false);
    setIsStreamingResponse(false);
    // Clear the cached session ID for the persona
    setCurrentSessionIdInStorage(null);
  };

  /**
   * Fetches chat history from the database
   */
  const fetchChatHistory = async () => {
    const { data } = await supabase.from('chat_sessions').select('id, title, updated_at').order('updated_at', { ascending: false });
    if (data) setSessions(data);
  };

  /**
   * Loads a specific chat session from the database
   * 
   * @param {string} sessionId - The ID of the session to load
   */
  const loadSession = async (sessionId: string) => {
    await loadConversationSession(sessionId);
    setShowHistory(false);
    // Hide quick questions when loading an existing session with messages
    setShouldShowQuickQuestions(false);
  };

  /* ---------------------------- UI ---------------------------- */
  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={onToggle}
          className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white rounded-full w-14 h-14 shadow-lg p-0 animate-glow-pulse"
        >
          <img src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" alt="Chat" className="w-8 h-8 object-contain" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" alt="PIDRAI" className="w-8 h-8 object-contain" />
          <h3 className="font-semibold">PIDRAI Assistant</h3>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            data-testid="new-chat-button"
            onClick={handleNewChat}
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20 text-xs"
          >
            New Chat
          </Button>
          <Button
            onClick={onToggle}
            variant="ghost"
            size="icon"
            className="text-white hover:bg-purple-700 h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="relative flex-1 overflow-hidden">
        <div ref={chatContainerRef} data-testid="chat-container" className="h-full overflow-y-auto p-4 space-y-4">
          {conversationMessages.map((message) => (
            <EnhancedChatMessage 
              key={message.id} 
              message={message} 
              testId={`${message.type}-message`}
              persona="dra"
              onRetry={handleRetry}
              onRegenerate={handleRegenerate}
              onDelete={handleDeleteMessage}
            />
          ))}
          
          {/* Typing Indicator */}
          {isStreamingResponse && conversationMessages.length > 0 && (
            <TypingIndicator 
              data-testid="typing-indicator"
              showPersonaBadge={true}
              personaName="DRA"
              personaEmoji="🧠"
            />
          )}
        </div>
        
        {/* Scroll to Bottom Button */}
        <ScrollToBottom
          onClick={scrollToBottomInstant}
          visible={showScrollButton}
          unreadCount={newMessageCount}
        />
      </div>

      {/* Quick Topics */}
      {shouldShowQuickQuestions && conversationMessages.length === 0 && (
        <div data-testid="quick-suggestions" className="p-4 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-3">Quick topics:</p>
          <div className="grid grid-cols-2 gap-2">
            {quickTopics.map((topic) => (
              <Button
                key={topic.text}
                onClick={() => handleQuickTopicClick(topic.text)}
                variant="outline"
                size="sm"
                className="justify-start text-left h-auto p-2"
              >
                <topic.icon className={`h-4 w-4 mr-2 ${topic.color}`} />
                <span className="text-xs">{topic.text}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <Input
            data-testid="chat-input"
            value={userInputMessage}
            onChange={(e) => setUserInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isStreamingResponse ? "Please wait..." : "Ask me anything..."}
            className="flex-1"
            disabled={isStreamingResponse}
          />
          <Button
            data-testid="send-button"
            onClick={isStreamingResponse ? handleStopGeneration : () => handleSendMessage()}
            disabled={!isStreamingResponse && !userInputMessage.trim()}
            className={`transition-all duration-200 ${
              isStreamingResponse 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-purple-600 hover:bg-purple-700'
            }`}
          >
            {isStreamingResponse ? (
              <div className="flex items-center space-x-1">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-xs">Stop</span>
              </div>
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StreamingChatInterface;