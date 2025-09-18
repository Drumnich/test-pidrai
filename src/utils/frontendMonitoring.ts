// Frontend monitoring utilities for tracking UI performance and user interactions
import React from 'react';
import { supabase } from "@/integrations/supabase/client";

export interface UIMetrics {
  eventType: string;
  sessionId?: string;
  timestamp: number;
  duration?: number;
  metadata?: Record<string, any>;
}

export interface PerformanceMetrics {
  component: string;
  operation: string;
  duration: number;
  success: boolean;
  metadata?: Record<string, any>;
}

class FrontendMonitoring {
  private sessionId: string | null = null;
  private sessionStartTime: number = Date.now();
  private interactionCount = 0;
  private errorCount = 0;
  private retryCount = 0;

  /**
   * Initialize monitoring for a chat session
   */
  initSession(sessionId: string): void {
    this.sessionId = sessionId;
    this.sessionStartTime = Date.now();
    this.interactionCount = 0;
    this.errorCount = 0;
    this.retryCount = 0;

    this.trackEvent('SESSION_STARTED', {
      sessionId,
      timestamp: this.sessionStartTime
    });
  }

  /**
   * Track user interactions with the chat interface
   */
  trackInteraction(action: string, metadata?: Record<string, any>): void {
    this.interactionCount++;
    
    this.trackEvent('USER_INTERACTION', {
      action,
      sessionId: this.sessionId,
      interactionCount: this.interactionCount,
      sessionDuration: Date.now() - this.sessionStartTime,
      ...metadata
    });
  }

  /**
   * Track message send performance
   */
  trackMessageSend(duration: number, success: boolean, metadata?: Record<string, any>): void {
    this.trackEvent('MESSAGE_SEND', {
      duration,
      success,
      sessionId: this.sessionId,
      ...metadata
    });

    if (!success) {
      this.errorCount++;
    }
  }

  /**
   * Track retry actions
   */
  trackRetry(reason: string, attempt: number): void {
    this.retryCount++;
    
    this.trackEvent('MESSAGE_RETRY', {
      reason,
      attempt,
      sessionId: this.sessionId,
      totalRetries: this.retryCount
    });
  }

  /**
   * Track streaming performance
   */
  trackStreamingMetrics(metrics: {
    timeToFirstToken?: number;
    totalTokens?: number;
    streamingDuration?: number;
    chunksReceived?: number;
    errors?: number;
  }): void {
    this.trackEvent('STREAMING_METRICS', {
      sessionId: this.sessionId,
      ...metrics
    });
  }

  /**
   * Track UI component render performance
   */
  trackComponentPerformance(component: string, operation: string, duration: number): void {
    // Only log if duration is significant (> 16ms for 60fps)
    if (duration > 16) {
      this.trackEvent('COMPONENT_PERFORMANCE', {
        component,
        operation,
        duration,
        sessionId: this.sessionId
      });
    }
  }

  /**
   * Track page load and navigation performance
   */
  trackPagePerformance(): void {
    if (typeof window !== 'undefined' && window.performance) {
      const navigation = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigation) {
        this.trackEvent('PAGE_PERFORMANCE', {
          loadTime: navigation.loadEventEnd - navigation.fetchStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          firstPaint: this.getFirstPaint(),
          firstContentfulPaint: this.getFirstContentfulPaint()
        });
      }
    }
  }

  /**
   * Track error occurrences
   */
  trackError(error: Error, context?: string): void {
    this.errorCount++;
    
    this.trackEvent('ERROR_OCCURRED', {
      errorName: error.name,
      errorMessage: error.message.substring(0, 200), // Limit length
      context,
      sessionId: this.sessionId,
      sessionErrors: this.errorCount,
      stack: error.stack?.substring(0, 500) // Limit stack trace
    });
  }

  /**
   * Get session summary metrics
   */
  getSessionSummary(): {
    sessionId: string | null;
    duration: number;
    interactions: number;
    errors: number;
    retries: number;
  } {
    return {
      sessionId: this.sessionId,
      duration: Date.now() - this.sessionStartTime,
      interactions: this.interactionCount,
      errors: this.errorCount,
      retries: this.retryCount
    };
  }

  /**
   * Track events (public method for external access)
   */
  trackEvent(eventType: string, data: Record<string, any>): void {
    const event: UIMetrics = {
      eventType,
      sessionId: this.sessionId || undefined,
      timestamp: Date.now(),
      metadata: {
        userAgent: navigator.userAgent,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        ...data
      }
    };

    // Send to console for development (can be sent to analytics service)
    console.log(`[UI_METRICS] ${eventType}:`, event);

    // Store in localStorage for offline capability
    this.storeEventLocally(event);

    // Send to backend (fire and forget)
    this.sendEventToBackend(event).catch((error) => {
      console.warn('Failed to send metrics to backend:', error);
    });
  }

  /**
   * Store event locally for offline analysis
   */
  private storeEventLocally(event: UIMetrics): void {
    try {
      const stored = localStorage.getItem('ui_metrics') || '[]';
      const events = JSON.parse(stored);
      events.push(event);
      
      // Keep only last 100 events to prevent storage bloat
      if (events.length > 100) {
        events.splice(0, events.length - 100);
      }
      
      localStorage.setItem('ui_metrics', JSON.stringify(events));
    } catch (error) {
      console.warn('Failed to store metrics locally:', error);
    }
  }

  /**
   * Send event to backend analytics
   */
  private async sendEventToBackend(event: UIMetrics): Promise<void> {
    // For now, we'll just log. In production, send to Supabase or analytics service
    // This could be extended to send to a metrics collection endpoint
    if (event.eventType === 'ERROR_OCCURRED' || event.eventType === 'SESSION_STARTED') {
      // Only send important events to reduce noise
      try {
        // Example: await supabase.from('ui_metrics').insert(event);
      } catch (error) {
        // Silently fail to avoid recursive error tracking
      }
    }
  }

  /**
   * Get First Paint timing
   */
  private getFirstPaint(): number | undefined {
    const paintEntries = window.performance.getEntriesByType('paint');
    const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
    return firstPaint?.startTime;
  }

  /**
   * Get First Contentful Paint timing
   */
  private getFirstContentfulPaint(): number | undefined {
    const paintEntries = window.performance.getEntriesByType('paint');
    const firstContentfulPaint = paintEntries.find(entry => entry.name === 'first-contentful-paint');
    return firstContentfulPaint?.startTime;
  }
}

// Global monitoring instance
export const frontendMonitoring = new FrontendMonitoring();

/**
 * React hook for component performance monitoring
 */
export function usePerformanceMonitoring(componentName: string) {
  const trackRender = (operation: string = 'render') => {
    const start = performance.now();
    
    return () => {
      const duration = performance.now() - start;
      frontendMonitoring.trackComponentPerformance(componentName, operation, duration);
    };
  };

  const trackInteraction = (action: string, metadata?: Record<string, any>) => {
    frontendMonitoring.trackInteraction(`${componentName}:${action}`, metadata);
  };

  const trackError = (error: Error) => {
    frontendMonitoring.trackError(error, componentName);
  };

  return {
    trackRender,
    trackInteraction,
    trackError
  };
}

/**
 * Higher-order component for automatic performance monitoring
 */
export function withPerformanceMonitoring<T extends Record<string, any>>(
  WrappedComponent: React.ComponentType<T>,
  componentName: string
) {
  return function MonitoredComponent(props: T) {
    const endRenderTracking = frontendMonitoring.trackComponentPerformance.bind(
      frontendMonitoring,
      componentName,
      'render',
      performance.now()
    );

    React.useEffect(() => {
      endRenderTracking();
    });

    return React.createElement(WrappedComponent, props);
  };
}

/**
 * Utility for timing async operations in components
 */
export async function withUITiming<T>(
  operation: string,
  asyncFn: () => Promise<T>,
  metadata?: Record<string, any>
): Promise<T> {
  const start = performance.now();
  
  try {
    const result = await asyncFn();
    const duration = performance.now() - start;
    
    frontendMonitoring.trackEvent('ASYNC_OPERATION', {
      operation,
      duration,
      success: true,
      ...metadata
    });
    
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    
    frontendMonitoring.trackEvent('ASYNC_OPERATION', {
      operation,
      duration,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      ...metadata
    });
    
    throw error;
  }
}
