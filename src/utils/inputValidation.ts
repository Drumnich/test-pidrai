// Input validation utilities for content filtering

const INAPPROPRIATE_KEYWORDS = [
  'sex', 'sexy', 'horny', 'porn', 'xxx', 'nsfw', 'explicit', 'nude', 'naked',
  'erotic', 'sexual', 'orgasm', 'masturbat', 'fuck', 'shit', 'damn', 'bitch',
  'ass', 'dick', 'cock', 'pussy', 'boobs', 'tits', 'penis', 'vagina'
];

const INAPPROPRIATE_PHRASES = [
  'i am horny',
  'make me horny',
  'turn me on',
  'sexual pleasure',
  'adult content',
  'get laid',
  'hook up'
];

export interface ValidationResult {
  isValid: boolean;
  message?: string;
  sanitizedInput?: string;
}

export function validateProfileInput(input: string, fieldName: string): ValidationResult {
  if (!input.trim()) {
    return { isValid: true, sanitizedInput: input };
  }

  const lowerInput = input.toLowerCase();
  
  // Check for inappropriate keywords
  for (const keyword of INAPPROPRIATE_KEYWORDS) {
    if (lowerInput.includes(keyword)) {
      return {
        isValid: false,
        message: `Please keep your ${fieldName} professional and appropriate.`
      };
    }
  }
  
  // Check for inappropriate phrases
  for (const phrase of INAPPROPRIATE_PHRASES) {
    if (lowerInput.includes(phrase)) {
      return {
        isValid: false,
        message: `Please keep your ${fieldName} professional and appropriate.`
      };
    }
  }

  // Basic sanitization - remove extra whitespace
  const sanitized = input.trim().replace(/\s+/g, ' ');
  
  return {
    isValid: true,
    sanitizedInput: sanitized
  };
}

export function sanitizeLatexContent(content: string): string {
  // Remove LaTeX delimiters and clean up content
  return content
    .replace(/\\\[/g, '')
    .replace(/\\\]/g, '')
    .replace(/\\\(/g, '')
    .replace(/\\\)/g, '')
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .trim();
}