export const ANTHROPIC_API_KEY_STORAGE_KEY = "app.anthropicApiKey";

export function getAnthropicApiKey(): string {
  return localStorage.getItem(ANTHROPIC_API_KEY_STORAGE_KEY)?.trim() ?? "";
}

export function setAnthropicApiKey(key: string): void {
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(ANTHROPIC_API_KEY_STORAGE_KEY, trimmed);
  } else {
    localStorage.removeItem(ANTHROPIC_API_KEY_STORAGE_KEY);
  }
}
