import { useState, useCallback, useRef, useEffect } from "react";
import type { LightingState } from "../lib/via-bridge";
import {
  getLighting,
  setBrightness as setBrightnessApi,
  setEffect as setEffectApi,
  setEffectSpeed as setEffectSpeedApi,
  setColor as setColorApi,
} from "../lib/via-bridge";

export function useLighting() {
  const [lighting, setLighting] = useState<LightingState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  type LightingWrite = "brightness" | "effect" | "effectSpeed" | "color";
  const debounceTimers = useRef<
    Partial<Record<LightingWrite, ReturnType<typeof setTimeout>>>
  >({});

  const clearDebounce = useCallback((key: LightingWrite) => {
    const timer = debounceTimers.current[key];
    if (timer) {
      clearTimeout(timer);
      delete debounceTimers.current[key];
    }
  }, []);

  useEffect(
    () => () => {
      for (const timer of Object.values(debounceTimers.current)) {
        if (timer) {
          clearTimeout(timer);
        }
      }
      debounceTimers.current = {};
    },
    []
  );

  const loadLighting = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const state = await getLighting();
      setLighting(state);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedSet = useCallback(
    (key: LightingWrite, fn: () => Promise<void>) => {
      clearDebounce(key);
      debounceTimers.current[key] = setTimeout(async () => {
        try {
          await fn();
        } catch (e) {
          setError(String(e));
        } finally {
          delete debounceTimers.current[key];
        }
      }, 100);
    },
    [clearDebounce]
  );

  const setBrightness = useCallback(
    (value: number) => {
      setLighting((prev) => (prev ? { ...prev, brightness: value } : prev));
      debouncedSet("brightness", () => setBrightnessApi(value));
    },
    [debouncedSet]
  );

  const setEffect = useCallback(
    (value: number) => {
      setLighting((prev) => (prev ? { ...prev, effect: value } : prev));
      debouncedSet("effect", () => setEffectApi(value));
    },
    [debouncedSet]
  );

  const setEffectSpeed = useCallback(
    (value: number) => {
      setLighting((prev) =>
        prev ? { ...prev, effect_speed: value } : prev
      );
      debouncedSet("effectSpeed", () => setEffectSpeedApi(value));
    },
    [debouncedSet]
  );

  const setColor = useCallback(
    (hue: number, sat: number) => {
      setLighting((prev) =>
        prev ? { ...prev, color_hue: hue, color_sat: sat } : prev
      );
      debouncedSet("color", () => setColorApi(hue, sat));
    },
    [debouncedSet]
  );

  return {
    lighting,
    loading,
    error,
    loadLighting,
    setBrightness,
    setEffect,
    setEffectSpeed,
    setColor,
  };
}
