// Reaktor – Kernregeln (v0.3). Reines, deterministisches Modul ohne Oberfläche.
// Zwei Varianten zum Vergleich (Wahl des Besitzers 20.12.):
//   V1 „Leiste“:   Der Impuls läuft von links nach rechts durch ALLE Teile der Leiste.
//   V3 „Nachbarn“: Kein Weg. Jedes Teil ist eine Zelle im Raster und wirkt auf seine Nachbarn.
// Jede Regel hier steht 1:1 im Regeltext (texts.ts). Keine versteckten Werte.

export type PartType =
  | 'verstaerker' | 'kondensator' | 'ueberlader' | 'spiegel' | 'kuehler'
  | 'splitter' | 'sammler' | 'isolator' | 'leerlauf' | 'lecktank';

export type Variant = 'v1' | 'v3';

/** Hitze je Teil (beide Varianten gleich, bestätigt 20.12.). */
export const HEAT: Record<PartType, number> = {
  verstaerker: 10, kondensator: 20, ueberlader: 35, spiegel: 0, kuehler: -15,
  splitter: 15, sammler: 10, isolator: 0, leerlauf: 5, lecktank: 15,
};

export const START_VALUE = 5;
export const ISOLATOR_COOLING = 5;

export interface Board { w: number; h: number; cells: (PartType | null)[] }

export function emptyBoard(variant: Variant): Board {
  return variant === 'v1' ? { w: 8, h: 1, cells: Array(8).fill(null) } : { w: 4, h: 4, cells: Array(16).fill(null) };
}

/** Nachbarn: V1 links/rechts in der Leiste, V3 oben/unten/links/rechts. Leere Felder zählen nicht. */
export function neighbors(b: Board, i: number): number[] {
  const x = i % b.w, y = Math.floor(i / b.w);
  const out: number[] = [];
  const add = (nx: number, ny: number) => {
    if (nx < 0 || ny < 0 || nx >= b.w || ny >= b.h) return;
    const j = ny * b.w + nx;
    if (b.cells[j]) out.push(j);
  };
  add(x - 1, y); add(x + 1, y); add(x, y - 1); add(x, y + 1);
  return out;
}

/** Hitze = Summe aller Teile. Ein Isolator kühlt jedes Nachbarteil um 5. Die Hitze fällt nie unter 0. */
export function totalHeat(b: Board): number {
  let h = 0;
  b.cells.forEach((p, i) => {
    if (!p) return;
    h += HEAT[p];
    if (p === 'isolator') h -= ISOLATOR_COOLING * neighbors(b, i).length;
  });
  return Math.max(0, h);
}

export type CellState = 'counts' | 'cools' | 'dead';
export interface Step { i: number; text: string }
export interface Result {
  energy: number; heat: number; meltdown: boolean; score: number;
  steps: Step[];
  /** Für jedes Feld: zählt es, kühlt es nur, oder hat es keine Wirkung? */
  state: (CellState | null)[];
}

// ---------- V1: Leiste ----------
type Effect = (v: number, g: number, passed: number) => number;
const V1_EFFECT: Partial<Record<PartType, Effect>> = {
  verstaerker: (v, g) => v + 3 * g,
  kondensator: v => v * 2,
  ueberlader: v => v * 3,
  kuehler: v => v - 2,
  sammler: (v, g, passed) => v + passed * g,
};

export function evalV1(b: Board): { energy: number; steps: Step[]; state: (CellState | null)[] } {
  let v = START_VALUE, g = 1, passed = 0;
  let prev: { type: PartType } | null = null;
  const gabels: number[] = [];
  const gabelCounted = new Set<number>();
  const PLUS: PartType[] = ['verstaerker', 'sammler'];
  const steps: Step[] = [];
  const state: (CellState | null)[] = b.cells.map(p => (p ? 'dead' : null));
  const applyPart = (t: PartType, i: number, label: string): boolean => {
    const before = v;
    if (t === 'splitter') {
      g *= 2;
      gabels.push(i);
      steps.push({ i, text: `${label}: Plus-Teile ab jetzt ×${g}` });
      return true;
    }
    const eff = V1_EFFECT[t];
    if (!eff) return false;
    v = eff(v, g, passed);
    if (PLUS.includes(t) && g > 1 && v !== before) gabels.forEach(k => { gabelCounted.add(k); });
    steps.push({ i, text: `${label}: ${before} → ${v}` });
    return v !== before;
  };
  b.cells.forEach((p, i) => {
    if (!p) return;
    let counted = false;
    if (p === 'spiegel') {
      if (prev) counted = applyPart(prev.type, i, `Echo (${prev.type})`);
      else steps.push({ i, text: 'Echo: kein Teil davor' });
    } else if (V1_EFFECT[p] || p === 'splitter') {
      counted = applyPart(p, i, p);
      prev = { type: p };
    }
    if (p === 'splitter') counted = false; // wird unten gesetzt, wenn ein Plus-Teil danach doppelt wirkt
    state[i] = counted ? 'counts' : p === 'isolator' && neighbors(b, i).length ? 'cools' : 'dead';
    passed++;
  });
  // Gabel zählt nur, wenn danach wirklich ein Plus-Teil doppelt gewirkt hat.
  gabels.forEach(k => { if (b.cells[k] === 'splitter') state[k] = gabelCounted.has(k) ? 'counts' : 'dead'; });
  // Ein Echo, das eine Gabel wiederholt, zählt ebenso nur mit Wirkung.
  b.cells.forEach((p, i) => { if (p === 'spiegel' && gabels.includes(i)) state[i] = gabelCounted.has(i) ? 'counts' : 'dead'; });
  return { energy: v, steps, state };
}

// ---------- V3: Nachbarn ----------
const MULT: Partial<Record<PartType, number>> = { kondensator: 2, ueberlader: 3 };
const ENERGY_TYPES: PartType[] = ['verstaerker', 'sammler', 'spiegel', 'kuehler'];

function baseV3(b: Board, i: number): number {
  const p = b.cells[i];
  if (p === 'verstaerker') return 3;
  if (p === 'sammler') return neighbors(b, i).length;
  if (p === 'kuehler') return -2;
  return 0;
}

export function evalV3(b: Board): { energy: number; steps: Step[]; state: (CellState | null)[] } {
  const steps: Step[] = [];
  const state: (CellState | null)[] = b.cells.map(p => (p ? 'dead' : null));
  let energy = START_VALUE;
  b.cells.forEach((p, i) => {
    if (!p || !ENERGY_TYPES.includes(p)) return;
    const nb = neighbors(b, i);
    let base = p === 'spiegel'
      ? Math.max(0, ...nb.map(j => (b.cells[j] === 'spiegel' ? 0 : baseV3(b, j))))
      : baseV3(b, i);
    const splitBonus = 2 * nb.filter(j => b.cells[j] === 'splitter').length;
    base += splitBonus;
    const mults = nb.map(j => MULT[b.cells[j]!]).filter((m): m is number => !!m);
    const e = mults.reduce((a, m) => a * m, base);
    energy += e;
    const multTxt = mults.length ? ` × ${mults.join(' × ')}` : '';
    steps.push({ i, text: `${p}: ${base}${multTxt} = ${e}` });
    if (e !== 0) {
      state[i] = 'counts';
      nb.forEach(j => { const q = b.cells[j]; if (q && (MULT[q] || q === 'splitter') && base !== 0) state[j] = 'counts'; });
    }
  });
  b.cells.forEach((p, i) => {
    if (p === 'isolator' && neighbors(b, i).length) state[i] = 'cools';
  });
  return { energy, steps, state };
}

export function evaluate(variant: Variant, b: Board, heatLimit = 100): Result {
  const r = variant === 'v1' ? evalV1(b) : evalV3(b);
  const heat = totalHeat(b);
  const meltdown = heat > heatLimit;
  return { ...r, heat, meltdown, score: meltdown ? 0 : r.energy };
}

// ---------- Zufall (Seed) ----------
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// ---------- Run ----------
export const START_BAG: Record<PartType, number> = {
  verstaerker: 4, kondensator: 3, ueberlader: 1, spiegel: 2, kuehler: 1,
  splitter: 1, sammler: 1, isolator: 1, leerlauf: 2, lecktank: 1,
};

export interface Stage { target: number; heatLimit: number; boss?: 'inspektor' }
export const STAGES: Stage[] = [
  { target: 30, heatLimit: 100 },
  { target: 60, heatLimit: 100 },
  { target: 100, heatLimit: 100 },
  { target: 100, heatLimit: 70, boss: 'inspektor' },
];
export const IGNITIONS = 3;
export const PRICE_BUY = 3, PRICE_REMOVE = 2, PRICE_GROW = 8;
export const MAX_W_V1 = 10, MAX_H_V3 = 6;
export const SHOP_TYPES: PartType[] = ['verstaerker', 'kondensator', 'ueberlader', 'spiegel', 'kuehler', 'splitter', 'sammler', 'isolator'];

/** Platz kaufen: V1 Leiste +1 Platz (max. 10), V3 Raster +1 Reihe (max. 6). */
export function grow(variant: Variant, b: Board): Board {
  if (variant === 'v1') return { w: b.w + 1, h: 1, cells: [...b.cells, null] };
  return { w: b.w, h: b.h + 1, cells: [...b.cells, ...Array(b.w).fill(null)] };
}
export const canGrow = (variant: Variant, b: Board) => (variant === 'v1' ? b.w < MAX_W_V1 : b.h < MAX_H_V3);

/** Gold nach geschaffter Schicht: 5 + 1 je volle 10 Punkte über dem Ziel. */
export function goldFor(score: number, target: number): number {
  return 5 + Math.floor(Math.max(0, score - target) / 10);
}

export function bagList(bag: Record<PartType, number>): PartType[] {
  const out: PartType[] = [];
  (Object.keys(bag) as PartType[]).forEach(t => { for (let i = 0; i < bag[t]; i++) out.push(t); });
  return out;
}

/** Rekord (dieser Run) = höchste Einzelzündung. Eine Kernschmelze zählt 0 und ersetzt keinen höheren Rekord. Wird nicht gespeichert. */
export function updateRecord(record: number, ignitionScore: number): number {
  return Math.max(record, ignitionScore);
}
