import { supabase } from '@/integrations/supabase/client';

/**
 * Configuration options for session management operations
 */
type UserSessionOptions = {
  userIdRequired?: boolean;
  timeoutMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
  persona?: string;
};

/**
 * Cache key for storing session IDs in localStorage
 */
const SESSION_CACHE_KEY = 'pi.session.v1';

/**
 * Validates if a string is a valid UUID format
 * 
 * @param {string} s - String to validate
 * @returns {boolean} True if the string is a valid UUID
 */
const isValidUuid = (s: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(s));

/**
 * Reads cached session ID from localStorage with validation
 * 
 * @returns {string | null} Valid UUID session ID or null if not found/invalid
 */
function readSessionIdFromCache(): string | null {
  try {
    const cachedSessionId = localStorage.getItem(SESSION_CACHE_KEY);
    if (isValidUuid(cachedSessionId || '')) return cachedSessionId!;
    if (cachedSessionId) localStorage.removeItem(SESSION_CACHE_KEY);
  } catch (error) {
    console.warn('Failed to read session from cache:', error);
  }
  return null;
}

/**
 * Writes session ID to localStorage cache if valid
 * 
 * @param {string} sessionId - Session ID to cache
 */
function writeSessionIdToCache(sessionId: string): void {
  if (isValidUuid(sessionId)) {
    try {
      localStorage.setItem(SESSION_CACHE_KEY, sessionId);
    } catch (error) {
      console.warn('Failed to write session to cache:', error);
    }
  }
}

/**
 * Ensures a valid session ID exists, creating one if necessary
 * This function manages user sessions for AI conversations and maintains session continuity
 * 
 * @param {UserSessionOptions} [options={}] - Configuration options for session management
 * @param {boolean} [options.userIdRequired=true] - Whether user authentication is required
 * @param {number} [options.timeoutMs] - Timeout for session operations (not currently used)
 * @param {number} [options.maxRetries] - Maximum retry attempts (not currently used)
 * @param {number} [options.retryDelayMs] - Delay between retries (not currently used)
 * @param {string} [options.persona='pi'] - AI persona/assistant type for the session
 * 
 * @returns {Promise<string>} Promise resolving to a valid session UUID
 * 
 * @throws {Error} Various error types:
 *   - 'AUTH_MISSING': When user authentication is required but not present
 *   - 'SESSION_ID_INVALID': When cached session ID is malformed
 *   - 'SESSION_CREATE_FAILED': When database session creation fails
 * 
 * @example
 * ```typescript
 * // Get or create a session for the default 'pi' persona
 * const sessionId = await createOrRetrieveUserSession();
 * 
 * // Get or create a session for a specific persona
 * const devSessionId = await createOrRetrieveUserSession({
 *   persona: 'developer',
 *   userIdRequired: true
 * });
 * 
 * // Allow anonymous sessions (no authentication required)
 * const anonSessionId = await createOrRetrieveUserSession({
 *   userIdRequired: false,
 *   persona: 'public'
 * });
 * ```
 */
export async function createOrRetrieveUserSession(options: UserSessionOptions = {}): Promise<string> {
  const { userIdRequired = true, persona = 'pi' } = options;

  const { data: { session } } = await supabase.auth.getSession();
  if (userIdRequired && (!session?.user?.id)) {
    throw new Error('AUTH_MISSING');
  }

  const cachedSessionId = readSessionIdFromCache();
  if (cachedSessionId) {
    // Add comprehensive UUID validation to prevent invalid sessionIds from reaching the server
    if (!isValidUuid(cachedSessionId)) {
      clearUserSessionCache();
      throw new Error('SESSION_ID_INVALID');
    }
    return cachedSessionId;
  }

  const { data, error } = await supabase
    .from('chat_sessions')
    .insert({ 
      user_id: session!.user.id, 
      persona, 
      title: 'New Chat', 
      starred: false 
    })
    .select('id')
    .single();

  if (error || !data?.id || !isValidUuid(data.id)) {
    console.error('Session creation failed:', error);
    throw new Error('SESSION_CREATE_FAILED');
  }
  
  writeSessionIdToCache(data.id);
  return data.id;
}

/**
 * Clears cached session ID from localStorage
 * Used when session becomes invalid or user explicitly wants to start fresh
 * 
 * @example
 * ```typescript
 * // Clear session when user logs out
 * clearUserSessionCache();
 * 
 * // Clear session when starting a new conversation
 * clearUserSessionCache();
 * const newSessionId = await createOrRetrieveUserSession();
 * ```
 */
export function clearUserSessionCache(): void {
  try {
    localStorage.removeItem(SESSION_CACHE_KEY);
  } catch (error) {
    console.warn('Failed to clear session cache:', error);
  }
}