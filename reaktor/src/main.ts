import './style.css';
import {
  PartType, Part, Grid, emptyGrid, fire, totalHeat, rng, START_BAG, STAGES, IGNITIONS,
  PRICE_BUY, PRICE_REMOVE, PRICE_ROW, SHOP_TYPES, goldFor, bagList, SOURCE_ROW, PARTS, Fire, updateRecord,
} from './core';
import { TEXT, PART_TEXT, Lang } from './texts';

const params = new URLSearchParams(location.search);
const fixedSeed = Number(params.get('seed')) || 0;
let seed = fixedSeed || Math.floor(Math.random() * 1e6) + 1;
const rich = params.get('rich') === '1';
const variant = params.get('variant') === 'b' ? 'b' : 'a';
let lang: Lang = params.get('lang') === 'en' ? 'en' : 'de';
const T = () => TEXT[lang];
const P = (t: PartType) => PART_TEXT[lang][t];

type Screen = 'start' | 'play' | 'stageEnd' | 'shop' | 'runEnd';

interface State {
  screen: Screen;
  rand: () => number;
  bag: Record<PartType, number>;
  grid: Grid;
  rows: number;
  stage: number;
  ignition: number; // 0..3 erledigte Zündungen
  scores: number[];
  drawnThisIgnition: number;
  pending: Part | null;
  gold: number;
  heatOffset: number;
  lastFire: Fire | null;
  animating: boolean;
  log: string[];
  highlight: Set<string>;
  offers: PartType[];
  bought: boolean[];
  won: boolean;
  record: number;
  newRecord: boolean;
}

let S: State = undefined as unknown as State;
S = newRun();

function newRun(): State {
  if (!fixedSeed && S) seed = Math.floor(Math.random() * 1e6) + 1;
  return {
    screen: 'start', rand: rng(seed), bag: { ...START_BAG }, grid: emptyGrid(5), rows: 5,
    stage: 0, ignition: 0, scores: [], drawnThisIgnition: 0, pending: null,
    gold: rich ? 99 : 0, heatOffset: 0, lastFire: null, animating: false, log: [],
    highlight: new Set(), offers: [], bought: [], won: false, record: 0, newRecord: false,
  };
}

const stageDef = () => STAGES[S.stage];
const total = () => S.scores.reduce((a, c) => a + c, 0);
const bagCount = () => bagList(S.bag).length;
const freeCells = () => S.grid.flat().filter(c => !c).length;

function draw() {
  if (S.pending || S.animating) return;
  const list = bagList(S.bag);
  if (!list.length || !freeCells()) return;
  const t = list[Math.floor(S.rand() * list.length)];
  S.bag[t]--;
  S.pending = { type: t, rot: 0 };
  S.drawnThisIgnition++;
  render();
}

function place(x: number, y: number) {
  if (!S.pending || S.grid[y][x] || S.animating) return;
  S.grid[y][x] = S.pending;
  S.pending = null;
  render();
}

function rotate() {
  if (S.pending && PARTS[S.pending.type].rotatable) { S.pending.rot = S.pending.rot === 0 ? 1 : 0; render(); }
}

const canIgnite = () => !S.pending && !S.animating && S.ignition < IGNITIONS &&
  (S.drawnThisIgnition >= 1 || bagCount() === 0 || freeCells() === 0);

async function ignite() {
  if (!canIgnite()) return;
  const f = fire(S.grid, stageDef().heatLimit, S.heatOffset);
  S.animating = true; S.log = []; S.highlight = new Set(); S.lastFire = null;
  render();
  for (const st of f.steps) {
    S.highlight.add(`${st.x},${st.y}`);
    const sym = P(st.type).short || '↪';
    S.log.push(st.before === st.after ? `${P(st.type).name}: ${st.after}` : `${P(st.type).name} ${sym}: ${st.before} → ${st.after}`);
    render();
    await wait(260);
  }
  S.lastFire = f;
  const rec = updateRecord(S.record, f.score);
  S.newRecord = rec > S.record;
  S.record = rec;
  S.scores.push(f.score);
  S.ignition++;
  S.drawnThisIgnition = 0;
  S.animating = false;
  render();
}

function wait(ms: number) { return new Promise(r => setTimeout(r, ms)); }

function endStage() {
  const won = total() >= stageDef().target;
  if (won) S.gold += goldFor(total(), stageDef().target);
  S.won = won;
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
  if (variant === 'a') {
    S.grid.flat().forEach(p => { if (p) S.bag[p.type]++; });
    S.grid = emptyGrid(S.rows);
  } else {
    S.heatOffset -= 50;
    while (S.grid.length < S.rows) S.grid.push(Array.from({ length: 5 }, () => null));
  }
  S.stage++; S.ignition = 0; S.scores = []; S.drawnThisIgnition = 0; S.lastFire = null; S.log = []; S.highlight = new Set();
  S.screen = 'play';
  render();
}

function addRow() {
  if (S.gold < PRICE_ROW || S.rows >= 8) return;
  S.gold -= PRICE_ROW; S.rows++;
  if (variant === 'b') S.grid.push(Array.from({ length: 5 }, () => null));
  render();
}

// ---------- Darstellung ----------
const app = document.getElementById('app')!;

function cell(p: Part | null) {
  if (!p) return '';
  const t = p.type;
  if (t === 'spiegel') return `<span class="sym">${p.rot === 0 ? '╱' : '╲'}</span>`;
  if (t === 'splitter') return `<span class="sym">${p.rot === 0 ? '⑂↑' : '⑂↓'}</span>`;
  return `<span class="sym">${P(t).short}</span>`;
}

function pendingLabel(p: Part) {
  let extra = '';
  if (p.type === 'spiegel') extra = p.rot === 0 ? ' ╱' : ' ╲';
  if (p.type === 'splitter') extra = p.rot === 0 ? ' (↑)' : ' (↓)';
  return `${P(p.type).name}${extra}`;
}

function bagHtml() {
  const items = (Object.keys(S.bag) as PartType[]).filter(t => S.bag[t] > 0)
    .map(t => `<span class="chip t-${t}">${P(t).name} ×${S.bag[t]}</span>`).join('');
  return `<div class="bag"><b>${T().bag} (${bagCount()}):</b> ${items || '–'}</div>`;
}

function render() {
  const t = T();
  let h = `<div class="top"><button class="lang" data-a="lang">${t.lang}</button></div>`;
  if (S.screen === 'start') {
    h += `<div class="screen center">
      <h1>${t.title}</h1><p class="muted">${t.subtitle}</p>
      <div class="card goal"><h2>${t.goalTitle}</h2>${t.goal}</div>
      <div class="card"><h2>${t.rulesTitle}</h2><ol>${t.rules.map(r => `<li>${r}</li>`).join('')}</ol>
      <table class="parts">${(Object.keys(PARTS) as PartType[]).map(pt => `<tr><td class="t-${pt}">${P(pt).name}</td><td>${P(pt).effect}</td></tr>`).join('')}</table></div>
      ${variant === 'b' ? `<p class="muted">${t.variantB}</p>` : ''}
      <button class="big" data-a="start">${t.start}</button>
      <p class="muted small">seed=${seed} · variant=${variant}${rich ? ' · rich' : ''}</p></div>`;
  } else if (S.screen === 'play') {
    const sd = stageDef();
    const heatNow = totalHeat(S.grid, S.heatOffset);
    const pv = fire(S.grid, sd.heatLimit, S.heatOffset);
    const pct = Math.min(100, (heatNow / sd.heatLimit) * 100);
    h += `<div class="screen">
      <div class="hud"><div><b>${sd.boss ? t.bossTitle : t.stage(S.stage + 1, STAGES.filter(x => !x.boss).length)}</b>${sd.boss ? `<div class="boss">${t.boss}</div>` : ''}</div>
      <div>${t.target} <b>${sd.target}</b> · ${t.points} <b>${total()}</b></div>
      <div>${t.ignition(Math.min(S.ignition + 1, 3))} · ${t.gold} ${S.gold}</div><div>${t.record}: <b>${S.record}</b></div></div>
      <div class="heat"><div class="bar ${heatNow > sd.heatLimit ? 'over' : ''}" style="width:${pct}%"></div><span>${t.heat} ${heatNow} / ${sd.heatLimit}</span></div>
      <div class="preview">${t.preview}: ${t.energy} ${pv.energy}${pv.meltdown ? ` → <b class="red">0</b>` : ''} · ${t.sofar}: ${S.scores.join(' + ') || '–'}</div>
      <div class="grid" style="grid-template-rows:repeat(${S.grid.length},1fr)">
        ${S.grid.map((row, y) => row.map((p, x) => `<div class="c ${p ? 't-' + p.type : ''} ${y === SOURCE_ROW && x === 0 ? 'src' : ''} ${S.highlight.has(`${x},${y}`) ? 'hl' : ''} ${!p && S.pending ? 'free' : ''}" data-a="cell" data-x="${x}" data-y="${y}">${cell(p)}</div>`).join('')).join('')}
      </div>
      <div class="srcrow">▶ 5</div>
      <div class="panel">
        ${S.pending ? `<div class="pending t-${S.pending.type}"><b>${pendingLabel(S.pending)}</b> – ${P(S.pending.type).effect}<br><span class="muted">${t.placeHint}</span></div>` :
          S.drawnThisIgnition === 0 && bagCount() > 0 && S.ignition < 3 ? `<div class="muted">${t.mustDraw}</div>` : ''}
        ${bagCount() === 0 ? `<div class="muted">${t.bagEmpty}</div>` : ''}
        <div class="btns">
          <button data-a="draw" ${S.pending || S.animating || !bagCount() || !freeCells() || S.ignition >= 3 ? 'disabled' : ''}>${t.draw}</button>
          ${S.pending && PARTS[S.pending.type].rotatable ? `<button data-a="rotate">${t.rotate}</button>` : ''}
          <button class="fire" data-a="ignite" ${canIgnite() ? '' : 'disabled'}>${t.ignite}</button>
        </div>
        ${bagHtml()}
      </div>
      ${S.log.length || S.lastFire ? `<div class="log"><b>${t.log}:</b> ▶ 5<br>${S.log.join('<br>')}
        ${S.lastFire ? `<div class="result ${S.lastFire.meltdown ? 'red' : ''}">${S.lastFire.meltdown ? t.meltdown : `${t.energy}: ${S.lastFire.outputs.join(' + ')} = <b>${S.lastFire.energy}</b>`}${S.newRecord ? `<div class="green">${t.newRecord}</div>` : ''}</div>` : ''}</div>` : ''}
      ${S.ignition >= 3 && !S.animating ? `<button class="big" data-a="endStage">${total() >= sd.target ? t.stageWon : t.stageLost} →</button>` : ''}
    </div>`;
  } else if (S.screen === 'stageEnd') {
    const sd = stageDef();
    h += `<div class="screen center"><h1 class="${S.won ? 'green' : 'red'}">${S.won ? t.stageWon : t.stageLost}</h1>
      <p class="score">${S.scores.join(' + ')} = <b>${total()}</b> / ${sd.target}</p><p>${t.record}: <b>${S.record}</b></p>
      ${S.won ? `<p>+${goldFor(total(), sd.target)} ${t.gold} · ${t.gold}: ${S.gold}</p><p class="muted small">${t.goldRule}</p>
        <button class="big" data-a="shop">${S.stage >= STAGES.length - 1 ? t.runWon : t.toShop}</button>` :
        `<p>${t.missing(sd.target - total())}</p><button class="big" data-a="again">${t.again}</button>`}</div>`;
  } else if (S.screen === 'shop') {
    h += `<div class="screen center"><h1>${t.shop}</h1><p>${t.gold}: <b>${S.gold}</b></p>
      <div class="offers">${S.offers.map((o, i) => `<div class="card offer t-${o}"><b>${P(o).name}</b><br>${P(o).effect}<br>
        <button data-a="buy" data-i="${i}" ${S.bought[i] || S.gold < PRICE_BUY ? 'disabled' : ''}>${t.buy(PRICE_BUY)}</button></div>`).join('')}</div>
      <div class="card"><b>${t.remove(PRICE_REMOVE)}</b><div class="rm">${(Object.keys(S.bag) as PartType[]).filter(x => S.bag[x] > 0)
        .map(x => `<button class="chip t-${x}" data-a="remove" data-t="${x}" ${S.gold < PRICE_REMOVE ? 'disabled' : ''}>${P(x).name} ×${S.bag[x]}</button>`).join('')}</div></div>
      <button data-a="row" ${S.gold < PRICE_ROW || S.rows >= 8 ? 'disabled' : ''}>${t.addRow(PRICE_ROW)} · ${S.rows}×5</button>
      <button class="big" data-a="next">${t.next} →</button></div>`;
  } else {
    h += `<div class="screen center"><h1 class="green">${t.runWon}</h1><p>${t.record}: <b>${S.record}</b></p><button class="big" data-a="again">${t.again}</button></div>`;
  }
  app.innerHTML = h;
}

app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest('[data-a]') as HTMLElement | null;
  if (!el || (el as HTMLButtonElement).disabled) return;
  const a = el.dataset.a;
  if (a === 'lang') { lang = lang === 'de' ? 'en' : 'de'; render(); }
  if (a === 'start') { S.screen = 'play'; render(); }
  if (a === 'draw') draw();
  if (a === 'rotate') rotate();
  if (a === 'ignite') void ignite();
  if (a === 'cell') { const x = +el.dataset.x!, y = +el.dataset.y!; place(x, y); }
  if (a === 'endStage') endStage();
  if (a === 'shop') openShop();
  if (a === 'next') nextStage();
  if (a === 'again') { S = newRun(); S.screen = 'play'; render(); }
  if (a === 'buy') { const i = +el.dataset.i!; if (!S.bought[i] && S.gold >= PRICE_BUY) { S.gold -= PRICE_BUY; S.bag[S.offers[i]]++; S.bought[i] = true; render(); } }
  if (a === 'remove') { const tt = el.dataset.t as PartType; if (S.gold >= PRICE_REMOVE && S.bag[tt] > 0) { S.gold -= PRICE_REMOVE; S.bag[tt]--; render(); } }
  if (a === 'row') addRow();
});

render();
