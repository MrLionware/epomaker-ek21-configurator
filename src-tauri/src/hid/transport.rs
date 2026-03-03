use hidapi::HidDevice;
use thiserror::Error;

const REPORT_SIZE: usize = 32;
const TIMEOUT_MS: i32 = 1000;

#[derive(Error, Debug)]
#[allow(dead_code)]
pub enum TransportError {
    #[error("HID write error: {0}")]
    WriteError(#[from] hidapi::HidError),
    #[error("Device read timeout")]
    ReadTimeout,
    #[error("Device not connected")]
    NotConnected,
    #[error("{0}")]
    ProtocolError(String),
}

/// Send a 32-byte VIA command and receive the 32-byte response.
/// On macOS, we prepend a 0x00 report ID byte to the write buffer.
pub fn send_receive(
    device: &HidDevice,
    command: &[u8; REPORT_SIZE],
) -> Result<[u8; REPORT_SIZE], TransportError> {
    // macOS requires prepending report ID 0x00
    let mut write_buf = [0u8; REPORT_SIZE + 1];
    write_buf[0] = 0x00; // Report ID
    write_buf[1..].copy_from_slice(command);

    device.write(&write_buf)?;

    let mut read_buf = [0u8; REPORT_SIZE];
    let bytes_read = device.read_timeout(&mut read_buf, TIMEOUT_MS)?;

    if bytes_read == 0 {
        return Err(TransportError::ReadTimeout);
    }

    Ok(read_buf)
}

/// Send a command without waiting for response (fire-and-forget).
pub fn send_only(
    device: &HidDevice,
    command: &[u8; REPORT_SIZE],
) -> Result<(), TransportError> {
    let mut write_buf = [0u8; REPORT_SIZE + 1];
    write_buf[0] = 0x00;
    write_buf[1..].copy_from_slice(command);
    device.write(&write_buf)?;
    Ok(())
}
