# ai-letter-assistant Specification

## Purpose
Optional Claude-powered assistant in the letter editor for drafting, rewriting, proofreading and translating letters.
## Requirements
### Requirement: Assistant entry in letter editor
The letter editor SHALL display an "AI assistant" button in the form header that opens the assistant dialog for the current letter.

#### Scenario: User opens the assistant
- **WHEN** the user activates the AI assistant button in the letter editor
- **THEN** the system opens the assistant dialog for the letter being edited

### Requirement: API key required
The assistant SHALL require a user-provided Anthropic API key. Without a stored key, the dialog SHALL explain that a key is needed and offer navigation to the settings page, and SHALL NOT send any request.

#### Scenario: No API key stored
- **WHEN** the user opens the assistant dialog and no API key is stored
- **THEN** the dialog shows a message that an API key is required and a button that navigates to `/settings`

### Requirement: Assistant actions
The assistant SHALL offer four actions: draft (subject and body from the user's notes in German or English), rewrite (body more formal, shorter, or friendlier), proofread (corrected body plus a list of corrections), and translate (subject and body into German or English). Rewrite, proofread and translate SHALL be unavailable while the letter body is empty.

#### Scenario: User drafts a letter from notes
- **WHEN** the user selects draft, enters notes, chooses a language and activates generate
- **THEN** the system sends the notes and the letter's sender, recipient, subject and body to Claude and displays a proposed subject and body

#### Scenario: User proofreads the body
- **WHEN** the user selects proofread on a letter with body text and activates generate
- **THEN** the system displays the corrected body and a list of corrections, or a note that no corrections were needed

#### Scenario: Empty body blocks body actions
- **WHEN** the letter body is empty and the user selects rewrite, proofread or translate
- **THEN** the generate control is disabled and a hint suggests drafting first

### Requirement: Preview before applying
Assistant results SHALL be shown as a preview. The letter SHALL change only when the user activates "Apply"; "Discard" and closing the dialog SHALL leave the letter unchanged. Applying SHALL replace the body, and the subject when the action produced one, and SHALL be persisted like a manual edit.

#### Scenario: User applies a result
- **WHEN** the user activates apply on an assistant result
- **THEN** the subject (if provided) and body of the letter are replaced, the preview updates, and the draft is saved

#### Scenario: User discards a result
- **WHEN** the user activates discard or closes the dialog
- **THEN** the letter remains unchanged

### Requirement: Safe result insertion
Assistant output SHALL be inserted as plain-text paragraphs; any markup characters in the output SHALL be escaped so they appear as text.

#### Scenario: Output contains angle brackets
- **WHEN** an assistant result paragraph contains `<` or `>` characters
- **THEN** the applied body shows those characters literally and contains no injected HTML elements

### Requirement: Error feedback
The assistant SHALL show localized messages for a rejected API key, rate limiting, network failure, a declined request and unusable responses, and SHALL allow cancelling a running request.

#### Scenario: API key rejected
- **WHEN** the Anthropic API rejects the stored key
- **THEN** the dialog shows a message asking the user to check the key in the settings

### Requirement: Data sharing transparency
The dialog SHALL state that generating sends the letter's contents to Anthropic. No letter content SHALL be sent unless the user activates generate.

#### Scenario: User sees privacy note
- **WHEN** the assistant dialog shows the action form
- **THEN** a note states that generating sends the letter content to Anthropic (Claude)
