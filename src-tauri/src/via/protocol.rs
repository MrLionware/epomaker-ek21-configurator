/// VIA Protocol command IDs
#[repr(u8)]
#[derive(Debug, Clone, Copy)]
pub enum ViaCommand {
    GetProtocolVersion = 0x01,
    GetKeycodeAtPosition = 0x04,
    SetKeycodeAtPosition = 0x05,
    CustomSetValue = 0x07,
    CustomGetValue = 0x08,
    CustomSave = 0x09,
    MacroGetCount = 0x0C,
    MacroGetBufferSize = 0x0D,
    MacroGetBuffer = 0x0E,
    MacroSetBuffer = 0x0F,
    MacroReset = 0x10,
    GetLayerCount = 0x11,
    GetBuffer = 0x12,
    SetBuffer = 0x13,
    GetEncoderValue = 0x14,
    SetEncoderValue = 0x15,
}

const REPORT_SIZE: usize = 32;

/// Build a 32-byte command buffer with the given command byte and payload.
pub fn build_command(cmd: ViaCommand, payload: &[u8]) -> [u8; REPORT_SIZE] {
    let mut buf = [0u8; REPORT_SIZE];
    buf[0] = cmd as u8;
    let copy_len = payload.len().min(REPORT_SIZE - 1);
    buf[1..1 + copy_len].copy_from_slice(&payload[..copy_len]);
    buf
}

/// Get VIA protocol version from device.
/// Response: [0x01, major, minor, ...]
pub fn parse_protocol_version(response: &[u8; REPORT_SIZE]) -> (u8, u8) {
    (response[1], response[2])
}

/// EK21 matrix dimensions
pub const MATRIX_ROWS: usize = 6;
pub const MATRIX_COLS: usize = 6;
