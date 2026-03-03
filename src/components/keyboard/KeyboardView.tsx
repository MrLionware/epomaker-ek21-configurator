import { KeyCap } from "./KeyCap";
import { EncoderKnob } from "./EncoderKnob";
import {
  EK21_LAYOUT,
  LAYOUT_WIDTH,
  LAYOUT_HEIGHT,
  KEY_UNIT,
  KEY_GAP,
} from "../../lib/layout";
import type { PhysicalKey } from "../../lib/layout";
import type { KeymapData, EncoderData } from "../../types/keymap";

interface KeyboardViewProps {
  keymapData: KeymapData | null;
  encoderData: Record<number, EncoderData>;
  activeLayer: number;
  selectedKey: PhysicalKey | null;
  onKeySelect: (key: PhysicalKey | null) => void;
}

export function KeyboardView({
  keymapData,
  encoderData,
  activeLayer,
  selectedKey,
  onKeySelect,
}: KeyboardViewProps) {
  const padding = 0.2;
  const viewBox = `${-padding} ${-padding} ${LAYOUT_WIDTH + padding * 2} ${LAYOUT_HEIGHT + padding * 2}`;

  const getKeyLabel = (key: PhysicalKey): string => {
    if (key.isEncoder) {
      const enc = encoderData[activeLayer];
      if (enc) {
        return `${enc.counter_clockwise_label} ↺ ${enc.clockwise_label}`;
      }
      return key.label;
    }

    if (keymapData) {
      const entry = keymapData.keymap[activeLayer]?.[key.row]?.[key.col];
      if (entry) return entry.label;
    }
    return key.label;
  };

  return (
    <svg
      viewBox={viewBox}
      className="w-full max-w-md"
      style={{ maxHeight: "calc(100vh - 200px)" }}
    >
      {EK21_LAYOUT.map((key) => {
        const isSelected = selectedKey?.id === key.id;
        const label = getKeyLabel(key);

        if (key.isEncoder) {
          return (
            <EncoderKnob
              key={key.id}
              physicalKey={key}
              label={label}
              isSelected={isSelected}
              onClick={() =>
                onKeySelect(isSelected ? null : key)
              }
            />
          );
        }

        return (
          <KeyCap
            key={key.id}
            physicalKey={key}
            label={label}
            isSelected={isSelected}
            onClick={() =>
              onKeySelect(isSelected ? null : key)
            }
            unit={KEY_UNIT}
            gap={KEY_GAP}
          />
        );
      })}
    </svg>
  );
}
