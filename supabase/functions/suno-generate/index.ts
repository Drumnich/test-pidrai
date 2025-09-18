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
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const ADMIN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const SUNO = Deno.env.get("SUNO_API_KEY")!;
    const CALLBACK_URL = Deno.env.get("CALLBACK_URL") || "";
    if (!CALLBACK_URL) console.warn("[suno-generate] CALLBACK_URL is empty — webhook will never fire");

    // ✅ use anon client + user's JWT to get the user
    const jwt = req.headers.get("Authorization") ?? "";
    const userClient = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: jwt } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: "Unauthorized" }, 401);

    const admin = createClient(SUPABASE_URL, ADMIN);

    const {
      prompt, lyrics, title, customMode, instrumental,
      negativeTags, vocalGender, styleWeight, weirdnessConstraint
    } = await req.json();

    // Validate input before calling Suno
    const validationErrors: string[] = [];
    if (customMode === false) {
      // Simple mode: only prompt (style + description) required
      if (!prompt?.trim()) validationErrors.push("prompt is required");
    } else {
      // Custom mode validation
      if (instrumental) {
        // Instrumental: prompt (style + description) and title required
        if (!prompt?.trim()) validationErrors.push("prompt is required for instrumental custom mode");
        if (!title?.trim()) validationErrors.push("title is required for instrumental custom mode");
      } else {
        // Non-instrumental: prompt (style), lyrics, and title required
        if (!prompt?.trim()) validationErrors.push("prompt is required for custom mode");
        if (!lyrics?.trim()) validationErrors.push("lyrics are required for custom mode");
        if (!title?.trim()) validationErrors.push("title is required for custom mode");
      }
    }

    if (validationErrors.length > 0) {
      return json({ 
        error: "Validation", 
        details: validationErrors 
      }, 422);
    }

    const payload = {
      prompt: customMode && !instrumental ? lyrics : prompt, // Use lyrics for custom non-instrumental, prompt for others
      style: prompt, // Prompt now contains style + description
      title: title || "Untitled", // Ensure title is always present
      lyrics: customMode ? lyrics : undefined, // Store original lyrics for reference
      customMode: !!customMode,
      instrumental: !!instrumental,
      model: "V3_5",
      negativeTags: (negativeTags ?? "").toString(),
      vocalGender: (vocalGender === "f" || vocalGender === "female") ? "f" : "m",
      styleWeight: typeof styleWeight === "number" ? Math.min(Math.max(styleWeight, 0), 1) : 1.0,
      weirdnessConstraint: typeof weirdnessConstraint === "number" ? Math.min(Math.max(weirdnessConstraint, 0), 1) : 0.5,
      callbackUrl: CALLBACK_URL,
      callBackUrl: CALLBACK_URL, // Suno accepts this spelling too
    };

    console.log("[suno-generate] payload:", JSON.stringify({ ...payload, prompt: "[omitted]" }));

    const r = await fetch("https://api.sunoapi.org/api/v1/generate", {
      method: "POST",
      headers: { Authorization: `Bearer ${SUNO}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    // Parse response defensively
    const text = await r.text();
    let j: any = {};
    try { 
      j = JSON.parse(text); 
    } catch { 
      j = { nonJson: text }; 
    }

    console.log("Suno generate raw:", JSON.stringify(j).slice(0, 2000));

    if (!r.ok) {
      return json({ error: "Suno API error", raw: j }, r.status);
    }

    // Support multiple shapes just in case
    const taskId =
      j?.data?.taskId ??
      j?.taskId ??
      j?.data?.task_id ??
      null;

    if (!taskId) {
      return json({ error: "No taskId in Suno response", raw: j }, 400);
    }

    await admin.from("suno_tasks").upsert({
      user_id: user.id,
      task_id: taskId,
      status: "PENDING",
      type: "GENERATE",
      param: payload,
    }, { onConflict: "task_id" });

    return json({ taskId });
  } catch (e: any) {
    return json({ error: "Internal", details: e?.message }, 500);
  }
});