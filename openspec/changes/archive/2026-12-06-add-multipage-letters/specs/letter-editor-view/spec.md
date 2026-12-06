## ADDED Requirements

### Requirement: Multi-page letters
The letter body SHALL continue on further pages when it does not fit on the first page, both in the preview and in the exported PDF. Page breaks SHALL fall between lines, never inside a line. Continuation pages SHALL follow DIN 5008: no letterhead, address field, information block or subject; the body starts 25 mm below the top edge. Page number and footer SHALL appear on every page. The preview SHALL show all pages one below the other, and its toolbar SHALL show the page count when there is more than one page.

#### Scenario: Long letter in the preview
- **WHEN** the body of a letter is longer than the body area of the first page
- **THEN** the preview shows a second page that continues the body at the top, with "Seite 2 von 2" and the footer, and the toolbar shows "2 Seiten"

#### Scenario: Long letter as PDF
- **WHEN** the user exports a letter whose body does not fit on one page
- **THEN** the PDF has as many pages as needed, each with the page number and footer, and only the first page has the letterhead and address field

## MODIFIED Requirements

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
