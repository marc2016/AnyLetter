## Why

A letter currently has a single page: the body sits in a fixed box on page 1. Longer text is cut off in the preview and is not continued in the PDF, and the page number always reads "Page 1 of 1".

## What Changes

- The body flows onto continuation pages, identically in the preview and the PDF export.
- Continuation pages follow DIN 5008: no address field or letterhead, the text starts near the top, page number "Seite x von y" / "Page x of y", footer on every page.
- The preview shows all pages one below the other; the preview toolbar shows the page count.

## Capabilities

### Modified Capabilities

- `letter-editor-view`: multi-page preview and PDF export, page numbering on every page.

## Impact

- New `src/pdf/pagination.ts` (line-based page breaks); `src/pdf/dinLayout.ts` (continuation-page layout), `src/pdf/LetterPdfDocument.tsx` (body flows across pages, footer on every page), `LetterPreview.tsx` (measures lines in a hidden copy and renders one page per slice), `App.css`, `preview` locales
- The preview and the PDF use different text engines; page breaks can differ in rare cases
