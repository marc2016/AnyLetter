## 1. Provider layer

- [x] 1.1 Store provider, per-provider API keys and models (`aiSettings.ts`), keeping the existing Anthropic key
- [x] 1.2 Implement structured generation for Anthropic, OpenAI and Google with shared error codes (`providers.ts`)
- [x] 1.3 Load model lists per provider
- [x] 1.4 Allow the OpenAI and Google API hosts in the HTTP plugin scope

## 2. UI

- [x] 2.1 Settings: provider dropdown, key per provider, editable model dropdown with "Load models"
- [x] 2.2 Assistant dialog: provider-specific privacy note, progress and error texts; unknown-model error
- [x] 2.3 German and English texts

## 3. Verification

- [x] 3.1 Tests for OpenAI and Google requests and error mapping, settings storage and model lists
- [x] 3.2 `npm test` and `npm run build`
