import type { AppState, Hive, LogEntry, ManualTask, Tombstone, TombstoneKind } from '../types';

const FALLBACK_TIME = '1970-01-01T00:00:00.000Z';

export function nowIso(): string {
  return new Date().toISOString();
}

export function recordTime(value: { updatedAt?: string; createdAt?: string; date?: string; deletedAt?: string }): number {
  const raw = value.updatedAt || value.deletedAt || value.createdAt || value.date || FALLBACK_TIME;
  const parsed = Date.parse(raw.includes('T') ? raw : `${raw}T00:00:00.000Z`);
  return Number.isFinite(parsed) ? parsed : 0;
}

function stripUpdatedAt<T extends { updatedAt?: string }>(record: T): Omit<T, 'updatedAt'> {
  const { updatedAt: _updatedAt, ...rest } = record;
  return rest;
}

function sameRecord<T extends { updatedAt?: string }>(a: T, b: T): boolean {
  return JSON.stringify(stripUpdatedAt(a)) === JSON.stringify(stripUpdatedAt(b));
}

export function normalizeState(input: AppState): AppState {
  const stamp = (isoDate?: string) => {
    if (!isoDate) return FALLBACK_TIME;
    return isoDate.includes('T') ? isoDate : `${isoDate}T00:00:00.000Z`;
  };
  return {
    version: 1,
    hives: (input.hives ?? []).map((hive) => ({
      ...hive,
      updatedAt: hive.updatedAt || stamp(hive.createdAt),
    })),
    logs: (input.logs ?? []).map((log) => ({
      ...log,
      updatedAt: log.updatedAt || stamp(log.date),
    })),
    tasks: (input.tasks ?? []).map((task) => ({
      ...task,
      updatedAt: task.updatedAt || FALLBACK_TIME,
    })),
    selectedHiveId: input.selectedHiveId || input.hives?.[0]?.id || '',
    tombstones: Array.isArray(input.tombstones) ? input.tombstones : [],
  };
}

function mergeTombstones(local: Tombstone[], remote: Tombstone[]): Tombstone[] {
  const map = new Map<string, Tombstone>();
  for (const item of [...remote, ...local]) {
    const key = `${item.kind}:${item.id}`;
    const existing = map.get(key);
    if (!existing || recordTime(item) >= recordTime(existing)) {
      map.set(key, item);
    }
  }
  return [...map.values()];
}

function mergeById<T extends { id: string; updatedAt?: string }>(
  local: T[],
  remote: T[],
  tombstones: Tombstone[],
  kind: TombstoneKind,
): T[] {
  const tombstoneById = new Map(tombstones.filter((t) => t.kind === kind).map((t) => [t.id, t]));
  const ids = new Set([...local.map((r) => r.id), ...remote.map((r) => r.id)]);
  const localMap = new Map(local.map((r) => [r.id, r]));
  const remoteMap = new Map(remote.map((r) => [r.id, r]));
  const merged: T[] = [];

  for (const id of ids) {
    const left = localMap.get(id);
    const right = remoteMap.get(id);
    let winner: T | undefined;
    if (left && right) {
      winner = recordTime(left) >= recordTime(right) ? left : right;
    } else {
      winner = left ?? right;
    }
    if (!winner) continue;
    const tombstone = tombstoneById.get(id);
    if (tombstone && recordTime(tombstone) >= recordTime(winner)) continue;
    merged.push(winner);
  }
  return merged;
}

export function mergeStates(localInput: AppState, remoteInput: AppState): AppState {
  const local = normalizeState(localInput);
  const remote = normalizeState(remoteInput);
  const tombstones = mergeTombstones(local.tombstones ?? [], remote.tombstones ?? []);
  const hives = mergeById(local.hives, remote.hives, tombstones, 'hive');
  const logs = mergeById(local.logs, remote.logs, tombstones, 'log').sort(
    (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
  );
  const tasks = mergeById(local.tasks, remote.tasks, tombstones, 'task');

  const hiveOrder = [...local.hives, ...remote.hives]
    .map((h) => h.id)
    .filter((id, index, all) => all.indexOf(id) === index);
  hives.sort((a, b) => hiveOrder.indexOf(a.id) - hiveOrder.indexOf(b.id));

  const taskOrder = [...local.tasks, ...remote.tasks]
    .map((t) => t.id)
    .filter((id, index, all) => all.indexOf(id) === index);
  tasks.sort((a, b) => taskOrder.indexOf(a.id) - taskOrder.indexOf(b.id));

  const selectedHiveId = hives.some((h) => h.id === local.selectedHiveId)
    ? local.selectedHiveId
    : (hives[0]?.id ?? local.selectedHiveId);

  return {
    version: 1,
    hives,
    logs,
    tasks,
    selectedHiveId,
    tombstones,
  };
}

function stampList<T extends { id: string; updatedAt?: string }>(
  prevList: T[],
  nextList: T[],
  kind: TombstoneKind,
  now: string,
  tombstones: Tombstone[],
): T[] {
  const prevMap = new Map(prevList.map((item) => [item.id, item]));
  const nextIds = new Set(nextList.map((item) => item.id));
  for (const old of prevList) {
    if (!nextIds.has(old.id)) {
      tombstones.push({ id: old.id, kind, deletedAt: now });
    }
  }
  return nextList.map((item) => {
    const old = prevMap.get(item.id);
    if (!old) return { ...item, updatedAt: item.updatedAt || now };
    if (!sameRecord(old, item)) return { ...item, updatedAt: now };
    return { ...item, updatedAt: item.updatedAt || old.updatedAt || now };
  });
}

export function applyLocalEdit(prevInput: AppState, nextInput: AppState): AppState {
  const prev = normalizeState(prevInput);
  const next = normalizeState(nextInput);
  const now = nowIso();
  const tombstones = [...(next.tombstones ?? [])];
  const hives = stampList<Hive>(prev.hives, next.hives, 'hive', now, tombstones);
  const logs = stampList<LogEntry>(prev.logs, next.logs, 'log', now, tombstones);
  const tasks = stampList<ManualTask>(prev.tasks, next.tasks, 'task', now, tombstones);
  return {
    ...next,
    hives,
    logs,
    tasks,
    tombstones: mergeTombstones(tombstones, []),
  };
}

export function dataFingerprint(state: AppState): string {
  const normalized = normalizeState(state);
  return JSON.stringify({
    hives: normalized.hives,
    logs: normalized.logs,
    tasks: normalized.tasks,
    tombstones: normalized.tombstones,
  });
}

export function serializeSyncPayload(state: AppState): string {
  const normalized = normalizeState(state);
  return JSON.stringify(
    {
      ...normalized,
      syncedAt: nowIso(),
    },
    null,
    2,
  );
}

export function parseRemoteState(text: string): AppState {
  const parsed = JSON.parse(text) as AppState;
  if (!parsed || !Array.isArray(parsed.hives)) {
    throw new Error('Remote bees-data.json is missing hives.');
  }
  return normalizeState({
    version: 1,
    hives: parsed.hives,
    logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    selectedHiveId: parsed.selectedHiveId || parsed.hives[0]?.id || '',
    tombstones: Array.isArray(parsed.tombstones) ? parsed.tombstones : [],
  });
}
