import { describe, it, expect } from 'vitest';
import {
  emptyBoard, idx, canPlace, setSize, center, fogSteps, removePrice, nearFire, canTunnel, canForce, blockedEdges, bannerTargets, fogAdvances, previewPoints, refill, fogHalfCells, rotated, areas, scoreNew, areaScore, wegkreuzScore, lighthouse, advanceFog,
  Board, Kind, Tile, startBag, rng, MOVES, CENTER, START_TILE, fogTouches, nextFog, questDone, REGIONS, goldFor,
} from '../src/core';

let nid = 1;
const put = (b: Board, x: number, y: number, kind: Kind, rot = 0, banner = false) => {
  const t: Tile = { id: nid++, kind, rot, banner };
  b.cells[idx(x, y)] = t;
};

describe('Bestätigte Zahlenbeispiele (Besitzer 20.12.)', () => {
  it('Stadt aus 6 Plättchen mit 1 Banner = 24, mit 2 Bannern = 48', () => {
    expect(areaScore(6, 'C', 1, 0, false)).toBe(24);
    expect(areaScore(6, 'C', 2, 0, false)).toBe(48);
  });
  it('Nebel: 48 → 24', () => { expect(areaScore(6, 'C', 2, 0, true)).toBe(24); });
  it('Glocke: Banner verdoppelt alles: (4 × 2 + 5) × 2 = 26', () => { expect(areaScore(4, 'C', 1, 5, false)).toBe(26); });
  it('Wegkreuz: 1 Ast 3, 2 Äste (3 + 3) × 2 = 12, 3 Äste (3 + 3 + 3) × 3 = 27', () => {
    expect(wegkreuzScore([3])).toBe(3);
    expect(wegkreuzScore([3, 3])).toBe(12);
    expect(wegkreuzScore([3, 3, 3])).toBe(27);
  });
  it('Leuchtfeuer: Nebel 5 → 3, nach dem Zug wieder 4', () => {
    const b = emptyBoard();
    for (let k = 0; k < 5; k++) advanceFog(b);
    expect(b.fog.filter(Boolean).length).toBe(5);
    lighthouse(b);
    expect(b.fog.filter(Boolean).length).toBe(3);
    advanceFog(b);
    expect(b.fog.filter(Boolean).length).toBe(4);
  });
  it('Straße aus 4 Plättchen = 4', () => { expect(areaScore(4, 'R', 0, 0, false)).toBe(4); });
  it('Startbeutel: 30 + 4 Sondersteine = 34, 3 Banner', () => {
    const bag = startBag();
    expect(bag.length).toBe(34);
    expect(bag.filter(t => t.banner).length).toBe(3);
  });
});

describe('Legen und Gebiete', () => {
  it('Drehen: Stadt-Ende einmal gedreht hat die Stadt rechts', () => {
    expect(rotated('stadtEnde', 1)).toEqual(['F', 'C', 'F', 'F']);
  });
  it('Kanten müssen passen, und man muss an ein Plättchen anlegen', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); // Stadt oben
    expect(canPlace(b, 'stadtEnde', 2, idx(3, 2))).toBe(true);  // Stadt unten → passt
    expect(canPlace(b, 'stadtEnde', 0, idx(3, 2))).toBe(false); // Wald unten an Stadt → passt nicht
    expect(canPlace(b, 'stadtEnde', 2, idx(5, 5))).toBe(true);  // ohne Nachbar erlaubt (21.12.)
  });
  it('Auf Nebel kann nicht gebaut werden', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde');
    b.fog[idx(3, 2)] = true;
    expect(canPlace(b, 'stadtEnde', 2, idx(3, 2))).toBe(false);
  });
  it('Zwei Stadt-Enden schließen eine Stadt: 2 × 2 = 4', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); put(b, 3, 2, 'stadtEnde', 2);
    const ev = scoreNew(b, new Set(), new Map());
    expect(ev.filter(e => e.type === 'C').map(e => e.points)).toEqual([4]);
  });
  it('Ein Gebiet wird nur einmal gewertet', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); put(b, 3, 2, 'stadtEnde', 2);
    const scored = new Set<string>();
    scoreNew(b, scored, new Map());
    expect(scoreNew(b, scored, new Map()).length).toBe(0);
  });
  it('Banner in der Stadt verdoppelt: 2 × 2 × 2 = 8', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde', 0, true); put(b, 3, 2, 'stadtEnde', 2);
    expect(scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!.points).toBe(8);
  });
  it('Nebel neben der Stadt beim Schließen: Hälfte', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); put(b, 3, 2, 'stadtEnde', 2);
    b.fog[idx(4, 2)] = true;
    expect(fogTouches(b, [idx(3, 2), idx(3, 3)])).toBe(true);
    expect(scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!.points).toBe(2);
  });
  it('Offene Stadt ist nicht geschlossen', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde');
    expect(areas(b).find(a => a.type === 'C')!.closed).toBe(false);
  });
  it('Glocke zählt Nachbarn außerhalb der Stadt', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'glocke'); put(b, 3, 2, 'stadtEnde', 2); // Stadt aus 2
    put(b, 4, 3, 'wald'); put(b, 2, 3, 'wald');           // 2 Nachbarn außerhalb
    const c = scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!;
    expect(c.points).toBe(2 * 2 + 2);
  });
  it('Joker übernimmt die Art des Nachbarn: Stadt links, Straße rechts → Stadt 2 × 2, Straße zählt den Joker mit', () => {
    const b = emptyBoard();
    put(b, 2, 3, 'stadtEnde', 1);      // Stadt zeigt nach rechts
    put(b, 3, 3, 'joker');
    put(b, 4, 3, 'strasseGerade');     // Straße links/rechts
    const a = areas(b);
    const city = a.find(x => x.type === 'C')!;
    expect(city.cells.length).toBe(2); expect(city.closed).toBe(true);
    const road = a.find(x => x.type === 'R')!;
    expect(road.cells).toContain(idx(3, 3));
  });
  it('Wegkreuz: jeder Ast ist ein eigenes Gebiet', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'wegkreuz'); // Straßen rechts, unten, links
    expect(areas(b).filter(a => a.type === 'R').length).toBe(3);
  });
});

describe('Nebel und Run', () => {
  it('Der Nebel startet oben links und überspringt bebaute Felder', () => {
    const b = emptyBoard();
    expect(nextFog(b)).toBe(idx(0, 0));
    put(b, 0, 0, 'wald');
    expect(nextFog(b)).toBe(idx(1, 0));
  });
  it('Ziele 20 / 40 / 70, Boss Sturm 70', () => {
    expect(REGIONS.map(r => r.target)).toEqual([20, 40, 70, 70]);
    expect(REGIONS[3].boss).toBe('sturm');
  });
  it('Aufträge: Große Stadt ab 5, Schnellbau bis Zug 6, Wegenetz ab 2 Straßen', () => {
    const big = [{ cells: [], type: 'C' as const, points: 10, text: '', size: 5 }];
    expect(questDone('grosseStadt', big, 9, 0)).toBe(true);
    expect(questDone('schnellbau', big, 6, 0)).toBe(true);
    expect(questDone('schnellbau', big, 7, 0)).toBe(false);
    expect(questDone('wegenetz', [], 3, 2)).toBe(true);
  });
  it('Gold: 5 + 1 je volle 10 über dem Ziel', () => { expect(goldFor(45, 20)).toBe(7); });
});

describe('Notlegen (Besitzer 20.12.: „Passt nichts musst du trotzdem legen. Egal wo“)', () => {
  it('Notlegen geht auf jedes freie Feld ohne Nebel', () => {
    const b = emptyBoard();
    expect(canForce(b, idx(0, 6))).toBe(true);
    b.fog[idx(0, 6)] = true;
    expect(canForce(b, idx(0, 6))).toBe(false);
  });
  it('Falsche Kante verbaut: Die Stadt kann nicht mehr schließen', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde');          // Stadt oben
    put(b, 3, 2, 'strasseGerade');      // unten Wald → passt nicht (Notlegen)
    const city = areas(b).find(a => a.type === 'C')!;
    expect(city.closed).toBe(false);
  });
});


describe('Entscheidungen 20.12. (zweite Runde)', () => {
  it('Banner zählt nur für die Stadt: Stadt mit Banner verdoppelt', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde', 0, true); put(b, 3, 2, 'stadtEnde', 2);
    expect(scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!.points).toBe(2 * 2 * 2);
  });
  it('Banner zählt nur für die Stadt: geschlossene Straßen-Schleife aus 4 Kurven mit Banner = 4, nicht 8', () => {
    const b = emptyBoard();
    put(b, 2, 2, 'strasseKurve', 0, true); put(b, 3, 2, 'strasseKurve', 1);
    put(b, 3, 3, 'strasseKurve', 2); put(b, 2, 3, 'strasseKurve', 3);
    const roads = scoreNew(b, new Set(), new Map()).filter(e => e.type === 'R');
    expect(roads.length).toBe(1);
    expect(roads[0].size).toBe(4);
    expect(roads[0].points).toBe(4);
  });
  it('Leuchtfeuer rettet: Nebel weggeräumt vor dem Schließen → volle Punkte', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde');
    advanceFog(b); b.fog[idx(0, 0)] = false; b.fogged = []; // sauberer Start
    b.fog[idx(4, 2)] = true; b.fogged.push(idx(4, 2));
    lighthouse(b);
    put(b, 3, 2, 'stadtEnde', 2);
    expect(scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!.points).toBe(4);
  });
  it('Verbaute Kante wird erkannt (rote Markierung)', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); put(b, 3, 2, 'strasseGerade');
    expect(blockedEdges(b, idx(3, 3))).toEqual([0]);
    expect(blockedEdges(b, idx(3, 2))).toEqual([2]);
  });
});

describe('Straßenenden (Besitzer 20.12.: „Stadttor und Straßenende“)', () => {
  it('Stadt-Tor – Gerade – Gerade – Stadt-Tor = Straße aus 4 = 4', () => {
    const b = emptyBoard();
    put(b, 1, 3, 'stadtTor', 3);       // Straße zeigt nach rechts
    put(b, 2, 3, 'strasseGerade'); put(b, 3, 3, 'strasseGerade');
    put(b, 4, 3, 'stadtTor', 1);       // Straße zeigt nach links
    const r = scoreNew(b, new Set(), new Map()).filter(e => e.type === 'R');
    expect(r.map(e => e.points)).toEqual([4]);
  });
  it('Straßenende + Gerade + Straßenende = 3', () => {
    const b = emptyBoard();
    put(b, 2, 3, 'strasseEnde', 3); put(b, 3, 3, 'strasseGerade'); put(b, 4, 3, 'strasseEnde', 1);
    expect(scoreNew(b, new Set(), new Map()).filter(e => e.type === 'R').map(e => e.points)).toEqual([3]);
  });
  it('Beutel bleibt 34 mit 3 Bannern', () => {
    const bag = startBag();
    expect(bag.length).toBe(34);
    expect(bag.filter(t => t.kind === 'stadtTor').length).toBe(3);
    expect(bag.filter(t => t.kind === 'strasseEnde').length).toBe(2);
  });
});

describe('Schatz-Banner frei auf eine Stadt (Besitzer 20.12.)', () => {
  it('Nur Plättchen offener Städte ohne Banner sind Ziele', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); put(b, 4, 3, 'strasseEnde', 3);
    expect(bannerTargets(b)).toEqual([idx(3, 3)]);
    put(b, 3, 2, 'stadtEnde', 2); // Stadt geschlossen
    expect(bannerTargets(b)).toEqual([]);
  });
  it('Danach zählt das Banner beim Schließen: 2 × 2 × 2 = 8', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde');
    b.cells[bannerTargets(b)[0]]!.banner = true;
    put(b, 3, 2, 'stadtEnde', 2);
    expect(scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!.points).toBe(8);
  });
});

describe('Varianten nach Spaß-Tor 3 (Besitzer 20.12.)', () => {
  it('b: Ende 10, Ecke 2, Gang 1, Mitte 3, weiter 34 und 3 Banner, 14 Abschlüsse gegen 6 Wachs-Plättchen', () => {
    const bag = startBag('b');
    const n = (k: Kind) => bag.filter(t => t.kind === k).length;
    expect(bag.length).toBe(34);
    expect([n('stadtEnde'), n('stadtEcke'), n('stadtGang'), n('stadtMitte')]).toEqual([10, 2, 1, 3]);
    expect(n('stadtEnde') + n('stadtTor') + n('glocke')).toBe(14);
    expect(bag.filter(t => t.banner).length).toBe(3);
  });
  it('b-Beispiel: Stadt-Mitte + 3 Enden = Stadt aus 4 = 8', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtMitte');          // Stadt oben, rechts, links
    put(b, 3, 2, 'stadtEnde', 2); put(b, 4, 3, 'stadtEnde', 3); put(b, 2, 3, 'stadtEnde', 1);
    expect(scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!.points).toBe(8);
  });
  it('c: Nebel rückt nur nach jedem 2. Zug vor (6 von 12)', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(m => fogAdvances('c', m)).length).toBe(6);
    expect([1, 2, 3].every(m => fogAdvances('a', m))).toBe(true);
  });
  it('Vorschau zeigt die Punkte, die sofort fallen: Stadt-Ende schließt Stadt aus 2 → +4', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde');
    expect(previewPoints(b, { id: 99, kind: 'stadtEnde', banner: false, rot: 2 }, idx(3, 2), new Set(), new Map())).toBe(4);
    expect(b.cells[idx(3, 2)]).toBe(null); // Vorschau ändert das Feld nicht
  });
});

describe('Vorschau = echte Wertung (Maxwell-Frage 20.12.)', () => {
  it('mit Nebel-Hälfte, Glocke und Banner', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'glocke', 0, true);           // Stadt unten mit Glocke und Banner
    put(b, 4, 3, 'wald'); put(b, 2, 3, 'wald'); // 2 Nachbarn außerhalb
    b.fog[idx(2, 2)] = true;                    // Nebel neben dem Abschlussfeld
    const tile: Tile = { id: 77, kind: 'stadtEnde', banner: false, rot: 2 };
    const pv = previewPoints(b, tile, idx(3, 2), new Set(), new Map());
    b.cells[idx(3, 2)] = tile;
    const real = scoreNew(b, new Set(), new Map()).reduce((a, e) => a + e.points, 0);
    expect(pv).toBe(real);
    expect(real).toBe(Math.floor(((2 * 2 + 2) * 2) / 2)); // (2 × 2 + 2 Glocke) × 2 Banner, Nebel ÷ 2 = 6
  });
});

describe('Legeregeln 21.12. (Besitzer)', () => {
  it('Auch ohne Nachbar legen: neue Stadt unten rechts', () => {
    const b = emptyBoard();
    expect(canPlace(b, 'stadtEnde', 0, idx(5, 5))).toBe(true);
  });
  it('Stadtkante darf nicht zum Kartenrand zeigen', () => {
    const b = emptyBoard();
    expect(canPlace(b, 'stadtEnde', 0, idx(3, 0))).toBe(false); // Stadt oben am oberen Rand
    expect(canPlace(b, 'stadtEnde', 2, idx(3, 0))).toBe(true);  // Stadt nach unten: ok
    expect(canPlace(b, 'strasseGerade', 0, idx(0, 3))).toBe(false); // Straße zum Rand: verboten (21.12.)
    expect(canPlace(b, 'strasseGerade', 1, idx(0, 3))).toBe(true);  // gedreht, Straße oben/unten: ok
  });
});

describe('Rand 21.12. (Besitzer: „Straße auch verbieten“)', () => {
  it('Wald am Rand zählt als geschlossen: Wald-Plättchen in der Ecke = Wald aus 1 = 1', () => {
    const b = emptyBoard();
    put(b, 0, 0, 'wald');                   // oben/links am Rand
    put(b, 1, 0, 'wald'); put(b, 0, 1, 'wald'); put(b, 1, 1, 'wald');
    const a = areas(b).filter(x => x.type === 'F');
    expect(a.length).toBe(1);
    expect(a[0].closed).toBe(false);       // rechts/unten noch offen
  });
  it('Wald, der nur an Rand und Nachbarn grenzt, schließt: volles Feld aus Wald = 49', () => {
    const b = emptyBoard();
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) put(b, x, y, 'wald');
    const f = areas(b).filter(x => x.type === 'F');
    expect(f.length).toBe(1); expect(f[0].closed).toBe(true);
    expect(scoreNew(b, new Set(), new Map())[0].points).toBe(49);
  });
});

describe('21.12.: Nebel schräg, Halbierung sichtbar, Hand mit 3', () => {
  it('Schräg angrenzender Nebel halbiert: Stadt aus 2 → 2', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); put(b, 3, 2, 'stadtEnde', 2);
    b.fog[idx(4, 1)] = true; // schräg oben rechts von (3,2)
    expect(scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!.points).toBe(2);
  });
  it('Vorschau mit und ohne Nebel: +2 (4)', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); b.fog[idx(4, 1)] = true;
    const t: Tile = { id: 5, kind: 'stadtEnde', banner: false, rot: 2 };
    expect(previewPoints(b, t, idx(3, 2), new Set(), new Map())).toBe(2);
    expect(previewPoints(b, t, idx(3, 2), new Set(), new Map(), true)).toBe(4);
  });
  it('„½“ an offenen Gebieten neben Nebel', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtEnde'); b.fog[idx(2, 2)] = true;
    expect(fogHalfCells(b).has(idx(3, 3))).toBe(true);
  });
  it('Hand: immer auf 3 auffüllen, Beutel + Hand + Feld = 34', () => {
    const rand = rng(3); const bag = startBag(); const hand: Tile[] = [];
    hand.push(...refill(hand, bag, rand));
    expect(hand.length).toBe(3); expect(bag.length).toBe(31);
    let onBoard = 0;
    for (let m = 0; m < 12; m++) { hand.splice(0, 1); onBoard++; hand.push(...refill(hand, bag, rand)); expect(bag.length + hand.length + onBoard).toBe(34); }
    expect(hand.length).toBe(3);
  });
});

describe('Phase 4 Welle 1 (Besitzer 21.12.)', () => {
  it('Marktplatz: Stadt aus 5 + 1 Banner = 40, Stadt aus 3 = 6, 2 Märkte in Stadt aus 4 = 32', () => {
    expect(areaScore(5, 'C', 1, 0, false, 1)).toBe(40);
    expect(areaScore(3, 'C', 0, 0, false, 1)).toBe(6);
    expect(areaScore(4, 'C', 0, 0, false, 2)).toBe(32);
  });
  it('Marktplatz im Spiel: Stadt-Mitte + 2 Enden + Marktplatz = Stadt aus 4 = 4 × 2 × 2 = 16', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'stadtMitte'); put(b, 3, 2, 'stadtEnde', 2); put(b, 4, 3, 'stadtEnde', 3); put(b, 2, 3, 'marktplatz', 1);
    expect(scoreNew(b, new Set(), new Map()).find(e => e.type === 'C')!.points).toBe(16);
  });
  it('Feuerkorb: Nebel überspringt die 8 Felder rundum', () => {
    const b = emptyBoard();
    put(b, 1, 1, 'feuerkorb');
    expect(nearFire(b, idx(0, 0))).toBe(true);
    expect(nextFog(b)).not.toBe(idx(0, 0));
    expect(nearFire(b, nextFog(b)!)).toBe(false);
  });
  it('Tunnel: nur quer auf eine liegende Gerade; neue Straße zählt getrennt (Nord–Süd aus 3 = 3)', () => {
    const b = emptyBoard();
    put(b, 3, 3, 'strasseGerade');                 // West–Ost
    expect(canTunnel(b, idx(3, 3))).toBe(true);
    expect(canTunnel(b, idx(3, 2))).toBe(false);  // kein Plättchen
    b.cells[idx(3, 3)]!.tunnel = { id: 500, kind: 'tunnel', banner: false, rot: 0 };
    put(b, 3, 2, 'strasseEnde', 0);                // Straße zeigt nach unten (Kante unten)
    put(b, 3, 4, 'strasseEnde', 2);                // Straße zeigt nach oben
    const roads = areas(b).filter(a => a.type === 'R');
    const ns = roads.find(a => a.cells.includes(idx(3, 2)))!;
    expect(ns.cells.length).toBe(3); expect(ns.closed).toBe(true);
    const we = roads.find(a => !a.cells.includes(idx(3, 2)) && a.cells.includes(idx(3, 3)))!;
    expect(we).toBeTruthy(); expect(we.closed).toBe(false);
  });
  it('Nebel 2 Felder pro Zug (c: 1)', () => {
    expect(fogSteps('a')).toBe(2); expect(fogSteps('b')).toBe(2); expect(fogSteps('c')).toBe(1);
  });
  it('Entfernen wird teurer: 2, 3, 4', () => {
    expect([0, 1, 2].map(removePrice)).toEqual([2, 3, 4]);
  });
  it('Kartograf: 8×8, Start links oberhalb der Mitte, Randregel am neuen Rand', () => {
    setSize(8);
    try {
      const b = emptyBoard();
      expect(b.cells.length).toBe(64);
      expect(center()).toBe(idx(3, 3));
      expect(canPlace(b, 'stadtEnde', 1, idx(7, 4))).toBe(false); // Stadt zeigt zum rechten Rand
      expect(canPlace(b, 'stadtEnde', 3, idx(7, 4))).toBe(true);
    } finally { setSize(7); }
  });
});
