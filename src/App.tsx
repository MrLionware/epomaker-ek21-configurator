import { useState, useEffect } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { StatusBar } from "./components/layout/StatusBar";
import { KeyboardView } from "./components/keyboard/KeyboardView";
import { KeymapEditor } from "./components/keymap/KeymapEditor";
import { LayerSelector } from "./components/keymap/LayerSelector";
import { MacroEditor } from "./components/macros/MacroEditor";
import { LightingPanel } from "./components/lighting/LightingPanel";
import { useDevice } from "./hooks/useDevice";
import { useKeymap } from "./hooks/useKeymap";
import { useMacros } from "./hooks/useMacros";
import { useLighting } from "./hooks/useLighting";
import type { PhysicalKey } from "./lib/layout";

export type Page = "keymap" | "macros" | "lighting" | "device";

export default function App() {
  const [activePage, setActivePage] = useState<Page>("keymap");
  const [selectedKey, setSelectedKey] = useState<PhysicalKey | null>(null);

  const device = useDevice();
  const keymap = useKeymap();
  const macros = useMacros();
  const lighting = useLighting();

  // Load data when device connects
  useEffect(() => {
    if (device.connected) {
      keymap.loadKeymap();
      macros.loadMacros();
      lighting.loadLighting();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [device.connected]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--bg-primary)]">
      <Sidebar activePage={activePage} onPageChange={setActivePage} />

      <div className="flex flex-1 flex-col">
        <StatusBar deviceInfo={device.deviceInfo} loading={device.loading} />

        <main className="flex flex-1 overflow-hidden">
          {activePage === "keymap" && (
            <div className="flex flex-1 flex-col p-4 gap-4">
              {/* Layer tabs */}
              <LayerSelector
                layerCount={keymap.keymapData?.layers ?? 0}
                activeLayer={keymap.activeLayer}
                onLayerChange={keymap.setActiveLayer}
              />

              {/* Status messages */}
              {keymap.error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 flex items-center justify-between">
                  <span className="text-red-400 text-sm">{keymap.error}</span>
                  <button
                    onClick={keymap.clearError}
                    className="text-red-400 hover:text-red-300 text-sm ml-4"
                  >
                    Dismiss
                  </button>
                </div>
              )}
              {keymap.lastAction && !keymap.error && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg px-4 py-2">
                  <span className="text-green-400 text-sm">{keymap.lastAction}</span>
                </div>
              )}

              <div className="flex flex-1 gap-4 min-h-0">
                {/* Keyboard visualization */}
                <div className="flex-1 flex items-center justify-center">
                  <KeyboardView
                    keymapData={keymap.keymapData}
                    encoderData={keymap.encoderData}
                    activeLayer={keymap.activeLayer}
                    selectedKey={selectedKey}
                    onKeySelect={setSelectedKey}
                  />
                </div>

                {/* Key editor panel */}
                {selectedKey && (
                  <div className="w-72 shrink-0">
                    <KeymapEditor
                      selectedKey={selectedKey}
                      activeLayer={keymap.activeLayer}
                      keymapData={keymap.keymapData}
                      encoderData={keymap.encoderData}
                      onSetKeycode={keymap.setKeycode}
                      onSetEncoder={keymap.setEncoderKeycode}
                      onClose={() => setSelectedKey(null)}
                    />
                  </div>
                )}
              </div>

              {!device.connected && (
                <div className="text-center py-8">
                  <p className="text-[var(--text-secondary)] mb-4">
                    No keyboard detected
                  </p>
                  <button
                    onClick={device.connect}
                    disabled={device.loading}
                    className="px-6 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {device.loading ? "Connecting..." : "Connect EK21"}
                  </button>
                  {device.error && (
                    <p className="text-[var(--danger)] mt-2 text-sm">
                      {device.error}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {activePage === "macros" && (
            <div className="flex-1 p-4">
              <MacroEditor
                macros={macros.macros}
                macroCount={macros.macroCount}
                bufferSize={macros.bufferSize}
                onUpdateMacro={macros.updateMacro}
                onSave={() => macros.saveMacros(macros.macros)}
                loading={macros.loading}
                connected={device.connected}
                error={macros.error}
                lastAction={macros.lastAction}
                onClearError={macros.clearError}
              />
            </div>
          )}

          {activePage === "lighting" && (
            <div className="flex-1 p-4">
              <LightingPanel
                lighting={lighting.lighting}
                onSetBrightness={lighting.setBrightness}
                onSetEffect={lighting.setEffect}
                onSetEffectSpeed={lighting.setEffectSpeed}
                onSetColor={lighting.setColor}
                connected={device.connected}
              />
            </div>
          )}

          {activePage === "device" && (
            <div className="flex-1 p-6">
              <h2 className="text-xl font-semibold mb-6">Device</h2>
              {device.connected ? (
                <div className="space-y-4">
                  <div className="bg-[var(--bg-card)] rounded-lg p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">
                        Product
                      </span>
                      <span>{device.deviceInfo?.product}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">
                        Manufacturer
                      </span>
                      <span>{device.deviceInfo?.manufacturer}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">
                        VIA Protocol
                      </span>
                      <span>v{device.deviceInfo?.protocol_version}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">
                        Layers
                      </span>
                      <span>{keymap.keymapData?.layers ?? "—"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">
                        Macro Slots
                      </span>
                      <span>{macros.macroCount || "—"}</span>
                    </div>
                  </div>
                  <button
                    onClick={device.disconnect}
                    className="px-4 py-2 bg-[var(--danger)] hover:opacity-80 text-white rounded-lg transition-opacity"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-[var(--text-secondary)]">
                    Connect your EK21 via USB to get started.
                  </p>
                  <button
                    onClick={device.connect}
                    disabled={device.loading}
                    className="px-6 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {device.loading ? "Connecting..." : "Connect"}
                  </button>
                  {device.error && (
                    <p className="text-[var(--danger)] mt-2 text-sm">
                      {device.error}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
