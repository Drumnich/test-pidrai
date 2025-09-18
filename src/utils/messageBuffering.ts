/**
 * Utility for buffering streaming tokens to reduce re-renders
 * Batches incoming tokens and flushes them at intervals for better performance
 */

export class MessageBuffer {
  private buffer: string = '';
  private lastFlush: number = 0;
  private flushInterval: number;
  private onFlush: (content: string) => void;
  private timeoutId: NodeJS.Timeout | null = null;

  constructor(onFlush: (content: string) => void, flushInterval: number = 50) {
    this.onFlush = onFlush;
    this.flushInterval = flushInterval;
  }

  /**
   * Add content to the buffer
   */
  append(content: string) {
    this.buffer += content;
    
    // Schedule a flush if one isn't already scheduled
    if (!this.timeoutId) {
      const now = Date.now();
      const timeSinceLastFlush = now - this.lastFlush;
      
      if (timeSinceLastFlush >= this.flushInterval) {
        // Flush immediately if enough time has passed
        this.flush();
      } else {
        // Schedule a flush for the remaining time
        const delay = this.flushInterval - timeSinceLastFlush;
        this.timeoutId = setTimeout(() => this.flush(), delay);
      }
    }
  }

  /**
   * Force flush all buffered content
   */
  flush() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    if (this.buffer) {
      this.onFlush(this.buffer);
      this.buffer = '';
      this.lastFlush = Date.now();
    }
  }

  /**
   * Clear the buffer without flushing
   */
  clear() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    this.buffer = '';
  }

  /**
   * Get current buffer content without flushing
   */
  getContent(): string {
    return this.buffer;
  }

  /**
   * Check if buffer has content
   */
  hasContent(): boolean {
    return this.buffer.length > 0;
  }
}