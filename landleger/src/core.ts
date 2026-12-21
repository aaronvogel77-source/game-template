// Land-Leger – Kernregeln. Reines, deterministisches Modul ohne Oberfläche.
// Jede Regel steht in docs/LANDLEGER_REGELN.md (vom Besitzer bestätigt 20.12.) und im Regeltext (texts.ts).

export type Edge = 'C' | 'R' | 'F' | 'J'; // Stadt, Straße, Wald, Joker
export type Kind =
  | 'stadtEnde' | 'stadtEcke' | 'stadtGang' | 'stadtMitte' | 'strasseGerade' | 'strasseKurve'
  | 'stadtTor' | 'strasseEnde' | 'wald' | 'glocke' | 'wegkreuz' | 'leuchtfeuer' | 'joker'
  | 'marktplatz' | 'feuerkorb' | 'tunnel';

/** Kanten in der Reihenfolge oben, rechts, unten, links (ungedreht). */
export const KIND_EDGES: Record<Kind, Edge[]> = {
  stadtEnde: ['C', 'F', 'F', 'F'],
  stadtEcke: ['C', 'C', 'F', 'F'],
  stadtGang: ['C', 'F', 'C', 'F'],
  stadtMitte: ['C', 'C', 'F', 'C'],
  strasseGerade: ['F', 'R', 'F', 'R'],
  strasseKurve: ['F', 'R', 'R', 'F'],
  stadtTor: ['C', 'F', 'R', 'F'],      // Straße endet an der Stadt (Besitzer 20.12.)
  strasseEnde: ['F', 'F', 'R', 'F'],   // Sackgasse (Besitzer 20.12.)
  wald: ['F', 'F', 'F', 'F'],
  glocke: ['C', 'F', 'F', 'F'],
  wegkreuz: ['F', 'R', 'R', 'R'],
  leuchtfeuer: ['F', 'F', 'F', 'F'],
  joker: ['J', 'J', 'J', 'J'],
  marktplatz: ['C', 'F', 'F', 'F'],   // Welle 1 (21.12.)
  feuerkorb: ['F', 'F', 'F', 'F'],
  tunnel: ['F', 'R', 'F', 'R'],       // wird quer auf eine liegende Gerade gelegt
};
/** Seltene Plättchen (Shop, Welle 1 + Sondersteine). */
export const RARE: Kind[] = ['marktplatz', 'feuerkorb', 'tunnel', 'glocke', 'wegkreuz', 'leuchtfeuer', 'joker'];
export const RARE_PRICE: Partial<Record<Kind, number>> = { marktplatz: 7 };
export const rarePrice = (k: Kind) => RARE_PRICE[k] ?? 6;
export const BASIC: Kind[] = ['stadtEnde', 'stadtEcke', 'stadtGang', 'stadtMitte', 'strasseGerade', 'strasseEnde', 'strasseKurve', 'stadtTor', 'wald'];
export const SPECIAL: Kind[] = ['glocke', 'wegkreuz', 'leuchtfeuer', 'joker'];

export interface Tile { id: number; kind: Kind; banner: boolean; rot: number; forced?: boolean; tunnel?: Tile }

/** Feldgröße: 7, mit Relikt Kartograf 8 (21.12.). */
export let SIZE = 7;
export function setSize(n: number) { SIZE = n; }
/** Startfeld: Mitte bzw. bei gerader Größe links oberhalb der Mitte. */
export const center = () => idx(Math.floor((SIZE - 1) / 2), Math.floor((SIZE - 1) / 2));
export const VALUE: Record<'C' | 'R' | 'F', number> = { C: 2, R: 1, F: 1 };
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // oben, rechts, unten, links

export const idx = (x: number, y: number) => y * SIZE + x;
export const xy = (i: number) => [i % SIZE, Math.floor(i / SIZE)] as const;
export function neighborIdx(i: number, e: number): number | null {
  const [x, y] = xy(i); const nx = x + DX[e], ny = y + DY[e];
  return nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE ? null : idx(nx, ny);
}

/** Kanten eines liegenden Plättchens: mit Tunnel ist es auf allen 4 Seiten Straße. */
export function tileEdges(t: Tile): Edge[] {
  return t.tunnel ? ['R', 'R', 'R', 'R'] : rotated(t.kind, t.rot);
}

/** Kanten eines Plättchens nach Drehung (rot = Vierteldrehungen im Uhrzeigersinn). */
export function rotated(kind: Kind, rot: number): Edge[] {
  const e = KIND_EDGES[kind];
  return [0, 1, 2, 3].map(k => e[(k - rot + 4 * 4) % 4]);
}

export interface Board {
  cells: (Tile | null)[];
  fog: boolean[];
  /** Reihenfolge, in der der Nebel vorrückt: von oben links diagonal. */
  fogOrder: number[];
  /** Vernebelte Felder in der Reihenfolge des Vernebelns (für das Leuchtfeuer). */
  fogged: number[];
  treasure: boolean[];
}

export function fogOrder(): number[] {
  const all = Array.from({ length: SIZE * SIZE }, (_, i) => i);
  return all.sort((a, b) => { const [ax, ay] = xy(a), [bx, by] = xy(b); return ax + ay - (bx + by) || ay - by; });
}

export function emptyBoard(): Board {
  return { cells: Array(SIZE * SIZE).fill(null), fog: Array(SIZE * SIZE).fill(false), fogOrder: fogOrder(), fogged: [], treasure: Array(SIZE * SIZE).fill(false) };
}

/** Kante e des Plättchens auf Feld i, Joker übernimmt die Art des Nachbarn (ohne Nachbarn: 'J'). */
export function edgeAt(b: Board, i: number, e: number): Edge {
  const t = b.cells[i]!;
  const own = tileEdges(t)[e];
  if (own !== 'J') return own;
  const n = neighborIdx(i, e);
  const nt = n !== null ? b.cells[n] : null;
  if (!nt) return 'J';
  const other = nt.kind === 'joker' ? 'J' : tileEdges(nt)[(e + 2) % 4];
  return other;
}

/** Nächstes Nebelfeld: erstes freies, unvernebeltes Feld in der Reihenfolge. */
export function nextFog(b: Board): number | null {
  for (const i of b.fogOrder) if (!b.fog[i] && !b.cells[i] && !nearFire(b, i)) return i;
  return null;
}
/** Feuerkorb (Welle 1): Der Nebel betritt die 8 Felder rund um einen Feuerkorb nicht. */
export function nearFire(b: Board, i: number): boolean {
  const [x, y] = xy(i);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE && b.cells[idx(nx, ny)]?.kind === 'feuerkorb') return true;
  }
  return false;
}

/** Legeregel (Besitzer 21.12.): auf jedes freie Feld ohne Nebel, auch ohne Nachbar.
 *  Liegen Nachbarn an, müssen die Kanten passen. Stadt- und Straßenkanten dürfen nicht zum Kartenrand zeigen (21.12.). */
export function canPlace(b: Board, kind: Kind, rot: number, i: number): boolean {
  if (kind === 'tunnel') return canTunnel(b, i);
  if (b.cells[i] || b.fog[i]) return false;
  const edges = rotated(kind, rot);
  for (let e = 0; e < 4; e++) {
    const n = neighborIdx(i, e);
    if (n === null) { if (edges[e] === 'C' || edges[e] === 'R') return false; continue; }
    const nt = b.cells[n];
    if (!nt) continue;
    const theirs = nt.kind === 'joker' ? 'J' : tileEdges(nt)[(e + 2) % 4];
    if (edges[e] !== 'J' && theirs !== 'J' && edges[e] !== theirs) return false;
  }
  return true;
}

/** Tunnel (Welle 1): nur quer auf eine liegende gerade Straße ohne Tunnel. Die neuen Straßenkanten müssen passen
 *  und dürfen nicht zum Rand zeigen. */
export function canTunnel(b: Board, i: number): boolean {
  const t = b.cells[i];
  if (!t || t.kind !== 'strasseGerade' || t.tunnel || b.fog[i]) return false;
  const base = rotated(t.kind, t.rot);
  for (let e = 0; e < 4; e++) {
    if (base[e] === 'R') continue;
    const n = neighborIdx(i, e);
    if (n === null) return false;
    const nt = b.cells[n];
    if (!nt) continue;
    const theirs = nt.kind === 'joker' ? 'J' : tileEdges(nt)[(e + 2) % 4];
    if (theirs !== 'R' && theirs !== 'J') return false;
  }
  return true;
}

/** Notlegen (Besitzer 20.12.): Passt nichts, musst du trotzdem legen – auf jedes freie Feld ohne Nebel, Kanten egal. */
export function canForce(b: Board, i: number): boolean {
  return !b.cells[i] && !b.fog[i];
}

// ---------- Gebiete ----------
interface Seg { i: number; type: 'C' | 'R' | 'F'; edges: number[] }

/** Teilstücke eines Plättchens: gleiche Kanten hängen zusammen, beim Wegkreuz ist jeder Straßen-Ast eigen. */
export function segments(b: Board, i: number): Seg[] {
  const t = b.cells[i]!;
  const edges = [0, 1, 2, 3].map(e => edgeAt(b, i, e));
  const out: Seg[] = [];
  for (const type of ['C', 'R', 'F'] as const) {
    const es = [0, 1, 2, 3].filter(e => edges[e] === type);
    if (!es.length) continue;
    if (t.kind === 'wegkreuz' && type === 'R') es.forEach(e => out.push({ i, type, edges: [e] }));
    else if (t.tunnel && type === 'R') {
      const base = rotated(t.kind, t.rot);
      out.push({ i, type, edges: es.filter(e => base[e] === 'R') });
      out.push({ i, type, edges: es.filter(e => base[e] !== 'R') });
    }
    else out.push({ i, type, edges: es });
  }
  return out;
}

export interface Area { type: 'C' | 'R' | 'F'; cells: number[]; closed: boolean; key: string; wegkreuz: number[] }

export function areas(b: Board): Area[] {
  const segs: Seg[] = [];
  const segOf = new Map<string, number>(); // "i:e" → Index in segs
  b.cells.forEach((t, i) => {
    if (!t) return;
    segments(b, i).forEach(s => { s.edges.forEach(e => segOf.set(`${i}:${e}`, segs.length)); segs.push(s); });
  });
  const parent = segs.map((_, k) => k);
  const find = (k: number): number => (parent[k] === k ? k : (parent[k] = find(parent[k])));
  const open = segs.map(() => false);
  segs.forEach((s, k) => s.edges.forEach(e => {
    const n = neighborIdx(s.i, e);
    const other = n !== null ? segOf.get(`${n}:${(e + 2) % 4}`) : undefined;
    // Kein Nachbar oder falsche Kantenart (nach Notlegen „verbaut“): Gebiet bleibt offen.
    // Kartenrand: Wald zählt dort als geschlossen (Besitzer 21.12.). Stadt/Straße dürfen nicht zum Rand zeigen.
    if (n === null) { if (s.type !== 'F') open[k] = true; }
    else if (other === undefined || segs[other].type !== s.type) open[k] = true;
    else parent[find(k)] = find(other);
  }));
  const groups = new Map<number, number[]>();
  segs.forEach((_, k) => { const r = find(k); groups.set(r, [...(groups.get(r) ?? []), k]); });
  return [...groups.values()].map(ks => {
    const cells = [...new Set(ks.map(k => segs[k].i))].sort((a, c) => a - c);
    const type = segs[ks[0]].type;
    return {
      type, cells, closed: ks.every(k => !open[k]),
      key: `${type}|${ks.map(k => `${segs[k].i}:${segs[k].edges.join('')}`).sort().join(',')}`,
      wegkreuz: cells.filter(i => b.cells[i]!.kind === 'wegkreuz'),
    };
  });
}

/** Nebel berührt ein Gebiet, wenn ein Nebelfeld direkt oder schräg neben einem seiner Plättchen liegt (schräg seit 21.12., Besitzer). */
export function fogTouches(b: Board, cells: number[]): boolean {
  return cells.some(i => {
    const [x, y] = xy(i);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE && b.fog[idx(nx, ny)]) return true;
    }
    return false;
  });
}

/** Glocke: +1 je angrenzendem Plättchen außerhalb der Stadt. */
export function bellBonus(b: Board, cells: number[]): number {
  const inside = new Set(cells);
  const out = new Set<number>();
  cells.forEach(i => [0, 1, 2, 3].forEach(e => { const n = neighborIdx(i, e); if (n !== null && b.cells[n] && !inside.has(n)) out.add(n); }));
  return out.size;
}

/** Wertung eines geschlossenen Gebiets: (Plättchen × Wert + Glocke) × 2 je Banner, vom Nebel berührt: Hälfte (abgerundet). */
export function areaScore(tiles: number, type: 'C' | 'R' | 'F', banners: number, bell: number, half: boolean, markets = 0): number {
  // Marktplatz (Welle 1): Stadt ab 4 Plättchen ×2 je Marktplatz.
  const m = type === 'C' && tiles >= 4 ? 2 ** markets : 1;
  const raw = (tiles * VALUE[type] + bell) * 2 ** banners * m;
  return half ? Math.floor(raw / 2) : raw;
}

/** Wegkreuz: (Summe der geschlossenen Äste) × Anzahl geschlossener Äste. */
export function wegkreuzScore(branchTiles: number[]): number {
  return branchTiles.reduce((a, c) => a + c, 0) * branchTiles.length;
}

export interface ScoreEvent { cells: number[]; type: 'C' | 'R' | 'F'; points: number; text: string; wegkreuz?: number; size: number }

/** Wertet alle neu geschlossenen Gebiete. `scored` merkt sich bereits gewertete Gebiete, `wk` die geschlossenen Äste je Wegkreuz. */
export function scoreNew(b: Board, scored: Set<string>, wk: Map<number, number[]>): ScoreEvent[] {
  const ev: ScoreEvent[] = [];
  for (const a of areas(b)) {
    if (!a.closed || scored.has(a.key)) continue;
    scored.add(a.key);
    const half = fogTouches(b, a.cells);
    if (a.type === 'R' && a.wegkreuz.length) {
      for (const w of a.wegkreuz) {
        const before = wegkreuzScore(wk.get(w) ?? []);
        const branch = half ? Math.floor(a.cells.length / 2) : a.cells.length;
        const list = [...(wk.get(w) ?? []), branch];
        wk.set(w, list);
        const after = wegkreuzScore(list);
        ev.push({ cells: a.cells, type: 'R', points: after - before, wegkreuz: w, size: a.cells.length,
          text: `Wegkreuz: (${list.join(' + ')}) × ${list.length} = ${after}${before ? ` (+${after - before})` : ''}${half ? ' · Nebel: Ast halbiert' : ''}` });
      }
      continue;
    }
    // Banner zählen nur für Städte (Besitzer 20.12.).
    const banners = a.type === 'C' ? a.cells.filter(i => b.cells[i]!.banner).length : 0;
    const bell = a.type === 'C' && a.cells.some(i => b.cells[i]!.kind === 'glocke') ? bellBonus(b, a.cells) : 0;
    const markets = a.type === 'C' ? a.cells.filter(i => b.cells[i]!.kind === 'marktplatz').length : 0;
    const pts = areaScore(a.cells.length, a.type, banners, bell, half, markets);
    const name = a.type === 'C' ? 'Stadt' : a.type === 'R' ? 'Straße' : 'Wald';
    const bellTxt = bell ? ` + ${bell} Glocke` : '';
    const bTxt = banners ? ` × ${2 ** banners} Banner` : '';
    const mTxt = markets && a.cells.length >= 4 ? ` × ${2 ** markets} Markt` : '';
    const core = bell ? `(${a.cells.length} × ${VALUE[a.type]}${bellTxt})` : `${a.cells.length} × ${VALUE[a.type]}`;
    ev.push({ cells: a.cells, type: a.type, points: pts, size: a.cells.length,
      text: `${name}: ${core}${bTxt}${mTxt}${half ? ' ÷ 2 Nebel' : ''} = ${pts}` });
  }
  return ev;
}

/** Leuchtfeuer: die 2 zuletzt vernebelten Felder werden wieder frei. */
export function lighthouse(b: Board): number[] {
  const freed = b.fogged.splice(-2, 2);
  freed.forEach(i => { b.fog[i] = false; });
  return freed;
}

/** Nebel rückt 1 Feld vor. */
export function advanceFog(b: Board): number | null {
  const n = nextFog(b);
  if (n === null) return null;
  b.fog[n] = true; b.fogged.push(n);
  return n;
}

// ---------- Zufall, Beutel, Run ----------
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/** Startbeutel (bestätigt 20.12.): 30 Grundplättchen in 9 Sorten + 4 Sondersteine = 34. 3 Stadtplättchen mit Banner.
 *  Änderung 20.12.: „Stadt mit Straße“ → Stadt-Tor (Straße endet an der Stadt), 2 der 5 geraden Straßen → Straßenende. */
export const START_BAG: [Kind, number, number][] = [ // Sorte, Anzahl, davon mit Banner
  ['stadtEnde', 6, 2], ['stadtEcke', 4, 1], ['stadtGang', 3, 0], ['stadtMitte', 3, 0],
  ['strasseGerade', 3, 0], ['strasseEnde', 2, 0], ['strasseKurve', 4, 0], ['stadtTor', 3, 0], ['wald', 2, 0],
  ['glocke', 1, 0], ['wegkreuz', 1, 0], ['leuchtfeuer', 1, 0], ['joker', 1, 0],
];
export type Variant = 'a' | 'b' | 'c';
/** Variante b „Kleine Städte“ (Besitzer 20.12.): Stadt-Ende 6 → 10, Stadt-Ecke 4 → 2, Stadt-Gang 3 → 1, Stadt-Mitte bleibt 3. Weiter 34. */
export const START_BAG_B: [Kind, number, number][] = [
  ['stadtEnde', 10, 2], ['stadtEcke', 2, 1], ['stadtGang', 1, 0], ['stadtMitte', 3, 0],
  ['strasseGerade', 3, 0], ['strasseEnde', 2, 0], ['strasseKurve', 4, 0], ['stadtTor', 3, 0], ['wald', 2, 0],
  ['glocke', 1, 0], ['wegkreuz', 1, 0], ['leuchtfeuer', 1, 0], ['joker', 1, 0],
];
export function startBag(variant: Variant = 'a'): Tile[] {
  const out: Tile[] = []; let id = 1;
  (variant === 'b' ? START_BAG_B : START_BAG).forEach(([k, n, ban]) => { for (let j = 0; j < n; j++) out.push({ id: id++, kind: k, banner: j < ban, rot: 0 }); });
  return out;
}
/** Variante c „Langsamer Nebel“ (Besitzer 20.12.): Der Nebel rückt nur nach jedem 2. Zug vor (6 statt 12 Felder). */
export const fogAdvances = (variant: Variant, move: number) => variant !== 'c' || move % 2 === 0;
/** Nebel-Stärke (Besitzer 21.12.: „2 Felder pro Zug“). Variante c bleibt halb so schnell: 1 Feld pro Zug. */
export const fogSteps = (variant: Variant) => (variant === 'c' ? 1 : 2);

/** Vorschau: Punkte, die ein Legen sofort bringen würde (nur Gebietswertung, ohne Aufträge und Schätze). */
export function previewPoints(b: Board, tile: Tile, i: number, scored: Set<string>, wk: Map<number, number[]>, ignoreFog = false): number {
  const bb: Board = { ...b, cells: [...b.cells], fog: ignoreFog ? b.fog.map(() => false) : [...b.fog], fogged: [...b.fogged] };
  if (tile.kind === 'tunnel') bb.cells[i] = { ...bb.cells[i]!, tunnel: tile }; else bb.cells[i] = { ...tile };
  if (tile.kind === 'leuchtfeuer') lighthouse(bb);
  return scoreNew(bb, new Set(scored), new Map([...wk].map(([k, v]) => [k, [...v]]))).reduce((a, e) => a + e.points, 0);
}
export const START_TILE: Kind = 'stadtTor';
export const CENTER = 3 * 7 + 3; // nur für Tests mit 7×7

export interface Region { target: number; boss?: 'sturm' }
export const REGIONS: Region[] = [{ target: 20 }, { target: 40 }, { target: 70 }, { target: 70, boss: 'sturm' }];
export const MOVES = 12;
export const TREASURES = 4;
/** Shop erst ab Region 2: nach Region 1 kein Shop. */
export const shopAfter = (regionIndex: number) => regionIndex >= 1;
export const PRICE_BUY = 3, PRICE_REMOVE = 2, PRICE_BANNER = 5, PRICE_KARTOGRAF = 10;
/** Entfernen wird teurer (Besitzer 21.12.): 2, dann 3, dann 4 Gold … */
export const removePrice = (alreadyRemoved: number) => PRICE_REMOVE + alreadyRemoved;
export function goldFor(score: number, target: number) { return 5 + Math.floor(Math.max(0, score - target) / 10); }

/** Aufträge im ersten Prototyp (bestätigt): je einmal pro Region. */
export type QuestId = 'grosseStadt' | 'wegenetz' | 'schnellbau';
export const QUESTS: QuestId[] = ['grosseStadt', 'wegenetz', 'schnellbau'];
export function questDone(q: QuestId, events: ScoreEvent[], move: number, roadsClosed: number): boolean {
  if (q === 'grosseStadt') return events.some(e => e.type === 'C' && e.size >= 5);
  if (q === 'wegenetz') return roadsClosed >= 2;
  return move <= 6 && events.some(e => e.type === 'C');
}

/** Boss Sturm: jedes 3. Plättchen ist fest gedreht (Richtung vorher sichtbar). */
export const stormLocked = (move: number) => move % 3 === 0;


/** Verbaute Kanten: Nachbar vorhanden, Kantenart passt nicht (nach Notlegen). Für die rote Markierung. */
export function blockedEdges(b: Board, i: number): number[] {
  const t = b.cells[i]; if (!t) return [];
  const mine = tileEdges(t);
  return [0, 1, 2, 3].filter(e => {
    const n = neighborIdx(i, e); const nt = n !== null ? b.cells[n] : null;
    if (!nt) return false;
    const theirs = nt.kind === 'joker' ? 'J' : tileEdges(nt)[(e + 2) % 4];
    return mine[e] !== 'J' && theirs !== 'J' && mine[e] !== theirs;
  });
}

/** Schatz-Banner (Besitzer 20.12.: „frei auf eine beliebige Stadt legen“): erlaubt sind Plättchen offener,
 *  noch nicht gewerteter Städte ohne Banner. Gibt es keine, gibt der Schatz +3 Gold. */
export function bannerTargets(b: Board): number[] {
  const out = new Set<number>();
  areas(b).filter(a => a.type === 'C' && !a.closed).forEach(a => a.cells.forEach(i => { if (!b.cells[i]!.banner) out.add(i); }));
  return [...out].sort((x, y) => x - y);
}

/** Hand (Besitzer 21.12.): immer 3 Plättchen auf der Hand. Lege 1, dann wird auf 3 nachgezogen. */
export const HAND_SIZE = 3;
export function refill(hand: Tile[], bag: Tile[], rand: () => number): Tile[] {
  const drawn: Tile[] = [];
  while (hand.length + drawn.length < HAND_SIZE && bag.length) drawn.push(bag.splice(Math.floor(rand() * bag.length), 1)[0]);
  return drawn;
}

/** Offene Gebiete, die der Nebel gerade berührt (für die „½“-Anzeige). */
export function fogHalfCells(b: Board): Set<number> {
  const out = new Set<number>();
  areas(b).filter(a => !a.closed && fogTouches(b, a.cells)).forEach(a => a.cells.forEach(i => out.add(i)));
  return out;
}
