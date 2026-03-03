import { useState } from "react";

interface MacroAssignProps {
  currentCode: number;
  onSelect: (keycode: number) => void;
}

const MACRO_BASE = 0x7700;

export function MacroAssign({ currentCode, onSelect }: MacroAssignProps) {
  const currentMacro =
    currentCode >= MACRO_BASE && currentCode < MACRO_BASE + 16
      ? currentCode - MACRO_BASE
      : -1;

  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const activeSlot = selectedSlot ?? currentMacro;
  // Only "Applied" if the current code is actually a macro keycode
  const isMacroDomain = currentMacro >= 0;
  const isApplied = isMacroDomain && activeSlot === currentMacro;

  return (
    <div className="flex flex-col gap-2">
      <div className="text-xs text-[var(--text-secondary)]">
        Assign a macro slot to this key. Edit macros in the Macros tab.
      </div>
      <div className="grid grid-cols-4 gap-1">
        {Array.from({ length: 16 }, (_, i) => (
          <button
            key={i}
            onClick={() => setSelectedSlot(i)}
            className={`px-2 py-2 rounded text-xs text-center ${
              activeSlot === i
                ? "bg-[var(--accent)] text-white ring-1 ring-white/40"
                : "bg-black/20 hover:bg-[var(--accent)] hover:text-white"
            }`}
          >
            M{i}
          </button>
        ))}
      </div>
      <button
        disabled={isApplied || selectedSlot === null || activeSlot === currentMacro}
        onClick={() => {
          if (activeSlot >= 0) {
            onSelect(MACRO_BASE + activeSlot);
          }
        }}
        className={`w-full py-1.5 rounded text-xs font-medium ${
          isApplied
            ? "bg-[var(--accent)] opacity-50 text-white cursor-default"
            : "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-40"
        }`}
      >
        {isApplied ? "Applied" : "Apply"}
      </button>
    </div>
  );
}
