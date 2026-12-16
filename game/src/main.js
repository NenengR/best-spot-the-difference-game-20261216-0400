// main.js: engine for The Twin Carriage.
// Two canvases paint the same carriage; the right one carries the level's
// mutations. Click either panel to mark a difference. Correct marks ring
// both panels, wrong clicks cost time, hints only name a quadrant, and the
// lens magnifies without ever revealing an answer.

import { LEVELS, W, H } from './carriages.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('panel-left');
const rightCanvas = $('panel-right');
const leftCtx = leftCanvas.getContext('2d');
const rightCtx = rightCanvas.getContext('2d');
const lensCanvas = $('lens');
const lensCtx = lensCanvas.getContext('2d');
const overlay = $('overlay');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem('twin-carriage-' + key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('twin-carriage-' + key, JSON.stringify(value)); } catch { /* private mode */ }
  },
};

const state = {
  mode: 'title', // title | playing | paused | cleared | failed | finished
  levelIndex: 0,
  found: new Set(),
  timeLeft: 0,
  score: 0,
  campaignScore: 0,
  combo: 0,
  lastFindAt: -99,
  hints: 3,
  hintUntil: 0,
  hintQuad: null,
  wrongs: [],
  particles: [],
  rings: [],
  reticle: { x: W / 2, y: H / 2, visible: false },
  lensOn: false,
  lensHold: false,
  mouse: null,
  elapsed: 0,
  lastTickSecond: -1,
  unlocked: store.get('unlocked', 0),
  cleared: store.get('cleared', []),
  best: store.get('best', 0),
};

const level = () => LEVELS[state.levelIndex];
const remain = () => level().diffs.length - state.found.size;

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function message(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
}

function updateHud() {
  $('remain-num').textContent = remain();
  $('found-label').textContent = `${state.found.size} of ${level().diffs.length} found`;
  $('timer-value').textContent = fmtTime(state.timeLeft);
  $('timer-value').className = 'value' + (state.timeLeft <= 20 && state.mode === 'playing' ? ' low' : '');
  const bar = $('timebar');
  bar.style.width = Math.max(0, Math.min(100, (state.timeLeft / level().time) * 100)) + '%';
  bar.className = state.timeLeft <= 20 ? 'low' : '';
  $('score-value').textContent = state.campaignScore + state.score;
  $('combo-value').textContent = 'x' + (1 + Math.min(state.combo, 7));
  $('hint-btn').textContent = `Hint (${state.hints})`;
  $('hint-btn').disabled = state.hints <= 0 || state.mode !== 'playing';
  $('level-name').textContent = level().name;
  $('level-sub').textContent = level().sub;
  const dots = $('dots');
  dots.innerHTML = '';
  for (const d of level().diffs) {
    const dot = document.createElement('div');
    dot.className = 'dot' + (state.found.has(d.id) ? ' found' : '');
    dots.appendChild(dot);
  }
}

function startLevel(index, keepCampaign = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.timeLeft = level().time;
  state.score = 0;
  if (!keepCampaign) state.campaignScore = 0;
  state.combo = 0;
  state.lastFindAt = -99;
  state.hints = 3;
  state.hintQuad = null;
  state.wrongs = [];
  state.particles = [];
  state.rings = [];
  state.mode = 'playing';
  overlay.className = '';
  overlay.innerHTML = '';
  message(`Find ${level().diffs.length} differences before the next station.`);
  updateHud();
}

function showTitle() {
  state.mode = 'title';
  const rows = LEVELS.map((lv, i) => {
    const locked = i > state.unlocked && !shot;
    const done = state.cleared.includes(lv.id);
    return `<button data-level="${i}" ${locked ? 'disabled' : ''}>
      ${lv.name}
      <span class="meta">${lv.diffs.length} differences, ${fmtTime(lv.time)}${locked ? ', locked: clear the carriage before' : ''}</span>
      ${done ? '<span class="done">cleared, conductor approved</span>' : ''}
    </button>`;
  }).join('');
  overlay.innerHTML = `<div class="card">
    <h2>All aboard the twin train</h2>
    <p>Every carriage on this night train exists twice, side by side, and the
    copy is quietly wrong. A teapot changed colour, a cat lost its collar,
    a clock jumped half an hour. Mark each lie before the train reaches the
    next station.</p>
    <p class="small">Click either carriage. Quick chained finds build your combo,
    wrong clicks cost 5 seconds, hints only name a quadrant.
    ${state.best ? `Best campaign score so far: <b>${state.best}</b>.` : ''}</p>
    <div class="carriage-list">${rows}</div>
    <div class="row"><button class="btn big" id="start-btn">Start at Carriage I</button></div>
  </div>`;
  overlay.className = 'show';
  overlay.querySelector('#start-btn').addEventListener('click', () => {
    sfx.whistle();
    startLevel(0, false);
  });
  overlay.querySelectorAll('[data-level]').forEach((btn) => {
    btn.addEventListener('click', () => startLevel(Number(btn.dataset.level), false));
  });
}

function showCleared() {
  const bonus = Math.ceil(state.timeLeft) * 10;
  state.score += bonus;
  state.campaignScore += state.score;
  state.score = 0;
  if (!state.cleared.includes(level().id)) state.cleared.push(level().id);
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  store.set('cleared', state.cleared);
  store.set('unlocked', state.unlocked);
  const last = state.levelIndex === LEVELS.length - 1;
  if (last) {
    state.mode = 'finished';
    if (state.campaignScore > state.best) {
      state.best = state.campaignScore;
      store.set('best', state.best);
    }
  } else {
    state.mode = 'cleared';
  }
  sfx.fanfare();
  overlay.innerHTML = `<div class="card">
    <h2>${last ? 'Dawn, and every lie found' : 'Carriage cleared'}</h2>
    <p>${level().name} agrees with itself again. Time bonus banked: <b>${bonus}</b> points.</p>
    <p class="small">Campaign score: <b>${state.campaignScore}</b>${last ? `. Best: <b>${state.best}</b>. The conductor stamps your ticket twice, once for each carriage.` : ''}</p>
    <div class="row">
      ${last ? '' : `<button class="btn big" id="next-btn">Next carriage</button>`}
      <button class="btn" id="replay-btn">Replay this carriage</button>
      <button class="btn" id="title-btn">All carriages</button>
    </div>
  </div>`;
  overlay.className = 'show';
  const next = overlay.querySelector('#next-btn');
  if (next) next.addEventListener('click', () => startLevel(state.levelIndex + 1, true));
  overlay.querySelector('#replay-btn').addEventListener('click', () => startLevel(state.levelIndex, false));
  overlay.querySelector('#title-btn').addEventListener('click', showTitle);
  updateHud();
}

function showFailed() {
  state.mode = 'failed';
  sfx.fail();
  overlay.innerHTML = `<div class="card">
    <h2>The station lights slide past</h2>
    <p>${remain()} difference${remain() === 1 ? '' : 's'} still hide${remain() === 1 ? 's' : ''} in ${level().name}.
    The copy keeps its secrets, for now.</p>
    <div class="row">
      <button class="btn big" id="retry-btn">Ride this carriage again</button>
      <button class="btn" id="title-btn">All carriages</button>
    </div>
  </div>`;
  overlay.className = 'show';
  overlay.querySelector('#retry-btn').addEventListener('click', () => startLevel(state.levelIndex, false));
  overlay.querySelector('#title-btn').addEventListener('click', showTitle);
}

function burst(x, y) {
  const cols = ['#2ee6a8', '#e8c15a', '#f4ead2', '#7ae8c8'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 46 + Math.random() * 90;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 34,
      life: 0.75, age: 0, color: cols[i % cols.length], r: 2 + Math.random() * 2.6,
    });
  }
}

function mark(x, y, wrapEl) {
  if (state.mode !== 'playing') return;
  let best = null;
  let bestDist = Infinity;
  for (const d of level().diffs) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < d.r + 14 && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  if (best && !state.found.has(best.id)) {
    state.found.add(best.id);
    const chained = state.elapsed - state.lastFindAt < 9;
    state.combo = chained ? state.combo + 1 : 0;
    state.lastFindAt = state.elapsed;
    const gained = 100 + Math.min(state.combo, 7) * 40;
    state.score += gained;
    state.rings.push({ x: best.x, y: best.y, r: best.r, age: 0 });
    burst(best.x, best.y);
    sfx.chime(state.combo);
    message(`Found: ${best.label}. +${gained}${state.combo ? `, combo x${1 + Math.min(state.combo, 7)}` : ''}. ${remain()} remain.`, 'good');
    updateHud();
    if (remain() === 0) showCleared();
    return;
  }
  if (best && state.found.has(best.id)) {
    message('That one is already ringed. The twins agree there now.');
    return;
  }
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.score = Math.max(0, state.score - 50);
  state.wrongs.push({ x, y, age: 0 });
  sfx.thud();
  if (wrapEl) {
    wrapEl.classList.remove('shake');
    void wrapEl.offsetWidth;
    wrapEl.classList.add('shake');
  }
  message('No difference there. Minus 5 seconds, the conductor tuts.', 'bad');
  updateHud();
  if (state.timeLeft <= 0) showFailed();
}

function useHint() {
  if (state.mode !== 'playing' || state.hints <= 0) return;
  const left = level().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hints--;
  state.score = Math.max(0, state.score - 100);
  state.hintQuad = { x: pick.x < W / 2 ? 0 : W / 2, y: pick.y < H / 2 ? 0 : H / 2 };
  state.hintUntil = state.elapsed + 2.6;
  sfx.hintPing();
  const where = `${pick.y < H / 2 ? 'upper' : 'lower'} ${pick.x < W / 2 ? 'left' : 'right'}`;
  message(`Hint: something is wrong in the ${where} quarter. Minus 100 points.`);
  updateHud();
}

function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    overlay.innerHTML = `<div class="card">
      <h2>Held at a signal</h2>
      <p>The train waits, the clock waits, the lies wait.</p>
      <div class="row">
        <button class="btn big" id="resume-btn">Resume</button>
        <button class="btn" id="restart-btn">Restart carriage</button>
        <button class="btn" id="title-btn">All carriages</button>
      </div>
    </div>`;
    overlay.className = 'show';
    overlay.querySelector('#resume-btn').addEventListener('click', togglePause);
    overlay.querySelector('#restart-btn').addEventListener('click', () => startLevel(state.levelIndex, false));
    overlay.querySelector('#title-btn').addEventListener('click', showTitle);
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
    overlay.className = '';
    overlay.innerHTML = '';
  }
  $('pause-btn').textContent = state.mode === 'paused' ? 'Resume' : 'Pause';
}

// ------------------------------------------------------------- drawing
function drawPanel(ctx, mutated, t) {
  const mut = mutated ? new Set(level().diffs.map((d) => d.id)) : new Set();
  level().paint(ctx, mut, t);
  // hint quadrant pulse
  if (state.hintQuad && state.elapsed < state.hintUntil) {
    const pulse = 0.16 + 0.13 * Math.sin(state.elapsed * 9);
    ctx.fillStyle = `rgba(232,193,90,${pulse})`;
    ctx.fillRect(state.hintQuad.x, state.hintQuad.y, W / 2, H / 2);
    ctx.strokeStyle = 'rgba(232,193,90,0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(state.hintQuad.x + 4, state.hintQuad.y + 4, W / 2 - 8, H / 2 - 8);
    ctx.setLineDash([]);
  }
  // found markers: bright ring, soft halo, tick
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    ctx.fillStyle = 'rgba(46,230,168,0.14)';
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2ee6a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 4, 0, Math.PI * 2);
    ctx.stroke();
    const tx = d.x + d.r * 0.72;
    const ty = d.y - d.r * 0.72;
    ctx.fillStyle = '#2ee6a8';
    ctx.beginPath();
    ctx.arc(tx, ty, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0c2a1e';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx - 5, ty);
    ctx.lineTo(tx - 1.5, ty + 4);
    ctx.lineTo(tx + 6, ty - 4.5);
    ctx.stroke();
  }
  // expanding rings on fresh finds
  for (const r of state.rings) {
    const u = r.age / 0.6;
    if (u > 1) continue;
    ctx.strokeStyle = `rgba(46,230,168,${0.85 * (1 - u)})`;
    ctx.lineWidth = 5 - 3 * u;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r + u * 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  // wrong-click crosses
  for (const w of state.wrongs) {
    const alpha = Math.max(0, 1 - w.age / 0.9);
    ctx.strokeStyle = `rgba(255,106,94,${alpha})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w.x - 11, w.y - 11);
    ctx.lineTo(w.x + 11, w.y + 11);
    ctx.moveTo(w.x + 11, w.y - 11);
    ctx.lineTo(w.x - 11, w.y + 11);
    ctx.stroke();
  }
  // particles live on both panels at the same spot
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // twin keyboard reticle
  if (state.reticle.visible && state.mode === 'playing') {
    const { x, y } = state.reticle;
    ctx.strokeStyle = '#e8c15a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
    ctx.stroke();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLens() {
  const active = (state.lensOn || state.lensHold) && state.mouse && state.mode === 'playing';
  lensCanvas.style.display = active ? 'block' : 'none';
  if (!active) return;
  const { clientX, clientY, canvas, x, y } = state.mouse;
  lensCanvas.style.left = (clientX - 95) + 'px';
  lensCanvas.style.top = (clientY - 95) + 'px';
  const zoom = 2.3;
  const src = 190 / zoom;
  lensCtx.clearRect(0, 0, 190, 190);
  lensCtx.drawImage(canvas, x - src / 2, y - src / 2, src, src, 0, 0, 190, 190);
  lensCtx.strokeStyle = 'rgba(232,193,90,0.9)';
  lensCtx.lineWidth = 2;
  lensCtx.beginPath();
  lensCtx.moveTo(95 - 12, 95); lensCtx.lineTo(95 + 12, 95);
  lensCtx.moveTo(95, 95 - 12); lensCtx.lineTo(95, 95 + 12);
  lensCtx.stroke();
}

let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!shot) {
    state.elapsed += dt;
    if (state.mode === 'playing') {
      state.timeLeft -= dt;
      const sec = Math.ceil(state.timeLeft);
      if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
        state.lastTickSecond = sec;
        sfx.tick();
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        updateHud();
        showFailed();
      } else if (Math.floor(ts / 200) !== Math.floor((ts - dt * 1000) / 200)) {
        updateHud();
      }
    }
    for (const p of state.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
    }
    state.particles = state.particles.filter((p) => p.age < p.life);
    for (const r of state.rings) r.age += dt;
    state.rings = state.rings.filter((r) => r.age < 0.7);
    for (const w of state.wrongs) w.age += dt;
    state.wrongs = state.wrongs.filter((w) => w.age < 1);
  }
  const t = shot ? 6.4 : state.elapsed;
  drawPanel(leftCtx, false, t);
  drawPanel(rightCtx, true, t);
  drawLens();
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- input
function panelPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

for (const [canvas, wrapId] of [[leftCanvas, 'wrap-left'], [rightCanvas, 'wrap-right']]) {
  canvas.addEventListener('click', (event) => {
    const pos = panelPos(canvas, event);
    state.reticle = { x: pos.x, y: pos.y, visible: state.reticle.visible };
    mark(pos.x, pos.y, $(wrapId));
  });
  canvas.addEventListener('mousemove', (event) => {
    const pos = panelPos(canvas, event);
    state.mouse = { clientX: event.clientX, clientY: event.clientY, canvas, x: pos.x, y: pos.y };
  });
  canvas.addEventListener('mouseleave', () => { state.mouse = null; });
}

$('hint-btn').addEventListener('click', useHint);
$('lens-btn').addEventListener('click', () => {
  state.lensOn = !state.lensOn;
  $('lens-btn').className = 'btn' + (state.lensOn ? ' on' : '');
});
$('pause-btn').addEventListener('click', togglePause);
$('sound-btn').addEventListener('click', () => {
  sfx.setMuted(!sfx.isMuted());
  $('sound-btn').textContent = sfx.isMuted() ? 'Sound off' : 'Sound on';
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'shift') state.lensHold = true;
  if (state.mode !== 'playing') {
    if ((key === 'p' || key === 'escape') && state.mode === 'paused') togglePause();
    return;
  }
  const step = event.shiftKey ? 26 : 13;
  const move = (dx, dy) => {
    state.reticle.visible = true;
    state.reticle.x = Math.max(8, Math.min(W - 8, state.reticle.x + dx));
    state.reticle.y = Math.max(8, Math.min(H - 8, state.reticle.y + dy));
    event.preventDefault();
  };
  if (key === 'arrowleft' || key === 'a') move(-step, 0);
  else if (key === 'arrowright' || key === 'd') move(step, 0);
  else if (key === 'arrowup' || key === 'w') move(0, -step);
  else if (key === 'arrowdown' || key === 's') move(0, step);
  else if (key === 'enter' || key === ' ') {
    state.reticle.visible = true;
    mark(state.reticle.x, state.reticle.y, $('wrap-left'));
    event.preventDefault();
  } else if (key === 'h') useHint();
  else if (key === 'l') $('lens-btn').click();
  else if (key === 'p' || key === 'escape') togglePause();
});
window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'shift') state.lensHold = false;
});

// ------------------------------------------------- screenshot staging
// ?shot=<name> freezes a mid-hunt moment: real gameplay state, timer held,
// some differences ringed, several still hiding, counter showing the rest.
const SHOTS = {
  cover: { level: 0, found: ['menu', 'teapot', 'cake'], time: 107, score: 1240, combo: 2, hints: 2 },
  sleeper: { level: 1, found: ['blanket', 'hat', 'book', 'towel'], time: 98, score: 1680, combo: 3, hints: 2 },
  observation: { level: 2, found: ['moon', 'scope', 'chess', 'scarf', 'cat'], time: 121, score: 2140, combo: 4, hints: 1 },
  mail: { level: 3, found: ['sign', 'shelf-0-2', 'lamp', 'scale', 'letters', 'sack', 'cat'], time: 84, score: 2680, combo: 5, hints: 1 },
};

if (shot && SHOTS[shot]) {
  const cfg = SHOTS[shot];
  startLevel(cfg.level, false);
  state.found = new Set(cfg.found);
  state.timeLeft = cfg.time;
  state.score = cfg.score;
  state.combo = cfg.combo;
  state.hints = cfg.hints;
  state.elapsed = 42;
  message(`Found: ${level().diffs.find((d) => d.id === cfg.found[cfg.found.length - 1]).label}. ${remain()} remain.`, 'good');
  updateHud();
} else {
  state.levelIndex = 0;
  state.timeLeft = level().time;
  updateHud();
  showTitle();
}

window.__twin = { state, LEVELS, startLevel, mark };
requestAnimationFrame(frame);
