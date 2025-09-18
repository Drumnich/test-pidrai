import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b:any,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...cors,"Content-Type":"application/json"}});

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function getAudioUrl(t: any): string | null {
  const candidates = [
    t.audioUrl,
    t.sourceAudioUrl,
    t.streamAudioUrl,
    t.sourceStreamAudioUrl,
    t.audio_url,
    t.source_audio_url,
    t.stream_audio_url,
  ].filter(Boolean) as string[];
  
  for (const url of candidates) {
    if (url && typeof url === 'string' && url.trim() && /^https?:\/\//i.test(url.trim())) {
      return url.trim();
    }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: cors });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
  const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const BUCKET = "songs"; // Use existing songs bucket instead of AUDIO_BUCKET
  const SECRET = Deno.env.get("INTERNAL_WEBHOOK_SECRET") || "";

  if (!SERVICE) {
    return json({ error: "SUPABASE_SERVICE_ROLE_KEY missing in environment" }, 500);
  }

  const body = await req.json();
  const jobId: string = body?.jobId;
  const directTracks: any[] = Array.isArray(body?.tracks) ? body.tracks : [];

  // Support both modes: jobId (existing flow) and direct tracks (new flow)
  if (!jobId && !directTracks.length) {
    return json({ error: "Either jobId or tracks array required" }, 400);
  }

  const isInternal = req.headers.get("X-Internal-Secret") === SECRET;

  let userId: string | null = body?.userId ?? null;
  if (!isInternal) {
    const jwt = req.headers.get("Authorization") ?? "";
    const anon = createClient(SUPABASE_URL, ANON, { global:{ headers:{ Authorization: jwt } } });
    const { data:{ user } } = await anon.auth.getUser();
    if (!user) return json({ error:"Unauthorized" }, 401);
    userId = user.id;
  }

  const admin = createClient(SUPABASE_URL, SERVICE);
  let tracks:any[] = [];

  // Load from DB first - get all task data including param for user inputs
  const { data: taskRow } = await admin.from("suno_tasks").select("response,user_id,status,param").eq("task_id", jobId).single();
  if (taskRow?.response?.sunoData?.length) {
    tracks = taskRow.response.sunoData;
    userId = userId || taskRow.user_id;
  }

  // Fallback: pull once from Suno
  if (!tracks.length) {
    const SUNO = Deno.env.get("SUNO_API_KEY")!;
    const rr = await fetch(`https://api.sunoapi.org/api/v1/generate/record-info?taskId=${encodeURIComponent(jobId)}`, {
      headers: { Authorization: `Bearer ${SUNO}` },
    });
    const jj:any = await rr.json().catch(()=>({}));
    const s = (jj?.data?.status ?? jj?.status ?? "PENDING").toString();
    const candidates = [jj?.data?.data, jj?.data?.result, jj?.result, jj?.records];
    tracks = candidates.find((x:any)=>Array.isArray(x)) || [];
    await admin.from("suno_tasks").upsert(
      { user_id: userId, task_id: jobId, status: s, response: { sunoData: tracks, raw: jj } },
      { onConflict: "task_id" }
    );
    if (!tracks.length) return json({ ok:false, reason:"NOT_READY", status:s }, 409);
  }

  if (!userId) return json({ error:"User not resolved" }, 400);

  // Log raw tracks before normalization for debugging
  console.log("[store-audio] raw tracks count:", tracks.length);
  if (tracks.length > 0) {
    const sampleTrack = tracks[0];
    console.log("[store-audio] sample track fields:", {
      id: sampleTrack?.id,
      audioUrl: sampleTrack?.audioUrl,
      sourceAudioUrl: sampleTrack?.sourceAudioUrl,
      streamAudioUrl: sampleTrack?.streamAudioUrl,
      sourceStreamAudioUrl: sampleTrack?.sourceStreamAudioUrl,
      audio_url: sampleTrack?.audio_url,
      source_audio_url: sampleTrack?.source_audio_url,
      stream_audio_url: sampleTrack?.stream_audio_url,
      title: sampleTrack?.title
    });
  }

  // Use direct tracks if provided, otherwise use tracks from database
  let tracksToProcess = directTracks.length > 0 ? directTracks : tracks;

  const normalized = tracksToProcess.map((t:any)=>({
    id: t.id ?? t.audio_id ?? t.trackId,
    audio: getAudioUrl(t),
    title: t.title ?? "Untitled",
    cover: t.imageUrl ?? t.coverUrl ?? t.image_url ?? t.cover_url ?? t.source_cover_url ?? null,
    dur: t.duration ?? t.duration_seconds ?? null,
  })).filter(t => t.id && t.audio);
  
  console.log("[store-audio] normalized tracks:", normalized.map(t => ({ id: t.id, audio: t.audio, title: t.title })));

  if (!normalized.length) {
    // Provide detailed info about why tracks were rejected
    const rejectionReasons = tracks.slice(0, 3).map((t, i) => ({
      index: i,
      id: t?.id ?? t?.audio_id ?? t?.trackId,
      audioFields: {
        audioUrl: t?.audioUrl,
        sourceAudioUrl: t?.sourceAudioUrl,
        streamAudioUrl: t?.streamAudioUrl,
        sourceStreamAudioUrl: t?.sourceStreamAudioUrl,
        audio_url: t?.audio_url,
        source_audio_url: t?.source_audio_url,
        stream_audio_url: t?.stream_audio_url
      }
    }));
    console.log("[store-audio] rejection analysis:", rejectionReasons);
    return json({ 
      error: "No downloadable tracks found", 
      hint: "Expected streamAudioUrl, sourceStreamAudioUrl, or other audio URL fields",
      debug: rejectionReasons
    }, 400);
  }

  console.log("[store-audio] using bucket:", BUCKET);

  // Helper function to test if a URL is accessible
  async function headOk(url: string | undefined): Promise<boolean> {
    try {
      if (!url) return false;
      const h = await fetch(url, { method: "HEAD" });
      return h.ok;
    } catch {
      return false;
    }
  }

  const results:any[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const t = normalized[i];
    console.log("[store-audio] processing track:", { id: t.id, audio: t.audio, title: t.title });
    
    const res = await fetch(t.audio);
    if (!res.ok) {
      console.log("[store-audio] fetch failed:", { status: res.status, url: t.audio });
      results.push({
        i,
        title: t.title,
        src: t.audio,
        uploadOk: false,
        uploadError: `fetch_failed_${res.status}`,
      });
      continue;
    }
    
    let contentType = res.headers.get("content-type") || "";
    // Force audio content-type if ambiguous
    if (!/^audio\//i.test(contentType)) {
      contentType = "audio/mpeg";
    }
    
    const buf = new Uint8Array(await res.arrayBuffer());
    const title = slug(t.title || `track-${Date.now()}`);
    const ext = contentType.includes("wav") ? "wav" : "mp3";
    const filePath = `${userId}/${title}-${t.id}.${ext}`;
    
    console.log("[store-audio] uploading:", { bucket: BUCKET, filePath, contentType, size: buf.length });
    
    const uploadResult = await admin.storage.from(BUCKET).upload(filePath, buf, { 
      contentType,
      cacheControl: "public, max-age=31536000, immutable",
      upsert: true 
    });
    
    if (uploadResult.error) {
      console.error("[store-audio] upload failed:", uploadResult.error);
      results.push({
        i,
        title: t.title,
        src: t.audio,
        uploadOk: false,
        uploadError: uploadResult.error,
      });
      continue;
    }

    // Build both public and signed URLs
    const { data: urlData } = admin.storage.from(BUCKET).getPublicUrl(filePath);
    const publicUrl = urlData.publicUrl;
    const { data: signedData } = await admin.storage.from(BUCKET).createSignedUrl(filePath, 60 * 60 * 24 * 365); // 1 year
    
    // Test which URLs work (prefer public, fallback to signed)
    const publicUrlOk = await headOk(publicUrl);
    const signedUrlOk = signedData?.signedUrl ? await headOk(signedData.signedUrl) : false;
    
    let playableUrl: string | undefined = undefined;
    if (publicUrlOk) {
      playableUrl = publicUrl;
    } else if (signedUrlOk && signedData?.signedUrl) {
      playableUrl = signedData.signedUrl;
    } else {
      // Last resort: test with a GET request
      try {
        const test = await fetch(publicUrl, { method: "GET" });
        if (test.ok) {
          playableUrl = publicUrl;
        }
      } catch {
        // Still no luck
      }
    }
    
    if (!playableUrl) {
      console.error("[store-audio] no working URL found:", { publicUrlOk, signedUrlOk, publicUrl });
      results.push({
        i,
        title: t.title,
        src: t.audio,
        uploadOk: false,
        uploadError: "upload_ok_but_unreachable",
        publicUrlOk,
        signedUrlOk,
        publicUrl,
        signedUrl: signedData?.signedUrl,
      });
      continue;
    }
    
    console.log("[store-audio] success:", { filePath, publicUrl, playableUrl, publicUrlOk, signedUrlOk });

    // Extract original user inputs from task params
    const originalPrompt = taskRow?.param?.prompt || taskRow?.param?.style || null;
    const originalLyrics = taskRow?.param?.lyrics || null;
    const originalTitle = taskRow?.param?.title || t.title;
    
    console.log("[store-audio] saving user inputs:", { 
      originalPrompt: originalPrompt ? originalPrompt.substring(0, 50) + "..." : null,
      originalLyrics: originalLyrics ? originalLyrics.substring(0, 50) + "..." : null,
      originalTitle: originalTitle 
    });

    const { data: inserted, error: songErr } = await admin
      .from("songs")
      .upsert({
        user_id: userId,
        suno_task_id: jobId,
        suno_audio_id: t.id,
        title: originalTitle || t.title,
        cover_url: t.cover,
        audio_url: playableUrl, // Use the verified working URL
        audio_path: filePath, // Store clean path for proxy access
        duration_seconds: t.dur,
        status: "COMPLETE",
        prompt: originalPrompt, // Store original user prompt
        generation_params: taskRow?.param || null, // Store all generation parameters
      }, { onConflict: "suno_audio_id" })
      .select("id")
      .single();

    if (songErr) {
      console.error("[store-audio] songs upsert error:", songErr);
      return json({ error: "DB upsert failed", details: songErr.message }, 500);
    }
    console.log("[store-audio] songs upsert ok:", inserted?.id);

    // Return the result with the verified working URL and diagnostic info
    results.push({ 
      i,
      title: t.title,
      src: t.audio,
      uploadOk: true,
      publicUrl: publicUrlOk ? publicUrl : undefined,
      signedUrl: signedUrlOk ? signedData?.signedUrl : undefined,
      playableUrl,
      publicUrlOk,
      signedUrlOk,
    });
  }

  const successful = results.filter(r => r.uploadOk);
  
  if (!results.length) {
    return json({ 
      error: "No tracks were successfully saved", 
      hint: "Check that audio URLs are accessible and bucket permissions are correct"
    }, 400);
  }

  console.log("[store-audio] completed:", { jobId, userId, stored: successful.length });
  
  // Return multi-status response if there are partial failures
  const hasFailures = successful.length !== results.length;
  const responseData = { 
    ok: successful.length > 0, 
    stored: successful.length, 
    results,
    taskId: jobId,
    saved: successful.map(r => ({ publicUrl: r.playableUrl })) // Legacy compatibility
  };
  
  return json(responseData, hasFailures ? 207 : 200);
});