## MODIFIED Requirements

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
