import { assertEquals } from "https://deno.land/std@0.190.0/testing/asserts.ts";
import { replaceImageUrls, createProxyStream } from "./index.ts";

Deno.test("replaceImageUrls swaps URLs", async () => {
  const chunk = { choices: [{ delta: { content: [{ type: "image_url", image_url: { url: "https://temp/url.png" } }] } }] };
  const newUrl = "https://cvxmrgfimsollzuakrfi.supabase.co/storage/v1/object/public/generated-files/test.png";
  await replaceImageUrls(chunk, async () => newUrl);
  assertEquals(chunk.choices[0].delta.content[0].image_url.url, newUrl);
});

Deno.test("createProxyStream preserves SSE format", async () => {
  const original = "data: {\"choices\":[{\"delta\":{\"content\":[{\"type\":\"image_url\",\"image_url\":{\"url\":\"https://temp/url.png\"}}]}}]}\n\n";
  const stream = createProxyStream(new Response(original).body!, async () => "https://replaced/url.png");
  const reader = stream.getReader();
  const { value } = await reader.read();
  const text = new TextDecoder().decode(value);
  const parsed = text.trim();
  const expected = `data: {\"choices\":[{\"delta\":{\"content\":[{\"type\":\"image_url\",\"image_url\":{\"url\":\"https://replaced/url.png\"}}]}}]}`;
  assertEquals(parsed, expected);
});
