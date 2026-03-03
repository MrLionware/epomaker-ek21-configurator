import { useState } from "react";
import type { PhysicalKey } from "../../lib/layout";

interface EncoderKnobProps {
  physicalKey: PhysicalKey;
  label: string;
  isSelected: boolean;
  onClick: () => void;
}

export function EncoderKnob({
  physicalKey,
  label,
  isSelected,
  onClick,
}: EncoderKnobProps) {
  const [hovered, setHovered] = useState(false);

  const cx = physicalKey.x + 0.5;
  const cy = physicalKey.y + 0.5;
  const r = 0.42;

  const outerFill = isSelected ? "#3b82f6" : hovered ? "#999999" : "#888888";
  const innerFill = isSelected ? "#2563eb" : hovered ? "#888888" : "#777777";

  return (
    <g
      className="encoder-knob"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Shadow */}
      <circle
        cx={cx + 0.01}
        cy={cy + 0.02}
        r={r}
        fill="rgba(0,0,0,0.25)"
      />
      {/* Outer ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={outerFill}
        stroke={isSelected ? "#2563eb" : "#555555"}
        strokeWidth={0.025}
      />
      {/* Inner circle */}
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.7}
        fill={innerFill}
      />
      {/* Indicator notch */}
      <line
        x1={cx}
        y1={cy - r * 0.7}
        x2={cx}
        y2={cy - r * 0.35}
        stroke={isSelected ? "#ffffff" : "#cccccc"}
        strokeWidth={0.03}
        strokeLinecap="round"
      />
      {/* Selected glow ring */}
      {isSelected && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 0.04}
          fill="none"
          stroke="#3b82f6"
          strokeWidth={0.02}
          opacity={0.5}
        />
      )}
      {/* Label */}
      <text
        x={cx}
        y={cy + r + 0.15}
        textAnchor="middle"
        fill="#94a3b8"
        fontSize={0.09}
        className="keycap-label"
      >
        {label.length > 16 ? label.slice(0, 15) + "\u2026" : label}
      </text>
    </g>
  );
}
