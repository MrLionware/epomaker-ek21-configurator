import { useState, useCallback, useEffect, useRef } from "react";
import type { DeviceConnectionInfo } from "../types/device";
import {
  connectDevice,
  disconnectDevice,
  getDeviceInfo,
  checkConnection,
} from "../lib/via-bridge";

const POLL_INTERVAL_MS = 2000;

export function useDevice() {
  const [deviceInfo, setDeviceInfo] = useState<DeviceConnectionInfo | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const connected = deviceInfo?.connected ?? false;
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollInFlightRef = useRef(false);

  const connect = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const info = await connectDevice();
      setDeviceInfo(info);
    } catch (e) {
      setError(String(e));
      setDeviceInfo(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await disconnectDevice();
      setDeviceInfo(null);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const info = await getDeviceInfo();
      setDeviceInfo(info);
    } catch (e) {
      setError(String(e));
      setDeviceInfo(null);
    }
  }, []);

  // Poll for disconnect while connected
  useEffect(() => {
    const clearPoll = () => {
      if (pollRef.current) {
        clearTimeout(pollRef.current);
        pollRef.current = null;
      }
    };

    if (!connected) {
      clearPoll();
      pollInFlightRef.current = false;
      return;
    }

    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled) return;
      pollRef.current = setTimeout(runCheck, POLL_INTERVAL_MS);
    };

    const runCheck = async () => {
      if (cancelled || pollInFlightRef.current) {
        return;
      }

      pollInFlightRef.current = true;
      try {
        const stillConnected = await checkConnection();
        if (!stillConnected) {
          setDeviceInfo(null);
          setError(null);
          return;
        }
        scheduleNext();
      } catch {
        // If the check itself fails, assume disconnected
        setDeviceInfo(null);
      } finally {
        pollInFlightRef.current = false;
      }
    };

    scheduleNext();

    return () => {
      cancelled = true;
      clearPoll();
      pollInFlightRef.current = false;
    };
  }, [connected]);

  return {
    deviceInfo,
    connected,
    loading,
    error,
    connect,
    disconnect,
    refresh,
    clearError: () => setError(null),
  };
}
