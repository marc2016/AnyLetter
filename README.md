<p align="center">
  <img src="public/logo.svg" width="96" height="96" alt="AnyLetter-Logo">
</p>

<h1 align="center">AnyLetter</h1>

<p align="center">
  Briefe nach DIN 5008 schreiben, ordnen und als PDF exportieren – lokal auf deinem Rechner, mit optionalem KI-Assistenten.
</p>

<p align="center">
  <a href="https://github.com/marc2016/AnyLetter/actions/workflows/release.yml"><img src="https://github.com/marc2016/AnyLetter/actions/workflows/release.yml/badge.svg" alt="Build"></a>
  <img src="https://img.shields.io/badge/Plattform-macOS%20%7C%20Windows-0e7580" alt="Plattform: macOS und Windows">
  <img src="https://img.shields.io/badge/Tauri-2-24c8db" alt="Tauri 2">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lizenz-MIT-blue" alt="Lizenz: MIT"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/overview-dark.png">
  <img src="docs/screenshots/overview.png" alt="Briefübersicht mit Ordnern und Briefkarten">
</picture>

AnyLetter ist eine Desktop-App für formelle Briefe nach **DIN 5008 (Form B)**. Du füllst Absender, Empfänger und Text aus, die App setzt alles an die richtige Stelle auf dem A4-Blatt und zeigt das Ergebnis live. Briefe liegen als Dateien auf deinem Rechner, ohne Konto und ohne Cloud.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/editor.png" alt="Editor mit DIN-A4-Vorschau"><br><sub><b>Editor:</b> Felder links, Live-Vorschau nach DIN 5008 rechts. Das aktive Feld ist in der Vorschau markiert.</sub></td>
    <td width="50%"><img src="docs/screenshots/assistant.png" alt="KI-Assistent mit umformuliertem Brieftext"><br><sub><b>KI-Assistent:</b> entwerfen, umformulieren, Korrektur lesen, übersetzen. Übernommen wird erst nach Bestätigung.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/recipient-search.png" alt="Empfängersuche mit Vorschlägen"><br><sub><b>Empfängersuche:</b> Adressen aus früheren Briefen, optional aus OpenStreetMap.</sub></td>
    <td width="50%"><img src="docs/screenshots/overview-list.png" alt="Listenansicht der Briefe"><br><sub><b>Listenansicht:</b> Betreff, Empfänger und Datum auf einen Blick.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/editor-dark.png" alt="Editor im Dunkelmodus"><br><sub><b>Dunkelmodus:</b> hell, dunkel oder wie das System.</sub></td>
    <td width="50%"><img src="docs/screenshots/settings-dark.png" alt="Einstellungen"><br><sub><b>Einstellungen:</b> Sprache, Erscheinungsbild, Adresssuche und API-Schlüssel.</sub></td>
  </tr>
</table>

## Download

Installationspakete für **macOS** (Apple Silicon und Intel, `.dmg`) und **Windows** (`.msi`, `.exe`) baut GitHub Actions bei jedem Versions-Tag (`v*`) und legt sie als Release unter [Releases](https://github.com/marc2016/AnyLetter/releases) ab (siehe [Release über GitHub Actions](#release-über-github-actions)). Solange kein Apple-Zertifikat hinterlegt ist, sind die macOS-Builds nur ad hoc signiert. Beim ersten Start meldet macOS dann, dass der Entwickler nicht überprüft werden kann: App einmal öffnen, dann unter Systemeinstellungen → Datenschutz & Sicherheit → „Dennoch öffnen“ bestätigen.

Meldet macOS bei einem älteren Build „AnyLetter ist beschädigt und kann nicht geöffnet werden“, entfernt dieser Befehl die Download-Markierung:

```bash
xattr -cr /Applications/AnyLetter.app
```

## Funktionen

### Brief-Editor

- Geteilte Ansicht: Formular links, **DIN-A4-Vorschau** rechts, eingepasst oder mit Zoom (50–200 %)
- **Mehrseitige Briefe:** langer Text läuft auf Folgeseiten weiter (nach DIN 5008 ohne Briefkopf, Seitenzahl und Fußzeile auf jeder Seite), in Vorschau und PDF
- Felder in drei Abschnitten: **Adressen** (Empfänger, Absender), **Briefkopf** (Datum; Vermerkzone, Infoblock und Fußzeile bei Bedarf), **Inhalt** (Betreff, Rich Text mit Wortzahl)
- **Speicherstatus** im Kopf: „Wird gespeichert …“, „Gespeichert“ oder „Speichern fehlgeschlagen“
- **Live-Aktualisierung** der Vorschau beim Tippen
- Hervorhebung des zugehörigen Vorschau-Bereichs beim Fokus auf ein Feld
- **Empfänger-Suche:** schlägt Empfänger aus bisherigen Briefen vor (offline); optional zusätzlich Adressen aus OpenStreetMap über den öffentlichen Dienst [Photon](https://photon.komoot.io) (Einstellungen → Online-Adresssuche, standardmäßig aus)
- Layout nach DIN 5008: Absenderzeile, Adressfenster, Falzmarken (87 mm / 192 mm), Lochmarke (148,5 mm), Seitennummerierung

### Datei-Explorer

- **Kachelansicht** mit farbigen Ordnern und Briefkarten mit Mini-Vorschau der Seite, oder **Listenansicht** (wird gemerkt)
- Empfänger kurz als „Name · Ort“, Datum als „Heute, 14:20“ / „Gestern“ / Datum
- **Breadcrumb-Navigation** in der Titelleiste
- Ordner anlegen, umbenennen, verschieben, löschen (mit Bestätigung)
- Sortierung nach Name oder Änderungsdatum (Ordner immer vor Briefen)
- Kontextmenü per Rechtsklick

### KI-Assistent (optional)

- Button **„KI-Assistent“** im Brief-Editor; wahlweise mit **Claude (Anthropic)**, **ChatGPT (OpenAI)** oder **Gemini (Google)**
- **Entwerfen:** aus Stichpunkten entstehen Betreff und Brieftext (Deutsch oder Englisch)
- **Umformulieren:** förmlicher, kürzer oder freundlicher
- **Korrektur lesen:** korrigierter Text plus Liste der Korrekturen
- **Übersetzen:** Betreff und Inhalt ins Deutsche oder Englische
- Ergebnis erscheint erst als Vorschau und wird nur auf „Übernehmen“ in den Brief geschrieben
- Benötigt einen eigenen **API-Schlüssel** des gewählten Anbieters (Einstellungen → KI-Assistent); je Anbieter wird ein Schlüssel nur lokal gespeichert
- **Modell wählbar:** Vorgabe je Anbieter, „Modelle laden“ zeigt die für den Schlüssel verfügbaren Modelle, eigene Modell-IDs sind möglich
- Briefinhalte werden **nur beim Generieren** an den gewählten Anbieter gesendet; ohne Schlüssel (und ohne Online-Adresssuche) bleibt die App komplett offline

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
- **Schreibtisch** hinter der Vorschau wählbar: Eiche, Nussbaum, Filz, Leinen, Schiefer, Marmor oder neutral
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
- `src-tauri/icons/AppIcon.icon`: Icon-Composer-Paket für macOS 26 (Hintergrundfarbe in `icon.json`, Motiv als `Assets/artwork.png` auf voller 1024-px-Fläche). Der Build erzeugt daraus `Assets.car` (benötigt Xcode 26); ohne dieses Paket zeigt macOS 26 das Icon verkleinert in einem grauen Rahmen. Ältere macOS-Versionen nutzen weiter `icon.icns`
- `public/logo.svg`: Favicon; `src/components/layout/AppLogo.tsx`: Logo in der Titelleiste

Nach einer Änderung beide SVGs als 1024-px-PNG exportieren und mit `npx tauri icon <png> -o src-tauri/icons` die Größen neu erzeugen (für Windows `icon.ico`, `Square*.png` und `StoreLogo.png` aus der randlosen Fassung übernehmen).

## Release über GitHub Actions

Der Workflow `.github/workflows/release.yml` baut Installer für **Windows** (`.msi`, `-setup.exe`) und **macOS** (Apple Silicon und Intel, `.dmg`) mit [tauri-action](https://github.com/tauri-apps/tauri-action).

Ein Release entsteht vollautomatisch, auf einem von drei Wegen:

- **Version erhöhen:** `version` in `package.json` (und `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`) auf z. B. `0.2.0` setzen und auf `main` pushen. Gibt es den Tag `v0.2.0` noch nicht, legt der Workflow ihn an und startet das Release. So kann auch Claude Code in der Cloud releasen, das selbst keine Tags pushen darf.
- **Tag pushen:** `git tag v0.2.0 && git push origin v0.2.0` (der Tag muss auf einem Commit von `main` liegen); die Version wird dann aus dem Tag übernommen.
- **Actions-Tab:** „Build desktop apps“ → „Run workflow“ mit einer Version wie `0.2.0`.

Danach laufen Tests und die Builds für Windows und macOS. Sind alle erfolgreich, wird das Release mit automatisch erzeugter Änderungsliste seit dem vorigen Tag veröffentlicht. Schlägt ein Build fehl, bleibt es ein Entwurf und kann auf GitHub gelöscht werden. Versionen müssen die Form `MAJOR.MINOR.PATCH` haben.

Ein manueller Start ohne Version baut nur und stellt die Installer als Workflow-Artefakte bereit, ohne Release. Die Windows-Installer sind nicht signiert.

### macOS signieren und notarisieren (optional)

Ohne die folgenden Repository-Secrets (*Settings → Secrets and variables → Actions*) sind die macOS-Builds nur ad hoc signiert (siehe [Download](#download)). Voraussetzung ist eine Mitgliedschaft im [Apple Developer Program](https://developer.apple.com/programs/).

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

Die API-Schlüssel und das gewählte KI-Modell, die Sprachwahl, das Erscheinungsbild und der Schreibtisch, die Ansicht der Übersicht und der Schalter für die Online-Adresssuche liegen im lokalen Speicher der App-Webview.

Entwürfe und Ordner werden im **App-Datenverzeichnis** des Betriebssystems abgelegt (Tauri `AppData`, Unterordner `drafts`). Jede Entwurfs- oder Ordner-Datei ist ein JSON-Dokument mit Metadaten (`id`, `parentId`, `createdAt`, `updatedAt`) und den Brief-Feldern.

## Projektstruktur (Auszug)

```
src/                 React-App (Views, Komponenten, Hooks)
src/theme/           Hell/Dunkel, Farbanpassung der PrimeReact-Themes
src/pdf/             DIN-Layout und PDF-Generierung
src/ai/              KI-Assistent (Prompts, Claude-Anbindung, API-Schlüssel)
src/recipients/      Empfänger-Vorschläge (bisherige Briefe, Photon-Adresssuche)
src/locales/         Übersetzungen (de/en)
src/storage/         Lokale Persistenz (Tauri FS)
src-tauri/           Tauri/Rust-Backend
openspec/            Spezifikationen und Change-Historie (OpenSpec)
docs/screenshots/    Screenshots für dieses README
```

Ausführliche Anforderungen und Szenarien stehen in `openspec/specs/` (z. B. `letter-editor-view`, `file-explorer-view`, `local-letter-storage`, `app-localization`, `desktop-shell`).

## Lizenz

[MIT](LICENSE) — Copyright (c) 2026 marc2016
