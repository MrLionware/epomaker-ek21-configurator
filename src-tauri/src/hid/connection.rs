use hidapi::{HidApi, HidDevice};
use thiserror::Error;

const VENDOR_ID: u16 = 0x36B0;
const PRODUCT_ID: u16 = 0x3066;
const VIA_USAGE_PAGE: u16 = 0xFF60;
const VIA_USAGE: u16 = 0x61;

#[derive(Error, Debug)]
pub enum ConnectionError {
    #[error("HID API error: {0}")]
    HidError(#[from] hidapi::HidError),
    #[error("Device not found. Is the EK21 connected via USB?")]
    DeviceNotFound,
}

pub fn open_device() -> Result<HidDevice, ConnectionError> {
    let api = HidApi::new()?;

    for device_info in api.device_list() {
        if device_info.vendor_id() == VENDOR_ID
            && device_info.product_id() == PRODUCT_ID
            && device_info.usage_page() == VIA_USAGE_PAGE
            && device_info.usage() == VIA_USAGE
        {
            log::info!(
                "Found EK21 at path: {:?}, interface: {}",
                device_info.path(),
                device_info.interface_number()
            );
            let device = device_info.open_device(&api)?;
            return Ok(device);
        }
    }

    Err(ConnectionError::DeviceNotFound)
}

pub fn list_matching_devices() -> Result<Vec<DeviceInfo>, ConnectionError> {
    let api = HidApi::new()?;
    let mut devices = Vec::new();

    for device_info in api.device_list() {
        if device_info.vendor_id() == VENDOR_ID && device_info.product_id() == PRODUCT_ID {
            devices.push(DeviceInfo {
                path: device_info.path().to_string_lossy().to_string(),
                manufacturer: device_info
                    .manufacturer_string()
                    .unwrap_or_default()
                    .to_string(),
                product: device_info
                    .product_string()
                    .unwrap_or_default()
                    .to_string(),
                usage_page: device_info.usage_page(),
                usage: device_info.usage(),
                interface: device_info.interface_number(),
            });
        }
    }

    Ok(devices)
}

/// Lightweight check: is the EK21 VIA interface still present on USB?
/// This re-enumerates USB devices without sending any HID commands,
/// so it won't interfere with ongoing operations.
pub fn is_device_present() -> bool {
    let api = match HidApi::new() {
        Ok(api) => api,
        Err(_) => return false,
    };

    let found = api.device_list().any(|d| {
        d.vendor_id() == VENDOR_ID
            && d.product_id() == PRODUCT_ID
            && d.usage_page() == VIA_USAGE_PAGE
            && d.usage() == VIA_USAGE
    });
    found
}

#[derive(Debug, serde::Serialize)]
pub struct DeviceInfo {
    pub path: String,
    pub manufacturer: String,
    pub product: String,
    pub usage_page: u16,
    pub usage: u16,
    pub interface: i32,
}
