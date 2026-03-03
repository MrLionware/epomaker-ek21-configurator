import { invoke } from "@tauri-apps/api/core";
import type { DeviceConnectionInfo } from "../types/device";
import type { KeymapData, EncoderData } from "../types/keymap";
import type { MacroAction } from "../types/macros";

// Device commands
export const connectDevice = () =>
  invoke<DeviceConnectionInfo>("connect_device");

export const disconnectDevice = () => invoke<void>("disconnect_device");

export const getDeviceInfo = () =>
  invoke<DeviceConnectionInfo>("get_device_info");

export const checkConnection = () => invoke<boolean>("check_connection");

// Keymap commands
export const readKeymap = () => invoke<KeymapData>("read_keymap");

export const getLayerCount = () => invoke<number>("get_layer_count");

export const setKeycode = (
  layer: number,
  row: number,
  col: number,
  keycode: number
) => invoke<string>("set_keycode", { layer, row, col, keycode });

// Encoder commands
export const getEncoder = (layer: number) =>
  invoke<EncoderData>("get_encoder", { layer });

export const setEncoder = (
  layer: number,
  clockwise: boolean,
  keycode: number
) => invoke<string>("set_encoder", { layer, clockwise, keycode });

// Macro commands
export const getMacroCount = () => invoke<number>("get_macro_count");

export const getMacroBufferSize = () =>
  invoke<number>("get_macro_buffer_size");

export const readMacros = () => invoke<MacroAction[][]>("read_macros");

export const writeMacros = (macros: MacroAction[][]) =>
  invoke<string>("write_macros", { macros });

// Lighting commands
export interface LightingState {
  brightness: number;
  effect: number;
  effect_speed: number;
  color_hue: number;
  color_sat: number;
}

export const getLighting = () => invoke<LightingState>("get_lighting");

export const setBrightness = (value: number) =>
  invoke<void>("set_brightness", { value });

export const setEffect = (value: number) =>
  invoke<void>("set_effect", { value });

export const setEffectSpeed = (value: number) =>
  invoke<void>("set_effect_speed", { value });

export const setColor = (hue: number, sat: number) =>
  invoke<void>("set_color", { hue, sat });
