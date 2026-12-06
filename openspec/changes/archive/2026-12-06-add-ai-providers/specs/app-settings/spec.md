## MODIFIED Requirements

### Requirement: AI assistant API key setting
The settings view SHALL contain an "AI assistant" section with a provider selection (Anthropic, OpenAI, Google), a masked input for the API key of the selected provider, a control to remove that key, a hint where to create the key, that it is stored only on this device and that letter content is sent to the provider only when the assistant is used, and a model selection. A separate key and model SHALL be stored for each provider. The model selection SHALL offer the provider's default model, SHALL accept a typed model ID, and SHALL offer a control that loads the models available for the stored key. Keys, provider and model SHALL be stored locally as they are entered.

#### Scenario: User enters an API key
- **WHEN** the user enters an API key on the settings page
- **THEN** the key is stored locally for the selected provider and the page indicates that it is saved

#### Scenario: User removes the API key
- **WHEN** the user activates the remove control
- **THEN** the stored key of the selected provider is deleted and the assistant asks for a key again

#### Scenario: User switches provider
- **WHEN** the user selects a different provider
- **THEN** the key and model fields show the values stored for that provider and the assistant uses that provider

#### Scenario: User loads models
- **WHEN** the user activates "Load models" with a stored key
- **THEN** the model selection lists the provider's models available for that key, or a message explains that they could not be loaded
