import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: any, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  // Require a logged-in user, but no DB access needed
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
  const jwt = req.headers.get("Authorization") ?? "";
  const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: jwt } } });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const SUNO_API_KEY = Deno.env.get("SUNO_API_KEY")!;
  const r = await fetch("https://api.sunoapi.org/api/v1/generate/credit", {
    headers: { Authorization: `Bearer ${SUNO_API_KEY}` },
  });
  const txt = await r.text();
  let body: any = {}; try { body = JSON.parse(txt); } catch { body = { raw: txt }; }

  // Normalize common shapes to { credits: number }
  const credits = Number(body?.data ?? body?.credits ?? 0);
  console.log("[suno-credits]", { credits, raw: body });
  return json({ credits, raw: body });
});