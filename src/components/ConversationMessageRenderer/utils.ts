/**
 * 0. Preprocess Markdown-style formatting into HTML:
 *    - ### → <h3>, ## → <h2>, # → <h1>
 *    - **bold** → <strong>
 *    - __underline__ → <u>
 *    - *italic* → <i>
 */
export function preprocessFormatting(content: string): string {
  let html = content;

  // Handle markdown links [text](url) - including incomplete ones
  html = html.replace(/\[([^\]]*)\]\(([^)]*)\)/g, (match, text, url) => {
    // If URL is empty or incomplete, just return the text
    if (!url || url.trim() === '' || !url.startsWith('http')) {
      return text || match;
    }
    return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline">${text}</a>`;
  });
  
  // Handle orphaned bracket patterns like "[text](" without closing parenthesis
  html = html.replace(/\[([^\]]+)\]\(/g, '$1');

  // h3
  html = html.replace(
    /(^|\n)###\s+(.+?)(?=\n|$)/g,
    '$1<h3 class="text-xl font-semibold text-current">$2</h3>'
  );
  // h2
  html = html.replace(
    /(^|\n)##\s+(.+?)(?=\n|$)/g,
    '$1<h2 class="text-2xl font-bold text-current">$2</h2>'
  );
  // h1
  html = html.replace(
    /(^|\n)#\s+(.+?)(?=\n|$)/g,
    '$1<h1 class="text-3xl font-bold text-current">$2</h1>'
  );

  // bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // underline (double-underscore)
  html = html.replace(/__(.*?)__/g, '<u>$1</u>');
  // italic (single-asterisk)
  html = html.replace(/\*(.*?)\*/g, '<i>$1</i>');

  return html;
}

// Check if content contains LaTeX math expressions
export const hasLatexContent = (content: string): boolean => {
  // Look for LaTeX math delimiters: $...$ or $$...$$ or \(...\) or \[...\]
  const latexPatterns = [
    /\$\$[\s\S]*?\$\$/,  // Block math $$...$$
    /(?<!\$)\$(?!\$)[^$]+?\$(?!\$)/,  // Inline math $...$ (not part of $$)
    /\\[()\[\]]/,  // LaTeX bracket delimiters
    /\\(frac|sqrt|sum|int|lim|sin|cos|tan|log|ln|alpha|beta|gamma|delta|theta|pi|sigma|infty|pm|times|div|cdot|leq|geq|neq|equiv|approx)/  // Common LaTeX commands
  ];
  
  return latexPatterns.some(pattern => pattern.test(content));
};

/**
 * Convert text with **bold** and *italic* patterns to HTML
 */
export function boldTextToHtml(text: string): string {
  let html = text
    // Escape HTML first
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  // bold (double-asterisk) — do this first to avoid conflicts
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // italic (single-asterisk)
  html = html.replace(/\*(.*?)\*/g, '<i>$1</i>');

  return html;
}

// Re-export from centralized utility
export { extractImageUrls } from "@/utils/contentImages";

/**
 * Check if content is purely image markdown (to protect from sanitization)
 */
export function isImageMarkdown(s: string): boolean {
  return /^\s*!\[[^\]]*]\(https?:\/\/[^\s)]+supabase\.co\/storage\/v1\/object\/[^\s)]+\)\s*$/i.test(s || "");
}

/**
 * Clean content by removing image URLs from text
 */
export function cleanContentFromImageUrls(content: string, imageUrls: string[]): string {
  let cleaned = content
    .replace(/\\\)/g, "")
    .replace(/\$\$/g, "")
    .replace(/(?<!\w)\$(?!\w)/g, "");

  // Remove Markdown images (Storage URLs only)
  cleaned = cleaned.replace(/\!\[.*?\]\(https:\/\/[^\s)]+\.supabase\.co[^\s)]*\)/gi, "");

  // Remove image_url patterns (Storage URLs only)
  cleaned = cleaned.replace(/image_url:\s*https:\/\/[^\s\]]+\.supabase\.co[^\s\]]*/gi, "");

  // Strip any remaining URLs
  imageUrls.forEach(url => {
    const esc = url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    cleaned = cleaned.replace(new RegExp(esc, "gi"), "");
  });

  return cleaned
    .replace(/\n\s*\n/g, "\n")  // collapse multiple newlines
    .trim();
}
