// Simple request throttler to prevent 429 rate limit errors
interface ThrottleConfig {
  maxRequests: number;
  windowMs: number;
}

class RequestThrottler {
  private requests: Map<string, number[]> = new Map();
  private config: ThrottleConfig;

  constructor(config: ThrottleConfig = { maxRequests: 10, windowMs: 60000 }) {
    this.config = config;
  }

  canMakeRequest(key: string): boolean {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;
    
    // Get existing requests for this key
    const requests = this.requests.get(key) || [];
    
    // Filter out requests outside the window
    const recentRequests = requests.filter(timestamp => timestamp > windowStart);
    
    // Update the stored requests
    this.requests.set(key, recentRequests);
    
    // Check if we can make another request
    if (recentRequests.length >= this.config.maxRequests) {
      console.warn(`Rate limit exceeded for ${key}. Max ${this.config.maxRequests} requests per ${this.config.windowMs}ms`);
      return false;
    }
    
    // Add this request to the list
    recentRequests.push(now);
    this.requests.set(key, recentRequests);
    
    return true;
  }

  reset(key?: string): void {
    if (key) {
      this.requests.delete(key);
    } else {
      this.requests.clear();
    }
  }
}

// Export singleton instance for analytics
export const analyticsThrottler = new RequestThrottler({ maxRequests: 5, windowMs: 30000 });

// Generic throttle function for other use cases
export const createThrottler = (config?: ThrottleConfig) => new RequestThrottler(config);