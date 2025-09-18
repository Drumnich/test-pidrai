import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b:any,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...cors,"Content-Type":"application/json"}});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null,{headers:cors});

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
  const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const jwt = req.headers.get("Authorization") ?? "";
  const anon = createClient(SUPABASE_URL, ANON, { global:{ headers:{ Authorization: jwt } } });
  const admin = createClient(SUPABASE_URL, SERVICE);

  const body = req.method === "GET" ? Object.fromEntries(new URL(req.url).searchParams) : await req.json();
  const taskId = body.taskId;
  if (!taskId) return json({error:"taskId required"},400);

  const { data:{ user } } = await anon.auth.getUser();
  if (!user) return json({error:"Unauthorized"},401);

  const SUNO = Deno.env.get("SUNO_API_KEY")!;
  const r = await fetch(`https://api.sunoapi.org/api/v1/generate/record-info?taskId=${encodeURIComponent(taskId)}`, {
    headers: { Authorization: `Bearer ${SUNO}` },
  });
  const text = await r.text();
  let jr:any = {}; try { jr = JSON.parse(text) } catch { jr = { raw: text } }

  // Robust extraction - check more nested paths for tracks
  const status = (jr?.data?.status ?? jr?.status ?? "PENDING").toString();
  const arrayCandidates = [
    jr?.data?.data, 
    jr?.data?.result, 
    jr?.data?.response?.sunoData,  // New: check nested response.sunoData
    jr?.result, 
    jr?.records, 
    jr?.sunoData
  ];
  const tracks = arrayCandidates.find((x:any)=>Array.isArray(x)) || [];
  
  console.log("[suno-status] raw response:", JSON.stringify(jr, null, 2));
  console.log("[suno-status] arrayCandidates lengths:", arrayCandidates.map(x => Array.isArray(x) ? x.length : 'not array'));

  await admin.from("suno_tasks").upsert(
    { user_id: user.id, task_id: taskId, status, response: { sunoData: tracks, raw: jr } },
    { onConflict: "task_id" }
  );

  console.log("[suno-status]", { taskId, status, trackCount: tracks.length });
  return json({ status, sunoData: tracks });
});