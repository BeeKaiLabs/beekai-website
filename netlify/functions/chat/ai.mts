// Shared AI provider helpers (plain fetch, no SDKs).
// chat.mts uses pickProvider; the daily digest uses completeJSON with its own prompt.

export type Provider = "anthropic" | "openai" | "gemini";

const env = (k: string) => (typeof process !== "undefined" ? process.env[k] : undefined);

export function pickProvider(): Provider | null {
  const p = (env("CHAT_PROVIDER") ?? "").toLowerCase();
  if (p === "anthropic" || p === "openai" || p === "gemini") return p;
  if (env("ANTHROPIC_API_KEY")) return "anthropic";
  if (env("OPENAI_API_KEY")) return "openai";
  if (env("GEMINI_API_KEY")) return "gemini";
  return null;
}

// Cheap, fast models for back-office jobs. Override with CHAT_DIGEST_MODEL.
const DIGEST_MODELS: Record<Provider, string> = {
  anthropic: "claude-haiku-5-5",
  openai: "gpt-5.4-mini",
  gemini: "gemini-3.1-flash-lite",
};

/** One-shot completion that must return a JSON object. Throws on provider errors or invalid JSON. */
export async function completeJSON(
  provider: Provider,
  system: string,
  user: string,
  { maxTokens = 2500, timeoutMs = 25_000 } = {},
): Promise<unknown> {
  const signal = AbortSignal.timeout(timeoutMs);
  const model = env("CHAT_DIGEST_MODEL") ?? DIGEST_MODELS[provider];
  let text = "";

  if (provider === "anthropic") {
    const base = (env("ANTHROPIC_BASE_URL") ?? "https://api.anthropic.com").replace(/\/$/, "");
    const res = await fetch(`${base}/v1/messages`, {
      method: "POST",
      signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": env("ANTHROPIC_API_KEY") ?? "",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: "user", content: user }] }),
    });
    if (!res.ok) throw new Error(`anthropic ${res.status}`);
    const data: any = await res.json();
    text = (data.content ?? []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("\n");
  } else if (provider === "openai") {
    const base = (env("OPENAI_BASE_URL") ?? "https://api.openai.com/v1").replace(/\/$/, "");
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${env("OPENAI_API_KEY") ?? ""}` },
      body: JSON.stringify({
        model,
        max_completion_tokens: maxTokens,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
    if (!res.ok) throw new Error(`openai ${res.status}`);
    const data: any = await res.json();
    text = data.choices?.[0]?.message?.content ?? "";
  } else {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      signal,
      headers: { "content-type": "application/json", "x-goog-api-key": env("GEMINI_API_KEY") ?? "" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { maxOutputTokens: maxTokens, responseMimeType: "application/json" },
      }),
    });
    if (!res.ok) throw new Error(`gemini ${res.status}`);
    const data: any = await res.json();
    text = (data.candidates?.[0]?.content?.parts ?? []).map((p: any) => p.text ?? "").join("");
  }

  // Tolerate code fences or a sentence around the object: take the outermost {...}.
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("digest: model did not return JSON");
  return JSON.parse(text.slice(start, end + 1));
}
