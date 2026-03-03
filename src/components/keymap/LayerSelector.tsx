interface LayerSelectorProps {
  layerCount: number;
  activeLayer: number;
  onLayerChange: (layer: number) => void;
}

const LAYER_LABELS: Record<number, string> = {
  0: "NumLock OFF",
  1: "NumLock ON",
  2: "Fn Layer",
  3: "Fn + NumLock",
};

export function LayerSelector({
  layerCount,
  activeLayer,
  onLayerChange,
}: LayerSelectorProps) {
  if (layerCount === 0) return null;

  return (
    <div className="flex gap-1">
      {Array.from({ length: layerCount }, (_, i) => (
        <button
          key={i}
          onClick={() => onLayerChange(i)}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            activeLayer === i
              ? "bg-[var(--accent)] text-white"
              : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-white/10"
          }`}
        >
          <span>Layer {i}</span>
          <span className="ml-1.5 opacity-60 text-xs">
            {LAYER_LABELS[i] ?? ""}
          </span>
        </button>
      ))}
    </div>
  );
}
