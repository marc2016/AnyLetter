## Why

Writing formal letters takes time: finding the right wording, getting DIN 5008 conventions right, proofreading, and occasionally producing an English version. An optional AI assistant inside the letter editor speeds this up while the letter stays fully editable and the app remains usable without any network access.

## What Changes

- Add an "AI assistant" button to the letter editor header that opens a dialog with four actions: draft, rewrite, proofread, translate.
- Call Claude (Anthropic API, model `claude-opus-5-5`) from the app with the user's own API key, using structured JSON output so results map cleanly to subject and body paragraphs.
- Show the result as a preview; only "Apply" writes it into the letter (subject and/or body), which then autosaves like any manual edit.
- Add an "AI assistant" section to the settings page with a masked API key field stored locally.
- Update the README: the app is no longer strictly offline; letter content is sent to Anthropic only when the user generates.

## Capabilities

### New Capabilities

- `ai-letter-assistant`: AI-powered drafting, rewriting, proofreading and translation of letters in the editor.

### Modified Capabilities

- `app-settings`: the settings page gains an API key setting in addition to the language preference.

## Impact

- New `src/ai/` (prompt building, API call, key storage) and `AiAssistantDialog` component
- `LetterEditor` / `LetterEditorForm` — assistant button and apply handler
- `SettingsView`, `App.css`, `src/locales/{de,en}/` (`assistant` namespace, settings strings), `src/i18n/index.ts`
- New dependency `@anthropic-ai/sdk`
- Network access to `api.anthropic.com` only while generating
