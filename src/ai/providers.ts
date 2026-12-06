import Anthropic from "@anthropic-ai/sdk";
import { fetch as tauriFetch } from "@tauri-apps/plugin-http";
import type { AiConfig, AiProvider } from "./aiSettings";

export type ProviderErrorCode =
  | "invalidKey"
  | "rateLimited"
  | "network"
  | "refused"
  | "modelNotFound"
  | "badResponse"
  | "unknown";

export class ProviderError extends Error {
  constructor(
    public readonly code: ProviderErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "ProviderError";
  }
}

export interface StructuredRequest {
  system: string;
  userMessage: string;
  /** JSON Schema of the expected answer (objects with additionalProperties: false). */
  schema: Record<string, unknown>;
}

const MAX_OUTPUT_TOKENS = 16000;

/**
 * In the app, OpenAI and Google are called through the Tauri HTTP plugin (Rust side), so
 * no CORS rules of the webview apply. In tests and a plain browser, use fetch.
 */
function httpFetch(input: string, init: RequestInit): Promise<Response> {
  if (typeof window !== "undefined" && "__TAURI_INTERNALS__" in window) {
    return tauriFetch(input, init);
  }
  return fetch(input, init);
}

async function requestJson(url: string, init: RequestInit): Promise<unknown> {
  let response: Response;
  try {
    response = await httpFetch(url, init);
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new ProviderError("network", error instanceof Error ? error.message : String(error));
  }
  const text = await response.text();
  let body: unknown = undefined;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    // Non-JSON error pages are reported with their status below.
  }
  if (!response.ok) {
    throw httpError(response.status, body, text);
  }
  return body;
}

function errorMessage(body: unknown, fallback: string): string {
  const error = (body as { error?: { message?: unknown } } | undefined)?.error;
  return typeof error?.message === "string" ? error.message : fallback;
}

function httpError(status: number, body: unknown, text: string): ProviderError {
  const message = errorMessage(body, text.slice(0, 200) || `HTTP ${status}`);
  if (status === 401 || status === 403) return new ProviderError("invalidKey", message);
  // Google answers an invalid key with 400 and reason API_KEY_INVALID.
  if (status === 400 && /api[_ ]key/i.test(message + text)) return new ProviderError("invalidKey", message);
  if (status === 404) return new ProviderError("modelNotFound", message);
  if (status === 429) return new ProviderError("rateLimited", message);
  return new ProviderError("unknown", `${status} ${message}`);
}

// --- Anthropic ---------------------------------------------------------------

function anthropicClient(apiKey: string): Anthropic {
  // The key belongs to the person using this desktop app and only goes to the Anthropic API.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
}

function fromAnthropicError(error: unknown): unknown {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new ProviderError("invalidKey", error.message);
  }
  if (error instanceof Anthropic.NotFoundError) return new ProviderError("modelNotFound", error.message);
  if (error instanceof Anthropic.RateLimitError) return new ProviderError("rateLimited", error.message);
  if (error instanceof Anthropic.APIUserAbortError) return error;
  if (error instanceof Anthropic.APIConnectionError) return new ProviderError("network", error.message);
  if (error instanceof Anthropic.APIError) {
    return new ProviderError("unknown", `${error.status ?? ""} ${error.message}`.trim());
  }
  return error;
}

async function generateAnthropic(config: AiConfig, request: StructuredRequest, signal?: AbortSignal) {
  const client = anthropicClient(config.apiKey);
  try {
    const response = await client.beta.messages.create(
      {
        model: config.model,
        max_tokens: MAX_OUTPUT_TOKENS,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: {
          effort: "medium",
          format: { type: "json_schema", schema: request.schema },
        },
        system: request.system,
        messages: [{ role: "user", content: request.userMessage }],
      },
      { signal },
    );
    if (response.stop_reason === "refusal") {
      throw new ProviderError("refused", response.stop_details?.explanation ?? undefined);
    }
    if (response.stop_reason === "max_tokens") {
      throw new ProviderError("badResponse", "Response was cut off");
    }
    return response.content
      .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
      .map((block) => block.text)
      .join("");
  } catch (error) {
    throw fromAnthropicError(error);
  }
}

// --- OpenAI (Chat Completions with structured outputs) -----------------------

const OPENAI_BASE = "https://api.openai.com/v1";

interface OpenAiChatResponse {
  choices?: {
    finish_reason?: string;
    message?: { content?: string | null; refusal?: string | null };
  }[];
}

async function generateOpenAi(config: AiConfig, request: StructuredRequest, signal?: AbortSignal) {
  const body = (await requestJson(`${OPENAI_BASE}/chat/completions`, {
    method: "POST",
    signal,
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      max_completion_tokens: MAX_OUTPUT_TOKENS,
      messages: [
        { role: "system", content: request.system },
        { role: "user", content: request.userMessage },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "letter", strict: true, schema: request.schema },
      },
    }),
  })) as OpenAiChatResponse;

  const choice = body?.choices?.[0];
  if (choice?.message?.refusal) throw new ProviderError("refused", choice.message.refusal);
  if (choice?.finish_reason === "length") throw new ProviderError("badResponse", "Response was cut off");
  if (choice?.finish_reason === "content_filter") throw new ProviderError("refused");
  const content = choice?.message?.content;
  if (typeof content !== "string") throw new ProviderError("badResponse", "No message content");
  return content;
}

// --- Google (Gemini API, generateContent with a JSON schema) -----------------

const GOOGLE_BASE = "https://generativelanguage.googleapis.com/v1beta";

interface GeminiResponse {
  promptFeedback?: { blockReason?: string };
  candidates?: {
    finishReason?: string;
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
}

async function generateGoogle(config: AiConfig, request: StructuredRequest, signal?: AbortSignal) {
  const model = config.model.replace(/^models\//, "");
  const body = (await requestJson(`${GOOGLE_BASE}/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    signal,
    headers: { "x-goog-api-key": config.apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: request.system }] },
      contents: [{ role: "user", parts: [{ text: request.userMessage }] }],
      generationConfig: {
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        responseMimeType: "application/json",
        responseJsonSchema: request.schema,
      },
    }),
  })) as GeminiResponse;

  if (body?.promptFeedback?.blockReason) {
    throw new ProviderError("refused", body.promptFeedback.blockReason);
  }
  const candidate = body?.candidates?.[0];
  const finish = candidate?.finishReason;
  if (finish === "MAX_TOKENS") throw new ProviderError("badResponse", "Response was cut off");
  if (finish && ["SAFETY", "RECITATION", "BLOCKLIST", "PROHIBITED_CONTENT", "SPII"].includes(finish)) {
    throw new ProviderError("refused", finish);
  }
  const text = (candidate?.content?.parts ?? [])
    .filter((part) => !part.thought && typeof part.text === "string")
    .map((part) => part.text)
    .join("");
  if (!text) throw new ProviderError("badResponse", "No text in response");
  return text;
}

/** Ask the configured provider for a JSON answer matching the schema; returns the raw JSON text. */
export function generateStructured(
  config: AiConfig,
  request: StructuredRequest,
  signal?: AbortSignal,
): Promise<string> {
  switch (config.provider) {
    case "anthropic":
      return generateAnthropic(config, request, signal);
    case "openai":
      return generateOpenAi(config, request, signal);
    case "google":
      return generateGoogle(config, request, signal);
  }
}

// --- Model lists -------------------------------------------------------------

/** OpenAI lists every model; keep the chat models that can write text. */
export function isOpenAiTextModel(id: string): boolean {
  return /^(gpt-|o\d|chatgpt-)/.test(id) && !/(audio|realtime|image|tts|transcribe|search|embedding|moderation|codex)/.test(id);
}

/** Load the model IDs available for a key, newest-looking first. */
export async function listModels(provider: AiProvider, apiKey: string, signal?: AbortSignal): Promise<string[]> {
  let ids: string[];
  switch (provider) {
    case "anthropic": {
      try {
        const page = await anthropicClient(apiKey).models.list({ limit: 100 }, { signal });
        ids = page.data.map((model) => model.id);
      } catch (error) {
        throw fromAnthropicError(error);
      }
      break;
    }
    case "openai": {
      const body = (await requestJson(`${OPENAI_BASE}/models`, {
        signal,
        headers: { Authorization: `Bearer ${apiKey}` },
      })) as { data?: { id?: string }[] };
      ids = (body?.data ?? []).map((m) => m.id ?? "").filter(isOpenAiTextModel);
      break;
    }
    case "google": {
      const body = (await requestJson(`${GOOGLE_BASE}/models?pageSize=1000`, {
        signal,
        headers: { "x-goog-api-key": apiKey },
      })) as { models?: { name?: string; supportedGenerationMethods?: string[] }[] };
      ids = (body?.models ?? [])
        .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
        .map((m) => (m.name ?? "").replace(/^models\//, ""))
        .filter((id) => id.startsWith("gemini"));
      break;
    }
  }
  return [...new Set(ids.filter(Boolean))].sort((a, b) =>
    b.localeCompare(a, undefined, { numeric: true }),
  );
}
