import { MessageSquare, Brain, Palette } from 'lucide-react';

export interface ModelConfig {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  provider: 'openai' | 'perplexity';
  type: 'text' | 'image' | 'research';
  endpoint: string;
  apiModel: string;
  capabilities: {
    streaming: boolean;
    webAccess: boolean;
    vision: boolean;
    maxTokens?: number;
  };
  systemInstruction?: string;
}

export const MODEL_CONFIGS: Record<string, ModelConfig> = {
  'gpt-5-mini': {
    id: 'gpt-5-mini',
    name: 'ChatGPT (Text)',
    description: 'Fast and efficient for most tasks',
    icon: MessageSquare,
    provider: 'openai',
    type: 'text',
    endpoint: 'ai-chat-stream',
    apiModel: 'gpt-5-mini-2025-08-07',
    capabilities: {
      streaming: true,
      webAccess: false,
      vision: false,
      maxTokens: 4096
    },
    systemInstruction: 'You are a helpful AI assistant. Provide clear, accurate, and helpful responses.'
  },
  'sonar-large': {
    id: 'sonar-large',
    name: 'Sonar Pro (Research)',
    description: 'Advanced reasoning with web access',
    icon: Brain,
    provider: 'perplexity',
    type: 'research',
    endpoint: 'ai-chat-stream',
    apiModel: 'llama-3.1-sonar-large-128k-online',
    capabilities: {
      streaming: true,
      webAccess: true,
      vision: false,
      maxTokens: 8000
    },
    systemInstruction: 'You are a research assistant with access to current web information. Provide well-researched, factual responses with proper citations when using web sources.'
  },
  'dall-e-3': {
    id: 'dall-e-3',
    name: 'Dall E (Images)',
    description: 'Advanced image generation',
    icon: Palette,
    provider: 'openai',
    type: 'image',
    endpoint: 'ai-chat-stream',
    apiModel: 'dall-e-3',
    capabilities: {
      streaming: false,
      webAccess: false,
      vision: false
    },
    systemInstruction: 'Generate high-quality images based on detailed text descriptions.'
  }
};

export const getModelConfig = (modelId: string): ModelConfig | undefined => {
  return MODEL_CONFIGS[modelId];
};

export const getModelsByType = (type: 'text' | 'image' | 'research'): ModelConfig[] => {
  return Object.values(MODEL_CONFIGS).filter(model => model.type === type);
};

export const getModelsByProvider = (provider: 'openai' | 'perplexity'): ModelConfig[] => {
  return Object.values(MODEL_CONFIGS).filter(model => model.provider === provider);
};

// Allow override via environment variable (for development/testing)
export const DEFAULT_MODEL_ID = 'gpt-5-mini';