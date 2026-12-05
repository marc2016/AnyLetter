# file-explorer-view Specification

## Purpose
TBD - created by archiving change add-file-explorer. Update Purpose after archive.
## Requirements
### Requirement: Grid-based File Explorer
The system SHALL display folders and letter drafts on the application startup screen in a grid view by default. Folders SHALL be shown as compact tiles with a coloured folder icon, the folder name and the number of contained items, in a section labelled "Folders". Letters SHALL be shown as cards in a section labelled "Letters", each with a miniature page preview (subject and the start of the text), the subject (or "Untitled letter"), the recipient summarised as name and town, and the modification date ("Today, hh:mm", "Yesterday" or the date). Letter preview text SHALL be plain text derived from the letter content with HTML removed, with paragraphs separated by a space, truncated at a word boundary. Cards SHALL use a responsive column grid and show a hover effect.

#### Scenario: User launches application
- **WHEN** the user starts the application
- **THEN** the startup view shows folder tiles and letter cards of the root level

#### Scenario: Letter card shows plain-text snippet
- **WHEN** a letter draft has several paragraphs of HTML content
- **THEN** the card preview shows readable plain text without HTML tags and with a space between the paragraphs

#### Scenario: Recipient summary
- **WHEN** a letter's recipient is "FitClub GmbH / Am Park 1 / 10115 Berlin"
- **THEN** the card shows "FitClub GmbH · Berlin"
### Requirement: Breadcrumb Navigation
The system SHALL provide breadcrumb navigation for folder hierarchies in the global application Menubar (not as a separate control inside the explorer content area), allowing users to navigate through folder paths and return to the explorer root.

#### Scenario: User navigates into a folder
- **WHEN** the user clicks a folder card in the grid
- **THEN** the grid updates to show the folder's contents and the Menubar breadcrumb updates to reflect the new path

#### Scenario: User navigates via breadcrumb segment
- **WHEN** the user clicks a folder segment in the Menubar breadcrumb
- **THEN** the explorer grid updates to show that folder's contents

#### Scenario: User returns to explorer root via breadcrumb home
- **WHEN** the user clicks the home segment in the Menubar breadcrumb while in a subfolder
- **THEN** the explorer shows root-level folders and files and the breadcrumb reflects the root

#### Scenario: User opens a letter from the grid
- **WHEN** the user clicks a letter card in the grid
- **THEN** the application navigates to the letter editor for that draft

### Requirement: Item Context Menu
The system SHALL provide a context menu for items (folders and files) when right-clicked, offering rename, move, and delete actions.

#### Scenario: User right-clicks an item
- **WHEN** the user right-clicks an item in the grid
- **THEN** a context menu appears with options to Rename, Move, and Delete

### Requirement: Sort Controls
The system SHALL allow sorting of items in the grid view by name or modification date via a dropdown.

#### Scenario: User changes sort order
- **WHEN** the user selects "Sort by Name" from the dropdown
- **THEN** the items in the grid are reordered alphabetically

### Requirement: Folder Rendering Priority
The system SHALL render folders before files in the grid view, regardless of the active sorting method.

#### Scenario: Mixed content sorting
- **WHEN** the grid contains both files and folders and is sorted by date
- **THEN** all folders appear first sorted by date, followed by all files sorted by date

### Requirement: Delete Confirmation
The system SHALL display a confirmation dialog before deleting any item (file or folder).

#### Scenario: User attempts to delete an item
- **WHEN** the user selects the "Delete" action from the context menu
- **THEN** a confirmation dialog appears asking if the user is sure, and the deletion only proceeds if confirmed

### Requirement: Explorer header
The explorer SHALL show a heading with the current folder name ("All letters" at the root, "Search: …" while searching) and a line with the number of letters and folders, next to a toolbar with search, sort order, view toggle, "New folder" and "New letter".

#### Scenario: User opens a folder
- **WHEN** the user opens the folder "Versicherungen" containing three letters
- **THEN** the heading reads "Versicherungen" and the summary line reads "3 letters"

### Requirement: List view
The explorer SHALL offer a list view with one row per folder and letter showing subject, recipient and modification date. The chosen view SHALL be remembered across restarts.

#### Scenario: User switches to the list view
- **WHEN** the user activates the list view toggle
- **THEN** items are shown as rows, folders first, and the list view is shown again after a restart

### Requirement: Empty state
An empty folder SHALL show a short explanation with buttons to write a letter and to create a folder; a search without matches SHALL show "No results".

#### Scenario: Empty root
- **WHEN** the user has no letters and no folders
- **THEN** the explorer shows the empty state with a "Write a letter" button
