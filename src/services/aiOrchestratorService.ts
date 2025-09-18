import { supabase } from '@/integrations/supabase/client';

/**
 * Type definition for AI orchestrator request body
 */
export type AIOrchestratorRequestBody = {
  sessionId: string;
  mode?: 'plan' | 'execute' | 'feedback';
  assistantType?: string;
  userRequest?: string;
  [k: string]: unknown;
};

/**
 * Validates if a string is a valid UUID format
 * 
 * @param {string} s - String to validate
 * @returns {boolean} True if the string is a valid UUID
 */
const isValidUuid = (s: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(s));

/**
 * Invokes the AI orchestrator service to handle complex multi-step AI tasks
 * This service coordinates between different AI tools and manages project workflows
 * 
 * @template TBody - Type of the request body (extends AIOrchestratorRequestBody)
 * @template TResp - Type of the expected response (defaults to unknown)
 * 
 * @param {TBody} body - Request configuration object
 * @param {string} body.sessionId - Valid UUID for the chat session
 * @param {string} [body.mode] - Orchestrator mode: 'plan', 'execute', or 'feedback'
 * @param {string} [body.assistantType] - Type of AI assistant to use
 * @param {string} [body.userRequest] - User's request description
 * @param {Record<string, string>} [headers={}] - Additional HTTP headers
 * 
 * @returns {Promise<TResp>} Promise resolving to the orchestrator response
 * 
 * @throws {Error} Various error types:
 *   - 'EMPTY_BODY': When body is null, undefined, or not an object
 *   - 'BAD_SESSION_ID': When sessionId is not a valid UUID
 *   - 'AUTH_MISSING': When user is not authenticated
 *   - HTTP errors with status codes and correlation IDs for debugging
 * 
 * @example
 * ```typescript
 * // Plan a complex project
 * const planResult = await invokeAIOrchestratorService({
 *   sessionId: 'valid-uuid-session-id',
 *   mode: 'plan',
 *   assistantType: 'developer',
 *   userRequest: 'Create a React component with TypeScript'
 * });
 * 
 * // Execute planned tasks
 * const executeResult = await invokeAIOrchestratorService({
 *   sessionId: 'valid-uuid-session-id',
 *   mode: 'execute',
 *   assistantType: 'developer'
 * });
 * ```
 */
export async function invokeAIOrchestratorService<TBody extends AIOrchestratorRequestBody, TResp = unknown>(
  body: TBody,
  headers: Record<string, string> = {}
): Promise<TResp> {
  if (!body || typeof body !== 'object') {
    throw new Error('EMPTY_BODY');
  }
  
  if (!isValidUuid(body.sessionId)) {
    throw new Error('BAD_SESSION_ID');
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('AUTH_MISSING');
  }

  const correlationId = crypto.randomUUID();
  const url = 'https://cvxmrgfimsollzuakrfi.supabase.co/functions/v1/ai-orchestrator';
  
  console.log(`[aiOrchestratorService] 📡 Calling ai-orchestrator with direct fetch`);
  console.log(`[aiOrchestratorService] 🔑 Correlation ID: ${correlationId}`);
  console.log(`[aiOrchestratorService] 🎯 SessionId: ${body.sessionId.slice(0, 8)}...`);
  console.log(`[aiOrchestratorService] 📋 Payload structure:`, Object.keys(body || {}));
  console.log(`[aiOrchestratorService] 📏 Payload size: ${new Blob([JSON.stringify(body)]).size} bytes`);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
      'x-correlation-id': correlationId,
      ...headers,
    },
    body: JSON.stringify(body),
  });

  // Parse response with better error handling
  const responseText = await response.text();
  let data: any = null;
  
  try {
    data = JSON.parse(responseText);
  } catch {
    // If JSON parsing fails, return the text
    data = responseText;
  }

  if (!response.ok) {
    const errorMessage = data?.error || data?.message || responseText || `HTTP ${response.status}`;
    const err = new Error(errorMessage);
    (err as any).status = response.status;
    (err as any).correlationId = correlationId;
    (err as any).response = data;
    throw err;
  }
  
  console.log(`[aiOrchestratorService] Success (${correlationId})`);
  return data as TResp;
}

/**
 * Maps technical error codes to user-friendly error messages
 * Provides better UX by translating backend errors into actionable messages
 * 
 * @param {string} message - The technical error message from the backend
 * @returns {string} User-friendly error message
 * 
 * @example
 * ```typescript
 * try {
 *   await invokeAIOrchestratorService(requestBody);
 * } catch (error) {
 *   const friendlyMessage = getUserFriendlyErrorMessage(error.message);
 *   toast.error(friendlyMessage);
 * }
 * ```
 */
export function getUserFriendlyErrorMessage(message: string): string {
  if (message.includes('AUTH_MISSING') || message.includes('Unauthorized')) {
    return 'Please sign in to create a plan.';
  }
  if (message.includes('SESSION_TIMEOUT')) {
    return 'Taking too long to start—try again.';
  }
  if (message.includes('SESSION_CREATE_FAILED')) {
    return 'Unable to create session. Please try again.';
  }
  if (message.includes('BAD_PAYLOAD')) {
    return 'Invalid request format. Please try again.';
  }
  if (message.includes('SESSION_404')) {
    return 'Session not found. Starting a new one.';
  }
  return message;
}