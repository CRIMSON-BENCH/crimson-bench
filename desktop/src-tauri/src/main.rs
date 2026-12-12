// Tauri v2 desktop shell for The Crimson Bench (replicated from the portfolio desktop setup).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running The Crimson Bench");
}
