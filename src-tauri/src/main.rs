#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri_plugin_sql::{Builder, Migration, MigrationKind};

fn main() {
    let schema = Migration {
        version: 1,
        description: "init",
        sql: include_str!("schema.sql"),
        kind: MigrationKind::Up,
    };
    tauri::Builder::default()
        .plugin(Builder::default().add_migrations("sqlite:linjoki.db", vec![schema]).build())
        .run(tauri::generate_context!())
        .expect("gagal menjalankan LinJoki Desk");
}
