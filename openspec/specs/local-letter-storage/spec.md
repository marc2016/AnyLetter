# local-letter-storage Specification

## Purpose
TBD - created by archiving change build-letter-app-tauri-react. Update Purpose after archive.
## Requirements
### Requirement: Persist drafts locally as separate files
The system SHALL persist letter drafts to local device storage without any external network service. Each draft SHALL be stored as its own JSON file within an application-managed directory. The system MUST NOT rely on a single monolithic JSON file that contains all drafts for MVP.

#### Scenario: New draft is created
- **WHEN** the user creates a new draft
- **THEN** the system creates a new JSON file for that draft in the drafts directory

#### Scenario: Existing draft is updated
- **WHEN** a draft’s data changes and is persisted
- **THEN** the system writes the updated content to that draft’s JSON file only

### Requirement: Debounced autosave while editing
The system SHALL persist draft changes to that draft's JSON file after the user pauses editing for approximately 2.5 seconds (configurable debounce interval) following changes to any letter editor field, including sender, recipient, notes, info, date, subject, content (rich text), and footer.

#### Scenario: User types and pauses
- **WHEN** the user edits any letter editor field and then stops changing input for longer than the configured debounce period
- **THEN** the system writes the current full draft state to the corresponding JSON file in local storage

#### Scenario: User closes app before debounce elapses
- **WHEN** the user closes the application window while a debounced save is still pending
- **THEN** the system flushes pending draft writes to disk before shutdown completes

### Requirement: Full letter field persistence in draft files
The system SHALL store all letter editor fields in each draft JSON file: sender, recipient, notes, info, date, subject, content, and footer, in addition to metadata (id, parentId, createdAt, updatedAt).

#### Scenario: User edits multiple fields
- **WHEN** the user changes sender, date, and content in the letter editor and the debounced save runs
- **THEN** the draft JSON file on disk contains the updated values for all changed fields

### Requirement: Legacy draft migration on load
The system SHALL load drafts that only contain the legacy `body` field by mapping `body` to `content` and defaulting any missing letter fields to empty values without failing to load other drafts.

#### Scenario: Legacy draft file opened
- **WHEN** the app loads a draft JSON file with `body` but no `content` field
- **THEN** the letter editor displays the former body text as content and other fields appear empty

### Requirement: Restore drafts on app startup
The system MUST discover all draft and folder JSON files (or unified storage files) in the storage directory during application startup and load every valid item into application state, maintaining their hierarchical relationships.

#### Scenario: Multiple draft and folder files exist
- **WHEN** the user launches the app and several valid items exist in the directory
- **THEN** the system loads all valid items and reconstructs the hierarchy based on `parentId`

### Requirement: Delete draft removes its file
The system SHALL remove a draft’s JSON file from local storage when that draft is deleted in the application.

#### Scenario: User deletes a draft
- **WHEN** the user confirms deletion of a draft
- **THEN** the system deletes that draft’s JSON file and the draft no longer appears after the next load

### Requirement: Handle invalid storage data safely
The system SHALL handle invalid or corrupted individual draft files without crashing. A failure for one file MUST NOT prevent loading other valid draft files.

#### Scenario: One draft file is invalid
- **WHEN** the app reads a malformed or incompatible JSON file for a single draft
- **THEN** the system skips that draft or recovers with an empty state for that id only, preserves a recoverable backup of the invalid file if applicable, and continues loading remaining drafts

### Requirement: Support hierarchical storage via Folders
The system SHALL support creating, renaming, and deleting Folder entities, and saving them to local storage.

#### Scenario: User creates a folder
- **WHEN** the user creates a new folder
- **THEN** the folder metadata is persisted to local storage

### Requirement: Parent-child relationship for drafts and folders
The system SHALL support a `parentId` field on drafts and folders to establish a hierarchical structure.

#### Scenario: User moves a draft into a folder
- **WHEN** the user moves a draft to a specific folder
- **THEN** the draft's `parentId` is updated to the folder's ID and persisted

### Requirement: Migrate data after bundle identifier change
On startup, the system SHALL copy the `drafts` and `folders` directories from the app data directory of the previous bundle identifier (`com.marclammers.tauri-app`) into the current app data directory when they exist there and are missing in the current location. The previous directory SHALL remain unchanged, and existing data in the current location SHALL never be overwritten.

#### Scenario: First start after the identifier change
- **WHEN** the app starts, the previous app data directory contains drafts, and the current one does not
- **THEN** the drafts and folders are copied and appear in the file explorer

#### Scenario: Later starts
- **WHEN** the current app data directory already contains drafts
- **THEN** nothing is copied
