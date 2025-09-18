
import { supabase } from '@/integrations/supabase/client';
import { ConversationMessage } from './types';

export const generateTitleFromMessages = (messages: ConversationMessage[]): string => {
  const firstUserMessage = messages.find(msg => msg.type === 'user');
  if (firstUserMessage) {
    return generateDraTitle(firstUserMessage.content);
  }
  return 'New Chat';
};

// Generate Dra-specific titles based on content analysis
function generateDraTitle(content: string): string {
  const text = content.toLowerCase();
  
  // Extract key topics and patterns for Dra chats
  if (text.includes('analyz') || text.includes('analysis')) {
    const topic = extractMainTopic(content);
    return topic ? `Data Analysis: ${topic}` : 'Data Analysis';
  }
  
  if (text.includes('report') || text.includes('summary')) {
    const topic = extractMainTopic(content);
    return topic ? `Report: ${topic}` : 'Data Report';
  }
  
  if (text.includes('calculate') || text.includes('computation')) {
    return 'Calculations & Metrics';
  }
  
  if (text.includes('compare') || text.includes('comparison')) {
    const topic = extractMainTopic(content);
    return topic ? `Comparison: ${topic}` : 'Data Comparison';
  }
  
  if (text.includes('trend') || text.includes('pattern')) {
    return 'Trend Analysis';
  }
  
  if (text.includes('csv') || text.includes('excel') || text.includes('data')) {
    const topic = extractMainTopic(content);
    return topic ? `Data Processing: ${topic}` : 'Data Processing';
  }
  
  // Fallback to topic-based title
  const topic = extractMainTopic(content);
  return topic ? `Dra Chat: ${topic}` : (content.length > 50 ? content.substring(0, 47) + '...' : content);
}

// Extract the main topic from user message
function extractMainTopic(content: string): string | null {
  // Remove common words and extract meaningful terms
  const words = content.split(/\s+/).filter(word => 
    word.length > 3 && 
    !['analyze', 'analysis', 'report', 'data', 'please', 'help', 'with', 'this', 'that', 'from', 'about'].includes(word.toLowerCase())
  );
  
  if (words.length > 0) {
    // Take first 2-3 meaningful words and capitalize
    const topic = words.slice(0, 2).join(' ');
    return topic.charAt(0).toUpperCase() + topic.slice(1).toLowerCase();
  }
  
  return null;
}

export const updateSessionTitle = async (currentSessionId: string | null, messages: ConversationMessage[], persona?: string) => {
  if (!currentSessionId || currentSessionId.startsWith('local-') || messages.length === 0) return;

  try {
    // Call the AI-powered title generation edge function
    const { data, error } = await supabase.functions.invoke('generate-chat-title', {
      body: {
        messages: messages.slice(0, 6), // Send first 6 messages for context
        sessionId: currentSessionId,
        persona
      }
    });

    if (error) {
      console.error('Error calling generate-chat-title function:', error);
      // Fallback to local generation
      const title = generateDraTitle(messages[0]?.content || '');
      await updateTitleDirectly(currentSessionId, title);
      return;
    }

    console.log('Session title updated to:', data.title);
    return data.title;

  } catch (error) {
    console.error('Error updating session title:', error);
    // Fallback to local generation
    try {
      const title = generateDraTitle(messages[0]?.content || '');
      await updateTitleDirectly(currentSessionId, title);
    } catch (fallbackError) {
      console.error('Fallback title generation failed:', fallbackError);
    }
  }
};

const updateTitleDirectly = async (sessionId: string, title: string) => {
  const { error } = await supabase
    .from('chat_sessions')
    .update({ 
      title,
      updated_at: new Date().toISOString()
    })
    .eq('id', sessionId);

  if (error) {
    if (error.code === '42501' || error.message?.includes('permission')) {
      console.warn('You do not have permission to update this session.');
    } else {
      console.error('Error updating session title:', error.message);
    }
  }
};

export const fetchAllSessions = async (persona: string) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log('No authenticated user, returning empty sessions');
      return [];
    }
    
    console.log('Fetching sessions for user:', user.id, 'persona:', persona);
    
    let query = supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', user.id); // Critical: Only fetch user's own sessions
    
    if (persona && persona !== 'original') {
      query = query.eq('persona', persona);
    }
    
    const { data, error } = await query
      .order('starred', { ascending: false })
      .order('updated_at', { ascending: false })
      .limit(50); // Limit to prevent data exposure
        
    if (error) {
      console.error('Error fetching chat sessions:', error);
      return [];
    }
    
    console.log(`Fetched ${data?.length || 0} sessions for user ${user.id}`);
    return data || [];
  } catch (error) {
    console.error('Error fetching chat sessions:', error);
    return [];
  }
};
