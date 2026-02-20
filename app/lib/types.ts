export type PerspectiveId =
  | 'far-left'
  | 'progressive'
  | 'center-left'
  | 'skeptic'
  | 'moderate-conservative'
  | 'center-right'
  | 'far-right';

export interface Perspective {
  id: PerspectiveId;
  label: string;
  description: string;
  color: string;
  position: number; // 1–7
}

export const PERSPECTIVES: Record<PerspectiveId, Perspective> = {
  'far-left':             { id: 'far-left',             label: 'Far-Left',              description: 'Revolutionary, anti-establishment, systemic change',           color: '#7f1d1d', position: 1 },
  'progressive':          { id: 'progressive',          label: 'Progressive',           description: 'Bold reform, social justice, expanded government programs',     color: '#dc2626', position: 2 },
  'center-left':          { id: 'center-left',          label: 'Center-Left',           description: 'Pragmatic liberal, evidence-based, incremental reform',         color: '#f87171', position: 3 },
  'skeptic':              { id: 'skeptic',               label: 'Independent Skeptic',   description: 'Distrusts both parties, values accountability and results',     color: '#6b7280', position: 4 },
  'moderate-conservative':{ id: 'moderate-conservative', label: 'Moderate Conservative', description: 'Pragmatic center-right, bipartisan when practical',            color: '#60a5fa', position: 5 },
  'center-right':         { id: 'center-right',          label: 'Center-Right',          description: 'Limited government, free markets, constitutional principles',   color: '#2563eb', position: 6 },
  'far-right':            { id: 'far-right',             label: 'Far-Right',             description: 'America First, strong borders, traditional values',             color: '#1e3a8a', position: 7 },
};

export const PERSPECTIVES_LIST = Object.values(PERSPECTIVES).sort((a, b) => a.position - b.position);
