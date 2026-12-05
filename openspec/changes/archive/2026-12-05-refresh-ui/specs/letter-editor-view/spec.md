## REMOVED Requirements

### Requirement: Form Fields with Float Labels
**Reason**: Replaced by grouped sections with fixed labels, which read more calmly and avoid overlapping labels.
**Migration**: None; the same fields remain available.

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: DIN A4 Preview Pane
The system SHALL display a preview pane on the right side that maintains the aspect ratio of a standard DIN A4 paper (1:1.414) and arranges elements according to the DIN 5008 (Form B) standard. The page SHALL be shown with a soft shadow on a neutral background (light grey, or dark grey in dark mode). By default the page SHALL be scaled to fit the pane; a zoom control SHALL allow fixed steps from 50 % to 200 %, and activating the percentage SHALL return to fit. When zoomed in, the pane SHALL scroll. The page SHALL retain fixed internal layout dimensions of 210mm × 297mm for DIN positioning. PDF export SHALL NOT include the background or zoom scaling.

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

### Requirement: PDF export control in preview pane
The system SHALL display a labelled "Export PDF" button in a toolbar above the preview, next to the zoom control and a short page description ("A4 · DIN 5008"). The toolbar SHALL stay visible when the preview scrolls.

#### Scenario: Export control visible in editor
- **WHEN** the user views the letter editor
- **THEN** the "Export PDF" button is shown in the preview toolbar

#### Scenario: Export control localized
- **WHEN** the application UI language is German or English
- **THEN** the export button label is shown in the active language
