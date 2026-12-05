## Context

The recipient field is a multi-line textarea holding a DIN 5008 address block. Drafts are already loaded in `DraftContext`. Public services: Nominatim (OSMF) forbids client-side autocomplete; Photon (Komoot, OSM data) is built for search-as-you-type and allows reasonable use of its public instance without a key; OpenPLZ covers only streets and postcodes.

## Goals / Non-Goals

**Goals:** fast reuse of earlier recipients without any network; optional lookup of real addresses; no network traffic unless the user opts in.

**Non-Goals:** a separate address book with its own storage; finding people or company registry data; self-hosting Photon.

## Decisions

### 1. Separate search field instead of autocompleting the textarea

**Choice:** A PrimeReact `AutoComplete` in its own full-width row above recipient and sender; selecting fills the textarea, which stays freely editable.

**Rationale:** Autocomplete on a multi-line textarea is awkward; a dedicated field keeps the address block editable and the grid aligned.

### 2. Previous recipients from drafts

**Choice:** Match the query case-insensitively anywhere in the recipient block, de-duplicate by whitespace-normalized text, newest draft first, exclude the current draft, limit 6.

### 3. Photon for online addresses, opt-in

**Choice:** `GET https://photon.komoot.io/api/?q=…&limit=8&lang=de|en` from the webview, 400 ms debounce, minimum 3 characters, in-memory cache, previous request aborted. Results without postcode and city are dropped; foreign addresses get the country in capitals on the last line. Suggestions show "© OpenStreetMap" attribution.

**Rationale:** Only Photon among the free services permits search-as-you-type. Komoot describes the public instance as best-effort, hence opt-in, debounce and cache; the endpoint is a single constant so a self-hosted instance can replace it.

## Risks / Trade-offs

- Public Photon may throttle or be unavailable → failures are logged and only the offline suggestions are shown.
- OSM coverage of businesses is incomplete → offline suggestions and manual entry remain the main path.
