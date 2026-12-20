import { describe, it, expect } from 'vitest';
import { emptyGrid, fire, totalHeat, Grid, PartType, goldFor, SOURCE_ROW, STAGES, updateRecord } from '../src/core';

const put = (g: Grid, x: number, y: number, type: PartType, rot: 0 | 1 = 0) => { g[y][x] = { type, rot }; };

describe('Bestätigte Zahlenbeispiele (Besitzer 20.12.)', () => {
  it('8 / 16 / 96 = 120, Hitze 85', () => {
    const g = emptyGrid(5);
    put(g, 0, SOURCE_ROW, 'verstaerker');
    const z1 = fire(g);
    expect(z1.score).toBe(8); expect(z1.heat).toBe(10);
    put(g, 1, SOURCE_ROW, 'kondensator');
    const z2 = fire(g);
    expect(z2.score).toBe(16); expect(z2.heat).toBe(30);
    put(g, 2, SOURCE_ROW, 'kondensator');
    put(g, 3, SOURCE_ROW, 'ueberlader');
    const z3 = fire(g);
    expect(z3.score).toBe(96); expect(z3.heat).toBe(85);
    expect(z1.score + z2.score + z3.score).toBe(120);
  });

  it('Gier-Moment: noch ein Kondensator → 192 Energie, aber Hitze 105 → 0', () => {
    const g = emptyGrid(5);
    (['verstaerker', 'kondensator', 'kondensator', 'ueberlader', 'kondensator'] as PartType[])
      .forEach((t, i) => put(g, i, SOURCE_ROW, t));
    const z = fire(g);
    expect(z.energy).toBe(192); expect(z.heat).toBe(105);
    expect(z.meltdown).toBe(true); expect(z.score).toBe(0);
  });

  it('Hitze genau 100 ist erlaubt, 101 ist Kernschmelze', () => {
    const g = emptyGrid(5);
    // 10 Verstärker-Hitze ... baue genau 100: 5 Kondensatoren = 100
    for (let i = 0; i < 5; i++) put(g, i, SOURCE_ROW, 'kondensator');
    expect(fire(g).heat).toBe(100);
    expect(fire(g).meltdown).toBe(false);
    expect(fire(g).score).toBe(160);
    put(g, 0, 0, 'leerlauf'); // +5 → 105
    expect(fire(g).meltdown).toBe(true);
    const g2 = emptyGrid(5);
    for (let i = 0; i < 5; i++) put(g2, i, SOURCE_ROW, 'kondensator');
    expect(fire(g2, 100, 1).heat).toBe(101);
    expect(fire(g2, 100, 1).score).toBe(0);
  });

  it('Splitter: 16 → Weg A Kondensator 32, Weg B Verstärker 19 = 51', () => {
    const g = emptyGrid(5);
    put(g, 0, SOURCE_ROW, 'verstaerker');
    put(g, 1, SOURCE_ROW, 'kondensator');
    put(g, 2, SOURCE_ROW, 'splitter', 0); // Abzweig nach oben
    put(g, 3, SOURCE_ROW, 'kondensator');
    put(g, 2, SOURCE_ROW - 1, 'verstaerker');
    const z = fire(g);
    expect(z.outputs.sort((a, b) => a - b)).toEqual([19, 32]);
    expect(z.energy).toBe(51);
  });

  it('Sammler nach 4 durchlaufenen Teilen gibt +4', () => {
    const g = emptyGrid(5);
    (['verstaerker', 'leerlauf', 'leerlauf', 'leerlauf', 'sammler'] as PartType[])
      .forEach((t, i) => put(g, i, SOURCE_ROW, t));
    expect(fire(g).energy).toBe(8 + 4);
  });
});

describe('Weitere Regeln', () => {
  it('Hitze zählt auch Teile außerhalb des Wegs', () => {
    const g = emptyGrid(5);
    put(g, 0, 0, 'lecktank');
    expect(fire(g).heat).toBe(15);
    expect(fire(g).energy).toBe(5);
  });
  it('Isolator kühlt jedes Nachbarteil um 5', () => {
    const g = emptyGrid(5);
    put(g, 1, 1, 'isolator'); put(g, 0, 1, 'kondensator'); put(g, 2, 1, 'kondensator');
    expect(totalHeat(g)).toBe(30);
  });
  it('Spiegel "/" lenkt nach oben, Strang verlässt das Raster oben', () => {
    const g = emptyGrid(5);
    put(g, 1, SOURCE_ROW, 'spiegel', 0); put(g, 1, 0, 'kondensator');
    expect(fire(g).energy).toBe(10);
  });
  it('Kühler: −2 Impuls, −15 Hitze', () => {
    const g = emptyGrid(5);
    put(g, 0, SOURCE_ROW, 'kondensator'); put(g, 1, SOURCE_ROW, 'kuehler');
    const z = fire(g);
    expect(z.energy).toBe(8); expect(z.heat).toBe(5);
  });
  it('Gold: 5 + 1 je volle 10 über dem Ziel', () => {
    expect(goldFor(120, 100)).toBe(7);
    expect(goldFor(100, 100)).toBe(5);
  });
});

describe('Entscheidungen 20.12.', () => {
  it('Run: 3 Schichten + Boss (Ziele 30/60/100, Boss 100 bei Hitze 70)', () => {
    expect(STAGES.map(s => s.target)).toEqual([30, 60, 100, 100]);
    expect(STAGES[3]).toMatchObject({ heatLimit: 70, boss: 'inspektor' });
  });
  it('Minus erlaubt: 5 → 3 → 1 → −1', () => {
    const g = emptyGrid(5);
    for (let i = 0; i < 3; i++) put(g, i, SOURCE_ROW, 'kuehler');
    expect(fire(g).energy).toBe(-1);
  });
});

describe('Rekord (dieser Run)', () => {
  it('höchste Einzelzündung zählt', () => {
    expect([8, 16, 96].reduce(updateRecord, 0)).toBe(96);
  });
  it('Kernschmelze zählt 0 und ersetzt keinen Rekord', () => {
    const g = emptyGrid(5);
    (['verstaerker', 'kondensator', 'kondensator', 'ueberlader', 'kondensator'] as PartType[])
      .forEach((t, i) => put(g, i, SOURCE_ROW, t));
    const melt = fire(g).score;
    expect(melt).toBe(0);
    expect(updateRecord(96, melt)).toBe(96);
  });
});
