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

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ADMIN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const INTERNAL_SECRET = Deno.env.get("INTERNAL_WEBHOOK_SECRET")!;
    const admin = createClient(SUPABASE_URL, ADMIN);

    console.log("[finalize] scanning…");

    // Find pending tasks older than 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: rows, error } = await admin
      .from("suno_tasks")
      .select("task_id, user_id, status, response")
      .in("status", ["PENDING", "TEXT_SUCCESS", "FIRST_SUCCESS"])
      .lt("created_at", tenMinutesAgo);

    if (error) {
      console.error("[finalize] query error:", error);
      return json({ error: error.message }, 500);
    }

    console.log("[finalize] found pending:", rows.length);

    let processed = 0;
    for (const row of rows) {
      console.log("[finalize] working on", { taskId: row.task_id });

      try {
        // Check status with Suno API first
        const statusResponse = await fetch(`${SUPABASE_URL}/functions/v1/suno-status`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Internal-Secret": INTERNAL_SECRET,
          },
          body: JSON.stringify({ taskId: row.task_id }),
        });

        if (statusResponse.ok) {
          const statusData = await statusResponse.json();
          
          // If it's SUCCESS and has tracks, call store-audio
          if (statusData.status === "SUCCESS" && statusData.sunoData?.length > 0) {
            await fetch(`${SUPABASE_URL}/functions/v1/store-audio`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "X-Internal-Secret": INTERNAL_SECRET,
              },
              body: JSON.stringify({
                jobId: row.task_id,
                userId: row.user_id,
              }),
            });
            processed++;
          }
        }
      } catch (error) {
        console.error(`[finalize] failed to process task ${row.task_id}:`, error);
      }
    }

    return json({ 
      ok: true, 
      scanned: rows.length, 
      processed,
      timestamp: new Date().toISOString()
    });
  } catch (e: any) {
    console.error("[finalize] error:", e);
    return json({ error: "Internal", details: e?.message }, 500);
  }
});