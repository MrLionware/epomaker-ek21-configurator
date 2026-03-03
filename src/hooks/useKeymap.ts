import { useState, useCallback } from "react";
import type { KeymapData, EncoderData } from "../types/keymap";
import {
  readKeymap,
  setKeycode as setKeycodeApi,
  getEncoder,
  setEncoder as setEncoderApi,
} from "../lib/via-bridge";

export function useKeymap() {
  const [keymapData, setKeymapData] = useState<KeymapData | null>(null);
  const [encoderData, setEncoderData] = useState<
    Record<number, EncoderData>
  >({});
  const [activeLayer, setActiveLayer] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const loadKeymap = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await readKeymap();
      setKeymapData(data);

      // Load encoder data for all layers
      const encData: Record<number, EncoderData> = {};
      for (let i = 0; i < data.layers; i++) {
        encData[i] = await getEncoder(i);
      }
      setEncoderData(encData);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const setKeycode = useCallback(
    async (layer: number, row: number, col: number, keycode: number) => {
      setError(null);
      setLastAction(null);
      const hex = "0x" + keycode.toString(16).toUpperCase().padStart(4, "0");
      console.log(`set_keycode: layer=${layer} row=${row} col=${col} keycode=${hex}`);
      try {
        const label = await setKeycodeApi(layer, row, col, keycode);
        setKeymapData((prev) => {
          if (!prev) return prev;
          const newKeymap = structuredClone(prev);
          newKeymap.keymap[layer][row][col] = { code: keycode, label };
          return newKeymap;
        });
        setLastAction(`Verified: (${row},${col}) = ${label} [${hex}]`);
      } catch (e) {
        const msg = String(e);
        setError(msg);
        console.error("set_keycode failed:", msg);
      }
    },
    []
  );

  const setEncoderKeycode = useCallback(
    async (layer: number, clockwise: boolean, keycode: number) => {
      setError(null);
      setLastAction(null);
      try {
        const label = await setEncoderApi(layer, clockwise, keycode);
        setEncoderData((prev) => {
          const newData = { ...prev };
          const current = newData[layer] || {
            clockwise_code: 0,
            clockwise_label: "",
            counter_clockwise_code: 0,
            counter_clockwise_label: "",
          };
          if (clockwise) {
            newData[layer] = {
              ...current,
              clockwise_code: keycode,
              clockwise_label: label,
            };
          } else {
            newData[layer] = {
              ...current,
              counter_clockwise_code: keycode,
              counter_clockwise_label: label,
            };
          }
          return newData;
        });
        setLastAction(
          `Set encoder ${clockwise ? "CW" : "CCW"} to ${label}`
        );
      } catch (e) {
        const msg = String(e);
        setError(msg);
        console.error("set_encoder failed:", msg);
      }
    },
    []
  );

  const getKeycodeAt = useCallback(
    (layer: number, row: number, col: number) => {
      return keymapData?.keymap[layer]?.[row]?.[col] ?? null;
    },
    [keymapData]
  );

  return {
    keymapData,
    encoderData,
    activeLayer,
    setActiveLayer,
    loading,
    error,
    lastAction,
    loadKeymap,
    setKeycode,
    setEncoderKeycode,
    getKeycodeAt,
    clearError: () => setError(null),
  };
}
