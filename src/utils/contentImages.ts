import { isSupabaseStorageUrl, stripDownloadParam } from "./storageUrl";

/**
 * Extract only Supabase Storage object URLs (public or signed)
 * from message/content strings. Removes any ?download param.
 */
export function extractImageUrls(content: string): string[] {
  const out = new Set<string>();
  const add = (u?: string) => {
    if (!u) return;
    const url = u.trim();
    if (isSupabaseStorageUrl(url)) out.add(stripDownloadParam(url));
  };

  // Markdown: ![alt](URL)
  for (const m of content.matchAll(/!\[[^\]]*]\((https?:\/\/[^\s)]+)\)/gi)) add(m[1]);

  // Label-ish: image_url: https://...
  for (const m of content.matchAll(/image_url:\s*(https?:\/\/[^\s\]]+)/gi)) add(m[1]);

  // Raw Supabase object links (public or signed)
  for (const m of content.matchAll(
    /https?:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/(?:public|sign)\/[^\s)\]]+/gi
  )) add(m[0]);

  return Array.from(out);
}