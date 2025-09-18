# Error Handling & Retry Logic Implementation

## Overview

This document outlines the comprehensive error handling and retry logic implementation for the AI chat pipeline, ensuring robust conversation experience even during network failures, streaming interruptions, or provider failures.

## 🏗️ Architecture

### Unified Error Format

All providers now return standardized error objects:

```typescript
interface UnifiedError {
  type: 'error';
  provider: 'openai' | 'perplexity' | 'dalle';
  code: string;
  message: string;
  retryable: boolean;
  statusCode?: number;
  originalError?: any;
}
```

### Error Categories

1. **Retryable Errors** (Automatic retry with exponential backoff):
   - `429` - Rate limit exceeded
   - `502`, `503`, `504` - Server errors
   - `520-524` - Cloudflare errors
   - Network timeouts and connection errors

2. **Non-Retryable Errors** (Manual retry only):
   - `401` - Authentication errors
   - `403` - Permission denied
   - `400` - Bad request/invalid input

## 🔧 Implementation Details

### 1. Backend Error Handling (`ai-chat-stream`)

**Exponential Backoff Retry Logic:**
```typescript
const DEFAULT_RETRY_CONFIG = {
  maxRetries: 2,
  baseDelay: 1000,
  maxDelay: 10000,
  retryableStatusCodes: [429, 502, 503, 504, 520, 521, 522, 523, 524]
};

export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
  provider: 'openai' | 'perplexity' | 'dalle' = 'openai'
): Promise<Response> {
  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      const response = await fetch(url, { ...options, signal: abortSignal });
      
      if (response.ok) return response;
      
      if (attempt < config.maxRetries && isRetryableError(response.status)) {
        const delay = config.baseDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, Math.min(delay, config.maxDelay)));
        continue;
      }
      
      throw createUnifiedError(provider, errorText, response.status);
    } catch (error) {
      // Handle network errors, timeouts, etc.
    }
  }
}
```

**Partial Response Preservation:**
```typescript
// Pre-insert placeholder message for partial content preservation
const { data: placeholderMsg } = await sb.from("messages").insert({
  session_id: activeSessionId,
  user_id: user.id,
  type: "assistant",
  content: "...",
  status: 'streaming',
  metadata: { placeholder: true }
}).select().maybeSingle();

// Update with final content via background task
EdgeRuntime.waitUntil((async () => {
  const finalContent = assistantContent.trim() || 
    (streamError ? `Error: ${streamError.message}` : "Response incomplete");
  
  await sb.from("messages")
    .update({
      content: finalContent,
      status: messageStatus,
      error_details: streamError || null
    })
    .eq('id', assistantMessageId);
})());
```

### 2. Database Schema Changes

**Added to `messages` table:**
```sql
-- Track message completion state
ALTER TABLE public.messages ADD COLUMN status text DEFAULT 'completed';

-- Track retry attempts
ALTER TABLE public.messages ADD COLUMN retry_count integer DEFAULT 0;

-- Store error information
ALTER TABLE public.messages ADD COLUMN error_details jsonb;

-- Index for querying failed messages
CREATE INDEX idx_messages_status ON public.messages(status) WHERE status != 'completed';
```

**Message Status Values:**
- `completed` - Successfully processed message
- `streaming` - Currently being processed
- `failed` - Processing failed with error
- `partial` - Partial content preserved after interruption

### 3. Frontend Error Handling

**Enhanced Message Types:**
```typescript
interface ConversationMessage {
  // ... existing properties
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
```

**Error Detection in Streaming:**
```typescript
// Check for error in streaming response
if (data.type === 'error') {
  const errorMessage: ConversationMessage = {
    id: Date.now() + 2,
    type: 'assistant',
    content: `Error: ${data.message || 'An error occurred'}`,
    timestamp: new Date(),
    error: data,
    status: 'failed',
    metadata: { error: true, retryable: data.retryable || false }
  };
  
  await addConversationMessage(errorMessage);
  return;
}
```

**Retry UI Component:**
```typescript
<ErrorRetryButton 
  error={message.error}
  onRetry={() => onRetry(message.id)}
/>
```

### 4. Provider-Specific Improvements

**OpenAI Provider:**
```typescript
async makeRequest(payload: ProviderPayload): Promise<Response> {
  return fetchWithRetry(this.getEndpoint(), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  }, undefined, 'openai');
}
```

**Enhanced Stream Wrapping:**
```typescript
const enhancedStream = wrapStreamWithErrorHandling(
  upstream.body!,
  modelConfig.provider,
  (error: UnifiedError) => {
    streamError = error;
    messageStatus = 'failed';
  },
  (partialContent: string) => {
    assistantContent = partialContent;
    messageStatus = 'partial';
  }
);
```

## 🎯 Error Categories & User Experience

### Rate Limit Errors (429)
- **UI Message**: "Rate limit exceeded. Please wait a moment."
- **Behavior**: Automatic retry with exponential backoff
- **Visual**: Yellow warning icon
- **Action**: Retry button available immediately

### Server Errors (5xx)  
- **UI Message**: "Server temporarily unavailable."
- **Behavior**: Automatic retry up to 2 attempts
- **Visual**: Red error icon
- **Action**: Retry button if auto-retry fails

### Authentication Errors (401/403)
- **UI Message**: "Authentication failed. Please check API configuration."
- **Behavior**: No automatic retry
- **Visual**: Red error icon  
- **Action**: Manual retry available, admin intervention needed

### Network/Timeout Errors
- **UI Message**: "Request timed out. Check your connection."
- **Behavior**: Automatic retry with connection check
- **Visual**: Orange warning icon
- **Action**: Retry button with connectivity status

### Partial Response Preservation
- **UI Message**: "Response incomplete - connection interrupted"
- **Behavior**: Preserve partial content, allow retry
- **Visual**: Italic gray text indicator
- **Action**: Retry from last successful point

## 📊 Monitoring & Logging

**Backend Logging:**
```typescript
console.log(`[${provider}] Attempt ${attempt + 1}/${maxRetries + 1} for request`);
console.log(`[${provider}] Request succeeded on retry attempt ${attempt + 1}`);
console.log(`[${provider}] Retryable error ${response.status}, retrying in ${delay}ms`);
console.log(`[DB] Updated assistant message: ${messageStatus}, content: ${finalContent.length} chars`);
```

**Error Tracking:**
- All errors logged with provider, error code, and retry attempts
- Partial content preservation tracked with character counts
- Database consistency maintained through status fields
- Background tasks ensure eventual consistency

## ✅ Success Criteria Achieved

### 1. Partial Response Preservation
- ✅ Pre-insert placeholder messages prevent content loss
- ✅ Streaming interruptions preserve partial content
- ✅ Background tasks update final content asynchronously
- ✅ UI shows partial content with clear indicators

### 2. Graceful Retry Logic
- ✅ Exponential backoff for transient errors (429, 5xx)
- ✅ Maximum 2 automatic retry attempts
- ✅ Provider-specific retry logic with unified interface
- ✅ Manual retry option for non-retryable errors

### 3. Clear Error Messages
- ✅ Unified error format across all providers
- ✅ User-friendly error messages with specific guidance
- ✅ Visual error indicators (icons, colors)
- ✅ Retry buttons for recoverable errors

### 4. DB/UI Consistency
- ✅ Message status tracking (completed/streaming/failed/partial)
- ✅ Error details stored in database
- ✅ Retry counts tracked per message
- ✅ Background tasks ensure eventual consistency

### 5. Cross-Provider Support
- ✅ Works consistently across OpenAI, Perplexity, and DALL-E
- ✅ Provider-specific error handling with unified interface
- ✅ Streaming and non-streaming requests supported
- ✅ Image generation errors handled appropriately

## 🚀 Usage Examples

### Handling Streaming Errors
```typescript
// Backend automatically preserves partial content
const enhancedStream = wrapStreamWithErrorHandling(
  upstream.body!,
  'openai',
  (error) => console.error('Stream failed:', error),
  (partial) => console.log('Preserved partial:', partial)
);
```

### Frontend Error Display
```tsx
{message.error && message.status === 'failed' && (
  <ErrorRetryButton 
    error={message.error}
    onRetry={async () => {
      // Trigger retry with same session context
      await retryFailedMessage(message.id);
    }}
  />
)}
```

### Database Query for Failed Messages
```sql
-- Find messages that need retry
SELECT * FROM messages 
WHERE status IN ('failed', 'partial') 
  AND retry_count < 3 
  AND error_details->>'retryable' = 'true';
```

## 🔄 Migration & Rollback

**Forward Migration:**
- Database schema updated with status/retry columns
- Existing messages marked as 'completed'
- Error handling integrated into all providers
- Frontend components updated with retry UI

**Rollback Plan:**
- Remove status/retry columns if needed
- Revert to simple error handling
- Remove retry UI components
- Maintain backward compatibility

The implementation ensures robust error handling while maintaining full backward compatibility and providing a smooth user experience even during provider failures or network issues.
