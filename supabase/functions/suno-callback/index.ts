import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: any, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: cors });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ADMIN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, ADMIN);

    const body = await req.json();        // Suno sends { code, data: { callbackType, task_id, data: [...] } }
    const payload = body?.data ?? body;
    const taskId = payload?.task_id ?? body?.taskId;
    if (!taskId) return json({ error: "Missing task_id" }, 400);

    const cb = (payload?.callbackType || "").toLowerCase();
    const statusMap: Record<string, string> = { text: "TEXT_SUCCESS", first: "FIRST_SUCCESS", complete: "SUCCESS" };
    const status = statusMap[cb] || (body?.status ?? "PENDING");
    const tracks = Array.isArray(payload?.data) ? payload.data : (body?.sunoData || []);

    // Find user_id
    const { data: task } = await admin.from("suno_tasks").select("user_id").eq("task_id", taskId).maybeSingle();
    const userId = task?.user_id ?? null;

    await admin.from("suno_tasks").upsert({
      task_id: taskId,
      user_id: userId,
      status,
      response: { sunoData: tracks, raw: body },
      updated_at: new Date().toISOString(),
    }, { onConflict: "task_id" });

    // On complete, store every track
    if (status === "SUCCESS" && userId && Array.isArray(tracks) && tracks.length) {
      const INTERNAL_SECRET = Deno.env.get("INTERNAL_WEBHOOK_SECRET")!;
      console.log(`callback→store-audio: taskId=${taskId}, userId=${userId}, tracks=${tracks.length}`);
      
      try {
        await fetch(`${SUPABASE_URL}/functions/v1/store-audio`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "X-Internal-Secret": INTERNAL_SECRET
          },
          body: JSON.stringify({
            jobId: taskId,
            userId: userId,
          }),
        });
      } catch (error) {
        console.error(`Failed to call store-audio for task ${taskId}:`, error);
      }
    }

    return json({ ok: true });
  } catch (e: any) {
    return json({ error: "Internal", details: e?.message }, 500);
  }
});