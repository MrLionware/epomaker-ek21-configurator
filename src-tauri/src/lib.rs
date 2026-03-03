mod commands;
mod hid;
mod state;
mod via;

use state::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::new())
        .invoke_handler(tauri::generate_handler![
            commands::device::connect_device,
            commands::device::disconnect_device,
            commands::device::get_device_info,
            commands::device::check_connection,
            commands::keymap::read_keymap,
            commands::keymap::get_layer_count,
            commands::keymap::set_keycode,
            commands::keymap::read_keycode,
            commands::macro_cmd::get_macro_count,
            commands::macro_cmd::get_macro_buffer_size,
            commands::macro_cmd::read_macros,
            commands::macro_cmd::write_macros,
            commands::lighting::get_lighting,
            commands::lighting::set_brightness,
            commands::lighting::set_effect,
            commands::lighting::set_effect_speed,
            commands::lighting::set_color,
            commands::encoder::get_encoder,
            commands::encoder::set_encoder,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
