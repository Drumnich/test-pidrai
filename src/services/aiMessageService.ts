import { supabase } from "@/integrations/supabase/client";
import { ConversationMessage } from "@/hooks/conversation/types";

/**
 * Parameters for sending a chat message to the backend AI service
 */
export interface ChatMessageParams {
  message: string;
  sessionId?: string | null;
  persona?: string;
  provider?: 'openai' | 'perplexity' | 'dalle' | 'suno';
  parentMessageId?: string | null;
  metadata?: {
    imageUrl?: string;
    audioUrl?: string;
    searchDomain?: string;
    model?: string;
    [key: string]: any;
  };
}

/**
 * Send unified message to backend AI service
 */
export const sendChatMessage = async (params: ChatMessageParams): Promise<ConversationMessage[]> => {
  const response = await supabase.functions.invoke('chat-send', {
    body: {
      message: params.message,
      sessionId: params.sessionId,
      persona: params.persona,
      provider: params.provider || 'openai',
      parentMessageId: params.parentMessageId,
      metadata: params.metadata
    }
  });

  if (response.error) {
    throw new Error(response.error.message || 'Failed to send message');
  }

  return response.data || [];
};

/**
 * Parameters for sending code analysis requests
 */
interface CodeAnalysisParams {
  projectId: string;
  prompt: string;
  code: string;
  language?: string;
  requestId?: string;
}

/**
 * Parameters for music generation requests
 */
interface MusicGenerationParams {
  prompt: string;
  requestId?: string;
}

/**
 * Parameters for image generation requests
 */
interface ImageGenerationParams {
  prompt: string;
  size?: string;
  requestId?: string;
}

/**
 * Response type for image generation requests
 */
interface ImageGenerationResponse {
  requestId: string;
  url: string;
  path: string;
  contentType?: string;
  filename?: string;
}

/**
 * Legacy interface - kept for backward compatibility
 */
interface LegacyChatMessageParams {
  sessionId: string;
  text: string;
  model?: string;
  requestId?: string;
  fileId?: string;
  fileMetadata?: any;
  provider?: 'openai' | 'perplexity' | 'dalle' | 'suno';
}

/**
 * Sends a chat message to the AI backend service with streaming support
 * 
 * @param {LegacyChatMessageParams} params - Configuration object for the chat request
 * @param {string} params.sessionId - Unique identifier for the conversation session
 * @param {string} params.text - User's message text to send to AI
 * @param {string} [params.model] - AI model to use (defaults to system default)
 * @param {string} [params.requestId] - Optional request tracking ID (auto-generated if not provided)
 * @param {string} [params.fileId] - Optional file attachment ID
 * @param {any} [params.fileMetadata] - Metadata for attached files
 * 
 * @returns {Promise<{requestId: string}>} Promise resolving to request tracking information
 * 
 * @throws {Error} When chat service is unavailable or request fails
 * 
 * @example
 * ```typescript
 * const result = await sendChatMessageToBackend({
 *   sessionId: 'session-123',
 *   text: 'Hello, how can you help me?',
 *   model: 'gpt-4'
 * });
 * console.log('Request ID:', result.requestId);
 * ```
 */
export async function sendChatMessageToBackend(params: LegacyChatMessageParams): Promise<{requestId: string}> {
  const requestId = params.requestId || crypto.randomUUID();
  const { error } = await supabase.functions.invoke('chat-send', {
    body: { 
      sessionId: params.sessionId, 
      userText: params.text, 
      requestId, 
      model: params.model,
      fileId: params.fileId,
      fileMetadata: params.fileMetadata,
      provider: params.provider || 'openai'
    },
  });
  if (error) throw new Error(error.message || 'chat-send failed');
  return { requestId };
}

/**
 * Sends a code analysis request to the backend development assistant
 * 
 * @param {CodeAnalysisParams} params - Configuration object for the code analysis request
 * @param {string} params.projectId - Unique identifier for the project
 * @param {string} params.prompt - User's prompt describing what they want to analyze or improve
 * @param {string} params.code - The source code to analyze
 * @param {string} [params.language] - Programming language of the code (auto-detected if not provided)
 * @param {string} [params.requestId] - Optional request tracking ID (auto-generated if not provided)
 * 
 * @returns {Promise<{requestId: string}>} Promise resolving to request tracking information
 * 
 * @throws {Error} When code analysis service is unavailable or request fails
 * 
 * @example
 * ```typescript
 * const result = await sendCodeAnalysisRequest({
 *   projectId: 'project-456',
 *   prompt: 'Optimize this function for better performance',
 *   code: 'function calculate() { ... }',
 *   language: 'javascript'
 * });
 * console.log('Analysis request ID:', result.requestId);
 * ```
 */
export async function sendCodeAnalysisRequest(params: CodeAnalysisParams): Promise<{requestId: string}> {
  const requestId = params.requestId || crypto.randomUUID();
  const { error } = await supabase.functions.invoke('codeAnalysis', {
    body: { projectId: params.projectId, userPrompt: params.prompt, editorCode: params.code, language: params.language, requestId },
  });
  if (error) throw new Error(error.message || 'codeAnalysis failed');
  return { requestId };
}

/**
 * Sends a music generation request to the AI music creation service
 * 
 * @param {MusicGenerationParams} params - Configuration object for the music generation request
 * @param {string} params.prompt - Description of the music to generate (genre, mood, instruments, etc.)
 * @param {string} [params.requestId] - Optional request tracking ID (auto-generated if not provided)
 * 
 * @returns {Promise<{requestId: string}>} Promise resolving to request tracking information
 * 
 * @throws {Error} When music generation service is unavailable or request fails
 * 
 * @example
 * ```typescript
 * const result = await sendMusicGenerationRequest({
 *   prompt: 'Upbeat electronic music with heavy bass, 120 BPM'
 * });
 * console.log('Music generation request ID:', result.requestId);
 * ```
 */
export async function sendMusicGenerationRequest(params: MusicGenerationParams): Promise<{requestId: string}> {
  const requestId = params.requestId || crypto.randomUUID();
  const { error } = await supabase.functions.invoke('music-send', {
    body: { prompt: params.prompt, requestId },
  });
  if (error) throw new Error(error.message || 'music-send failed');
  return { requestId };
}

/**
 * Sends an image generation request to the AI image creation service
 * 
 * @param {ImageGenerationParams} params - Configuration object for the image generation request
 * @param {string} params.prompt - Description of the image to generate (style, content, composition, etc.)
 * @param {string} [params.size] - Desired image dimensions (e.g., '1024x1024', '512x512')
 * @param {string} [params.requestId] - Optional request tracking ID (auto-generated if not provided)
 * 
 * @returns {Promise<ImageGenerationResponse>} Promise resolving to image generation result with storage information
 * 
 * @throws {Error} When image generation service is unavailable or request fails
 * 
 * @example
 * ```typescript
 * const result = await sendImageGenerationRequest({
 *   prompt: 'A serene mountain landscape with a crystal clear lake',
 *   size: '1024x1024'
 * });
 * console.log('Generated image URL:', result.url);
 * console.log('Storage path:', result.path);
 * ```
 */
export async function sendImageGenerationRequest(params: ImageGenerationParams): Promise<ImageGenerationResponse> {
  const requestId = params.requestId || crypto.randomUUID();
  const { data, error } = await supabase.functions.invoke('ai-chat-stream', {
    body: { 
      message: params.prompt, 
      modelId: 'dall-e-3',
      requestId,
      options: { size: params.size }
    },
  });
  if (error) throw new Error(error.message || 'Image generation failed');

  // Ensure we only return Storage info
  return {
    requestId,
    url: (data as any)?.url as string,            // required
    path: (data as any)?.path as string,          // "generated-files/generated/<uuid>.<ext>"
    contentType: (data as any)?.contentType as string | undefined,
    filename: (data as any)?.filename as string | undefined,
  };
}