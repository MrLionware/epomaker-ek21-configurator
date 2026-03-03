use crate::hid::transport::{send_receive, TransportError};
use crate::via::protocol::{build_command, ViaCommand};
use hidapi::HidDevice;
use serde::Serialize;

/// RGB lighting channel for EK21 (channel 3 = QMK RGB Matrix)
const RGB_CHANNEL: u8 = 3;

/// RGB matrix value IDs (within channel 3)
const VAL_BRIGHTNESS: u8 = 1;
const VAL_EFFECT: u8 = 2;
const VAL_EFFECT_SPEED: u8 = 3;
const VAL_COLOR: u8 = 4; // HSV: [hue, sat]

#[derive(Debug, Clone, Serialize)]
pub struct LightingState {
    pub brightness: u8,
    pub effect: u8,
    pub effect_speed: u8,
    pub color_hue: u8,
    pub color_sat: u8,
}

/// Read all lighting values from the device.
pub fn get_lighting_state(device: &HidDevice) -> Result<LightingState, TransportError> {
    let brightness = get_value(device, VAL_BRIGHTNESS)?;
    let effect = get_value(device, VAL_EFFECT)?;
    let speed = get_value(device, VAL_EFFECT_SPEED)?;
    let color = get_color(device)?;

    Ok(LightingState {
        brightness: brightness[0],
        effect: effect[0],
        effect_speed: speed[0],
        color_hue: color.0,
        color_sat: color.1,
    })
}

fn get_value(device: &HidDevice, value_id: u8) -> Result<[u8; 2], TransportError> {
    let cmd = build_command(ViaCommand::CustomGetValue, &[RGB_CHANNEL, value_id]);
    let response = send_receive(device, &cmd)?;
    Ok([response[3], response[4]])
}

fn get_color(device: &HidDevice) -> Result<(u8, u8), TransportError> {
    let cmd = build_command(ViaCommand::CustomGetValue, &[RGB_CHANNEL, VAL_COLOR]);
    let response = send_receive(device, &cmd)?;
    Ok((response[3], response[4]))
}

pub fn set_brightness(device: &HidDevice, value: u8) -> Result<(), TransportError> {
    set_value(device, VAL_BRIGHTNESS, &[value, 0])?;
    save(device)?;
    Ok(())
}

pub fn set_effect(device: &HidDevice, value: u8) -> Result<(), TransportError> {
    set_value(device, VAL_EFFECT, &[value, 0])?;
    save(device)?;
    Ok(())
}

pub fn set_effect_speed(device: &HidDevice, value: u8) -> Result<(), TransportError> {
    set_value(device, VAL_EFFECT_SPEED, &[value, 0])?;
    save(device)?;
    Ok(())
}

pub fn set_color(device: &HidDevice, hue: u8, sat: u8) -> Result<(), TransportError> {
    set_value(device, VAL_COLOR, &[hue, sat])?;
    save(device)?;
    Ok(())
}

fn set_value(device: &HidDevice, value_id: u8, data: &[u8; 2]) -> Result<(), TransportError> {
    let cmd = build_command(
        ViaCommand::CustomSetValue,
        &[RGB_CHANNEL, value_id, data[0], data[1]],
    );
    send_receive(device, &cmd)?;
    Ok(())
}

fn save(device: &HidDevice) -> Result<(), TransportError> {
    let cmd = build_command(ViaCommand::CustomSave, &[RGB_CHANNEL]);
    send_receive(device, &cmd)?;
    Ok(())
}
