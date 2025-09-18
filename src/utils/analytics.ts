const ENDPOINT = "https://api.amplitude.com/2/httpapi";
const API_KEY = process.env.NEXT_PUBLIC_AMPLITUDE_KEY; // or server var if server-side
const MIN_INTERVAL_MS = 1000;          // 1 event/sec to avoid 429s
const MAX_RETRIES = 3;

let lastSent = 0;

const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function track(eventType: string, eventProps?: Record<string, any>) {
  try {
    const now = Date.now();
    const wait = Math.max(0, MIN_INTERVAL_MS - (now - lastSent));
    if (wait) await sleep(wait);

    const payload = {
      api_key: API_KEY,
      events: [{ event_type: eventType, event_properties: eventProps ?? {}, time: Date.now() }],
    };

    let attempt = 0;
    while (attempt <= MAX_RETRIES) {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      });

      if (res.status !== 429) {
        lastSent = Date.now();
        return;
      }

      // Backoff on 429
      attempt++;
      await sleep(500 * Math.pow(2, attempt) + Math.floor(Math.random() * 200));
    }
  } catch {
    // Swallow analytics errors; do not impact UX
  }
}

// Safe wrapper exports
export const trackSafe = track;
export const identifySafe = (userId: string, traits?: Record<string, unknown>) => {
  // Simplified identify - just log for now
  console.log('[Analytics] Identify:', userId?.slice(0, 8) + '...');
};
export const resetAnalytics = () => {
  // Reset any state
  lastSent = 0;
};