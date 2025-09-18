
/**
 * Represents a single message in a conversation between user and AI assistant
 */
export interface ConversationMessage {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
  url?: string;
  filename?: string;
  contentType?: string;
  fileId?: string;
  fileMetadata?: {
    filename: string;
    contentType: string;
    fileSize: number;
    previewData: any;
  };
  // NEW
  streaming?: boolean;           // render as "typing…"
  responseId?: string | null;    // Responses API id for continuity
  provider?: 'openai' | 'perplexity' | 'dalle' | 'suno';  // AI provider
  parentMessageId?: string | null;  // For threaded replies
  metadata?: {                   // Additional provider-specific metadata
    imageUrl?: string;           // For DALL·E responses
    audioUrl?: string;           // For Suno responses
    searchDomain?: string;       // For Perplexity searches
    model?: string;              // Model used for generation
    error?: boolean;             // Whether this message had an error
    partial?: boolean;           // Whether this is a partial response
    retryable?: boolean;         // Whether error can be retried
    [key: string]: any;
  };
  // Error handling properties
  error?: {
    type: 'error';
    provider: string;
    code: string;
    message: string;
    retryable: boolean;
  };
  status?: 'completed' | 'streaming' | 'failed' | 'partial';
  retryCount?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  starred: boolean;
  updated_at: string;
  created_at: string;
  persona?: string;
}
