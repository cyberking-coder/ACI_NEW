/* 9D Wellness Audit: views, assessment flow and saved state */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem('9d.' + k); return v ? JSON.parse(v) : d; } catch { return mem[k] ?? d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('9d.' + k, JSON.stringify(v)); } catch { /* private mode: keep in memory */ } },
  clear() { ['draft', 'reports', 'habits', 'consult'].forEach(k => { delete mem[k]; try { localStorage.removeItem('9d.' + k); } catch { } }); },
};
let lang = store.get('lang', 'en'), li = Math.max(0, LANGS.findIndex(l => l[0] === lang));
const X = a => a[li] ?? a[0];
const T = (k, v = {}) => X(TEXT[k]).replace(/\{(\w)\}/g, (_, n) => v[n]);
const fmt = t => new Date(t).toLocaleDateString({ en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }[lang], { day: 'numeric', month: 'long', year: 'numeric' });
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let demo = false, viewing = null, sample = 0, timer;

const summary = r => {
  if (r.ranked.length < 2) return T('sum1', { s: X(byId(r.ranked[0]).name) });
  const a = r.ranked[0], b = r.ranked.at(-1);
  return r.scores[a] === r.scores[b] ? T('sumEq') : T('sumT', { s: X(byId(a).name), w: X(byId(b).name) });
};
const focus = r => (r.improve.length ? r.improve : r.ranked.slice(-1));
const mind = r => r.concerns.some(([id]) => id === 'emotional' || id === 'mental');
const sampleScores = Object.fromEntries(DIMENSIONS.map(d => [d.id, d.sample]));
const mean = s => Math.round(Object.values(s).reduce((a, b) => a + b, 0) / Object.values(s).length);

/* ---------- shell ---------- */
function shell() {
  document.documentElement.lang = lang;
  $('#top').classList.remove('open');
  $('#skip').textContent = T('skip');
  $('#top').innerHTML = `<a class="brand" href="#home">${mark}<span>${T('brand')}</span></a>
    <button class="burger" id="burger" aria-expanded="false" aria-controls="nav">${T('menu')}</button>
    <nav id="nav" aria-label="${T('menu')}">${[['how', 'nHow'], ['dimensions', 'nDims'], ['sample', 'nReport'], ['dashboard', 'nDash']].map(([h, k]) => `<a href="#${h}">${T(k)}</a>`).join('')}
    <button class="snd" id="snd" aria-pressed="${Sound.on}"><i></i><i></i><i></i><i></i><span>${T('sound')}</span></button>
    <label class="lang"><span class="vh">${T('lang')}</span><select id="lang">${LANGS.map(([c, n]) => `<option value="${c}" ${c === lang ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <a class="btn small" href="#audit">${T(store.get('draft') ? 'resume' : 'startShort')}</a></nav>`;
  $('#foot').innerHTML = `<div class="wrap"><div>${mark}<p class="big">${T('brand')}</p><p>${T('motto')}</p></div>
    <nav aria-label="${T('brand')}"><a href="#how">${T('nHow')}</a><a href="#dimensions">${T('nDims')}</a><a href="#features">${T('nFeat')}</a><a href="#dashboard">${T('nDash')}</a><button class="link" data-consult>${T('consult')}</button></nav>
    <div class="fine"><p>${T('disc')}</p><p>${T('proto')}</p></div></div>`;
  $('#burger').onclick = e => { const o = $('#top').classList.toggle('open'); e.target.setAttribute('aria-expanded', o); };
  $('#snd').onclick = e => e.currentTarget.setAttribute('aria-pressed', Sound.toggle());
  tagNames();
  $('#lang').onchange = e => { lang = e.target.value; li = LANGS.findIndex(l => l[0] === lang); store.set('lang', lang); const y = scrollY; route(false); scrollTo(0, y); $('#lang').focus(); };
}

/* ---------- home ---------- */
const bars = (s, prev) => `<ul class="bars">${Object.keys(s).map(id => { const d = byId(id), dl = prev?.[id] != null ? s[id] - prev[id] : null; return `<li data-d="${id}"><span>${X(d.name)}</span><i><b style="width:${s[id]}%;background:${d.color}"></b></i><strong>${s[id]}%</strong>${dl == null ? '' : `<em class="${dl < 0 ? 'dn' : 'up'}">${dl > 0 ? '+' : dl < 0 ? '−' : ''}${Math.abs(dl)}</em>`}</li>`; }).join('')}</ul>`;

const wide = () => innerWidth > 860;
const pad = n => String(n).padStart(2, '0');

function home() {
  const go = `<a class="btn" href="#audit">${T(store.get('draft') ? 'resume' : 'start')}</a>`;
  $('#main').innerHTML = `
  <section class="hero" data-scene="hero" data-grab><div class="wrap">
    <div class="copy"><h1>${T('heroT')}</h1><p class="lead">${T('heroP')}</p><p class="acts">${go}<a class="btn ghost" href="#sample">${T('heroSee')}</a></p>
    <div class="sex" role="group" aria-label="${T('figure')}">${['female', 'male'].map((k, i) => `<button data-sex="${i}" aria-pressed="${sex === i}">${T(k)}</button>`).join('')}</div></div></div>
    <ul class="promise wrap">${['pr1', 'pr2', 'pr3', 'pr4'].map(k => `<li>${T(k)}</li>`).join('')}</ul>
  </section>

  <section id="dimensions" class="dims" data-scene="dims" data-grab><div class="pin"><div class="wrap">
    <div class="dhead"><h2>${T('dimT')}</h2><p>${T('dimP')}</p></div>
    <div class="deck">${DIMENSIONS.map((d, i) => `<article style="--c:${d.color}" data-i="${i}"><h3>${X(d.name)}</h3><p class="goal">${X(d.goal)}</p>
      <h4>${T('looks')}</h4><ul>${d.q.map(q => `<li>${X(q[1])}</li>`).join('')}</ul><button class="btn" data-start="${d.id}">${icon(d.id)}${T('assess')}<span class="vh">: ${X(d.name)}</span></button></article>`).join('')}</div>
    <nav class="dnav" aria-label="${T('nDims')}">${DIMENSIONS.map((d, i) => `<button data-dim="${i}" style="--c:${d.color}">${icon(d.id)}<span>${X(d.name)}</span></button>`).join('')}</nav>
    <p class="note sym">${T('symbolic')}</p>
  </div></div></section>

  <section class="extra" data-scene="extra"><div class="wrap"><h2>${T('addT')}</h2>${EXTRAS.map(d => `<button data-start="${d.id}" data-x="${d.id}" style="--c:${d.color}">${icon(d.id)}<span><strong>${X(d.name)}</strong>${X(d.goal)}</span></button>`).join('')}</div></section>

  <section id="how" class="how" data-scene="how" data-grab><div class="wrap"><div class="head"><h2>${T('howT')}</h2><p>${T('howP')}</p></div>
    <ol>${[1, 2, 3, 4, 5, 6, 7].map(n => `<li><b>${n}</b><div><h3>${T('s' + n)}</h3><p>${T('s' + n + 'p')}</p></div></li>`).join('')}</ol></div></section>

  <section class="try" id="try" data-scene="try"><div class="wrap"><div class="card"><p class="tag">${T('sqTag')}</p><h2>${X(byId('physical').q[0][2])}</h2>
    <div class="opts" role="radiogroup" aria-label="${T('sqT')}">${SCALE.map((s, i) => `<button role="radio" aria-checked="${i === sample}" data-try="${i}">${X(s)}</button>`).join('')}</div>
    <p class="say" aria-live="polite">${T('sq' + sample)}</p><p class="note">${T('sqNote')}</p></div></div></section>

  <section id="sample" class="prof" data-scene="prof"><div class="wrap"><div class="panel"><h2>${T('rpT')}</h2><p>${T('rpP')}</p>
    <p class="score"><b>${mean(sampleScores)}%</b><span>${T('overall')}</span></p>${bars(sampleScores)}</div>
    <div class="flat">${lotus(sampleScores, { center: mean(sampleScores) + '%', sub: T('overall'), label: T('rpT') })}</div></div></section>

  <div class="solid" data-scene="none"><section class="contents"><div class="wrap"><h2>${T('rcT')}</h2><ul>${TEXT.rc.map(c => `<li>${X(c)}</li>`).join('')}</ul></div></section>
  <section id="features" class="feat"><div class="wrap"><h2>${T('ftT')}</h2><dl>${TEXT.ft.map(([a, b]) => `<div><dt>${X(a)}</dt><dd>${X(b)}</dd></div>`).join('')}</dl></div></section></div>

  <section class="dusk" data-scene="dusk" data-grab><div class="wrap"><h2>${T('ctaT')}</h2><p>${T('ctaP')}</p><p class="acts">${go}<button class="btn ghost" data-consult>${T('consult')}</button></p></div></section>`;

  $$('[data-try]').forEach(b => b.onclick = () => { sample = +b.dataset.try; $$('[data-try]').forEach(o => o.setAttribute('aria-checked', o === b)); $('.say').textContent = T('sq' + sample); direct(); });
  $$('.prof [data-d]').forEach(el => { el.onmouseenter = () => hoverPetal(DIMENSIONS.findIndex(d => d.id === el.dataset.d)); el.onmouseleave = () => hoverPetal(-1); });
  $$('[data-sex]').forEach(b => b.onclick = () => { sex = +b.dataset.sex; store.set('sex', sex); $$('[data-sex]').forEach(o => o.setAttribute('aria-pressed', o === b)); direct(); });
  $$('[data-dim]').forEach(b => b.onclick = () => toDim(+b.dataset.dim));
  $$('[data-x]').forEach(b => { b.onmouseenter = b.onfocus = () => { extra = b.dataset.x; direct(); }; b.onmouseleave = b.onblur = () => { extra = null; direct(); }; });
  $$('.deck article').forEach(a => a.inert = a.dataset.i !== '0');
  dimAt = -1;
}

/* ---------- directing the 3D stage ---------- */
let sex = store.get('sex', 0), extra = null, dimAt = -1, hovered = -1, still = null, tagMode = '';
const hoverPetal = i => { hovered = i; $$('.prof [data-d]').forEach((e, k) => e.classList.toggle('on', k === i)); window.Stage?.set({ hover: i }); };
const toDim = i => { const s = $('#dimensions'), r = s.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (i + .5) / DIMENSIONS.length * (r.height - innerHeight), behavior: calm.matches ? 'instant' : 'smooth' }); };
const BASE = { yaw: 0, pitch: 4, dist: 4.1, look: [0, .8, 0], off: [0, 0], night: 0, turb: 0, glow: null, body: 1, open: 1, lotus: 1, chart: 0, focus: null, scores: null, lit: null, hover: -1, zoom: 1, active: true };
const chart = (scores, off) => ({ body: 0, chart: 1, pitch: 62, dist: wide() ? 4.3 : 9, look: [0, .08, 0], scores, lit: [], off });
const bust = off => wide() ? { off } : { off: [0, .42], look: [0, 1.25, 0], dist: 3.4 };   // phones: head and shoulders above the text
const SCENES = {
  hero: () => ({ off: wide() ? [.36, .02] : [0, .37], look: [0, wide() ? .84 : .78, 0], dist: wide() ? 4 : 5.8 }),
  dims: () => { const d = DIMENSIONS[Math.max(0, dimAt)]; return { focus: d.id, glow: d.color, lit: [d.id], off: wide() ? [.16, 0] : [0, .42], zoom: wide() ? 1 : 1.35 }; },
  extra: () => extra ? { focus: extra, glow: byId(extra).color, lit: [], off: wide() ? [.42, 0] : [0, .5], zoom: 1.25, sex: extra === 'women' ? 0 : sex } : { ...bust([.42, 0]), lit: [], yaw: -24 },
  how: (el, p) => ({ off: wide() ? [.42, 0] : [0, 0], yaw: -30 + p * 330, pitch: 3 + p * 12, lit: [], dist: 3.9, body: wide() ? 1 : .2, lotus: wide() ? 1 : .15 }),
  try: () => ({ dist: 3.7, ...bust([.38, 0]), night: 1, glow: '#3f9a86', turb: sample / 4, lit: [], yaw: 16 }),
  prof: () => ({ ...chart(sampleScores, wide() ? [.42, 0] : [0, .44]), hover: hovered }),
  dusk: () => ({ night: 1, glow: '#2f8f78', dist: 4.6, look: [0, 1.25, 0], pitch: 1, off: [0, wide() ? -.66 : -.5], lit: [] }),
};
const SOLID = ['none'];
function direct() {
  if (still) { apply(still(), 'fixed'); return; }
  const vis = $$('[data-scene]').map(el => ({ el, r: el.getBoundingClientRect(), n: el.dataset.scene })).filter(x => x.r.bottom > 0 && x.r.top < innerHeight);
  const open = vis.filter(x => !SOLID.includes(x.n)); if (!open.length) { tone(0); setTags(''); return window.Stage?.set({ active: false }); }
  const line = innerHeight * .55, at = open.find(x => x.r.top <= line && x.r.bottom > line) || open.at(-1), p = Math.max(0, Math.min(1, -at.r.top / Math.max(1, at.r.height - innerHeight)));
  if (at.n === 'dims') {
    const i = Math.min(DIMENSIONS.length - 1, Math.floor(p * DIMENSIONS.length));
    if (i !== dimAt) { dimAt = i; $$('.deck article').forEach((a, k) => { a.classList.toggle('on', k === i); a.classList.toggle('past', k < i); a.inert = k !== i; }); $$('.dnav button').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); $('.dims').style.setProperty('--c', DIMENSIONS[i].color); }
  }
  if (at.n === 'how') { const li = $$('.how li'), k = li.filter(e => e.getBoundingClientRect().top < innerHeight * .62).length - 1; li.forEach((e, i) => e.classList.toggle('on', i <= k)); }
  apply(SCENES[at.n](at.el, p), at.n);
}
function apply(o, name) {
  const s = { ...BASE, sex, ...o }; tone(s.night); setTags(name === 'hero' ? 'body' : s.chart && s.scores && !s.quiet ? 'chart' : '', s.scores);
  Sound.mood(s.turb, s.night); window.Stage?.set(s);
}
const tone = n => { document.body.dataset.tone = n ? 'dark' : 'light'; };

/* Labels that follow points of the 3D scene: names in the hero, icons around the lotus chart. */
const RIGHT = ['spiritual', 'mental', 'emotional', 'physical', 'environmental'], LEFT = ['intellectual', 'social', 'financial', 'occupational'];
function tagNames() {
  $('#tags').innerHTML = DIMENSIONS.map((d, i) => `<button class="tagb" data-tag="${d.id}" style="--c:${d.color}">${icon(d.id)}<span>${X(d.name)}</span></button>`).join('');
  $('#leads').innerHTML = DIMENSIONS.map(() => '<path/>').join('');
  $$('.tagb').forEach((b, i) => b.onclick = () => toDim(i));
}
function setTags(mode, scores) {
  if (mode !== tagMode) { tagMode = mode; document.body.dataset.tags = mode; }
  if (mode === 'chart') $$('.tagb').forEach((b, i) => b.classList.toggle('off', scores[DIMENSIONS[i].id] == null));
}
function placeTags() {
  if (!tagMode) return;
  const tags = $$('.tagb'), leads = $$('#leads path');
  if (tagMode === 'chart') return tags.forEach((b, i) => { const p = Stage.tip(i); b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; });
  const H = innerHeight, W = innerWidth, small = !wide(), pts = Object.fromEntries(DIMENSIONS.map(d => [d.id, Stage.place(d.id)])), cx = pts.social.x, gap = small ? 40 : 46;
  const reach = small ? Math.min(W * .24, 170) : Math.min(H * .27, W * .17);
  for (const [ids, side] of [[RIGHT, 1], [LEFT, -1]]) {
    let y = small ? 84 : 96;
    [...ids].sort((a, b) => pts[a].y - pts[b].y).forEach(id => {
      const i = DIMENSIONS.findIndex(d => d.id === id), p = pts[id], w = tags[i].offsetWidth, x = small ? (side > 0 ? Math.min(cx + reach, W - 8 - w) : Math.max(cx - reach, 8 + w)) : cx + side * reach; y = Math.max(y, p.y - (id === 'spiritual' ? 14 : 0));
      tags[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${side > 0 ? '0' : '-100%'},-50%)`; tags[i].style.opacity = p.front ? 1 : .45;
      leads[i].setAttribute('d', `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${(x - side * 22).toFixed(1)} ${y.toFixed(1)}H${x.toFixed(1)}`); y += gap;
    });
  }
}
addEventListener('scroll', () => direct(), { passive: true }); addEventListener('resize', () => direct());
const lift = () => document.documentElement.classList.add('ready');
addEventListener('stage', () => { window.Stage?.onFrame(placeTags); direct(); if (document.body.dataset.view !== 'home') window.Stage?.snap(); setTimeout(lift, calm.matches ? 0 : 700); });

let preset = null;
function startWith(id) { preset = [id]; if (location.hash === '#audit') route(); else location.hash = 'audit'; }

/* ---------- audit ---------- */
const list = sel => sel.flatMap(id => byId(id).q.map((q, i) => ({ id, i, q, k: id + '.' + i })));

function audit() {
  clearTimeout(timer);
  const d = store.get('draft');
  if (d && !preset && d.go) return question(d);
  if (d && !preset) return choose([], d);
  choose(preset || DIMENSIONS.map(x => x.id), d); preset = null;
}
function choose(sel, draft) {
  const on = new Set(sel), n = draft && list(draft.sel).length;
  const lit = () => $$('.pick input').filter(b => b.checked).map(b => b.value);
  still = () => ({ dist: 4.2, ...bust([.62, 0]), yaw: 14, lit: lit() });
  $('#main').innerHTML = `<section class="flow"><div class="sheet wide">
    ${draft ? `<div class="notice"><p>${T('draftT', { a: Object.keys(draft.ans).length, n })}</p><button class="btn small" id="res">${T('resume')}</button><button class="link" id="dis">${T('discard')}</button></div>` : ''}
    <h1>${T('selT')}</h1><div class="pickbar"><button class="link" id="all">${T('selAll')}</button><button class="link" id="none">${T('selNone')}</button></div>
    <div class="picks">${DIMENSIONS.map(pick).join('')}</div><h2>${T('addT')}</h2><div class="picks two">${EXTRAS.map(pick).join('')}</div>
    <label class="consent"><input type="checkbox" id="ok"><span>${T('consent')}</span></label>
    <p class="err" id="err" role="alert"></p><div class="bar"><p id="cnt" aria-live="polite"></p><button class="btn" id="go">${T('begin')}</button></div><p class="note">${T('disc')}</p></div></section>`;
  function pick(d) { return `<label class="pick" style="--c:${d.color}"><input type="checkbox" value="${d.id}" ${on.has(d.id) ? 'checked' : ''}><span class="dot">${icon(d.id)}</span><span><strong>${X(d.name)}</strong>${X(d.goal)}</span></label>`; }
  const boxes = $$('.pick input'), chosen = () => boxes.filter(b => b.checked).map(b => b.value);
  const upd = () => { const c = list(chosen()).length; $('#cnt').textContent = c ? T('qCount', { n: c, m: Math.max(1, Math.round(c / 6)) }) : T('selZero'); $('#err').textContent = ''; direct(); };
  boxes.forEach(b => b.onchange = upd); upd();
  $('#all').onclick = () => { boxes.forEach(b => b.checked = DIMENSIONS.some(d => d.id === b.value)); upd(); };
  $('#none').onclick = () => { boxes.forEach(b => b.checked = false); upd(); };
  $('#ok').onchange = () => $('#err').textContent = '';
  $('#go').onclick = () => {
    const s = chosen(); if (!s.length) return $('#err').textContent = T('selZero');
    if (!$('#ok').checked) { $('#err').textContent = T('consentNeed'); return $('#ok').focus(); }
    question(save({ sel: s, ans: {}, at: 0, go: true, consent: Date.now() }));
  };
  if (draft) { $('#res').onclick = () => question(save({ ...draft, go: true })); $('#dis').onclick = () => { store.set('draft', null); shell(); audit(); }; }
}
const save = d => (store.set('draft', d), d);

function question(d) {
  clearTimeout(timer);
  const qs = list(d.sel), n = qs.length;
  if (d.at >= n) return review(d, n);
  const { id, q, k, i } = qs[d.at], dim = byId(id), done = Object.keys(d.ans).length;
  $('#main').innerHTML = `<section class="flow" style="--c:${dim.color}"><div class="sheet quiz">
    <div class="prog"><span>${T('qOf', { i: d.at + 1, n })}</span><button class="link" id="exit">${T('saveExit')}</button><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${done}" aria-label="${T('qOf', { i: d.at + 1, n })}"><b style="width:${done / n * 100}%"></b></div></div>
    <aside><span class="dot">${icon(id)}</span><strong>${X(dim.name)}</strong><span class="pips">${dim.q.map((_, j) => `<i class="${j < i ? 'full' : j === i ? 'now' : ''}"></i>`).join('')}</span></aside>
    <div class="ask"><h1 tabindex="-1">${X(q[2])}</h1><div class="opts" role="radiogroup" aria-label="${X(q[1])}">${SCALE.map((s, j) => `<button role="radio" aria-checked="${d.ans[k] === j}" data-a="${j}">${X(s)}</button>`).join('')}</div></div>
    <div class="bar"><button class="btn ghost" id="back" ${d.at ? '' : 'disabled'}>${T('back')}</button><span class="note keys">${T('keys')}</span><button class="btn" id="next" ${d.ans[k] == null ? 'disabled' : ''}>${T('next')}</button></div></div></section>`;
  still = () => ({ focus: id, glow: dim.color, lit: [id], off: wide() ? [.52, 0] : [0, .62], zoom: wide() ? 1.1 : 1.5 }); direct();
  const go = s => question(save({ ...d, at: d.at + s }));
  $$('[data-a]').forEach(b => b.onclick = () => {
    d.ans[k] = +b.dataset.a; save(d); $$('[data-a]').forEach(o => o.setAttribute('aria-checked', o === b)); $('#next').disabled = false;
    clearTimeout(timer); timer = setTimeout(() => go(1), 320);
  });
  $('#back').onclick = () => go(-1); $('#next').onclick = () => go(1);
  $('#exit').onclick = () => { clearTimeout(timer); save({ ...d, go: false }); location.hash = 'home'; };
  $('.ask h1').focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' });
}
function review(d, n) {
  $('#main').innerHTML = `<section class="flow low"><div class="sheet mid"><h1>${T('revT')}</h1><p>${T('revP', { n })}</p><div class="acts"><button class="btn ghost" id="back">${T('back')}</button><button class="btn" id="sub">${T('submit')}</button></div></div></section>`;
  still = () => ({ ...chart(Object.fromEntries(d.sel.map(id => [id, 100])), [0, .26]), dist: wide() ? 7.4 : 9 }); direct();
  $('#back').onclick = () => question(save({ ...d, at: n - 1 }));
  $('#sub').onclick = () => analysing(Engine.analyse(d));
}
function analysing(r) {
  store.set('reports', [...store.get('reports', []), r]); store.set('draft', null); demo = false; viewing = r.id;
  $('#main').innerHTML = `<section class="flow low"><div class="sheet mid work"><p class="big" aria-live="polite">${T('an1')}</p></div></section>`;
  still = () => ({ ...chart(r.scores, [0, .26]), dist: wide() ? 7.4 : 9, yaw: 200, quiet: 1 }); direct();
  scrollTo(0, 0);
  const step = calm.matches ? 300 : 1000; let i = 1;
  const tick = () => { if (location.hash !== '#audit') return; if (++i > 3) { location.hash = 'report'; return; } $('.work .big').textContent = T('an' + i); timer = setTimeout(tick, step); };
  timer = setTimeout(tick, step);
}

/* ---------- report ---------- */
const lab = ([id, i]) => `<strong>${X(byId(id).q[i][1])}</strong><span>${X(byId(id).name)}</span>`;
function report() {
  const all = reports(), r = all.find(x => x.id === viewing) || all.at(-1);
  if (!r) return location.replace('#dashboard');
  const f = focus(r), wheel = r.sel.some(id => DIMENSIONS.some(d => d.id === id));
  $('#main').innerHTML = `<section class="rep"><div class="rtop" data-scene="report"><div class="wrap"><div class="panel"><h1>${T('rpT')}</h1><p>${T('repOf', { d: fmt(r.at) })}</p><p class="score"><b>${r.overall}%</b><span>${T('band' + Engine.band(r.overall))}</span></p><p class="lead">${summary(r)}</p>
      <p class="acts"><button class="btn" id="pdf">${T('pdf')}</button><a class="btn ghost" href="#dashboard">${T('toDash')}</a></p><p class="err" id="perr" role="alert"></p></div>
      ${wheel ? `<div class="flat">${lotus(r.scores, { center: r.overall + '%', sub: T('overall'), label: `${T('rpT')} ${r.overall}%` })}</div>` : ''}</div></div>
    <div class="solid" data-scene="none"><div class="wrap">
    ${r.concerns.length ? `<div class="refer"><h2>${T('refT')}</h2><p>${T('refP')} <b>${r.concerns.map(([id, i]) => X(byId(id).q[i][1])).join(', ')}</b>. ${T('refDoc')}</p>${mind(r) ? `<p><b>${T('refMind')}</b></p>` : ''}<button class="btn small" data-consult>${T('consult')}</button></div>` : ''}
    ${bars(r.scores)}
    <div class="cols"><div><h2>${T('strT')}</h2>${r.strengths.length ? `<ul class="ticks">${r.strengths.map(k => `<li>${lab(k)}</li>`).join('')}</ul>` : `<p>${T('strNone')}</p>`}</div>
      <div><h2>${T('impT')}</h2>${r.improve.length ? `<ul class="ticks warm">${r.improve.map(id => `<li><strong>${X(byId(id).name)}</strong><span>${r.scores[id]}%, ${T('band' + Engine.band(r.scores[id]))}</span></li>`).join('')}</ul>` : `<p>${T('impNone')}</p>`}</div>
      <div><h2>${T('patT')}</h2>${r.patterns.length ? `<ul class="ticks warm">${r.patterns.map(k => `<li><strong>${X(byId(k[0]).q[k[1]][1])}</strong><span>${T('youSaid', { a: X(SCALE[k[2]]) })}</span></li>`).join('')}</ul>` : `<p>${T('patNone')}</p>`}</div></div></div>
    <div class="green"><div class="wrap"><h2>${T('guiT')}</h2><div class="guide">${f.map(id => `<div><span class="dot" style="background:${byId(id).color}">${icon(id)}</span><h3>${X(byId(id).name)}</h3><p>${X(byId(id).guide)}</p></div>`).join('')}</div></div></div>
    <div class="wrap cols after">${r.habits.length ? `<div><h2>${T('habT')}</h2><p>${T('habP')}</p><ul class="ticks">${r.habits.map(([id, i]) => `<li><strong>${X(byId(id).q[i][3])}</strong></li>`).join('')}</ul></div>` : ''}
      <div><h2>${T('careT')}</h2><ul class="ticks">${f.map(id => `<li><strong>${X(byId(id).care)}</strong></li>`).join('')}</ul></div>
      <div><h2>${T('thT')}</h2><ul class="ticks">${f.map(id => `<li><strong>${X(byId(id).prog)}</strong></li>`).join('')}</ul></div></div>
    <div class="wrap end"><div><h2>${T('reT', { d: fmt(r.at + 30 * 864e5) })}</h2><p>${T('reP')}</p></div><button class="btn" data-consult>${T('consult')}</button><p class="note">${T('disc')} ${T('proto')}</p></div></div></section>`;
  SCENES.report = () => wheel ? chart(r.scores, wide() ? [.42, 0] : [0, .45]) : { focus: r.sel[0], glow: byId(r.sel[0]).color, lit: [], off: wide() ? [.42, 0] : [0, .5], zoom: 1.4 };
  $('#pdf').onclick = async e => {
    const b = e.currentTarget; b.disabled = true; b.textContent = T('pdfBusy'); $('#perr').textContent = '';
    try {
      const blob = await reportPDF(r, { lang, date: fmt, summary, focus, mind }), name = '9d-wellness-report.pdf';
      if (window.claude?.use) { const dl = await claude.use('downloads'); if (!dl) throw 0; await dl.save({ filename: name, data: blob }); }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    } catch (x) { console.warn('PDF', x); $('#perr') && ($('#perr').textContent = T('pdfNo')); }
    b.disabled = false; b.textContent = T('pdf');
  };
}

/* ---------- dashboard ---------- */
let demoSet;
function demoReports() {
  if (demoSet) return demoSet;
  const sel = DIMENSIONS.map(d => d.id), shift = [-14, -7, 0];
  return demoSet = shift.map((s, k) => {
    const ans = {}; DIMENSIONS.forEach((d, j) => d.q.forEach((q, i) => { const p = Math.max(0, Math.min(4, Math.round((d.sample + s + ((i * 37 + j * 11) % 40 - 20)) / 25))); ans[d.id + '.' + i] = q[0] > 0 ? p : 4 - p; }));
    const r = Engine.analyse({ sel, ans }); r.at = Date.now() - (2 - k) * 31 * 864e5; r.id = 'demo' + k;
    r.concerns = []; if (k === 2) { r.scores = { ...sampleScores }; r.overall = mean(r.scores); r.ranked = [...sel].sort((a, b) => r.scores[b] - r.scores[a]); r.improve = r.ranked.filter(x => r.scores[x] < 75).reverse().slice(0, 3); }
    return r;
  });
}
const reports = () => demo ? demoReports() : store.get('reports', []);
let demoHab = {};
const habits = () => demo ? demoHab : store.get('habits', {});

function trend(rs) {
  if (rs.length < 2) return `<p class="empty">${T('trend1')}</p>`;
  const W = 560, H = 220, x = i => 40 + i * (W - 80) / (rs.length - 1), y = v => 24 + (100 - v) / 100 * (H - 64), show = i => i === 0 || i === rs.length - 1 || (rs.length < 5);
  const pts = rs.map((r, i) => `${x(i)} ${y(r.overall)}`);
  return `<svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('trend')}: ${rs.map(r => r.overall + '%').join(', ')}">${[0, 50, 100].map(v => `<path class="grid" d="M20 ${y(v)}H${W - 10}"/>`).join('')}<path class="area" d="M${pts.join('L')}L${x(rs.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z"/><path class="line" d="M${pts.join('L')}"/>${rs.map((r, i) => `<circle cx="${x(i)}" cy="${y(r.overall)}" r="6"/>${show(i) ? `<text x="${x(i)}" y="${y(r.overall) - 14}" class="v">${r.overall}%</text><text x="${x(i)}" y="${H - 12}">${new Date(r.at).toLocaleDateString(lang === 'en' ? 'en-IN' : lang + '-IN', { day: 'numeric', month: 'short' })}</text>` : ''}`).join('')}</svg>`;
}
function dashboard() {
  const rs = reports();
  if (!rs.length) {
    $('#main').innerHTML = `<section class="flow low"><div class="sheet mid"><h1>${T('daE')}</h1><p>${T('daEP')}</p><div class="acts"><a class="btn" href="#audit">${T(store.get('draft') ? 'resume' : 'start')}</a><button class="btn ghost" id="demo">${T('daDemo')}</button></div></div></section>`;
    still = () => ({ open: .12, body: 0, lit: [], dist: 3.4, look: [0, .3, 0], pitch: 14, off: [0, .3] }); direct();
    $('#demo').onclick = () => { still = null; demo = true; viewing = null; demoHab = {}; demoReports().at(-1).habits.forEach(([a, b], k) => { for (let j = 0; j < 7; j++) if ((j * 3 + k * 2) % 5 > 1) { const d = new Date(); d.setDate(d.getDate() - j); (demoHab[dayKey(d)] ??= []).push(a + '.' + b); } }); dashboard(); direct(); scrollTo(0, 0); };
    return;
  }
  const r = rs.at(-1), p = rs.at(-2), H = habits(), days = Array.from({ length: 7 }, (_, j) => { const d = new Date(); d.setDate(d.getDate() - 6 + j); return d; });
  $('#main').innerHTML = `<section class="dash" data-scene="none"><div class="wrap">
    ${demo ? `<div class="notice"><p>${T('daDemoOn')}</p><button class="link" id="off">${T('daDemoOff')}</button></div>` : ''}
    <div class="dtop"><h1>${T('daT')}</h1><a class="btn" href="#audit">${T('again')}</a></div>
    <div class="grid">
      <div class="pan tall"><h2>${T('latest')}</h2><p>${fmt(r.at)}</p>${lotus(r.scores, { center: r.overall + '%', sub: T('overall'), prev: p?.scores, label: `${T('latest')} ${r.overall}%` })}${p ? `<p class="note">${T('dash')}</p>` : ''}</div>
      <div class="pan"><h2>${T('trend')}</h2>${trend(rs)}</div>
      ${r.habits.length ? `<div class="pan"><h2>${T('habW')}</h2><div class="scroll"><table><thead><tr><th></th>${days.map((d, j) => `<th class="${j === 6 ? 'today' : ''}">${d.toLocaleDateString(lang === 'en' ? 'en-IN' : lang + '-IN', { weekday: 'narrow' })}<br>${d.getDate()}</th>`).join('')}</tr></thead><tbody>${r.habits.map(([id, i]) => { const k = id + '.' + i, n = X(byId(id).q[i][3]); return `<tr><th scope="row">${n}</th>${days.map(d => `<td><input type="checkbox" data-h="${k}" data-day="${dayKey(d)}" aria-label="${n}, ${d.toLocaleDateString()}" ${H[dayKey(d)]?.includes(k) ? 'checked' : ''}></td>`).join('')}</tr>`; }).join('')}</tbody></table></div></div>` : ''}
      <div class="pan full"><h2>${p ? T('change') : T('first')}</h2>${bars(r.scores, p?.scores)}</div>
      <div class="pan"><h2>${T('past')}</h2><ul class="past">${[...rs].reverse().map(x => `<li><span>${fmt(x.at)}</span><b>${x.overall}%</b><button class="link" data-r="${x.id}" aria-label="${T('open')}: ${fmt(x.at)}">${T('open')}</button></li>`).join('')}</ul></div>
      <div class="pan next"><h2>${T('reT', { d: fmt(r.at + 30 * 864e5) })}</h2><p>${T('reP')}</p><button class="btn small" data-consult>${T('consult')}</button></div>
    </div>${demo ? '' : `<p class="danger"><button class="link" id="del">${T('del')}</button></p>`}</div></section>`;
  $$('[data-h]').forEach(b => b.onchange = () => { const h = habits(), a = new Set(h[b.dataset.day] || []); b.checked ? a.add(b.dataset.h) : a.delete(b.dataset.h); h[b.dataset.day] = [...a]; if (!demo) store.set('habits', h); });
  $$('[data-r]').forEach(b => b.onclick = () => { viewing = rs.find(x => String(x.id) === b.dataset.r).id; location.hash = 'report'; });
  if (demo) $('#off').onclick = () => { demo = false; viewing = null; dashboard(); };
  else $('#del').onclick = e => { const b = e.target; if (b.dataset.sure) { store.clear(); viewing = null; shell(); dashboard(); } else { b.dataset.sure = 1; b.textContent = T('delSure'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = T('del'); } }, 4000); } };
}

/* ---------- consultation ---------- */
function consult() {
  const d = $('#consult');
  d.innerHTML = `<form novalidate><h2 id="consult-t">${T('coT')}</h2><p>${T('coP')}</p>
    <label>${T('coN')}<input id="cn" autocomplete="name"></label><label>${T('coC')}<input id="cc"></label>
    <label>${T('coD')}<select id="cd">${ALL.map(x => `<option value="${x.id}">${X(x.name)}</option>`).join('')}</select></label>
    <label>${T('coM')}<textarea id="cm" rows="3"></textarea></label><p class="err" role="alert"></p>
    <div class="acts"><button type="button" class="btn ghost" id="cx">${T('close')}</button><button class="btn">${T('coS')}</button></div></form>`;
  $('#cx').onclick = () => d.close();
  $('form', d).onsubmit = e => {
    e.preventDefault(); const n = $('#cn').value.trim(), c = $('#cc').value.trim();
    if (!n || !c) return $('.err', d).textContent = T('coReq');
    store.set('consult', [...store.get('consult', []), { n, c, topic: $('#cd').value, m: $('#cm').value.trim(), at: Date.now() }]);
    d.innerHTML = `<h2 id="consult-t">${T('coT')}</h2><p>${T('coOk')}</p><div class="acts"><button class="btn" id="cx">${T('close')}</button></div>`; $('#cx').onclick = () => d.close(); $('#cx').focus();
  };
  d.showModal();
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-start]'); if (s) return startWith(s.dataset.start);
  if (e.target.closest('[data-consult]')) return consult();
  if (e.target.closest('#nav a')) { $('#top').classList.remove('open'); $('#burger').setAttribute('aria-expanded', false); }
  if (e.target.closest('#skip')) { e.preventDefault(); $('#main').focus(); }
  const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
});
document.addEventListener('keydown', e => { if (/^[1-5]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !$('#consult').open && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) $(`.quiz [data-a="${e.key - 1}"]`)?.click(); });

/* ---------- routing ---------- */
const VIEWS = { audit, report, dashboard };
function route(jump = true) {
  clearTimeout(timer);
  const h = location.hash.slice(1), v = VIEWS[h];
  still = null; shell(); document.body.dataset.view = v ? h : 'home';
  (v || home)(); direct();
  if (!jump) return;
  const t = !v && h && h !== 'home' && document.getElementById(h);
  t ? t.scrollIntoView() : scrollTo(0, 0);
}
addEventListener('hashchange', () => route());
$('#intro p').innerHTML = T('motto').split(' • ').map(w => `<span>${w}</span>`).join('');
route();
setTimeout(lift, 6000);
