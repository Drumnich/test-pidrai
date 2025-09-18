// Unified error handling and retry logic for AI providers

export interface UnifiedError {
  type: 'error';
  provider: 'openai' | 'perplexity' | 'dalle';
  code: string;
  message: string;
  retryable: boolean;
  statusCode?: number;
  originalError?: any;
}

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number; // in milliseconds
  maxDelay: number;
  retryableStatusCodes: number[];
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 2,
  baseDelay: 1000,
  maxDelay: 10000,
  retryableStatusCodes: [429, 502, 503, 504, 520, 521, 522, 523, 524]
};

/**
 * Determine if an error is retryable based on status code or error type
 */
export function isRetryableError(error: any, statusCode?: number): boolean {
  // Network timeout/connection errors
  if (error?.name === 'AbortError' || error?.name === 'TimeoutError') {
    return true;
  }
  
  // Rate limiting and server errors
  if (statusCode && DEFAULT_RETRY_CONFIG.retryableStatusCodes.includes(statusCode)) {
    return true;
  }
  
  // Provider-specific retryable patterns
  if (error?.message) {
    const message = error.message.toLowerCase();
    return message.includes('rate limit') ||
           message.includes('timeout') ||
           message.includes('connection') ||
           message.includes('temporary') ||
           message.includes('server error');
  }
  
  return false;
}

/**
 * Calculate exponential backoff delay
 */
export function calculateBackoffDelay(attempt: number, config: RetryConfig = DEFAULT_RETRY_CONFIG): number {
  const delay = config.baseDelay * Math.pow(2, attempt);
  return Math.min(delay, config.maxDelay);
}

/**
 * Create unified error response
 */
export function createUnifiedError(
  provider: 'openai' | 'perplexity' | 'dalle',
  error: any,
  statusCode?: number
): UnifiedError {
  let message = 'An unexpected error occurred';
  let code = 'UNKNOWN_ERROR';
  
  // Parse different error formats
  if (error?.message) {
    message = error.message;
  } else if (typeof error === 'string') {
    message = error;
  } else if (error?.error?.message) {
    message = error.error.message;
  }
  
  // Determine error code based on status or content
  if (statusCode) {
    switch (statusCode) {
      case 401:
        code = 'AUTHENTICATION_ERROR';
        message = 'Invalid API key or authentication failed';
        break;
      case 403:
        code = 'PERMISSION_DENIED';
        message = 'Access forbidden - check your permissions';
        break;
      case 429:
        code = 'RATE_LIMIT_EXCEEDED';
        message = 'Rate limit exceeded - please try again later';
        break;
      case 500:
      case 502:
      case 503:
      case 504:
        code = 'SERVER_ERROR';
        message = 'Server temporarily unavailable - retrying automatically';
        break;
      default:
        code = `HTTP_${statusCode}`;
    }
  } else if (message.toLowerCase().includes('rate limit')) {
    code = 'RATE_LIMIT_EXCEEDED';
  } else if (message.toLowerCase().includes('timeout')) {
    code = 'TIMEOUT_ERROR';
  }
  
  return {
    type: 'error',
    provider,
    code,
    message,
    retryable: isRetryableError(error, statusCode),
    statusCode,
    originalError: error
  };
}

/**
 * Fetch with retry logic and timeout
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
  provider: 'openai' | 'perplexity' | 'dalle' = 'openai'
): Promise<Response> {
  let lastError: any;
  
  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      console.log(`[${provider}] Attempt ${attempt + 1}/${config.maxRetries + 1} for request`);
      
      // Add timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      // Success - return response
      if (response.ok) {
        if (attempt > 0) {
          console.log(`[${provider}] Request succeeded on retry attempt ${attempt + 1}`);
        }
        return response;
      }
      
      // Check if error is retryable
      const isRetryable = config.retryableStatusCodes.includes(response.status);
      
      if (attempt < config.maxRetries && isRetryable) {
        const delay = calculateBackoffDelay(attempt, config);
        console.log(`[${provider}] Retryable error ${response.status}, retrying in ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // Non-retryable error or max retries reached
      const errorText = await response.text().catch(() => 'Unknown error');
      throw createUnifiedError(provider, errorText, response.status);
      
    } catch (error) {
      lastError = error;
      
      // If it's already a UnifiedError, just re-throw
      if (error.type === 'error') {
        throw error;
      }
      
      // Check if we should retry this error
      const shouldRetry = attempt < config.maxRetries && isRetryableError(error);
      
      if (shouldRetry) {
        const delay = calculateBackoffDelay(attempt, config);
        console.log(`[${provider}] Network error, retrying in ${delay}ms:`, error.message);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // Convert to unified error and throw
      throw createUnifiedError(provider, error);
    }
  }
  
  // Should never reach here, but just in case
  throw createUnifiedError(provider, lastError || 'Max retries exceeded');
}

/**
 * Wrap streaming response with error handling
 */
export function wrapStreamWithErrorHandling(
  stream: ReadableStream,
  provider: 'openai' | 'perplexity' | 'dalle',
  onError: (error: UnifiedError) => void,
  onPartialContent?: (content: string) => void
): ReadableStream {
  return new ReadableStream({
    async start(controller) {
      const reader = stream.getReader();
      let partialContent = '';
      
      try {
        const decoder = new TextDecoder();
        let buffer = '';
        
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                controller.enqueue(new TextEncoder().encode(line + '\n'));
                continue;
              }
              
              try {
                const parsed = JSON.parse(data);
                
                // Track partial content for error recovery
                if (parsed.choices?.[0]?.delta?.content) {
                  partialContent += parsed.choices[0].delta.content;
                } else if (parsed.delta) {
                  partialContent += parsed.delta;
                }
                
                controller.enqueue(new TextEncoder().encode(line + '\n'));
              } catch (parseError) {
                console.warn(`[${provider}] Failed to parse streaming chunk:`, parseError);
                // Continue processing other chunks
              }
            }
          }
        }
        
        controller.close();
        
      } catch (error) {
        console.error(`[${provider}] Stream error:`, error);
        
        // Preserve partial content if available
        if (partialContent && onPartialContent) {
          onPartialContent(partialContent);
        }
        
        const unifiedError = createUnifiedError(provider, error);
        onError(unifiedError);
        
        // Send error event to client
        const errorEvent = `data: ${JSON.stringify({
          type: 'error',
          error: unifiedError
        })}\n\n`;
        
        controller.enqueue(new TextEncoder().encode(errorEvent));
        controller.close();
      }
    }
  });
}