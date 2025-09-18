import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0"

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const AUDIO_BUCKET = Deno.env.get("AUDIO_BUCKET") || "songs"

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE)

function corsHeaders(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "authorization, content-type",
  }
}

function safeName(s?: string) {
  const base = (s ?? "track").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_ ]+/g, "").trim().replace(/\s+/g, "_")
  return (base || "track") + ".mp3"
}

Deno.serve(async (req) => {
  const { pathname, searchParams } = new URL(req.url)
  const origin = req.headers.get("Origin") ?? "*"

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders(origin) })
  }

  try {
    // Robust ID extraction from path or query
    const url = new URL(req.url)
    const parts = url.pathname.split("/").filter(Boolean)
    // parts looks like ["functions","v1","download-track",":id", "download"?]
    const fnIndex = parts.indexOf("download-track")
    const pathId = fnIndex >= 0 ? parts[fnIndex + 1] : undefined

    const id = 
      (pathId && pathId !== "download" ? pathId : null) ||
      url.searchParams.get("id") ||
      url.searchParams.get("track_id") ||
      url.searchParams.get("trackId")

    if (!id) {
      console.error("Missing id", { pathname: url.pathname, search: url.search })
      return new Response("Missing id", { status: 400, headers: corsHeaders(origin) })
    }

    // Auth check (user must own the track)
    const auth = req.headers.get("Authorization") || ""
    const jwt = auth.startsWith("Bearer ") ? auth.slice(7) : null
    if (!jwt) return new Response("Unauthorized", { status: 401, headers: corsHeaders(origin) })

    // Load track and verify owner
    console.log("Looking for track with id:", id)
    const { data: track, error } = await supabase
      .from("songs")
      .select("id,title,status,user_id,suno_audio_id,audio_url")
      .eq("id", id)
      .single()

    console.log("Track query result:", { track, error })
    if (error || !track) {
      console.error("Track not found:", error)
      return new Response("Not found", { status: 404, headers: corsHeaders(origin) })
    }
    
    // Verify user_id === JWT's sub
    const { data: userData, error: userErr } = await supabase.auth.getUser(jwt)
    if (userErr || !userData?.user) return new Response("Unauthorized", { status: 401, headers: corsHeaders(origin) })
    if (track.user_id !== userData.user.id) {
      return new Response("Forbidden", { status: 403, headers: corsHeaders(origin) })
    }

    if (track.status !== "COMPLETE") {
      return new Response("Track not ready", { status: 409, headers: corsHeaders(origin) })
    }

    // Check if audio_url is a Supabase storage URL and handle it directly
    console.log("Using audio_url:", track.audio_url)
    
    if (track.audio_url && track.audio_url.includes('supabase.co/storage/v1/object/public/')) {
      // Extract the bucket and path from the URL
      const urlParts = track.audio_url.split('/storage/v1/object/public/')
      if (urlParts.length === 2) {
        const [bucketAndPath] = urlParts[1].split('/', 1)
        const path = urlParts[1].substring(bucketAndPath.length + 1)
        console.log("Downloading from storage bucket:", bucketAndPath, "path:", path)
        
        const { data: blob, error: dlErr } = await supabase.storage.from(bucketAndPath).download(path)
        if (!dlErr && blob) {
          console.log("Successfully downloaded from storage")
          return new Response(blob.stream(), {
            headers: {
              ...corsHeaders(origin),
              "Content-Type": "audio/mpeg",
              "Content-Disposition": `attachment; filename="${safeName(track.title)}"`,
              "Cache-Control": "private, max-age=31536000, immutable",
            },
          })
        }
        console.error("Storage download error:", dlErr)
      }
    }

    const audioUrl = track.audio_url
    if (!audioUrl) return new Response("Audio URL unavailable", { status: 502, headers: corsHeaders(origin) })

    const upstream = await fetch(audioUrl)
    if (!upstream.ok || !upstream.body) {
      console.error("upstream fetch failed", upstream.status, await upstream.text().catch(() => ""))
      return new Response("Failed to fetch audio", { status: 502, headers: corsHeaders(origin) })
    }

    // Stream passthrough
    return new Response(upstream.body, {
      headers: {
        ...corsHeaders(origin),
        "Content-Type": "audio/mpeg",
        "Content-Disposition": `attachment; filename="${safeName(track.title)}"`,
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    })
  } catch (e) {
    console.error("download-track error", e)
    return new Response("Server error", { status: 500, headers: corsHeaders("*") })
  }
})