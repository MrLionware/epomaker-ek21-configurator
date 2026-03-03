use crate::state::AppState;
use crate::via::encoder as via_encoder;
use crate::via::keycodes::keycode_label;
use serde::Serialize;
use tauri::State;

#[derive(Debug, Clone, Serialize)]
pub struct EncoderData {
    pub clockwise_code: u16,
    pub clockwise_label: String,
    pub counter_clockwise_code: u16,
    pub counter_clockwise_label: String,
}

#[tauri::command]
pub fn get_encoder(state: State<AppState>, layer: u8) -> Result<EncoderData, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;

    let cw = via_encoder::get_encoder_value(device, layer, 0, true).map_err(|e| e.to_string())?;
    let ccw =
        via_encoder::get_encoder_value(device, layer, 0, false).map_err(|e| e.to_string())?;

    Ok(EncoderData {
        clockwise_code: cw,
        clockwise_label: keycode_label(cw),
        counter_clockwise_code: ccw,
        counter_clockwise_label: keycode_label(ccw),
    })
}

#[tauri::command]
pub fn set_encoder(
    state: State<AppState>,
    layer: u8,
    clockwise: bool,
    keycode: u16,
) -> Result<String, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;

    via_encoder::set_encoder_value(device, layer, 0, clockwise, keycode)
        .map_err(|e| e.to_string())?;

    Ok(keycode_label(keycode))
}
