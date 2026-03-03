use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct KeycodeInfo {
    pub code: u16,
    pub name: String,
    pub label: String,
    pub category: String,
}

/// Look up a human-readable name for a QMK keycode.
pub fn keycode_label(code: u16) -> String {
    // Basic keycodes (0x0004 - 0x00FF range, HID usage codes)
    match code {
        0x0000 => "KC_NO".into(),
        0x0001 => "KC_TRNS".into(),

        // Letters
        0x0004 => "A".into(),
        0x0005 => "B".into(),
        0x0006 => "C".into(),
        0x0007 => "D".into(),
        0x0008 => "E".into(),
        0x0009 => "F".into(),
        0x000A => "G".into(),
        0x000B => "H".into(),
        0x000C => "I".into(),
        0x000D => "J".into(),
        0x000E => "K".into(),
        0x000F => "L".into(),
        0x0010 => "M".into(),
        0x0011 => "N".into(),
        0x0012 => "O".into(),
        0x0013 => "P".into(),
        0x0014 => "Q".into(),
        0x0015 => "R".into(),
        0x0016 => "S".into(),
        0x0017 => "T".into(),
        0x0018 => "U".into(),
        0x0019 => "V".into(),
        0x001A => "W".into(),
        0x001B => "X".into(),
        0x001C => "Y".into(),
        0x001D => "Z".into(),

        // Numbers
        0x001E => "1".into(),
        0x001F => "2".into(),
        0x0020 => "3".into(),
        0x0021 => "4".into(),
        0x0022 => "5".into(),
        0x0023 => "6".into(),
        0x0024 => "7".into(),
        0x0025 => "8".into(),
        0x0026 => "9".into(),
        0x0027 => "0".into(),

        // Basic control
        0x0028 => "Enter".into(),
        0x0029 => "Esc".into(),
        0x002A => "Bksp".into(),
        0x002B => "Tab".into(),
        0x002C => "Space".into(),
        0x002D => "-".into(),
        0x002E => "=".into(),
        0x002F => "[".into(),
        0x0030 => "]".into(),
        0x0031 => "\\".into(),
        0x0032 => "#\\".into(),
        0x0033 => ";".into(),
        0x0034 => "'".into(),
        0x0035 => "`".into(),
        0x0036 => ",".into(),
        0x0037 => ".".into(),
        0x0038 => "/".into(),
        0x0039 => "Caps".into(),

        // F-keys
        0x003A => "F1".into(),
        0x003B => "F2".into(),
        0x003C => "F3".into(),
        0x003D => "F4".into(),
        0x003E => "F5".into(),
        0x003F => "F6".into(),
        0x0040 => "F7".into(),
        0x0041 => "F8".into(),
        0x0042 => "F9".into(),
        0x0043 => "F10".into(),
        0x0044 => "F11".into(),
        0x0045 => "F12".into(),

        // Navigation
        0x0046 => "PrtSc".into(),
        0x0047 => "ScrLk".into(),
        0x0048 => "Pause".into(),
        0x0049 => "Ins".into(),
        0x004A => "Home".into(),
        0x004B => "PgUp".into(),
        0x004C => "Del".into(),
        0x004D => "End".into(),
        0x004E => "PgDn".into(),
        0x004F => "Right".into(),
        0x0050 => "Left".into(),
        0x0051 => "Down".into(),
        0x0052 => "Up".into(),

        // Numpad
        0x0053 => "Num".into(),
        0x0054 => "KP /".into(),
        0x0055 => "KP *".into(),
        0x0056 => "KP -".into(),
        0x0057 => "KP +".into(),
        0x0058 => "KP Ent".into(),
        0x0059 => "KP 1".into(),
        0x005A => "KP 2".into(),
        0x005B => "KP 3".into(),
        0x005C => "KP 4".into(),
        0x005D => "KP 5".into(),
        0x005E => "KP 6".into(),
        0x005F => "KP 7".into(),
        0x0060 => "KP 8".into(),
        0x0061 => "KP 9".into(),
        0x0062 => "KP 0".into(),
        0x0063 => "KP .".into(),
        0x0064 => "§".into(),

        // Modifiers
        0x00E0 => "LCtrl".into(),
        0x00E1 => "LShift".into(),
        0x00E2 => "LAlt".into(),
        0x00E3 => "LCmd".into(),
        0x00E4 => "RCtrl".into(),
        0x00E5 => "RShift".into(),
        0x00E6 => "RAlt".into(),
        0x00E7 => "RCmd".into(),

        // System keys
        0x00A5 => "Power".into(),
        0x00A6 => "Sleep".into(),
        0x00A7 => "Wake".into(),

        // Media keys
        0x00A8 => "Mute".into(),
        0x00A9 => "Vol+".into(),
        0x00AA => "Vol-".into(),
        0x00AB => "Next".into(),
        0x00AC => "Prev".into(),
        0x00AD => "Stop".into(),
        0x00AE => "Play".into(),
        0x00BD => "Bright+".into(),
        0x00BE => "Bright-".into(),

        // macOS keys
        0x00C1 => "Mission Ctrl".into(),
        0x00C2 => "Launchpad".into(),

        // QMK special keycodes
        0x5C00 => "QK_BOOT".into(),

        // Layer keycodes: MO(n) = 0x5110 + n
        c if (0x5110..=0x511F).contains(&c) => format!("MO({})", c - 0x5110),
        // TG(n) = 0x5300 + n
        c if (0x5300..=0x530F).contains(&c) => format!("TG({})", c - 0x5300),
        // TO(n) = 0x5210 + n
        c if (0x5210..=0x521F).contains(&c) => format!("TO({})", c - 0x5210),
        // LT(layer, kc) = 0x4000 + (layer << 8) + kc
        c if (0x4000..=0x4FFF).contains(&c) => {
            let layer = (c >> 8) & 0x0F;
            let kc = c & 0xFF;
            let kc_name = if kc > 0 {
                keycode_label(kc)
            } else {
                "KC_NO".into()
            };
            format!("LT({},{})", layer, kc_name)
        }

        // Modifier combos: MT(mod, kc) or mod+kc
        c if (0x0100..=0x1FFF).contains(&c) => {
            let mods = ((c >> 8) & 0x1F) as u8;
            let kc = c & 0xFF;
            let base = keycode_label(kc);
            let mut mod_parts = Vec::new();
            if mods & 0x01 != 0 {
                mod_parts.push("C");
            }
            if mods & 0x02 != 0 {
                mod_parts.push("S");
            }
            if mods & 0x04 != 0 {
                mod_parts.push("A");
            }
            if mods & 0x08 != 0 {
                mod_parts.push("G");
            }
            if mods & 0x10 != 0 {
                mod_parts.push("R");
            } // Right-side flag
            format!("{}({})", mod_parts.join("+"), base)
        }

        // Macro keycodes: 0x7700 + index
        c if (0x7700..=0x77FF).contains(&c) => format!("M{}", c - 0x7700),

        // EK21 custom keycodes (USER00 = 0x7E40)
        c if (0x7E40..=0x7E4A).contains(&c) => {
            let custom = [
                "2.4G", "BLE1", "BLE2", "BLE3", "USB", "BAT", "WLO", "SIX_N", "RTOG", "U_EE_CLR",
                "QK_DEB",
            ];
            let idx = (c - 0x7E40) as usize;
            if idx < custom.len() {
                custom[idx].into()
            } else {
                format!("0x{:04X}", c)
            }
        }

        // RGB keycodes
        0x5CC0 => "RGB_TOG".into(),
        0x5CC1 => "RGB_MOD".into(),
        0x5CC2 => "RGB_RMOD".into(),
        0x5CC3 => "RGB_HUI".into(),
        0x5CC4 => "RGB_HUD".into(),
        0x5CC5 => "RGB_SAI".into(),
        0x5CC6 => "RGB_SAD".into(),
        0x5CC7 => "RGB_VAI".into(),
        0x5CC8 => "RGB_VAD".into(),
        0x5CC9 => "RGB_SPI".into(),
        0x5CCA => "RGB_SPD".into(),

        _ => format!("0x{:04X}", code),
    }
}
