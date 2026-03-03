use crate::hid::transport::{send_receive, TransportError};
use crate::via::protocol::{build_command, ViaCommand, MATRIX_COLS, MATRIX_ROWS};
use hidapi::HidDevice;

/// Read the full keymap for all layers using per-key reads (command 0x04).
/// This reads from the live dynamic keymap, guaranteeing we see the actual
/// current keycodes (including any remaps made in previous sessions).
pub fn read_full_keymap(
    device: &HidDevice,
    layer_count: u8,
) -> Result<Vec<Vec<Vec<u16>>>, TransportError> {
    let mut keymap = Vec::new();

    for layer in 0..layer_count {
        let mut layer_data = Vec::new();
        for row in 0..MATRIX_ROWS {
            let mut row_data = Vec::new();
            for col in 0..MATRIX_COLS {
                let cmd = build_command(
                    ViaCommand::GetKeycodeAtPosition,
                    &[layer, row as u8, col as u8],
                );
                let response = send_receive(device, &cmd)?;
                let keycode = ((response[4] as u16) << 8) | response[5] as u16;
                row_data.push(keycode);
            }
            layer_data.push(row_data);
        }
        keymap.push(layer_data);
    }

    log::info!(
        "Read full keymap: {} layers × {}×{} matrix via per-key reads (0x04)",
        layer_count, MATRIX_ROWS, MATRIX_COLS
    );

    Ok(keymap)
}

/// Get the number of layers from the device.
pub fn get_layer_count(device: &HidDevice) -> Result<u8, TransportError> {
    let cmd = build_command(ViaCommand::GetLayerCount, &[]);
    let response = send_receive(device, &cmd)?;
    Ok(response[1])
}

/// Read a single keycode from the live dynamic keymap using command 0x04.
/// This reads from the ACTIVE keymap in RAM, not the EEPROM buffer.
/// Command 0x04 payload: [layer, row, col]
/// Response: [0x04, layer, row, col, keycode_hi, keycode_lo]
pub fn get_keycode_at(
    device: &HidDevice,
    layer: u8,
    row: u8,
    col: u8,
) -> Result<u16, TransportError> {
    let cmd = build_command(
        ViaCommand::GetKeycodeAtPosition,
        &[layer, row, col],
    );
    let response = send_receive(device, &cmd)?;
    let keycode = ((response[4] as u16) << 8) | response[5] as u16;
    log::info!(
        "get_keycode_at: layer={} row={} col={} => 0x{:04X} (response: [{:02X} {:02X} {:02X} {:02X} {:02X} {:02X}])",
        layer, row, col, keycode,
        response[0], response[1], response[2], response[3], response[4], response[5]
    );
    Ok(keycode)
}

/// Set a single keycode at a specific matrix position.
///
/// Uses dynamic_keymap_set_keycode (0x05) which updates BOTH the live keymap
/// in RAM and the EEPROM storage.
///
/// Command 0x05 payload: [layer, row, col, keycode_hi, keycode_lo]
pub fn set_keycode_at(
    device: &HidDevice,
    layer: u8,
    row: u8,
    col: u8,
    keycode: u16,
) -> Result<(), TransportError> {
    // First, read the current value using 0x04 (live keymap) to log what we're changing from
    let before = get_keycode_at(device, layer, row, col)?;
    log::info!(
        "set_keycode_at: layer={} row={} col={} changing 0x{:04X} -> 0x{:04X}",
        layer, row, col, before, keycode
    );

    // Send command 0x05 (dynamic_keymap_set_keycode)
    let cmd = build_command(
        ViaCommand::SetKeycodeAtPosition,
        &[
            layer,
            row,
            col,
            (keycode >> 8) as u8,
            (keycode & 0xFF) as u8,
        ],
    );

    let response = send_receive(device, &cmd)?;

    log::info!(
        "set_keycode 0x05 response: [{:02X} {:02X} {:02X} {:02X} {:02X} {:02X} {:02X} {:02X}]",
        response[0], response[1], response[2], response[3],
        response[4], response[5], response[6], response[7]
    );

    if response[0] == 0xFF {
        log::error!("Command 0x05 rejected by firmware (response[0]=0xFF)");
        return Err(TransportError::ProtocolError(
            "Firmware rejected set_keycode command (0x05)".into(),
        ));
    }

    // Small delay to let the firmware process the write
    std::thread::sleep(std::time::Duration::from_millis(50));

    // Verify by reading back using 0x04 (reads from LIVE keymap, not EEPROM)
    let readback = get_keycode_at(device, layer, row, col)?;

    if readback != keycode {
        log::error!(
            "VERIFICATION FAILED: wrote 0x{:04X} but live keymap reads 0x{:04X}",
            keycode, readback
        );
        return Err(TransportError::ProtocolError(
            format!(
                "Write verification failed: sent 0x{:04X} but device reports 0x{:04X}",
                keycode, readback
            ),
        ));
    }

    log::info!(
        "set_keycode VERIFIED via 0x04: layer={} row={} col={} = 0x{:04X}",
        layer, row, col, readback
    );

    // Also write to EEPROM buffer (0x13) to ensure the bulk read (0x12)
    // returns the correct value on subsequent keymap loads.
    // Command 0x05 updates the live RAM keymap, but on some firmware
    // it doesn't persist to the EEPROM buffer that 0x12 reads from.
    let offset = ((layer as usize) * MATRIX_ROWS * MATRIX_COLS
        + (row as usize) * MATRIX_COLS
        + (col as usize))
        * 2;

    let buf_cmd = build_command(
        ViaCommand::SetBuffer,
        &[
            (offset >> 8) as u8,
            (offset & 0xFF) as u8,
            2,
            (keycode >> 8) as u8,
            (keycode & 0xFF) as u8,
        ],
    );

    match send_receive(device, &buf_cmd) {
        Ok(resp) => {
            if resp[0] == 0xFF {
                log::warn!("EEPROM sync (0x13) not supported, skipping");
            } else {
                log::info!("EEPROM synced via 0x13 at offset {}", offset);
            }
        }
        Err(e) => {
            log::warn!("EEPROM sync (0x13) failed (non-fatal): {}", e);
        }
    }

    Ok(())
}
