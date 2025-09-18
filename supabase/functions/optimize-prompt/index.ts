import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY_ASSISTANT');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const requestBody = await req.json();
    console.log('📥 [optimize-prompt] payload received:', requestBody);
    const { prompt, platform, assistantId } = requestBody;

    if (!openAIApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    if (!prompt || !platform || !assistantId) {
      throw new Error('Missing required parameters: prompt, platform, assistantId');
    }

    // Create platform-specific optimization context
    let optimizationContext = `Please optimize this prompt for ${platform}: "${prompt}"`;
    
    if (assistantId === 'asst_wogLcURv203OIeU3aOqNjsDo' || platform === 'Suno') {
      optimizationContext = `You are a Suno AI music generation prompt optimizer. Focus on musical styles, genres, instruments, and mood descriptors that work best with Suno's music generation engine. Provide concise, effective style tags and descriptions.

Optimize this musical style prompt: "${prompt}"

Focus on:
- Clear genre specifications
- Instrument mentions
- Tempo and mood descriptors
- Production style elements
- Vocal characteristics (if applicable)

Return only the optimized prompt without additional commentary.`;
    } else if (assistantId === 'asst_UDitfEBHMNqE6e6odYnvJOcb' || platform === 'Midjourney') {
      optimizationContext = `You are a Midjourney prompt optimizer. Focus on visual elements, artistic styles, and descriptors that work best with Midjourney's image generation engine. Provide concise, effective visual descriptions.

Optimize this visual prompt: "${prompt}"

Focus on:
- Clear visual style specifications
- Artistic medium and technique mentions
- Lighting and composition descriptors
- Color palette and mood elements
- Camera angle and perspective details

Return only the optimized prompt without additional commentary.`;
    }

    // Create a thread
    const threadResponse = await fetch('https://api.openai.com/v1/threads', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
        'OpenAI-Beta': 'assistants=v2'
      },
      body: JSON.stringify({
        messages: [{
          role: 'user',
          content: optimizationContext
        }]
      })
    });

    if (!threadResponse.ok) {
      throw new Error(`Failed to create thread: ${threadResponse.statusText}`);
    }

    const thread = await threadResponse.json();

    // Run the assistant
    const runResponse = await fetch(`https://api.openai.com/v1/threads/${thread.id}/runs`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
        'OpenAI-Beta': 'assistants=v2'
      },
      body: JSON.stringify({
        assistant_id: assistantId
      })
    });

    if (!runResponse.ok) {
      throw new Error(`Failed to run assistant: ${runResponse.statusText}`);
    }

    const run = await runResponse.json();

    // Poll for completion
    let runStatus = run;
    while (runStatus.status === 'queued' || runStatus.status === 'in_progress') {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const statusResponse = await fetch(`https://api.openai.com/v1/threads/${thread.id}/runs/${run.id}`, {
        headers: {
          'Authorization': `Bearer ${openAIApiKey}`,
          'OpenAI-Beta': 'assistants=v2'
        }
      });

      if (!statusResponse.ok) {
        throw new Error(`Failed to check run status: ${statusResponse.statusText}`);
      }

      runStatus = await statusResponse.json();
    }

    if (runStatus.status !== 'completed') {
      throw new Error(`Assistant run failed with status: ${runStatus.status}`);
    }

    // Get the messages
    const messagesResponse = await fetch(`https://api.openai.com/v1/threads/${thread.id}/messages`, {
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'OpenAI-Beta': 'assistants=v2'
      }
    });

    if (!messagesResponse.ok) {
      throw new Error(`Failed to get messages: ${messagesResponse.statusText}`);
    }

    const messages = await messagesResponse.json();
    const optimizedPrompt = messages.data[0]?.content[0]?.text?.value;

    if (!optimizedPrompt) {
      throw new Error('No optimized prompt received from assistant');
    }

    return new Response(JSON.stringify({ 
      success: true, 
      optimizedPrompt 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in optimize-prompt function:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});