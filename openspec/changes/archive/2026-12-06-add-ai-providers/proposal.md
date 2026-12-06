## Why

The AI assistant only worked with Anthropic (Claude). Many people already have an OpenAI (ChatGPT) or Google (Gemini) API key and want to use that instead.

## What Changes

- The assistant can use Anthropic, OpenAI or Google. The provider is chosen on the settings page; a separate API key is stored for each provider.
- The model is configurable per provider, with a default. "Load models" lists the models available for the stored key; a model ID can also be typed.
- OpenAI is called through Chat Completions with a strict JSON schema, Google through `generateContent` with `responseJsonSchema`, Anthropic as before. OpenAI and Google requests go through the Tauri HTTP plugin (no webview CORS), limited to their API hosts.
- Dialog texts (privacy note, progress, errors) name the selected provider; a new error explains an unknown or unavailable model.
- Existing Anthropic keys stay valid (same storage key); Anthropic remains the default provider.

## Capabilities

### Modified Capabilities

- `ai-letter-assistant`: provider-neutral assistant with model selection and an unknown-model error.
- `app-settings`: provider, per-provider API key and model selection.

## Impact

- New `src/ai/providers.ts` (provider calls, model lists, error mapping); `src/ai/aiSettings.ts` (provider, keys, models); `letterAssistant.ts` uses the provider layer
- `SettingsView`, `AiAssistantDialog`, `App.css`, `assistant`/`settings` locales
- HTTP plugin scope adds `api.openai.com` and `generativelanguage.googleapis.com`
