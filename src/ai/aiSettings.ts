export type AiProvider = "anthropic" | "openai" | "google";

export const AI_PROVIDERS: readonly AiProvider[] = ["anthropic", "openai", "google"];

/** Display names (brand names, not translated). */
export const AI_PROVIDER_NAMES: Record<AiProvider, string> = {
  anthropic: "Anthropic (Claude)",
  openai: "OpenAI (ChatGPT)",
  google: "Google (Gemini)",
};

/** Short names for running text such as "Sent to …". */
export const AI_PROVIDER_SHORT_NAMES: Record<AiProvider, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
};

/**
 * Default models. They can be changed in the settings, where the models available
 * for the stored key are also loaded from the provider.
 */
export const DEFAULT_MODELS: Record<AiProvider, string> = {
  anthropic: "claude-opus-5-5",
  openai: "gpt-6.2-astra",
  google: "gemini-4-argon",
};

export const AI_PROVIDER_STORAGE_KEY = "app.aiProvider";
// Kept from the time when Anthropic was the only provider, so stored keys stay valid.
export const ANTHROPIC_API_KEY_STORAGE_KEY = "app.anthropicApiKey";

const API_KEY_STORAGE_KEYS: Record<AiProvider, string> = {
  anthropic: ANTHROPIC_API_KEY_STORAGE_KEY,
  openai: "app.openaiApiKey",
  google: "app.googleApiKey",
};

export function apiKeyStorageKey(provider: AiProvider): string {
  return API_KEY_STORAGE_KEYS[provider];
}

export function modelStorageKey(provider: AiProvider): string {
  return `app.aiModel.${provider}`;
}

function isProvider(value: string | null): value is AiProvider {
  return value !== null && (AI_PROVIDERS as readonly string[]).includes(value);
}

export function getAiProvider(): AiProvider {
  const stored = localStorage.getItem(AI_PROVIDER_STORAGE_KEY);
  return isProvider(stored) ? stored : "anthropic";
}

export function setAiProvider(provider: AiProvider): void {
  localStorage.setItem(AI_PROVIDER_STORAGE_KEY, provider);
}

function setOrRemove(key: string, value: string): void {
  const trimmed = value.trim();
  if (trimmed) {
    localStorage.setItem(key, trimmed);
  } else {
    localStorage.removeItem(key);
  }
}

export function getApiKey(provider: AiProvider): string {
  return localStorage.getItem(apiKeyStorageKey(provider))?.trim() ?? "";
}

export function setApiKey(provider: AiProvider, key: string): void {
  setOrRemove(apiKeyStorageKey(provider), key);
}

export function getModel(provider: AiProvider): string {
  return localStorage.getItem(modelStorageKey(provider))?.trim() || DEFAULT_MODELS[provider];
}

/** Store the model; an empty value or the default resets to the default. */
export function setModel(provider: AiProvider, model: string): void {
  setOrRemove(modelStorageKey(provider), model.trim() === DEFAULT_MODELS[provider] ? "" : model);
}

export interface AiConfig {
  provider: AiProvider;
  apiKey: string;
  model: string;
}

/** The provider currently selected in the settings, with its key and model. */
export function getAiConfig(): AiConfig {
  const provider = getAiProvider();
  return { provider, apiKey: getApiKey(provider), model: getModel(provider) };
}
