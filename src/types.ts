export interface Block {
  id: string;
  sector: string;
  start: string;
  months: number;
}

export interface Evaluation {
  ap1: number; ap2: number; ap3: number; ap4: number; ap5: number; ap6: number;
  at1: number; at2: number;
}

export interface ActivityRecord {
  id: string;
  date: string;
  title: string;
  type: string;
  local?: string;
  duration?: string;
  entity?: string;
  classification?: string;
  role?: string;
}

export interface Resident {
  id: string;
  name: string;
  start: string;
  generated: boolean;
  blocks: Block[];
  evaluation?: Evaluation;
  activities?: {
    formacao: ActivityRecord[];
    palestrante: ActivityRecord[];
    investigadora: ActivityRecord[];
  };
}

export interface SectorMeta {
  label: string;
  short: string;
  min: number;
  max: number;
  mandatory: boolean;
  color: string;
  theory: string;
  objectives: string[];
}
