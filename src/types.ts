export type HiveType = 'Flow Hive' | 'Langstroth' | 'Nuc' | 'Swarm trap';
export type HiveStatus = 'Restarting' | 'Active' | 'Swarm' | 'Archived';
export type TabId = 'hives' | 'log' | 'guide' | 'tasks';
export type LogKind = 'inspection' | 'mite' | 'treatment' | 'harvest';
export type MiteMethod = 'CO2' | 'Sugar Shake' | 'Alcohol Wash' | 'Soapy Water' | 'Sticky Mat';
export type BroodPattern = 'solid' | 'spotty' | 'poor' | 'none';
export type StoresLevel = 'low' | 'ok' | 'heavy';
export type Temperament = 'calm' | 'nervous' | 'defensive';

export interface Hive {
  id: string;
  name: string;
  type: HiveType;
  status: HiveStatus;
  queenRight: boolean;
  flowSuperOn: boolean;
  notes: string;
  createdAt: string;
  updatedAt?: string;
}

export interface InspectionEntry {
  id: string;
  hiveId: string;
  kind: 'inspection';
  date: string;
  queenSeen: boolean;
  eggs: boolean;
  broodPattern: BroodPattern;
  stores: StoresLevel;
  temperament: Temperament;
  flowSuperOn: boolean;
  notes: string;
  updatedAt?: string;
}

export interface MiteEntry {
  id: string;
  hiveId: string;
  kind: 'mite';
  date: string;
  method: MiteMethod;
  miteCount: number;
  beesSampled: number;
  notes: string;
  updatedAt?: string;
}

export interface TreatmentEntry {
  id: string;
  hiveId: string;
  kind: 'treatment';
  date: string;
  productId: string;
  notes: string;
  updatedAt?: string;
}

export interface HarvestEntry {
  id: string;
  hiveId: string;
  kind: 'harvest';
  date: string;
  framesHarvested: number;
  estimatedKg: number;
  notes: string;
  updatedAt?: string;
}

export type LogEntry = InspectionEntry | MiteEntry | TreatmentEntry | HarvestEntry;

export interface ManualTask {
  id: string;
  title: string;
  done: boolean;
  hiveId?: string;
  dueDate?: string;
  updatedAt?: string;
}

export type TombstoneKind = 'hive' | 'log' | 'task';

export interface Tombstone {
  id: string;
  kind: TombstoneKind;
  deletedAt: string;
}

export interface AppState {
  version: 1;
  hives: Hive[];
  logs: LogEntry[];
  tasks: ManualTask[];
  selectedHiveId: string;
  tombstones?: Tombstone[];
}

export interface AutoTask {
  id: string;
  title: string;
  dueDate: string;
  hiveId: string;
  kind: 'mite-check' | 'strip-removal' | 'harvest-safe';
  overdue: boolean;
}
