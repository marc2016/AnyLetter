## Context

AnyLetter is a Tauri desktop app; all letters live as JSON files in the app data directory and the UI is React + PrimeReact. Until now it made no network requests. The user chose the Claude API as the provider and wants drafting, rewriting, proofreading and translation.

## Goals / Non-Goals

**Goals:**

- Four assistant actions in the letter editor, available in German and English.
- Bring-your-own API key, stored only on the device.
- Results never overwrite the letter without an explicit "Apply".
- The app keeps working fully offline when no key is set.

**Non-Goals:**

- Rewriting only the current text selection (v1 always works on the whole body).
- Preserving rich-text formatting (bold, lists) through an AI round trip.
- Local models (Ollama) or other providers.
- Streaming partial output into the editor.

## Decisions

### 1. Call the API from the webview with the official TypeScript SDK

**Choice:** `@anthropic-ai/sdk` with `dangerouslyAllowBrowser: true`, called from the React code.

**Rationale:** The key belongs to the person running the desktop app, so there is no shared secret to protect from other users. This avoids a Rust HTTP layer and keeps the feature in one language. CSP is currently `null`, so no Tauri config change is needed.

**Alternatives considered:** a Tauri command using `reqwest` (more code, two languages, no SDK types).

### 2. Structured output instead of free text

**Choice:** `output_config.format` with a JSON schema per action (`subject` + `paragraphs`, `paragraphs`, or `paragraphs` + `changes`), validated again on the client.

**Rationale:** Maps directly onto the subject field and Quill paragraphs; no parsing of Markdown or HTML from the model. Paragraphs are HTML-escaped before they become `<p>` elements, so model output can never inject markup into the editor or PDF.

### 3. Model and request settings

**Choice:** `claude-opus-5-5`, `effort: "medium"`, `max_tokens: 16000`, non-streaming, server-side refusal fallbacks (`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`). Thinking stays at the model default (adaptive).

**Rationale:** Letters are short, so a single request is fast enough; medium effort is the model default and sufficient for writing tasks. Refusals and errors are mapped to localized messages.

### 4. Key storage in `localStorage`

**Choice:** `app.anthropicApiKey` in the webview's `localStorage`, next to the existing `app.locale` preference.

**Rationale:** Same mechanism the app already uses for preferences; stays on the device. Trade-off: stored in plain text like the letters themselves. An OS keychain integration can follow later.

## Risks / Trade-offs

- **Formatting loss** on rewrite/proofread/translate → the dialog says so before generating.
- **Privacy expectations** (the app used to be offline) → notes in settings, in the dialog and in the README; nothing is sent without a key and an explicit click.
- **Cost** is billed to the user's Anthropic account → requests only on explicit "Generate".
