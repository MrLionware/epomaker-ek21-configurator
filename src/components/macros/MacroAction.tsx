import { useState } from "react";
import type { MacroAction } from "../../types/macros";
import type { KeycodeEntry } from "../../lib/keycodes";

interface MacroActionCardProps {
  action: MacroAction;
  index: number;
  onUpdate: (action: MacroAction) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  keycodes: KeycodeEntry[];
}

export function MacroActionCard({
  action,
  index,
  onUpdate,
  onRemove,
  onMoveUp,
  onMoveDown,
  keycodes,
}: MacroActionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCode, setSelectedCode] = useState<number | null>(null);

  const typeColors: Record<string, string> = {
    Tap: "bg-blue-500/20 text-blue-300",
    Down: "bg-green-500/20 text-green-300",
    Up: "bg-red-500/20 text-red-300",
    Delay: "bg-yellow-500/20 text-yellow-300",
  };

  const getKeyLabel = (keycode: number) => {
    const kc = keycodes.find((k) => k.code === keycode);
    return kc?.label ?? `0x${keycode.toString(16)}`;
  };

  // Show basic keys + modifiers for macro actions
  const basicKeycodes = keycodes.filter(
    (k) =>
      (k.category === "Basic" || k.category === "Modifiers") &&
      k.code <= 0xff &&
      k.code > 0
  );

  const filteredKeycodes = search
    ? basicKeycodes.filter(
        (k) =>
          k.label.toLowerCase().includes(search.toLowerCase()) ||
          k.name.toLowerCase().includes(search.toLowerCase())
      )
    : basicKeycodes;

  const showPicker = expanded && action.type !== "Delay";
  const currentCode = action.type !== "Delay" ? action.keycode : 0;
  const activeCode = selectedCode ?? currentCode;
  const isApplied = activeCode === currentCode;

  return (
    <div className="bg-[var(--bg-card)] rounded overflow-hidden">
      {/* Action header row */}
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <span className="text-xs text-[var(--text-secondary)] w-4">
          {index + 1}
        </span>

        <span
          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${typeColors[action.type]}`}
        >
          {action.type}
        </span>

        {action.type === "Delay" ? (
          <>
            <input
              type="number"
              value={action.ms}
              onChange={(e) =>
                onUpdate({
                  type: "Delay",
                  ms: Math.max(0, Math.min(9999, Number(e.target.value))),
                })
              }
              className="w-16 px-2 py-0.5 bg-black/20 rounded text-xs text-white outline-none"
              min={0}
              max={9999}
            />
            <span className="text-[10px] text-[var(--text-secondary)]">ms</span>
          </>
        ) : (
          <button
            onClick={() => setExpanded(!expanded)}
            className={`px-2 py-0.5 rounded text-xs w-full text-left ${
              expanded
                ? "bg-[var(--accent)] text-white"
                : "bg-black/20 text-white hover:bg-white/10"
            }`}
          >
            {getKeyLabel(action.keycode)}
            <span className="float-right text-[var(--text-secondary)]">
              {expanded ? "▲" : "▼"}
            </span>
          </button>
        )}

        <div className="flex gap-0.5 ml-auto shrink-0">
          <button
            onClick={onMoveUp}
            className="text-[var(--text-secondary)] hover:text-white text-xs px-1"
          >
            ↑
          </button>
          <button
            onClick={onMoveDown}
            className="text-[var(--text-secondary)] hover:text-white text-xs px-1"
          >
            ↓
          </button>
          <button
            onClick={onRemove}
            className="text-[var(--danger)] hover:text-red-300 text-xs px-1"
          >
            ×
          </button>
        </div>
      </div>

      {/* Inline key picker */}
      {showPicker && (
        <div className="px-2 pb-2 border-t border-white/5 pt-2">
          <input
            type="text"
            placeholder="Search keys..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-2 py-1 bg-black/20 rounded text-xs text-white placeholder:text-[var(--text-secondary)] outline-none focus:ring-1 focus:ring-[var(--accent)] mb-1.5"
            autoFocus
          />
          <div className="grid grid-cols-6 gap-0.5 max-h-32 overflow-y-auto">
            {filteredKeycodes.map((kc) => (
              <button
                key={kc.code}
                onClick={() => setSelectedCode(kc.code)}
                className={`px-1 py-1 rounded text-[10px] text-center truncate ${
                  kc.code === activeCode
                    ? "bg-[var(--accent)] text-white ring-1 ring-white/40"
                    : "bg-black/20 hover:bg-[var(--accent)] hover:text-white"
                }`}
                title={kc.name}
              >
                {kc.label}
              </button>
            ))}
          </div>
          <button
            disabled={isApplied}
            onClick={() => {
              onUpdate({ ...action, keycode: activeCode });
              setSelectedCode(null);
            }}
            className={`mt-2 w-full py-1 rounded text-xs font-medium ${
              isApplied
                ? "bg-[var(--accent)] opacity-50 text-white cursor-default"
                : "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
            }`}
          >
            {isApplied ? "Applied" : "Apply"}
          </button>
        </div>
      )}
    </div>
  );
}
