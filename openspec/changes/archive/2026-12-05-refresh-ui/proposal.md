## Why

The app looked like the PrimeReact default template: tall, mostly empty cards in the overview, a long form with mixed floating labels, a wooden photo behind the letter preview and a PDF button that was easy to miss. Card snippets also ran paragraphs together ("Herren,hiermit"). A calmer, more structured interface makes the app easier to use and is a prerequisite for a possible Mac App Store release.

## What Changes

- New visual style: petrol accent, Inter, quieter title bar with app logo; design tokens for light and dark.
- Appearance setting Light / Dark / System (follows the OS and its changes).
- Overview: heading with letter and folder counts, compact coloured folder tiles, letter cards with a miniature page preview, recipient as "Name · Town", relative dates ("Heute, 14:20"), grid/list toggle (remembered), friendlier empty state.
- Fix: plain-text snippets keep a space between paragraphs.
- Editor: fields grouped into Addresses, Letterhead and Content with fixed labels; remarks, info block and footer collapsed until needed; autosave status; slimmer formatting toolbar and word count.
- Preview: neutral background, toolbar with page info, zoom (50–200 %, click to fit) and a labelled "Export PDF" button instead of the floating round button.
- Settings grouped in cards: General (language, appearance), Address search, AI assistant.

## Capabilities

### Modified Capabilities

- `file-explorer-view`: card layout, header, list view.
- `letter-editor-view`: grouped form, preview toolbar, autosave status, neutral preview.
- `app-settings`: appearance setting, grouped layout.

## Impact

- New `src/theme/` (theme loading, recolouring of the Lara teal themes, context), `src/utils/letterSummary.ts`, `src/components/explorer/ExplorerItems.tsx`
- Rewritten `FileExplorerView`, `ExplorerActionBar`, `LetterEditorForm`, `SettingsView`; `LetterPreview`, `LetterEditor`, `AppLayout`, `SettingsButton`, `DraftContext` (save state) adjusted
- Removed `FileGrid`, `FileGridItem`, `background_letter_wood.png`
- Locales `explorer`, `editor`, `preview`, `settings` (de/en)
