## ADDED Requirements

### Requirement: Selectable AI provider
The assistant SHALL send requests to the provider selected in the settings: Anthropic (Claude), OpenAI (ChatGPT) or Google (Gemini), using that provider's stored API key and selected model. Anthropic SHALL be the default provider. All providers SHALL return the same structured result (subject, paragraphs, corrections).

#### Scenario: User generates with OpenAI
- **WHEN** OpenAI is the selected provider with a stored key and the user activates generate
- **THEN** the request goes to the OpenAI API with the selected model and the dialog shows the result like for any other provider

## MODIFIED Requirements

### Requirement: API key required
The assistant SHALL require a user-provided API key for the selected provider. Without a stored key for that provider, the dialog SHALL explain that a key is needed, name the provider, and offer navigation to the settings page, and SHALL NOT send any request.

#### Scenario: No API key stored
- **WHEN** the user opens the assistant dialog and no API key is stored for the selected provider
- **THEN** the dialog shows a message that an API key for that provider is required and a button that navigates to `/settings`

### Requirement: Error feedback
The assistant SHALL show localized messages for a rejected API key, rate limiting, network failure, a declined request, an unknown or unavailable model and unusable responses, naming the selected provider where relevant, and SHALL allow cancelling a running request.

#### Scenario: API key rejected
- **WHEN** the provider rejects the stored key
- **THEN** the dialog shows a message asking the user to check the key in the settings

#### Scenario: Unknown model
- **WHEN** the provider reports that the selected model does not exist or is not available
- **THEN** the dialog names the model and asks the user to choose a different one in the settings

### Requirement: Data sharing transparency
The dialog SHALL state that generating sends the letter's contents to the selected provider and name the model. No letter content SHALL be sent unless the user activates generate.

#### Scenario: User sees privacy note
- **WHEN** the assistant dialog shows the action form
- **THEN** a note states which provider the letter content is sent to when generating
