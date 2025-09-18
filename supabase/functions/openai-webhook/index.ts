
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Assistant ID to persona/subassistant mapping
const ASSISTANT_MAPPING = {
  // Student assistants
  'asst_fyho1E0ExrCK4XBTHvHxhN1E': { persona: 'student', subassistant: 'thesis-writer', name: 'Write a thesis or internship report' },
  'asst_jkFsQZPGUExy7jz1tW3XIXhX': { persona: 'student', subassistant: 'pdf-summarizer', name: 'Summarize PDFs or course material' },
  'asst_a73vuogPyo9WcYBWM4nsYDPz': { persona: 'student', subassistant: 'revision-scheduler', name: 'Create personalized revision schedules' },
  'asst_WovlpNEANdXhi81gFqVCkmDJ': { persona: 'student', subassistant: 'academic-qa', name: 'Ask natural-language academic questions' },
  'asst_2UpR62CcjvB3f1KzkjgylpOK': { persona: 'student', subassistant: 'quiz-generator', name: 'Generate quizzes to prepare for exams' },
  
  // Artist assistants
  'asst_XCclmrglbXfYBL2uUdCUIvHy': { persona: 'artist', subassistant: 'moodboard-generator', name: 'Generate moodboards or visual prompts' },
  'asst_9vU1stHDuDBkengUR1TdimOj': { persona: 'artist', subassistant: 'creative-brainstormer', name: 'Brainstorm creative ideas or concepts' },
  'asst_QMCysMX2v7UCICCCKWozERF3': { persona: 'artist', subassistant: 'content-writer', name: 'Write bios, captions, or descriptions' },
  'asst_9QE5B6ZKHILuk06bD9JTUlGA': { persona: 'artist', subassistant: 'script-writer', name: 'Generate scripts or storyboards' },
  
  // Business assistants
  'asst_2O2EFqVEz38wGkhj2l4nPgMu': { persona: 'business', subassistant: 'sales-emailer', name: 'Write personalized sales emails' },
  'asst_BmR6oxuNZwhGInNdtIE8Spoz': { persona: 'business', subassistant: 'meeting-summarizer', name: 'Summarize meetings or sales calls' },
  'asst_deF7cXiArJOZ8gQ5XAnbE5LH': { persona: 'business', subassistant: 'crm-analyzer', name: 'Automate CRM performance analysis' },
  'asst_sT4wUkncj33yin3EXxIYFY56': { persona: 'business', subassistant: 'pitch-preparer', name: 'Prepare tailored sales pitches' },
  
  // Developer assistants
  'asst_L5jJFdlQkl48JIdKvEUw3SGL': { persona: 'developer', subassistant: 'workflow-automator', name: 'Automate repetitive workflows' },
  'asst_DZdWTvJZMr6332kJDCnUv4SA': { persona: 'developer', subassistant: 'database-connector', name: 'Connect to databases' },
  'asst_iKtdvrntDV7qUPPNuEB8Kmpt': { persona: 'developer', subassistant: 'code-debugger', name: 'Debug code and explain errors' },
  'asst_jLfqFq9GOr2ApITPj2IPFGJp': { persona: 'developer', subassistant: 'test-generator', name: 'Generate unit and functional tests' },
  'asst_Rw4S1s7C6VlBm5Xeh7l5md8h': { persona: 'developer', subassistant: 'code-converter', name: 'Convert code between languages' },
  'asst_APJurymLBoX3RAuFPH3J5EAO': { persona: 'developer', subassistant: 'doc-generator', name: 'Auto-generate technical documentation' },
  'asst_YvqyIfiroeqk23KiKzmSM5JK': { persona: 'developer', subassistant: 'ide-booster', name: 'Boost IDE productivity (auto-complete, copilots)' },
  
  // Executive assistants
  'asst_8SL243GLmCKTRaMM2GWBmOmK': { persona: 'executive', subassistant: 'report-summarizer', name: 'Summarize reports and meetings' },
  'asst_WFGgcCBsOazXzFMZ83HQTBS6': { persona: 'executive', subassistant: 'kpi-explainer', name: 'Explain KPI dashboards with insights' },
  'asst_d80eQLcbTgtWJJnYS2CkngEj': { persona: 'executive', subassistant: 'scenario-simulator', name: 'Simulate business scenarios / ROI' },
  'asst_hqlJwD87RHKsGiPiWH3aeJMl': { persona: 'executive', subassistant: 'summary-automator', name: 'Automate executive summaries' },
  'asst_NucUkvHwJhZAwvVfH5iA364W': { persona: 'executive', subassistant: 'slide-generator', name: 'Auto-generate slide decks' },
  
  // Analyst assistants
  'asst_8yKL3bMLOYw418nF7WXT3y2p': { persona: 'analyst', subassistant: 'data-cleaner', name: 'Automate data cleaning and transformation' },
  'asst_L58CUsM3a5gCEqxps89KsxsE': { persona: 'analyst', subassistant: 'insight-generator', name: 'Generate insights from dashboards' },
  'asst_AzBGpBkDG9FI4Cq2YoFkRLGO': { persona: 'analyst', subassistant: 'analysis-documenter', name: 'Automatically document analyses' },
  'asst_9Yti0wylIOnZXp4XKyFptZuX': { persona: 'analyst', subassistant: 'report-creator', name: 'Create smart reports for teams or execs' },
  'asst_5VLjJchmzJOD59EJ1vxszV3f': { persona: 'analyst', subassistant: 'data-monitor', name: 'Set up automated data monitoring' }
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const eventType = payload.type;
    const eventData = payload.data;

    console.log(`Received OpenAI webhook event: ${eventType}`, payload);

    // Handle different event types
    switch (eventType) {
      // Batch Events
      case 'batch.completed':
        await handleBatchEvent(eventType, eventData, 'completed');
        break;
      case 'batch.failed':
        await handleBatchEvent(eventType, eventData, 'failed');
        break;
      case 'batch.expired':
        await handleBatchEvent(eventType, eventData, 'expired');
        break;
      case 'batch.cancelled':
        await handleBatchEvent(eventType, eventData, 'cancelled');
        break;

      // Background Response Events
      case 'response.completed':
        await handleResponseEvent(eventType, eventData, 'completed');
        break;
      case 'response.failed':
        await handleResponseEvent(eventType, eventData, 'failed');
        break;
      case 'response.cancelled':
        await handleResponseEvent(eventType, eventData, 'cancelled');
        break;
      case 'response.incomplete':
        await handleResponseEvent(eventType, eventData, 'incomplete');
        break;

      // Fine-tuning Job Events
      case 'fine_tuning.job.succeeded':
        await handleFineTuningEvent(eventType, eventData, 'succeeded');
        break;
      case 'fine_tuning.job.failed':
        await handleFineTuningEvent(eventType, eventData, 'failed');
        break;
      case 'fine_tuning.job.cancelled':
        await handleFineTuningEvent(eventType, eventData, 'cancelled');
        break;

      // Eval Run Events
      case 'eval.run.succeeded':
        await handleEvalEvent(eventType, eventData, 'succeeded');
        break;
      case 'eval.run.failed':
        await handleEvalEvent(eventType, eventData, 'failed');
        break;
      case 'eval.run.canceled':
        await handleEvalEvent(eventType, eventData, 'canceled');
        break;

      default:
        console.log(`Unhandled event type: ${eventType}`);
    }

    return new Response(JSON.stringify({ success: true, eventType }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response(JSON.stringify({ 
      error: 'Webhook processing failed',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Handler functions for different event types
async function handleBatchEvent(eventType: string, eventData: any, status: string) {
  try {
    console.log(`Processing batch event: ${eventType}`, eventData);
    
    const assistantInfo = ASSISTANT_MAPPING[eventData.assistant_id] || null;
    
    // Store batch event in database
    const { error } = await supabase
      .from('openai_events')
      .insert({
        event_type: eventType,
        event_status: status,
        event_data: {
          ...eventData,
          assistant_info: assistantInfo
        },
        batch_id: eventData.id,
        assistant_id: eventData.assistant_id,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('Error storing batch event:', error);
    }

    // If batch completed, process the results
    if (status === 'completed' && eventData.output_file_id) {
      await processBatchResults(eventData, assistantInfo);
    }

  } catch (error) {
    console.error('Error handling batch event:', error);
  }
}

async function handleResponseEvent(eventType: string, eventData: any, status: string) {
  try {
    console.log(`Processing response event: ${eventType}`, eventData);
    
    const assistantInfo = ASSISTANT_MAPPING[eventData.assistant_id] || null;
    
    // Store response event in database
    const { error } = await supabase
      .from('openai_events')
      .insert({
        event_type: eventType,
        event_status: status,
        event_data: {
          ...eventData,
          assistant_info: assistantInfo
        },
        response_id: eventData.id,
        assistant_id: eventData.assistant_id,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('Error storing response event:', error);
    }

    // Update chat history if response completed
    if (status === 'completed') {
      await updateChatHistory(eventData, assistantInfo);
    }

  } catch (error) {
    console.error('Error handling response event:', error);
  }
}

async function handleFineTuningEvent(eventType: string, eventData: any, status: string) {
  try {
    console.log(`Processing fine-tuning event: ${eventType}`, eventData);
    
    // Store fine-tuning event in database
    const { error } = await supabase
      .from('openai_events')
      .insert({
        event_type: eventType,
        event_status: status,
        event_data: eventData,
        job_id: eventData.id,
        model_id: eventData.fine_tuned_model,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('Error storing fine-tuning event:', error);
    }

  } catch (error) {
    console.error('Error handling fine-tuning event:', error);
  }
}

async function handleEvalEvent(eventType: string, eventData: any, status: string) {
  try {
    console.log(`Processing eval event: ${eventType}`, eventData);
    
    // Store eval event in database
    const { error } = await supabase
      .from('openai_events')
      .insert({
        event_type: eventType,
        event_status: status,
        event_data: eventData,
        eval_id: eventData.id,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('Error storing eval event:', error);
    }

  } catch (error) {
    console.error('Error handling eval event:', error);
  }
}

async function processBatchResults(batchData: any, assistantInfo: any) {
  try {
    console.log('Processing batch results for batch:', batchData.id, 'Assistant:', assistantInfo);
    
    // Here you can add logic to process batch results
    // For example, update chat sessions with batch completion status based on persona
    if (assistantInfo) {
      console.log(`Batch completed for ${assistantInfo.persona} - ${assistantInfo.name}`);
    }
    
  } catch (error) {
    console.error('Error processing batch results:', error);
  }
}

async function updateChatHistory(responseData: any, assistantInfo: any) {
  try {
    console.log('Updating chat history for response:', responseData.id, 'Assistant:', assistantInfo);
    
    // Find the related chat session and update it
    if (responseData.assistant_id && responseData.thread_id && assistantInfo) {
      
      // Try to find existing chat session by thread_id or create new one
      let sessionId = responseData.thread_id;
      
      // Check if session exists
      const { data: existingSession } = await supabase
        .from('chat_sessions')
        .select('id')
        .eq('id', sessionId)
        .single();
      
      if (!existingSession) {
        // Create new session with proper persona mapping
        const { data: newSession, error: sessionError } = await supabase
          .from('chat_sessions')
          .insert({
            id: sessionId,
            title: `${assistantInfo.name} Chat`,
            persona: assistantInfo.persona,
            user_id: responseData.user_id || 'anonymous', // You might need to extract this from the response
            updated_at: new Date().toISOString()
          })
          .select()
          .single();
          
        if (sessionError) {
          console.error('Error creating new session:', sessionError);
          return;
        }
        
        console.log('Created new session:', newSession.id);
      } else {
        // Update existing session
        const { error: updateError } = await supabase
          .from('chat_sessions')
          .update({
            updated_at: new Date().toISOString(),
            persona: assistantInfo.persona
          })
          .eq('id', sessionId);

        if (updateError) {
          console.error('Error updating chat session:', updateError);
        }
      }

      // Store the assistant response as a message
      if (responseData.content) {
        const { error: msgError } = await supabase
          .from('messages')
          .insert({
            session_id: sessionId,
            type: 'assistant',
            content: typeof responseData.content === 'string' 
              ? responseData.content 
              : JSON.stringify(responseData.content),
            created_at: new Date().toISOString()
          });

        if (msgError) {
          console.error('Error storing assistant message:', msgError);
        } else {
          console.log(`Stored assistant response for ${assistantInfo.persona} - ${assistantInfo.name}`);
        }
      }
    }
    
  } catch (error) {
    console.error('Error updating chat history:', error);
  }
}
