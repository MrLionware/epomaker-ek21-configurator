/** Frontend keycode database for display and selection */

export interface KeycodeEntry {
  code: number;
  name: string;
  label: string;
  category: string;
}

export const KEYCODE_CATEGORIES = [
  "Basic",
  "Modifiers",
  "Navigation",
  "Numpad",
  "F-Keys",
  "Media",
  "macOS",
  "Layer",
  "RGB",
  "Custom",
] as const;

export type KeycodeCategory = (typeof KEYCODE_CATEGORIES)[number];

export const KEYCODES: KeycodeEntry[] = [
  // Basic keys
  { code: 0x0004, name: "KC_A", label: "A", category: "Basic" },
  { code: 0x0005, name: "KC_B", label: "B", category: "Basic" },
  { code: 0x0006, name: "KC_C", label: "C", category: "Basic" },
  { code: 0x0007, name: "KC_D", label: "D", category: "Basic" },
  { code: 0x0008, name: "KC_E", label: "E", category: "Basic" },
  { code: 0x0009, name: "KC_F", label: "F", category: "Basic" },
  { code: 0x000a, name: "KC_G", label: "G", category: "Basic" },
  { code: 0x000b, name: "KC_H", label: "H", category: "Basic" },
  { code: 0x000c, name: "KC_I", label: "I", category: "Basic" },
  { code: 0x000d, name: "KC_J", label: "J", category: "Basic" },
  { code: 0x000e, name: "KC_K", label: "K", category: "Basic" },
  { code: 0x000f, name: "KC_L", label: "L", category: "Basic" },
  { code: 0x0010, name: "KC_M", label: "M", category: "Basic" },
  { code: 0x0011, name: "KC_N", label: "N", category: "Basic" },
  { code: 0x0012, name: "KC_O", label: "O", category: "Basic" },
  { code: 0x0013, name: "KC_P", label: "P", category: "Basic" },
  { code: 0x0014, name: "KC_Q", label: "Q", category: "Basic" },
  { code: 0x0015, name: "KC_R", label: "R", category: "Basic" },
  { code: 0x0016, name: "KC_S", label: "S", category: "Basic" },
  { code: 0x0017, name: "KC_T", label: "T", category: "Basic" },
  { code: 0x0018, name: "KC_U", label: "U", category: "Basic" },
  { code: 0x0019, name: "KC_V", label: "V", category: "Basic" },
  { code: 0x001a, name: "KC_W", label: "W", category: "Basic" },
  { code: 0x001b, name: "KC_X", label: "X", category: "Basic" },
  { code: 0x001c, name: "KC_Y", label: "Y", category: "Basic" },
  { code: 0x001d, name: "KC_Z", label: "Z", category: "Basic" },
  { code: 0x001e, name: "KC_1", label: "1", category: "Basic" },
  { code: 0x001f, name: "KC_2", label: "2", category: "Basic" },
  { code: 0x0020, name: "KC_3", label: "3", category: "Basic" },
  { code: 0x0021, name: "KC_4", label: "4", category: "Basic" },
  { code: 0x0022, name: "KC_5", label: "5", category: "Basic" },
  { code: 0x0023, name: "KC_6", label: "6", category: "Basic" },
  { code: 0x0024, name: "KC_7", label: "7", category: "Basic" },
  { code: 0x0025, name: "KC_8", label: "8", category: "Basic" },
  { code: 0x0026, name: "KC_9", label: "9", category: "Basic" },
  { code: 0x0027, name: "KC_0", label: "0", category: "Basic" },
  { code: 0x0028, name: "KC_ENT", label: "Enter", category: "Basic" },
  { code: 0x0029, name: "KC_ESC", label: "Esc", category: "Basic" },
  { code: 0x002a, name: "KC_BSPC", label: "Bksp", category: "Basic" },
  { code: 0x002b, name: "KC_TAB", label: "Tab", category: "Basic" },
  { code: 0x002c, name: "KC_SPC", label: "Space", category: "Basic" },
  { code: 0x002d, name: "KC_MINS", label: "-", category: "Basic" },
  { code: 0x002e, name: "KC_EQL", label: "=", category: "Basic" },
  { code: 0x002f, name: "KC_LBRC", label: "[", category: "Basic" },
  { code: 0x0030, name: "KC_RBRC", label: "]", category: "Basic" },
  { code: 0x0031, name: "KC_BSLS", label: "\\", category: "Basic" },
  { code: 0x0033, name: "KC_SCLN", label: ";", category: "Basic" },
  { code: 0x0034, name: "KC_QUOT", label: "'", category: "Basic" },
  { code: 0x0035, name: "KC_GRV", label: "`", category: "Basic" },
  { code: 0x0036, name: "KC_COMM", label: ",", category: "Basic" },
  { code: 0x0037, name: "KC_DOT", label: ".", category: "Basic" },
  { code: 0x0038, name: "KC_SLSH", label: "/", category: "Basic" },
  { code: 0x0032, name: "KC_NUHS", label: "#\\", category: "Basic" },
  { code: 0x0039, name: "KC_CAPS", label: "Caps", category: "Basic" },
  { code: 0x004c, name: "KC_DEL", label: "Del", category: "Basic" },
  { code: 0x0064, name: "KC_NUBS", label: "§", category: "Basic" },

  // Modifiers
  { code: 0x00e0, name: "KC_LCTL", label: "LCtrl", category: "Modifiers" },
  { code: 0x00e1, name: "KC_LSFT", label: "LShift", category: "Modifiers" },
  { code: 0x00e2, name: "KC_LALT", label: "LAlt", category: "Modifiers" },
  { code: 0x00e3, name: "KC_LGUI", label: "LCmd", category: "Modifiers" },
  { code: 0x00e4, name: "KC_RCTL", label: "RCtrl", category: "Modifiers" },
  { code: 0x00e5, name: "KC_RSFT", label: "RShift", category: "Modifiers" },
  { code: 0x00e6, name: "KC_RALT", label: "RAlt", category: "Modifiers" },
  { code: 0x00e7, name: "KC_RGUI", label: "RCmd", category: "Modifiers" },

  // Navigation
  { code: 0x0046, name: "KC_PSCR", label: "PrtSc", category: "Navigation" },
  { code: 0x0047, name: "KC_SCRL", label: "ScrLk", category: "Navigation" },
  { code: 0x0048, name: "KC_PAUS", label: "Pause", category: "Navigation" },
  { code: 0x0049, name: "KC_INS", label: "Ins", category: "Navigation" },
  { code: 0x004a, name: "KC_HOME", label: "Home", category: "Navigation" },
  { code: 0x004b, name: "KC_PGUP", label: "PgUp", category: "Navigation" },
  { code: 0x004d, name: "KC_END", label: "End", category: "Navigation" },
  { code: 0x004e, name: "KC_PGDN", label: "PgDn", category: "Navigation" },
  { code: 0x004f, name: "KC_RGHT", label: "Right", category: "Navigation" },
  { code: 0x0050, name: "KC_LEFT", label: "Left", category: "Navigation" },
  { code: 0x0051, name: "KC_DOWN", label: "Down", category: "Navigation" },
  { code: 0x0052, name: "KC_UP", label: "Up", category: "Navigation" },

  // Numpad
  { code: 0x0053, name: "KC_NUM", label: "Num", category: "Numpad" },
  { code: 0x0054, name: "KC_PSLS", label: "KP /", category: "Numpad" },
  { code: 0x0055, name: "KC_PAST", label: "KP *", category: "Numpad" },
  { code: 0x0056, name: "KC_PMNS", label: "KP -", category: "Numpad" },
  { code: 0x0057, name: "KC_PPLS", label: "KP +", category: "Numpad" },
  { code: 0x0058, name: "KC_PENT", label: "KP Ent", category: "Numpad" },
  { code: 0x0059, name: "KC_P1", label: "KP 1", category: "Numpad" },
  { code: 0x005a, name: "KC_P2", label: "KP 2", category: "Numpad" },
  { code: 0x005b, name: "KC_P3", label: "KP 3", category: "Numpad" },
  { code: 0x005c, name: "KC_P4", label: "KP 4", category: "Numpad" },
  { code: 0x005d, name: "KC_P5", label: "KP 5", category: "Numpad" },
  { code: 0x005e, name: "KC_P6", label: "KP 6", category: "Numpad" },
  { code: 0x005f, name: "KC_P7", label: "KP 7", category: "Numpad" },
  { code: 0x0060, name: "KC_P8", label: "KP 8", category: "Numpad" },
  { code: 0x0061, name: "KC_P9", label: "KP 9", category: "Numpad" },
  { code: 0x0062, name: "KC_P0", label: "KP 0", category: "Numpad" },
  { code: 0x0063, name: "KC_PDOT", label: "KP .", category: "Numpad" },

  // F-Keys
  { code: 0x003a, name: "KC_F1", label: "F1", category: "F-Keys" },
  { code: 0x003b, name: "KC_F2", label: "F2", category: "F-Keys" },
  { code: 0x003c, name: "KC_F3", label: "F3", category: "F-Keys" },
  { code: 0x003d, name: "KC_F4", label: "F4", category: "F-Keys" },
  { code: 0x003e, name: "KC_F5", label: "F5", category: "F-Keys" },
  { code: 0x003f, name: "KC_F6", label: "F6", category: "F-Keys" },
  { code: 0x0040, name: "KC_F7", label: "F7", category: "F-Keys" },
  { code: 0x0041, name: "KC_F8", label: "F8", category: "F-Keys" },
  { code: 0x0042, name: "KC_F9", label: "F9", category: "F-Keys" },
  { code: 0x0043, name: "KC_F10", label: "F10", category: "F-Keys" },
  { code: 0x0044, name: "KC_F11", label: "F11", category: "F-Keys" },
  { code: 0x0045, name: "KC_F12", label: "F12", category: "F-Keys" },

  // System
  { code: 0x00a5, name: "KC_PWR", label: "Power", category: "Media" },
  { code: 0x00a6, name: "KC_SLEP", label: "Sleep", category: "Media" },
  { code: 0x00a7, name: "KC_WAKE", label: "Wake", category: "Media" },

  // Media
  { code: 0x00a8, name: "KC_MUTE", label: "Mute", category: "Media" },
  { code: 0x00a9, name: "KC_VOLU", label: "Vol+", category: "Media" },
  { code: 0x00aa, name: "KC_VOLD", label: "Vol-", category: "Media" },
  { code: 0x00ab, name: "KC_MNXT", label: "Next", category: "Media" },
  { code: 0x00ac, name: "KC_MPRV", label: "Prev", category: "Media" },
  { code: 0x00ad, name: "KC_MSTP", label: "Stop", category: "Media" },
  { code: 0x00ae, name: "KC_MPLY", label: "Play", category: "Media" },
  { code: 0x00bd, name: "KC_BRIU", label: "Bright+", category: "Media" },
  { code: 0x00be, name: "KC_BRID", label: "Bright-", category: "Media" },

  // macOS
  { code: 0x00c1, name: "KC_MCTL", label: "Mission Ctrl", category: "macOS" },
  { code: 0x00c2, name: "KC_LPAD", label: "Launchpad", category: "macOS" },

  // Layer
  { code: 0x5110, name: "MO(0)", label: "MO(0)", category: "Layer" },
  { code: 0x5111, name: "MO(1)", label: "MO(1)", category: "Layer" },
  { code: 0x5112, name: "MO(2)", label: "MO(2)", category: "Layer" },
  { code: 0x5113, name: "MO(3)", label: "MO(3)", category: "Layer" },
  { code: 0x5300, name: "TG(0)", label: "TG(0)", category: "Layer" },
  { code: 0x5301, name: "TG(1)", label: "TG(1)", category: "Layer" },
  { code: 0x5302, name: "TG(2)", label: "TG(2)", category: "Layer" },
  { code: 0x5303, name: "TG(3)", label: "TG(3)", category: "Layer" },

  // RGB
  { code: 0x5cc0, name: "RGB_TOG", label: "RGB Tog", category: "RGB" },
  { code: 0x5cc1, name: "RGB_MOD", label: "RGB Mod", category: "RGB" },
  { code: 0x5cc2, name: "RGB_RMOD", label: "RGB RMod", category: "RGB" },
  { code: 0x5cc3, name: "RGB_HUI", label: "Hue+", category: "RGB" },
  { code: 0x5cc4, name: "RGB_HUD", label: "Hue-", category: "RGB" },
  { code: 0x5cc5, name: "RGB_SAI", label: "Sat+", category: "RGB" },
  { code: 0x5cc6, name: "RGB_SAD", label: "Sat-", category: "RGB" },
  { code: 0x5cc7, name: "RGB_VAI", label: "Val+", category: "RGB" },
  { code: 0x5cc8, name: "RGB_VAD", label: "Val-", category: "RGB" },
  { code: 0x5cc9, name: "RGB_SPI", label: "Spd+", category: "RGB" },
  { code: 0x5cca, name: "RGB_SPD", label: "Spd-", category: "RGB" },

  // Custom EK21
  { code: 0x7e40, name: "MD_24G", label: "2.4G", category: "Custom" },
  { code: 0x7e41, name: "MD_BLE1", label: "BLE1", category: "Custom" },
  { code: 0x7e42, name: "MD_BLE2", label: "BLE2", category: "Custom" },
  { code: 0x7e43, name: "MD_BLE3", label: "BLE3", category: "Custom" },
  { code: 0x7e44, name: "MD_USB", label: "USB", category: "Custom" },
  { code: 0x7e45, name: "QK_BAT", label: "BAT", category: "Custom" },
  { code: 0x7e46, name: "QK_WLO", label: "WLO", category: "Custom" },
  { code: 0x7e47, name: "SIX_N", label: "SIX_N", category: "Custom" },
  { code: 0x7e48, name: "RGB_RTOG", label: "RTOG", category: "Custom" },
  {
    code: 0x7e49,
    name: "U_EE_CLR",
    label: "U_EE_CLR",
    category: "Custom",
  },
  { code: 0x7e4a, name: "QK_DEB", label: "QK_DEB", category: "Custom" },

  // Special
  { code: 0x0000, name: "KC_NO", label: "None", category: "Basic" },
  { code: 0x0001, name: "KC_TRNS", label: "Trans", category: "Basic" },
];

export function findKeycode(code: number): KeycodeEntry | undefined {
  return KEYCODES.find((k) => k.code === code);
}

export function searchKeycodes(query: string): KeycodeEntry[] {
  const q = query.toLowerCase();
  return KEYCODES.filter(
    (k) =>
      k.name.toLowerCase().includes(q) ||
      k.label.toLowerCase().includes(q) ||
      k.category.toLowerCase().includes(q)
  );
}
