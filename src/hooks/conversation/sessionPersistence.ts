import { ConversationMessage } from './types';

// localStorage key for session data
const STORAGE_KEY = 'pidrai_chat_sessions';
const CURRENT_SESSION_KEY = 'pidrai_current_session';

export interface StoredSession {
  id: string;
  persona: string;
  messages: ConversationMessage[];
  lastUpdated: string;
  title?: string;
}

export interface SessionStorage {
  sessions: Record<string, StoredSession>;
  lastAccessed: string;
}

export function getStoredSessions(): SessionStorage {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { sessions: {}, lastAccessed: new Date().toISOString() };
    }
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error loading stored sessions:', error);
    return { sessions: {}, lastAccessed: new Date().toISOString() };
  }
}

export function saveSessionToStorage(sessionId: string, persona: string, messages: ConversationMessage[], title?: string): void {
  try {
    const storage = getStoredSessions();
    storage.sessions[sessionId] = {
      id: sessionId,
      persona,
      messages,
      title: title || generateSessionTitle(messages),
      lastUpdated: new Date().toISOString()
    };
    storage.lastAccessed = new Date().toISOString();
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  } catch (error) {
    console.error('Error saving session to storage:', error);
  }
}

export function loadSessionFromStorage(sessionId: string): StoredSession | null {
  try {
    const storage = getStoredSessions();
    return storage.sessions[sessionId] || null;
  } catch (error) {
    console.error('Error loading session from storage:', error);
    return null;
  }
}

export function deleteSessionFromStorage(sessionId: string): void {
  try {
    const storage = getStoredSessions();
    delete storage.sessions[sessionId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  } catch (error) {
    console.error('Error deleting session from storage:', error);
  }
}

export function getCurrentSessionId(): string | null {
  try {
    return localStorage.getItem(CURRENT_SESSION_KEY);
  } catch (error) {
    console.error('Error getting current session ID:', error);
    return null;
  }
}

export function setCurrentSessionId(sessionId: string | null): void {
  try {
    if (sessionId) {
      localStorage.setItem(CURRENT_SESSION_KEY, sessionId);
    } else {
      localStorage.removeItem(CURRENT_SESSION_KEY);
    }
  } catch (error) {
    console.error('Error setting current session ID:', error);
  }
}

export function getAllStoredSessions(persona?: string): StoredSession[] {
  try {
    const storage = getStoredSessions();
    const sessions = Object.values(storage.sessions);
    
    if (persona) {
      return sessions.filter(session => session.persona === persona);
    }
    
    return sessions.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
  } catch (error) {
    console.error('Error getting all stored sessions:', error);
    return [];
  }
}

function generateSessionTitle(messages: ConversationMessage[]): string {
  const userMessages = messages.filter(msg => msg.type === 'user');
  if (userMessages.length > 0) {
    const firstMessage = userMessages[0].content;
    // Truncate to first 50 characters and add ellipsis if needed
    return firstMessage.length > 50 ? firstMessage.substring(0, 50) + '...' : firstMessage;
  }
  return 'New Chat';
}

// Clean up old sessions (keep only last 50 per persona)
export function cleanupOldSessions(): void {
  try {
    const storage = getStoredSessions();
    const sessionsByPersona: Record<string, StoredSession[]> = {};
    
    // Group sessions by persona
    Object.values(storage.sessions).forEach(session => {
      if (!sessionsByPersona[session.persona]) {
        sessionsByPersona[session.persona] = [];
      }
      sessionsByPersona[session.persona].push(session);
    });
    
    // Keep only the most recent 50 sessions per persona
    const maxSessionsPerPersona = 50;
    const updatedSessions: Record<string, StoredSession> = {};
    
    Object.entries(sessionsByPersona).forEach(([persona, sessions]) => {
      const sortedSessions = sessions.sort((a, b) => 
        new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
      );
      
      sortedSessions.slice(0, maxSessionsPerPersona).forEach(session => {
        updatedSessions[session.id] = session;
      });
    });
    
    storage.sessions = updatedSessions;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  } catch (error) {
    console.error('Error cleaning up old sessions:', error);
  }
}
