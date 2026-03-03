use crate::state::AppState;
use crate::via::keycodes::keycode_label;
use crate::via::keymap as via_keymap;
use crate::via::protocol::{MATRIX_COLS, MATRIX_ROWS};
use serde::Serialize;
use tauri::State;

#[derive(Debug, Clone, Serialize)]
pub struct KeymapData {
    pub layers: u8,
    /// keymap[layer][row][col] = { code, label }
    pub keymap: Vec<Vec<Vec<KeyEntry>>>,
}

#[derive(Debug, Clone, Serialize)]
pub struct KeyEntry {
    pub code: u16,
    pub label: String,
}

fn validate_key_position(
    layer: u8,
    row: u8,
    col: u8,
    layer_count: u8,
) -> Result<(), String> {
    if layer_count == 0 {
        return Err("Device reported zero layers; refusing key position access".into());
    }

    if layer >= layer_count {
        return Err(format!(
            "Invalid layer index {} (valid range: 0..{})",
            layer,
            layer_count.saturating_sub(1)
        ));
    }

    if row as usize >= MATRIX_ROWS {
        return Err(format!(
            "Invalid row index {} (valid range: 0..{})",
            row,
            MATRIX_ROWS - 1
        ));
    }

    if col as usize >= MATRIX_COLS {
        return Err(format!(
            "Invalid col index {} (valid range: 0..{})",
            col,
            MATRIX_COLS - 1
        ));
    }

    Ok(())
}

#[tauri::command]
pub fn get_layer_count(state: State<AppState>) -> Result<u8, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    via_keymap::get_layer_count(device).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn read_keymap(state: State<AppState>) -> Result<KeymapData, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;

    let layer_count = via_keymap::get_layer_count(device).map_err(|e| e.to_string())?;
    log::info!("Reading keymap: {} layers, {}x{} matrix", layer_count, 6, 6);

    let raw_keymap =
        via_keymap::read_full_keymap(device, layer_count).map_err(|e| e.to_string())?;

    let keymap = raw_keymap
        .into_iter()
        .map(|layer| {
            layer
                .into_iter()
                .map(|row| {
                    row.into_iter()
                        .map(|code| KeyEntry {
                            label: keycode_label(code),
                            code,
                        })
                        .collect()
                })
                .collect()
        })
        .collect();

    Ok(KeymapData {
        layers: layer_count,
        keymap,
    })
}

#[tauri::command]
pub fn set_keycode(
    state: State<AppState>,
    layer: u8,
    row: u8,
    col: u8,
    keycode: u16,
) -> Result<String, String> {
    let label = keycode_label(keycode);
    log::info!(
        "Tauri cmd set_keycode: layer={} row={} col={} keycode=0x{:04X} ({})",
        layer, row, col, keycode, label
    );

    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    let layer_count = via_keymap::get_layer_count(device).map_err(|e| e.to_string())?;
    validate_key_position(layer, row, col, layer_count)?;

    via_keymap::set_keycode_at(device, layer, row, col, keycode)
        .map_err(|e| format!("Failed to set keycode 0x{:04X} at ({},{},{}): {}", keycode, layer, row, col, e))?;

    log::info!("set_keycode succeeded: {} (0x{:04X})", label, keycode);
    Ok(label)
}

#[tauri::command]
pub fn read_keycode(
    state: State<AppState>,
    layer: u8,
    row: u8,
    col: u8,
) -> Result<u16, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;
    let device = device_guard.as_ref().ok_or("No device connected")?;
    let layer_count = via_keymap::get_layer_count(device).map_err(|e| e.to_string())?;
    validate_key_position(layer, row, col, layer_count)?;

    via_keymap::get_keycode_at(device, layer, row, col)
        .map_err(|e| format!("Failed to read keycode at ({},{},{}): {}", layer, row, col, e))
}
