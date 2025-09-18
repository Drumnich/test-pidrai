import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import "https://deno.land/x/xhr@0.3.0/mod.ts";

type Attachment = { url: string; mime?: string; alt?: string };
type Msg = {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  name?: string;
  content: string;
  createdAt: string;
  rtl?: boolean;
  attachments?: Attachment[];
};

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const {
      messages,
      meta,
      options
    }: {
      messages: Msg[];
      meta?: {
        title?: string;
        conversationId?: string;
        timezone?: string;
        siteUrl?: string;
        model?: string;
        systemPrompt?: string;
        brand?: { name?: string; primary?: string; secondary?: string };
        logoUrl?: string;
        logoDataUrl?: string;
      };
      options?: { pageFormat?: "A4" | "Letter"; embedImages?: boolean };
    } = await req.json();

    if (!messages?.length) {
      return new Response(JSON.stringify({ error: "No messages to export" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    let logoDataUrl = meta?.logoDataUrl || "";
    if (!logoDataUrl && meta?.logoUrl) {
      try { 
        logoDataUrl = await toDataURL(meta.logoUrl); 
      } catch (e) {
        console.warn("Failed to load logo:", e);
      }
    }

    const html = await renderHTML(messages, {
      ...meta,
      logoDataUrl,
      brand: {
        name: meta?.brand?.name || "Pidra AI",
        primary: meta?.brand?.primary || "#9333EA",
        secondary: meta?.brand?.secondary || "#1E1E3C"
      },
      timezone: meta?.timezone || "Asia/Beirut",
      title: meta?.title || "Pidra AI – Chat Session",
      siteUrl: meta?.siteUrl || "pidra.ai"
    }, { embedImages: options?.embedImages !== false });

    // Since we can't use Puppeteer in Deno, we'll generate HTML that can be saved as PDF
    // The client will need to handle the PDF conversion
    const filename = `pidra-chat_${new Date().toISOString().replace(/[:]/g, "-")}_${meta?.conversationId || "chat"}.html`;
    
    return new Response(html, {
      headers: {
        "Content-Type": "text/html",
        "Content-Disposition": `attachment; filename="${filename}"`
      }
    });

  } catch (e: any) {
    console.error("PDF export failed:", e);
    return new Response(JSON.stringify({ 
      error: "PDF export failed", 
      details: String(e?.message || e) 
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
});

async function toDataURL(url: string): Promise<string> {
  const resp = await fetch(url);
  const arrayBuffer = await resp.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  const mime = resp.headers.get("content-type") || "image/png";
  return `data:${mime};base64,${base64}`;
}

async function renderHTML(messages: Msg[], meta: any, opts: { embedImages: boolean }): Promise<string> {
  const withInlined = await maybeInlineAttachments(messages, opts.embedImages);

  const css = `
  :root{
    --primary:${meta.brand.primary};
    --secondary:${meta.brand.secondary};
    --fg:${meta.brand.secondary};
    --muted:#6b7280;
    --border:#e5e7eb;
    --bubble-user:#f9fafb;
    --bubble-assistant:#f3f4f6;
  }
  *{box-sizing:border-box}
  html,body{margin:0;padding:0}
  body{
    font-family:"Josefin Sans","Noto Naskh Arabic",system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial;
    color:var(--fg); background:#fff; line-height:1.55;
    -webkit-print-color-adjust:exact; print-color-adjust:exact;
  }
  .page{ padding:16mm 12mm 20mm 12mm; }
  header{
    display:flex; align-items:center; justify-content:space-between;
    border-bottom:1px solid var(--border); padding-bottom:8mm; margin-bottom:8mm;
  }
  .brand{ font-size:20px; font-weight:700; color:var(--secondary); letter-spacing:.2px; }
  .meta { font-size:10px; color:var(--muted); margin-top:2mm; }
  .logo{ height:26px; object-fit:contain; }
  .system-block{
    font-size:11px; color:#374151; background:#fafafa; border:1px dashed var(--border);
    border-radius:10px; padding:10px 12px; margin-bottom:8mm;
  }
  .key{ color:var(--muted); }
  .msg{
    border:1px solid var(--border); border-radius:12px; padding:10px 12px; margin:6mm 0;
    page-break-inside:avoid;
  }
  .msg.user      { background: var(--bubble-user); }
  .msg.assistant { background: var(--bubble-assistant); }
  .role { font-weight:700; color: var(--primary); margin-bottom:2mm; font-size:12px; }
  .time { color: var(--muted); font-size:10px; margin-left:6px; }
  .content{ font-size:12px; white-space:pre-wrap; word-wrap:break-word; }
  img.inline-img{ max-width:100%; height:auto; display:block; margin:6px 0; border-radius:8px; }
  pre { background:#0b1020; color:#eaeefb; padding:10px 12px; border-radius:10px; overflow:auto; }
  code, pre code { font-family: ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono","Courier New",monospace; }
  .grid{ display:grid; gap:6mm; }
  .msg[dir="rtl"] .content{ direction:rtl; unicode-bidi:plaintext; }
  .footer-note{ margin-top:10mm; color:var(--muted); font-size:10px; text-align:center; }
  
  @media print {
    body { font-size: 12pt; }
    .page { padding: 16mm 12mm 18mm 12mm; }
    @page {
      size: A4;
      margin: 16mm 12mm 18mm 12mm;
      @bottom-left {
        content: "${escapeHTML(meta?.siteUrl || "pidra.ai")} — Not an official document from Pidra Corporation; this is a chat export from an AI used by the user.";
        font-size: 8pt;
        color: #6b7280;
      }
      @bottom-right {
        content: "Page " counter(page) " / " counter(pages);
        font-size: 8pt;
        color: #6b7280;
      }
    }
  }
  `;

  const fonts = `
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@400;600;700&family=Noto+Naskh+Arabic:wght@400;600;700&display=swap" rel="stylesheet">
  `;

  const prism = `
  <link rel="stylesheet" href="https://unpkg.com/prismjs@1.29.0/themes/prism.css">
  <script src="https://unpkg.com/prismjs@1.29.0/components/prism-core.min.js"></script>
  <script src="https://unpkg.com/prismjs@1.29.0/plugins/autoloader/prism-autoloader.min.js" data-autoloader-path="https://unpkg.com/prismjs@1.29.0/components/"></script>
  `;

  const header = `
    <header>
      <div>
        <div class="brand">${escapeHTML(meta?.brand?.name || "Pidra AI")}</div>
        <div class="meta">
          ${escapeHTML(meta?.title || "Chat Session")} • ${new Date().toLocaleString("en-GB", { timeZone: meta.timezone })}
          ${meta.conversationId ? ` • Conversation: ${escapeHTML(meta.conversationId)}` : ""}
          ${meta.model ? ` • Model: ${escapeHTML(meta.model)}` : ""}
        </div>
      </div>
      ${meta.logoDataUrl ? `<img class="logo" src="${meta.logoDataUrl}" alt="Pidra logo">` : ""}
    </header>
  `;

  const systemBlock = meta.systemPrompt
    ? `<div class="system-block"><span class="key">System:</span> ${markdownToHtml(meta.systemPrompt)}</div>`
    : "";

  const items = withInlined.map(m => {
    const who = m.role === "assistant" ? (m.name || "Dra")
      : m.role === "user" ? (m.name || "You")
      : m.role.toUpperCase();

    const html = markdownToHtml(m.content || "");
    const time = new Date(m.createdAt).toLocaleString("en-GB", { timeZone: meta.timezone });
    const dir = m.rtl ? "rtl" : "auto";
    const attachments = (m.attachments || []).map(a =>
      `<img class="inline-img" src="${a.url}" alt="${escapeHTML(a.alt || "attachment")}">`
    ).join("");

    return `
      <section class="msg ${m.role}" dir="${dir}">
        <div class="role">${escapeHTML(who)}<span class="time">— ${time}</span></div>
        <div class="content">${html}${attachments}</div>
      </section>`;
  }).join("\n");

  const footer = `<div class="footer-note">${escapeHTML(meta.brand.name || "Pidra AI")} • ${escapeHTML(meta.siteUrl || "pidra.ai")} • © ${new Date().getFullYear()}</div>`;

  return `
  <!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      ${fonts}
      ${prism}
      <style>${css}</style>
      <title>${escapeHTML(meta.title || "Chat PDF")}</title>
    </head>
    <body>
      <div class="page">
        ${header}
        ${systemBlock}
        <main class="grid">
          ${items}
        </main>
        ${footer}
      </div>
      <script>
        window.addEventListener('load', () => {
          if (window.Prism) {
            window.Prism.highlightAll();
          }
        });
      </script>
    </body>
  </html>`;
}

async function maybeInlineAttachments(msgs: Msg[], embed: boolean): Promise<Msg[]> {
  if (!embed) return msgs;
  const cloned = JSON.parse(JSON.stringify(msgs)) as Msg[];
  for (const m of cloned) {
    if (!m.attachments) continue;
    for (const a of m.attachments) {
      if (!a.url || a.url.startsWith("data:")) continue;
      try {
        const resp = await fetch(a.url);
        const arrayBuffer = await resp.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64 = btoa(binary);
        const mime = a.mime || resp.headers.get("content-type") || "image/png";
        a.url = `data:${mime};base64,${base64}`;
      } catch (e) {
        console.warn("Failed to inline attachment:", e);
      }
    }
  }
  return cloned;
}

function markdownToHtml(markdown: string): string {
  return markdown
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*)\*/gim, '<em>$1</em>')
    .replace(/```(\w+)?\n([\s\S]*?)```/gim, '<pre><code class="language-$1">$2</code></pre>')
    .replace(/`([^`]+)`/gim, '<code>$1</code>')
    .replace(/\n/gim, '<br>');
}

function escapeHTML(s: string) {
  return (s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c]!));
}