## ADDED Requirements

### Requirement: Recipient search
The letter editor SHALL provide a recipient search field above the recipient and sender fields. Selecting a suggestion SHALL replace the recipient field with the suggested address block; the recipient field SHALL remain freely editable.

#### Scenario: User reuses a previous recipient
- **WHEN** the user types at least two characters that occur in the recipient of another saved letter
- **THEN** the system suggests that recipient under "Previous recipients", newest first and without duplicates, and selecting it fills the recipient field

#### Scenario: Online address suggestions
- **WHEN** online address search is enabled and the user types at least three characters
- **THEN** the system additionally suggests postal addresses from OpenStreetMap (via Photon) under "Addresses", formatted as address blocks, with OpenStreetMap attribution

#### Scenario: Online address search disabled
- **WHEN** online address search is disabled
- **THEN** the system shows only previous recipients and sends no network request
