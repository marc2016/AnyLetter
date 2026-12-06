## Why

The wooden desk behind the preview page was removed in the UI refresh, but it was liked. People should be able to pick the surface they enjoy.

## What Changes

- The letter preview shows the page on a selectable desk surface: oak (the former wood background, now the default), walnut, felt, linen, slate, marble, or neutral (the current grey).
- The settings page gets a "Desk" picker with swatches in the General section.
- The former 8 MB wood photo is shipped as a 0.5 MB JPEG; the other surfaces are generated textures (walnut derived from the oak photo).

## Capabilities

### Modified Capabilities

- `letter-editor-view`: preview background follows the chosen desk surface.
- `app-settings`: desk surface picker.

## Impact

- New `src/theme/deskBackground.ts`, `src/assets/desk/` (images and swatches)
- `LetterPreview`, `SettingsView`, `App.css`, `settings` locales
