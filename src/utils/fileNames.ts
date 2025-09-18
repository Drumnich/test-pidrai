export function sanitizeFilename(name: string, fallback = "image") {
  const base = name
    .replace(/^[./\\]+/, "")              // strip dangerous leading path chars
    .replace(/[^a-zA-Z0-9._-]+/g, "_")    // replace forbidden chars
    .slice(0, 120) || fallback;           // cap length
  return base;
}

export function ensureExt(name: string, contentType?: string) {
  const hasExt = /\.[a-zA-Z0-9]{3,5}$/.test(name);
  if (hasExt) return name;
  const map: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
  };
  const ext = map[contentType ?? ""] ?? "png";
  return `${name}.${ext}`;
}

function mimeFromUrl(url: string): string | undefined {
  try {
    const u = new URL(url);
    const last = u.pathname.split("/").pop()?.toLowerCase() || "";
    if (last.endsWith(".png")) return "image/png";
    if (last.endsWith(".jpg") || last.endsWith(".jpeg")) return "image/jpeg";
    if (last.endsWith(".webp")) return "image/webp";
    return undefined;
  } catch {
    return undefined;
  }
}

export function buildDownloadName(
  filename?: string,
  contentType?: string,
  urlForGuess?: string
) {
  const guessed = contentType ?? (urlForGuess ? mimeFromUrl(urlForGuess) : undefined);
  return ensureExt(sanitizeFilename(filename ?? "image"), guessed);
}