#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod local_accounts;

use local_accounts::AccountsState;
use serde::Serialize;
use sysinfo::System;

#[derive(Serialize)]
struct SystemInfo { os: String, cpu: String, threads: usize, ram_gb: f64 }

#[tauri::command]
fn system_info() -> SystemInfo {
    let sys = System::new_all();
    SystemInfo {
        os: System::long_os_version().unwrap_or_else(|| "Unknown".into()),
        cpu: sys.cpus().first().map(|c| c.brand().trim().to_string()).unwrap_or_else(|| "Unknown".into()),
        threads: sys.cpus().len(),
        ram_gb: sys.total_memory() as f64 / 1024f64.powi(3),
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .manage(AccountsState::load())
        .invoke_handler(tauri::generate_handler![
            system_info,
            local_accounts::list_accounts,
            local_accounts::create_account,
            local_accounts::login,
            local_accounts::change_password,
            local_accounts::delete_account,
        ])
        .run(tauri::generate_context!())
        .expect("failed to start Indus Client");
}
