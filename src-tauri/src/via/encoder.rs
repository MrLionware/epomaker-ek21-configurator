use crate::hid::transport::{send_receive, TransportError};
use crate::via::protocol::{build_command, ViaCommand};
use hidapi::HidDevice;

/// Read encoder keycode for a given layer and direction.
/// Command 0x14: [layer, encoder_id, clockwise]
/// Response: [0x14, layer, encoder_id, clockwise, keycode_hi, keycode_lo]
pub fn get_encoder_value(
    device: &HidDevice,
    layer: u8,
    encoder_id: u8,
    clockwise: bool,
) -> Result<u16, TransportError> {
    let cmd = build_command(
        ViaCommand::GetEncoderValue,
        &[layer, encoder_id, clockwise as u8],
    );
    let response = send_receive(device, &cmd)?;
    let keycode = ((response[4] as u16) << 8) | response[5] as u16;
    Ok(keycode)
}

/// Set encoder keycode for a given layer and direction.
/// Command 0x15: [layer, encoder_id, clockwise, keycode_hi, keycode_lo]
pub fn set_encoder_value(
    device: &HidDevice,
    layer: u8,
    encoder_id: u8,
    clockwise: bool,
    keycode: u16,
) -> Result<(), TransportError> {
    log::info!(
        "set_encoder: layer={} encoder={} cw={} keycode=0x{:04X}",
        layer,
        encoder_id,
        clockwise,
        keycode
    );

    let cmd = build_command(
        ViaCommand::SetEncoderValue,
        &[
            layer,
            encoder_id,
            clockwise as u8,
            (keycode >> 8) as u8,
            (keycode & 0xFF) as u8,
        ],
    );
    let response = send_receive(device, &cmd)?;

    log::info!(
        "set_encoder response: [{:02X} {:02X} {:02X} {:02X} {:02X} {:02X}]",
        response[0],
        response[1],
        response[2],
        response[3],
        response[4],
        response[5]
    );

    Ok(())
}
