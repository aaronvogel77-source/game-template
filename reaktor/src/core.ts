// Reaktor – Kernregeln. Reines, deterministisches Modul ohne Oberfläche.
// Jede Regel hier steht 1:1 im Regeltext (texts.ts). Keine versteckten Werte.

export type PartType =
  | 'verstaerker' | 'kondensator' | 'ueberlader' | 'spiegel' | 'kuehler'
  | 'splitter' | 'sammler' | 'isolator' | 'leerlauf' | 'lecktank';

export type Dir = 0 | 1 | 2 | 3; // 0 rechts, 1 unten, 2 links, 3 oben
export const DX = [1, 0, -1, 0];
export const DY = [0, 1, 0, -1];

export interface Part {
  type: PartType;
  /** Spiegel: 0 = "/", 1 = "\" · Splitter: 0 = Abzweig nach links (gegen Uhrzeiger), 1 = nach rechts */
  rot: 0 | 1;
}

export interface PartDef {
  heat: number;
  rotatable: boolean;
  /** Wirkung auf den Impuls, `passed` = Zahl der Teile, die dieser Strang vorher durchlaufen hat */
  apply?: (v: number, passed: number) => number;
}

export const PARTS: Record<PartType, PartDef> = {
  verstaerker: { heat: 10, rotatable: false, apply: v => v + 3 },
  kondensator: { heat: 20, rotatable: false, apply: v => v * 2 },
  ueberlader: { heat: 35, rotatable: false, apply: v => v * 3 },
  spiegel: { heat: 0, rotatable: true },
  kuehler: { heat: -15, rotatable: false, apply: v => v - 2 },
  splitter: { heat: 15, rotatable: true },
  sammler: { heat: 10, rotatable: false, apply: (v, passed) => v + passed },
  isolator: { heat: 0, rotatable: false },
  leerlauf: { heat: 5, rotatable: false },
  lecktank: { heat: 15, rotatable: false },
};

export const START_VALUE = 5;
export const ISOLATOR_COOLING = 5;
export const COLS = 5;
export const SOURCE_ROW = 2;

export type Grid = (Part | null)[][]; // grid[y][x]

export function emptyGrid(rows: number, cols = COLS): Grid {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => null));
}

/** Hitze = Summe der Hitze aller verbauten Teile, Isolator kühlt jedes Nachbarteil (4 Richtungen) um 5. Nie unter 0. */
export function totalHeat(grid: Grid, offset = 0): number {
  let h = 0;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const p = grid[y][x];
      if (!p) continue;
      h += PARTS[p.type].heat;
      if (p.type === 'isolator') {
        for (let d = 0; d < 4; d++) {
          const n = grid[y + DY[d]]?.[x + DX[d]];
          if (n) h -= ISOLATOR_COOLING;
        }
      }
    }
  }
  return Math.max(0, h + offset);
}

export interface Step { x: number; y: number; type: PartType; before: number; after: number; branch: number }
export interface Fire {
  steps: Step[];
  /** Werte der Stränge, die das Raster verlassen */
  outputs: number[];
  energy: number;
  heat: number;
  meltdown: boolean;
  score: number;
}

function mirror(dir: Dir, rot: 0 | 1): Dir {
  // "/" : rechts→oben, oben→rechts, links→unten, unten→links
  if (rot === 0) return ([3, 2, 1, 0] as Dir[])[dir];
  // "\" : rechts→unten, unten→rechts, links→oben, oben→links
  return ([1, 0, 3, 2] as Dir[])[dir];
}

/** Impuls startet links in der Quellreihe mit Wert 5 und läuft nach rechts. */
export function fire(grid: Grid, heatLimit = 100, heatOffset = 0): Fire {
  const steps: Step[] = [];
  const outputs: number[] = [];
  let branchId = 0;
  const queue: { x: number; y: number; dir: Dir; v: number; passed: number; branch: number; seen: Set<string> }[] = [
    { x: 0, y: SOURCE_ROW, dir: 0, v: START_VALUE, passed: 0, branch: 0, seen: new Set() },
  ];
  let guard = 0;
  while (queue.length && guard++ < 1000) {
    const b = queue.shift()!;
    let { x, y, dir, v, passed } = b;
    while (true) {
      if (y < 0 || y >= grid.length || x < 0 || x >= grid[0].length) { outputs.push(v); break; }
      const key = `${x},${y},${dir}`;
      if (b.seen.has(key)) break; // Endlosschleife: Strang zählt 0
      b.seen.add(key);
      const p = grid[y][x];
      if (p) {
        const def = PARTS[p.type];
        const before = v;
        if (def.apply) v = def.apply(v, passed);
        steps.push({ x, y, type: p.type, before, after: v, branch: b.branch });
        passed++;
        if (p.type === 'spiegel') dir = mirror(dir, p.rot);
        if (p.type === 'splitter') {
          const turn = (p.rot === 0 ? (dir + 3) % 4 : (dir + 1) % 4) as Dir;
          const nb = ++branchId;
          queue.push({ x: x + DX[turn], y: y + DY[turn], dir: turn, v, passed, branch: nb, seen: new Set(b.seen) });
        }
      }
      x += DX[dir]; y += DY[dir];
    }
  }
  const energy = outputs.reduce((a, c) => a + c, 0);
  const heat = totalHeat(grid, heatOffset);
  const meltdown = heat > heatLimit;
  return { steps, outputs, energy, heat, meltdown, score: meltdown ? 0 : energy };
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
export const PRICE_BUY = 3, PRICE_REMOVE = 2, PRICE_ROW = 8;
export const SHOP_TYPES: PartType[] = ['verstaerker', 'kondensator', 'ueberlader', 'spiegel', 'kuehler', 'splitter', 'sammler', 'isolator'];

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
