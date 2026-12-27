export const SYNC_DEFAULTS = {
  owner: 'MonstermanTux',
  repo: 'bees-data',
  branch: 'main',
  path: 'bees-data.json',
} as const;

const CONFIG_KEY = 'pimpama-hive-sync-config';
const META_KEY = 'pimpama-hive-sync-meta';

export interface SyncConfig {
  owner: string;
  repo: string;
  branch: string;
  path: string;
  token: string;
  autoSync: boolean;
}

export interface SyncMeta {
  lastSyncedAt: string | null;
  lastSyncedSha: string | null;
  pendingChanges: boolean;
  lastError: string | null;
}

export function defaultSyncConfig(): SyncConfig {
  return {
    ...SYNC_DEFAULTS,
    token: '',
    autoSync: false,
  };
}

export function defaultSyncMeta(): SyncMeta {
  return {
    lastSyncedAt: null,
    lastSyncedSha: null,
    pendingChanges: false,
    lastError: null,
  };
}

export function loadSyncConfig(): SyncConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return defaultSyncConfig();
    const parsed = JSON.parse(raw) as Partial<SyncConfig>;
    return {
      owner: parsed.owner?.trim() || SYNC_DEFAULTS.owner,
      repo: parsed.repo?.trim() || SYNC_DEFAULTS.repo,
      branch: parsed.branch?.trim() || SYNC_DEFAULTS.branch,
      path: parsed.path?.trim() || SYNC_DEFAULTS.path,
      token: typeof parsed.token === 'string' ? parsed.token : '',
      autoSync: Boolean(parsed.autoSync),
    };
  } catch {
    return defaultSyncConfig();
  }
}

export function saveSyncConfig(config: SyncConfig): void {
  localStorage.setItem(
    CONFIG_KEY,
    JSON.stringify({
      owner: config.owner.trim() || SYNC_DEFAULTS.owner,
      repo: config.repo.trim() || SYNC_DEFAULTS.repo,
      branch: config.branch.trim() || SYNC_DEFAULTS.branch,
      path: config.path.trim() || SYNC_DEFAULTS.path,
      token: config.token,
      autoSync: config.autoSync,
    }),
  );
}

export function loadSyncMeta(): SyncMeta {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return defaultSyncMeta();
    const parsed = JSON.parse(raw) as Partial<SyncMeta>;
    return {
      lastSyncedAt: parsed.lastSyncedAt ?? null,
      lastSyncedSha: parsed.lastSyncedSha ?? null,
      pendingChanges: Boolean(parsed.pendingChanges),
      lastError: parsed.lastError ?? null,
    };
  } catch {
    return defaultSyncMeta();
  }
}

export function saveSyncMeta(meta: SyncMeta): void {
  localStorage.setItem(META_KEY, JSON.stringify(meta));
}

export function clearSyncToken(): SyncConfig {
  const next = { ...loadSyncConfig(), token: '', autoSync: false };
  saveSyncConfig(next);
  saveSyncMeta({ ...loadSyncMeta(), lastError: null });
  return next;
}

export type SyncStatusLabel = 'Local' | 'Pending' | 'Syncing…' | 'Synced' | 'Offline' | 'Sync error';

export function syncStatusLabel(opts: {
  token: string;
  online: boolean;
  syncing: boolean;
  pendingChanges: boolean;
  lastError: string | null;
  lastSyncedAt: string | null;
}): SyncStatusLabel {
  if (!opts.token) return 'Local';
  if (opts.syncing) return 'Syncing…';
  if (!opts.online) return 'Offline';
  if (opts.lastError) return 'Sync error';
  if (opts.pendingChanges) return 'Pending';
  if (opts.lastSyncedAt) return 'Synced';
  return 'Pending';
}
