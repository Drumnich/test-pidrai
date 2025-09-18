import React from 'react';

/**
 * Streaming animation utilities for smooth typing effects
 */

export class StreamingAnimator {
  private buffer: string = '';
  private displayText: string = '';
  private animationFrame: number | null = null;
  private lastUpdateTime: number = 0;
  private readonly charsPerSecond: number;
  private readonly onUpdate: (text: string) => void;
  private readonly onComplete?: () => void;
  private isCompleted: boolean = false;
  
  constructor(
    onUpdate: (text: string) => void,
    onComplete?: () => void,
    charsPerSecond: number = 50
  ) {
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
    this.charsPerSecond = charsPerSecond;
  }

  /**
   * Add new content to the buffer for animation
   */
  appendContent(content: string) {
    if (this.isCompleted) return;
    
    this.buffer += content;
    
    // Start animation if not already running
    if (!this.animationFrame) {
      this.startAnimation();
    }
  }

  /**
   * Mark streaming as complete and animate remaining buffer
   */
  complete() {
    this.isCompleted = true;
    
    // Show all remaining content immediately when completed
    if (this.buffer.length > this.displayText.length) {
      this.displayText = this.buffer;
      this.onUpdate(this.displayText);
    }
    
    this.stopAnimation();
    this.onComplete?.();
  }

  /**
   * Force stop animation and show all content
   */
  stop() {
    this.complete();
  }

  /**
   * Clear all content and reset
   */
  reset() {
    this.stopAnimation();
    this.buffer = '';
    this.displayText = '';
    this.isCompleted = false;
    this.lastUpdateTime = 0;
    this.onUpdate('');
  }

  private startAnimation() {
    this.lastUpdateTime = performance.now();
    this.animate();
  }

  private animate = () => {
    const now = performance.now();
    const deltaTime = now - this.lastUpdateTime;
    
    // Calculate how many characters to reveal based on time elapsed
    const charsToAdd = Math.floor((deltaTime / 1000) * this.charsPerSecond);
    
    if (charsToAdd > 0 && this.displayText.length < this.buffer.length) {
      const newLength = Math.min(
        this.displayText.length + charsToAdd,
        this.buffer.length
      );
      
      this.displayText = this.buffer.substring(0, newLength);
      this.onUpdate(this.displayText);
      this.lastUpdateTime = now;
    }
    
    // Continue animation if there's more content to show and not completed
    if (this.displayText.length < this.buffer.length && !this.isCompleted) {
      this.animationFrame = requestAnimationFrame(this.animate);
    } else if (this.displayText.length >= this.buffer.length && this.isCompleted) {
      this.stopAnimation();
      this.onComplete?.();
    } else if (this.displayText.length < this.buffer.length) {
      // More content to show but not completed yet
      this.animationFrame = requestAnimationFrame(this.animate);
    } else {
      // Caught up with buffer, wait for more content
      this.stopAnimation();
    }
  };

  private stopAnimation() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  /**
   * Get current display text
   */
  getCurrentText(): string {
    return this.displayText;
  }

  /**
   * Check if animation is running
   */
  isAnimating(): boolean {
    return this.animationFrame !== null;
  }

  /**
   * Check if streaming is completed
   */
  isStreamingComplete(): boolean {
    return this.isCompleted && this.displayText.length >= this.buffer.length;
  }
}

/**
 * Hook for managing streaming animation
 */
export const useStreamingAnimation = (
  onUpdate: (text: string) => void,
  onComplete?: () => void,
  charsPerSecond: number = 50
) => {
  const animatorRef = React.useRef<StreamingAnimator | null>(null);

  React.useEffect(() => {
    animatorRef.current = new StreamingAnimator(onUpdate, onComplete, charsPerSecond);
    
    return () => {
      animatorRef.current?.stop();
    };
  }, [onUpdate, onComplete, charsPerSecond]);

  const appendContent = React.useCallback((content: string) => {
    animatorRef.current?.appendContent(content);
  }, []);

  const complete = React.useCallback(() => {
    animatorRef.current?.complete();
  }, []);

  const reset = React.useCallback(() => {
    animatorRef.current?.reset();
  }, []);

  const stop = React.useCallback(() => {
    animatorRef.current?.stop();
  }, []);

  return {
    appendContent,
    complete,
    reset,
    stop,
    getCurrentText: () => animatorRef.current?.getCurrentText() || '',
    isAnimating: () => animatorRef.current?.isAnimating() || false,
    isComplete: () => animatorRef.current?.isStreamingComplete() || false
  };
};