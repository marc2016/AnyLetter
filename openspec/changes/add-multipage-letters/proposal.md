## Why

A letter currently has a single page: the body sits in a fixed box on page 1. Longer text is cut off in the preview and is not continued in the PDF, and the page number always reads "Page 1 of 1".

## What Changes

- The body flows onto continuation pages, identically in the preview and the PDF export.
- Continuation pages follow DIN 5008: no address field or letterhead, the text starts near the top, page number "Seite x von y" / "Page x of y", footer on every page.
- The preview shows all pages one below the other; the preview toolbar shows the page count.

## Capabilities

### Modified Capabilities

- `letter-editor-view`: multi-page preview.
- `letter-editor` / PDF export: page flow and continuation pages.

## Impact

- `src/pdf/dinLayout.ts`, `src/pdf/LetterPdfDocument.tsx`, `LetterPreview.tsx`, `App.css`, `preview` locales
