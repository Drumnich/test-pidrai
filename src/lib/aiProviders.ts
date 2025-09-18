import { ModelConfig } from '@/config/models';

export interface AIProviderConfig {
  baseUrl: string;
  defaultHeaders: Record<string, string>;
  authHeader: (apiKey: string) => Record<string, string>;
  formatRequest: (model: string, messages: any[], config?: any) => any;
  parseResponse: (response: any) => any;
}

export const AI_PROVIDERS: Record<string, AIProviderConfig> = {
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    defaultHeaders: {
      'Content-Type': 'application/json',
    },
    authHeader: (apiKey: string) => ({
      'Authorization': `Bearer ${apiKey}`,
    }),
    formatRequest: (model: string, messages: any[], config = {}) => {
      const isNewModel = model.includes('gpt-5') || model.includes('gpt-4.1') || model.includes('o3') || model.includes('o4');
      
      const baseRequest = {
        model,
        messages,
        stream: true,
        ...config,
      };

      if (isNewModel) {
        return {
          ...baseRequest,
          max_completion_tokens: config.max_tokens || 4096,
        };
      } else {
        return {
          ...baseRequest,
          max_tokens: config.max_tokens || 4096,
          temperature: config.temperature || 0.7,
        };
      }
    },
    parseResponse: (response: any) => response,
  },
  perplexity: {
    baseUrl: 'https://api.perplexity.ai',
    defaultHeaders: {
      'Content-Type': 'application/json',
    },
    authHeader: (apiKey: string) => ({
      'Authorization': `Bearer ${apiKey}`,
    }),
    formatRequest: (model: string, messages: any[], config = {}) => ({
      model,
      messages,
      stream: true,
      temperature: config.temperature || 0.2,
      top_p: config.top_p || 0.9,
      max_tokens: config.max_tokens || 8000,
      return_images: false,
      return_related_questions: false,
      search_recency_filter: 'month',
      frequency_penalty: 1,
      presence_penalty: 0,
      ...config,
    }),
    parseResponse: (response: any) => response,
  },
};

export const getProviderConfig = (provider: string): AIProviderConfig | undefined => {
  return AI_PROVIDERS[provider];
};

export const buildSystemMessage = (modelConfig: ModelConfig, customInstruction?: string): any => {
  const baseInstruction = modelConfig.systemInstruction || 'You are a helpful AI assistant.';
  const instruction = customInstruction ? `${baseInstruction}\n\n${customInstruction}` : baseInstruction;
  
  return {
    role: 'system',
    content: instruction,
  };
};