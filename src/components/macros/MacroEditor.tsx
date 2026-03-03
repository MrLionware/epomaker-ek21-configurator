import { useState } from "react";
import { MacroActionCard } from "./MacroAction";
import { KEYCODES } from "../../lib/keycodes";
import type { MacroAction } from "../../types/macros";

interface MacroEditorProps {
  macros: MacroAction[][];
  macroCount: number;
  bufferSize: number;
  onUpdateMacro: (index: number, actions: MacroAction[]) => void;
  onSave: () => void;
  loading: boolean;
  connected: boolean;
  error: string | null;
  lastAction: string | null;
  onClearError: () => void;
}

export function MacroEditor({
  macros,
  macroCount,
  bufferSize,
  onUpdateMacro,
  onSave,
  loading,
  connected,
  error,
  lastAction,
  onClearError,
}: MacroEditorProps) {
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [clipboard, setClipboard] = useState<MacroAction[] | null>(null);

  if (!connected) {
    return (
      <div className="text-[var(--text-secondary)] text-center py-8">
        Connect your keyboard to edit macros.
      </div>
    );
  }

  const currentActions = macros[selectedSlot] ?? [];

  const addAction = (type: MacroAction["type"]) => {
    const newAction: MacroAction =
      type === "Delay" ? { type: "Delay", ms: 100 } : { type, keycode: 0x04 };
    onUpdateMacro(selectedSlot, [...currentActions, newAction]);
  };

  const removeAction = (idx: number) => {
    const next = currentActions.filter((_, i) => i !== idx);
    onUpdateMacro(selectedSlot, next);
  };

  const updateAction = (idx: number, action: MacroAction) => {
    const next = [...currentActions];
    next[idx] = action;
    onUpdateMacro(selectedSlot, next);
  };

  const moveAction = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= currentActions.length) return;
    const next = [...currentActions];
    [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
    onUpdateMacro(selectedSlot, next);
  };

  // Estimate buffer usage (QMK format: 3 bytes per tap/down/up, 3+digits+1 for delay)
  const estimateBytes = macros.reduce((total, actions) => {
    return (
      total +
      actions.reduce((sum, a) => {
        if (a.type === "Delay") return sum + 3 + a.ms.toString().length;
        return sum + 3; // SS_QMK_PREFIX + action_type + keycode
      }, 0) +
      1 // terminator
    );
  }, 0);

  return (
    <div className="flex gap-4 h-full">
      {/* Macro slot list */}
      <div className="w-32 shrink-0">
        <h3 className="text-sm font-semibold mb-2">Macro Slots</h3>
        <div className="flex flex-col gap-1 max-h-96 overflow-y-auto">
          {Array.from({ length: macroCount }, (_, i) => (
            <button
              key={i}
              onClick={() => setSelectedSlot(i)}
              className={`px-3 py-1.5 rounded text-xs text-left ${
                selectedSlot === i
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-white/5"
              }`}
            >
              M{i}
              {macros[i]?.length > 0 && (
                <span className="ml-1 opacity-60">
                  ({macros[i].length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Action editor */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Macro {selectedSlot}</h3>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--text-secondary)]">
              {estimateBytes}/{bufferSize} bytes
            </span>
            <button
              onClick={onSave}
              disabled={loading}
              className="px-4 py-1 bg-[var(--accent)] text-white rounded text-xs hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save All"}
            </button>
          </div>
        </div>

        {/* Status messages */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 mb-3 flex items-center justify-between">
            <span className="text-red-400 text-sm">{error}</span>
            <button
              onClick={onClearError}
              className="text-red-400 hover:text-red-300 text-sm ml-4"
            >
              Dismiss
            </button>
          </div>
        )}
        {lastAction && !error && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg px-4 py-2 mb-3">
            <span className="text-green-400 text-sm">{lastAction}</span>
          </div>
        )}

        {/* Add action buttons + copy/paste */}
        <div className="flex gap-1 mb-3 flex-wrap">
          {(["Tap", "Down", "Up", "Delay"] as MacroAction["type"][]).map(
            (type) => (
              <button
                key={type}
                onClick={() => addAction(type)}
                className="px-3 py-1 bg-[var(--bg-card)] hover:bg-white/10 text-[var(--text-secondary)] rounded text-xs"
              >
                + {type}
              </button>
            )
          )}
          <div className="w-px bg-white/10 mx-1" />
          <button
            onClick={() => setClipboard(currentActions.map((a) => ({ ...a })))}
            disabled={currentActions.length === 0}
            className="px-3 py-1 bg-[var(--bg-card)] hover:bg-white/10 text-[var(--text-secondary)] rounded text-xs disabled:opacity-30"
          >
            Copy
          </button>
          <button
            onClick={() => {
              if (clipboard) {
                onUpdateMacro(selectedSlot, clipboard.map((a) => ({ ...a })));
              }
            }}
            disabled={!clipboard}
            className="px-3 py-1 bg-[var(--bg-card)] hover:bg-white/10 text-[var(--text-secondary)] rounded text-xs disabled:opacity-30"
          >
            Paste
          </button>
        </div>

        {/* Action sequence */}
        <div className="flex-1 overflow-y-auto space-y-1">
          {currentActions.length === 0 ? (
            <div className="text-[var(--text-secondary)] text-xs text-center py-4">
              No actions. Add tap, key down, key up, or delay actions.
            </div>
          ) : (
            currentActions.map((action, i) => (
              <MacroActionCard
                key={i}
                action={action}
                index={i}
                onUpdate={(a) => updateAction(i, a)}
                onRemove={() => removeAction(i)}
                onMoveUp={() => moveAction(i, -1)}
                onMoveDown={() => moveAction(i, 1)}
                keycodes={KEYCODES}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
