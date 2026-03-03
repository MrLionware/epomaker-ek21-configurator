import { useState, useCallback, useEffect } from "react";
import { KEYCODES } from "../../lib/keycodes";

interface ComboBuilderProps {
  currentCode: number;
  onSelect: (keycode: number) => void;
}

const MODIFIERS = [
  { name: "Ctrl", bit: 0x01, label: "⌃" },
  { name: "Shift", bit: 0x02, label: "⇧" },
  { name: "Alt", bit: 0x04, label: "⌥" },
  { name: "Cmd", bit: 0x08, label: "⌘" },
];

function parseCombo(code: number): { mods: number; base: number } {
  if (code >= 0x0100 && code <= 0x1fff) {
    return { mods: (code >> 8) & 0x1f, base: code & 0xff };
  }
  return { mods: 0, base: 0 };
}

export function ComboBuilder({ currentCode, onSelect }: ComboBuilderProps) {
  const parsed = parseCombo(currentCode);
  const [mods, setMods] = useState(parsed.mods);
  const [baseKey, setBaseKey] = useState(parsed.base);
  const [search, setSearch] = useState("");

  // Update when a different key is selected
  useEffect(() => {
    const p = parseCombo(currentCode);
    setMods(p.mods);
    setBaseKey(p.base);
  }, [currentCode]);

  const toggleMod = useCallback((bit: number) => {
    setMods((prev) => prev ^ bit);
  }, []);

  const apply = useCallback(() => {
    if (mods === 0 || baseKey === 0) return;
    // QMK modifier+key combo: (mods << 8) | keycode
    const combo = (mods << 8) | (baseKey & 0xff);
    onSelect(combo);
  }, [mods, baseKey, onSelect]);

  const newCombo = mods > 0 && baseKey > 0 ? (mods << 8) | (baseKey & 0xff) : 0;
  // Only "Applied" if the current code is actually a combo
  const isComboDomain = currentCode >= 0x0100 && currentCode <= 0x1fff;

  const basicKeys = KEYCODES.filter(
    (k) => k.category === "Basic" && k.code > 0x0003 && k.code < 0x00e0
  );

  const filteredKeys = search
    ? basicKeys.filter(
        (k) =>
          k.label.toLowerCase().includes(search.toLowerCase()) ||
          k.name.toLowerCase().includes(search.toLowerCase())
      )
    : basicKeys;

  return (
    <div className="flex flex-col gap-3">
      {/* Modifier checkboxes */}
      <div>
        <div className="text-xs text-[var(--text-secondary)] mb-1.5">
          Modifiers
        </div>
        <div className="flex gap-1.5">
          {MODIFIERS.map((mod) => (
            <button
              key={mod.name}
              onClick={() => toggleMod(mod.bit)}
              className={`flex-1 px-2 py-1.5 rounded text-xs font-medium ${
                mods & mod.bit
                  ? "bg-[var(--accent)] text-white"
                  : "bg-black/20 text-[var(--text-secondary)] hover:bg-white/5"
              }`}
            >
              {mod.label} {mod.name}
            </button>
          ))}
        </div>
      </div>

      {/* Base key selection */}
      <div>
        <div className="text-xs text-[var(--text-secondary)] mb-1.5">
          Base Key
        </div>
        <input
          type="text"
          placeholder="Filter keys..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-1.5 bg-black/20 rounded text-sm text-white placeholder:text-[var(--text-secondary)] outline-none focus:ring-1 focus:ring-[var(--accent)] mb-2"
        />
        <div className="grid grid-cols-4 gap-1 max-h-40 overflow-y-auto">
          {filteredKeys.map((kc) => (
            <button
              key={kc.code}
              onClick={() => setBaseKey(kc.code)}
              className={`px-1 py-1 rounded text-[11px] text-center transition-colors ${
                baseKey === kc.code
                  ? "bg-[var(--accent)] text-white ring-1 ring-white/40"
                  : "bg-black/20 text-[var(--text-secondary)] hover:bg-white/10"
              }`}
            >
              {kc.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="text-xs text-[var(--text-secondary)]">
        {mods === 0
          ? "Select modifiers"
          : MODIFIERS.filter((m) => mods & m.bit)
              .map((m) => m.label)
              .join("+")}
        {baseKey > 0
          ? ` + ${KEYCODES.find((k) => k.code === baseKey)?.label ?? "?"}`
          : ""}
      </div>

      {/* Apply button */}
      <button
        onClick={apply}
        disabled={mods === 0 || baseKey === 0 || (isComboDomain && newCombo === currentCode)}
        className={`w-full py-1.5 rounded text-xs font-medium ${
          isComboDomain && newCombo === currentCode
            ? "bg-[var(--accent)] opacity-50 text-white cursor-default"
            : "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-40"
        }`}
      >
        {isComboDomain && newCombo === currentCode ? "Applied" : "Apply"}
      </button>
    </div>
  );
}
