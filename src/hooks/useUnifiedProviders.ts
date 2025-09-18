import { useState, useCallback } from 'react';
import { sendChatMessage, sendChatMessageToBackend, sendImageGenerationRequest, sendMusicGenerationRequest } from '@/services/aiMessageService';

export type AIProvider = 'openai' | 'perplexity' | 'dalle' | 'suno';

interface UnifiedProviderParams {
  sessionId: string;
  userPrompt: string;
  provider: AIProvider;
  model?: string;
  parentMessageId?: string;
}

/**
 * Hook for managing unified AI provider requests with threaded support
 */
export const useUnifiedProviders = () => {
  const [isLoading, setIsLoading] = useState(false);

  const sendUnifiedRequest = useCallback(async (params: UnifiedProviderParams) => {
    setIsLoading(true);
    try {
      const requestId = crypto.randomUUID();

      switch (params.provider) {
        case 'dalle':
          const imageResponse = await sendImageGenerationRequest({
            prompt: params.userPrompt,
            requestId
          });
          return { requestId, response: imageResponse };

        case 'suno':
          const musicResponse = await sendMusicGenerationRequest({
            prompt: params.userPrompt,
            requestId
          });
          return { requestId, response: musicResponse };

        case 'perplexity':
          const perplexityResponse = await sendChatMessage({
            message: params.userPrompt,
            sessionId: params.sessionId,
            provider: 'perplexity',
            parentMessageId: params.parentMessageId,
            metadata: { model: 'llama-3.1-sonar-small-128k-online' }
          });
          return { requestId, response: perplexityResponse };

        case 'openai':
        default:
          const openaiResponse = await sendChatMessage({
            message: params.userPrompt,
            sessionId: params.sessionId,
            provider: 'openai',
            parentMessageId: params.parentMessageId,
            metadata: { model: params.model || 'gpt-4o-mini' }
          });
          return { requestId, response: openaiResponse };
      }
    } catch (error) {
      console.error(`Error with ${params.provider} request:`, error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendOpenAIMessage = useCallback(async (message: string, sessionId?: string, parentMessageId?: string) => {
    return await sendChatMessage({
      message,
      sessionId,
      provider: 'openai',
      parentMessageId
    });
  }, []);

  const sendPerplexityMessage = useCallback(async (message: string, sessionId?: string, parentMessageId?: string) => {
    return await sendChatMessage({
      message,
      sessionId,
      provider: 'perplexity',
      parentMessageId
    });
  }, []);

  return {
    sendUnifiedRequest,
    sendOpenAIMessage,
    sendPerplexityMessage,
    isLoading
  };
};