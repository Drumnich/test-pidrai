export function isSupabaseStorageUrl(u: string): boolean {
  try {
    const x = new URL(u);
    if (!x.hostname.endsWith(".supabase.co")) return false;
    const p = x.pathname;
    // Accept public or signed object endpoints only
    return p.startsWith("/storage/v1/object/") &&
           (p.includes("/public/") || p.includes("/sign/"));
  } catch {
    return false;
  }
}

export function stripDownloadParam(u: string): string {
  try {
    const x = new URL(u);
    x.searchParams.delete("download");
    return x.toString();
  } catch {
    return u;
  }
}