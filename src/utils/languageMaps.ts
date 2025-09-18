// Utilities to map stored language values to editor modes and markdown fences
export function languageToEditorMode(lang: string) {
  switch (lang) {
    case 'json': return 'json';
    case 'python': return 'python';
    case 'cpp': return 'cpp';
    case 'javascript': return 'javascript';
    case 'typescript': return 'typescript';
    case 'java': return 'java';
    case 'go': return 'go';
    case 'rust': return 'rust';
    case 'html': return 'html';
    case 'css': return 'css';
    case 'sql': return 'sql';
    default: return 'javascript'; // fallback if 'auto' or unknown
  }
}

export function languageToFence(lang: string) {
  if (!lang) return 'text';
  return lang === 'cpp' ? 'cpp' : lang;
}
