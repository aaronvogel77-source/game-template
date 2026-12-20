// Nur Balance-Schätzung (kein Spaß-Beweis): gieriger Bot, Region 1, 12 Züge.
import { emptyBoard, canPlace, scoreNew, advanceFog, rng, startBag, START_TILE, CENTER, MOVES, fogAdvances, Variant } from '../src/core';
const variant = (process.argv[2] ?? 'a') as Variant;
const res: number[] = [];
for (let seed = 1; seed <= 200; seed++) {
  const r = rng(seed); const b = emptyBoard(); const bag = startBag(variant); let score = 0;
  b.cells[CENTER] = { id: 0, kind: START_TILE, banner: false, rot: 0 };
  const scored = new Set<string>(); const wk = new Map<number, number[]>();
  for (let m = 1; m <= MOVES; m++) {
    const ch = [0, 1].map(() => bag.splice(Math.floor(r() * bag.length), 1)[0]);
    let best: { t: number; rot: number; i: number; pts: number } | null = null;
    ch.forEach((t, ti) => { for (let rot = 0; rot < 4; rot++) for (let i = 0; i < 49; i++) {
      if (!canPlace(b, t.kind, rot, i)) continue;
      const bb = { ...b, cells: [...b.cells] }; bb.cells[i] = { ...t, rot };
      const pts = scoreNew(bb, new Set(scored), new Map(wk)).reduce((a, e) => a + e.points, 0) + r() * 0.5;
      if (!best || pts > best.pts) best = { t: ti, rot, i, pts };
    }});
    if (best) { const t = ch[best.t]; b.cells[best.i] = { ...t, rot: best.rot }; score += scoreNew(b, scored, wk).reduce((a, e) => a + e.points, 0); bag.push(ch[1 - best.t]); }
    else bag.push(...ch);
    if (fogAdvances(variant, m)) advanceFog(b);
  }
  res.push(score);
}
res.sort((a, b) => a - b);
console.log(variant, 'Median', res[100], 'P25', res[50], 'P75', res[150], '≥20:', res.filter(x => x >= 20).length / 2, '%');
