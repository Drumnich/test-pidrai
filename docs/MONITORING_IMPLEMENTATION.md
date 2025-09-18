# AI Chat System Monitoring & Observability

## Overview

This document outlines the comprehensive monitoring and observability system implemented for the AI chat application to track performance, detect failures, and provide debugging capabilities.

## Monitoring Architecture

### 1. Backend Monitoring (Edge Functions) ✅

**Components:**
- `supabase/functions/_shared/monitoring.ts` - Central monitoring service
- `supabase/functions/ai-chat-stream/index.ts` - Integrated monitoring calls

**Features:**
- Request lifecycle tracking (start → completion/failure)
- Provider performance monitoring (OpenAI, Perplexity, DALL-E)
- Token usage tracking and aggregation
- Latency measurements with P95 calculations
- Error rate monitoring with automatic alerting
- Structured logging without sensitive data exposure

### 2. Database Schema ✅

**Tables Created:**
- `request_metrics` - Individual API call tracking
- `session_analytics` - Aggregated session-level metrics
- `provider_health` - Provider performance over time
- `system_alerts` - Alert management and notifications

**Automatic Triggers:**
- Session analytics updated on every request completion
- Performance metrics aggregated in real-time
- Alert generation for error rate/latency thresholds

### 3. Frontend Monitoring ✅

**Components:**
- `src/utils/frontendMonitoring.ts` - UI performance tracking
- `src/components/MonitoringDashboard.tsx` - Real-time dashboard

**Features:**
- User interaction tracking
- Component render performance
- Page load metrics (First Paint, First Contentful Paint)
- Error tracking and retry monitoring
- Session duration and engagement metrics

## Metrics Collected

### Request-Level Metrics

```typescript
interface RequestMetrics {
  requestId: string;
  userId: string;
  sessionId?: string;
  provider: string; // 'openai', 'perplexity', 'dalle'
  model: string;
  startTime: number;
  endTime?: number;
  latencyMs?: number;
  status: 'started' | 'success' | 'error' | 'timeout';
  inputTokens?: number;
  outputTokens?: number;
  errorCode?: string;
  errorMessage?: string; // Sanitized
  contentLength?: number;
  retryCount?: number;
}
```

### Session Analytics

```typescript
interface SessionMetrics {
  sessionId: string;
  userId: string;
  messageCount: number;
  totalTokens: number;
  avgLatencyMs: number;
  errorCount: number;
  duration: number;
  providers: string[]; // Providers used in session
}
```

### Provider Health

```typescript
interface ProviderHealth {
  provider: string;
  model?: string;
  timestamp: number;
  latencyMs: number;
  status: 'healthy' | 'degraded' | 'down';
  errorRate: number; // 0.0 to 1.0
  requestCount: number;
}
```

## Monitoring Dashboard

### Real-Time Metrics Display

The monitoring dashboard (`/monitoring`) provides:

1. **System Overview**
   - Total sessions (24h)
   - Total messages sent
   - Token usage statistics
   - Average session duration

2. **Provider Health**
   - Success rates with progress bars
   - Average and P95 latency metrics
   - Request volume and error counts
   - Health status badges (Healthy/Degraded/Down)

3. **System Alerts**
   - Active unresolved alerts
   - Severity levels (low/medium/high/critical)
   - Alert timestamps and descriptions

4. **Performance Metrics**
   - Provider comparison view
   - Historical performance trends
   - Error rate analysis

### Dashboard Features

- **Auto-refresh**: Updates every 30 seconds
- **Real-time data**: Direct Supabase queries
- **Mobile responsive**: Works on all devices
- **Export capabilities**: Data can be queried via SQL

## Alert System

### Automatic Alerts

The system generates alerts for:

1. **High Error Rate**: > 10% errors in 5-minute window
2. **High Latency**: > 5000ms P95 latency
3. **Provider Downtime**: No successful requests in 10 minutes
4. **Token Quota**: Approaching provider rate limits

### Alert Management

```sql
-- Create system alert
SELECT record_system_alert(
  'HIGH_ERROR_RATE',      -- alert_type
  'critical',             -- severity
  'openai',               -- provider
  'gpt-4o',              -- model
  'Error rate exceeded 15% in last 5 minutes',
  '{"error_rate": 0.15, "window_minutes": 5}'::jsonb
);
```

## Performance Monitoring

### Edge Function Monitoring

```typescript
// Monitor provider calls with automatic timing
const result = await monitoring.timeProviderCall(
  requestId,
  'openai',
  'gpt-4o',
  async () => {
    return await fetch(providerEndpoint, requestOptions);
  }
);

// Record request completion with token usage
monitoring.completeRequest(requestId, {
  inputTokens: 150,
  outputTokens: 300,
  contentLength: 1200
});
```

### Frontend Performance

```typescript
// Track component performance
const { trackRender, trackInteraction } = usePerformanceMonitoring('ChatInterface');

// Track user interactions
trackInteraction('send_message', { messageLength: 100 });

// Track async operations
await withUITiming('message_send', async () => {
  return await sendMessage(content);
});
```

## Data Privacy & Security

### Safe Logging Practices

1. **No Sensitive Data**: User prompts/responses never logged
2. **Sanitized Errors**: Error messages cleaned of API keys/tokens
3. **Metadata Only**: Only structural information tracked
4. **Content Length**: Track size, not content
5. **Anonymized IDs**: UUIDs used, no personal information

### Example Safe Log Entry

```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "eventType": "REQUEST_COMPLETED",
  "requestId": "req_12345",
  "userId": "user_67890",
  "provider": "openai",
  "model": "gpt-4o",
  "latencyMs": 1423,
  "status": "success",
  "inputTokens": 150,
  "outputTokens": 300,
  "contentLength": 1200
}
```

## Monitoring Queries

### Provider Performance Analysis

```sql
-- Get provider performance for last 24 hours
SELECT * FROM get_provider_performance('openai', 24);

-- Find high-latency requests
SELECT provider, model, AVG(latency_ms) as avg_latency
FROM request_metrics 
WHERE created_at > NOW() - INTERVAL '1 hour'
  AND latency_ms > 5000
GROUP BY provider, model;

-- Session engagement metrics
SELECT 
  AVG(message_count) as avg_messages_per_session,
  AVG(session_duration_ms / 60000.0) as avg_duration_minutes,
  AVG(total_input_tokens + total_output_tokens) as avg_tokens
FROM session_analytics 
WHERE created_at > NOW() - INTERVAL '24 hours';
```

### Error Analysis

```sql
-- Error rate by provider
SELECT 
  provider,
  COUNT(*) FILTER (WHERE status = 'error') * 100.0 / COUNT(*) as error_rate,
  COUNT(*) as total_requests
FROM request_metrics 
WHERE created_at > NOW() - INTERVAL '1 hour'
GROUP BY provider;

-- Most common error codes
SELECT error_code, COUNT(*) as count
FROM request_metrics 
WHERE status = 'error' 
  AND created_at > NOW() - INTERVAL '24 hours'
GROUP BY error_code 
ORDER BY count DESC;
```

## Integration Points

### Supabase Integration

- **Real-time subscriptions** for live dashboard updates
- **Row Level Security** protecting user-specific metrics
- **Database functions** for complex analytics queries
- **Automatic triggers** maintaining data consistency

### Frontend Integration

- **Performance hooks** for React components
- **Error boundaries** with automatic error tracking
- **User interaction** tracking for UX insights
- **Offline capability** with localStorage backup

## Monitoring Best Practices

1. **Gradual Rollout**: Monitor new features carefully
2. **Baseline Establishment**: Know normal performance patterns
3. **Alert Tuning**: Avoid alert fatigue with proper thresholds
4. **Regular Review**: Weekly performance review meetings
5. **User Impact Focus**: Prioritize user-facing metrics

## Future Enhancements

### Planned Features

1. **Predictive Alerting**: ML-based anomaly detection
2. **Custom Dashboards**: User-configurable views
3. **Integration APIs**: Webhook notifications for alerts
4. **Historical Reporting**: Long-term trend analysis
5. **Cost Monitoring**: Provider cost tracking and optimization

### Advanced Analytics

1. **User Journey Analysis**: Session flow optimization
2. **A/B Testing Framework**: Performance comparison tools
3. **Capacity Planning**: Usage projection and scaling
4. **Quality Metrics**: Response quality scoring

## Troubleshooting

### Common Issues

1. **Missing Metrics**: Check RLS policies and authentication
2. **High Memory Usage**: Monitor localStorage cleanup
3. **Slow Queries**: Ensure proper indexing on time-based queries
4. **Alert Spam**: Tune thresholds and implement alert grouping

### Debug Commands

```sql
-- Check recent request metrics
SELECT * FROM request_metrics 
ORDER BY created_at DESC LIMIT 10;

-- Verify session analytics updates
SELECT * FROM session_analytics 
WHERE updated_at > NOW() - INTERVAL '1 hour';

-- Active system alerts
SELECT * FROM system_alerts 
WHERE NOT resolved 
ORDER BY created_at DESC;
```

## Conclusion

This monitoring system provides comprehensive observability into the AI chat application's performance, user behavior, and system health. The combination of backend metrics, frontend performance tracking, and real-time alerting ensures quick detection and resolution of issues while maintaining user privacy and system security.