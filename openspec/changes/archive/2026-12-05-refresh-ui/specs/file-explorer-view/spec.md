## MODIFIED Requirements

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

## ADDED Requirements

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
