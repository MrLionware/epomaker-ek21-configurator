import { useState, useCallback } from "react";
import type { MacroAction } from "../types/macros";
import {
  readMacros,
  writeMacros,
  getMacroCount,
  getMacroBufferSize,
} from "../lib/via-bridge";

export function useMacros() {
  const [macros, setMacros] = useState<MacroAction[][]>([]);
  const [macroCount, setMacroCount] = useState(0);
  const [bufferSize, setBufferSize] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const loadMacros = useCallback(async () => {
    setLoading(true);
    setError(null);
    setLastAction(null);
    try {
      const count = await getMacroCount();
      const size = await getMacroBufferSize();
      const data = await readMacros();
      setMacroCount(count);
      setBufferSize(size);
      setMacros(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const saveMacros = useCallback(
    async (updatedMacros: MacroAction[][]) => {
      setLoading(true);
      setError(null);
      setLastAction(null);
      try {
        const msg = await writeMacros(updatedMacros);
        setMacros(updatedMacros);
        setLastAction(msg);
      } catch (e) {
        setError(String(e));
        console.error("write_macros failed:", e);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const updateMacro = useCallback(
    (index: number, actions: MacroAction[]) => {
      setMacros((prev) => {
        const next = [...prev];
        next[index] = actions;
        return next;
      });
    },
    []
  );

  return {
    macros,
    macroCount,
    bufferSize,
    loading,
    error,
    lastAction,
    loadMacros,
    saveMacros,
    updateMacro,
    clearError: () => setError(null),
  };
}
