import { Provider, ProviderPayload, NormalizedDelta } from './types.ts';
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";
import { getRotatedApiKey } from '../../_shared/security.ts';
import { fetchWithRetry, createUnifiedError } from './errorHandling.ts';

export class DalleProvider implements Provider {
  private apiKey: string;
  private modelId: string;
  private supabase: any;

  constructor(modelId: string) {
    this.modelId = modelId;
    this.apiKey = getRotatedApiKey('OPENAI') || Deno.env.get("OPENAI_API_KEY_ASSISTANT") || Deno.env.get("OPENAI_API_KEY") || "";
    
    if (!this.apiKey) {
      throw new Error("OpenAI API key not found for DALL-E");
    }

    // Initialize Supabase client for image storage
    this.supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
  }

  buildPayload(messages: any[], options: any = {}): ProviderPayload {
    // Extract prompt from the last user message
    const prompt = messages[messages.length - 1]?.content ?? "";
    
    return {
      model: this.modelId,
      prompt: prompt.trim(),
      size: options.options?.size ?? options.size ?? "1024x1024",
      response_format: "b64_json",
      n: 1,
    };
  }

  getEndpoint(): string {
    return "https://api.openai.com/v1/images/generations";
  }

  parseStreamChunk(_chunk: string): NormalizedDelta | null {
    // DALL-E doesn't stream, this method won't be used for image generation
    return null;
  }

  getApiKey(): string {
    return this.apiKey;
  }

  isImageProvider(): boolean {
    return true;
  }

  // Image-specific methods
  private b64ToUint8(dataUrlOrB64: string): Uint8Array {
    const cleaned = dataUrlOrB64.includes(",") ? dataUrlOrB64.split(",")[1] : dataUrlOrB64;
    const bin = atob(cleaned);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  private detectExtFromB64(b64: string): { ext: string; type: string } {
    const head = atob(b64.slice(0, 24));
    if (head.startsWith("\x89PNG")) return { ext: "png", type: "image/png" };
    if (head.startsWith("\xFF\xD8\xFF")) return { ext: "jpg", type: "image/jpeg" };
    if (head.startsWith("RIFF")) return { ext: "webp", type: "image/webp" };
    return { ext: "png", type: "image/png" };
  }

  async generateImage(payload: ProviderPayload, requestId: string): Promise<any> {
    // Validate model for Images API
    const validModels = ["dall-e-2", "dall-e-3"];
    if (!validModels.includes(this.modelId)) {
      throw createUnifiedError('dalle', `Invalid model for Images API: ${this.modelId}. Use one of: ${validModels.join(", ")}`);
    }

    try {
      const response = await fetchWithRetry(this.getEndpoint(), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }, undefined, 'dalle');

      const json = await response.json();
      const b64 = json?.data?.[0]?.b64_json as string | undefined;
      
      if (!b64) {
        console.warn("[DALL-E] No image data received", { 
          model: this.modelId, 
          responseKeys: Object.keys(json || {}) 
        });
        throw createUnifiedError('dalle', "No image data received from DALL-E");
      }

      // Upload to Supabase Storage
      const { ext, type } = this.detectExtFromB64(b64);
      const filename = `${crypto.randomUUID()}.${ext}`;
      const path = `generated/${filename}`;

      const { error: uploadErr } = await this.supabase.storage
        .from("generated-files")
        .upload(path, this.b64ToUint8(b64), {
          contentType: type,
          upsert: false,
          cacheControl: "31536000, immutable",
        });
      
      if (uploadErr) {
        console.error("[DALL-E] Storage upload error:", uploadErr);
        throw createUnifiedError('dalle', "Failed to upload image to storage");
      }

      const { data } = this.supabase.storage.from("generated-files").getPublicUrl(path);
      
      console.log("[DALL-E] Success:", { 
        model: this.modelId, 
        path, 
        contentType: type, 
        imageSize: b64.length 
      });
      
      return {
        ok: true,
        requestId,
        url: data.publicUrl,
        path: `generated-files/${path}`,
        contentType: type,
        filename,
      };
    } catch (error) {
      // Re-throw if already a unified error
      if (error.type === 'error') {
        throw error;
      }
      
      // Convert to unified error
      throw createUnifiedError('dalle', error);
    }
  }
}