import { ColorPicker } from "./ColorPicker";
import type { LightingState } from "../../lib/via-bridge";

const RGB_EFFECTS = [
  { value: 0, label: "None" },
  { value: 1, label: "Solid Color" },
  { value: 2, label: "Alphas Mods" },
  { value: 3, label: "Gradient Up Down" },
  { value: 4, label: "Gradient Left Right" },
  { value: 5, label: "Breathing" },
  { value: 6, label: "Band Sat" },
  { value: 7, label: "Band Val" },
  { value: 8, label: "Band Pinwheel Sat" },
  { value: 9, label: "Band Pinwheel Val" },
  { value: 10, label: "Band Spiral Sat" },
  { value: 11, label: "Band Spiral Val" },
  { value: 12, label: "Cycle All" },
  { value: 13, label: "Cycle Left Right" },
  { value: 14, label: "Cycle Up Down" },
  { value: 15, label: "Cycle Out In" },
  { value: 16, label: "Cycle Out In Dual" },
  { value: 17, label: "Rainbow Moving Chevron" },
  { value: 18, label: "Cycle Pinwheel" },
  { value: 19, label: "Cycle Spiral" },
  { value: 20, label: "Dual Beacon" },
  { value: 21, label: "Rainbow Beacon" },
  { value: 22, label: "Rainbow Pinwheels" },
  { value: 23, label: "Flower Blooming" },
  { value: 24, label: "Raindrops" },
  { value: 25, label: "Jellybean Raindrops" },
  { value: 26, label: "Hue Breathing" },
  { value: 27, label: "Hue Pendulum" },
  { value: 28, label: "Hue Wave" },
  { value: 29, label: "Pixel Flow" },
  { value: 30, label: "Digital Rain" },
  { value: 31, label: "Solid Reactive" },
  { value: 32, label: "Solid Reactive Wide" },
  { value: 33, label: "Solid Reactive Multiwide" },
  { value: 34, label: "Solid Reactive Cross" },
  { value: 35, label: "Solid Reactive Multicross" },
  { value: 36, label: "Solid Reactive Nexus" },
  { value: 37, label: "Solid Reactive Multinexus" },
  { value: 38, label: "Splash" },
  { value: 39, label: "Multisplash" },
  { value: 40, label: "Solid Splash" },
  { value: 41, label: "Solid Multisplash" },
  { value: 42, label: "Starlight" },
  { value: 43, label: "Starlight Dual Hue" },
  { value: 44, label: "Starlight Dual Sat" },
  { value: 45, label: "Riverflow" },
];

// Effects that don't support color picker (from VIA showIf rules)
const NO_COLOR_EFFECTS = [0, 24, 28, 29, 32];

interface LightingPanelProps {
  lighting: LightingState | null;
  onSetBrightness: (value: number) => void;
  onSetEffect: (value: number) => void;
  onSetEffectSpeed: (value: number) => void;
  onSetColor: (hue: number, sat: number) => void;
  connected: boolean;
}

export function LightingPanel({
  lighting,
  onSetBrightness,
  onSetEffect,
  onSetEffectSpeed,
  onSetColor,
  connected,
}: LightingPanelProps) {
  if (!connected) {
    return (
      <div className="text-[var(--text-secondary)] text-center py-8">
        Connect your keyboard to adjust lighting.
      </div>
    );
  }

  if (!lighting) {
    return (
      <div className="text-[var(--text-secondary)] text-center py-8">
        Loading lighting settings...
      </div>
    );
  }

  const showSpeed = lighting.effect !== 0;
  const showColor = !NO_COLOR_EFFECTS.includes(lighting.effect);

  return (
    <div className="max-w-md space-y-6">
      <h2 className="text-xl font-semibold">RGB Lighting</h2>

      {/* Brightness */}
      <div>
        <div className="flex justify-between mb-1.5">
          <label className="text-sm text-[var(--text-secondary)]">
            Brightness
          </label>
          <span className="text-sm font-mono">{lighting.brightness}</span>
        </div>
        <input
          type="range"
          min={0}
          max={200}
          value={lighting.brightness}
          onChange={(e) => onSetBrightness(Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
        />
      </div>

      {/* Effect */}
      <div>
        <label className="text-sm text-[var(--text-secondary)] block mb-1.5">
          Effect
        </label>
        <select
          value={lighting.effect}
          onChange={(e) => onSetEffect(Number(e.target.value))}
          className="w-full px-3 py-2 bg-[var(--bg-card)] rounded-lg text-sm text-white outline-none focus:ring-1 focus:ring-[var(--accent)]"
        >
          {RGB_EFFECTS.map((eff) => (
            <option key={eff.value} value={eff.value}>
              {eff.label}
            </option>
          ))}
        </select>
      </div>

      {/* Effect Speed */}
      {showSpeed && (
        <div>
          <div className="flex justify-between mb-1.5">
            <label className="text-sm text-[var(--text-secondary)]">
              Effect Speed
            </label>
            <span className="text-sm font-mono">
              {lighting.effect_speed}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={255}
            value={lighting.effect_speed}
            onChange={(e) => onSetEffectSpeed(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>
      )}

      {/* Color */}
      {showColor && (
        <div>
          <label className="text-sm text-[var(--text-secondary)] block mb-2">
            Color
          </label>
          <ColorPicker
            hue={lighting.color_hue}
            sat={lighting.color_sat}
            onColorChange={onSetColor}
          />
        </div>
      )}
    </div>
  );
}
