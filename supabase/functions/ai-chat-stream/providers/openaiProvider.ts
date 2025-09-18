import { Provider, ProviderPayload, NormalizedDelta } from './types.ts';
import { fetchWithRetry, createUnifiedError } from './errorHandling.ts';
import { getRotatedApiKey } from '../../_shared/security.ts';

export class OpenAIProvider implements Provider {
  private apiKey: string;
  private modelId: string;
  private endpoint: string;

  constructor(modelId: string, endpoint: string = '/responses') {
    this.modelId = modelId;
    this.endpoint = endpoint;
    this.apiKey = getRotatedApiKey('OPENAI') || Deno.env.get("OPENAI_API_KEY_ASSISTANT") || Deno.env.get("OPENAI_API_KEY") || "";
    
    if (!this.apiKey) {
      throw new Error("OpenAI API key not found");
    }
  }

  buildPayload(messages: any[], options: any = {}): ProviderPayload {
    if (this.endpoint === '/responses') {
      // Use Responses API format for newer models
      return {
        model: this.modelId,
        stream: true,
        input: messages.filter((m: any) => m.role === "user").map((m: any) => m.content).join("\n"),
        instructions: messages.find((m: any) => m.role === "system")?.content,
        max_output_tokens: options.max_tokens ?? 4096,
      };
    } else {
      // Use Chat Completions API for legacy models
      const isNewModel = this.modelId.includes('gpt-5') || 
                        this.modelId.includes('gpt-4.1') || 
                        this.modelId.includes('o3') || 
                        this.modelId.includes('o4');
      
      const basePayload: ProviderPayload = {
        model: this.modelId,
        messages,
        stream: true,
      };

      if (isNewModel) {
        basePayload.max_completion_tokens = options.max_tokens ?? 4096;
      } else {
        basePayload.max_tokens = options.max_tokens ?? 4096;
        basePayload.temperature = options.temperature ?? 0.7;
      }

      return basePayload;
    }
  }

  getEndpoint(): string {
    return `https://api.openai.com/v1${this.endpoint}`;
  }

  async makeRequest(payload: ProviderPayload): Promise<Response> {
    const options: RequestInit = {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    };

    return fetchWithRetry(this.getEndpoint(), options, undefined, 'openai');
  }

  parseStreamChunk(chunk: string): NormalizedDelta | null {
    try {
      const data = JSON.parse(chunk);

      // Handle Responses API format
      if (data.type === "response.output_text.delta" && data.delta) {
        return {
          type: "response.output.delta",
          content: data.delta
        };
      }

      if (data.type === "response.completed") {
        return {
          type: "response.done"
        };
      }

      // Handle Chat Completions API format
      if (data.choices) {
        for (const choice of data.choices) {
          if (choice.delta?.content) {
            return {
              type: "response.output.delta",
              content: choice.delta.content
            };
          }
          if (choice.finish_reason === "stop") {
            return {
              type: "response.done"
            };
          }
        }
      }

      return null;
    } catch {
      return null;
    }
  }

  getApiKey(): string {
    return this.apiKey;
  }

  isImageProvider(): boolean {
    return false;
  }
}