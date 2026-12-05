# AnyLetter

Desktop-App zum Schreiben, Verwalten und Exportieren von Briefen — lokal auf dem Rechner, ohne Cloud-Speicher. Ein optionaler KI-Assistent (Claude) hilft beim Formulieren.

AnyLetter richtet sich an formelle Geschäftsbriefe nach **DIN 5008 (Form B)** mit Live-Vorschau auf DIN-A4, Ordnerstruktur für Entwürfe und PDF-Export.

## Funktionen

### Brief-Editor

- Geteilte Ansicht: Formular links, **DIN-A4-Vorschau** rechts (210 × 297 mm, feste Maße mit Scrollen bei kleinem Fenster)
- Felder: Absender, Empfänger, Notizblock, Infoblock, Datum, Betreff, Inhalt (Rich Text), Fußzeile
- **Live-Aktualisierung** der Vorschau beim Tippen
- Hervorhebung des zugehörigen Vorschau-Bereichs beim Fokus auf ein Feld
- **Empfänger-Suche:** schlägt Empfänger aus bisherigen Briefen vor (offline); optional zusätzlich Adressen aus OpenStreetMap über den öffentlichen Dienst [Photon](https://photon.komoot.io) (Einstellungen → Online-Adresssuche, standardmäßig aus)
- Layout nach DIN 5008: Absenderzeile, Adressfenster, Falzmarken (87 mm / 192 mm), Lochmarke (148,5 mm), Seitennummerierung

### Datei-Explorer

- **Kachelansicht** mit einheitlicher Kartengröße für Ordner und Briefe
- Vorschau-Snippet aus dem Brieftext (Plain Text, ca. 100 Zeichen)
- **Breadcrumb-Navigation** in der Menüleiste
- Ordner anlegen, umbenennen, verschieben, löschen (mit Bestätigung)
- Sortierung nach Name oder Änderungsdatum (Ordner immer vor Briefen)
- Kontextmenü per Rechtsklick

### KI-Assistent (optional)

- Button **„KI-Assistent“** im Brief-Editor, angebunden an Claude (Anthropic)
- **Entwerfen:** aus Stichpunkten entstehen Betreff und Brieftext (Deutsch oder Englisch)
- **Umformulieren:** förmlicher, kürzer oder freundlicher
- **Korrektur lesen:** korrigierter Text plus Liste der Korrekturen
- **Übersetzen:** Betreff und Inhalt ins Deutsche oder Englische
- Ergebnis erscheint erst als Vorschau und wird nur auf „Übernehmen“ in den Brief geschrieben
- Benötigt einen eigenen **Anthropic-API-Schlüssel** (Einstellungen → KI-Assistent); er wird nur lokal gespeichert
- Briefinhalte werden **nur beim Generieren** an die Anthropic-API gesendet; ohne Schlüssel (und ohne Online-Adresssuche) bleibt die App komplett offline

### Lokale Speicherung

- Alle Briefe und Ordner bleiben **auf dem Gerät** — keine Cloud-Synchronisierung
- Jeder Entwurf und jeder Ordner als **eigene JSON-Datei** im App-Datenverzeichnis
- Hierarchie über `parentId` (Ordner und Unterordner)
- **Autosave** nach ca. 2,5 Sekunden Pause beim Bearbeiten
- Speichern ausstehender Änderungen beim Schließen des Fensters
- Toleranter Umgang mit defekten Dateien (andere Entwürfe laden weiter)
- Migration älterer Entwürfe mit `body`-Feld auf `content`

### PDF-Export

- Export über **@react-pdf/renderer** mit denselben DIN-Koordinaten wie die Vorschau
- Nativer **Speichern-Dialog** zur Zielauswahl
- Vorgeschlagener Dateiname aus Betreff und Datum (Fallback: `Brief`)
- Leere Felder erscheinen im PDF leer (keine Platzhalter aus der Vorschau)
- Lokalisierte Datumszeile und Seitennummerierung (`Seite x von y` / `Page x of y`)

### Oberfläche & Sprache

- Desktop-Shell mit Titelleiste (Marke, Breadcrumb, Einstellungen)
- **Hell, Dunkel oder System** (folgt der Einstellung des Betriebssystems)
- Übersicht als **Kacheln mit Mini-Vorschau** oder als **Liste**
- Editor mit gruppierten Feldern, Speicherstatus und Vorschau mit Zoom
- **Deutsch** und **Englisch** (UI, Kalender, Datumsformat, PDF-Texte)
- Sprache beim ersten Start aus der System-Locale, danach gespeicherte Präferenz

## Technologie

| Bereich | Stack |
|--------|--------|
| Desktop | [Tauri 2](https://v2.tauri.app/) |
| UI | React 19, TypeScript, [PrimeReact](https://primereact.org/), PrimeFlex |
| Routing | React Router |
| Editor | Quill (Rich Text) |
| PDF | @react-pdf/renderer |
| KI | Claude über [@anthropic-ai/sdk](https://github.com/anthropics/anthropic-sdk-typescript) |
| i18n | i18next, react-i18next |
| Tests | Vitest, Testing Library |
| Build (Frontend) | Vite |

## Voraussetzungen

- [Node.js](https://nodejs.org/) (LTS empfohlen) und npm
- [Rust](https://www.rust-lang.org/tools/install) (für Tauri)
- Plattform-Abhängigkeiten für Tauri: siehe [Tauri — Prerequisites](https://v2.tauri.app/start/prerequisites/)

## Entwicklung

```bash
# Abhängigkeiten installieren
npm install

# Desktop-App im Entwicklungsmodus (Frontend + Tauri)
npm run dev:desktop

# Nur Frontend (Browser, Port 1420)
npm run dev
```

## Build & Tests

```bash
# Produktions-Build der Desktop-App
npm run build:desktop

# Frontend-Build ohne Paketierung
npm run build

# Tests
npm test
```

Installierbare Artefakte liegen nach `npm run build:desktop` unter `src-tauri/target/release/bundle/`.

### App-Icon

Das Logo (Umschlag mit Petrol-Siegel) liegt als Vektorgrafik vor:

- `src-tauri/icons/app-icon.svg`: macOS-Raster (824 px Fläche auf 1024 px), Quelle für `icon.icns` und die PNGs
- `src-tauri/icons/app-icon-windows.svg`: randlose Fassung, Quelle für `icon.ico` und die `Square*`-Kacheln
- `public/logo.svg`: Favicon; `src/components/layout/AppLogo.tsx`: Logo in der Titelleiste

Nach einer Änderung beide SVGs als 1024-px-PNG exportieren und mit `npx tauri icon <png> -o src-tauri/icons` die Größen neu erzeugen (für Windows `icon.ico`, `Square*.png` und `StoreLogo.png` aus der randlosen Fassung übernehmen).

## Release über GitHub Actions

Der Workflow `.github/workflows/release.yml` baut Installer für **Windows** (`.msi`, `-setup.exe`) und **macOS** (Apple Silicon und Intel, `.dmg`) mit [tauri-action](https://github.com/tauri-apps/tauri-action).

1. Version in `src-tauri/tauri.conf.json` (und `package.json`, `src-tauri/Cargo.toml`) erhöhen und auf `main` pushen
2. Passenden Tag pushen, z. B. `git tag v0.2.0 && git push origin v0.2.0`
3. Der Workflow erstellt einen **Release-Entwurf** mit allen Installern; auf GitHub prüfen und veröffentlichen

Ein manueller Start im Actions-Tab („Run workflow“) baut nur und stellt die Installer als Workflow-Artefakte bereit, ohne Release. Die Windows-Installer sind nicht signiert.

### macOS signieren und notarisieren (optional)

Ohne die folgenden Repository-Secrets (*Settings → Secrets and variables → Actions*) bleiben die macOS-Builds unsigniert. Voraussetzung ist eine Mitgliedschaft im [Apple Developer Program](https://developer.apple.com/programs/).

| Secret | Inhalt |
|--------|--------|
| `APPLE_CERTIFICATE` | „Developer ID Application“-Zertifikat als `.p12`, Base64-kodiert (`base64 -i cert.p12 \| pbcopy`) |
| `APPLE_CERTIFICATE_PASSWORD` | Passwort des `.p12`-Exports |
| `APPLE_SIGNING_IDENTITY` | z. B. `Developer ID Application: Vorname Nachname (TEAMID)` |
| `APPLE_ID` | Apple-ID (für die Notarisierung) |
| `APPLE_PASSWORD` | app-spezifisches Passwort von appleid.apple.com |
| `APPLE_TEAM_ID` | Team-ID aus dem Developer-Portal |

Mit den ersten drei Secrets wird signiert, mit allen sechs zusätzlich notarisiert (keine Warnung beim Öffnen).

### Mac App Store

Der Workflow `.github/workflows/appstore.yml` (manuell starten) baut ein signiertes Universal-Paket (Apple Silicon + Intel) mit App Sandbox und lädt es als Workflow-Artefakt `anyletter-mac-app-store` hoch. Konfiguration: `src-tauri/tauri.appstore.conf.json` und `src-tauri/Entitlements.appstore.plist` (Sandbox, ausgehende Netzwerkverbindungen, vom Nutzer gewählte Dateien).

Einmalig vorbereiten:

1. Im Developer-Portal eine **App-ID** `dev.lammers.anyletter` registrieren
2. Zertifikate **„Apple Distribution“** und **„Mac Installer Distribution“** erstellen und jeweils als `.p12` exportieren
3. Ein Provisioning Profile vom Typ **„Mac App Store Connect“** für die App-ID und das Distribution-Zertifikat erstellen
4. In **App Store Connect** die App anlegen (Name, Beschreibung, Screenshots, Datenschutzerklärung, App-Datenschutzangaben: Briefinhalte gehen bei Nutzung des KI-Assistenten an Anthropic, Suchbegriffe bei aktivierter Online-Adresssuche an Photon)
5. Repository-Secrets anlegen:

| Secret | Inhalt |
|--------|--------|
| `APPLE_TEAM_ID` | Team-ID |
| `APPLE_DISTRIBUTION_CERTIFICATE` / `…_PASSWORD` | „Apple Distribution“-`.p12` (Base64) und Passwort |
| `APPLE_INSTALLER_CERTIFICATE` / `…_PASSWORD` | „Mac Installer Distribution“-`.p12` (Base64) und Passwort |
| `APPLE_PROVISIONING_PROFILE` | `.provisionprofile`, Base64-kodiert |

Pro Upload: Workflow starten (die Build-Nummer muss bei erneutem Upload derselben Version steigen; leer = Laufnummer), `.pkg` herunterladen und mit Apples **Transporter**-App zu App Store Connect hochladen.

## Datenspeicherung

Die Bundle-ID ist `dev.lammers.anyletter` (bis 0.1.0: `com.marclammers.tauri-app`). Beim ersten Start nach der Umstellung kopiert die App vorhandene Entwürfe und Ordner aus dem alten Datenverzeichnis; das alte Verzeichnis bleibt unverändert. In der Sandbox-Version aus dem App Store ist das alte Verzeichnis nicht erreichbar.

Der Anthropic-API-Schlüssel, die Sprachwahl und der Schalter für die Online-Adresssuche liegen im lokalen Speicher der App-Webview.

Entwürfe und Ordner werden im **App-Datenverzeichnis** des Betriebssystems abgelegt (Tauri `AppData`, Unterordner `drafts`). Jede Entwurfs- oder Ordner-Datei ist ein JSON-Dokument mit Metadaten (`id`, `parentId`, `createdAt`, `updatedAt`) und den Brief-Feldern.

## Projektstruktur (Auszug)

```
src/                 React-App (Views, Komponenten, Hooks)
src/pdf/             DIN-Layout und PDF-Generierung
src/ai/              KI-Assistent (Prompts, Claude-Anbindung, API-Schlüssel)
src/recipients/      Empfänger-Vorschläge (bisherige Briefe, Photon-Adresssuche)
src/locales/         Übersetzungen (de/en)
src/storage/         Lokale Persistenz (Tauri FS)
src-tauri/           Tauri/Rust-Backend
openspec/            Spezifikationen und Change-Historie (OpenSpec)
```

Ausführliche Anforderungen und Szenarien stehen in `openspec/specs/` (z. B. `letter-editor-view`, `file-explorer-view`, `local-letter-storage`, `app-localization`, `desktop-shell`).

## Lizenz

[MIT](LICENSE) — Copyright (c) 2026 marc2016
