# CLAUDE.md

## Git-Workflow

- Fertige Änderungen nach erfolgreichen Tests (`npm test`) und erfolgreichem Build (`npm run build`) direkt auf `main` pushen, ohne Rückfrage und ohne Pull Request.
- Vorher den aktuellen Stand von `origin/main` holen und darauf aufbauen. Niemals force-pushen.
- Bei Merge-Konflikten oder fehlschlagenden Tests nicht pushen, sondern nachfragen.

## Projekt

- Tauri-2-Desktop-App (React 19, TypeScript, PrimeReact, Vite) für Briefe nach DIN 5008. Details im README.
- Neue Features werden mit OpenSpec dokumentiert (`openspec/changes/archive/`, `openspec/specs/`).
- UI-Texte immer auf Deutsch und Englisch pflegen (`src/locales/de`, `src/locales/en`).
