## Why

Typing the recipient address block by hand is repetitive, especially for letters to the same organizations, and error-prone for new addresses. A search in the editor that suggests earlier recipients and, optionally, real postal addresses makes this faster.

## What Changes

- Add a recipient search field above the recipient and sender fields in the letter editor. Selecting a suggestion fills the recipient field.
- Suggest distinct recipients from saved letters (offline, always on).
- Optionally add address suggestions from OpenStreetMap via the public Photon geocoder (photon.komoot.io), formatted as DIN 5008 address blocks. Off by default; enabled with a switch on the settings page that explains what is sent where.

## Capabilities

### Modified Capabilities

- `letter-editor-view`: recipient search with suggestions from previous letters and optional online address search.
- `app-settings`: switch for the online address search.

## Impact

- New `src/recipients/` (previous-recipient matching, Photon client, settings flag) and `RecipientSearch` component
- `LetterEditorForm`, `LetterEditor` (pass draft id), `SettingsView`, `App.css`, `editor`/`settings` locales
- Network access to `photon.komoot.io` only while searching with the switch on
