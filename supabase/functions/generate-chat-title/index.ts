import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const openAIApiKey = Deno.env.get('OPENAI_API_KEY_ASSISTANT');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, sessionId, persona } = await req.json();
    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      throw new Error('Messages array is required');
    }

    let title = '';

    // Try AI-powered generation first if API key is available
    if (openAIApiKey) {
      try {
        title = await generateAITitle(messages, persona);
      } catch (error) {
        console.error('AI title generation failed, falling back to pattern matching:', error);
        title = generatePatternTitle(messages, persona);
      }
    } else {
      // Fallback to enhanced pattern matching
      title = generatePatternTitle(messages, persona);
    }

    // Update session title in database if sessionId provided
    if (sessionId && sessionId !== 'local') {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      
      const { error } = await supabase
        .from('chat_sessions')
        .update({ 
          title,
          updated_at: new Date().toISOString()
        })
        .eq('id', sessionId);

      if (error) {
        console.error('Error updating session title:', error);
      }
    }

    return new Response(JSON.stringify({ title }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-chat-title function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function generateAITitle(messages: any[], persona?: string): Promise<string> {
  // Take first few exchanges for context (up to 6 messages)
  const contextMessages = messages.slice(0, 6);
  const conversationText = contextMessages
    .map(msg => `${msg.type}: ${msg.content}`)
    .join('\n');

  const personaContext = persona ? `This is a ${persona} assistant conversation. ` : '';
  
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4.1-mini-2025-04-14',
      input: `${personaContext}Generate a brief, descriptive title (max 6 words) for this conversation:\n\n${conversationText}`,
      max_completion_tokens: 20,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  let title = data.output?.content?.trim?.() || '';
  
  // Clean up the title
  title = title.replace(/^["']|["']$/g, ''); // Remove quotes
  title = title.substring(0, 50); // Ensure max length
  
  return title || 'New Chat';
}

function generatePatternTitle(messages: any[], persona?: string): string {
  const firstUserMessage = messages.find(msg => msg.type === 'user');
  if (!firstUserMessage) return 'New Chat';
  
  const content = firstUserMessage.content.toLowerCase();
  const personaPrefix = persona ? `${persona.charAt(0).toUpperCase() + persona.slice(1)}: ` : '';
  
  // Enhanced pattern matching
  const patterns = [
    { keywords: ['analyz', 'analysis', 'examine'], prefix: 'Analysis' },
    { keywords: ['report', 'summary', 'summarize'], prefix: 'Report' },
    { keywords: ['calculate', 'computation', 'math'], prefix: 'Calculations' },
    { keywords: ['compare', 'comparison', 'vs', 'versus'], prefix: 'Comparison' },
    { keywords: ['trend', 'pattern', 'forecast'], prefix: 'Trends' },
    { keywords: ['data', 'csv', 'excel', 'spreadsheet'], prefix: 'Data Processing' },
    { keywords: ['create', 'build', 'make', 'generate'], prefix: 'Creation' },
    { keywords: ['explain', 'understand', 'learn'], prefix: 'Learning' },
    { keywords: ['fix', 'debug', 'error', 'problem'], prefix: 'Problem Solving' },
    { keywords: ['plan', 'strategy', 'approach'], prefix: 'Planning' },
    { keywords: ['review', 'feedback', 'improve'], prefix: 'Review' },
  ];
  
  for (const pattern of patterns) {
    if (pattern.keywords.some(keyword => content.includes(keyword))) {
      const topic = extractMainTopic(firstUserMessage.content);
      return topic ? `${personaPrefix}${pattern.prefix}: ${topic}` : `${personaPrefix}${pattern.prefix}`;
    }
  }
  
  // Fallback to topic extraction
  const topic = extractMainTopic(firstUserMessage.content);
  if (topic) {
    return `${personaPrefix}${topic}`;
  }
  
  // Final fallback
  const truncated = firstUserMessage.content.length > 47 
    ? firstUserMessage.content.substring(0, 47) + '...' 
    : firstUserMessage.content;
  return `${personaPrefix}${truncated}`;
}

function extractMainTopic(content: string): string | null {
  const words = content.split(/\s+/).filter(word => 
    word.length > 3 && 
    !['analyze', 'analysis', 'report', 'data', 'please', 'help', 'with', 'this', 'that', 'from', 'about', 'could', 'would', 'should'].includes(word.toLowerCase())
  );
  
  if (words.length > 0) {
    const topic = words.slice(0, 3).join(' ');
    return topic.charAt(0).toUpperCase() + topic.slice(1).toLowerCase();
  }
  
  return null;
}