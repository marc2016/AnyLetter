# letter-editor-view Specification

## Purpose
Defines the layout and behavior of the main letter editing interface, including the split-view form and DIN A4 preview.
## Requirements
### Requirement: Split View Layout
The system SHALL display the letter editor as a split view, with a data entry form on the left and a document preview on the right.

#### Scenario: User opens letter editor
- **WHEN** the user navigates to the letter editor
- **THEN** the screen is divided into two distinct panes separated by a resizable splitter.

### Requirement: DIN A4 Preview Pane
The system SHALL display a preview pane on the right side that maintains the aspect ratio of a standard DIN A4 paper (1:1.414) and arranges elements according to the DIN 5008 (Form B) standard. The page SHALL be shown with a shadow on the desk surface chosen in the settings: oak (default), walnut, felt, linen, slate, marble, or neutral (light grey, or dark grey in dark mode). By default the page SHALL be scaled to fit the pane; a zoom control SHALL allow fixed steps from 50 % to 200 %, and activating the percentage SHALL return to fit. When zoomed in, the pane SHALL scroll. The page SHALL retain fixed internal layout dimensions of 210mm × 297mm for DIN positioning. PDF export SHALL NOT include the background or zoom scaling.

#### Scenario: Resizing the window
- **WHEN** the application window is resized while the zoom is set to fit
- **THEN** the DIN A4 preview page keeps its internal dimensions (210mm x 297mm) and is scaled to fit the pane

#### Scenario: User zooms in
- **WHEN** the user activates zoom in
- **THEN** the page is shown at the next larger zoom step and the pane becomes scrollable if the page no longer fits

#### Scenario: DIN 5008 Layout Elements
- **WHEN** the preview is rendered
- **THEN** it MUST display the following elements in their standardized positions:
  - Sender Line (small) at the top of the address window area.
  - Notizblock (Notes) directly below the sender line.
  - Recipient Address below the notes within the address window area.
  - Date in the info block area with a localized label prefix and the formatted date value, left-aligned, sharing the same horizontal offset as the info block.
  - Info Block directly below the date, left-aligned, using the same horizontal offset as the date.
  - Subject line bolded above the main content.
  - Page numbering right-aligned above the footer.
  - Fold Marks for small letterhead (kleiner Briefkopf) at 87mm and 192mm from the top edge.
  - Punch Hole Mark at 148.5mm from the top edge.

#### Scenario: PDF export excludes preview chrome
- **WHEN** the user exports a letter to PDF
- **THEN** the PDF contains only the white A4 letter content without the preview background or zoom scaling

#### Scenario: User chose a desk surface
- **WHEN** the user has selected a desk surface such as walnut in the settings and opens a letter
- **THEN** the preview shows the page on that surface

### Requirement: Live Data Binding
The system SHALL ensure that all input from the letter editor form is immediately reflected in the DIN A4 preview pane without manual refresh.

#### Scenario: User types in form
- **WHEN** the user types text into any field in the letter editor form
- **THEN** the corresponding area in the DIN A4 preview is updated in real-time with the new content.

### Requirement: Interactive Field Highlighting
The system SHALL highlight the corresponding section in the DIN A4 preview pane when an input field in the editor form is focused.

#### Scenario: User focuses input field
- **WHEN** the user focuses or types in an input field (e.g., recipient, subject, date, notes)
- **THEN** the corresponding preview element in the DIN A4 pane shows a visual highlight border/outline.

#### Scenario: User blurs input field
- **WHEN** the user shifts focus away from an input field
- **THEN** any active highlighting on the corresponding preview element is removed.

### Requirement: Layout Navigation
The system SHALL provide a clear back-navigation path when editing or creating a letter to return to the file explorer overview.

#### Scenario: Navigating back to overview
- **WHEN** the user is in the letter editor view
- **THEN** a "Zurück" arrow button is rendered in the top header, and the brand title "AnyLetter" is made clickable, both navigating back to the main file explorer.

### Requirement: Draft persistence integration
The letter editor SHALL load and persist letter data through the application's draft storage layer (`DraftContext` and local JSON files), not isolated component state alone.

#### Scenario: User opens existing letter
- **WHEN** the user navigates to `/letters/:id` for a stored draft
- **THEN** the editor form and preview are populated from the persisted draft data

#### Scenario: User creates new letter
- **WHEN** the user navigates to `/new` (optionally with a folder parent from navigation state)
- **THEN** the system creates a new draft file, assigns a stable id, and subsequent edits autosave to that draft

#### Scenario: User edits and pauses
- **WHEN** the user changes any form field in the letter editor
- **THEN** the in-memory draft state updates immediately and the system schedules a debounced persist to local storage

#### Scenario: User returns after restart
- **WHEN** the user reopens the app and opens the same draft
- **THEN** all previously saved letter fields are restored in the editor

### Requirement: PDF export control in preview pane
The system SHALL display a labelled "Export PDF" button in a toolbar above the preview, next to the zoom control and a short page description ("A4 · DIN 5008"). The toolbar SHALL stay visible when the preview scrolls.

#### Scenario: Export control visible in editor
- **WHEN** the user views the letter editor
- **THEN** the "Export PDF" button is shown in the preview toolbar

#### Scenario: Export control localized
- **WHEN** the application UI language is German or English
- **THEN** the export button label is shown in the active language
### Requirement: PDF export from letter data
The system SHALL generate a PDF using `@react-pdf/renderer` from the current letter field data and DIN layout coordinates shared with the preview (including fold and punch marks at 87mm, 148.5mm, and 192mm from the top edge). The PDF layout SHALL use A4 page size with millimeter-based positioning. The PDF SHALL include a localized date label prefix, page numbering in the form "Seite x von y" or "Page x of y", and black text for all rendered letter fields.

#### Scenario: User exports a filled letter
- **WHEN** the user activates the export control while the letter contains data in one or more fields
- **THEN** the system produces a PDF that reflects the letter field values and DIN layout including fold and punch marks, localized date label, page numbers, and black typography

#### Scenario: Fold and punch marks in PDF
- **WHEN** the user exports a letter to PDF
- **THEN** the PDF includes fold marks at 87mm and 192mm and a punch mark at 148.5mm from the top edge

### Requirement: PDF export content without placeholders
During PDF generation, the system SHALL render only actual letter field data. Empty fields SHALL appear blank in the PDF. Placeholder text and sample body content shown in the interactive preview SHALL NOT appear in the exported PDF.

#### Scenario: Export with empty fields
- **WHEN** the user exports a letter with one or more empty form fields
- **THEN** the corresponding areas in the PDF are blank

#### Scenario: Export without focus highlights
- **WHEN** the user exports a letter while a form field is focused in the editor
- **THEN** the PDF does not include interactive focus highlight styling

### Requirement: Native save dialog for PDF export
The system SHALL prompt the user with the native save dialog to choose where to store the exported PDF file. The system SHALL generate and write PDF bytes only after the user confirms a path. If the user cancels the dialog, the system SHALL not generate a PDF file.

#### Scenario: User saves PDF successfully
- **WHEN** the user exports a letter and confirms a path in the native save dialog
- **THEN** the system generates a PDF and writes it to the selected location

#### Scenario: User cancels save dialog
- **WHEN** the user exports a letter and cancels the native save dialog
- **THEN** no file is written and the application remains in the editor without error

### Requirement: Suggested PDF filename from subject and date
The native save dialog SHALL suggest a default filename composed of the letter subject and today's date in the active application locale, with the `.pdf` extension. If the subject is empty or whitespace-only, the system SHALL use `Brief` as the subject part. The suggested filename SHALL be sanitized for the host filesystem (invalid characters removed or replaced).

#### Scenario: Suggested filename with subject
- **WHEN** the user exports a letter with subject "Angebot Fenster" on 2026-05-17 and the UI language is German
- **THEN** the save dialog suggests a filename containing "Angebot Fenster" and a locale-appropriate representation of today's date ending in `.pdf`

#### Scenario: Suggested filename without subject
- **WHEN** the user exports a letter with an empty subject
- **THEN** the save dialog suggests a filename starting with `Brief` followed by today's date and `.pdf`

### Requirement: Letter document black typography
All text rendered on the DIN A4 preview page and in the exported letter PDF SHALL use standard black (`#000000`), including sender, notes, recipient, date, info block, subject, content, footer, page number, and interactive preview placeholders.

#### Scenario: Preview typography is black
- **WHEN** the user views the letter preview with any combination of filled or placeholder fields
- **THEN** all visible letter text on the preview page is black

#### Scenario: PDF typography is black
- **WHEN** the user exports a letter to PDF
- **THEN** all rendered letter text in the PDF is black

### Requirement: Localized date label in preview and PDF
The system SHALL prefix the formatted letter date in the preview and PDF with a localized label: `Datum: ` in German and `Date: ` in English, followed by the locale-formatted date value.

#### Scenario: German date label in preview
- **WHEN** the active language is German and a date is shown in the DIN preview
- **THEN** the date line begins with `Datum: ` followed by the German-formatted date

#### Scenario: English date label in PDF
- **WHEN** the active language is English and the user exports a letter to PDF
- **THEN** the PDF date line begins with `Date: ` followed by the English-formatted date

### Requirement: Page numbering in preview and PDF
The system SHALL display page numbering right-aligned above the footer in the DIN preview and exported PDF. The format SHALL be localized (`Seite x von y` in German, `Page x of y` in English). Page numbering SHALL always be shown on every page, including for single-page letters and when letter fields are empty.

#### Scenario: Single-page preview always shows page number
- **WHEN** the user views the letter preview for any draft
- **THEN** the preview shows page 1 of 1 in the active language above the footer on the right

#### Scenario: Single-page PDF shows page number
- **WHEN** the user exports a one-page letter to PDF
- **THEN** the PDF shows page 1 of 1 in the active language above the footer on the right

#### Scenario: Empty letter still shows page number in preview
- **WHEN** the user opens a new empty letter in the editor
- **THEN** the preview still shows page 1 of 1 above the footer

#### Scenario: Multi-page letter shows the total
- **WHEN** a letter has three pages
- **THEN** the pages show "Seite 1 von 3", "Seite 2 von 3" and "Seite 3 von 3" (German) in the preview and in the PDF

### Requirement: Multi-page letters
The letter body SHALL continue on further pages when it does not fit on the first page, both in the preview and in the exported PDF. Page breaks SHALL fall between lines, never inside a line. Continuation pages SHALL follow DIN 5008: no letterhead, address field, information block or subject; the body starts 25 mm below the top edge. Page number and footer SHALL appear on every page. The preview SHALL show all pages one below the other, and its toolbar SHALL show the page count when there is more than one page.

#### Scenario: Long letter in the preview
- **WHEN** the body of a letter is longer than the body area of the first page
- **THEN** the preview shows a second page that continues the body at the top, with "Seite 2 von 2" and the footer, and the toolbar shows "2 Seiten"

#### Scenario: Long letter as PDF
- **WHEN** the user exports a letter whose body does not fit on one page
- **THEN** the PDF has as many pages as needed, each with the page number and footer, and only the first page has the letterhead and address field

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

### Requirement: Grouped form sections
The form SHALL group its fields into three sections with headings: "Addresses" (recipient search, recipient, sender), "Letterhead" (date; remarks zone, info block and footer) and "Content" (subject, rich text body). Each field SHALL have a fixed label above it. Remarks zone, info block and footer SHALL be hidden behind an "Add remarks, info block or footer" control until the user opens it or one of them has content. The body editor SHALL offer bold, italic, underline, bulleted and numbered lists and clear formatting, and SHALL show the word count.

#### Scenario: New letter
- **WHEN** the user opens a new letter
- **THEN** remarks zone, info block and footer are collapsed and the add control is shown

#### Scenario: Letter with a footer
- **WHEN** the user opens a letter whose footer has text
- **THEN** remarks zone, info block and footer are shown expanded

### Requirement: Autosave status
The editor header SHALL show the autosave state of the letter: "Saving …" while a change waits to be written, "Saved" once it is written, and "Saving failed" if writing failed.

#### Scenario: User edits a field
- **WHEN** the user types in a field
- **THEN** the status shows "Saving …" and changes to "Saved" after the autosave has written the file
