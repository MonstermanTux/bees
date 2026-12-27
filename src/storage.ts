import type { AppState, Hive, LogEntry, ManualTask } from './types';
import { todayISO, uid } from './dates';
import { applyLocalEdit, normalizeState } from './sync/merge';

const KEY = 'pimpama-hive-v1';

export function defaultState(): AppState {
  const hiveId = 'hive-1';
  const hive: Hive = {
    id: hiveId,
    name: 'Hive 1 (Flow Hive)',
    type: 'Flow Hive',
    status: 'Restarting',
    queenRight: false,
    flowSuperOn: false,
    notes: 'Restart / Prep',
    createdAt: todayISO(),
    updatedAt: new Date().toISOString(),
  };
  const now = new Date().toISOString();
  const tasks: ManualTask[] = [
    { id: 'task-coat', title: 'Maintenance coat on hive boxes', done: false, hiveId, updatedAt: now },
    {
      id: 'task-ready',
      title: 'Check hive readiness for Mar–Apr or Aug–Sep restart',
      done: false,
      hiveId,
      updatedAt: now,
    },
    {
      id: 'task-baseline',
      title: 'Baseline 300-bee check after new colony settles',
      done: false,
      hiveId,
      updatedAt: now,
    },
  ];
  return {
    version: 1,
    hives: [hive],
    logs: [],
    tasks,
    selectedHiveId: hiveId,
    tombstones: [],
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.hives)) return defaultState();
    if (!parsed.selectedHiveId && parsed.hives[0]) parsed.selectedHiveId = parsed.hives[0].id;
    if (!Array.isArray(parsed.logs)) parsed.logs = [];
    if (!Array.isArray(parsed.tasks)) parsed.tasks = [];
    return normalizeState(parsed);
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function exportJson(state: AppState): string {
  return JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
}

export function logsToCsv(state: AppState): string {
  const hiveName = (id: string) => state.hives.find((h) => h.id === id)?.name ?? id;
  const header = [
    'id',
    'hive',
    'kind',
    'date',
    'queenSeen',
    'eggs',
    'broodPattern',
    'stores',
    'temperament',
    'flowSuperOn',
    'method',
    'miteCount',
    'beesSampled',
    'productId',
    'framesHarvested',
    'estimatedKg',
    'notes',
  ];
  const rows = state.logs.map((log) => csvRow(log, hiveName(log.hiveId)));
  return [header.join(','), ...rows].join('\n');
}

function csvEscape(value: string | number | boolean | undefined): string {
  const s = value === undefined ? '' : String(value);
  if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

function csvRow(log: LogEntry, hive: string): string {
  const base: Record<string, string | number | boolean | undefined> = {
    id: log.id,
    hive,
    kind: log.kind,
    date: log.date,
    notes: log.notes,
  };
  if (log.kind === 'inspection') {
    Object.assign(base, {
      queenSeen: log.queenSeen,
      eggs: log.eggs,
      broodPattern: log.broodPattern,
      stores: log.stores,
      temperament: log.temperament,
      flowSuperOn: log.flowSuperOn,
    });
  } else if (log.kind === 'mite') {
    Object.assign(base, {
      method: log.method,
      miteCount: log.miteCount,
      beesSampled: log.beesSampled,
    });
  } else if (log.kind === 'treatment') {
    Object.assign(base, { productId: log.productId });
  } else {
    Object.assign(base, {
      framesHarvested: log.framesHarvested,
      estimatedKg: log.estimatedKg,
    });
  }
  const keys = [
    'id',
    'hive',
    'kind',
    'date',
    'queenSeen',
    'eggs',
    'broodPattern',
    'stores',
    'temperament',
    'flowSuperOn',
    'method',
    'miteCount',
    'beesSampled',
    'productId',
    'framesHarvested',
    'estimatedKg',
    'notes',
  ];
  return keys.map((k) => csvEscape(base[k])).join(',');
}

export function parseImport(text: string): AppState {
  const parsed = JSON.parse(text) as AppState;
  if (!parsed || !Array.isArray(parsed.hives) || parsed.hives.length === 0) {
    throw new Error('Backup must include at least one hive.');
  }
  return normalizeState({
    version: 1,
    hives: parsed.hives,
    logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    selectedHiveId: parsed.selectedHiveId || parsed.hives[0].id,
    tombstones: Array.isArray(parsed.tombstones) ? parsed.tombstones : [],
  });
}

export function commitLocalEdit(prev: AppState, next: AppState): AppState {
  return applyLocalEdit(prev, next);
}

export function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function newHive(name: string, type: Hive['type']): Hive {
  return {
    id: uid('hive'),
    name,
    type,
    status: 'Restarting',
    queenRight: false,
    flowSuperOn: false,
    notes: '',
    createdAt: todayISO(),
    updatedAt: new Date().toISOString(),
  };
}
