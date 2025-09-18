// Monitoring and observability utilities for edge functions
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

export interface RequestMetrics {
  requestId: string;
  userId: string;
  sessionId?: string;
  provider: string;
  model: string;
  startTime: number;
  endTime?: number;
  latencyMs?: number;
  status: 'started' | 'success' | 'error' | 'timeout';
  inputTokens?: number;
  outputTokens?: number;
  errorCode?: string;
  errorMessage?: string;
  contentLength?: number;
  retryCount?: number;
}

export interface ProviderHealth {
  provider: string;
  model?: string;
  timestamp: number;
  latencyMs: number;
  status: 'success' | 'error';
  errorRate: number; // calculated rolling average
  requestCount: number;
}

export interface SessionMetrics {
  sessionId: string;
  userId: string;
  messageCount: number;
  totalTokens: number;
  avgLatencyMs: number;
  errorCount: number;
  duration: number;
  providers: string[];
}

export class MonitoringService {
  private supabase: any;
  private requestStartTimes = new Map<string, number>();
  private metrics: RequestMetrics[] = [];

  constructor() {
    this.supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
  }

  /**
   * Start tracking a request
   */
  startRequest(params: {
    requestId: string;
    userId: string;
    sessionId?: string;
    provider: string;
    model: string;
  }): RequestMetrics {
    const startTime = Date.now();
    this.requestStartTimes.set(params.requestId, startTime);

    const metrics: RequestMetrics = {
      ...params,
      startTime,
      status: 'started'
    };

    // Log request start (async, non-blocking)
    this.logMetrics('REQUEST_STARTED', {
      requestId: params.requestId,
      userId: params.userId,
      sessionId: params.sessionId,
      provider: params.provider,
      model: params.model,
      timestamp: startTime
    });

    return metrics;
  }

  /**
   * Complete a successful request
   */
  completeRequest(requestId: string, params: {
    inputTokens?: number;
    outputTokens?: number;
    contentLength?: number;
  }): RequestMetrics | null {
    const startTime = this.requestStartTimes.get(requestId);
    if (!startTime) return null;

    const endTime = Date.now();
    const latencyMs = endTime - startTime;

    const metrics: RequestMetrics = {
      requestId,
      userId: '', // Will be filled from context
      startTime,
      endTime,
      latencyMs,
      status: 'success',
      provider: '',
      model: '',
      ...params
    };

    this.requestStartTimes.delete(requestId);

    // Log successful completion
    this.logMetrics('REQUEST_COMPLETED', {
      requestId,
      latencyMs,
      inputTokens: params.inputTokens || 0,
      outputTokens: params.outputTokens || 0,
      contentLength: params.contentLength || 0,
      status: 'success'
    });

    // Store in database (async)
    this.storeRequestMetrics(metrics);

    return metrics;
  }

  /**
   * Record a failed request
   */
  failRequest(requestId: string, params: {
    errorCode?: string;
    errorMessage?: string;
    retryCount?: number;
  }): RequestMetrics | null {
    const startTime = this.requestStartTimes.get(requestId);
    if (!startTime) return null;

    const endTime = Date.now();
    const latencyMs = endTime - startTime;

    const metrics: RequestMetrics = {
      requestId,
      userId: '', // Will be filled from context
      startTime,
      endTime,
      latencyMs,
      status: 'error',
      provider: '',
      model: '',
      ...params
    };

    this.requestStartTimes.delete(requestId);

    // Log error
    this.logMetrics('REQUEST_FAILED', {
      requestId,
      latencyMs,
      errorCode: params.errorCode || 'UNKNOWN',
      errorMessage: this.sanitizeErrorMessage(params.errorMessage || ''),
      retryCount: params.retryCount || 0,
      status: 'error'
    });

    // Store in database (async)
    this.storeRequestMetrics(metrics);

    return metrics;
  }

  /**
   * Time a provider call with automatic metrics collection
   */
  async timeProviderCall<T>(
    requestId: string,
    provider: string,
    model: string,
    operation: () => Promise<T>
  ): Promise<T> {
    const startTime = Date.now();
    
    try {
      const result = await operation();
      const latency = Date.now() - startTime;
      
      // Log successful provider call
      console.log(`[METRICS] ${provider}/${model} success: ${latency}ms`);
      this.logMetrics('PROVIDER_CALL', {
        requestId,
        provider,
        model,
        latencyMs: latency,
        status: 'success'
      });

      return result;
    } catch (error: any) {
      const latency = Date.now() - startTime;
      
      // Log failed provider call
      console.error(`[METRICS] ${provider}/${model} error: ${latency}ms - ${error.message}`);
      this.logMetrics('PROVIDER_CALL', {
        requestId,
        provider,
        model,
        latencyMs: latency,
        status: 'error',
        errorCode: error.name || 'PROVIDER_ERROR',
        errorMessage: this.sanitizeErrorMessage(error.message)
      });

      throw error;
    }
  }

  /**
   * Extract token usage from provider response
   */
  extractTokenUsage(provider: string, response: any): { inputTokens?: number; outputTokens?: number } {
    try {
      switch (provider) {
        case 'openai':
          return {
            inputTokens: response.usage?.prompt_tokens,
            outputTokens: response.usage?.completion_tokens
          };
        case 'perplexity':
          return {
            inputTokens: response.usage?.prompt_tokens,
            outputTokens: response.usage?.completion_tokens
          };
        default:
          return {};
      }
    } catch {
      return {};
    }
  }

  /**
   * Calculate provider health metrics
   */
  async getProviderHealth(provider: string, timeWindowMinutes = 15): Promise<ProviderHealth | null> {
    try {
      const since = new Date(Date.now() - timeWindowMinutes * 60 * 1000);
      
      const { data, error } = await this.supabase
        .from('request_metrics')
        .select('latency_ms, status, created_at')
        .eq('provider', provider)
        .gte('created_at', since.toISOString())
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        return null;
      }

      const requestCount = data.length;
      const errorCount = data.filter(r => r.status === 'error').length;
      const errorRate = errorCount / requestCount;
      const avgLatency = data.reduce((sum, r) => sum + (r.latency_ms || 0), 0) / requestCount;

      return {
        provider,
        timestamp: Date.now(),
        latencyMs: Math.round(avgLatency),
        status: errorRate > 0.1 ? 'error' : 'success',
        errorRate: Math.round(errorRate * 100) / 100,
        requestCount
      };
    } catch {
      return null;
    }
  }

  /**
   * Store request metrics in database
   */
  private async storeRequestMetrics(metrics: RequestMetrics): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('request_metrics')
        .insert({
          request_id: metrics.requestId,
          user_id: metrics.userId,
          session_id: metrics.sessionId,
          provider: metrics.provider,
          model: metrics.model,
          start_time: new Date(metrics.startTime).toISOString(),
          end_time: metrics.endTime ? new Date(metrics.endTime).toISOString() : null,
          latency_ms: metrics.latencyMs,
          status: metrics.status,
          input_tokens: metrics.inputTokens,
          output_tokens: metrics.outputTokens,
          error_code: metrics.errorCode,
          error_message: metrics.errorMessage,
          content_length: metrics.contentLength,
          retry_count: metrics.retryCount || 0
        });

      if (error) {
        console.error('[METRICS] Failed to store request metrics:', error);
      }
    } catch (error) {
      console.error('[METRICS] Error storing metrics:', error);
    }
  }

  /**
   * Log structured metrics data
   */
  private logMetrics(eventType: string, data: any): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      eventType,
      ...data
    };

    // Sanitize any sensitive data
    const sanitized = this.sanitizeLogData(logEntry);
    console.log(`[METRICS] ${JSON.stringify(sanitized)}`);
  }

  /**
   * Sanitize log data to prevent sensitive information leakage
   */
  private sanitizeLogData(data: any): any {
    const sanitized = { ...data };
    
    // Remove or truncate sensitive fields
    if (sanitized.content && typeof sanitized.content === 'string') {
      sanitized.contentLength = sanitized.content.length;
      delete sanitized.content;
    }

    if (sanitized.prompt && typeof sanitized.prompt === 'string') {
      sanitized.promptLength = sanitized.prompt.length;
      delete sanitized.prompt;
    }

    // Sanitize error messages
    if (sanitized.errorMessage) {
      sanitized.errorMessage = this.sanitizeErrorMessage(sanitized.errorMessage);
    }

    return sanitized;
  }

  /**
   * Sanitize error messages to remove sensitive information
   */
  private sanitizeErrorMessage(message: string): string {
    if (!message) return '';
    
    return message
      .replace(/Bearer\s+[A-Za-z0-9_-]+/gi, 'Bearer [REDACTED]')
      .replace(/api[_-]?key[:\s]*[A-Za-z0-9_-]+/gi, 'apikey:[REDACTED]')
      .replace(/token[:\s]*[A-Za-z0-9_-]+/gi, 'token:[REDACTED]')
      .substring(0, 200); // Limit length
  }

  /**
   * Check if error rate exceeds threshold
   */
  async checkErrorRateAlert(provider: string, thresholdPercent = 10): Promise<boolean> {
    const health = await this.getProviderHealth(provider, 5); // 5-minute window
    return health ? (health.errorRate * 100) > thresholdPercent : false;
  }

  /**
   * Check if latency exceeds threshold
   */
  async checkLatencyAlert(provider: string, thresholdMs = 5000): Promise<boolean> {
    const health = await this.getProviderHealth(provider, 5); // 5-minute window
    return health ? health.latencyMs > thresholdMs : false;
  }
}

// Global monitoring instance
export const monitoring = new MonitoringService();

/**
 * Wrapper for timing async operations
 */
export async function withTiming<T>(
  name: string,
  operation: () => Promise<T>
): Promise<T> {
  const start = Date.now();
  try {
    const result = await operation();
    const duration = Date.now() - start;
    console.log(`[TIMING] ${name}: ${duration}ms`);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    console.error(`[TIMING] ${name} failed: ${duration}ms`);
    throw error;
  }
}

/**
 * Simple performance counter for tracking operation frequencies
 */
export class PerformanceCounter {
  private counts = new Map<string, number>();
  
  increment(key: string, value = 1): void {
    this.counts.set(key, (this.counts.get(key) || 0) + value);
  }
  
  get(key: string): number {
    return this.counts.get(key) || 0;
  }
  
  getAll(): Record<string, number> {
    return Object.fromEntries(this.counts);
  }
  
  reset(): void {
    this.counts.clear();
  }
}

export const perfCounter = new PerformanceCounter();