import type { AppState, AutoTask, Hive, LogEntry, TreatmentEntry } from './types';
import { addDays, daysBetween, todayISO } from './dates';
import { harvestSafeDate, productById, stripRemovalDate } from './treatments';

export function logsForHive(logs: LogEntry[], hiveId: string): LogEntry[] {
  return logs.filter((l) => l.hiveId === hiveId).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

export function lastMite(logs: LogEntry[], hiveId: string) {
  return logsForHive(logs, hiveId).find((l) => l.kind === 'mite');
}

export function activeTreatments(logs: LogEntry[], hiveId: string, today = todayISO()): TreatmentEntry[] {
  return logsForHive(logs, hiveId).filter((l): l is TreatmentEntry => {
    if (l.kind !== 'treatment') return false;
    const product = productById(l.productId);
    if (!product || product.doNotUse) return false;
    const removal = stripRemovalDate(l.date, product);
    if (removal) return today <= removal;
    const harvest = harvestSafeDate(l.date, product);
    return harvest ? today < harvest : false;
  });
}

export function nextDueForHive(state: AppState, hive: Hive, today = todayISO()): string | null {
  const dates: string[] = [];
  const mite = lastMite(state.logs, hive.id);
  if (mite && mite.kind === 'mite') dates.push(addDays(mite.date, 30));
  else if (hive.status === 'Active' || hive.status === 'Swarm') dates.push(today);

  for (const t of state.logs.filter((l) => l.hiveId === hive.id && l.kind === 'treatment')) {
    if (t.kind !== 'treatment') continue;
    const product = productById(t.productId);
    if (!product) continue;
    const removal = stripRemovalDate(t.date, product);
    const harvest = harvestSafeDate(t.date, product);
    if (removal && removal >= today) dates.push(removal);
    if (harvest && harvest >= today) dates.push(harvest);
  }
  dates.sort();
  return dates[0] ?? null;
}

export function autoTasks(state: AppState, today = todayISO()): AutoTask[] {
  const out: AutoTask[] = [];
  for (const hive of state.hives) {
    if (hive.status === 'Archived') continue;
    const mite = lastMite(state.logs, hive.id);
    const due = mite && mite.kind === 'mite' ? addDays(mite.date, 30) : today;
    if (hive.status === 'Active' || hive.status === 'Swarm' || mite) {
      out.push({
        id: `auto-mite-${hive.id}`,
        title: `${hive.name}: monthly mite check`,
        dueDate: due,
        hiveId: hive.id,
        kind: 'mite-check',
        overdue: due < today,
      });
    }
    for (const t of state.logs.filter((l) => l.hiveId === hive.id && l.kind === 'treatment')) {
      if (t.kind !== 'treatment') continue;
      const product = productById(t.productId);
      if (!product || product.doNotUse) continue;
      const removal = stripRemovalDate(t.date, product);
      const harvest = harvestSafeDate(t.date, product);
      if (removal) {
        out.push({
          id: `auto-strip-${t.id}`,
          title: `${hive.name}: remove ${product.name} strips`,
          dueDate: removal,
          hiveId: hive.id,
          kind: 'strip-removal',
          overdue: removal < today,
        });
      }
      if (harvest) {
        out.push({
          id: `auto-harvest-${t.id}`,
          title: `${hive.name}: harvest-safe after ${product.name}`,
          dueDate: harvest,
          hiveId: hive.id,
          kind: 'harvest-safe',
          overdue: harvest < today,
        });
      }
    }
  }
  return out.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function countdownLabel(target: string, today = todayISO()): string {
  const d = daysBetween(today, target);
  if (d === 0) return 'today';
  if (d === 1) return '1 day';
  if (d > 1) return `${d} days`;
  if (d === -1) return '1 day overdue';
  return `${Math.abs(d)} days overdue`;
}
