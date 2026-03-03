import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  KEYCODES,
  KEYCODE_CATEGORIES,
  searchKeycodes,
} from "../../lib/keycodes";
import type { KeycodeCategory } from "../../lib/keycodes";

interface KeyPickerProps {
  currentCode: number;
  onSelect: (keycode: number) => void;
}

function categoryForCode(code: number): KeycodeCategory | "All" {
  const entry = KEYCODES.find((k) => k.code === code);
  if (entry) return entry.category as KeycodeCategory;
  return "Basic";
}

export function KeyPicker({ currentCode, onSelect }: KeyPickerProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<KeycodeCategory | "All">(
    () => categoryForCode(currentCode)
  );
  const [selectedCode, setSelectedCode] = useState(currentCode);
  const [hasUserPicked, setHasUserPicked] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  // When a different key is selected, sync state
  useEffect(() => {
    const cat = categoryForCode(currentCode);
    setCategory(cat);
    setSelectedCode(currentCode);
    setSearch("");
    setHasUserPicked(false);
  }, [currentCode]);

  // Scroll to the highlighted button after category/filter changes
  useEffect(() => {
    if (!gridRef.current || selectedCode === 0) return;
    const timer = setTimeout(() => {
      const el = gridRef.current?.querySelector<HTMLElement>(
        `[data-code="${selectedCode}"]`
      );
      el?.scrollIntoView({ block: "center", behavior: "instant" });
    }, 0);
    return () => clearTimeout(timer);
  }, [selectedCode, category]);

  const filtered = useMemo(() => {
    let keys = search ? searchKeycodes(search) : KEYCODES;
    if (category !== "All") {
      keys = keys.filter((k) => k.category === category);
    }
    return keys;
  }, [search, category]);

  // Only "Applied" if the current code is actually a single key (not combo/macro)
  const isSingleDomain =
    !(currentCode >= 0x0100 && currentCode <= 0x1fff) &&
    !(currentCode >= 0x7700 && currentCode < 0x7710);
  const isApplied = isSingleDomain && selectedCode === currentCode;

  const apply = useCallback(() => {
    if (selectedCode !== 0 && selectedCode !== currentCode) {
      onSelect(selectedCode);
    }
  }, [selectedCode, currentCode, onSelect]);

  return (
    <div className="flex flex-col gap-2">
      <input
        type="text"
        placeholder="Search keycodes..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-3 py-1.5 bg-black/20 rounded text-sm text-white placeholder:text-[var(--text-secondary)] outline-none focus:ring-1 focus:ring-[var(--accent)]"
      />

      <div className="flex flex-wrap gap-1">
        <button
          onClick={() => setCategory("All")}
          className={`px-2 py-0.5 rounded text-[10px] ${
            category === "All"
              ? "bg-[var(--accent)] text-white"
              : "bg-black/20 text-[var(--text-secondary)]"
          }`}
        >
          All
        </button>
        {KEYCODE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-2 py-0.5 rounded text-[10px] ${
              category === cat
                ? "bg-[var(--accent)] text-white"
                : "bg-black/20 text-[var(--text-secondary)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div
        ref={gridRef}
        className="grid grid-cols-3 gap-1 max-h-64 overflow-y-auto"
      >
        {filtered.map((kc) => (
          <button
            key={kc.code}
            data-code={kc.code}
            onClick={() => { setSelectedCode(kc.code); setHasUserPicked(true); }}
            className={`px-1.5 py-1.5 min-h-[28px] rounded text-[11px] text-center truncate ${
              selectedCode === kc.code
                ? "bg-[var(--accent)] text-white ring-1 ring-white/40"
                : "bg-black/20 hover:bg-[var(--accent)] hover:text-white"
            }`}
            title={`${kc.name} (0x${kc.code.toString(16).toUpperCase()})`}
          >
            {kc.label}
          </button>
        ))}
      </div>

      {/* Apply button */}
      <button
        onClick={apply}
        disabled={isApplied || !hasUserPicked || selectedCode === currentCode}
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
