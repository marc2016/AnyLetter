## Context

PrimeReact's Lara themes compile their palette into each rule, so overriding `--primary-color` alone does not recolour buttons, focus rings or switches. The app also needs a dark variant without maintaining a custom theme build.

## Decisions

- **Theme loading:** both Lara teal themes are imported as strings (`?inline`), so Vite still resolves their font URLs. `applyThemeMode` swaps the teal colours (and, for dark, the blue-tinted greys) for the AnyLetter palette and writes the result into one `<style>` element at the start of `<head>`, so app styles with equal specificity win. Each theme becomes its own lazily loaded chunk.
- **First paint:** `main.tsx` applies the stored theme before rendering React, so the window does not flash in the wrong colours.
- **App tokens:** `App.css` defines `--app-*` variables for both modes on `:root[data-theme]`; components use them instead of PrimeFlex colour classes.
- **Preference:** stored in localStorage `app.theme` (`light` | `dark` | `system`, default `system`); `system` listens to `prefers-color-scheme` changes.
- **Save status:** `DraftContext` exposes `saveStates` per draft (`pending` until the debounced write succeeds, `error` if it fails), shown next to the editor title.
- **Zoom:** `null` means fit to panel (previous behaviour); fixed steps 50–200 % make the canvas scroll. The page wrapper is centred with `margin: auto` so a zoomed page is not clipped.

## Risks

- Recolouring depends on the exact colour literals in Lara 10.9; a PrimeReact upgrade must recheck `RECOLOR` in `src/theme/theme.ts` (covered by a unit test for the mapping, not for the theme file contents).
