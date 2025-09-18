import { Provider, ProviderPayload, NormalizedDelta } from './types.ts';
import { fetchWithRetry, createUnifiedError } from './errorHandling.ts';
import { getRotatedApiKey } from '../../_shared/security.ts';

export class PerplexityProvider implements Provider {
  private apiKey: string;
  private modelId: string;

  constructor(modelId: string) {
    this.modelId = modelId;
    this.apiKey = getRotatedApiKey('SONAR') || Deno.env.get("SONAR_API_KEY") || "";
    
    if (!this.apiKey) {
      throw new Error("Perplexity API key not found");
    }
  }

  buildPayload(messages: any[], options: any = {}): ProviderPayload {
    return {
      model: this.modelId,
      messages,
      stream: true,
      temperature: options.temperature ?? 0.2,
      top_p: options.top_p ?? 0.9,
      max_tokens: options.max_tokens ?? 8000,
      return_images: false,
      return_related_questions: false,
      search_recency_filter: 'month',
      frequency_penalty: 1,
      presence_penalty: 0,
    };
  }

  getEndpoint(): string {
    return "https://api.perplexity.ai/chat/completions";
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

    return fetchWithRetry(this.getEndpoint(), options, undefined, 'perplexity');
  }

  parseStreamChunk(chunk: string): NormalizedDelta | null {
    try {
      const data = JSON.parse(chunk);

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