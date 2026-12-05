## ADDED Requirements

### Requirement: Migrate data after bundle identifier change
On startup, the system SHALL copy the `drafts` and `folders` directories from the app data directory of the previous bundle identifier (`com.marclammers.tauri-app`) into the current app data directory when they exist there and are missing in the current location. The previous directory SHALL remain unchanged, and existing data in the current location SHALL never be overwritten.

#### Scenario: First start after the identifier change
- **WHEN** the app starts, the previous app data directory contains drafts, and the current one does not
- **THEN** the drafts and folders are copied and appear in the file explorer

#### Scenario: Later starts
- **WHEN** the current app data directory already contains drafts
- **THEN** nothing is copied
