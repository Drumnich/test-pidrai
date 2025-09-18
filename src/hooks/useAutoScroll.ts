import { useRef, useEffect, useState, useCallback } from 'react';

interface UseAutoScrollOptions {
  threshold?: number; // Distance from bottom to consider "at bottom"
  behavior?: ScrollBehavior;
}

/**
 * Custom hook for managing auto-scroll behavior in chat interfaces
 * Automatically scrolls to bottom when new content is added, but pauses
 * when user manually scrolls up
 */
export const useAutoScroll = (
  dependencies: any[] = [],
  options: UseAutoScrollOptions = {}
) => {
  const { threshold = 100, behavior = 'smooth' } = options;
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [newMessageCount, setNewMessageCount] = useState(0);
  
  const previousMessageCountRef = useRef(0);

  /**
   * Check if container is scrolled to bottom
   */
  const checkIfAtBottom = useCallback(() => {
    if (!containerRef.current) return false;
    
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    
    return distanceFromBottom <= threshold;
  }, [threshold]);

  /**
   * Scroll to bottom of container
   */
  const scrollToBottom = useCallback((forceBehavior?: ScrollBehavior) => {
    if (!containerRef.current) return;
    
    containerRef.current.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: forceBehavior || behavior
    });
    
    setIsAtBottom(true);
    setShouldAutoScroll(true);
    setShowScrollButton(false);
    setNewMessageCount(0);
  }, [behavior]);

  /**
   * Force scroll to bottom instantly
   */
  const scrollToBottomInstant = useCallback(() => {
    scrollToBottom('auto');
  }, [scrollToBottom]);

  /**
   * Handle scroll events to detect user scroll behavior
   */
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    
    const atBottom = checkIfAtBottom();
    setIsAtBottom(atBottom);
    
    if (atBottom) {
      setShouldAutoScroll(true);
      setShowScrollButton(false);
      setNewMessageCount(0);
    } else {
      setShouldAutoScroll(false);
      setShowScrollButton(true);
    }
  }, [checkIfAtBottom]);

  /**
   * Auto-scroll when dependencies change (new messages)
   */
  useEffect(() => {
    if (!containerRef.current || !shouldAutoScroll) {
      // Count new messages when not auto-scrolling
      const currentMessageCount = dependencies.length;
      if (currentMessageCount > previousMessageCountRef.current) {
        const newMessages = currentMessageCount - previousMessageCountRef.current;
        setNewMessageCount(prev => prev + newMessages);
      }
      previousMessageCountRef.current = currentMessageCount;
      return;
    }

    // Auto-scroll with a small delay to ensure content is rendered
    const timeoutId = setTimeout(() => {
      if (shouldAutoScroll && containerRef.current) {
        scrollToBottom();
      }
    }, 50);

    previousMessageCountRef.current = dependencies.length;

    return () => clearTimeout(timeoutId);
  }, dependencies);

  /**
   * Attach scroll listener
   */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initial check
    handleScroll();

    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);

  /**
   * Reset state when container changes
   */
  useEffect(() => {
    if (containerRef.current) {
      setIsAtBottom(true);
      setShouldAutoScroll(true);
      setShowScrollButton(false);
      setNewMessageCount(0);
      previousMessageCountRef.current = 0;
    }
  }, [containerRef.current]);

  return {
    containerRef,
    isAtBottom,
    shouldAutoScroll,
    showScrollButton,
    newMessageCount,
    scrollToBottom,
    scrollToBottomInstant,
    setShouldAutoScroll
  };
};