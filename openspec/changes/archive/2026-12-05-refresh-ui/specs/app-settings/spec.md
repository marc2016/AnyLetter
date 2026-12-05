## ADDED Requirements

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
