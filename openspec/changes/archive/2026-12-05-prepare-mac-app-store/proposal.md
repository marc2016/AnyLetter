## Why

The app should be distributable as signed, notarized macOS downloads and possibly through the Mac App Store. The bundle identifier `com.marclammers.tauri-app` is a leftover from the Tauri template and cannot be changed after a first App Store release.

## What Changes

- Change the bundle identifier to `dev.lammers.anyletter`; copy existing drafts and folders from the old app data directory on first start.
- Add optional macOS signing and notarization to the release workflow, driven by repository secrets (unsigned without them).
- Add a Mac App Store build: sandbox entitlements, config overlay embedding the provisioning profile, `Info.plist` export-compliance flag, bundle category, and a manual workflow producing a signed universal `.pkg`.
- Remove the unused `greet` command from the Tauri template.

## Capabilities

### Modified Capabilities

- `local-letter-storage`: migration of letter data after the identifier change.

## Impact

- `src-tauri/tauri.conf.json`, new `tauri.appstore.conf.json`, `Entitlements.appstore.plist`, `Info.plist`
- `src-tauri/src/lib.rs`, new `src-tauri/src/migration.rs`
- `.github/workflows/release.yml`, new `.github/workflows/appstore.yml`, `.gitignore`, README
- Data stored by the webview (language, API key, address search switch) is tied to the identifier and has to be set again once.
