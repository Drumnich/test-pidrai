import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ConversationMessage, ChatSession } from './types';
import { getWelcomeMessage } from './welcomeMessages';
import { fetchAllSessions, updateSessionTitle } from './sessionUtils';
import { uuidToNumericId } from '@/utils/messageUtils';

import { 
  saveSessionToStorage, 
  loadSessionFromStorage, 
  getCurrentSessionId, 
  setCurrentSessionId as setCurrentSessionIdInStorage,
  cleanupOldSessions 
} from './sessionPersistence';

/**
 * Manages conversation sessions, messages, and persistence for AI chat interfaces
 * Handles session storage, message management, auto-saving, and conversation history
 * 
 * @param {string} [persona='original'] - The AI persona/assistant type for the conversation
 * @param {() => void} [onSessionNotFound] - Optional callback when a session is not found
 * 
 * @returns {Object} Conversation management utilities and state
 * 
 * @example
 * ```tsx
 * const {
 *   conversationMessages,
 *   addConversationMessage,
 *   createNewConversationSession,
 *   loadConversationSession
 * } = useConversationManager('developer');
 * ```
 */
export const useConversationManager = (persona: string = 'original', onSessionNotFound?: () => void) => {
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [conversationMessages, setConversationMessages] = useState<ConversationMessage[]>([]);
  const [isConversationInitialized, setIsConversationInitialized] = useState(false);
  const [shouldAutoSaveSession, setShouldAutoSaveSession] = useState(false);
  const [hasUserMessageInSession, setHasUserMessageInSession] = useState(false);
  const [isSessionTitleUpdated, setIsSessionTitleUpdated] = useState(false); // Track if title has been updated
  const { toast } = useToast();

  // Use ref to avoid stale closures when saving messages
  const sessionIdRef = useRef<string | null>(null);
  
  // Monotonic loading protection - prevent out-of-order loadSession completions
  const lastLoadRef = useRef<string>('');

  // Batch write queue for optimized database operations
  const writeQueueRef = useRef<ConversationMessage[]>([]);
  const writeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Keep sessionIdRef in sync with currentSessionId and persist to localStorage
  useEffect(() => {
    sessionIdRef.current = currentSessionId;
    // Persist session ID changes to localStorage for the current persona
    if (currentSessionId) {
      setCurrentSessionIdInStorage(currentSessionId);
    }
  }, [currentSessionId]);

  // Initialize with empty messages when persona changes and try to restore session - with de-duplication
  const initRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isConversationInitialized && persona && initRef.current !== persona) {
      console.log('Initializing conversation sessions for persona:', persona);
      initRef.current = persona;
      // Try to restore session from localStorage
      const storedSessionId = getCurrentSessionId();
      if (storedSessionId) {
        const storedSession = loadSessionFromStorage(storedSessionId);
        if (storedSession && storedSession.persona === persona) {
          setCurrentSessionId(storedSessionId);
          sessionIdRef.current = storedSessionId;
          setConversationMessages(storedSession.messages);
          setHasUserMessageInSession(storedSession.messages.some(m => m.type === 'user'));
          setIsSessionTitleUpdated(false);
        } else {
          // Different persona, clear cache
          setConversationMessages([]);
          setHasUserMessageInSession(false);
          setIsSessionTitleUpdated(false);
        }
      } else {
        setConversationMessages([]);
        setHasUserMessageInSession(false);
        setIsSessionTitleUpdated(false);
      }
      
      setIsConversationInitialized(true);
      
      // Clean up old sessions periodically
      cleanupOldSessions();
    }
  }, [persona, isConversationInitialized]);

  // Simple cleanup on page unload - no auto-saving to avoid session creation
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Could add cleanup logic here if needed, but no auto-saving
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const createNewConversationSession = async () => {
    try {
      // Reset everything to start fresh - no auto-saving to avoid creating sessions

      // Reset everything to start fresh
      sessionIdRef.current = null;
      setCurrentSessionId(null);
      setConversationMessages([]);
      setHasUserMessageInSession(false);
      setShouldAutoSaveSession(false);
      setIsSessionTitleUpdated(false); // Reset title updated flag

      return null;
    } catch (error) {
      console.error('Error creating new session:', error);
      toast({
        title: "Error",
        description: "Failed to create new chat session",
        variant: "destructive"
      });
    }
  };

  const loadConversationSession = async (sessionId: string) => {
    // Generate request token for monotonic loading - prevents stale writes
    const token = crypto.randomUUID();
    lastLoadRef.current = token;
    
    try {
      console.log('[useConversationManager] 🔄 Loading session:', sessionId.slice(0, 8) + '...', 'token:', token.slice(0, 8));
      
      // 1) ALWAYS clear existing messages first to prevent doubling
      setConversationMessages([]);
      setHasUserMessageInSession(false);
      setShouldAutoSaveSession(false);
      setIsSessionTitleUpdated(false);
      
      // 2) Validate sessionId format before proceeding
      const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s || '');
      if (!isUuid(sessionId)) {
        console.error('[useConversationManager] ❌ Invalid sessionId format:', sessionId);
        return;
      }
      
      if (sessionId.startsWith('local-')) {
        console.log('useConversationManager: Loading local session');
        const storedSession = loadSessionFromStorage(sessionId);
        // Check if this is still the latest request before updating state
        if (lastLoadRef.current !== token) {
          console.log('Stale loadSession completion ignored (local session)');
          return;
        }
        
        if (storedSession) {
          setConversationMessages(storedSession.messages);
          const hasUserMsgs = storedSession.messages.some(msg => msg.type === 'user');
          setHasUserMessageInSession(hasUserMsgs);
          setIsSessionTitleUpdated(hasUserMsgs); // Title already updated if user messages exist
        } else {
          setConversationMessages([]);
          setHasUserMessageInSession(false);
          setIsSessionTitleUpdated(false);
        }
        setCurrentSessionId(sessionId);
        sessionIdRef.current = sessionId;
        setShouldAutoSaveSession(false);
        return;
      }

      console.log('useConversationManager: Fetching session data for:', sessionId);
      const { data: sessionData, error: sessionError } = await supabase
        .from('chat_sessions')
        .select('persona')
        .eq('id', sessionId)
        .single();

      if (sessionError || !sessionData) {
        console.error('useConversationManager: Session not found:', sessionError);
        // Check if this is still the latest request before updating state
        if (lastLoadRef.current !== token) {
          console.log('Stale loadSession completion ignored (session not found)');
          return;
        }
        // For invalid sessions, just reset to empty state instead of showing error
        setConversationMessages([]);
        setCurrentSessionId(null);
        sessionIdRef.current = null;
        setHasUserMessageInSession(false);
        setShouldAutoSaveSession(false);
        setIsSessionTitleUpdated(false);
        if (onSessionNotFound) onSessionNotFound();
        return;
      }

      console.log('useConversationManager: Session found:', sessionData);
      const sessionPersona = sessionData?.persona || 'original';

      const { data: messagesData, error } = await supabase
        .from('messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true })
        .limit(50);

      if (error) throw error;

      console.log('Loaded messages from database:', messagesData);

      if (!messagesData || messagesData.length === 0) {
        console.log('No messages found for session');
        // Check if this is still the latest request before updating state
        if (lastLoadRef.current !== token) {
          console.log('Stale loadSession completion ignored (empty messages)');
          return;
        }
        setConversationMessages([]);
        setCurrentSessionId(sessionId);
        sessionIdRef.current = sessionId;
        setHasUserMessageInSession(false);
        setShouldAutoSaveSession(false);
        setIsSessionTitleUpdated(false);
        return;
      }

      const loadedMessages: ConversationMessage[] = messagesData.map((msg) => ({
        id: uuidToNumericId(msg.id), // Convert UUID to consistent numeric hash
        type: msg.type as 'user' | 'assistant',
        content: msg.content,
        timestamp: new Date(msg.created_at!),
        model: undefined
      }));

      const hasUserMsgs = loadedMessages.some(msg => msg.type === 'user');
      
      // Check if this is still the latest request before updating state
      if (lastLoadRef.current !== token) {
        console.log('Stale loadSession completion ignored (with messages)');
        return;
      }
      
      console.log('Setting messages for session:', loadedMessages);
      setConversationMessages(loadedMessages);
      setCurrentSessionId(sessionId);
      sessionIdRef.current = sessionId;
      setHasUserMessageInSession(hasUserMsgs);
      setShouldAutoSaveSession(hasUserMsgs);
      setIsSessionTitleUpdated(hasUserMsgs); // Title already updated if user messages exist
    } catch (error) {
      console.error('Error loading session:', error);
      // Only show error if this is still the latest request
      if (lastLoadRef.current === token) {
        toast({
          title: "Error",
          description: "Failed to load chat session",
          variant: "destructive"
        });
      }
    }
  };

  // Ensure session exists before saving any messages
  const ensureSession = async () => {
    if (!sessionIdRef.current) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        // Create local session for non-authenticated users
        const localSessionId = 'local-' + Date.now();
        sessionIdRef.current = localSessionId;
        setCurrentSessionId(localSessionId);
        return localSessionId;
      }

      // Create database session for authenticated users
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          title: 'New chat',
          persona: persona,
          model: 'gpt-4o-mini'
        })
        .select('id')
        .single();

      if (error) throw error;
      
      sessionIdRef.current = data.id;
      setCurrentSessionId(data.id);
      return data.id;
    }
    return sessionIdRef.current;
  };

  // Remove batch write functionality since backend handles all persistence
  // Frontend only manages UI state for optimistic updates

  const addConversationMessage = async (message: ConversationMessage) => {
    console.log('Adding message to state:', message);
    
    // Always add the message to state first - this is the most important part
    setConversationMessages(prev => {
      const messageTimestamp = Math.floor(message.timestamp.getTime() / 1000);
      const messageKey = `${message.type}-${message.content.trim()}-${messageTimestamp}`;
      
      const isDuplicate = prev.some(msg => {
        const existingTimestamp = Math.floor(msg.timestamp.getTime() / 1000);
        const existingKey = `${msg.type}-${msg.content.trim()}-${existingTimestamp}`;
        return existingKey === messageKey;
      });
      
      if (isDuplicate) {
        console.log('Duplicate message detected, skipping:', message);
        return prev;
      }
      
      // Add the message - this should never fail
      const newMessages = [...prev, message];
      console.log('Final messages state:', newMessages);
      
      const limitedMessages = newMessages.length > 100 
        ? newMessages.slice(-100)
        : newMessages;
      
      return limitedMessages;
    });
    
    // Update flags for user messages synchronously
    if (message.type === 'user' && !hasUserMessageInSession) {
      setHasUserMessageInSession(true);
      setShouldAutoSaveSession(true);
    }
    
    // Auto-update title for first user message
    if (message.type === 'user' && !isSessionTitleUpdated) {
      console.log('First user message detected, updating title...');
      setIsSessionTitleUpdated(true);
      // Update title asynchronously (don't await to avoid blocking)
      setTimeout(() => {
        updateSessionTitle(sessionIdRef.current, [...conversationMessages, message], persona).catch(error => {
          console.error('Failed to update session title:', error);
        });
      }, 1000); // Add small delay to ensure session is properly created
    }
    
    // Ensure we have a session before saving the message
    try {
      await ensureSession();
      
      // Now save the message using the consistent session ID
      if (sessionIdRef.current) {
        console.log('Saving message to session:', sessionIdRef.current);
        
        // For local sessions, save to localStorage
        if (sessionIdRef.current.startsWith('local-')) {
          const updatedMessages = [...conversationMessages, message];
          saveSessionToStorage(sessionIdRef.current, persona, updatedMessages);
          return;
        }
        
        // For authenticated sessions, do NOT save to database here
        // The backend (ai-chat-stream) is the single source of truth for message persistence
        // Frontend only manages UI state and optimistic updates
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          console.log('Authenticated user - backend handles message persistence');
          
          // Update session timestamp to keep it active
          await supabase
            .from('chat_sessions')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', sessionIdRef.current);
        }
      }
    } catch (error) {
      console.error('Error handling message session:', error);
      // Don't remove the message from UI even if saving fails
      // This ensures users can see their conversation even during connection issues
    }
  };

  // Legacy saveMessage function for backward compatibility
  const saveConversationMessage = async (message: ConversationMessage) => {
    // Just call addMessage since it now handles everything properly
    await addConversationMessage(message);
  };

  // Update last assistant message content (for streaming)
  const updateLastAssistantMessage = useCallback((contentOrUpdater: string | ((prev: ConversationMessage) => ConversationMessage)) => {
    setConversationMessages(prev => {
      if (prev.length === 0) return prev;
      
      const lastMessage = prev[prev.length - 1];
      if (lastMessage.type !== 'assistant') return prev;
      
      const updatedMessages = [...prev];
      
      if (typeof contentOrUpdater === 'function') {
        // Functional update - pass the previous message and get the new one back
        updatedMessages[updatedMessages.length - 1] = contentOrUpdater(lastMessage);
      } else {
        // String update - just update the content (backward compatibility)
        updatedMessages[updatedMessages.length - 1] = {
          ...lastMessage,
          content: contentOrUpdater
        };
      }
      
      return updatedMessages;
    });
  }, []);

  const refreshConversationSessions = async (retryCount = 0) => {
    try {
      const sessions = await fetchAllSessions(persona);
      // Trigger a custom event to notify components that sessions have been refreshed
      window.dispatchEvent(new CustomEvent('sessionsRefreshed', { 
        detail: { persona, sessions, retryCount } 
      }));
      return sessions;
    } catch (error) {
      console.error('Error refreshing sessions:', error);
      return [];
    }
  };

  const prependSession = (session: any) => {
    // This will be used by components to optimistically add new sessions
    // The actual implementation will be in the ChatHistorySidebar component
    window.dispatchEvent(new CustomEvent('sessionPrepend', { 
      detail: { session, persona } 
    }));
  };

  // Method to update session ID from external sources (like backend responses)
  const updateSessionId = (sessionId: string) => {
    console.log('Updating session ID from external source:', sessionId);
    sessionIdRef.current = sessionId;
    setCurrentSessionId(sessionId);
    setCurrentSessionIdInStorage(sessionId); // Persist to localStorage
  };

  return {
    currentSessionId,
    conversationMessages,
    setConversationMessages,
    addConversationMessage,
    createNewConversationSession,
    loadConversationSession,
    saveConversationMessage,
    updateSessionId, // New method for external session ID updates
    updateLastAssistantMessage,
    updateSessionTitle: (title: string) => {
      // Legacy function for backward compatibility
    },
    fetchAllSessions: () => fetchAllSessions(persona),
    refreshConversationSessions,
    prependSession,
    // Legacy compatibility (for gradual migration)
    messages: conversationMessages,
    setMessages: setConversationMessages,
    addMessage: addConversationMessage,
    createNewSession: createNewConversationSession,
    loadSession: loadConversationSession,
    saveMessage: saveConversationMessage,
    refreshSessions: refreshConversationSessions
  };
};
