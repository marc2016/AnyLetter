## 1. AI service

- [x] 1.1 Add `@anthropic-ai/sdk` dependency
- [x] 1.2 Create `src/ai/aiSettings.ts` for reading/writing the API key in `localStorage`
- [x] 1.3 Create `src/ai/letterAssistant.ts`: system prompt, per-action prompts and JSON schemas, API call, result validation, error mapping, paragraph → Quill HTML conversion with escaping

## 2. Settings

- [x] 2.1 Add "AI assistant" section with masked API key field, remove button and privacy hint to `SettingsView`
- [x] 2.2 Add settings strings (de/en) and styles

## 3. Editor integration

- [x] 3.1 Create `AiAssistantDialog` (actions, inputs, loading/cancel, errors, result preview, apply/discard/back)
- [x] 3.2 Add assistant button to `LetterEditorForm` header and apply handler in `LetterEditor` that updates subject and body in one draft update
- [x] 3.3 Add `assistant` i18n namespace (de/en) and register it

## 4. Tests and docs

- [x] 4.1 Unit tests for prompt building, result parsing, HTML escaping and API error mapping (mocked `fetch`)
- [x] 4.2 UI tests: missing key flow, draft → apply, rejected key error, API key setting
- [x] 4.3 Update README (features, privacy, tech stack, project structure)
