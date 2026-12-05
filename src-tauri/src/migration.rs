//! One-time migration of letter data after the bundle identifier changed from
//! `com.marclammers.tauri-app` to `dev.lammers.anyletter`.
//!
//! The app data directory is derived from the identifier, so drafts and folders
//! written by earlier versions live in a sibling directory. On first start of the
//! new version they are copied over. The old directory is left untouched.
//! In the macOS App Store sandbox the old directory is not reachable; the
//! migration is then simply a no-op.

use std::fs;
use std::io;
use std::path::Path;

pub const LEGACY_IDENTIFIER: &str = "com.marclammers.tauri-app";
const DATA_SUBDIRS: [&str; 2] = ["drafts", "folders"];

fn copy_dir_recursive(from: &Path, to: &Path) -> io::Result<()> {
    fs::create_dir_all(to)?;
    for entry in fs::read_dir(from)? {
        let entry = entry?;
        let target = to.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_dir_recursive(&entry.path(), &target)?;
        } else {
            fs::copy(entry.path(), &target)?;
        }
    }
    Ok(())
}

/// Copy `drafts` and `folders` from `legacy_dir` into `app_data_dir` unless the
/// new location already has them. Returns the names of the copied directories.
pub fn migrate_legacy_data(legacy_dir: &Path, app_data_dir: &Path) -> io::Result<Vec<&'static str>> {
    let mut migrated = Vec::new();
    if !legacy_dir.is_dir() || legacy_dir == app_data_dir {
        return Ok(migrated);
    }
    for name in DATA_SUBDIRS {
        let from = legacy_dir.join(name);
        let to = app_data_dir.join(name);
        if from.is_dir() && !to.exists() {
            copy_dir_recursive(&from, &to)?;
            migrated.push(name);
        }
    }
    Ok(migrated)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_dir(label: &str) -> std::path::PathBuf {
        let nanos = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
        let dir = std::env::temp_dir().join(format!("anyletter-migration-{label}-{nanos}"));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn copies_drafts_and_folders_once() {
        let root = temp_dir("copy");
        let legacy = root.join(LEGACY_IDENTIFIER);
        let current = root.join("dev.lammers.anyletter");
        fs::create_dir_all(legacy.join("drafts")).unwrap();
        fs::create_dir_all(legacy.join("folders/nested")).unwrap();
        fs::write(legacy.join("drafts/a.json"), "{\"id\":\"a\"}").unwrap();
        fs::write(legacy.join("folders/nested/f.json"), "{}").unwrap();

        let migrated = migrate_legacy_data(&legacy, &current).unwrap();
        assert_eq!(migrated, vec!["drafts", "folders"]);
        assert_eq!(fs::read_to_string(current.join("drafts/a.json")).unwrap(), "{\"id\":\"a\"}");
        assert!(current.join("folders/nested/f.json").is_file());
        assert!(legacy.join("drafts/a.json").is_file(), "legacy data must stay in place");

        // Second start: nothing is copied again, newer data is not overwritten.
        fs::write(current.join("drafts/a.json"), "changed").unwrap();
        assert!(migrate_legacy_data(&legacy, &current).unwrap().is_empty());
        assert_eq!(fs::read_to_string(current.join("drafts/a.json")).unwrap(), "changed");

        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn does_nothing_without_legacy_data() {
        let root = temp_dir("none");
        let migrated = migrate_legacy_data(&root.join("missing"), &root.join("new")).unwrap();
        assert!(migrated.is_empty());
        assert!(!root.join("new").exists());
        fs::remove_dir_all(root).unwrap();
    }
}
