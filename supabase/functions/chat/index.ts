import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve, createClient } from "./deps.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY_ASSISTANT")!;
const PUBLIC_BUCKET_DOMAIN = Deno.env.get("PUBLIC_BUCKET_DOMAIN") ||
  "https://cvxmrgfimsollzuakrfi.supabase.co";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

/**
 * Recursively replace any image_url.url properties in the chunk using the provided replacer.
 */
export async function replaceImageUrls(chunk: any, replacer: (url: string) => Promise<string>) {
  if (Array.isArray(chunk)) {
    for (const item of chunk) {
      await replaceImageUrls(item, replacer);
    }
  } else if (chunk && typeof chunk === "object") {
    if (chunk.image_url && typeof chunk.image_url.url === "string") {
      chunk.image_url.url = await replacer(chunk.image_url.url);
    }
    for (const key of Object.keys(chunk)) {
      await replaceImageUrls(chunk[key], replacer);
    }
  }
}

export function createProxyStream(openAIStream: ReadableStream<Uint8Array>, replacer: (url: string) => Promise<string>) {
  const reader = openAIStream.getReader();
  const decoder = new TextDecoder();

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      const chunkText = decoder.decode(value, { stream: true });
      const lines = chunkText.split(/\r?\n/).filter((l) => l.trim() !== "");
      const processedLines: string[] = [];
      for (const line of lines) {
        if (!line.startsWith("data:")) {
          processedLines.push(line);
          continue;
        }
        const data = line.replace(/^data:\s*/, "");
        if (data === "[DONE]") {
          processedLines.push(line);
          continue;
        }
        try {
          const json = JSON.parse(data);
          await replaceImageUrls(json, replacer);
          processedLines.push(`data: ${JSON.stringify(json)}`);
        } catch (_) {
          processedLines.push(line);
        }
      }
      const output = processedLines.join("\n") + "\n";
      controller.enqueue(new TextEncoder().encode(output));
    },
  });
}

async function cacheImage(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`failed to download image: ${res.status}`);
  const arrayBuffer = await res.arrayBuffer();
  const contentType = res.headers.get("content-type") || "image/png";
  const ext = contentType.split("/").pop();
  const filePath = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("generated-files")
    .upload(filePath, new Uint8Array(arrayBuffer), {
      contentType,
      upsert: false,
    });
  if (error) throw error;
  return `${PUBLIC_BUCKET_DOMAIN}/storage/v1/object/public/generated-files/${filePath}`;
}

// Optional cleanup helper
// async function deleteOldFiles(days: number) {
//   const threshold = Date.now() - days * 86400000;
//   const { data } = await supabase.storage.from('generated-files').list('');
//   if (data) {
//     for (const file of data) {
//       const info = await supabase.storage.from('generated-files').getMetadata(file.name);
//       const time = new Date(info?.created_at || 0).getTime();
//       if (time < threshold) {
//         await supabase.storage.from('generated-files').remove([file.name]);
//       }
//     }
//   }
// }

// Front-end CSP snippet required:
// img-src 'self' https://cvxmrgfimsollzuakrfi.supabase.co data:;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const { messages } = await req.json();

  const openAIResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      input: messages.map(m => `${m.role}: ${m.content}`).join('\n'),
      stream: true,
    }),
  });

  if (!openAIResponse.body) {
    return new Response("", { status: 500 });
  }

  const stream = createProxyStream(openAIResponse.body, cacheImage);

  return new Response(stream, {
    headers: {
      ...corsHeaders,
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
});
