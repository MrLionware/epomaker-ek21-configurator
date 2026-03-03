use crate::hid::transport::{send_receive, TransportError};
use crate::via::protocol::{build_command, ViaCommand};
use hidapi::HidDevice;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum MacroAction {
    Tap { keycode: u8 },
    Down { keycode: u8 },
    Up { keycode: u8 },
    Delay { ms: u16 },
}

/// Get the number of macro slots.
pub fn get_macro_count(device: &HidDevice) -> Result<u8, TransportError> {
    let cmd = build_command(ViaCommand::MacroGetCount, &[]);
    let response = send_receive(device, &cmd)?;
    Ok(response[1])
}

/// Get total macro buffer size in bytes.
pub fn get_macro_buffer_size(device: &HidDevice) -> Result<u16, TransportError> {
    let cmd = build_command(ViaCommand::MacroGetBufferSize, &[]);
    let response = send_receive(device, &cmd)?;
    Ok(((response[1] as u16) << 8) | response[2] as u16)
}

/// Read the entire macro buffer from the device.
pub fn read_macro_buffer(device: &HidDevice, buffer_size: u16) -> Result<Vec<u8>, TransportError> {
    let total = buffer_size as usize;
    let mut buffer = vec![0u8; total];
    let chunk_size = 28;
    let mut offset = 0;

    while offset < total {
        let remaining = total - offset;
        let read_size = remaining.min(chunk_size);

        let cmd = build_command(
            ViaCommand::MacroGetBuffer,
            &[
                (offset >> 8) as u8,
                (offset & 0xFF) as u8,
                read_size as u8,
            ],
        );

        let response = send_receive(device, &cmd)?;
        buffer[offset..offset + read_size].copy_from_slice(&response[4..4 + read_size]);
        offset += read_size;
    }

    Ok(buffer)
}

/// Write the entire macro buffer to the device.
pub fn write_macro_buffer(device: &HidDevice, buffer: &[u8]) -> Result<(), TransportError> {
    let total = buffer.len();
    let chunk_size = 28;
    let mut offset = 0;

    while offset < total {
        let remaining = total - offset;
        let write_size = remaining.min(chunk_size);

        let mut payload = vec![
            (offset >> 8) as u8,
            (offset & 0xFF) as u8,
            write_size as u8,
        ];
        payload.extend_from_slice(&buffer[offset..offset + write_size]);

        let cmd = build_command(ViaCommand::MacroSetBuffer, &payload);
        send_receive(device, &cmd)?;
        offset += write_size;
    }

    Ok(())
}

/// QMK macro buffer encoding constants
const SS_QMK_PREFIX: u8 = 0x01;
const SS_TAP_CODE: u8 = 0x01;
const SS_DOWN_CODE: u8 = 0x02;
const SS_UP_CODE: u8 = 0x03;
const SS_DELAY_CODE: u8 = 0x04;

/// Parse a raw macro buffer into individual macro action sequences.
/// Macros are separated by 0x00 terminators.
/// QMK format: each action is prefixed with SS_QMK_PREFIX (0x01), then the action type byte.
pub fn parse_macro_buffer(buffer: &[u8], count: u8) -> Vec<Vec<MacroAction>> {
    let mut macros = Vec::new();
    let mut pos = 0;

    for _ in 0..count {
        let mut actions = Vec::new();

        while pos < buffer.len() {
            match buffer[pos] {
                0x00 => {
                    pos += 1;
                    break; // Terminator
                }
                SS_QMK_PREFIX => {
                    // QMK action prefix — next byte determines the action type
                    pos += 1;
                    if pos >= buffer.len() {
                        break;
                    }
                    match buffer[pos] {
                        SS_TAP_CODE => {
                            pos += 1;
                            if pos < buffer.len() {
                                actions.push(MacroAction::Tap {
                                    keycode: buffer[pos],
                                });
                                pos += 1;
                            }
                        }
                        SS_DOWN_CODE => {
                            pos += 1;
                            if pos < buffer.len() {
                                actions.push(MacroAction::Down {
                                    keycode: buffer[pos],
                                });
                                pos += 1;
                            }
                        }
                        SS_UP_CODE => {
                            pos += 1;
                            if pos < buffer.len() {
                                actions.push(MacroAction::Up {
                                    keycode: buffer[pos],
                                });
                                pos += 1;
                            }
                        }
                        SS_DELAY_CODE => {
                            pos += 1;
                            let mut digits = String::new();
                            while pos < buffer.len() && buffer[pos] != 0x7C && buffer[pos] != 0x00
                            {
                                digits.push(buffer[pos] as char);
                                pos += 1;
                            }
                            if pos < buffer.len() && buffer[pos] == 0x7C {
                                pos += 1; // skip the |
                            }
                            if let Ok(ms) = digits.parse::<u16>() {
                                actions.push(MacroAction::Delay { ms });
                            }
                        }
                        _ => {
                            pos += 1; // Unknown action type, skip
                        }
                    }
                }
                _ => {
                    pos += 1; // Unknown byte, skip
                }
            }
        }

        macros.push(actions);
    }

    macros
}

/// Encode macro action sequences back into a raw buffer.
/// QMK format: each action is [SS_QMK_PREFIX, action_type, ...data].
pub fn encode_macros(macros: &[Vec<MacroAction>]) -> Vec<u8> {
    let mut buffer = Vec::new();

    for actions in macros {
        for action in actions {
            match action {
                MacroAction::Tap { keycode } => {
                    buffer.push(SS_QMK_PREFIX);
                    buffer.push(SS_TAP_CODE);
                    buffer.push(*keycode);
                }
                MacroAction::Down { keycode } => {
                    buffer.push(SS_QMK_PREFIX);
                    buffer.push(SS_DOWN_CODE);
                    buffer.push(*keycode);
                }
                MacroAction::Up { keycode } => {
                    buffer.push(SS_QMK_PREFIX);
                    buffer.push(SS_UP_CODE);
                    buffer.push(*keycode);
                }
                MacroAction::Delay { ms } => {
                    buffer.push(SS_QMK_PREFIX);
                    buffer.push(SS_DELAY_CODE);
                    let digits = ms.to_string();
                    buffer.extend_from_slice(digits.as_bytes());
                    buffer.push(0x7C); // |
                }
            }
        }
        buffer.push(0x00); // Terminator
    }

    buffer
}
