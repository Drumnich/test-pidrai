# AI Chat Stream - Unified Provider System

## Overview

The `ai-chat-stream` edge function has been refactored to implement a unified provider abstraction layer that handles all AI interactions (text, image, and research) through a single endpoint.

## 🏗️ Architecture

### Provider Abstraction Layer

```
supabase/functions/ai-chat-stream/
├── providers/
│   ├── types.ts              # Common interfaces and types
│   ├── openaiProvider.ts     # OpenAI chat & responses API
│   ├── perplexityProvider.ts # Perplexity research with web access
│   ├── dalleProvider.ts      # DALL-E image generation
│   └── index.ts              # Provider factory and model configs
└── index.ts                  # Main edge function
```

### Key Features

- ✅ **Unified Endpoint**: Single `ai-chat-stream` function handles all provider types
- ✅ **Configurable Models**: Environment variable override for `DEFAULT_MODEL_ID`
- ✅ **Correct Payload Fields**: Provider-specific payload formatting (max_tokens vs max_completion_tokens)
- ✅ **Streaming Normalization**: Unified streaming event format across providers
- ✅ **Image Generation**: DALL-E integration with automatic Supabase storage
- ✅ **Enhanced Error Handling**: Structured error responses with provider-specific messaging
- ✅ **Easy Extension**: Add new providers by implementing the `Provider` interface

## 🚀 Usage

### Text Generation
```javascript
const response = await supabase.functions.invoke('ai-chat-stream', {
  body: {
    message: "Explain quantum computing",
    modelId: "gpt-5-mini",
    history: [...],
    systemInstruction: "You are a helpful assistant"
  }
});
```

### Image Generation  
```javascript
const response = await supabase.functions.invoke('ai-chat-stream', {
  body: {
    message: "A serene mountain landscape with a crystal clear lake",
    modelId: "dall-e-3",
    options: { size: "1024x1024" }
  }
});
```

### Research with Web Access
```javascript
const response = await supabase.functions.invoke('ai-chat-stream', {
  body: {
    message: "What are the latest developments in renewable energy?",
    modelId: "sonar-large"
  }
});
```

## 🔧 Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DEFAULT_MODEL_ID` | `gpt-5-mini` | Override default model selection |
| `OPENAI_API_KEY` | - | OpenAI API key for GPT and DALL-E |
| `SONAR_API_KEY` | - | Perplexity API key for research models |

### Model Configurations

Current supported models:

```typescript
const MODEL_CONFIGS = {
  "gpt-5-mini": { provider: "openai", apiModel: "gpt-5-mini-2025-08-07", endpoint: "/responses" },
  "gpt-4o": { provider: "openai", apiModel: "gpt-4o", endpoint: "/chat/completions" },
  "gpt-4o-mini": { provider: "openai", apiModel: "gpt-4o-mini", endpoint: "/chat/completions" },
  "sonar-large": { provider: "perplexity", apiModel: "llama-3.1-sonar-large-128k-online" },
  "sonar-pro": { provider: "perplexity", apiModel: "sonar-pro" },
  "dall-e-3": { provider: "dalle", apiModel: "dall-e-3" },
  "dall-e-2": { provider: "dalle", apiModel: "dall-e-2" }
}
```

## 🏃 Adding New Providers

1. **Create Provider Class**: Implement the `Provider` interface in `providers/yourProvider.ts`
2. **Add to Factory**: Update `providers/index.ts` to include your provider
3. **Update Model Config**: Add model configurations for your provider
4. **Add API Keys**: Ensure environment variables are set

### Example Provider Implementation

```typescript
export class YourProvider implements Provider {
  buildPayload(messages: any[], options: any): ProviderPayload {
    // Format request for your API
  }
  
  getEndpoint(): string {
    return "https://your-api.com/v1/chat";
  }
  
  parseStreamChunk(chunk: string): NormalizedDelta | null {
    // Parse streaming response to unified format
  }
  
  getApiKey(): string {
    return Deno.env.get("YOUR_API_KEY") ?? "";
  }
  
  isImageProvider(): boolean {
    return false;
  }
}
```

## 📊 Benefits

### Before Refactor
- ❌ Hardcoded model selection
- ❌ Duplicated auth/error logic across functions 
- ❌ Provider-specific payload mismatches
- ❌ Separate image-send function
- ❌ Inconsistent streaming formats

### After Refactor  
- ✅ Configurable model defaults via environment
- ✅ Single unified endpoint with shared logic
- ✅ Provider-appropriate payload formatting
- ✅ Integrated image generation
- ✅ Normalized streaming events across all providers
- ✅ Easy to add new providers (Anthropic, Gemini, etc.)

## 🔄 Migration from image-send

The old `image-send` function is now **deprecated**. Update your code:

```diff
- const response = await supabase.functions.invoke('image-send', {
-   body: { prompt, requestId }
- });

+ const response = await supabase.functions.invoke('ai-chat-stream', {
+   body: { 
+     message: prompt, 
+     modelId: 'dall-e-3',
+     requestId 
+   }
+ });
```

## 🛠️ Troubleshooting

### Common Issues

1. **"Model not available" error**: Check that the appropriate API key environment variable is set
2. **Payload field errors**: Verify your provider's `buildPayload` method uses correct field names
3. **Streaming issues**: Ensure `parseStreamChunk` returns proper `NormalizedDelta` format

### Logging

All providers include comprehensive logging for debugging:
```
[Provider] Success: { model, path, contentType, etc... }
[Provider] API error: status, errorText
```

Check the Supabase Edge Function logs for detailed error information.