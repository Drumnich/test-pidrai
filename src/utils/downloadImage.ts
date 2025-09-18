function isSupabaseStorageUrl(u: string) {
  try {
    const x = new URL(u);
    return x.hostname.endsWith(".supabase.co") && x.pathname.includes("/storage/v1/object/");
  } catch {
    return false;
  }
}

function withDownloadParam(u: string, filename?: string) {
  const x = new URL(u);
  if (!x.searchParams.has("download")) {
    x.searchParams.append("download", filename ?? "");
  } else if (filename) {
    x.searchParams.set("download", filename);
  }
  return x.toString();
}

function deriveNameFromUrl(u: string, fallback = "image.png") {
  try {
    const x = new URL(u);
    const last = x.pathname.split("/").pop();
    return last ? decodeURIComponent(last) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Storage-only downloader.
 * - Requires a Supabase Storage URL (public or signed).
 * - Forces attachment via ?download param.
 * - Includes an iOS Safari fallback (fetch->blob) for consistency.
 */
export async function downloadImage(storageUrl: string, filename?: string) {
  if (!isSupabaseStorageUrl(storageUrl)) {
    throw new Error("downloadImage: expected a Supabase Storage URL");
  }

  const name = filename ?? deriveNameFromUrl(storageUrl, "image.png");
  const href = withDownloadParam(storageUrl, name);

  // iOS Safari: <a download> can be flaky for cross-origin; fetch->blob is safest
  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/Chrome|CriOS|FxiOS|EdgiOS/.test(ua);
  if (isIOS && isSafari) {
    const res = await fetch(href);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
    return;
  }

  // Default: direct link with download attr (Supabase ?download sets Content-Disposition)
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}