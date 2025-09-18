/**
 * Utility functions for safe data access to prevent TypeError crashes
 */

/**
 * Safely accesses nested object properties
 */
export const safeGet = (obj: any, path: string, fallback: any = undefined) => {
  try {
    if (!obj || typeof obj !== 'object') return fallback;
    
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
 * Safely handles API responses that might have nested data structures
 */
export const safeGetResponseData = (response: any) => {
  try {
    // Handle different response structures
    if (response?.data) {
      return response.data;
    }
    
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