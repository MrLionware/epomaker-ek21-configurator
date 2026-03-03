import { useState } from "react";
import type { PhysicalKey } from "../../lib/layout";

interface KeyCapProps {
  physicalKey: PhysicalKey;
  label: string;
  isSelected: boolean;
  onClick: () => void;
  unit: number;
  gap: number;
}

export function KeyCap({
  physicalKey,
  label,
  isSelected,
  onClick,
  unit,
  gap,
}: KeyCapProps) {
  const [hovered, setHovered] = useState(false);

  const x = physicalKey.x * unit + gap;
  const y = physicalKey.y * unit + gap;
  const w = physicalKey.w * unit - gap * 2;
  const h = physicalKey.h * unit - gap * 2;
  const r = 0.06;

  const baseFill = physicalKey.isModifier ? "#888888" : "#b0b0b0";
  const fill = isSelected ? "#3b82f6" : hovered ? "#c8c8c8" : baseFill;
  const textColor = isSelected ? "#ffffff" : "#1a1a1a";
  const strokeColor = isSelected ? "#2563eb" : "#666666";
  const strokeWidth = isSelected ? 0.03 : 0.01;

  const displayLabel = label.length > 8 ? label.slice(0, 7) + "\u2026" : label;
  const fontSize = label.length > 5 ? 0.11 : label.length > 3 ? 0.13 : 0.15;

  return (
    <g
      className="keycap"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Shadow layer */}
      <rect
        x={x + 0.01}
        y={y + 0.02}
        width={w}
        height={h}
        rx={r}
        ry={r}
        fill="rgba(0,0,0,0.25)"
      />
      {/* Key body */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={r}
        ry={r}
        fill={fill}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
      {/* Selected glow ring */}
      {isSelected && (
        <rect
          x={x - 0.03}
          y={y - 0.03}
          width={w + 0.06}
          height={h + 0.06}
          rx={r + 0.02}
          ry={r + 0.02}
          fill="none"
          stroke="#3b82f6"
          strokeWidth={0.02}
          opacity={0.5}
        />
      )}
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fill={textColor}
        fontSize={fontSize}
        fontWeight={500}
        className="keycap-label"
      >
        {displayLabel}
      </text>
    </g>
  );
}
