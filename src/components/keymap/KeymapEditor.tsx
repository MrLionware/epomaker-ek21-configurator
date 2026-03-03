import { useState, useEffect } from "react";
import { KeyPicker } from "./KeyPicker";
import { ComboBuilder } from "./ComboBuilder";
import { MacroAssign } from "./MacroAssign";
import type { PhysicalKey } from "../../lib/layout";
import type { KeymapData, EncoderData } from "../../types/keymap";

type EditorTab = "single" | "combo" | "macro";

function detectTab(code: number): EditorTab {
  if (code >= 0x0100 && code <= 0x1fff) return "combo";
  if (code >= 0x7700 && code < 0x7710) return "macro";
  return "single";
}

interface KeymapEditorProps {
  selectedKey: PhysicalKey;
  activeLayer: number;
  keymapData: KeymapData | null;
  encoderData: Record<number, EncoderData>;
  onSetKeycode: (
    layer: number,
    row: number,
    col: number,
    keycode: number
  ) => void;
  onSetEncoder: (
    layer: number,
    clockwise: boolean,
    keycode: number
  ) => void;
  onClose: () => void;
}

export function KeymapEditor({
  selectedKey,
  activeLayer,
  keymapData,
  encoderData,
  onSetKeycode,
  onSetEncoder,
  onClose,
}: KeymapEditorProps) {
  const [tab, setTab] = useState<EditorTab>("single");
  const [encoderDirection, setEncoderDirection] = useState<"cw" | "ccw">("cw");

  const currentCode = selectedKey.isEncoder
    ? encoderDirection === "cw"
      ? encoderData[activeLayer]?.clockwise_code ?? 0
      : encoderData[activeLayer]?.counter_clockwise_code ?? 0
    : keymapData?.keymap[activeLayer]?.[selectedKey.row]?.[selectedKey.col]
        ?.code ?? 0;

  const currentLabel = selectedKey.isEncoder
    ? encoderDirection === "cw"
      ? encoderData[activeLayer]?.clockwise_label ?? ""
      : encoderData[activeLayer]?.counter_clockwise_label ?? ""
    : keymapData?.keymap[activeLayer]?.[selectedKey.row]?.[selectedKey.col]
        ?.label ?? "";

  // Auto-switch to the right tab when selecting a key
  useEffect(() => {
    setTab(detectTab(currentCode));
  }, [selectedKey, currentCode]);

  const handleKeycodeSelect = (keycode: number) => {
    if (selectedKey.isEncoder) {
      onSetEncoder(activeLayer, encoderDirection === "cw", keycode);
    } else {
      onSetKeycode(activeLayer, selectedKey.row, selectedKey.col, keycode);
    }
  };

  return (
    <div className="bg-[var(--bg-card)] rounded-lg p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">
          {selectedKey.isEncoder ? "Encoder" : `Key (${selectedKey.row},${selectedKey.col})`}
        </h3>
        <button
          onClick={onClose}
          className="text-[var(--text-secondary)] hover:text-white text-lg leading-none"
        >
          ×
        </button>
      </div>

      {/* Current assignment */}
      <div className="bg-black/20 rounded px-3 py-2 mb-3 text-center">
        <div className="text-xs text-[var(--text-secondary)]">Current</div>
        <div className="font-mono text-sm">{currentLabel || "None"}</div>
        <div className="text-xs text-[var(--text-secondary)]">
          0x{currentCode.toString(16).toUpperCase().padStart(4, "0")}
        </div>
      </div>

      {/* Encoder direction selector */}
      {selectedKey.isEncoder && (
        <div className="flex gap-1 mb-3">
          <button
            onClick={() => setEncoderDirection("ccw")}
            className={`flex-1 px-2 py-1 rounded text-xs ${
              encoderDirection === "ccw"
                ? "bg-[var(--accent)] text-white"
                : "bg-black/20 text-[var(--text-secondary)]"
            }`}
          >
            Counter-CW
          </button>
          <button
            onClick={() => setEncoderDirection("cw")}
            className={`flex-1 px-2 py-1 rounded text-xs ${
              encoderDirection === "cw"
                ? "bg-[var(--accent)] text-white"
                : "bg-black/20 text-[var(--text-secondary)]"
            }`}
          >
            Clockwise
          </button>
        </div>
      )}

      {/* Tab selector */}
      <div className="flex gap-1 mb-3">
        {(["single", "combo", "macro"] as EditorTab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 px-2 py-1 rounded text-xs capitalize ${
              tab === t
                ? "bg-[var(--accent)] text-white"
                : "bg-black/20 text-[var(--text-secondary)] hover:bg-white/5"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {tab === "single" && (
          <KeyPicker currentCode={currentCode} onSelect={handleKeycodeSelect} />
        )}
        {tab === "combo" && (
          <ComboBuilder currentCode={currentCode} onSelect={handleKeycodeSelect} />
        )}
        {tab === "macro" && (
          <MacroAssign currentCode={currentCode} onSelect={handleKeycodeSelect} />
        )}
      </div>
    </div>
  );
}
