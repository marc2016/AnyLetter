mod migration;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            if let Ok(app_data_dir) = app.path().app_data_dir() {
                if let Some(parent) = app_data_dir.parent() {
                    let legacy_dir = parent.join(migration::LEGACY_IDENTIFIER);
                    match migration::migrate_legacy_data(&legacy_dir, &app_data_dir) {
                        Ok(migrated) if !migrated.is_empty() => {
                            eprintln!("Migrated letter data from {}: {:?}", legacy_dir.display(), migrated);
                        }
                        Ok(_) => {}
                        Err(err) => eprintln!("Could not migrate letter data: {err}"),
                    }
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
