import { sanitizeFilename } from './fileNames';

// Map programming languages to file extensions
const languageExtensions: Record<string, string> = {
  javascript: 'js',
  typescript: 'ts',
  python: 'py',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  go: 'go',
  rust: 'rs',
  html: 'html',
  css: 'css',
  sql: 'sql',
  json: 'json',
};

// Map programming languages to MIME types
const languageMimeTypes: Record<string, string> = {
  javascript: 'application/javascript',
  typescript: 'application/typescript',
  python: 'text/x-python',
  java: 'text/x-java-source',
  cpp: 'text/x-c++src',
  c: 'text/x-csrc',
  go: 'text/x-go',
  rust: 'text/x-rust',
  html: 'text/html',
  css: 'text/css',
  sql: 'application/sql',
  json: 'application/json',
};

export interface DownloadCodeOptions {
  code: string;
  projectName: string;
  language: string;
  customFilename?: string;
}

export function downloadCode({
  code,
  projectName,
  language,
  customFilename,
}: DownloadCodeOptions): void {
  if (!code.trim()) {
    throw new Error('Cannot download empty code');
  }

  // Generate filename
  const extension = languageExtensions[language] || 'txt';
  const baseName = customFilename || sanitizeFilename(projectName, 'untitled');
  const filename = `${baseName}.${extension}`;

  // Get MIME type
  const mimeType = languageMimeTypes[language] || 'text/plain';

  // Create blob and download
  const blob = new Blob([code], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  URL.revokeObjectURL(url);
}