/**
 * Message synchronization utilities for ensuring consistency between UI and database
 */

import { supabase } from '@/integrations/supabase/client';
import { ConversationMessage } from './types';
import { verifyHistoryConsistency } from '@/utils/messageDeduplication';

/**
 * Sync conversation messages with database after AI response
 * This ensures the UI reflects what's actually in the database
 */
export async function syncMessagesAfterResponse(
  sessionId: string,
  currentMessages: ConversationMessage[]
): Promise<ConversationMessage[]> {
  try {
    console.log('[messageSync] Syncing messages after AI response for session:', sessionId);
    
    // Get the latest messages from database
    const { data: dbMessages, error } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('[messageSync] Error fetching messages:', error);
      return currentMessages; // Return current state on error
    }

    if (!dbMessages || dbMessages.length === 0) {
      console.log('[messageSync] No messages in database');
      return currentMessages;
    }

    // Convert DB messages to UI format
    const syncedMessages: ConversationMessage[] = dbMessages.map((msg, index) => ({
      id: Date.now() + index, // Generate consistent numeric ID
      type: msg.type as 'user' | 'assistant',
      content: msg.content,
      timestamp: new Date(msg.created_at),
      provider: (msg.provider as 'openai' | 'perplexity' | 'dalle' | 'suno') || 'openai',
      metadata: (msg.metadata as any) || {}
    }));

    // Verify consistency and log any issues
    const consistency = await verifyHistoryConsistency(sessionId, syncedMessages);
    if (!consistency.isConsistent) {
      console.warn('[messageSync] History inconsistency detected:', {
        dbCount: consistency.dbMessageCount,
        uiCount: consistency.uiMessageCount,
        missing: consistency.missingInDB.length,
        extra: consistency.extraInDB.length
      });
    }

    console.log('[messageSync] Synced', syncedMessages.length, 'messages from database');
    return syncedMessages;

  } catch (error) {
    console.error('[messageSync] Error syncing messages:', error);
    return currentMessages; // Return current state on error
  }
}

/**
 * Periodically sync messages to ensure consistency
 * Should be called after significant operations or on focus
 */
export async function performPeriodicSync(
  sessionId: string,
  setMessages: (messages: ConversationMessage[]) => void,
  currentMessages: ConversationMessage[]
): Promise<void> {
  // Only sync if we have a database session (not local)
  if (!sessionId || sessionId.startsWith('local-')) {
    return;
  }

  try {
    const syncedMessages = await syncMessagesAfterResponse(sessionId, currentMessages);
    
    // Only update if there are actual differences
    if (syncedMessages.length !== currentMessages.length) {
      console.log('[periodicSync] Message count mismatch, updating UI');
      setMessages(syncedMessages);
    } else {
      // Check content differences
      const hasContentDiff = syncedMessages.some((syncMsg, index) => {
        const currentMsg = currentMessages[index];
        return !currentMsg || 
               syncMsg.content !== currentMsg.content || 
               syncMsg.type !== currentMsg.type;
      });

      if (hasContentDiff) {
        console.log('[periodicSync] Content differences detected, updating UI');
        setMessages(syncedMessages);
      }
    }
  } catch (error) {
    console.error('[periodicSync] Error during sync:', error);
  }
}