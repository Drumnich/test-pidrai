import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY_ASSISTANT")!;
const MODEL_IMAGE = Deno.env.get("MODEL_IMAGE") || "dall-e-3";
const DEBUG = (Deno.env.get("DEBUG_OPENAI_PAYLOADS") || "").toLowerCase() === "true";

const ALLOWED_ORIGINS = new Set([
  "https://www.pidrai.com",
  "https://pidrai.com",
  "https://264ac7f5-c82c-4279-981b-7392a48aab21.lovableproject.com",
]);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

// Storage client with service role for uploads
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function b64ToUint8(dataUrlOrB64: string) {
  const cleaned = dataUrlOrB64.includes(",") ? dataUrlOrB64.split(",")[1] : dataUrlOrB64;
  const bin = atob(cleaned);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function detectExtFromB64(b64: string) {
  // Decode a small prefix to identify type
  const head = atob(b64.slice(0, 24));
  if (head.startsWith("\x89PNG")) return { ext: "png", type: "image/png" };
  if (head.startsWith("\xFF\xD8\xFF")) return { ext: "jpg", type: "image/jpeg" };
  if (head.startsWith("RIFF")) return { ext: "webp", type: "image/webp" };
  return { ext: "png", type: "image/png" };
}

// Validation guard to prevent model/API mismatches
function assertImagesModel(model: string) {
  if (model === "gpt-image-1") {
    throw new Error("gpt-image-1 is for Responses API; use dall-e-3 with Images API");
  }
  const validModels = ["dall-e-2", "dall-e-3"];
  if (!validModels.includes(model)) {
    throw new Error(`Invalid model for Images API: ${model}. Use one of: ${validModels.join(", ")}`);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  
  // Authentication check
  const authSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
  });

  const { data: { user } } = await authSupabase.auth.getUser();
  if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });

  if (!OPENAI_API_KEY) {
    console.error("[image-send] Missing OPENAI_API_KEY_ASSISTANT");
    return new Response(JSON.stringify({ error: "Missing OPENAI_API_KEY_ASSISTANT" }), { status: 500, headers: cors });
  }

  try {
    const { prompt, requestId, size = "1024x1024" } = await req.json();
    
    if (!prompt || !requestId) {
      return new Response(JSON.stringify({ error: "Missing prompt or requestId" }), { status: 400, headers: cors });
    }

    if (typeof prompt !== "string" || prompt.trim().length === 0) {
      return new Response(JSON.stringify({ error: "Prompt must be a non-empty string" }), { status: 400, headers: cors });
    }

    // Validate model for Images API
    assertImagesModel(MODEL_IMAGE);
    
    console.log(`[image-send] Using model: ${MODEL_IMAGE}, size: ${size}, promptLen: ${prompt.length}`);

    const payload = {
      model: MODEL_IMAGE,
      prompt: prompt.trim(),
      size,
      response_format: "b64_json",
      n: 1,
    };

    if (DEBUG) {
      console.log("[image-send] payload:", JSON.stringify(payload, null, 2));
    }

    // Generate image with OpenAI Images API
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("[image-send] OpenAI API error:", res.status, errorText);
      return new Response(JSON.stringify({ error: `OpenAI API error: ${res.status}` }), { 
        status: res.status >= 500 ? 502 : res.status, 
        headers: cors 
      });
    }

    const json = await res.json();
    const b64 = json?.data?.[0]?.b64_json as string | undefined;
    
    if (!b64) {
      console.warn("[image-send] No image data received", { 
        model: MODEL_IMAGE, 
        size, 
        promptLen: prompt.length, 
        responseKeys: Object.keys(json || {}) 
      });
      return new Response(JSON.stringify({ error: "No image data received from OpenAI" }), {
        status: 500, headers: cors,
      });
    }

    // Upload to Supabase Storage with proper file type detection
    const { ext, type } = detectExtFromB64(b64);
    const filename = `${crypto.randomUUID()}.${ext}`;
    const path = `generated/${filename}`;

    const { error: uploadErr } = await supabase.storage
      .from("generated-files")
      .upload(path, b64ToUint8(b64), {
        contentType: type,
        upsert: false,
        cacheControl: "31536000, immutable",
      });
    
    if (uploadErr) {
      console.error("[image-send] Storage upload error:", uploadErr);
      return new Response(JSON.stringify({ error: "Failed to upload image" }), {
        status: 500, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const { data } = supabase.storage.from("generated-files").getPublicUrl(path);
    
    // Light observability logging
    console.log("[image-send] Success:", { 
      model: MODEL_IMAGE, 
      path, 
      contentType: type, 
      imageSize: b64.length 
    });
    
    // Clear draft (best-effort)
    await authSupabase.from("drafts").delete().eq("user_id", user.id).eq("kind", "image");

    return new Response(JSON.stringify({
      ok: true,
      requestId,
      url: data.publicUrl,
      path: `generated-files/${path}`,
      contentType: type,
      filename,
    }), { headers: { ...cors, "Content-Type": "application/json" }});
  } catch (e) {
    console.error("[image-send] Error:", e);
    return new Response(JSON.stringify({ error: "image-send failed" }), { 
      status: 500, 
      headers: cors 
    });
  }
});