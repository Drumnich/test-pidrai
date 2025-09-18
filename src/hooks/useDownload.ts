import { useState, useCallback } from "react";
import { downloadImage } from "../utils/downloadImage";

export function useDownload() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const start = useCallback(async (downloadUrl: string, filename?: string) => {
    setLoading(true);
    setError(undefined);
    try {
      await downloadImage(downloadUrl, filename);
    } catch (err: any) {
      setError(err?.message || "Download error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, start };
}