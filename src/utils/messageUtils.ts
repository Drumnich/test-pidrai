/**
 * Utility functions for message handling and ID generation
 * 
 * ID Generation Strategy:
 * - Database messages: UUID strings converted to consistent numeric hashes (range: 0 to 2^40)
 * - New temporary messages: timestamp * 1000 + random (range: 10^15+)
 * - This ensures no collisions between database and temporary IDs
 */

/**
 * Generates a unique numeric ID for new messages
 * Uses timestamp + random number to avoid collisions with database IDs
 * Database IDs are converted from UUID to numeric hash, so this uses a different range
 * 
 * @returns {number} A unique numeric ID
 */
export function generateMessageId(): number {
  // Use timestamp in milliseconds * 1000 + random number to ensure uniqueness
  // This range (10^15+) is unlikely to collide with UUID hashes (which are much smaller)
  return Date.now() * 1000 + Math.floor(Math.random() * 1000);
}

/**
 * Converts a UUID string to a consistent numeric hash
 * Used to convert database UUIDs to numeric IDs for the interface
 * 
 * @param {string} uuid - The UUID string to convert
 * @returns {number} A numeric hash of the UUID
 */
export function uuidToNumericId(uuid: string): number {
  // Remove dashes and take first 10 hex characters, convert to integer
  return parseInt(uuid.replace(/-/g, '').slice(0, 10), 16);
}

/**
 * Validates that a message ID is unique within a message array
 * 
 * @param {number} id - The ID to check
 * @param {Array} messages - Array of messages to check against
 * @returns {boolean} True if the ID is unique
 */
export function isUniqueMessageId(id: number, messages: Array<{id: number}>): boolean {
  return !messages.some(msg => msg.id === id);
}