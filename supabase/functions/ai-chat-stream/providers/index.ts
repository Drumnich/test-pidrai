import { OpenAIProvider } from './openaiProvider.ts';
import { PerplexityProvider } from './perplexityProvider.ts';
import { DalleProvider } from './dalleProvider.ts';
import { Provider } from './types.ts';

// Model configurations with provider mapping
export const MODEL_CONFIGS = {
  "gpt-5-mini": {
    provider: "openai",
    apiModel: "gpt-5-mini-2025-08-07",
    endpoint: "/responses",
  },
  "gpt-4o": {
    provider: "openai", 
    apiModel: "gpt-4o",
    endpoint: "/chat/completions",
  },
  "gpt-4o-mini": {
    provider: "openai",
    apiModel: "gpt-4o-mini", 
    endpoint: "/chat/completions",
  },
  "sonar-large": {
    provider: "perplexity",
    apiModel: "llama-3.1-sonar-large-128k-online",
    endpoint: "/chat/completions",
  },
  "sonar-pro": {
    provider: "perplexity",
    apiModel: "sonar-pro",
    endpoint: "/chat/completions",
  },
  "dall-e-3": {
    provider: "dalle",
    apiModel: "dall-e-3",
    endpoint: "/images/generations",
  },
  "dall-e-2": {
    provider: "dalle",
    apiModel: "dall-e-2", 
    endpoint: "/images/generations",
  },
} as const;

type ModelKey = keyof typeof MODEL_CONFIGS;

// Allow override via environment variable
export const DEFAULT_MODEL_ID = (Deno.env.get("DEFAULT_MODEL_ID") || "gpt-5-mini") as ModelKey;

export function getModelConfig(modelId?: string) {
  const key = (modelId as ModelKey) in MODEL_CONFIGS ? (modelId as ModelKey) : DEFAULT_MODEL_ID;
  return MODEL_CONFIGS[key];
}

export function getProvider(modelId?: string): Provider {
  const config = getModelConfig(modelId);
  
  switch (config.provider) {
    case "openai":
      return new OpenAIProvider(config.apiModel, config.endpoint);
    case "perplexity":
      return new PerplexityProvider(config.apiModel);
    case "dalle":
      return new DalleProvider(config.apiModel);
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
}