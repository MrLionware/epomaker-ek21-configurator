use crate::hid::connection;
use crate::hid::transport::send_receive;
use crate::state::AppState;
use crate::via::protocol::{build_command, parse_protocol_version, ViaCommand};
use serde::Serialize;
use tauri::State;

#[derive(Debug, Serialize)]
pub struct DeviceConnectionInfo {
    pub connected: bool,
    pub product: String,
    pub manufacturer: String,
    pub protocol_version: String,
}

#[tauri::command]
pub fn connect_device(state: State<AppState>) -> Result<DeviceConnectionInfo, String> {
    let mut device_guard = state.device.lock().map_err(|e| e.to_string())?;

    // Already connected?
    if device_guard.is_some() {
        return Err("Device already connected".into());
    }

    // List matching devices for debug info
    match connection::list_matching_devices() {
        Ok(devices) => {
            log::info!("Found {} matching HID devices:", devices.len());
            for d in &devices {
                log::info!(
                    "  path={}, usage_page=0x{:04X}, usage=0x{:02X}, interface={}",
                    d.path,
                    d.usage_page,
                    d.usage,
                    d.interface
                );
            }
        }
        Err(e) => log::warn!("Could not enumerate devices: {}", e),
    }

    let device = connection::open_device().map_err(|e| e.to_string())?;

    // Get protocol version
    let cmd = build_command(ViaCommand::GetProtocolVersion, &[]);
    let response = send_receive(&device, &cmd).map_err(|e| e.to_string())?;
    let (major, minor) = parse_protocol_version(&response);

    let info = DeviceConnectionInfo {
        connected: true,
        product: "EPOMAKER EK21".to_string(),
        manufacturer: "Epomaker".to_string(),
        protocol_version: format!("{}.{}", major, minor),
    };

    *device_guard = Some(device);

    log::info!(
        "Connected to {} (VIA protocol v{}.{})",
        info.product,
        major,
        minor
    );

    Ok(info)
}

#[tauri::command]
pub fn disconnect_device(state: State<AppState>) -> Result<(), String> {
    let mut device_guard = state.device.lock().map_err(|e| e.to_string())?;
    if device_guard.is_none() {
        return Err("No device connected".into());
    }
    *device_guard = None;
    log::info!("Device disconnected");
    Ok(())
}

/// Lightweight connection check — re-enumerates USB to see if the device is
/// still physically present. If gone, drops the device handle automatically.
/// Returns true if connected, false if disconnected.
#[tauri::command]
pub fn check_connection(state: State<AppState>) -> bool {
    let mut device_guard = match state.device.lock() {
        Ok(g) => g,
        Err(_) => return false,
    };

    // No device handle → not connected
    if device_guard.is_none() {
        return false;
    }

    // Check if the physical device is still on USB
    if connection::is_device_present() {
        return true;
    }

    // Device is gone — clean up the stale handle
    log::info!("Device unplugged — clearing connection");
    *device_guard = None;
    false
}

#[tauri::command]
pub fn get_device_info(state: State<AppState>) -> Result<DeviceConnectionInfo, String> {
    let device_guard = state.device.lock().map_err(|e| e.to_string())?;

    if let Some(ref device) = *device_guard {
        let cmd = build_command(ViaCommand::GetProtocolVersion, &[]);
        let response = send_receive(device, &cmd).map_err(|e| e.to_string())?;
        let (major, minor) = parse_protocol_version(&response);

        Ok(DeviceConnectionInfo {
            connected: true,
            product: "EPOMAKER EK21".to_string(),
            manufacturer: "Epomaker".to_string(),
            protocol_version: format!("{}.{}", major, minor),
        })
    } else {
        Ok(DeviceConnectionInfo {
            connected: false,
            product: String::new(),
            manufacturer: String::new(),
            protocol_version: String::new(),
        })
    }
}
