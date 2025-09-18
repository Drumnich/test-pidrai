// Defensive helpers for handling API responses and preventing crashes

/**
 * Safely handles API responses that might have nested data structures
 */
export const safeGetResponseData = (response: any) => {
  try {
    // Handle axios-style responses
    if (response?.data) {
      return response.data;
    }
    
    // Handle fetch-style responses
    if (response && typeof response === 'object') {
      return response;
    }
    
    return null;
  } catch (error) {
    console.warn('[safeGetResponseData] Failed to extract data:', error);
    return null;
  }
};

/**
 * Safely parses JSON strings with fallback
 */
export const safeJsonParse = (str: string, fallback: any = null) => {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
};

/**
 * Safely accesses nested object properties
 */
export const safeGet = (obj: any, path: string, fallback: any = undefined) => {
  try {
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (current == null || typeof current !== 'object') {
        return fallback;
      }
      current = current[key];
    }
    
    return current !== undefined ? current : fallback;
  } catch {
    return fallback;
  }
};

/**
 * Safely handles array operations
 */
export const safeArray = (value: any): any[] => {
  return Array.isArray(value) ? value : [];
};

/**
 * Safely handles stream processing
 */
export const safeProcessStream = async (stream: any, processor: (chunk: any) => void) => {
  try {
    if (!stream || typeof stream[Symbol.asyncIterator] !== 'function') {
      console.warn('[safeProcessStream] Invalid stream provided');
      return;
    }

    for await (const chunk of stream) {
      try {
        const data = safeJsonParse(chunk);
        if (data) {
          processor(data);
        }
      } catch (chunkError) {
        console.warn('[safeProcessStream] Failed to process chunk:', chunkError);
        // Continue processing other chunks
      }
    }
  } catch (streamError) {
    console.error('[safeProcessStream] Stream processing failed:', streamError);
  }
};

/**
 * Debounce function calls to prevent excessive API requests
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Throttle function calls
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};