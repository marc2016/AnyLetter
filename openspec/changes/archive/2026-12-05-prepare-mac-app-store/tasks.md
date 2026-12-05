## 1. Identifier and migration

- [x] 1.1 Change bundle identifier to `dev.lammers.anyletter`
- [x] 1.2 Copy legacy `drafts/` and `folders/` on startup (Rust, with unit tests)
- [x] 1.3 Remove unused `greet` command

## 2. Signing and App Store

- [x] 2.1 Optional signing/notarization in `release.yml` via secrets
- [x] 2.2 `Entitlements.appstore.plist`, `tauri.appstore.conf.json`, `Info.plist`, bundle category and metadata
- [x] 2.3 `appstore.yml`: import certificates, embed profile, universal build, `productbuild`, artifact upload

## 3. Docs

- [x] 3.1 README: signing secrets, App Store setup, identifier change and migration
