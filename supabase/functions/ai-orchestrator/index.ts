import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { z } from 'https://esm.sh/zod@3';

const BodySchema = z.object({
  sessionId: z.string().min(1),
  userRequest: z.string().optional(),
  mode: z.enum(['plan', 'run', 'draft']).optional().default('plan'),
  assistantType: z.string().optional(),
}).passthrough();

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-correlation-id',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

serve(async (req) => {
  const cid = req.headers.get('x-correlation-id') ?? crypto.randomUUID();
  const log = (...a: unknown[]) => console.log(`[ai-orchestrator][${cid}]`, ...a);

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Health check endpoint
  if (req.method === 'GET') {
    return new Response(JSON.stringify({ status: 'ok' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  // 1) Parse body safely; give clear 422s
  let raw = '';
  try { 
    raw = await req.text(); 
  } catch (e) {
    log('read error', e); 
    return new Response(JSON.stringify({ error: 'READ_ERROR' }), { 
      status: 400, 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  if (!raw?.trim()) {
    return new Response(JSON.stringify({ error: 'EMPTY_BODY' }), { 
      status: 422,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  let json: unknown;
  try { 
    json = JSON.parse(raw); 
  } catch {
    return new Response(JSON.stringify({ error: 'BAD_JSON' }), { 
      status: 422,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    log('422 BAD_PAYLOAD', parsed.error.issues);
    return new Response(JSON.stringify({ 
      error: 'BAD_PAYLOAD', 
      issues: parsed.error.issues 
    }), { 
      status: 422,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  const { sessionId, userRequest } = parsed.data;

  // 2) Auth
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!, 
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { 
      global: { 
        headers: { 
          Authorization: req.headers.get('Authorization') ?? '' 
        } 
      } 
    }
  );
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return new Response(JSON.stringify({ error: 'AUTH_401' }), { 
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  // 3) Ensure chat_session exists with tolerance for both schemas
  const { data: sess, error: sessErr } = await supabase
    .from('chat_sessions')
    .select('id, user_id, project_id, project')  // project may be JSONB in older schema
    .eq('id', sessionId)
    .maybeSingle();

  if (sessErr) {
    log('SESSION_LOOKUP error:', sessErr);
    return new Response(JSON.stringify({ error: 'SESSION_LOOKUP' }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  if (!sess) {
    return new Response(JSON.stringify({ error: 'SESSION_404' }), { 
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  if (sess.user_id && sess.user_id !== user.id) {
    return new Response(JSON.stringify({ error: 'SESSION_FORBIDDEN' }), { 
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  // 4) Always create a fresh project for each new plan
  const title = userRequest?.slice(0, 80) || 'New Project';
  const { data: proj, error: pe } = await supabase
    .from('projects')
    .insert({ 
      user_id: user.id, 
      session_id: sessionId, 
      title, 
      name: title,
      language: 'typescript',
      status: 'draft' 
    })
    .select('id')
    .single();
    
  if (pe) {
    log('PROJECT_CREATE error:', {
      code: pe.code, 
      hint: (pe as any).hint, 
      details: (pe as any).details, 
      message: pe.message
    });
    return new Response(JSON.stringify({ error: 'PROJECT_CREATE' }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  const projectId = proj.id;

  // --- Types & validation ---
  const TaskSchema = z.object({
    id: z.string().min(2),
    description: z.string().min(10),
    tool: z.enum(['ChatGPT','WebSearch','Dalle','Figma','Email','Action']).default('ChatGPT'),
    prompt: z.string().min(1),
    type: z.enum(['text','image','action']).default('text'),
    status: z.enum(['pending','done','error']).default('pending'),
    dependsOn: z.array(z.string()).default([]),
    contextInstructions: z.string().optional().default(''),
  });
  const TasksSchema = z.array(TaskSchema).min(3).max(12);

  // --- LLM planner (uses JSON-only output) ---
  async function planWithLLM(userRequest: string, projectId: string) {
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) throw new Error('OPENAI_API_KEY missing');

    const system = [
      'You are a workflow planner. Break the user request into 5–9 concrete steps.',
      'Each step must have: id, description, tool, prompt, type, dependsOn, contextInstructions.',
      'Tools: ChatGPT (analysis/copy), WebSearch (research), Dalle (image prompt), Figma (design brief), Email (outreach), Action (checklist/action).',
      'Output STRICT JSON with key "tasks": Task[]. No prose, no markdown.',
    ].join(' ');

    const user = [
      `User request: "${userRequest}"`,
      `Project ID: ${projectId}`,
      'Deliver a coherent sequence: research → strategy → IA → copy → visuals → build notes.',
      'Use meaningful ids (s1, s2, …), wire up dependsOn correctly. Every step MUST include a non-empty "prompt".',
    ].join('\n');

    const res = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        input: `${system}\n\nUser: ${user}`,
        response_format: { type: 'json_object' },
        temperature: 0.2,
      }),
    });
    if (!res.ok) throw new Error(`LLM_${res.status}`);
    const data = await res.json();
    let raw: any;
    try { raw = JSON.parse(data.output?.content ?? '{}'); } catch { raw = {}; }
    const tasks = TasksSchema.parse(raw.tasks ?? []);
    return tasks;
  }

  // --- Deterministic fallback if LLM fails ---
  function fallbackPlan(userRequest: string): z.infer<typeof TasksSchema> {
    const base = (id: string, description: string, tool: 'ChatGPT'|'WebSearch'|'Dalle'|'Figma'|'Email'|'Action', prompt: string, type: 'text'|'image'|'action'='text', dependsOn: string[] = []) => ({
      id, description, tool, prompt, type, dependsOn, status: 'pending' as const, contextInstructions: ''
    });

    const brief = (t: string) => `You are an expert. Task: ${t}\nUser request: ${userRequest}\nConstraints:\n- Be specific\n- Output bullet points\n- Provide deliverables`;

    return [
      base('s1','Research brief & audience insights','WebSearch', brief('Create a short research brief (target audience, key problems, competitors).')),
      base('s2','Site strategy & information architecture','ChatGPT', brief('Propose IA with pages/sections, goals, KPIs.'), 'text', ['s1']),
      base('s3','Copywriting plan per page','ChatGPT', brief('Draft headlines, subheaders, and key copy for each page.'), 'text', ['s2']),
      base('s4','Visuals plan & image prompts','Dalle', brief('List needed visuals and generate image prompts.'), 'image', ['s2']),
      base('s5','Wireframe notes for hero + key pages','Figma', brief('Provide clear wireframe notes for designer.'), 'text', ['s2','s3','s4']),
      base('s6','Build checklist & tech notes','Action', brief('Create dev checklist, stack, and acceptance criteria.'), 'action', ['s3','s5']),
    ];
  }

  // --- Build the plan ---
  let tasks: z.infer<typeof TasksSchema>;
  try {
    tasks = await planWithLLM(userRequest || 'Create a website plan', projectId);
  } catch (e) {
    log('LLM planning failed, using fallback:', e?.message);
    tasks = fallbackPlan(userRequest || 'Create a website plan');
  }

  // 5) Build comprehensive plan
  const plan = {
    id: crypto.randomUUID(),
    sessionId,
    title: (userRequest?.trim() || 'Pi Orchestrator Plan').slice(0, 120),
    steps: tasks,
    createdAt: new Date().toISOString(),
  };

  // 6) Save into plans with ownership
  const { error: saveErr } = await supabase
    .from('plans')
    .insert({
      id: plan.id,
      session_id: sessionId,
      project_id: projectId,
      title: plan.title,
      steps: plan.steps,
      created_at: plan.createdAt,
      created_by: user.id,
    });

  if (saveErr) {
    return new Response(JSON.stringify({ error: 'PLAN_SAVE' }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  return new Response(JSON.stringify(plan), { 
    status: 200, 
    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
  });
});