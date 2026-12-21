import './style.css';
import {
  Board, Tile, Kind, emptyBoard, canPlace, canForce, blockedEdges, areas, rotated, scoreNew, lighthouse, advanceFog, nextFog, rng,
  startBag, START_TILE, center, setSize, REGIONS, MOVES, TREASURES, shopAfter, PRICE_BUY, PRICE_BANNER, PRICE_KARTOGRAF, removePrice, RARE, BASIC, rarePrice, fogSteps,
  goldFor, QUESTS, QuestId, questDone, tileEdges, refill, fogHalfCells, bannerTargets, Variant, fogAdvances, previewPoints, stormLocked, SIZE, KIND_EDGES, SPECIAL, ScoreEvent, Edge,
} from './core';
import { TEXT, KIND_TEXT, Lang } from './texts';

const params = new URLSearchParams(location.search);
const fixedSeed = Number(params.get('seed')) || 0;
const rich = params.get('rich') === '1';
const variant: Variant = params.get('variant') === 'b' ? 'b' : params.get('variant') === 'c' ? 'c' : 'a';
let lang: Lang = params.get('lang') === 'en' ? 'en' : 'de';
const T = () => TEXT[lang];
const K = (k: Kind) => KIND_TEXT[lang][k];

type Screen = 'start' | 'play' | 'regionEnd' | 'shop' | 'runEnd';
interface Choice { tile: Tile; locked: boolean }

interface State {
  screen: Screen; seed: number; rand: () => number; nextId: number;
  bag: Tile[]; region: number; move: number; board: Board;
  scored: Set<string>; wk: Map<number, number[]>; score: number; gold: number;
  questsDone: Set<QuestId>; roadsClosed: number; cityByMove6: boolean;
  choices: Choice[]; sel: number;
  bannerPick: boolean; bannerPlace: boolean;
  log: string[]; flash: Set<number>; won: boolean; offers: Kind[]; bought: boolean[];
  rare: Kind | null; rareBought: boolean; kartograf: boolean; removed: number;
}

function newRun(): State {
  const seed = fixedSeed || Math.floor(Math.random() * 1e6) + 1;
  const s: State = {
    screen: 'start', seed, rand: rng(seed), nextId: 1000, bag: startBag(variant), region: 0, move: 1, board: emptyBoard(),
    scored: new Set(), wk: new Map(), score: 0, gold: rich ? 99 : 0, questsDone: new Set(), roadsClosed: 0, cityByMove6: false,
    choices: [], sel: 0, bannerPick: false, bannerPlace: false, log: [], flash: new Set(), won: false, offers: [], bought: [], rare: null, rareBought: false, kartograf: false, removed: 0,
  };
  return s;
}
let S = newRun();

const regionDef = () => REGIONS[S.region];
const isBoss = () => !!regionDef().boss;

function startRegion() {
  setSize(S.kartograf ? 8 : 7);
  S.board = emptyBoard(); S.scored = new Set(); S.wk = new Map(); S.score = 0; S.move = 1;
  S.questsDone = new Set(); S.roadsClosed = 0; S.log = []; S.flash = new Set();
  S.board.cells[center()] = { id: S.nextId++, kind: START_TILE, banner: false, rot: 0 };
  // Schätze: 4 zufällige freie Felder, nicht in der Mitte und nicht auf den ersten Nebelfeldern
  const forbidden = new Set([center(), ...S.board.fogOrder.slice(0, MOVES * fogSteps(variant))]);
  const free = S.board.cells.map((_, i) => i).filter(i => !forbidden.has(i));
  for (let k = 0; k < TREASURES && free.length; k++) S.board.treasure[free.splice(Math.floor(S.rand() * free.length), 1)[0]] = true;
  S.screen = 'play';
  drawChoices();
}

function drawChoices() {
  // Hand mit 3 Plättchen (21.12.): nur auf 3 auffüllen, nichts zurücklegen.
  const locked = isBoss() && stormLocked(S.move);
  refill(S.choices.map(c => c.tile), S.bag, S.rand).forEach(t => {
    t.rot = locked ? Math.floor(S.rand() * 4) : 0;
    S.choices.push({ tile: t, locked });
  });
  S.sel = Math.min(S.sel, Math.max(0, S.choices.length - 1));
  render();
}

const cur = () => S.choices[S.sel];
const anyLegal = () => S.choices.some(c => (c.locked ? [c.tile.rot] : [0, 1, 2, 3]).some(r => S.board.cells.some((_, i) => canPlace(S.board, c.tile.kind, r, i))));
const legalCells = (c: Choice | undefined) => (!c ? [] : anyLegal()
  ? S.board.cells.map((_, i) => i).filter(i => canPlace(S.board, c.tile.kind, c.tile.rot, i))
  : S.board.cells.map((_, i) => i).filter(i => canForce(S.board, i)));

function rotate() {
  const c = cur(); if (!c || c.locked) return;
  c.tile.rot = (c.tile.rot + 1) % 4; render();
}

function place(i: number) {
  const c = cur(); if (!c || S.bannerPick) return;
  if (!legalCells(c).includes(i)) return;
  const t = T();
  if (!anyLegal()) c.tile.forced = true;
  if (c.tile.kind === 'tunnel') S.board.cells[i]!.tunnel = c.tile; else S.board.cells[i] = c.tile;
  S.log = []; S.flash = new Set([i]);
  // Schatz
  if (S.board.treasure[i]) {
    S.board.treasure[i] = false;
    if (S.rand() < 0.5) { S.gold += 3; S.log.push(t.treasureGold); } else { S.bannerPlace = true; }
  }
  // Leuchtfeuer
  if (c.tile.kind === 'leuchtfeuer') S.log.push(t.lighthouse(lighthouse(S.board).length));
  // Wertung
  const ev = scoreNew(S.board, S.scored, S.wk);
  ev.forEach(e => { S.score += e.points; S.log.push(e.text); e.cells.forEach(x => S.flash.add(x)); if (e.type === 'R') S.roadsClosed++; });
  checkQuests(ev);
  // übrige Plättchen
  S.choices.splice(S.sel, 1); S.sel = 0;
  if (S.bannerPlace && !bannerTargets(S.board).length) { S.bannerPlace = false; S.gold += 3; S.log.push(t.treasureNoCity); }
  else if (S.bannerPlace) S.log.push(t.treasureBanner);
  if (!S.bannerPick && !S.bannerPlace) endMove(); else render();
}

function placeBanner(i: number) {
  if (!bannerTargets(S.board).includes(i)) return;
  S.board.cells[i]!.banner = true; S.bannerPlace = false;
  if (!S.bannerPick) endMove(); else render();
}

function checkQuests(ev: ScoreEvent[]) {
  for (const q of QUESTS) {
    if (S.questsDone.has(q) || !questDone(q, ev, S.move, S.roadsClosed)) continue;
    S.questsDone.add(q);
    S.log.push(`${T().questDone}: ${T().questShort[q]}`);
    if (q === 'wegenetz') S.gold += 3;
    if (q === 'schnellbau') S.score += 5;
    if (q === 'grosseStadt' && S.bag.some(x => !x.banner)) S.bannerPick = true;
  }
}


function pickBanner(kind: Kind) {
  const t = S.bag.find(x => x.kind === kind && !x.banner);
  if (t) t.banner = true;
  S.bannerPick = false;
  if (!S.bannerPlace) endMove(); else render();
}

function endMove() {
  for (let k = 0; k < fogSteps(variant); k++) advanceFog(S.board);
  S.move++;
  if (S.move > MOVES) { endRegion(); return; }
  drawChoices();
}

function endRegion() {
  // Hand und alle Plättchen zurück in den Beutel (ohne Startplättchen)
  S.choices.forEach(c => { c.tile.rot = 0; S.bag.push(c.tile); }); S.choices = []; S.sel = 0;
  S.board.cells.forEach((tl, i) => { if (tl && i !== center()) { if (tl.tunnel) { tl.tunnel.rot = 0; S.bag.push(tl.tunnel); tl.tunnel = undefined; } tl.rot = 0; tl.forced = false; S.bag.push(tl); } });
  S.won = S.score >= regionDef().target;
  if (S.won) S.gold += goldFor(S.score, regionDef().target);
  S.screen = 'regionEnd';
  render();
}

function afterRegion() {
  if (S.region >= REGIONS.length - 1) { S.screen = 'runEnd'; render(); return; }
  if (shopAfter(S.region)) {
    S.offers = [0, 1, 2].map(() => BASIC[Math.floor(S.rand() * BASIC.length)]);
    S.rare = RARE[Math.floor(S.rand() * RARE.length)]; S.rareBought = false;
    S.bought = [false, false, false];
    S.screen = 'shop'; render();
  } else { S.region++; startRegion(); }
}

// ---------- Darstellung ----------
const app = document.getElementById('app')!;
const EDGE_POS = ['n', 'e', 's', 'w'];

function tileHtml(tl: Tile, edges?: Edge[], blocked: number[] = [], done = false) {
  const es = edges ?? tileEdges(tl);
  const cityCount = es.filter(e => e === 'C').length;
  const parts = es.map((e, k) => e === 'C' ? `<i class="city ${EDGE_POS[k]}"></i>` : e === 'R' ? `<i class="road ${EDGE_POS[k]}"></i>` : e === 'J' ? `<i class="jok ${EDGE_POS[k]}"></i>` : '').join('');
  const center = cityCount >= 2 && tl.kind !== 'stadtGang' ? '<i class="cityc"></i>' : cityCount === 3 ? '' : '';
  const gang = tl.kind === 'stadtGang' ? `<i class="city ${tl.rot % 2 ? 'midh' : 'mid'}"></i>` : '';
  const icon = tl.tunnel ? '⇅' : tl.kind === 'marktplatz' ? '⚖' : tl.kind === 'feuerkorb' ? '🔥' : tl.kind === 'tunnel' ? '⇅' : tl.kind === 'glocke' ? '🔔' : tl.kind === 'leuchtfeuer' ? '✦' : tl.kind === 'joker' ? '★' : tl.kind === 'wegkreuz' ? '✚' : '';
  return `<div class="tile ${done ? 'done' : ''}">${parts}${center}${gang}${es.some(e => e === 'R') && tl.kind !== 'wegkreuz' ? '<i class="roadc"></i>' : ''}${icon ? `<b class="ico">${icon}</b>` : ''}${tl.banner ? '<b class="ban">⚑</b>' : ''}${blocked.map(e => `<i class="blk ${EDGE_POS[e]}"></i>`).join('')}${tl.forced ? '<b class="x">✕</b>' : ''}${done ? '<b class="ok">✓</b>' : ''}</div>`;
}

function boardHtml() {
  const legal = new Set(S.bannerPlace ? bannerTargets(S.board) : S.bannerPick ? [] : legalCells(cur()));
  const nf = nextFog(S.board);
  const halfCells = fogHalfCells(S.board);
  const doneCity = new Set<number>();
  areas(S.board).forEach(a => { if (a.type === 'C' && a.closed) a.cells.forEach(i => doneCity.add(i)); });
  return `<div class="board" style="grid-template-columns:repeat(${SIZE},1fr)">${S.board.cells.map((tl, i) => {
    const cls = ['c', S.board.fog[i] ? 'fog' : '', i === nf ? 'nextfog' : '', legal.has(i) ? 'legal' : '', S.flash.has(i) ? 'flash' : ''].join(' ');
    const pv = legal.has(i) && !S.bannerPlace && cur() ? previewPoints(S.board, cur()!.tile, i, S.scored, S.wk) : 0;
    const pvFull = pv > 0 || (legal.has(i) && !S.bannerPlace && cur()) ? previewPoints(S.board, cur()!.tile, i, S.scored, S.wk, true) : 0;
    const inner = tl ? tileHtml(tl, undefined, blockedEdges(S.board, i), doneCity.has(i)) : S.board.fog[i] ? '' : S.board.treasure[i] ? '<b class="tre">?</b>' : '';
    return `<div class="${cls}" data-a="cell" data-i="${i}">${inner}${i === nf ? '<span class="nf">☁</span>' : ''}${pvFull > 0 ? `<span class="pv ${pvFull > pv ? 'half' : ''}">+${pv}${pvFull > pv ? ` (${pvFull})` : ''}</span>` : ''}${tl && halfCells.has(i) ? '<span class="halfm">½</span>' : ''}</div>`;
  }).join('')}</div>`;
}

function bagCounts() {
  const m = new Map<Kind, number>();
  S.bag.forEach(t => m.set(t.kind, (m.get(t.kind) ?? 0) + 1));
  return m;
}

function render() {
  const t = T();
  let h = `<div class="top"><span class="vtag">${S.screen !== 'start' ? `seed ${S.seed} · ${t.variantName[variant]}` : ''}</span><button class="lang" data-a="lang">${t.lang}</button></div>`;
  if (S.screen === 'start') {
    h += `<div class="screen center"><h1>${t.title}</h1><p class="muted">${t.subtitle}</p>
      <button class="big" data-a="start">${t.start}</button>
      <div class="card goal"><h2>${t.goalTitle}</h2>${t.goal}</div>
      <div class="card"><h2>${t.rulesTitle}</h2><ol>${t.rules.map(r => `<li>${r.replace('{NEBEL}', variant === 'c' ? t.fogEvery2 : t.fogEvery).replace('{FOG}', variant === 'c' ? t.fogEvery2 : t.fogEvery)}</li>`).join('')}</ol></div>
      <div class="card"><h2>${t.questsTitle}</h2><ul>${QUESTS.map(q => `<li>${t.quests[q]}</li>`).join('')}</ul></div>
      <div class="card"><h2>${t.specialsTitle}</h2><ul>${SPECIAL.map(k => `<li><b>${K(k).name}</b>: ${K(k).rule}</li>`).join('')}</ul></div>
      <p class="muted small">${t.variantName[variant]} · ${t.variantHint}</p><p class="muted small">seed=${S.seed}${rich ? ' · rich' : ''}</p></div>`;
  } else if (S.screen === 'play') {
    const rd = regionDef();
    const c = cur();
    const legal = legalCells(c);
    h += `<div class="screen">
      <div class="hud"><b>${rd.boss ? t.bossTitle : t.region(S.region + 1, REGIONS.filter(r => !r.boss).length)}</b>${rd.boss ? `<div class="boss">${t.bossRule}</div>` : ''}
        <div>${t.target} <b>${rd.target}</b> · ${t.points} <b>${S.score}</b> · ${t.move(Math.min(S.move, MOVES))} · ${t.gold} ${S.gold}</div></div>
      <div class="quests">${QUESTS.map(q => `<span class="${S.questsDone.has(q) ? 'done' : ''}">${S.questsDone.has(q) ? '✓' : '○'} ${t.questShort[q]}</span>`).join('')}</div>
      ${boardHtml()}
      <div class="panel">
        ${S.bannerPick ? `<div class="card"><b>${t.bannerPick}</b><div class="rm">${[...bagCounts().entries()].map(([k, n]) => `<button data-a="banner" data-k="${k}">${K(k).name} ×${n}</button>`).join('')}</div></div>` : ''}
        ${S.bannerPlace ? `<div class="card"><b>${t.bannerPlace}</b></div>` : ''}
        ${!S.bannerPick && !S.bannerPlace ? `<div class="muted small">${t.choose}</div>
        <div class="row">${S.choices.map((ch, j) => `<button class="pick ${j === S.sel ? 'sel' : ''}" data-a="sel" data-j="${j}">${tileHtml(ch.tile)}<span>${K(ch.tile.kind).name}${ch.locked ? ` · ${t.locked}` : ''}</span></button>`).join('')}</div>
        ${c && K(c.tile.kind).rule ? `<div class="small">${K(c.tile.kind).rule}</div>` : ''}
        <div class="btns"><button data-a="rotate" ${!c || c.locked ? 'disabled' : ''}>${t.rotate}</button></div>
        <div class="muted small">${c ? (!anyLegal() ? `<b class="red">${t.force}</b>` : legal.length ? t.placeHint : t.noPlace) : ''}</div>` : ''}
        ${S.log.length ? `<div class="log"><b>${t.log}:</b><br>${S.log.join('<br>')}</div>` : ''}
        <div class="bag"><b>${t.bag} (${S.bag.length}):</b> ${[...bagCounts().entries()].map(([k, n]) => `${K(k).name} ×${n}`).join(' · ')}</div>
      </div></div>`;
  } else if (S.screen === 'regionEnd') {
    const rd = regionDef();
    h += `<div class="screen center"><h1 class="${S.won ? 'green' : 'red'}">${S.won ? t.regionWon : t.regionLost}</h1>
      <p class="score"><b>${S.score}</b> / ${rd.target}</p><p class="muted small">${t.openZero}</p>
      ${S.won ? `<p>+${goldFor(S.score, rd.target)} ${t.gold} · ${t.gold}: ${S.gold}</p><p class="muted small">${t.goldRule}</p>
        ${!shopAfter(S.region) ? `<p class="muted small">${t.noShop}</p>` : ''}
        <button class="big" data-a="after">${S.region >= REGIONS.length - 1 ? t.runWon : shopAfter(S.region) ? t.toShop : t.next}</button>` :
        `<p>${t.missing(rd.target - S.score)}</p><button class="big" data-a="again">${t.again}</button>`}</div>`;
  } else if (S.screen === 'shop') {
    h += `<div class="screen center"><h1>${t.shop}</h1><p>${t.gold}: <b>${S.gold}</b></p>
      <div class="offers">${S.offers.map((k, i) => `<div class="card offer"><div class="row">${tileHtml({ id: 0, kind: k, banner: false, rot: 0 })}<div><b>${K(k).name}</b><br><span class="small">${K(k).rule ?? ''}</span></div></div>
        <button data-a="buy" data-i="${i}" ${S.bought[i] || S.gold < PRICE_BUY ? 'disabled' : ''}>${t.buy(PRICE_BUY)}</button></div>`).join('')}</div>
      ${S.rare ? `<div class="card offer rare"><div class="row">${tileHtml({ id: 0, kind: S.rare, banner: false, rot: 0 })}<div><b>${t.rareTitle}: ${K(S.rare).name}</b><br><span class="small">${K(S.rare).rule ?? ''}</span></div></div>
        <button data-a="buyRare" ${S.rareBought || S.gold < rarePrice(S.rare) ? 'disabled' : ''}>${S.rareBought ? t.owned : t.buy(rarePrice(S.rare))}</button></div>` : ''}
      <div class="card offer rare"><b>${t.relicTitle}</b><br><span class="small">${t.kartograf}</span>
        <button data-a="buyKarto" ${S.kartograf || S.gold < PRICE_KARTOGRAF ? 'disabled' : ''}>${S.kartograf ? t.owned : t.buy(PRICE_KARTOGRAF)}</button></div>
      <div class="card"><b>${t.remove(removePrice(S.removed))}</b><div class="rm">${[...bagCounts().entries()].map(([k, n]) => `<button data-a="remove" data-k="${k}" ${S.gold < removePrice(S.removed) ? 'disabled' : ''}>${K(k).name} ×${n}</button>`).join('')}</div></div>
      <div class="card"><b>${t.addBanner(PRICE_BANNER)}</b><div class="rm">${[...bagCounts().entries()].filter(([k]) => S.bag.some(x => x.kind === k && !x.banner)).map(([k]) => `<button data-a="buyBanner" data-k="${k}" ${S.gold < PRICE_BANNER ? 'disabled' : ''}>${K(k).name}</button>`).join('')}</div></div>
      <button class="big" data-a="nextRegion">${t.next} →</button></div>`;
  } else {
    h += `<div class="screen center"><h1 class="green">${t.runWon}</h1><button class="big" data-a="again">${t.again}</button></div>`;
  }
  app.innerHTML = h;
}

app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest('[data-a]') as HTMLElement | null;
  if (!el || (el as HTMLButtonElement).disabled) return;
  const a = el.dataset.a;
  if (a === 'lang') { lang = lang === 'de' ? 'en' : 'de'; render(); }
  if (a === 'start') startRegion();
  if (a === 'sel') { const j = +el.dataset.j!; if (j === S.sel) rotate(); else { S.sel = j; render(); } }
  if (a === 'rotate') rotate();
  if (a === 'cell') { if (S.bannerPlace) placeBanner(+el.dataset.i!); else place(+el.dataset.i!); }
  if (a === 'banner') pickBanner(el.dataset.k as Kind);
  if (a === 'after') afterRegion();
  if (a === 'again') { S = newRun(); startRegion(); }
  if (a === 'nextRegion') { S.region++; startRegion(); }
  if (a === 'buy') { const i = +el.dataset.i!; if (!S.bought[i] && S.gold >= PRICE_BUY) { S.gold -= PRICE_BUY; S.bag.push({ id: S.nextId++, kind: S.offers[i], banner: false, rot: 0 }); S.bought[i] = true; render(); } }
  if (a === 'remove') { const k = el.dataset.k as Kind; const j = S.bag.findIndex(x => x.kind === k); const p = removePrice(S.removed); if (j >= 0 && S.gold >= p) { S.gold -= p; S.removed++; S.bag.splice(j, 1); render(); } }
  if (a === 'buyRare' && S.rare && !S.rareBought && S.gold >= rarePrice(S.rare)) { S.gold -= rarePrice(S.rare); S.bag.push({ id: S.nextId++, kind: S.rare, banner: false, rot: 0 }); S.rareBought = true; render(); }
  if (a === 'buyKarto' && !S.kartograf && S.gold >= PRICE_KARTOGRAF) { S.gold -= PRICE_KARTOGRAF; S.kartograf = true; render(); }
  if (a === 'buyBanner') { const k = el.dataset.k as Kind; const tl = S.bag.find(x => x.kind === k && !x.banner); if (tl && S.gold >= PRICE_BANNER) { S.gold -= PRICE_BANNER; tl.banner = true; render(); } }
});

render();
