export type PrimaryTab = 'live' | 'dtc' | 'connection';

export type ScreenRoute =
  | { view: 'live' }
  | { view: 'pid-selector' }
  | { view: 'dtc' }
  | { view: 'dtc-detail'; dtcCode: string }
  | { view: 'connection' };

export type PidCategory = 'all' | 'motor' | 'combustible' | 'electrico';

export interface PidSensor {
  id: string; // e.g. '010C'
  shortCode: string; // e.g. 'PID 0C'
  name: string;
  shortName: string;
  category: Exclude<PidCategory, 'all'>;
  unit: string;
  enabled: boolean;
  prioritized: boolean;
  value: number;
  decimals: number;
  formatSpaceThousands?: boolean;
  showPlusSign?: boolean;
  minNormal: number;
  maxNormal: number;
  minSim: number;
  maxSim: number;
  maxObserved?: number;
  footerLeft?: string;
  footerRight?: string;
  footerRightTone?: 'secondary' | 'warning' | 'error';
  tone: 'primary' | 'secondary' | 'warning';
  icon: 'speed' | 'thermostat' | 'monitoring' | 'fuel' | 'air' | 'battery' | 'lambda' | 'timing';
  history: number[];
  searchKeywords: string;
}

export type DtcStatus = 'confirmed' | 'pending';

export interface FreezeFrameData {
  rpm: number;
  coolantTemp: number;
  engineLoad: number;
  mapPressure: number;
  stft: number;
  speed: number;
  rpmSeries: number[]; // 11 points from -4s to +4s; index 6 is trigger event (t = 0s)
  triggerIndex: number;
}

export interface WorkshopCheckItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface DtcRecord {
  code: string;
  module: string;
  ecuAddress: string;
  status: DtcStatus;
  mode: string;
  title: string;
  shortDescription: string;
  technicalDescription: string;
  summaryFreeze: string;
  distanceOrCycles: string;
  freezeFrame: FreezeFrameData;
  checklist: WorkshopCheckItem[];
}

export interface ElmAdapter {
  id: string;
  name: string;
  mac: string;
  transport: 'SPP' | 'BLE';
  ecuProtocol: string;
  latencyMs: number;
  baudKbps: number;
  firmware: string;
}

export interface AtLogEntry {
  id: string;
  command: string;
  response: string;
}
