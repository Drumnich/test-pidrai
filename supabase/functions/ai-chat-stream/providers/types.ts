// Provider abstraction types
export interface NormalizedDelta {
  type: 'response.output.delta' | 'response.done' | 'response.error';
  content?: string;
  sessionId?: string;
  error?: string;
}

export interface ProviderPayload {
  model: string;
  messages?: any[];
  prompt?: string;
  stream?: boolean;
  max_tokens?: number;
  max_completion_tokens?: number;
  max_output_tokens?: number;
  temperature?: number;
  size?: string;
  response_format?: string;
  n?: number;
  [key: string]: any;
}

export interface Provider {
  buildPayload(messages: any[], options: any): ProviderPayload;
  getEndpoint(): string;
  parseStreamChunk(chunk: string): NormalizedDelta | null;
  getApiKey(): string;
  isImageProvider(): boolean;
}