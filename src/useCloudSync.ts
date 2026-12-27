import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppState } from './types';
import {
  loadSyncConfig,
  loadSyncMeta,
  saveSyncConfig,
  syncStatusLabel,
  type SyncConfig,
  type SyncMeta,
  type SyncStatusLabel,
} from './sync/config';
import { markPendingChanges, markSyncError, runCloudSync } from './sync/engine';
import { dataFingerprint } from './sync/merge';

const DEBOUNCE_MS = 3000;

export function useCloudSync(
  state: AppState,
  applyRemoteState: (next: AppState) => void,
): {
  config: SyncConfig;
  meta: SyncMeta;
  status: SyncStatusLabel;
  syncing: boolean;
  online: boolean;
  message: string;
  setConfig: (next: SyncConfig) => void;
  syncNow: () => Promise<void>;
  setMessage: (value: string) => void;
} {
  const [config, setConfigState] = useState<SyncConfig>(() => loadSyncConfig());
  const [meta, setMeta] = useState<SyncMeta>(() => loadSyncMeta());
  const [syncing, setSyncing] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [message, setMessage] = useState('');
  const stateRef = useRef(state);
  const configRef = useRef(config);
  const syncingRef = useRef(false);
  const applyingRemote = useRef(false);
  const lastFingerprint = useRef(dataFingerprint(state));
  const debounceTimer = useRef<number | null>(null);

  stateRef.current = state;
  configRef.current = config;

  const persistConfig = useCallback((next: SyncConfig) => {
    saveSyncConfig(next);
    setConfigState(next);
  }, []);

  const syncNow = useCallback(async () => {
    const current = configRef.current;
    if (!current.token) {
      setMessage('Save a GitHub token first.');
      return;
    }
    if (!navigator.onLine) {
      setMessage('You are offline. Local edits stay on this phone.');
      return;
    }
    if (syncingRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    setMessage('');
    try {
      const result = await runCloudSync(stateRef.current);
      applyingRemote.current = true;
      lastFingerprint.current = dataFingerprint(result.state);
      applyRemoteState(result.state);
      setMeta(result.meta);
      setMessage('Synced with GitHub.');
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Sync failed';
      setMeta(markSyncError(text));
      setMessage(text);
    } finally {
      applyingRemote.current = false;
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [applyRemoteState]);

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      const current = configRef.current;
      if (current.token && current.autoSync) void syncNow();
    };
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [syncNow]);

  useEffect(() => {
    const current = loadSyncConfig();
    if (current.token && current.autoSync && navigator.onLine) {
      void syncNow();
    }
    // Launch sync once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fingerprint = dataFingerprint(state);
    if (fingerprint === lastFingerprint.current) return;
    lastFingerprint.current = fingerprint;
    if (applyingRemote.current) return;
    setMeta(markPendingChanges());
    const current = configRef.current;
    if (!current.token || !current.autoSync) return;
    if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    debounceTimer.current = window.setTimeout(() => {
      if (navigator.onLine) void syncNow();
    }, DEBOUNCE_MS);
    return () => {
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, [state, syncNow]);

  const status = syncStatusLabel({
    token: config.token,
    online,
    syncing,
    pendingChanges: meta.pendingChanges,
    lastError: meta.lastError,
    lastSyncedAt: meta.lastSyncedAt,
  });

  return {
    config,
    meta,
    status,
    syncing,
    online,
    message,
    setConfig: persistConfig,
    syncNow,
    setMessage,
  };
}
