import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import type {
  AppState,
  BroodPattern,
  HarvestEntry,
  Hive,
  HiveStatus,
  HiveType,
  InspectionEntry,
  LogKind,
  ManualTask,
  MiteEntry,
  MiteMethod,
  StoresLevel,
  TabId,
  Temperament,
  TreatmentEntry,
} from './types';
import { formatAU, todayISO, uid } from './dates';
import { nvmmpStatus } from './nvmmp';
import {
  downloadFile,
  exportJson,
  loadState,
  logsToCsv,
  newHive,
  parseImport,
  saveState,
} from './storage';
import { harvestSafeDate, productById, PRODUCTS, stripRemovalDate } from './treatments';
import { CO2_STEPS, LINKS, SUGAR_STEPS } from './guide';
import { activeTreatments, autoTasks, countdownLabel, lastMite, logsForHive, nextDueForHive } from './tasks';

const TABS: { id: TabId; label: string }[] = [
  { id: 'hives', label: 'Hives' },
  { id: 'log', label: 'Log' },
  { id: 'guide', label: 'Guide' },
  { id: 'tasks', label: 'Tasks' },
];

const HIVE_TYPES: HiveType[] = ['Flow Hive', 'Langstroth', 'Nuc', 'Swarm trap'];
const HIVE_STATUSES: HiveStatus[] = ['Restarting', 'Active', 'Swarm', 'Archived'];
const MITE_METHODS: MiteMethod[] = ['CO2', 'Sugar Shake', 'Alcohol Wash', 'Soapy Water', 'Sticky Mat'];

function statusLabel(status: HiveStatus): string {
  return status === 'Restarting' ? 'Restart / Prep' : status;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [tab, setTab] = useState<TabId>('hives');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [detailHiveId, setDetailHiveId] = useState<string | null>(null);
  const [logKind, setLogKind] = useState<LogKind>('inspection');
  const today = todayISO();

  useEffect(() => {
    saveState(state);
  }, [state]);

  const selectedHive = state.hives.find((h) => h.id === state.selectedHiveId) ?? state.hives[0];
  const detailHive = state.hives.find((h) => h.id === detailHiveId) ?? null;

  function update(patch: Partial<AppState> | ((prev: AppState) => AppState)) {
    setState((prev) => (typeof patch === 'function' ? patch(prev) : { ...prev, ...patch }));
  }

  function updateHive(id: string, patch: Partial<Hive>) {
    update((prev) => ({
      ...prev,
      hives: prev.hives.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    }));
  }

  function openLog(hiveId: string, kind: LogKind) {
    update({ selectedHiveId: hiveId });
    setLogKind(kind);
    setDetailHiveId(null);
    setTab('log');
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <h1>Pimpama Flow Hive</h1>
          <p>Pimpama, SE QLD · offline hive log</p>
        </div>
        <button className="icon-btn" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
          ⚙
        </button>
      </header>

      {tab === 'hives' && (
        <HivesView
          state={state}
          today={today}
          onOpen={(id) => setDetailHiveId(id)}
          onAdd={() => {
            const hive = newHive(`Hive ${state.hives.length + 1}`, 'Flow Hive');
            update((prev) => ({
              ...prev,
              hives: [...prev.hives, hive],
              selectedHiveId: hive.id,
            }));
            setDetailHiveId(hive.id);
          }}
          onToggleSuper={(id, on) => updateHive(id, { flowSuperOn: on })}
        />
      )}

      {tab === 'log' && selectedHive && (
        <LogView
          state={state}
          hive={selectedHive}
          kind={logKind}
          today={today}
          onKind={setLogKind}
          onSelectHive={(id) => update({ selectedHiveId: id })}
          onSave={(entry) =>
            update((prev) => {
              const next = { ...prev, logs: [entry, ...prev.logs] };
              if (entry.kind === 'inspection') {
                next.hives = prev.hives.map((h) =>
                  h.id === entry.hiveId
                    ? { ...h, flowSuperOn: entry.flowSuperOn, queenRight: entry.queenSeen ? true : h.queenRight }
                    : h,
                );
              }
              return next;
            })
          }
        />
      )}

      {tab === 'guide' && <GuideView />}

      {tab === 'tasks' && (
        <TasksView
          state={state}
          today={today}
          onToggle={(id) =>
            update((prev) => ({
              ...prev,
              tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
            }))
          }
          onAdd={(title) =>
            update((prev) => ({
              ...prev,
              tasks: [...prev.tasks, { id: uid('task'), title, done: false }],
            }))
          }
          onOpenHive={(id) => {
            setDetailHiveId(id);
            setTab('hives');
          }}
        />
      )}

      <nav className="tabs" aria-label="Main">
        {TABS.map((item) => (
          <button
            key={item.id}
            className={tab === item.id ? 'active' : ''}
            onClick={() => {
              setTab(item.id);
              setDetailHiveId(null);
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {detailHive && (
        <HiveDetail
          hive={detailHive}
          state={state}
          today={today}
          onClose={() => setDetailHiveId(null)}
          onChange={(patch) => updateHive(detailHive.id, patch)}
          onLog={(kind) => openLog(detailHive.id, kind)}
        />
      )}

      {settingsOpen && (
        <SettingsSheet
          state={state}
          onClose={() => setSettingsOpen(false)}
          onChange={update}
        />
      )}
    </div>
  );
}

function HivesView({
  state,
  today,
  onOpen,
  onAdd,
  onToggleSuper,
}: {
  state: AppState;
  today: string;
  onOpen: (id: string) => void;
  onAdd: () => void;
  onToggleSuper: (id: string, on: boolean) => void;
}) {
  const visible = state.hives.filter((h) => h.status !== 'Archived');
  return (
    <section>
      <div className="spread" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Hives</h2>
        <button onClick={onAdd}>+ Add Hive</button>
      </div>
      {visible.length === 0 && <p className="empty">No active hives. Add one or restore from Settings.</p>}
      {visible.map((hive) => {
        const mite = lastMite(state.logs, hive.id);
        const treatments = activeTreatments(state.logs, hive.id, today);
        const due = nextDueForHive(state, hive, today);
        const treatment = treatments[0];
        const product = treatment ? productById(treatment.productId) : undefined;
        const removal = treatment && product ? stripRemovalDate(treatment.date, product) : null;
        return (
          <article
            key={hive.id}
            className="card hive-card"
            tabIndex={0}
            onClick={() => onOpen(hive.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onOpen(hive.id);
            }}
          >
            <div className="spread">
              <div>
                <h3>{hive.name}</h3>
                <p className="muted" style={{ margin: 0 }}>
                  {hive.type}
                </p>
              </div>
              <span className="badge">{statusLabel(hive.status)}</span>
            </div>
            <div className="row" style={{ marginTop: 10 }}>
              <span className={`badge ${hive.queenRight ? 'ok' : 'warn'}`}>
                {hive.queenRight ? 'Queen-right' : 'Queen unconfirmed'}
              </span>
              <span className={`badge ${hive.flowSuperOn ? 'on' : 'off'}`}>
                Flow Super {hive.flowSuperOn ? 'On' : 'Off'}
              </span>
            </div>
            <label className="toggle" onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={hive.flowSuperOn}
                onChange={(e) => onToggleSuper(hive.id, e.target.checked)}
              />
              Flow Super On/Off
            </label>
            <p>
              Last mite count:{' '}
              {mite && mite.kind === 'mite'
                ? `${mite.miteCount} (${mite.method}) · ${formatAU(mite.date)}`
                : 'none yet'}
            </p>
            {treatment && product && (
              <p>
                Active treatment: {product.name}
                {removal ? ` · strip removal ${countdownLabel(removal, today)}` : ''}
              </p>
            )}
            <p className="muted">Next due: {due ? formatAU(due) : '—'}</p>
          </article>
        );
      })}
    </section>
  );
}

function HiveDetail({
  hive,
  state,
  today,
  onClose,
  onChange,
  onLog,
}: {
  hive: Hive;
  state: AppState;
  today: string;
  onClose: () => void;
  onChange: (patch: Partial<Hive>) => void;
  onLog: (kind: LogKind) => void;
}) {
  const history = logsForHive(state.logs, hive.id);
  return (
    <div className="sheet" onClick={onClose}>
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="spread">
          <h2>{hive.name}</h2>
          <button className="ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="stack">
          <label className="field">
            Name
            <input value={hive.name} onChange={(e) => onChange({ name: e.target.value })} />
          </label>
          <label className="field">
            Type
            <select value={hive.type} onChange={(e) => onChange({ type: e.target.value as HiveType })}>
              {HIVE_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Status
            <select
              value={hive.status}
              onChange={(e) => onChange({ status: e.target.value as HiveStatus })}
            >
              {HIVE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {statusLabel(s)}
                </option>
              ))}
            </select>
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={hive.queenRight}
              onChange={(e) => onChange({ queenRight: e.target.checked })}
            />
            Queen-right
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={hive.flowSuperOn}
              onChange={(e) => onChange({ flowSuperOn: e.target.checked })}
            />
            Flow Super On
          </label>
        </div>
        <div className="seg four" style={{ margin: '12px 0' }}>
          <button onClick={() => onLog('inspection')}>Log inspection</button>
          <button onClick={() => onLog('mite')}>Log mite check</button>
          <button onClick={() => onLog('treatment')}>Log treatment</button>
          <button onClick={() => onLog('harvest')}>Log harvest</button>
        </div>
        <h3>History</h3>
        {history.length === 0 && <p className="muted">No logs yet.</p>}
        {history.map((log) => (
          <HistoryItem key={log.id} log={log} today={today} />
        ))}
      </div>
    </div>
  );
}

function HistoryItem({ log, today }: { log: AppState['logs'][number]; today: string }) {
  if (log.kind === 'inspection') {
    return (
      <div className="history-item">
        <strong>Inspection · {formatAU(log.date)}</strong>
        <p className="muted">
          Queen {log.queenSeen ? 'seen' : 'not seen'} · eggs {log.eggs ? 'yes' : 'no'} · brood {log.broodPattern} ·
          stores {log.stores} · {log.temperament} · Flow Super {log.flowSuperOn ? 'on' : 'off'}
        </p>
        {log.notes && <p>{log.notes}</p>}
      </div>
    );
  }
  if (log.kind === 'mite') {
    const status = nvmmpStatus(log.date, log.method, log.miteCount, log.beesSampled);
    return (
      <div className="history-item">
        <strong>
          Mite check · {formatAU(log.date)} · {log.method}
        </strong>
        <p>
          {log.miteCount} mites / {log.beesSampled} bees{' '}
          <span className={`badge ${status.band === 'treat' ? 'treat' : status.band === 'plan' ? 'warn' : 'ok'}`}>
            {status.label}
          </span>
        </p>
        <p className="muted">{status.detail}</p>
      </div>
    );
  }
  if (log.kind === 'treatment') {
    const product = productById(log.productId);
    const removal = product ? stripRemovalDate(log.date, product) : null;
    const harvest = product ? harvestSafeDate(log.date, product) : null;
    return (
      <div className="history-item">
        <strong>
          Treatment · {formatAU(log.date)} · {product?.name ?? log.productId}
        </strong>
        <p className="muted">
          {removal ? `Strip removal ${formatAU(removal)} (${countdownLabel(removal, today)})` : 'No strip removal date listed'}
          {harvest ? ` · harvest-safe ${formatAU(harvest)}` : ''}
        </p>
      </div>
    );
  }
  return (
    <div className="history-item">
      <strong>Harvest · {formatAU(log.date)}</strong>
      <p className="muted">
        {log.framesHarvested} frames · {log.estimatedKg} kg
      </p>
      {log.notes && <p>{log.notes}</p>}
    </div>
  );
}

function LogView({
  state,
  hive,
  kind,
  today,
  onKind,
  onSelectHive,
  onSave,
}: {
  state: AppState;
  hive: Hive;
  kind: LogKind;
  today: string;
  onKind: (k: LogKind) => void;
  onSelectHive: (id: string) => void;
  onSave: (entry: AppState['logs'][number]) => void;
}) {
  return (
    <section>
      <h2>Log</h2>
      <label className="field">
        Hive
        <select value={hive.id} onChange={(e) => onSelectHive(e.target.value)}>
          {state.hives
            .filter((h) => h.status !== 'Archived')
            .map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
        </select>
      </label>
      <div className="seg four" style={{ margin: '12px 0' }}>
        {(['inspection', 'mite', 'treatment', 'harvest'] as LogKind[]).map((k) => (
          <button key={k} className={kind === k ? 'active' : ''} onClick={() => onKind(k)}>
            {k === 'mite' ? 'Mite Check' : k[0].toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>
      {kind === 'inspection' && <InspectionForm hive={hive} today={today} onSave={onSave} />}
      {kind === 'mite' && <MiteForm hive={hive} today={today} onSave={onSave} />}
      {kind === 'treatment' && <TreatmentForm hive={hive} today={today} onSave={onSave} />}
      {kind === 'harvest' && <HarvestForm hive={hive} today={today} onSave={onSave} />}
    </section>
  );
}

function InspectionForm({
  hive,
  today,
  onSave,
}: {
  hive: Hive;
  today: string;
  onSave: (entry: InspectionEntry) => void;
}) {
  const [date, setDate] = useState(today);
  const [queenSeen, setQueenSeen] = useState(false);
  const [eggs, setEggs] = useState(false);
  const [broodPattern, setBroodPattern] = useState<BroodPattern>('solid');
  const [stores, setStores] = useState<StoresLevel>('ok');
  const [temperament, setTemperament] = useState<Temperament>('calm');
  const [flowSuperOn, setFlowSuperOn] = useState(hive.flowSuperOn);
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave({
      id: uid('log'),
      hiveId: hive.id,
      kind: 'inspection',
      date,
      queenSeen,
      eggs,
      broodPattern,
      stores,
      temperament,
      flowSuperOn,
      notes,
    });
    setNotes('');
    setSaved(true);
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h3>Inspection</h3>
      <label className="field">
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label className="toggle">
        <input type="checkbox" checked={queenSeen} onChange={(e) => setQueenSeen(e.target.checked)} />
        Queen seen
      </label>
      <label className="toggle">
        <input type="checkbox" checked={eggs} onChange={(e) => setEggs(e.target.checked)} />
        Eggs seen
      </label>
      <label className="field">
        Brood pattern
        <select value={broodPattern} onChange={(e) => setBroodPattern(e.target.value as BroodPattern)}>
          <option value="solid">Solid</option>
          <option value="spotty">Spotty</option>
          <option value="poor">Poor</option>
          <option value="none">None</option>
        </select>
      </label>
      <label className="field">
        Stores
        <select value={stores} onChange={(e) => setStores(e.target.value as StoresLevel)}>
          <option value="low">Low</option>
          <option value="ok">OK</option>
          <option value="heavy">Heavy</option>
        </select>
      </label>
      <label className="field">
        Temperament
        <select value={temperament} onChange={(e) => setTemperament(e.target.value as Temperament)}>
          <option value="calm">Calm</option>
          <option value="nervous">Nervous</option>
          <option value="defensive">Defensive</option>
        </select>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={flowSuperOn} onChange={(e) => setFlowSuperOn(e.target.checked)} />
        Flow Super on
      </label>
      <label className="field">
        Notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <button type="submit">Save inspection</button>
      {saved && <p className="muted">Saved on this device.</p>}
    </form>
  );
}

function MiteForm({
  hive,
  today,
  onSave,
}: {
  hive: Hive;
  today: string;
  onSave: (entry: MiteEntry) => void;
}) {
  const [date, setDate] = useState(today);
  const [method, setMethod] = useState<MiteMethod>('Sugar Shake');
  const [miteCount, setMiteCount] = useState(0);
  const [beesSampled, setBeesSampled] = useState(300);
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);
  const status = nvmmpStatus(date, method, miteCount, beesSampled);

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave({
      id: uid('log'),
      hiveId: hive.id,
      kind: 'mite',
      date,
      method,
      miteCount,
      beesSampled,
      notes,
    });
    setSaved(true);
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h3>Mite Check</h3>
      <label className="field">
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label className="field">
        Method
        <select value={method} onChange={(e) => setMethod(e.target.value as MiteMethod)}>
          {MITE_METHODS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <label className="field">
        Mite count
        <input
          type="number"
          min={0}
          value={miteCount}
          onChange={(e) => setMiteCount(Number(e.target.value))}
        />
      </label>
      <label className="field">
        Bees sampled
        <input
          type="number"
          min={1}
          value={beesSampled}
          onChange={(e) => setBeesSampled(Number(e.target.value))}
        />
      </label>
      <div className={`callout ${status.band === 'treat' ? 'danger' : status.band === 'not-nvmmp' ? '' : 'ok'}`}>
        <strong>{status.label}</strong>
        <p>{status.detail}</p>
        {method === 'CO2' && (
          <p>Confirm a treatment decision with a sugar shake or alcohol wash.</p>
        )}
        {method === 'Sticky Mat' && <p>QLD: sticky mats show presence or absence only.</p>}
      </div>
      <label className="field">
        Notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <button type="submit">Save mite check</button>
      {saved && <p className="muted">Saved on this device.</p>}
    </form>
  );
}

function TreatmentForm({
  hive,
  today,
  onSave,
}: {
  hive: Hive;
  today: string;
  onSave: (entry: TreatmentEntry) => void;
}) {
  const [date, setDate] = useState(today);
  const [productId, setProductId] = useState('formic-pro');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);
  const product = productById(productId)!;
  const removal = stripRemovalDate(date, product);
  const harvest = harvestSafeDate(date, product);
  const superConflict = hive.flowSuperOn && product.supersOn === false;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (product.doNotUse) return;
    onSave({
      id: uid('log'),
      hiveId: hive.id,
      kind: 'treatment',
      date,
      productId,
      notes,
    });
    setSaved(true);
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h3>Treatment</h3>
      <label className="field">
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label className="field">
        Product
        <select value={productId} onChange={(e) => setProductId(e.target.value)}>
          {PRODUCTS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.permit})
            </option>
          ))}
        </select>
      </label>
      <p className="muted">
        {product.active} · {product.status}
      </p>
      <p>
        Flow Super:{' '}
        <span className={`badge ${product.supersOn ? 'on' : 'off'}`}>
          {product.supersOn ? 'Supers On OK' : 'Supers Off'}
        </span>
      </p>
      <p className="muted">{product.supersNote}</p>
      {superConflict && (
        <div className="callout danger">
          Flow Super is currently On for {hive.name}. {product.name} requires honey supers off.
        </div>
      )}
      {product.warning && <div className="callout danger">{product.warning}</div>}
      {product.id === 'formic-pro' && (
        <div className="callout">
          QLD permit PER95344v2: only 2 strips for 7 days on the lower brood top bars. 1-strip 10+10 day and
          bottom-tray placement are not specified on the permit.
        </div>
      )}
      <p>Withholding: {product.withholding}</p>
      <p>Temp: {product.temp}</p>
      <p>{product.dose}</p>
      {removal && <p>Strip removal date: {formatAU(removal)}</p>}
      {harvest && (
        <p>
          Harvest-safe date: {formatAU(harvest)}
          {product.id === 'formic-pro' ? ' (7 days treatment + 14 days withholding)' : ''}
        </p>
      )}
      <label className="field">
        Notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <button type="submit" disabled={product.doNotUse}>
        {product.doNotUse ? 'DO NOT USE' : 'Save treatment'}
      </button>
      {saved && <p className="muted">Saved on this device.</p>}
    </form>
  );
}

function HarvestForm({
  hive,
  today,
  onSave,
}: {
  hive: Hive;
  today: string;
  onSave: (entry: HarvestEntry) => void;
}) {
  const [date, setDate] = useState(today);
  const [framesHarvested, setFrames] = useState(0);
  const [estimatedKg, setKg] = useState(0);
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave({
      id: uid('log'),
      hiveId: hive.id,
      kind: 'harvest',
      date,
      framesHarvested,
      estimatedKg,
      notes,
    });
    setSaved(true);
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h3>Harvest</h3>
      <label className="field">
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label className="field">
        Frames harvested
        <input type="number" min={0} value={framesHarvested} onChange={(e) => setFrames(Number(e.target.value))} />
      </label>
      <label className="field">
        Estimated kg
        <input
          type="number"
          min={0}
          step={0.1}
          value={estimatedKg}
          onChange={(e) => setKg(Number(e.target.value))}
        />
      </label>
      <label className="field">
        Notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <button type="submit">Save harvest</button>
      {saved && <p className="muted">Saved on this device.</p>}
    </form>
  );
}

function GuideView() {
  const [proc, setProc] = useState<'co2' | 'sugar' | 'drop'>('co2');
  return (
    <section>
      <h2>Pimpama SE QLD Varroa Field Guide</h2>
      <p className="muted">Facts checked 27 Dec 2026. Flow Super is treated as a honey super for these rules.</p>

      <article className="card">
        <h3>Seasonal Plan (Pimpama SE QLD)</h3>
        <p>
          Monitor monthly (every 3–6 weeks) with a 300-bee (~½ cup) wash, plus pre- and post-treatment checks.
          Report detections within 24 h via Bee 123. SE QLD hives brood almost year-round, so monitor closely
          even in winter.
        </p>
        <p>
          <strong>1 Mar–30 Nov:</strong> 1–4 mites/300 bees = plan; 5+ = treat.
          <br />
          <strong>1 Dec–28/29 Feb:</strong> 1–8 mites/300 bees = plan; 9+ = treat.
        </p>
        <p>
          Restart: let a new nuc or caught swarm settle a few days, then run a baseline 300-bee wash. Before the
          Flow Super goes on (or while broodless in a swarm) is the cleanest window for a knockdown if needed.
        </p>
        <p>
          <strong>Cooler months (approx. Apr–Oct, daytime highs 10–29.5 °C):</strong> Formic Pro (PER95344v2), 2
          strips for 7 days. Supers may stay on; 2-week harvest withholding after treatment ends. Colony ≥ 6
          frames of bees; full-width open entrance; do not use with vented/screened bottom boards (close/seal
          bottom tray); check queen-right 1 month later.
        </p>
        <p>
          <strong>Warmer months (approx. Nov–Mar, daytime highs &gt; 29.5 °C):</strong> Aluen CAP (PER95790), 4
          strips for an 8–10 frame hive (2 for a 5–6 frame nuc) for 42 days. Supers on; 0-day withholding after
          removal. Broodless knockdown: Api-Bioxal (PER94609/PER96496), 0-day withholding, max 2 treatments/year
          (min 5 days apart). Third rotation, Flow Super OFF: Apiguard (Reg 65570 + PER94655), 6 weeks, up to
          40 °C.
        </p>
        <div className="callout danger">
          SE QLD synthetic resistance: Biosecurity QLD (1 Dec 2026) reports resistance to pyrethroids
          (Bayvarol/Apistan) and amitraz (Apivar/Apitraz) in South East Queensland. Avoid synthetics as
          first-line. Apistan permit is expired (AHBIC, 28 Oct 2026) — do not use.
        </div>
        <p className="muted">
          Hyperthermia (40–42 °C for 1.5–3 h) is a recognised mechanical control, but about $6,000 capital cost
          and not recommended for a single backyard Flow Hive.
        </p>
      </article>

      <article className="card">
        <h3>APVMA Treatment & Flow Super Table</h3>
        <p className="muted">Sources: AHBIC table 28 Oct 2026 unless noted. Flow Frame plastic compatibility: unknown.</p>
        <div className="stack">
          {PRODUCTS.map((p) => (
            <div key={p.id} className={`callout ${p.doNotUse ? 'danger' : ''}`}>
              <div className="spread">
                <strong>{p.name}</strong>
                <span className={`badge ${p.supersOn ? 'on' : 'off'}`}>
                  Supers {p.supersOn ? 'On' : 'Off'}
                </span>
              </div>
              <p className="muted" style={{ margin: '6px 0' }}>
                {p.permit} · {p.active}
              </p>
              <p style={{ margin: '4px 0' }}>Withholding: {p.withholding}</p>
              <p style={{ margin: '4px 0' }}>Temp: {p.temp}</p>
              {p.doNotUse && <p style={{ margin: '6px 0 0' }}>DO NOT USE</p>}
            </div>
          ))}
        </div>
      </article>

      <article className="card">
        <h3>Formic Pro 1-Strip vs 2-Strip & Tray</h3>
        <div className="callout danger">
          Only 2 strips for 7 days on the top bars of the lower brood chamber is specified in APVMA PER95344v2
          for QLD. The 1-strip (10 + 10 day) method and putting strips in the bottom tray are not specified on
          that permit.
        </div>
        <p>
          <strong>Flow Hive videos (5 Aug 2025 Q&A and 11 Mar 2026 how-to):</strong> “two pads for 14 days” or
          “one pad for 10 days and then swap it for the other pad for another 10 days” as a gentler dose. One
          pad placed central. Small colonies often use one pad. Honey super can stay on; wait 2 weeks after
          treatment. Flow Hive’s 14-day wording does not match the Australian permit or the Flow Hive AU product
          page, which both say 7 days.
        </p>
        <p>
          <strong>Tray:</strong> Flow Hive said pads can go in the pest management tray and “it works just the
          same”, and also that this is off-label. PER95344v2 has no tray placement.
        </p>
        <p>
          Permit: 2 strips/hive, 7 days. Daytime high 10–29.5 °C. Do not harvest for 2 weeks from the end of
          treatment. Screen bottom boards closed. Minimum one month between applications. Manufacturer NZ/AU
          guide (Mar 2026): always use two strips.
        </p>
        <p>
          <a href={LINKS.per95344} target="_blank" rel="noreferrer">
            PER95344 Version 2 (Wayback copy, 4 Jun 2026)
          </a>
          {' · '}
          <a href={LINKS.formicQa} target="_blank" rel="noreferrer">
            Flow Hive Formic Pro Q&A
          </a>
          {' · '}
          <a href={LINKS.nodGuide} target="_blank" rel="noreferrer">
            NOD NZ/AU Formic Pro guide
          </a>
        </p>
      </article>

      <article className="card">
        <h3>Step-by-step procedures</h3>
        <div className="seg" style={{ marginBottom: 10 }}>
          <button className={proc === 'co2' ? 'active' : ''} onClick={() => setProc('co2')}>
            CO₂ Check
          </button>
          <button className={proc === 'sugar' ? 'active' : ''} onClick={() => setProc('sugar')}>
            Sugar Shake
          </button>
          <button className={proc === 'drop' ? 'active' : ''} onClick={() => setProc('drop')}>
            Mite Drop
          </button>
        </div>
        {proc === 'co2' && (
          <div>
            <p>Flow Hive 2 × ½-cup lunchbox method (video 18 Jun 2025).</p>
            <ol className="steps">
              {CO2_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="callout">
              USDA-ARS (Journal of Apicultural Research, 29 Aug 2026): EasyCheck CO₂ injector average efficacy
              16.0%, lab CO₂ tank 40.4%; under 10% at low infestations. CO₂ is not an NVMMP 300-bee method.
              Confirm treatment decisions with sugar shake or alcohol wash.
            </div>
            <a href={LINKS.co2Video} target="_blank" rel="noreferrer">
              Flow Hive CO₂ video
            </a>
            {' · '}
            <a href={LINKS.usdaCo2} target="_blank" rel="noreferrer">
              USDA-ARS CO₂ study
            </a>
          </div>
        )}
        {proc === 'sugar' && (
          <div>
            <p>Biosecurity Queensland, last updated 15 May 2026. Sugar shake is less efficient than alcohol wash; icing sugar can kill some sampled bees over following days. Do not do it during honey flows.</p>
            <ol className="steps">
              {SUGAR_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p>
              NVMMP per 300 bees / ½ cup: 1 Mar–30 Nov 1–4 plan, 5+ treat. Summer 1–8 plan, 9+ treat.
            </p>
            <a href={LINKS.qldCheck} target="_blank" rel="noreferrer">
              Biosecurity QLD check page
            </a>
            {' · '}
            <a href={LINKS.nvmmpMonitoring} target="_blank" rel="noreferrer">
              NVMMP monitoring
            </a>
          </div>
        )}
        {proc === 'drop' && (
          <div>
            <p>
              QLD (15 May 2026): sticky mats show presence or absence only, not used to determine mite threshold
              levels. Leave 3–5 days with a mesh screen over the mat, then check. Not a quick check. Accuracy
              depends on brood.
            </p>
            <p>
              Flow Hive: mite drop is not a reliable load measure. Watch the tray during treatment. The day after
              two Formic Pro pads, a high mite load can drop thousands of mites into the tray; mites from capped
              brood drop a few days later as brood emerges.
            </p>
            <div className="callout">
              A short tray check (for example 24–72 h) can show presence or knockdown, but it does not give mites
              per 300 bees, so it cannot be compared with the 5+ / 9+ thresholds.
            </div>
          </div>
        )}
      </article>

      <details>
        <summary>CO₂ Check (full)</summary>
        <ol className="steps">
          {CO2_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </details>
      <details>
        <summary>Sugar Shake (full)</summary>
        <ol className="steps">
          {SUGAR_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </details>
      <details>
        <summary>Mite Drop / Sticky Mat (full)</summary>
        <p>Leave sticky mat 3–5 days with a mesh screen, then check presence or absence only.</p>
      </details>

      <article className="card">
        <h3>Verified Links & Reporting</h3>
        <p>
          Varroa destructor is category 2 restricted matter in QLD and still notifiable. Report within 24 h via
          Bee 123.
        </p>
        <ul>
          <LinkItem href={LINKS.qldVarroa}>Biosecurity Queensland varroa mite</LinkItem>
          <LinkItem href={LINKS.qldCheck}>Biosecurity QLD — check your hives</LinkItem>
          <LinkItem href={LINKS.ahbicTable}>AHBIC Varroa Chemical Treatment Table (28 Oct 2026)</LinkItem>
          <LinkItem href={LINKS.nvmmpChemicals}>NVMMP chemical control options</LinkItem>
          <LinkItem href={LINKS.nvmmpMonitoring}>NVMMP monitoring</LinkItem>
          <LinkItem href={LINKS.nvmmpIpm}>NVMMP IPM</LinkItem>
          <LinkItem href={LINKS.nvmmpPlan}>NVMMP treatment plan</LinkItem>
          <LinkItem href={LINKS.nvmmpFormic}>NVMMP Formic Pro</LinkItem>
          <LinkItem href={LINKS.nvmmpAluen}>NVMMP Aluen CAP</LinkItem>
          <LinkItem href={LINKS.nvmmpBioxalSol}>NVMMP Api-Bioxal solution</LinkItem>
          <LinkItem href={LINKS.flowFormicProduct}>Flow Hive AU Formic Pro</LinkItem>
          <LinkItem href={LINKS.formicVideo}>How to apply Formic Pro (11 Mar 2026)</LinkItem>
          <LinkItem href={LINKS.formicQa}>Formic Pro / MAQS Q&A (5 Aug 2025)</LinkItem>
          <LinkItem href={LINKS.co2Video}>Using CO₂ to monitor (Jun 2025)</LinkItem>
          <LinkItem href={LINKS.monitoringMethods}>Monitoring methods (19 Dec 2025)</LinkItem>
          <LinkItem href={LINKS.flowOxalicStrips}>Oxalic drizzle and strip treatments</LinkItem>
        </ul>
      </article>
    </section>
  );
}

function LinkItem({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    </li>
  );
}

function TasksView({
  state,
  today,
  onToggle,
  onAdd,
  onOpenHive,
}: {
  state: AppState;
  today: string;
  onToggle: (id: string) => void;
  onAdd: (title: string) => void;
  onOpenHive: (id: string) => void;
}) {
  const autos = useMemo(() => autoTasks(state, today), [state, today]);
  const [draft, setDraft] = useState('');
  return (
    <section>
      <h2>Tasks</h2>
      <article className="card">
        <h3>Due from hive logs</h3>
        {autos.length === 0 && <p className="muted">No automatic dates yet. Log a mite check or treatment.</p>}
        {autos.map((task) => (
          <div key={task.id} className="history-item">
            <button className="ghost" onClick={() => onOpenHive(task.hiveId)} style={{ width: '100%', textAlign: 'left' }}>
              <strong>{task.title}</strong>
              <div className="muted">
                {formatAU(task.dueDate)} · {countdownLabel(task.dueDate, today)}
                {task.overdue ? ' · overdue' : ''}
              </div>
            </button>
          </div>
        ))}
      </article>
      <article className="card">
        <h3>Restart & seasonal checklist</h3>
        {state.tasks.map((task: ManualTask) => (
          <label key={task.id} className="task">
            <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
            <span style={{ paddingTop: 10, textDecoration: task.done ? 'line-through' : undefined }}>{task.title}</span>
          </label>
        ))}
        <form
          className="stack"
          style={{ marginTop: 12 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            onAdd(draft.trim());
            setDraft('');
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a checklist item"
          />
          <button type="submit">Add task</button>
        </form>
      </article>
    </section>
  );
}

function SettingsSheet({
  state,
  onClose,
  onChange,
}: {
  state: AppState;
  onClose: () => void;
  onChange: (patch: Partial<AppState> | ((prev: AppState) => AppState)) => void;
}) {
  const [importError, setImportError] = useState('');
  return (
    <div className="sheet" onClick={onClose}>
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="spread">
          <h2>Settings</h2>
          <button className="ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="muted">Logs stay in this browser’s localStorage. Export a backup before clearing Safari data.</p>
        <h3>Hives</h3>
        {state.hives.map((hive) => (
          <div key={hive.id} className="card">
            <strong>{hive.name}</strong>
            <p className="muted">
              {hive.type} · {statusLabel(hive.status)}
            </p>
            <div className="row">
              {hive.status !== 'Archived' ? (
                <button
                  className="ghost"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      hives: prev.hives.map((h) => (h.id === hive.id ? { ...h, status: 'Archived' } : h)),
                    }))
                  }
                >
                  Archive
                </button>
              ) : (
                <button
                  className="ghost"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      hives: prev.hives.map((h) => (h.id === hive.id ? { ...h, status: 'Restarting' } : h)),
                    }))
                  }
                >
                  Restore
                </button>
              )}
            </div>
          </div>
        ))}
        <div className="stack">
          <button
            onClick={() => downloadFile(`pimpama-hive-backup-${todayISO()}.json`, exportJson(state), 'application/json')}
          >
            Export JSON
          </button>
          <button
            onClick={() => downloadFile(`pimpama-hive-logs-${todayISO()}.csv`, logsToCsv(state), 'text/csv')}
          >
            Export Logs CSV
          </button>
          <label className="field">
            Import JSON backup
            <input
              type="file"
              accept="application/json,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const next = parseImport(await file.text());
                  onChange(next);
                  setImportError('');
                } catch (err) {
                  setImportError(err instanceof Error ? err.message : 'Could not import backup');
                }
              }}
            />
          </label>
          {importError && <p className="callout danger">{importError}</p>}
        </div>
        <h3>Gear & suppliers</h3>
        <ul>
          <LinkItem href={LINKS.flowFormicProduct}>Flow Hive AU — Formic Pro</LinkItem>
          <LinkItem href={LINKS.flowOxalicProduct}>Flow Hive AU — Oxalic Acid</LinkItem>
          <LinkItem href={LINKS.flowWhatToDo}>Flow Hive AU — Varroa, what do I need to do?</LinkItem>
          <LinkItem href={LINKS.flowVarroaShb}>Flow Hive AU — Varroa + Small Hive Beetle</LinkItem>
        </ul>
        <p className="muted">
          Add to Home Screen in Safari for offline use beside the hive. All records stay on this phone.
        </p>
      </div>
    </div>
  );
}
