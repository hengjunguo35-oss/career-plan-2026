import { SLIDES } from './slides.js';
import {
  mountChart,
  activateChart,
  deactivateChart,
  startChartLoop,
} from './charts.js';

const N = SLIDES.length;
const pad = (n) => String(n).padStart(2, '0');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const app = $('#app');
const deck = $('#deck');
const stageWrap = $('#stageWrap');
const stage = $('#stage');
const transitionGlow = $('#transitionGlow');
const chromeChapter = $('#chromeChapter');
const curNum = $('#curNum');
const barFill = $('#barProgressFill');
const btnPrev = $('#btnPrev');
const btnNext = $('#btnNext');
const btnOverview = $('#btnOverview');
const btnFull = $('#btnFull');
const btnHelp = $('#btnHelp');
const chromeTip = $('#chromeTip');
const overview = $('#overview');
const overviewGrid = $('#overviewGrid');
const overviewFilters = $('#overviewFilters');
const help = $('#help');
const boot = $('#boot');
const bootBar = $('#bootBar');
const screenNote = $('#screenNote');

const slides = [];
const charts = new Map();

const state = {
  current: -1,
  transition: null,
  transitionToken: 0,
  overviewOpen: false,
  helpOpen: false,
  overviewFilter: 'all',
  lastFocus: null,
  ready: false,
  wheelLock: false,
  wheelAccum: 0,
};

const chapterLabels = ['序章', '01 自我分析', '02 职业环境分析', '03 职业目标', '04 计划实施', '05 调整评估与备选方案', '尾声'];
const chapterColors = ['#e5ad49', '#30c5a9', '#52b9c4', '#dca744', '#53cfad', '#d6a255', '#e5ad49'];
const kindLabels = { cover: '封面', toc: '目录', section: '章节', light: '内容', ending: '尾声' };

// Composition for the full-bleed 3D pages. Positive shiftX moves the scene right;
// positive shiftY moves it down; zoom shrinks / enlarges the projection.
const IMMERSIVE_FRAMES = {
  6: { shiftX: -300, shiftY: 92, zoom: 0.88 },
  8: { shiftX: -330, shiftY: 105, zoom: 0.71 },
  10: { shiftX: -300, shiftY: 88, zoom: 0.77 },
  15: { shiftX: 250, shiftY: -22, zoom: 0.88 },
  16: { shiftX: -365, shiftY: 98, zoom: 0.78 },
  21: { shiftX: -338, shiftY: 90, zoom: 0.84 },
  22: { shiftX: -340, shiftY: 58, zoom: 0.82 },
  24: { shiftX: -336, shiftY: 48, zoom: 0.85 },
  25: { shiftX: -350, shiftY: 64, zoom: 0.86 },
  33: { shiftX: -366, shiftY: 58, zoom: 0.80 },
};

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */
function buildDeck() {
  deck.innerHTML = SLIDES.map((def) => def.html()).join('');
  slides.push(...$$('.slide', deck));
  if (slides.length !== N) console.warn(`[deck] expected ${N} slides, got ${slides.length}`);

  SLIDES.forEach((def, idx) => {
    const root = slides[idx];
    // Every content slide that owns a 3D scene becomes an immersive
    // full-page canvas: the scene is lifted out of its former window and
    // laid over the whole 1600×900 page, with the reading panels floating on top.
    if (def.chart && def.kind === 'light') {
      const viz = $('.vizz', root);
      if (viz) {
        root.classList.remove('slide-light');
        root.classList.add('slide-immersive');
        root.dataset.immersive = '1';
        viz.classList.add('vizz--bleed');
        root.insertBefore(viz, root.firstElementChild);
        const panel = $('.skill-panel, .rainbow-panel, .holland-panel, .tree-panel, .swot-panel, .decision-panel, .roadmap-panel, .study-grid, .cadence-panel', root);
        if (panel) panel.classList.add('bleed-panel');
        const hint = $('.vizz-hint', viz);
        if (hint) root.insertBefore(hint, viz.nextSibling);
        const modeSwitch = $('.study-switch', viz);
        if (modeSwitch) root.insertBefore(modeSwitch, viz.nextSibling);
      }
    }
    let chart = null;
    const canvas = $('canvas[data-chart]', root);
    if (canvas && def.chart) {
      chart = mountChart(canvas, def.chart, { initial: def.initial ?? 0 });
      if (chart) charts.set(def.id, chart);
    }
    try {
      def.init?.(root, { chart, go: (n) => goTo(n - 1), slide: root });
    } catch (err) {
      console.warn('[deck] slide init failed:', def.id, err);
    }
  });
}

function activateSlideChart(index) {
  const chart = charts.get(SLIDES[index].id);
  if (!chart) return;
  activateChart(chart);
  const frame = IMMERSIVE_FRAMES[SLIDES[index].id];
  if (frame && chart.setBleedFrame) chart.setBleedFrame(frame);
}

function chapterOf(def) {
  return def.chapter;
}

function buildOverview() {
  const filters = [
    ['all', '全部'],
    ['0', '序章'],
    ['1', '01'],
    ['2', '02'],
    ['3', '03'],
    ['4', '04'],
    ['5', '05'],
    ['6', '尾声'],
  ];
  overviewFilters.innerHTML = filters.map(([key, label]) => `
    <button class="ov-filter ${key === 'all' ? 'is-active' : ''}" type="button" role="tab" aria-selected="${key === 'all'}" data-filter="${key}">${label}</button>
  `).join('');
  overviewFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.ov-filter');
    if (!btn) return;
    setOverviewFilter(btn.dataset.filter);
  });

  overviewGrid.innerHTML = SLIDES.map((def) => {
    const ch = chapterOf(def);
    const chapterText = ch === 0 ? '序章' : ch === 6 ? '尾声' : `CH.${pad(ch)}`;
    return `
      <button class="ov-card ov-kind-${def.kind}" type="button" data-go="${def.id}" data-chapter="${ch}" style="--c:${chapterColors[ch] || chapterColors[0]}" title="${def.nav}">
        <span class="ov-card-top">
          <span class="ov-card-no">${pad(def.id)}</span>
          <span class="ov-card-ch">${chapterText}</span>
          <span class="ov-card-type">${kindLabels[def.kind] || '内容'}</span>
        </span>
        <span class="ov-card-title">${def.nav}</span>
        <span class="ov-card-line" aria-hidden="true"></span>
      </button>`;
  }).join('');
}

function setOverviewFilter(key) {
  state.overviewFilter = key;
  $$('.ov-filter', overviewFilters).forEach((b) => {
    const active = b.dataset.filter === key;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
  $$('.ov-card', overviewGrid).forEach((card) => {
    card.hidden = key !== 'all' && card.dataset.chapter !== key;
  });
  overviewGrid.scrollTop = 0;
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */
function layoutStage() {
  const rect = stageWrap.getBoundingClientRect();
  const w = rect.width || window.innerWidth;
  const h = rect.height || window.innerHeight - 58;
  const scale = Math.min(w / 1600, h / 900);
  stage.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(5)})`;
}

/* ------------------------------------------------------------------ */
/* Chrome                                                              */
/* ------------------------------------------------------------------ */
function updateChrome() {
  const i = state.current;
  if (i < 0) return;
  const def = SLIDES[i];
  curNum.textContent = pad(def.id);
  chromeChapter.textContent = def.chapterName;
  barFill.style.width = `${(def.id / N) * 100}%`;
  btnPrev.disabled = i === 0;
  btnNext.disabled = i === N - 1;
  const hasChart = !!charts.get(def.id);
  chromeTip.textContent = hasChart ? '拖动 3D 图表 · 旋转视角' : '← → 翻页';
  document.title = `${pad(def.id)} · ${def.nav} — 职业生涯规划`;
  $$('.ov-card', overviewGrid).forEach((card) => {
    card.classList.toggle('is-current', Number(card.dataset.go) === def.id);
  });
}

function updateHash() {
  const id = state.current + 1;
  if (!id) return;
  try {
    history.replaceState(null, '', `#p=${id}`);
  } catch {
    /* file:// in some browsers can refuse history updates */
  }
}

function parseHash() {
  const m = location.hash.match(/(\d{1,2})/);
  if (!m) return -1;
  const n = Number(m[1]);
  return n >= 1 && n <= N ? n - 1 : -1;
}

/* ------------------------------------------------------------------ */
/* Animation helpers                                                   */
/* ------------------------------------------------------------------ */
function clearSlideMotion(el) {
  if (!el) return;
  el.style.transform = '';
  el.style.opacity = '';
  el.style.filter = '';
  el.style.clipPath = '';
  el.style.zIndex = '';
  el.style.pointerEvents = '';
  el.style.visibility = '';
}

const entranceFrames = {
  hero: [
    { opacity: 0, transform: 'translate3d(0, 40px, 0) scale(.975)', filter: 'blur(10px)' },
    { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', filter: 'blur(0px)' },
  ],
  up: [
    { opacity: 0, transform: 'translate3d(0, 24px, 0)' },
    { opacity: 1, transform: 'translate3d(0, 0, 0)' },
  ],
  fade: [{ opacity: 0 }, { opacity: 1 }],
  left: [
    { opacity: 0, transform: 'translate3d(-28px, 0, 0)' },
    { opacity: 1, transform: 'translate3d(0, 0, 0)' },
  ],
  right: [
    { opacity: 0, transform: 'translate3d(28px, 0, 0)' },
    { opacity: 1, transform: 'translate3d(0, 0, 0)' },
  ],
  zoom: [
    { opacity: 0, transform: 'scale(.94)' },
    { opacity: 1, transform: 'scale(1)' },
  ],
  wipe: [
    { opacity: 1, clipPath: 'inset(0 100% 0 0)' },
    { opacity: 1, clipPath: 'inset(0 0 0 0)' },
  ],
};
const entranceTimes = { hero: 900, up: 680, fade: 540, left: 720, right: 720, zoom: 760, wipe: 820 };

function clearEntrance(slide) {
  if (!slide) return;
  (slide.__entrance || []).forEach((a) => { try { a.cancel(); } catch { /* noop */ } });
  slide.__entrance = [];
}

function runEntrance(slide, base = 120) {
  clearEntrance(slide);
  if (!slide || reduceMotion()) return;
  const nodes = $$('[data-anim]', slide);
  const anims = [];
  nodes.forEach((el) => {
    const kind = el.dataset.anim || 'up';
    const frames = entranceFrames[kind] || entranceFrames.up;
    const delay = base + (Number(el.dataset.delay) || 0);
    try {
      const anim = el.animate(frames, {
        duration: entranceTimes[kind] || 680,
        delay,
        easing: kind === 'fade' ? 'ease-out' : 'cubic-bezier(.16,1,.3,1)',
        fill: 'both',
      });
      anim.onfinish = () => { try { anim.cancel(); } catch { /* noop */ } };
      anims.push(anim);
    } catch { /* WAAPI unavailable: leave the content visible */ }
  });
  slide.__entrance = anims;
}

function formatCount(value, decimals) {
  return Number(value).toFixed(decimals);
}

function finalizeCounts(slide) {
  if (!slide) return;
  $$('[data-count]', slide).forEach((el) => {
    const dec = Number(el.dataset.decimals) || 0;
    el.textContent = formatCount(Number(el.dataset.count), dec);
  });
}

function cancelCounters(slide) {
  if (!slide) return;
  slide._countToken = (slide._countToken || 0) + 1;
  (slide._countTimers || []).forEach(clearTimeout);
  slide._countTimers = [];
  finalizeCounts(slide);
}

function runCounters(slide, base = 320) {
  if (!slide) return;
  slide._countToken = (slide._countToken || 0) + 1;
  const token = slide._countToken;
  (slide._countTimers || []).forEach(clearTimeout);
  slide._countTimers = [];
  $$('[data-count]', slide).forEach((el) => {
    const final = Number(el.dataset.count);
    const dec = Number(el.dataset.decimals) || 0;
    if (el.dataset.counted === '1' || reduceMotion()) {
      el.textContent = formatCount(final, dec);
      return;
    }
    el.textContent = formatCount(0, dec);
    const timer = setTimeout(() => {
      if (slide._countToken !== token) return;
      const start = performance.now();
      const duration = 1180;
      const step = (now) => {
        if (slide._countToken !== token) return;
        const p = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = formatCount(final * eased, dec);
        if (p < 1) requestAnimationFrame(step);
        else {
          el.textContent = formatCount(final, dec);
          el.dataset.counted = '1';
        }
      };
      requestAnimationFrame(step);
    }, base);
    slide._countTimers.push(timer);
  });
}

function glowFlash(strength = 0.45) {
  if (!transitionGlow || reduceMotion()) return null;
  transitionGlow.getAnimations?.().forEach((a) => { try { a.cancel(); } catch { /* noop */ } });
  const a = transitionGlow.animate(
    [
      { opacity: 0 },
      { opacity: strength, offset: 0.38 },
      { opacity: 0 },
    ],
    { duration: 980, easing: 'ease-out' }
  );
  return a;
}

const transitionCache = {
  next: 1,
  prev: -1,
};

function createTransition(prevRoot, nextRoot, direction, kind) {
  const sign = transitionCache[direction] || 1;
  let outFrames;
  let inFrames;
  let outDur = 600;
  let inDur = 760;
  let ease = 'cubic-bezier(.16,1,.3,1)';

  if (kind === 'zoom') {
    outFrames = [
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' },
      { opacity: 0, transform: 'scale(1.07)', filter: 'blur(4px)' },
    ];
    inFrames = [
      { opacity: 0, transform: `scale(${sign > 0 ? 0.92 : 1.05})`, filter: 'blur(8px)' },
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' },
    ];
    outDur = 620;
    inDur = 880;
  } else if (kind === 'rise') {
    outFrames = [
      { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' },
      { opacity: 0, transform: 'translate3d(0,-2.4%,0) scale(.985)' },
    ];
    inFrames = [
      { opacity: 0, transform: 'translate3d(0,4%,0) scale(.98)' },
      { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' },
    ];
    outDur = 560;
    inDur = 760;
  } else if (kind === 'section') {
    outFrames = [
      { opacity: 1, transform: 'translate3d(0,0,0) rotateY(0deg) scale(1)', filter: 'blur(0px)' },
      { opacity: 0, transform: `translate3d(0,0,-260px) rotateY(${-sign * 7}deg) scale(.92)`, filter: 'blur(10px)' },
    ];
    inFrames = [
      { opacity: 0, transform: `translate3d(0,0,-280px) rotateY(${sign * 8}deg) scale(.92)`, filter: 'blur(14px)' },
      { opacity: 1, transform: 'translate3d(0,0,0) rotateY(0deg) scale(1)', filter: 'blur(0px)' },
    ];
    outDur = 640;
    inDur = 920;
    glowFlash(0.55);
  } else if (kind === 'iris') {
    outFrames = [
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' },
      { opacity: 0, transform: 'scale(1.05)', filter: 'blur(5px)' },
    ];
    inFrames = [
      { opacity: 0.25, transform: 'scale(1.06)', filter: 'blur(4px)', clipPath: 'circle(0% at 72% 38%)' },
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)', clipPath: 'circle(150% at 50% 50%)' },
    ];
    outDur = 560;
    inDur = 1020;
    ease = 'cubic-bezier(.22,1,.36,1)';
    glowFlash(0.45);
  } else {
    outFrames = [
      { opacity: 1, transform: 'translate3d(0,0,0) rotateY(0deg) scale(1)', filter: 'blur(0px)' },
      { opacity: 0, transform: `translate3d(${-sign * 6}%,0,-220px) rotateY(${-sign * 8}deg) scale(.93)`, filter: 'blur(9px)' },
    ];
    inFrames = [
      { opacity: 0, transform: `translate3d(${sign * 6}%,0,-220px) rotateY(${sign * 8}deg) scale(.93)`, filter: 'blur(10px)' },
      { opacity: 1, transform: 'translate3d(0,0,0) rotateY(0deg) scale(1)', filter: 'blur(0px)' },
    ];
    outDur = 620;
    inDur = 820;
  }

  const outAnim = prevRoot.animate(outFrames, { duration: outDur, easing: ease, fill: 'both' });
  const inAnim = nextRoot.animate(inFrames, { duration: inDur, easing: ease, fill: 'both' });
  return [outAnim, inAnim];
}

/* ------------------------------------------------------------------ */
/* Slide transitions                                                   */
/* ------------------------------------------------------------------ */
function finishTransition(t) {
  if (!t) return;
  if (state.transition !== t) return;
  state.transition = null;
  t.anims.forEach((a) => { try { a.cancel(); } catch { /* noop */ } });
  if (t.prevRoot) {
    t.prevRoot.classList.remove('is-active');
    clearSlideMotion(t.prevRoot);
    t.prevRoot.style.visibility = 'hidden';
  }
  if (t.nextRoot) {
    clearSlideMotion(t.nextRoot);
    t.nextRoot.classList.add('is-active');
  }
}

function settleTransition() {
  if (state.transition) finishTransition(state.transition);
}

function showInitial(index) {
  index = clamp(index, 0, N - 1);
  settleTransition();
  state.current = index;
  slides.forEach((slide, i) => {
    clearEntrance(slide);
    clearSlideMotion(slide);
    slide.classList.toggle('is-active', i === index);
  });
  updateChrome();
  updateHash();
  activateSlideChart(index);
  startChartLoop();
  runEntrance(slides[index], 260);
  runCounters(slides[index], 520);
}

function goTo(index, { dir = 'auto', instant = false } = {}) {
  index = clamp(index, 0, N - 1);
  if (index === state.current && !instant) return;
  closeOverlays();
  if (state.transition) settleTransition();

  const prevIndex = state.current;
  const prevRoot = prevIndex >= 0 ? slides[prevIndex] : null;
  const nextRoot = slides[index];
  const noAnim = instant || reduceMotion() || prevIndex < 0 || prevRoot === nextRoot;
  const direction = dir === 'auto' ? (index > prevIndex ? 'next' : 'prev') : dir;

  if (prevRoot && prevRoot !== nextRoot) {
    clearEntrance(prevRoot);
    cancelCounters(prevRoot);
    deactivateChart(charts.get(SLIDES[prevIndex].id));
  }
  clearEntrance(nextRoot);
  cancelCounters(nextRoot);
  clearSlideMotion(nextRoot);
  if (prevRoot && prevRoot !== nextRoot) {
    clearEntrance(prevRoot);
    clearSlideMotion(prevRoot);
    prevRoot.classList.remove('is-active');
  }
  nextRoot.classList.add('is-active');
  state.current = index;
  updateChrome();
  updateHash();

  activateSlideChart(index);

  if (noAnim) {
    slides.forEach((slide, i) => {
      clearSlideMotion(slide);
      slide.classList.toggle('is-active', i === index);
    });
    runEntrance(nextRoot, 80);
    runCounters(nextRoot, 320);
    return;
  }

  // old slide: no longer .is-active, but kept visible for the leave animation
  prevRoot.classList.remove('is-active');
  prevRoot.style.visibility = 'visible';
  prevRoot.style.opacity = '1';
  prevRoot.style.pointerEvents = 'none';
  prevRoot.style.zIndex = '2';
  nextRoot.style.visibility = 'visible';
  nextRoot.style.pointerEvents = 'auto';
  nextRoot.style.zIndex = '4';

  const kind = nextRoot.dataset.transition || 'depth';
  const anims = createTransition(prevRoot, nextRoot, direction, kind);
  const token = ++state.transitionToken;
  const t = { token, anims, prevRoot, nextRoot };
  state.transition = t;
  Promise.allSettled(anims.map((a) => a.finished)).then(() => {
    if (state.transition === t) finishTransition(t);
  });
  runEntrance(nextRoot, 180);
  runCounters(nextRoot, 400);
}

/* ------------------------------------------------------------------ */
/* Tilt                                                                */
/* ------------------------------------------------------------------ */
let tiltEl = null;
function clearTilt() {
  if (!tiltEl) return;
  tiltEl.style.setProperty('--tx', '0');
  tiltEl.style.setProperty('--ty', '0');
  tiltEl.classList.remove('is-tilting');
  tiltEl = null;
}

function bindTilt() {
  document.addEventListener('pointermove', (e) => {
    if (reduceMotion() || e.pointerType === 'touch') return;
    const el = e.target.closest?.('[data-tilt]');
    if (el !== tiltEl) {
      clearTilt();
      tiltEl = el;
      el?.classList.add('is-tilting');
    }
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 2 - 1;
    const py = ((e.clientY - r.top) / r.height) * 2 - 1;
    el.style.setProperty('--tx', clamp(px * 3.4, -3.4, 3.4).toFixed(2));
    el.style.setProperty('--ty', clamp(-py * 2.4, -2.4, 2.4).toFixed(2));
  });
  document.addEventListener('pointerleave', clearTilt);
  document.addEventListener('pointercancel', clearTilt);
  window.addEventListener('blur', clearTilt);
}

/* ------------------------------------------------------------------ */
/* Overlays                                                            */
/* ------------------------------------------------------------------ */
function syncOverlayAria() {
  overview.classList.toggle('is-open', state.overviewOpen);
  overview.setAttribute('aria-hidden', String(!state.overviewOpen));
  help.classList.toggle('is-open', state.helpOpen);
  help.setAttribute('aria-hidden', String(!state.helpOpen));
  app.classList.toggle('overlay-open', state.overviewOpen || state.helpOpen);
}

function closeOverlays(silent = false) {
  if (!state.overviewOpen && !state.helpOpen) return;
  state.overviewOpen = false;
  state.helpOpen = false;
  syncOverlayAria();
  if (!silent && state.lastFocus && document.contains(state.lastFocus)) {
    try { state.lastFocus.focus(); } catch { /* noop */ }
  }
  state.lastFocus = null;
}

function openOverview() {
  if (state.helpOpen) state.helpOpen = false;
  state.lastFocus = document.activeElement;
  state.overviewOpen = true;
  syncOverlayAria();
  setOverviewFilter('all');
  requestAnimationFrame(() => {
    const current = $('.ov-card.is-current', overviewGrid);
    current?.scrollIntoView({ block: 'nearest' });
    $('.overlay-close', overview)?.focus({ preventScroll: true });
  });
}

function openHelp() {
  if (state.overviewOpen) state.overviewOpen = false;
  state.lastFocus = document.activeElement;
  state.helpOpen = true;
  syncOverlayAria();
  requestAnimationFrame(() => $('.overlay-close', help)?.focus({ preventScroll: true }));
}

function bindOverlays() {
  $$('[data-close-overlay]').forEach((btn) => btn.addEventListener('click', () => closeOverlays()));
  [overview, help].forEach((ov) => {
    ov.addEventListener('pointerdown', (e) => {
      if (e.target === ov) closeOverlays();
    });
  });
}

/* ------------------------------------------------------------------ */
/* Interactions + keyboard                                             */
/* ------------------------------------------------------------------ */
function toggleFullscreen() {
  const doc = document;
  if (!doc.fullscreenElement) {
    doc.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    doc.exitFullscreen?.().catch(() => {});
  }
}

function bindControls() {
  btnPrev.addEventListener('click', () => goTo(state.current - 1, { dir: 'prev' }));
  btnNext.addEventListener('click', () => goTo(state.current + 1, { dir: 'next' }));
  btnOverview.addEventListener('click', () => {
    if (state.overviewOpen) closeOverlays(); else openOverview();
  });
  btnHelp.addEventListener('click', () => {
    if (state.helpOpen) closeOverlays(); else openHelp();
  });
  btnFull.addEventListener('click', toggleFullscreen);
  btnFull.classList.toggle('is-on', !!document.fullscreenElement);
  document.addEventListener('fullscreenchange', () => {
    btnFull.classList.toggle('is-on', !!document.fullscreenElement);
    setTimeout(layoutStage, 160);
  });

  document.addEventListener('click', (e) => {
    const go = e.target.closest?.('[data-go]');
    if (!go) return;
    const n = Number(go.dataset.go);
    if (!Number.isInteger(n) || n < 1 || n > N) return;
    e.preventDefault();
    if (state.overviewOpen || state.helpOpen) closeOverlays(true);
    goTo(n - 1, { dir: 'auto' });
  });

  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;
    if (key === 'Escape') {
      if (state.overviewOpen || state.helpOpen) {
        e.preventDefault();
        closeOverlays();
      }
      return;
    }
    if (key === 'g' || key === 'G') {
      e.preventDefault();
      if (state.helpOpen) state.helpOpen = false;
      if (state.overviewOpen) { closeOverlays(); } else { openOverview(); }
      return;
    }
    if (key === '?') {
      e.preventDefault();
      if (state.overviewOpen) state.overviewOpen = false;
      if (state.helpOpen) { closeOverlays(); } else { openHelp(); }
      return;
    }
    if (key === 'f' || key === 'F') {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
    if (state.overviewOpen || state.helpOpen) return;
    const tag = (e.target?.tagName || '').toUpperCase();
    const editing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);
    if (editing) return;
    if (key === 'ArrowRight' || key === 'PageDown') {
      e.preventDefault();
      goTo(state.current + 1, { dir: 'next' });
    } else if (key === 'ArrowLeft' || key === 'PageUp') {
      e.preventDefault();
      goTo(state.current - 1, { dir: 'prev' });
    } else if (key === ' ' || key === 'Spacebar') {
      if (['BUTTON', 'A'].includes(tag)) return;
      e.preventDefault();
      goTo(state.current + 1, { dir: 'next' });
    } else if (key === 'Home') {
      e.preventDefault();
      goTo(0, { dir: 'prev' });
    } else if (key === 'End') {
      e.preventDefault();
      goTo(N - 1, { dir: 'next' });
    }
  });

  window.addEventListener('hashchange', () => {
    const idx = parseHash();
    if (idx >= 0 && idx !== state.current) goTo(idx, { dir: 'auto' });
  });
}

function bindGestures() {
  // mouse wheel / trackpad swipe: one slide per gesture, with a small lock
  stageWrap.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    if (state.overviewOpen || state.helpOpen) return;
    if (state.wheelLock) return;
    state.wheelAccum += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(state.wheelAccum) > 52) {
      const dir = state.wheelAccum > 0 ? 1 : -1;
      state.wheelAccum = 0;
      state.wheelLock = true;
      goTo(state.current + dir, { dir: dir > 0 ? 'next' : 'prev' });
      setTimeout(() => { state.wheelLock = false; }, 700);
    }
  }, { passive: false });

  // touch horizontal swipe, ignoring 3D canvases and interactive controls
  let swipe = null;
  stageWrap.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    if (e.target.closest?.('button, input, label, .vizz, .tilt, [data-go]')) return;
    swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  stageWrap.addEventListener('pointerup', (e) => {
    if (!swipe || swipe.id !== e.pointerId) { swipe = null; return; }
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      goTo(state.current + (dx < 0 ? 1 : -1), { dir: dx < 0 ? 'next' : 'prev' });
    }
  });
  stageWrap.addEventListener('pointercancel', () => { swipe = null; });
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */
async function preloadImages() {
  const imgs = $$('img');
  const work = Promise.all(imgs.map((img) => {
    if (img.complete && img.naturalWidth) return Promise.resolve();
    return new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    });
  }));
  await Promise.race([work, wait(2400)]);
  try { await Promise.race([document.fonts.ready, wait(900)]); } catch { /* noop */ }
}

async function startBoot() {
  layoutStage();
  buildOverview();
  setOverviewFilter('all');
  bindOverlays();
  bindControls();
  bindGestures();
  bindTilt();
  const startIndex = Math.max(0, parseHash());

  bootBar.style.width = '24%';
  await wait(220);
  bootBar.style.width = '58%';
  await preloadImages();
  bootBar.style.width = '86%';
  await wait(120);

  showInitial(startIndex);
  layoutStage();
  bootBar.style.width = '100%';
  await wait(160);
  app.classList.remove('is-loading');
  app.classList.add('is-ready');
  state.ready = true;
  await wait(950);
  boot.style.display = 'none';
}

/* ------------------------------------------------------------------ */
/* Init                                                                */
/* ------------------------------------------------------------------ */
if (N !== 34) console.warn(`This presentation is authored for 34 slides, found ${N}.`);
buildDeck();
const ro = new ResizeObserver(layoutStage);
ro.observe(stageWrap);
window.addEventListener('resize', layoutStage);
startBoot().catch((err) => {
  console.error('[boot] failed, showing the first slide anyway', err);
  app.classList.remove('is-loading');
  app.classList.add('is-ready');
  showInitial(0);
});
