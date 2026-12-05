## MODIFIED Requirements

### Requirement: Language setting on settings page
The settings view SHALL contain a language preference control, allowing the user to switch between German and English.

#### Scenario: User sees language control on settings page
- **WHEN** the user is on the settings view
- **THEN** the system displays a labeled language selector for German and English

#### Scenario: User changes language from settings
- **WHEN** the user selects a different language on the settings page
- **THEN** the application UI language updates immediately across all views without requiring a restart

## ADDED Requirements

### Requirement: AI assistant API key setting
The settings view SHALL contain an "AI assistant" section with a masked input for the Anthropic API key, a control to remove the key, and a hint that the key is stored only on this device and that letter content is sent to Anthropic only when the assistant is used. The key SHALL be stored locally as it is entered.

#### Scenario: User enters an API key
- **WHEN** the user enters an API key on the settings page
- **THEN** the key is stored locally and the page indicates that it is saved

#### Scenario: User removes the API key
- **WHEN** the user activates the remove control
- **THEN** the stored key is deleted and the assistant asks for a key again
