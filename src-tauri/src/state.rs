use hidapi::HidDevice;
use std::sync::Mutex;

pub struct AppState {
    pub device: Mutex<Option<HidDevice>>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            device: Mutex::new(None),
        }
    }
}
