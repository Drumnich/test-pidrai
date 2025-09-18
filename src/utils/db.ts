export const coerceIntDuration = (d: unknown): number | null => {
  const n = typeof d === 'number' ? d : parseFloat(String(d));
  return Number.isFinite(n) ? Math.round(n) : null;
};

export const normalizePrompt = (prompt: unknown): object => {
  return typeof prompt === 'string' ? { text: prompt } : (prompt as object ?? {});
};