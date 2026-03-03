import type { DeviceConnectionInfo } from "../../types/device";

interface StatusBarProps {
  deviceInfo: DeviceConnectionInfo | null;
  loading: boolean;
}

export function StatusBar({ deviceInfo, loading }: StatusBarProps) {
  const connected = deviceInfo?.connected ?? false;

  return (
    <header className="h-10 bg-[var(--bg-secondary)] border-b border-white/5 flex items-center px-4 justify-between shrink-0">
      <span className="text-sm font-medium">EK21 Configurator</span>
      <div className="flex items-center gap-2">
        {loading && (
          <span className="text-xs text-[var(--text-secondary)]">
            Loading...
          </span>
        )}
        <div
          className={`w-2 h-2 rounded-full ${
            connected ? "bg-[var(--success)]" : "bg-[var(--danger)]"
          }`}
        />
        <span className="text-xs text-[var(--text-secondary)]">
          {connected
            ? `${deviceInfo?.product} (v${deviceInfo?.protocol_version})`
            : "Disconnected"}
        </span>
      </div>
    </header>
  );
}
