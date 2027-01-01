#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri_plugin_sql::{Builder, Migration, MigrationKind};

use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};

#[tauri::command]
async fn view(app: tauri::AppHandle, url: String, clean: bool) -> Result<(), String> {
    static NEXT: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(0);
    let url: tauri::Url = url.parse().map_err(|_| "URL tidak valid".to_string())?;
    if url.scheme() != "https" {
        return Err("Hanya https".into());
    }
    for (label, window) in app.webview_windows() {
        if label.starts_with("viewer") {
            window.destroy().map_err(|e| e.to_string())?;
        }
    }
    let label = format!("viewer{}", NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed));
    let script = format!("const CLEAN={clean};{}", include_str!("clean.js"));
    WebviewWindowBuilder::new(&app, label, WebviewUrl::External(url))
        .title("LinJoki Viewer")
        .inner_size(1100.0, 700.0)
        .center()
        .initialization_script(script)
        .build()
        .map_err(|e| e.to_string())?;
    Ok(())
}

fn main() {
    let schema = Migration {
        version: 1,
        description: "init",
        sql: include_str!("schema.sql"),
        kind: MigrationKind::Up,
    };
    let fields = Migration {
        version: 2,
        description: "client_fields",
        sql: include_str!("schema2.sql"),
        kind: MigrationKind::Up,
    };
    let guides = Migration {
        version: 3,
        description: "guides",
        sql: include_str!("schema3.sql"),
        kind: MigrationKind::Up,
    };
    tauri::Builder::default()
        .plugin(Builder::default().add_migrations("sqlite:linjoki.db", vec![schema, fields, guides]).build())
        .invoke_handler(tauri::generate_handler![view])
        .run(tauri::generate_context!())
        .expect("gagal menjalankan LinJoki Desk");
}
