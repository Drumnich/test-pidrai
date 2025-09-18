// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";
import { getProvider, getModelConfig } from './providers/index.ts';
import { DalleProvider } from './providers/dalleProvider.ts';
import { UnifiedError, wrapStreamWithErrorHandling } from './providers/errorHandling.ts';
import { monitoring, withTiming, perfCounter } from '../_shared/monitoring.ts';
import { 
  validateAuthenticatedRequest, 
  validateSessionOwnership, 
  sanitizeUserInput, 
  detectPII, 
  checkRateLimit, 
  safeLog, 
  enforceUsageLimits,
  buildSecureSystemInstructions 
} from '../_shared/security.ts';

/* ------------------------------- CORS ---------------------------------- */
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, x-client-info, apikey, content-type",
};

/* ---------------------------- Supabase --------------------------------- */
const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_ANON_KEY") ?? "",
);

/* ----------------------- System Instructions --------------------------- */
const BASE_INSTRUCTIONS = `
# General AI Chat — System Instructions
- Answer concisely, clearly, in Markdown.
- Reply in the same language as the user.
- Start with ## TL;DR (one sentence).
- Use headings and bullets for readability.
`;

function buildInstructions(custom?: string, provider?: string) {
  let instr = BASE_INSTRUCTIONS;
  if (provider === "perplexity") {
    instr += "\n\nYou have access to **real-time web search**. Use it when relevant.";
  }
  const finalInstructions = custom ? `${custom}\n\n${instr}` : instr;
  return buildSecureSystemInstructions(finalInstructions);
}

/* ----------------------------- API ------------------------------------- */
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });

  try {
    /* ------------------------- Auth & Security Validation ------------------------- */
    const { user, supabase: sb, error: authError } = await validateAuthenticatedRequest(req);
    if (authError || !user) {
      safeLog('warn', 'Authentication failed', { error: authError });
      return new Response(JSON.stringify({ error: authError || "Authentication required" }), { 
        status: 401, 
        headers: corsHeaders 
      });
    }

    // Rate limiting
    const rateLimitCheck = checkRateLimit(user.id, 60); // 60 requests per minute
    if (!rateLimitCheck.allowed) {
      safeLog('warn', 'Rate limit exceeded', { 
        userId: user.id, 
        remaining: rateLimitCheck.remaining,
        resetTime: rateLimitCheck.resetTime 
      });
      return new Response(JSON.stringify({ 
        error: "Rate limit exceeded", 
        resetTime: rateLimitCheck.resetTime 
      }), { 
        status: 429, 
        headers: { 
          ...corsHeaders, 
          'X-RateLimit-Remaining': rateLimitCheck.remaining.toString(),
          'X-RateLimit-Reset': rateLimitCheck.resetTime.toString()
        } 
      });
    }

    /* ------------------------- Parse & Validate Input ------------------- */
    const { message, history = [], systemInstruction, modelId, sessionId, requestId, options = {} } = await req.json();
    
    // Start monitoring this request
    const requestMetrics = monitoring.startRequest({
      requestId: requestId || crypto.randomUUID(),
      userId: user.id,
      sessionId,
      provider: getModelConfig(modelId).provider,
      model: modelId
    });
    
    // Input sanitization and validation
    const sanitizationResult = sanitizeUserInput(message);
    if (sanitizationResult.rejected) {
      safeLog('warn', 'Malicious input detected', { 
        userId: user.id, 
        flags: sanitizationResult.flags,
        messageLength: message.length 
      });
      return new Response(JSON.stringify({ 
        error: "Input validation failed", 
        details: "Your message contains potentially harmful content" 
      }), { 
        status: 400, 
        headers: corsHeaders 
      });
    }
    
    // PII detection
    const piiCheck = detectPII(message);
    if (piiCheck.hasPII) {
      safeLog('info', 'PII detected in message', { 
        userId: user.id, 
        piiTypes: piiCheck.types 
      });
    }
    
    const sanitizedMessage = sanitizationResult.sanitized;
    const modelConfig = getModelConfig(modelId);
    const provider = getProvider(modelId);

    /* ------------------------- Session Validation & Handling -------------- */
    let activeSessionId = sessionId;
    
    // Validate session ownership if session exists
    if (activeSessionId) {
      const isOwner = await validateSessionOwnership(sb, activeSessionId, user.id);
      if (!isOwner) {
        safeLog('warn', 'Session ownership validation failed', { 
          userId: user.id, 
          sessionId: activeSessionId 
        });
        return new Response(JSON.stringify({ error: "Session access denied" }), { 
          status: 403, 
          headers: corsHeaders 
        });
      }
    } else {
      // Create new chat session
      const { data, error } = await sb
        .from("chat_sessions")
        .insert({ user_id: user.id, title: sanitizedMessage.slice(0, 50) })
        .select()
        .single();
      if (error) {
        safeLog('error', 'Failed to create session', { userId: user.id, error: error.message });
        throw error;
      }
      activeSessionId = data.id;
    }

    // Store user message with deduplication hash and PII handling
    const contentToStore = piiCheck.hasPII ? piiCheck.redacted : sanitizedMessage;
    const userMessageHash = await sb.rpc('generate_message_hash', {
      p_content: contentToStore,
      p_role: 'user',
      p_session_id: activeSessionId,
      p_request_id: requestId
    });
    
    // Insert user message with conflict handling and security metadata
    const { error: userMsgError } = await sb.from("messages").insert({
      session_id: activeSessionId,
      user_id: user.id,
      type: "user",
      content: contentToStore,
      request_id: requestId,
      message_hash: userMessageHash.data,
      metadata: { 
        pii_detected: piiCheck.hasPII,
        pii_types: piiCheck.types,
        security_flags: sanitizationResult.flags,
        original_length: message.length,
        sanitized: sanitizationResult.flags.length > 0
      }
    }).select().maybeSingle();
    
    // If duplicate hash error (23505), user message already exists - continue
    if (userMsgError && userMsgError.code !== '23505') {
      safeLog('error', 'Failed to store user message', { 
        userId: user.id, 
        sessionId: activeSessionId, 
        error: userMsgError.message 
      });
      throw userMsgError;
    }

    /* ------------------------- Build Messages ---------------- */
    const messages = [
      { role: "system", content: buildInstructions(systemInstruction, modelConfig.provider) },
      ...history,
      { role: "user", content: sanitizedMessage },
    ];

    /* ------------------------- Handle Image Generation ------- */
    if (provider.isImageProvider()) {
      const dalleProvider = provider as DalleProvider;
      const payload = dalleProvider.buildPayload(messages, { requestId, ...options });
      
      try {
        const result = await dalleProvider.generateImage(payload, requestId || crypto.randomUUID());
        
        // Clear image draft (best-effort)
        await sb.from("drafts").delete().eq("user_id", user.id).eq("kind", "image");
        
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      } catch (error: any) {
        console.error("[Image Generation] Error:", error);
        return new Response(JSON.stringify({ error: error.message || "Image generation failed" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
    }

    /* ------------------------- Handle Text Generation -------- */
    const secureOptions = enforceUsageLimits(options, { 
      maxPromptLength: 50000, 
      maxTokens: 8192, 
      rateLimitPerMinute: 60 
    });
    const payload = provider.buildPayload(messages, { max_tokens: 4096, ...secureOptions });
    
    let upstream: Response;
    let assistantMessageId: string | null = null;
    
    try {
      // Time the provider call with monitoring
      upstream = await monitoring.timeProviderCall(
        requestMetrics.requestId,
        modelConfig.provider,
        modelConfig.apiModel,
        async () => {
          // Use provider's retry-enabled request method if available
          if ('makeRequest' in provider && typeof provider.makeRequest === 'function') {
            return await (provider as any).makeRequest(payload);
          } else {
            // Fallback to direct fetch
            return await fetch(provider.getEndpoint(), {
              method: "POST",
              headers: {
                Authorization: `Bearer ${provider.getApiKey()}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify(payload),
            });
          }
        }
      );

      if (!upstream.ok) {
        const errorText = await upstream.text();
        throw new Error(`${modelConfig.provider} API error: ${upstream.status} - ${errorText}`);
      }

    } catch (error) {
      // Record failed request metrics
      monitoring.failRequest(requestMetrics.requestId, {
        errorCode: error.name || 'REQUEST_FAILED',
        errorMessage: error.message,
        retryCount: 0
      });
      safeLog('error', 'Text generation failed', { 
        userId: user.id, 
        sessionId: activeSessionId, 
        provider: modelConfig.provider,
        error: error.message 
      });

      // Save failed user message and assistant placeholder to maintain conversation consistency
      const failedAssistantHash = await sb.rpc('generate_message_hash', {
        p_content: `Error: Request failed`,
        p_role: 'assistant',
        p_session_id: activeSessionId,
        p_request_id: requestId
      });

      if (failedAssistantHash.data) {
        await sb.from("messages").insert({
          session_id: activeSessionId,
          user_id: user.id,
          type: "assistant",
          content: `Error: Request failed`,
          provider: modelConfig.provider,
          metadata: { model: modelConfig.apiModel, error: true },
          request_id: requestId,
          message_hash: failedAssistantHash.data,
          status: 'failed',
          error_details: { 
            error: "Request failed", 
            timestamp: new Date().toISOString(),
            retryable: true
          }
        }).select().maybeSingle();
      }

      return new Response(JSON.stringify({
        type: 'error',
        provider: modelConfig.provider,
        code: 'REQUEST_FAILED',
        message: 'Request failed',
        retryable: true,
        sessionId: activeSessionId
      }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    /* ------------------------- Streaming with Error Handling --------------------- */
    let assistantContent = "";
    let streamError: UnifiedError | null = null;
    let messageStatus = 'streaming';
    let totalInputTokens = 0;
    let totalOutputTokens = 0;

    // Pre-insert assistant message placeholder for partial content preservation
    const assistantPlaceholderHash = await sb.rpc('generate_message_hash', {
      p_content: "...", // Placeholder content
      p_role: 'assistant',
      p_session_id: activeSessionId,
      p_request_id: requestId
    });

    if (assistantPlaceholderHash.data) {
      const { data: placeholderMsg, error: placeholderError } = await sb.from("messages").insert({
        session_id: activeSessionId,
        user_id: user.id,
        type: "assistant",
        content: "...",
        provider: modelConfig.provider,
        metadata: { model: modelConfig.apiModel, placeholder: true },
        request_id: requestId,
        message_hash: assistantPlaceholderHash.data,
        status: 'streaming',
        retry_count: 0
      }).select().maybeSingle();

      if (!placeholderError && placeholderMsg) {
        assistantMessageId = placeholderMsg.id;
      }
    }

    const enhancedStream = wrapStreamWithErrorHandling(
      upstream.body!,
      modelConfig.provider as 'openai' | 'perplexity' | 'dalle',
      (error: UnifiedError) => {
        streamError = error;
        messageStatus = 'failed';
        console.error(`[${modelConfig.provider}] Stream error:`, error);
      },
      (partialContent: string) => {
        assistantContent = partialContent;
        messageStatus = 'partial';
        console.log(`[${modelConfig.provider}] Preserved partial content: ${partialContent.length} chars`);
      }
    );

    const stream = new ReadableStream({
      async start(controller) {
        const reader = enhancedStream.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              // Always send response.done when stream ends
              if (assistantContent.trim()) {
                // Complete request metrics if not already done
                if (messageStatus !== 'completed') {
                  monitoring.completeRequest(requestMetrics.requestId, {
                    inputTokens: totalInputTokens,
                    outputTokens: totalOutputTokens,
                    contentLength: assistantContent.length
                  });
                }
                
                controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                  type: "response.done", 
                  session_id: activeSessionId,
                  status: messageStatus 
                })}\n\n`));
              }
              break;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;
              const dataStr = line.slice(6);
              
              if (dataStr === "[DONE]") {
                messageStatus = 'completed';
                controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                  type: "response.done", 
                  session_id: activeSessionId,
                  status: messageStatus 
                })}\n\n`));
                continue;
              }
              
              try {
                // Check for error events from wrapped stream
                const parsed = JSON.parse(dataStr);
                if (parsed.type === 'error') {
                  streamError = parsed.error;
                  messageStatus = 'failed';
                  controller.enqueue(new TextEncoder().encode(line + "\n"));
                  continue;
                }

                // Use provider's unified parsing
                const normalizedDelta = provider.parseStreamChunk(dataStr);
                
                if (normalizedDelta?.type === "response.output.delta" && normalizedDelta.content) {
                  assistantContent += normalizedDelta.content;
                  messageStatus = 'streaming';
                  
                  // Track token usage if available
                  if (normalizedDelta.inputTokens) totalInputTokens += normalizedDelta.inputTokens;
                  if (normalizedDelta.outputTokens) totalOutputTokens += normalizedDelta.outputTokens;
                  
                  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                    type: "response.output.delta", 
                    output: { content: normalizedDelta.content } 
                  })}\n\n`));
                }
                
                
                if (normalizedDelta?.type === "response.done") {
                  messageStatus = 'completed';
                  
                  // Complete request metrics
                  monitoring.completeRequest(requestMetrics.requestId, {
                    inputTokens: totalInputTokens,
                    outputTokens: totalOutputTokens,
                    contentLength: assistantContent.length
                  });
                  
                  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                    type: "response.done", 
                    session_id: activeSessionId,
                    status: messageStatus 
                  })}\n\n`));
                }
              } catch {
                // ignore bad chunks but continue streaming
              }
            }
          }
        } catch (streamingError) {
          safeLog('error', 'Streaming error occurred', { 
            userId: user.id, 
            sessionId: activeSessionId, 
            provider: modelConfig.provider 
          });
          messageStatus = 'failed';
          
          // Record failed request
          monitoring.failRequest(requestMetrics.requestId, {
            errorCode: 'STREAMING_ERROR',
            errorMessage: 'Streaming failed',
            retryCount: 0
          });
          
          streamError = {
            type: 'error',
            provider: modelConfig.provider as 'openai' | 'perplexity' | 'dalle',
            code: 'STREAMING_ERROR',
            message: 'Streaming failed',
            retryable: true
          };
          
          // Send error to client
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({
            type: 'error',
            error: streamError
          })}\n\n`));
        } finally {
          controller.close();

          // Background task to update database with final state
          EdgeRuntime.waitUntil((async () => {
            try {
              if (assistantMessageId) {
                // Generate final hash for the complete content
                const finalContent = assistantContent.trim() || 
                  (streamError ? `Error: ${streamError.message}` : "Response incomplete");
                
                const finalHash = await sb.rpc('generate_message_hash', {
                  p_content: finalContent,
                  p_role: 'assistant',
                  p_session_id: activeSessionId,
                  p_request_id: requestId
                });

                if (finalHash.data) {
                  // Update the placeholder message with final content
                  const updateData: any = {
                    content: finalContent,
                    message_hash: finalHash.data,
                    status: messageStatus,
                    metadata: { 
                      model: modelConfig.apiModel,
                      placeholder: false,
                      final: true,
                      content_length: finalContent.length
                    }
                  };

                  if (streamError) {
                    updateData.error_details = {
                      ...streamError,
                      timestamp: new Date().toISOString(),
                      partial_content_length: assistantContent.length
                    };
                  }

                  await sb.from("messages")
                    .update(updateData)
                    .eq('id', assistantMessageId);

                  safeLog('info', 'Assistant message updated', { 
                    userId: user.id, 
                    sessionId: activeSessionId, 
                    messageStatus, 
                    contentLength: finalContent.length 
                  });
                }
              }
            } catch (dbError) {
              safeLog('error', 'Failed to update assistant message', { 
                userId: user.id, 
                sessionId: activeSessionId 
              });
            }
          })());
        }
      },
    });

    return new Response(stream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
    });

  } catch (err: any) {
    safeLog('error', 'Unexpected error in ai-chat-stream', { error: err.message });
    
    // Structured error response without exposing internal details
    const isProviderError = err.message?.includes("API") || err.message?.includes("provider");
    
    return new Response(JSON.stringify({ 
      error: isProviderError ? "Service temporarily unavailable" : "An error occurred",
      details: "Please try again later"
    }), { 
      status: isProviderError ? 503 : 500, 
      headers: corsHeaders 
    });
  }
});
