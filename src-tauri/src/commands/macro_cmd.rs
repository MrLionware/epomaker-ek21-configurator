use crate::state::AppState;
use crate::via::macros as via_macros;
use crate::via::macros::MacroAction;
use tauri::State;

#[tauri::command]
pub fn get_macro_count(state: State<AppState>) -> Result<u8, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    via_macros::get_macro_count(device).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_macro_buffer_size(state: State<AppState>) -> Result<u16, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    via_macros::get_macro_buffer_size(device).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn read_macros(state: State<AppState>) -> Result<Vec<Vec<MacroAction>>, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;

    let count = via_macros::get_macro_count(device).map_err(|e| e.to_string())?;
    let buffer_size = via_macros::get_macro_buffer_size(device).map_err(|e| e.to_string())?;
    let buffer = via_macros::read_macro_buffer(device, buffer_size).map_err(|e| e.to_string())?;

    Ok(via_macros::parse_macro_buffer(&buffer, count))
}

#[tauri::command]
pub fn write_macros(
    state: State<AppState>,
    macros: Vec<Vec<MacroAction>>,
) -> Result<String, String> {
    log::info!("write_macros: {} slots", macros.len());
    for (i, actions) in macros.iter().enumerate() {
        if !actions.is_empty() {
            log::info!("  M{}: {} actions", i, actions.len());
        }
    }

    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;

    let buffer_size = via_macros::get_macro_buffer_size(device).map_err(|e| e.to_string())?;
    let encoded = via_macros::encode_macros(&macros);

    // Log the raw encoded bytes for debugging
    let hex: Vec<String> = encoded.iter().map(|b| format!("{:02X}", b)).collect();
    log::info!(
        "Encoded macro buffer: {} bytes used / {} available\nRaw: [{}]",
        encoded.len(),
        buffer_size,
        hex.join(" ")
    );

    if encoded.len() > buffer_size as usize {
        return Err(format!(
            "Macro buffer overflow: {} bytes used, {} available",
            encoded.len(),
            buffer_size
        ));
    }

    // Pad to full buffer size
    let mut padded = encoded.clone();
    padded.resize(buffer_size as usize, 0x00);

    via_macros::write_macro_buffer(device, &padded).map_err(|e| format!("Write failed: {}", e))?;

    // Verify by reading back
    let readback = via_macros::read_macro_buffer(device, buffer_size).map_err(|e| format!("Readback failed: {}", e))?;

    if readback[..encoded.len()] != encoded[..] {
        log::warn!("Macro buffer readback mismatch");
        return Err("Macro write verification failed — readback doesn't match".into());
    }

    let non_empty = macros.iter().filter(|m| !m.is_empty()).count();
    let msg = format!("Saved {} macros ({} bytes)", non_empty, encoded.len());
    log::info!("{}", msg);
    Ok(msg)
}
