import { describe, it, expect } from 'vitest';
import { Board, PartType, evaluate, totalHeat, goldFor, STAGES, updateRecord, emptyBoard, grow, canGrow } from '../src/core';

const v1 = (...parts: (PartType | null)[]): Board => {
  const b = emptyBoard('v1');
  parts.forEach((p, i) => { b.cells[i] = p; });
  return b;
};
/** V3: 4×4, Zeilen als Arrays */
const v3 = (rows: (PartType | null)[][]): Board => {
  const b = emptyBoard('v3');
  rows.forEach((r, y) => r.forEach((p, x) => { b.cells[y * 4 + x] = p; }));
  return b;
};

describe('V1 Leiste', () => {
  it('bestätigte Rechnung 8 / 16 / 96 = 120, Hitze 85', () => {
    const z1 = evaluate('v1', v1('verstaerker'));
    const z2 = evaluate('v1', v1('verstaerker', 'kondensator'));
    const z3 = evaluate('v1', v1('verstaerker', 'kondensator', 'kondensator', 'ueberlader'));
    expect([z1.score, z2.score, z3.score]).toEqual([8, 16, 96]);
    expect(z3.heat).toBe(85);
    expect(z1.score + z2.score + z3.score).toBe(120);
  });
  it('Beispiel aus der Auswahl: 5 → +3 → ×2 → +3 → ×3 = 57', () => {
    expect(evaluate('v1', v1('verstaerker', 'kondensator', 'verstaerker', 'ueberlader')).energy).toBe(57);
  });
  it('leere Plätze werden übersprungen', () => {
    expect(evaluate('v1', v1(null, 'verstaerker', null, 'kondensator')).energy).toBe(16);
  });
  it('Echo (Spiegel) wiederholt das Teil davor: +3, ×2, Echo → 32', () => {
    expect(evaluate('v1', v1('verstaerker', 'kondensator', 'spiegel')).energy).toBe(32);
  });
  it('Echo ganz vorne zählt nicht', () => {
    const r = evaluate('v1', v1('spiegel', 'verstaerker'));
    expect(r.energy).toBe(8); expect(r.state[0]).toBe('dead');
  });
  it('Gabel (Splitter): danach wirken Plus-Teile doppelt: 5, Gabel, +3, +3 → 17', () => {
    expect(evaluate('v1', v1('splitter', 'verstaerker', 'verstaerker')).energy).toBe(17);
  });
  it('Gabel zählt nicht, wenn das Echo danach einen Kondensator wiederholt', () => {
    expect(evaluate('v1', v1('splitter', 'kondensator', 'spiegel')).state[0]).toBe('dead');
  });
  it('Gabel ohne Plus-Teil danach zählt nicht', () => {
    expect(evaluate('v1', v1('verstaerker', 'splitter', 'kondensator')).state[1]).toBe('dead');
  });
  it('Sammler +1 je Teil davor: 3 Teile davor → +3', () => {
    expect(evaluate('v1', v1('leerlauf', 'leerlauf', 'verstaerker', 'sammler')).energy).toBe(5 + 3 + 3);
  });
  it('Nieten zählen nicht, sind aber heiß', () => {
    const r = evaluate('v1', v1('lecktank', 'verstaerker'));
    expect(r.state[0]).toBe('dead'); expect(r.heat).toBe(25);
  });
  it('Isolator kühlt die Nachbarn links und rechts', () => {
    const b = v1('kondensator', 'isolator', 'kondensator');
    expect(totalHeat(b)).toBe(30);
    expect(evaluate('v1', b).state[1]).toBe('cools');
  });
  it('Gier-Moment: noch ein Kondensator → 192, Hitze 105 → 0', () => {
    const r = evaluate('v1', v1('verstaerker', 'kondensator', 'kondensator', 'ueberlader', 'kondensator'));
    expect(r.energy).toBe(192); expect(r.heat).toBe(105); expect(r.score).toBe(0);
  });
  it('Hitze genau 100 erlaubt, ab 101 Kernschmelze', () => {
    const b = v1('kondensator', 'kondensator', 'kondensator', 'kondensator', 'kondensator');
    expect(evaluate('v1', b).heat).toBe(100); expect(evaluate('v1', b).meltdown).toBe(false);
    b.cells[5] = 'leerlauf';
    expect(evaluate('v1', b).meltdown).toBe(true);
  });
  it('Minus erlaubt: 5 → 3 → 1 → −1', () => {
    expect(evaluate('v1', v1('kuehler', 'kuehler', 'kuehler')).energy).toBe(-1);
  });
});

describe('V3 Nachbarn', () => {
  it('Beispiel aus der Auswahl: Kondensator zwischen 2 Verstärkern → 5 + 6 + 6 = 17', () => {
    const r = evaluate('v3', v3([['verstaerker', 'kondensator', 'verstaerker']]));
    expect(r.energy).toBe(17);
    expect(r.state.slice(0, 3)).toEqual(['counts', 'counts', 'counts']);
  });
  it('Überlader mit 4 Verstärkern ringsum → 5 + 4 × 9 = 41', () => {
    const r = evaluate('v3', v3([
      [null, 'verstaerker', null],
      ['verstaerker', 'ueberlader', 'verstaerker'],
      [null, 'verstaerker', null],
    ]));
    expect(r.energy).toBe(41);
  });
  it('Kondensator ohne Energie-Nachbarn zählt nicht', () => {
    const r = evaluate('v3', v3([['kondensator', null, 'verstaerker']]));
    expect(r.state[0]).toBe('dead'); expect(r.energy).toBe(8);
  });
  it('Splitter gibt jedem Nachbarn +2: Verstärker neben Splitter = 5', () => {
    expect(evaluate('v3', v3([['verstaerker', 'splitter']])).energy).toBe(5 + 5);
  });
  it('Splitter neben Kondensator bewirkt nichts (nur Energie-Teile bekommen +2)', () => {
    const r = evaluate('v3', v3([['kondensator', 'splitter']]));
    expect(r.energy).toBe(5); expect(r.state[1]).toBe('dead');
  });
  it('Spiegel kopiert den stärksten Nachbarn: neben Verstärker = 3', () => {
    expect(evaluate('v3', v3([['verstaerker', 'spiegel']])).energy).toBe(5 + 3 + 3);
  });
  it('Sammler +1 je Nachbarteil: 3 Nachbarn → 3', () => {
    const r = evaluate('v3', v3([
      [null, 'leerlauf', null],
      ['leerlauf', 'sammler', 'leerlauf'],
    ]));
    expect(r.energy).toBe(5 + 3);
  });
  it('Multiplikatoren stapeln: Verstärker zwischen Kondensator und Überlader → 3 × 2 × 3 = 18', () => {
    expect(evaluate('v3', v3([['kondensator', 'verstaerker', 'ueberlader']])).energy).toBe(5 + 18);
  });
});

describe('Run', () => {
  it('3 Schichten + Boss (30/60/100, Boss 100 bei Hitze 70)', () => {
    expect(STAGES.map(s => s.target)).toEqual([30, 60, 100, 100]);
    expect(STAGES[3]).toMatchObject({ heatLimit: 70, boss: 'inspektor' });
  });
  it('Gold: 5 + 1 je volle 10 über dem Ziel', () => {
    expect(goldFor(120, 100)).toBe(7); expect(goldFor(100, 100)).toBe(5);
  });
  it('Rekord: Kernschmelze zählt 0 und ersetzt keinen Rekord', () => {
    expect([8, 16, 96].reduce(updateRecord, 0)).toBe(96);
    expect(updateRecord(96, 0)).toBe(96);
  });
});

describe('Ausbau (bestätigt 20.12.)', () => {
  it('Leiste max. 10 Plätze, Feld max. 4×6', () => {
    let b = emptyBoard('v1');
    while (canGrow('v1', b)) b = grow('v1', b);
    expect(b.w).toBe(10);
    let f = emptyBoard('v3');
    while (canGrow('v3', f)) f = grow('v3', f);
    expect([f.w, f.h]).toEqual([4, 6]);
  });
});
