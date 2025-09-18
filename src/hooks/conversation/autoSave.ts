
import { supabase } from '@/integrations/supabase/client';
import { ConversationMessage } from './types';
import { generateTitleFromMessages } from './sessionUtils';

export const autoSaveCurrentSession = async (
  shouldAutoSave: boolean,
  hasUserMessage: boolean,
  messages: ConversationMessage[],
  currentSessionId: string | null,
  persona: string
) => {
  if (!shouldAutoSave || !hasUserMessage || messages.length <= 1) return;

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let sessionId = currentSessionId;
    if (!sessionId) {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          title: generateTitleFromMessages(messages),
          starred: false,
          persona: persona
        })
        .select()
        .single();

      if (error) throw error;
      sessionId = data.id;
    }

    const messagesToSave = hasUserMessage 
      ? messages.slice(1).map(msg => ({
          session_id: sessionId,
          type: msg.type,
          content: msg.content,
          user_id: user.id
        }))
      : [];

    if (messagesToSave.length > 0) {
      await supabase
        .from('messages')
        .insert(messagesToSave);

      const { data, error } = await supabase
        .from('chat_sessions')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', sessionId);

      if (error) {
        if (error.code === '42501' || error.message?.includes('permission')) {
          console.warn('Auto-save blocked: not your session.')
        } else {
          console.error('Error auto-saving timestamp:', error.message)
        }
      }
    }
  } catch (error) {
    console.error('Error auto-saving session:', error);
  }
};
