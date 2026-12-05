## Context

Tauri derives the app data directory (and the webview data location) from the bundle identifier. Letters are JSON files in `drafts/` and `folders/` below that directory. The Mac App Store requires the App Sandbox, an Apple Distribution signature, an embedded provisioning profile and a `.pkg` signed with a Mac Installer Distribution certificate.

## Decisions

### 1. Copy, don't move, legacy data in Rust on startup

**Choice:** In the Tauri `setup` hook, copy `drafts/` and `folders/` from the sibling directory named after the old identifier when they do not yet exist in the new location.

**Rationale:** Runs before the frontend loads drafts; copying keeps the old data as a fallback; skipping existing directories makes it idempotent and never overwrites newer data. In the sandbox the old directory is unreachable and the step is a no-op.

### 2. App Store build as a config overlay

**Choice:** `tauri build --config src-tauri/tauri.appstore.conf.json` adds the sandbox entitlements and the provisioning profile only for the store build.

**Rationale:** Developer ID downloads keep working without sandbox restrictions; one source of truth for everything else. The Team ID is substituted into the entitlements in CI so no account data is committed.

### 3. Secrets-driven, optional signing

**Choice:** The release workflow exports Apple signing variables to the Tauri build only when `APPLE_CERTIFICATE` is set, and notarization variables only when all three are set.

**Rationale:** The workflow keeps working unsigned until an Apple Developer account exists.

### 4. Manual upload via Transporter

**Choice:** The App Store workflow produces the `.pkg` as an artifact; uploading stays manual for now.

**Rationale:** Avoids depending on deprecated `altool` upload paths and keeps the decision to publish with the user.

## Risks / Trade-offs

- Webview data (language, API key, address search switch) is not migrated → users set it again once.
- Windows treats the new identifier as a different product → an existing 0.1.0 installation is not upgraded in place.
- The App Store workflow cannot be tested until the Apple certificates and profile exist.
