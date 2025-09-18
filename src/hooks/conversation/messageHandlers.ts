
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ConversationMessage } from './types';
import { updateSessionTitle } from './sessionUtils';

export const useMessageHandlers = (
  currentSessionId: string | null,
  persona: string,
  toast: ReturnType<typeof useToast>['toast']
) => {
  const saveMessage = async (message: ConversationMessage, retryCount = 0) => {
    if (!currentSessionId) {
      console.error('No current session ID when trying to save message');
      
      // If we don't have a session ID and this is a user message, try to create a session
      if (message.type === 'user' && retryCount < 2) {
        console.log('Attempting to create session and retry save');
        try {
          const newSessionId = await createSessionForMessage(message);
          if (newSessionId) {
            console.log('Successfully created session during retry:', newSessionId);
            // Session creation already saves the message, so we're done
            return;
          }
        } catch (error) {
          console.error('Failed to create session during retry:', error);
        }
      }
      return;
    }
    
    if (currentSessionId.startsWith('local-')) {
      console.log('Skipping save for local session');
      return;
    }
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error('User not authenticated when trying to save message');
      return;
    }
    
    const allowedTypes = ['user', 'assistant'];
    if (!allowedTypes.includes(message.type)) {
      console.error('Invalid message type (saveMessage):', message.type, message);
      return;
    }
    
    try {
      console.log('Saving message to database:', {
        session_id: currentSessionId,
        type: message.type,
        content: message.content
      });
      
      const { error } = await supabase
        .from('messages')
        .insert({
          session_id: currentSessionId,
          type: message.type,
          content: message.content,
          user_id: user.id
        });
        
      if (error) {
        console.error('Database error when saving message:', error);
        throw error;
      }
      
      console.log('Message saved successfully');
      
      await supabase
        .from('chat_sessions')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', currentSessionId);
        
      if (message.type === 'user') {
        const { data: messagesData } = await supabase
          .from('messages')
          .select('id, type')
          .eq('session_id', currentSessionId)
          .order('created_at', { ascending: true });
          
        const userMessages = messagesData?.filter((m: any) => m.type === 'user') || [];
        if (userMessages.length === 1) {
          await updateSessionTitle(currentSessionId, [message]);
        }
      }
    } catch (error) {
      console.error('Error saving message:', error);
      toast({
        title: 'Error',
        description: 'Failed to save message',
        variant: 'destructive'
      });
    }
  };

  const createSessionForMessage = async (message: ConversationMessage) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          title: message.content.length > 50 ? message.content.substring(0, 47) + '...' : message.content,
          starred: false,
          persona: persona
        })
        .select()
        .single();

      if (error) throw error;

      await supabase
        .from('messages')
        .insert({
          session_id: data.id,
          type: message.type,
          content: message.content,
          user_id: user.id
        });

      return data.id;
    } catch (error) {
      console.error('Error creating session for message:', error);
      return null;
    }
  };

  return { saveMessage, createSessionForMessage };
};
