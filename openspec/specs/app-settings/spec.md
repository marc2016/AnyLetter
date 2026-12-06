# app-settings Specification

## Purpose
TBD - created by archiving change add-settings-page. Update Purpose after archive.
## Requirements
### Requirement: Settings page route
The system SHALL provide a settings view at route `/settings` rendered within the application shell layout (Menubar and main content area).

#### Scenario: User navigates to settings
- **WHEN** the user opens `/settings`
- **THEN** the system displays the settings view in the main content area with the Menubar visible

### Requirement: Language setting on settings page
The settings view SHALL contain a language preference control, allowing the user to switch between German and English.

#### Scenario: User sees language control on settings page
- **WHEN** the user is on the settings view
- **THEN** the system displays a labeled language selector for German and English

#### Scenario: User changes language from settings
- **WHEN** the user selects a different language on the settings page
- **THEN** the application UI language updates immediately across all views without requiring a restart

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

### Requirement: Settings entry in Menubar
The system SHALL provide a settings entry control in the Menubar `end` area that navigates to the settings view. The control SHALL display a gear icon (`pi-cog`) and SHALL show a localized tooltip on hover or keyboard focus. The control SHALL expose an accessible name matching the tooltip text.

#### Scenario: User opens settings from Menubar
- **WHEN** the user activates the settings gear control in the Menubar
- **THEN** the system navigates to `/settings`

#### Scenario: User sees settings tooltip
- **WHEN** the user hovers or focuses the settings gear control
- **THEN** the system displays a localized tooltip indicating settings

### Requirement: Settings breadcrumb navigation
When the user is on the settings view, the Menubar breadcrumb SHALL display a settings segment. The home breadcrumb control SHALL navigate to the file explorer root.

#### Scenario: User sees settings breadcrumb
- **WHEN** the user is on the settings view
- **THEN** the Menubar breadcrumb shows a settings segment

#### Scenario: User returns to explorer from settings via home
- **WHEN** the user is on the settings view and activates the home breadcrumb control
- **THEN** the system navigates to the file explorer root view

### Requirement: Online address search setting
The settings view SHALL contain a switch for the online recipient address search, off by default, with a hint that search text is sent to photon.komoot.io when enabled and that previous recipients are always suggested offline.

#### Scenario: User enables online address search
- **WHEN** the user turns on the online address search switch
- **THEN** the setting is stored locally and the recipient search includes online address suggestions

### Requirement: Appearance setting
The settings view SHALL offer an appearance choice of Light, Dark and System, defaulting to System. The choice SHALL apply immediately, be stored locally and be applied before the first paint on the next start. With System, the app SHALL follow the operating system's colour scheme, including changes while the app is running.

#### Scenario: User chooses dark
- **WHEN** the user selects Dark
- **THEN** the whole app switches to the dark colours at once and starts dark next time

#### Scenario: System follows the OS
- **WHEN** the appearance is System and the operating system switches to dark mode
- **THEN** the app switches to dark mode without a restart

### Requirement: Grouped settings layout
The settings view SHALL group its controls in cards: "General" (language, appearance), "Address search" and "AI assistant".

#### Scenario: User opens settings
- **WHEN** the user opens the settings view
- **THEN** the three cards are shown with their controls

### Requirement: Desk surface setting
The settings view SHALL offer a "Desk" picker in the General section with swatches for oak, walnut, felt, linen, slate, marble and neutral. The choice SHALL be stored locally; oak SHALL be the default.

#### Scenario: User picks a desk surface
- **WHEN** the user selects a desk surface on the settings page
- **THEN** the choice is stored and the letter preview shows the page on that surface
