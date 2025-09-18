/**
 * Utility functions for message deduplication and consistency checking
 */

import { supabase } from '@/integrations/supabase/client';
import { ConversationMessage } from '@/hooks/conversation/types';

export interface DBMessage {
  id: string;
  session_id: string;
  user_id: string;
  type: string;
  content: string;
  message_hash?: string;
  created_at: string;
  provider?: string;
  metadata?: any;
}

/**
 * Generate a hash for message deduplication
 * Should match the backend hash generation logic
 */
export async function generateMessageHash(
  content: string,
  role: 'user' | 'assistant',
  sessionId: string,
  requestId?: string
): Promise<string> {
  const hashContent = content + '|' + role + '|' + sessionId + (requestId ? '|' + requestId : '');
  
  // Use Web Crypto API for consistent hashing
  const encoder = new TextEncoder();
  const data = encoder.encode(hashContent);
  
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Check if a message already exists in the database by hash
 */
export async function messageExistsByHash(messageHash: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('messages')
    .select('id')
    .eq('message_hash', messageHash)
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('Error checking message hash:', error);
    return false;
  }

  return !!data;
}

/**
 * Verify chat history consistency between UI and database
 */
export async function verifyHistoryConsistency(
  sessionId: string,
  uiMessages: ConversationMessage[]
): Promise<{
  isConsistent: boolean;
  dbMessageCount: number;
  uiMessageCount: number;
  missingInDB: ConversationMessage[];
  extraInDB: DBMessage[];
}> {
  try {
    const { data: dbMessages, error } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    const dbMessageCount = dbMessages?.length || 0;
    const uiMessageCount = uiMessages.length;
    
    // Find messages in UI but not in DB (excluding streaming placeholders)
    const missingInDB = uiMessages.filter(uiMsg => {
      if (uiMsg.streaming) return false; // Skip streaming placeholders
      
      return !dbMessages?.some(dbMsg => 
        dbMsg.type === uiMsg.type &&
        dbMsg.content === uiMsg.content
      );
    });

    // Find messages in DB but not in UI
    const extraInDB = dbMessages?.filter(dbMsg => {
      return !uiMessages.some(uiMsg =>
        uiMsg.type === dbMsg.type &&
        uiMsg.content === dbMsg.content
      );
    }) || [];

    const isConsistent = missingInDB.length === 0 && extraInDB.length === 0;

    return {
      isConsistent,
      dbMessageCount,
      uiMessageCount,
      missingInDB,
      extraInDB
    };
  } catch (error) {
    console.error('Error verifying history consistency:', error);
    return {
      isConsistent: false,
      dbMessageCount: 0,
      uiMessageCount: uiMessages.length,
      missingInDB: [],
      extraInDB: []
    };
  }
}

/**
 * Clean up duplicate messages in database (emergency function)
 */
export async function cleanupDuplicateMessages(sessionId: string): Promise<number> {
  try {
    // Find messages with duplicate content/type combinations
    const { data: messages, error } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    if (!messages || messages.length === 0) return 0;

    const seen = new Set<string>();
    const duplicateIds: string[] = [];

    for (const msg of messages) {
      const key = `${msg.type}-${msg.content}`;
      if (seen.has(key)) {
        duplicateIds.push(msg.id);
      } else {
        seen.add(key);
      }
    }

    if (duplicateIds.length > 0) {
      const { error: deleteError } = await supabase
        .from('messages')
        .delete()
        .in('id', duplicateIds);

      if (deleteError) throw deleteError;
    }

    return duplicateIds.length;
  } catch (error) {
    console.error('Error cleaning up duplicate messages:', error);
    return 0;
  }
}