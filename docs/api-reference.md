# API Reference

This document provides comprehensive reference for all API endpoints (Edge Functions) and their usage patterns.

## Authentication

All protected endpoints require JWT authentication via the Authorization header:

```typescript
headers: {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
}
```

## Core Chat API

### POST `/functions/v1/ai-chat-stream`

Streaming chat endpoint for real-time AI responses.

**Authentication:** Required  
**Request Body:**
```typescript
interface ChatStreamRequest {
  message: string;                    // User's message
  history?: Array<{                   // Conversation history
    role: 'user' | 'assistant';
    content: string;
  }>;
  systemInstruction?: string;         // Custom system prompt
  modelId?: string;                   // AI model selection
  sessionId?: string;                 // Resume existing session
  persona?: string;                   // AI persona type
  enableWebSearch?: boolean;          // Enable web search
}
```

**Response:** Server-Sent Events stream
```typescript
// Event types in the stream:
{
  type: 'response.output.delta',     // Incremental response
  output: { content: string }
}
{
  type: 'response.done',             // Stream complete
  session_id: string                 // Session ID for continuity
}
{
  type: 'error',                     // Error occurred
  error: { message: string }
}
```

**Usage Example:**
```typescript
const response = await fetch('/functions/v1/ai-chat-stream', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: "Hello, how can you help me?",
    modelId: "gpt-4",
    persona: "business"
  })
});

const reader = response.body?.getReader();
// Handle streaming response...
```

### POST `/functions/v1/ai-chat`

Non-streaming chat endpoint for mobile compatibility.

**Authentication:** Required  
**Request Body:** Same as `ai-chat-stream`  
**Response:**
```typescript
interface ChatResponse {
  response: string;                  // Complete AI response
  session_id?: string;               // Session ID
  usage?: {                          // Token usage stats
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}
```

## AI Orchestrator

### POST `/functions/v1/ai-orchestrator`

Multi-step task orchestration and planning.

**Authentication:** Required  
**Request Body:**
```typescript
interface OrchestratorRequest {
  task: string;                      // High-level task description
  context?: Record<string, any>;     // Additional context
  sessionId?: string;                // Session continuity
  maxSteps?: number;                 // Maximum orchestration steps
}
```

**Response:**
```typescript
interface OrchestratorResponse {
  plan: Array<{                      // Execution plan
    step: number;
    action: string;
    description: string;
    dependencies?: string[];
  }>;
  session_id: string;
  status: 'planning' | 'executing' | 'completed';
}
```

## Music Generation

### POST `/functions/v1/music-send`

Generate AI music using Suno API integration.

**Authentication:** Required  
**Request Body:**
```typescript
interface MusicGenerationRequest {
  prompt: string;                    // Music description prompt
  title?: string;                    // Song title
  tags?: string[];                   // Genre/style tags
  model?: string;                    // Suno model version
  make_instrumental?: boolean;       // No vocals
  wait_audio?: boolean;              // Wait for completion
}
```

**Response:**
```typescript
interface MusicGenerationResponse {
  id: string;                        // Generation task ID
  status: 'generating' | 'completed' | 'failed';
  audio_url?: string;                // Audio file URL
  image_url?: string;                // Cover art URL
  title: string;
  tags: string[];
  duration?: number;                 // Duration in seconds
}
```

### GET `/functions/v1/suno-status`

Check status of music generation task.

**Authentication:** Required  
**Query Parameters:**
- `ids` (string): Comma-separated list of task IDs

**Response:**
```typescript
Array<{
  id: string;
  status: 'generating' | 'completed' | 'failed';
  audio_url?: string;
  progress?: number;                 // 0-100
  error_message?: string;
}>
```

## Project Management

### POST `/functions/v1/projects`

Create or update user projects.

**Authentication:** Required  
**Request Body:**
```typescript
interface ProjectRequest {
  action: 'create' | 'update' | 'delete';
  project?: {
    id?: string;                     // For updates
    name: string;
    description?: string;
    type: 'general' | 'coding' | 'music' | 'writing';
    content?: Record<string, any>;   // Project data
    settings?: Record<string, any>;  // Project settings
  };
}
```

## File Operations

### POST `/functions/v1/upload-file`

Upload files to Supabase storage.

**Authentication:** Required  
**Request:** FormData with file  
**Response:**
```typescript
interface UploadResponse {
  url: string;                       // File URL
  path: string;                      // Storage path
  size: number;                      // File size in bytes
}
```

### POST `/functions/v1/download-file`

Download or export user files.

**Authentication:** Required  
**Request Body:**
```typescript
interface DownloadRequest {
  path: string;                      // File path in storage
  format?: 'original' | 'pdf' | 'zip'; // Export format
}
```

## Subscription Management

### POST `/functions/v1/create-checkout`

Create Stripe checkout session.

**Authentication:** Required  
**Request Body:**
```typescript
interface CheckoutRequest {
  tier: 'pro' | 'business' | 'enterprise';
  billing_cycle: 'monthly' | 'yearly';
  success_url?: string;
  cancel_url?: string;
}
```

**Response:**
```typescript
interface CheckoutResponse {
  checkout_url: string;              // Stripe checkout URL
  session_id: string;                // Stripe session ID
}
```

### POST `/functions/v1/customer-portal`

Access Stripe customer portal.

**Authentication:** Required  
**Response:**
```typescript
interface PortalResponse {
  portal_url: string;                // Customer portal URL
}
```

### GET `/functions/v1/check-subscription`

Verify current subscription status.

**Authentication:** Required  
**Response:**
```typescript
interface SubscriptionStatus {
  tier: 'free' | 'pro' | 'business' | 'enterprise';
  status: 'active' | 'canceled' | 'past_due';
  current_period_end: string;        // ISO date
  features: {
    chat_limit: number;
    music_generation: boolean;
    code_analysis: boolean;
    priority_support: boolean;
  };
}
```

## Analytics & Monitoring

### POST `/functions/v1/analytics-track`

Track user events for analytics.

**Authentication:** Required  
**Request Body:**
```typescript
interface AnalyticsEvent {
  event: string;                     // Event name
  properties?: Record<string, any>;  // Event properties
  user_id?: string;                  // User identifier
}
```

## Error Handling

All endpoints return errors in this format:

```typescript
interface APIError {
  error: string;                     // Error message
  code?: string;                     // Error code
  details?: Record<string, any>;     // Additional details
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (no/invalid token)
- `403` - Forbidden (insufficient permissions)
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **Chat endpoints**: 60 requests per minute per user
- **Music generation**: 10 requests per hour per user
- **File uploads**: 100 requests per hour per user
- **General endpoints**: 300 requests per minute per user

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1640995200
```

## Webhooks

### Stripe Webhooks

**Endpoint:** `/functions/v1/stripe-webhook`  
**Method:** POST  
**Authentication:** Stripe signature verification

Handles subscription lifecycle events:
- `customer.subscription.created`
- `customer.subscription.updated`  
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

### Suno Webhooks

**Endpoint:** `/functions/v1/suno-callback`  
**Method:** POST  
**Authentication:** API key verification

Handles music generation completion notifications.

## SDK Usage Examples

### JavaScript/TypeScript Client

```typescript
import { supabase } from './supabase-client';

// Chat with streaming
const chatStream = async (message: string) => {
  const { data, error } = await supabase.functions.invoke('ai-chat-stream', {
    body: { message, modelId: 'gpt-4' }
  });
  
  if (error) throw error;
  return data;
};

// Generate music
const generateMusic = async (prompt: string) => {
  const { data, error } = await supabase.functions.invoke('music-send', {
    body: { prompt, wait_audio: true }
  });
  
  if (error) throw error;
  return data;
};

// Check subscription
const checkSubscription = async () => {
  const { data, error } = await supabase.functions.invoke('check-subscription');
  
  if (error) throw error;
  return data;
};
```

This API reference provides complete documentation for integrating with the PIDRAI AI Platform's backend services.