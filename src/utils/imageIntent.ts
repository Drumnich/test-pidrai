// src/utils/imageIntent.ts
const TRIGGERS = [
  /\b(generate|create|draw|make|produce)\s+(an?\s+)?(image|picture|photo|logo|icon|poster|art|illustration)\b/i,
  /^\s*\/image\b/i,
  /^\s*!img\b/i,
];

export function isImageIntent(text: string) {
  if (!text) return false;
  return TRIGGERS.some(rx => rx.test(text));
}