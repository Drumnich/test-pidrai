import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

const ALLOWED_ORIGINS = new Set([
  "https://www.pidrai.com",
  "https://pidrai.com",
  "https://264ac7f5-c82c-4279-981b-7392a48aab21.lovableproject.com",
  "https://264ac7f5-c82c-4279-981b-7392a48aab21.sandbox.lovable.dev",
  "https://id-preview--264ac7f5-c82c-4279-981b-7392a48aab21.lovable.app",
]);

function cors(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const allowed = ALLOWED_ORIGINS.has(origin);
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
  };
  if (allowed) headers["Access-Control-Allow-Origin"] = origin;
  return { allowed, headers };
}

serve(async (req) => {
  const { allowed, headers } = cors(req);
  if (req.method === "OPTIONS") {
    return new Response(null, { headers });
  }
  if (!allowed) {
    return new Response(JSON.stringify({ error: "Origin not allowed" }), { status: 403, headers });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
    });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });

    const body = await req.json().catch(() => ({}));
    const { kind, contextId, content } = body || {};

    if (!kind || !contextId || typeof content === "undefined") {
      return new Response(JSON.stringify({ error: "Missing fields" }), { status: 400, headers });
    }

    const { error } = await supabase.from("drafts").upsert({
      user_id: user.id,
      kind,
      context_id: contextId,
      content,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id,kind,context_id" });

    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 400, headers });

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  } catch (e) {
    console.error("draft-upsert error", e);
    return new Response(JSON.stringify({ error: "Unexpected error" }), { status: 500, headers });
  }
});
