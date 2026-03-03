interface ColorPickerProps {
  hue: number;
  sat: number;
  onColorChange: (hue: number, sat: number) => void;
}

export function ColorPicker({ hue, sat, onColorChange }: ColorPickerProps) {
  // Convert QMK HSV (hue 0-255, sat 0-255) to CSS HSL for preview
  const cssHue = Math.round((hue / 255) * 360);
  const cssSat = Math.round((sat / 255) * 100);

  return (
    <div className="space-y-4">
      {/* Color preview */}
      <div
        className="w-full h-12 rounded-lg border border-white/10"
        style={{
          backgroundColor: `hsl(${cssHue}, ${cssSat}%, 50%)`,
        }}
      />

      {/* Hue slider */}
      <div>
        <div className="flex justify-between mb-1">
          <span className="text-xs text-[var(--text-secondary)]">Hue</span>
          <span className="text-xs font-mono">{hue}</span>
        </div>
        <input
          type="range"
          min={0}
          max={255}
          value={hue}
          onChange={(e) => onColorChange(Number(e.target.value), sat)}
          className="w-full"
          style={{
            background: `linear-gradient(to right,
              hsl(0, 100%, 50%), hsl(60, 100%, 50%), hsl(120, 100%, 50%),
              hsl(180, 100%, 50%), hsl(240, 100%, 50%), hsl(300, 100%, 50%), hsl(360, 100%, 50%))`,
            WebkitAppearance: "none",
            height: "8px",
            borderRadius: "4px",
            outline: "none",
          }}
        />
      </div>

      {/* Saturation slider */}
      <div>
        <div className="flex justify-between mb-1">
          <span className="text-xs text-[var(--text-secondary)]">
            Saturation
          </span>
          <span className="text-xs font-mono">{sat}</span>
        </div>
        <input
          type="range"
          min={0}
          max={255}
          value={sat}
          onChange={(e) => onColorChange(hue, Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
        />
      </div>
    </div>
  );
}
