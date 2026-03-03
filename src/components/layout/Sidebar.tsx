import type { Page } from "../../App";

interface SidebarProps {
  activePage: Page;
  onPageChange: (page: Page) => void;
}

const NAV_ITEMS: { page: Page; icon: string; label: string }[] = [
  { page: "keymap", icon: "⌨", label: "Keymap" },
  { page: "macros", icon: "⚡", label: "Macros" },
  { page: "lighting", icon: "💡", label: "Lighting" },
  { page: "device", icon: "🔌", label: "Device" },
];

export function Sidebar({ activePage, onPageChange }: SidebarProps) {
  return (
    <nav className="w-16 bg-[var(--bg-secondary)] flex flex-col items-center py-4 gap-2 border-r border-white/5">
      <div className="text-lg font-bold mb-4 text-[var(--accent)]">EK</div>
      {NAV_ITEMS.map((item) => (
        <button
          key={item.page}
          onClick={() => onPageChange(item.page)}
          className={`w-11 h-11 rounded-lg flex items-center justify-center text-lg transition-all ${
            activePage === item.page
              ? "bg-[var(--accent)] text-white"
              : "text-[var(--text-secondary)] hover:bg-white/10 hover:text-white"
          }`}
          title={item.label}
        >
          {item.icon}
        </button>
      ))}
    </nav>
  );
}
