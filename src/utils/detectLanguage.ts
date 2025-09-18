// Lightweight language detection based on simple heuristics
// Returns one of: 'javascript' | 'typescript' | 'python' | 'json' | 'cpp' | 'java' | 'go' | 'rust'
export function detectLanguage(code: string): string {
  const src = (code || '').trim();
  const lower = src.toLowerCase();

  // JSON: starts with { or [, contains colons/commas, and no obvious keywords
  if ((src.startsWith('{') || src.startsWith('[')) && /:\s*/.test(src) && !/[;]|function|class|def\s|#include|package\s+main/.test(lower)) {
    return 'json';
  }

  // Python
  if (/^def\s+\w+\s*\(/m.test(src) || /:\n\s+\w/.test(src) || /import\s+\w+(\s+as\s+\w+)?\s*(\n|$)/.test(lower)) {
    if (!/[;{}]/.test(src)) return 'python';
  }

  // Go
  if (/package\s+main/.test(src) || /func\s+\w+\s*\(/.test(src)) {
    return 'go';
  }

  // Rust
  if (/fn\s+\w+\s*\(/.test(src) && /let\s+(mut\s+)?\w+/.test(src)) {
    return 'rust';
  }

  // Java
  if (/public\s+class\s+\w+/.test(src) || /System\.out\.println/.test(src)) {
    return 'java';
  }

  // C++
  if (/#include\s+<\w+/.test(src) || /std::\w+/.test(src) || /cout\s*<</.test(src)) {
    return 'cpp';
  }

  // TypeScript vs JavaScript
  const looksTS = /:\s*[A-Z][A-Za-z_\[\]<>?|]+/.test(src) || /interface\s+\w+/.test(src) || /type\s+\w+\s*=/.test(src) || /as\s+const/.test(src) || /enum\s+\w+/.test(src) || /<\w+>(?=\s*\()/.test(src);
  if (looksTS) return 'typescript';

  // Default JS if it looks like code
  if (/function\s+\w+\s*\(|const\s+\w+\s*=|let\s+\w+\s*=|=>/.test(src)) {
    return 'javascript';
  }

  // Fallback
  return 'javascript';
}

export default detectLanguage;
