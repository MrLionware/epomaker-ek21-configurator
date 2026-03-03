use crate::state::AppState;
use crate::via::lighting as via_lighting;
use crate::via::lighting::LightingState;
use tauri::State;

#[tauri::command]
pub fn get_lighting(state: State<AppState>) -> Result<LightingState, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    via_lighting::get_lighting_state(device).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_brightness(state: State<AppState>, value: u8) -> Result<(), String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    via_lighting::set_brightness(device, value).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_effect(state: State<AppState>, value: u8) -> Result<(), String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    via_lighting::set_effect(device, value).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_effect_speed(state: State<AppState>, value: u8) -> Result<(), String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    via_lighting::set_effect_speed(device, value).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_color(state: State<AppState>, hue: u8, sat: u8) -> Result<(), String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    via_lighting::set_color(device, hue, sat).map_err(|e| e.to_string())
}
