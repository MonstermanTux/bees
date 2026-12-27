import type { AppState } from '../types';
import { saveState } from '../storage';
import { loadSyncConfig, loadSyncMeta, saveSyncMeta, type SyncConfig, type SyncMeta } from './config';
import { GitHubSyncError, getRemoteFile, putRemoteFile } from './github';
import { dataFingerprint, mergeStates, parseRemoteState, serializeSyncPayload } from './merge';

export interface SyncResult {
  state: AppState;
  meta: SyncMeta;
}

async function pushMerged(
  config: SyncConfig,
  local: AppState,
  remoteText: string | null,
  remoteSha: string | null,
): Promise<{ state: AppState; sha: string }> {
  const remoteState = remoteText ? parseRemoteState(remoteText) : null;
  const merged = remoteState ? mergeStates(local, remoteState) : local;
  const payload = serializeSyncPayload(merged);
  const remoteFingerprint = remoteState ? dataFingerprint(remoteState) : '';
  const mergedFingerprint = dataFingerprint(merged);

  if (remoteState && remoteFingerprint === mergedFingerprint && remoteSha) {
    return { state: merged, sha: remoteSha };
  }

  try {
    const sha = await putRemoteFile(
      config,
      payload,
      remoteSha,
      remoteSha ? 'Sync Pimpama hive data' : 'Create Pimpama hive data',
    );
    return { state: merged, sha };
  } catch (err) {
    if (!(err instanceof GitHubSyncError) || err.status !== 409) throw err;
    const latest = await getRemoteFile(config);
    if (!latest) throw err;
    const rematched = mergeStates(merged, parseRemoteState(latest.text));
    const sha = await putRemoteFile(config, serializeSyncPayload(rematched), latest.sha, 'Sync Pimpama hive data');
    return { state: rematched, sha };
  }
}

export async function runCloudSync(local: AppState): Promise<SyncResult> {
  const config = loadSyncConfig();
  if (!config.token) {
    throw new Error('Save a GitHub token before syncing.');
  }
  const remote = await getRemoteFile(config);
  const pushed = await pushMerged(config, local, remote?.text ?? null, remote?.sha ?? null);
  saveState(pushed.state);
  const meta: SyncMeta = {
    lastSyncedAt: new Date().toISOString(),
    lastSyncedSha: pushed.sha,
    pendingChanges: false,
    lastError: null,
  };
  saveSyncMeta(meta);
  return { state: pushed.state, meta };
}

export function markPendingChanges(): SyncMeta {
  const meta = { ...loadSyncMeta(), pendingChanges: true };
  saveSyncMeta(meta);
  return meta;
}

export function markSyncError(message: string): SyncMeta {
  const meta = { ...loadSyncMeta(), lastError: message, pendingChanges: true };
  saveSyncMeta(meta);
  return meta;
}
