import './style.css';
import {
  PartType, Board, Variant, emptyBoard, evaluate, totalHeat, rng, START_BAG, STAGES, IGNITIONS,
  PRICE_BUY, PRICE_REMOVE, PRICE_GROW, SHOP_TYPES, goldFor, bagList, Result, updateRecord, grow, canGrow, HEAT,
} from './core';
import { TEXT, PART_TEXT, Lang } from './texts';

const params = new URLSearchParams(location.search);
const fixedSeed = Number(params.get('seed')) || 0;
const rich = params.get('rich') === '1';
const urlVariant: Variant | null = params.get('variant') === 'v1' ? 'v1' : params.get('variant') === 'v3' ? 'v3' : null;
let lang: Lang = params.get('lang') === 'en' ? 'en' : 'de';
const T = () => TEXT[lang];
const P = (t: PartType) => PART_TEXT[lang][t];
const PART_KEYS = Object.keys(HEAT) as PartType[];
const localize = (s: string) => PART_KEYS.reduce((acc, k) => acc.split(k).join(P(k).name), s);

type Screen = 'start' | 'play' | 'stageEnd' | 'shop' | 'runEnd';

interface State {
  screen: Screen; variant: Variant; seed: number; rand: () => number;
  bag: Record<PartType, number>; board: Board;
  stage: number; ignition: number; scores: number[]; drawnThisIgnition: number;
  pending: PartType | null; gold: number;
  last: Result | null; animating: boolean; log: string[]; highlight: Set<number>;
  offers: PartType[]; bought: boolean[]; won: boolean; record: number; newRecord: boolean;
}

function newRun(variant: Variant): State {
  const seed = fixedSeed || Math.floor(Math.random() * 1e6) + 1;
  return {
    screen: 'start', variant, seed, rand: rng(seed), bag: { ...START_BAG }, board: emptyBoard(variant),
    stage: 0, ignition: 0, scores: [], drawnThisIgnition: 0, pending: null, gold: rich ? 99 : 0,
    last: null, animating: false, log: [], highlight: new Set(), offers: [], bought: [], won: false,
    record: 0, newRecord: false,
  };
}

let S: State = newRun(urlVariant ?? 'v1');

const stageDef = () => STAGES[S.stage];
const total = () => S.scores.reduce((a, c) => a + c, 0);
const bagCount = () => bagList(S.bag).length;
const freeCells = () => S.board.cells.filter(c => !c).length;

function draw() {
  if (S.pending || S.animating || S.ignition >= IGNITIONS) return;
  const list = bagList(S.bag);
  if (!list.length || !freeCells()) return;
  const t = list[Math.floor(S.rand() * list.length)];
  S.bag[t]--; S.pending = t; S.drawnThisIgnition++;
  render();
}

function place(i: number) {
  if (!S.pending || S.board.cells[i] || S.animating) return;
  S.board.cells[i] = S.pending; S.pending = null;
  render();
}

const canIgnite = () => !S.pending && !S.animating && S.ignition < IGNITIONS &&
  (S.drawnThisIgnition >= 1 || bagCount() === 0 || freeCells() === 0);

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

async function ignite() {
  if (!canIgnite()) return;
  const r = evaluate(S.variant, S.board, stageDef().heatLimit);
  S.animating = true; S.log = []; S.highlight = new Set(); S.last = null;
  render();
  for (const st of r.steps) {
    S.highlight.add(st.i);
    S.log.push(localize(st.text));
    render();
    await wait(280);
  }
  S.last = r;
  const rec = updateRecord(S.record, r.score);
  S.newRecord = rec > S.record; S.record = rec;
  S.scores.push(r.score); S.ignition++; S.drawnThisIgnition = 0; S.animating = false;
  render();
}

function endStage() {
  S.won = total() >= stageDef().target;
  if (S.won) S.gold += goldFor(total(), stageDef().target);
  S.screen = 'stageEnd';
  render();
}

function openShop() {
  if (S.stage >= STAGES.length - 1) { S.screen = 'runEnd'; render(); return; }
  S.offers = [0, 1, 2].map(() => SHOP_TYPES[Math.floor(S.rand() * SHOP_TYPES.length)]);
  S.bought = [false, false, false];
  S.screen = 'shop';
  render();
}

function nextStage() {
  S.board.cells.forEach(p => { if (p) S.bag[p]++; });
  S.board = { ...S.board, cells: S.board.cells.map(() => null) };
  S.stage++; S.ignition = 0; S.scores = []; S.drawnThisIgnition = 0; S.last = null; S.log = []; S.highlight = new Set();
  S.screen = 'play';
  render();
}

// ---------- Darstellung ----------
const app = document.getElementById('app')!;

function partsTable() {
  return `<table class="parts">${PART_KEYS.map(pt => `<tr><td class="t-${pt}">${P(pt).name}</td><td>${P(pt)[S.variant]}</td></tr>`).join('')}</table>`;
}

function bagHtml() {
  const items = PART_KEYS.filter(t => S.bag[t] > 0).map(t => `<span class="chip t-${t}">${P(t).name} ×${S.bag[t]}</span>`).join('');
  return `<div class="bag"><b>${T().bag} (${bagCount()}):</b> ${items || '–'}</div>`;
}

function boardHtml(pv: Result) {
  const t = T(), b = S.board;
  const cells = b.cells.map((p, i) => {
    const st = pv.state[i];
    const cls = [
      'c', p ? `t-${p}` : '', st === 'dead' ? 'dead' : '', S.highlight.has(i) ? 'hl' : '', !p && S.pending ? 'free' : '',
    ].join(' ');
    const tag = st === 'dead' ? `<span class="tag">${p && HEAT[p] > 0 ? t.heatOnly : t.dead}</span>` : st === 'cools' ? `<span class="tag">${t.cools}</span>` : '';
    return `<div class="${cls}" data-a="cell" data-i="${i}">${p ? `<span class="sym">${P(p).short}</span>${tag}` : ''}</div>`;
  }).join('');
  const flow = S.variant === 'v1' ? `<div class="flow">▶ 5 → … → ${t.energy}</div>` : '';
  return `${flow}<div class="board ${S.variant}" style="grid-template-columns:repeat(${b.w},1fr)">${cells}</div>`;
}

function render() {
  const t = T();
  let h = `<div class="top">${S.screen !== 'start' ? `<span class="vtag">${t.variantName[S.variant]}</span>` : '<span></span>'}<button class="lang" data-a="lang">${t.lang}</button></div>`;
  if (S.screen === 'start') {
    h += `<div class="screen center">
      <h1>${t.title}</h1><p class="muted">${t.subtitle}</p>
      <div class="card"><b>${t.chooseVariant}</b><div class="vchoose">${(['v1', 'v3'] as Variant[]).map(v =>
        `<button class="${S.variant === v ? 'sel' : ''}" data-a="variant" data-v="${v}"><b>${t.variantName[v]}</b><br><span class="small">${t.variantShort[v]}</span></button>`).join('')}</div></div>
      <div class="card goal"><h2>${t.goalTitle}</h2>${t.goal}</div>
      <div class="card"><h2>${t.rulesTitle}</h2><ol>${[...t.rules[S.variant], ...t.rulesCommon].map(r => `<li>${r}</li>`).join('')}</ol></div>
      <div class="card"><h2>${t.partsTitle}</h2>${partsTable()}</div>
      <button class="big" data-a="start">${t.start}</button>
      <p class="muted small">seed=${S.seed}${rich ? ' · rich' : ''}</p></div>`;
  } else if (S.screen === 'play') {
    const sd = stageDef();
    const pv = evaluate(S.variant, S.board, sd.heatLimit);
    const heatNow = totalHeat(S.board);
    const pct = Math.min(100, (heatNow / sd.heatLimit) * 100);
    h += `<div class="screen">
      <div class="hud"><div><b>${sd.boss ? t.bossTitle : t.stage(S.stage + 1, STAGES.filter(x => !x.boss).length)}</b>${sd.boss ? `<div class="boss">${t.boss}</div>` : ''}</div>
      <div>${t.target} <b>${sd.target}</b> · ${t.points} <b>${total()}</b></div>
      <div>${t.ignition(Math.min(S.ignition + 1, 3))} · ${t.gold} ${S.gold}</div><div>${t.record}: <b>${S.record}</b></div></div>
      <div class="heat"><div class="bar ${heatNow > sd.heatLimit ? 'over' : ''}" style="width:${pct}%"></div><span>${t.heat} ${heatNow} / ${sd.heatLimit}</span></div>
      <div class="preview">${t.preview}: ${t.energy} ${pv.energy}${pv.meltdown ? ` → <b class="red">0</b>` : ''} · ${t.sofar}: ${S.scores.join(' + ') || '–'}</div>
      ${boardHtml(pv)}
      <div class="panel">
        ${S.pending ? `<div class="pending t-${S.pending}"><b>${P(S.pending).name}</b>: ${P(S.pending)[S.variant]}<br><span class="muted">${t.placeHint}</span></div>` :
          S.drawnThisIgnition === 0 && bagCount() > 0 && S.ignition < 3 ? `<div class="muted">${t.mustDraw}</div>` : ''}
        ${bagCount() === 0 ? `<div class="muted">${t.bagEmpty}</div>` : ''}
        <div class="btns">
          <button data-a="draw" ${S.pending || S.animating || !bagCount() || !freeCells() || S.ignition >= 3 ? 'disabled' : ''}>${t.draw}</button>
          <button class="fire" data-a="ignite" ${canIgnite() ? '' : 'disabled'}>${t.ignite}</button>
        </div>
        ${bagHtml()}
      </div>
      ${S.log.length || S.last ? `<div class="log"><b>${t.log}:</b>${S.variant === 'v1' ? ' ▶ 5' : ` 5 +`}<br>${S.log.join('<br>')}
        ${S.last ? `<div class="result ${S.last.meltdown ? 'red' : ''}">${S.last.meltdown ? t.meltdown : `${t.energy}: <b>${S.last.energy}</b>`}${S.newRecord ? `<div class="green">${t.newRecord}</div>` : ''}</div>` : ''}</div>` : ''}
      ${S.ignition >= 3 && !S.animating ? `<button class="big" data-a="endStage">${total() >= sd.target ? t.stageWon : t.stageLost} →</button>` : ''}
    </div>`;
  } else if (S.screen === 'stageEnd') {
    const sd = stageDef();
    h += `<div class="screen center"><h1 class="${S.won ? 'green' : 'red'}">${S.won ? t.stageWon : t.stageLost}</h1>
      <p class="score">${S.scores.join(' + ')} = <b>${total()}</b> / ${sd.target}</p><p>${t.record}: <b>${S.record}</b></p>
      ${S.won ? `<p>+${goldFor(total(), sd.target)} ${t.gold} · ${t.gold}: ${S.gold}</p><p class="muted small">${t.goldRule}</p>
        <button class="big" data-a="shop">${S.stage >= STAGES.length - 1 ? t.runWon : t.toShop}</button>` :
        `<p>${t.missing(sd.target - total())}</p><button class="big" data-a="again">${t.again}</button><button data-a="menu">${t.menu}</button>`}</div>`;
  } else if (S.screen === 'shop') {
    h += `<div class="screen center"><h1>${t.shop}</h1><p>${t.gold}: <b>${S.gold}</b></p>
      <div class="offers">${S.offers.map((o, i) => `<div class="card offer t-${o}"><b>${P(o).name}</b><br>${P(o)[S.variant]}<br>
        <button data-a="buy" data-i="${i}" ${S.bought[i] || S.gold < PRICE_BUY ? 'disabled' : ''}>${t.buy(PRICE_BUY)}</button></div>`).join('')}</div>
      <div class="card"><b>${t.remove(PRICE_REMOVE)}</b><div class="rm">${PART_KEYS.filter(x => S.bag[x] > 0)
        .map(x => `<button class="chip t-${x}" data-a="remove" data-t="${x}" ${S.gold < PRICE_REMOVE ? 'disabled' : ''}>${P(x).name} ×${S.bag[x]}</button>`).join('')}</div></div>
      <button data-a="grow" ${S.gold < PRICE_GROW || !canGrow(S.variant, S.board) ? 'disabled' : ''}>${t.grow[S.variant](PRICE_GROW)} · ${S.board.w}×${S.board.h}</button>
      <button class="big" data-a="next">${t.next} →</button></div>`;
  } else {
    h += `<div class="screen center"><h1 class="green">${t.runWon}</h1><p>${t.record}: <b>${S.record}</b></p>
      <button class="big" data-a="again">${t.again}</button><button data-a="menu">${t.menu}</button></div>`;
  }
  app.innerHTML = h;
}

app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest('[data-a]') as HTMLElement | null;
  if (!el || (el as HTMLButtonElement).disabled) return;
  const a = el.dataset.a;
  if (a === 'lang') { lang = lang === 'de' ? 'en' : 'de'; render(); }
  if (a === 'variant') { S = newRun(el.dataset.v as Variant); render(); }
  if (a === 'start') { S.screen = 'play'; render(); }
  if (a === 'draw') draw();
  if (a === 'ignite') void ignite();
  if (a === 'cell') place(+el.dataset.i!);
  if (a === 'endStage') endStage();
  if (a === 'shop') openShop();
  if (a === 'next') nextStage();
  if (a === 'again') { S = newRun(S.variant); S.screen = 'play'; render(); }
  if (a === 'menu') { S = newRun(S.variant); render(); }
  if (a === 'buy') { const i = +el.dataset.i!; if (!S.bought[i] && S.gold >= PRICE_BUY) { S.gold -= PRICE_BUY; S.bag[S.offers[i]]++; S.bought[i] = true; render(); } }
  if (a === 'remove') { const tt = el.dataset.t as PartType; if (S.gold >= PRICE_REMOVE && S.bag[tt] > 0) { S.gold -= PRICE_REMOVE; S.bag[tt]--; render(); } }
  if (a === 'grow' && S.gold >= PRICE_GROW && canGrow(S.variant, S.board)) { S.gold -= PRICE_GROW; S.board = grow(S.variant, S.board); render(); }
});

render();
