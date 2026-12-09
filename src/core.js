/* MAP Journey Designer · core: state, RACI logic, routing, shell */
'use strict';

const KEY = 'mapjd-app-v4';
let S;
try { S = JSON.parse((localStorage.getItem(KEY) || "null").replace(/MAP Ops|Marketing Operations/g, "Marketing Ops").replace(/Compliance and Legal/g, "Compliance & Legal")); } catch (e) { S = null; }
if (!S || S.v !== 4) S = seedState();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (typeof SYNC !== 'undefined') SYNC.changed(); };

/* ---------- helpers ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
const uid = () => Math.random().toString(36).slice(2, 9);
const now = () => new Date().toLocaleString([], {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'});
const clone = o => JSON.parse(JSON.stringify(o));
function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }

const ICON = {
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  building:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', arrow:'<path d="M5 12h14M12 5l7 7-7 7"/>', back:'<path d="M19 12H5M12 19l-7-7 7-7"/>',
  eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  refresh:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  bolt:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>', shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  book:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>', pin:'<path d="M12 17v5M9 10.76V6h6v4.76l2 2.24v2H7v-2z"/><path d="M8 2h8"/>',
  bookmark:'<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>', lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/>', target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  gauge:'<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>', mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  megaphone:'<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>', share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>', phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', check:'<path d="M20 6 9 17l-5-5"/>'
};
const ic = (n, s = 14) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[n] || ''}</svg>`;

/* Title case for titles: main words capitalized, short joining words lower case unless first,
   words that already have capitals (the advisor account, SRG, AEP) left as they are. */
const SMALL_WORDS = new Set(['a','an','the','and','or','but','for','nor','on','at','to','by','of','in','with','as','vs','per','from','into']);
function tc(s){
  return String(s == null ? '' : s).split(/(\s+)/).map((w, i, arr) => {
    if (/^\s+$/.test(w) || !w) return w;
    const first = i === 0 || /[:·—]$/.test((arr[i - 2] || ''));
    if (/[A-Z]/.test(w.slice(1)) || /^[A-Z0-9]/.test(w) && w === w.toUpperCase()) return w;
    if (!first && SMALL_WORDS.has(w.toLowerCase())) return w.toLowerCase();
    return w.split('-').map(p => p ? p[0].toUpperCase() + p.slice(1) : p).join('-');
  }).join('');
}

/* ---------- journeys ---------- */
const allJourneys = () => [...Object.values(JOURNEYS), ...Object.values(S.custom || {})];
const J = id => JOURNEYS[id] || (S.custom || {})[id] || JOURNEYS.u2k;
const audOf = () => S.aud;
const AL = a => AUD_LABEL[a] || a;

function jv(jid, aud){
  aud = aud || S.aud; S.jv = S.jv || {};
  const k = jid + ':' + aud;
  if (!S.jv[k]) {
    const j = J(jid); const custom = !!j.custom;
    const steps = {}; SETUP_STEPS.forEach((s, i) => steps[s.n] = {status: 'notyet', checks: s.complete.map(() => false)});
    const nodes = {}; FLOW.nodes.forEach(n => { const base = (j.nodes || {})[n.id] || {}; nodes[n.id] = {status: 'notyet'}; });
    S.jv[k] = {steps, nodes, selStep:1, selNode:'n2', clash: clone(j.clash), cap: j.cap, assets: clone(j.assets), build: custom ? 0 : 2,
      measures: j.measures.map(() => true), enters: j.enters, leaves: j.leaves, keptOut: j.keptOut, target: j.target || '', source: j.source || '', segs: clone(j.segDefault || j.segments || []), pop:false, saved:null};
  }
  const v = S.jv[k];
  if (v.target == null) { const j = J(jid); Object.assign(v, {target: j.target || '', source: j.source || '', segs: clone(j.segDefault || j.segments || []), enters: j.enters, leaves: j.leaves, keptOut: j.keptOut}); }
  return S.jv[k];
}
function nodeText(jid, nid, aud){
  aud = aud || S.aud; const j = J(jid); const v = jv(jid, aud); const a = (j.aud || {})[aud] || {};
  const base = (j.nodes || {})[nid] || {};
  const t = v.nodes[nid].t || a[nid] || base.t || '';
  const d = v.nodes[nid].d || a[nid + 'd'] || base.d || '';
  return {t: tc(t), d, kind: base.kind || 'Push', tag: base.tag || NODE_META[nid].tag};
}

/* ---------- brief ---------- */
function brief(jid, aud){
  aud = aud || S.aud; S.briefs = S.briefs || {};
  const k = jid + ':' + aud;
  if (!S.briefs[k] || S.briefs[k].v !== 3) {
    const j = J(jid); const st = BRIEF_START[j.from || jid]; const sec = {};
    const cu = j.custom ? {goal: j.setup.goal, success: j.setup.measures, entry: j.enters, exit: j.leaves, overlaps: j.setup.rules, content: j.setup.content, channels: j.setup.channels, sales: j.setup.sales} : {};
    BRIEF_SECTIONS.forEach(x => { const text = (st ? st[x.k] : cu[x.k]) || ''; sec[x.k] = {text, status: !text ? 'fill' : st && st.ai_drafted.includes(x.k) ? 'ai' : 'done'}; });
    S.briefs[k] = {v:3, kind: st ? st.kind : (j.briefKind || 'push'), bgoal: st ? st.bgoal : (j.setup.goal || ''), status:'Draft', sec, wf:'', launch:'', draft: 1, savedAt: null, snap: null};
    S.briefs[k].snap = clone(Object.assign({}, S.briefs[k], {snap:null}));
  }
  return S.briefs[k];
}
const briefKind = b => BRIEF_KINDS.find(x => x.id === b.kind) || BRIEF_KINDS[1];
function briefProgress(b){
  let need = 0, done = 0, ai = 0;
  BRIEF_SECTIONS.forEach(s => { if (briefNeed(b.kind, s) === 'none') return; need++; const st = b.sec[s.k].status; if (st === 'done') done++; if (st === 'ai') ai++; });
  return {need, done, ai};
}

/* ---------- RACI ---------- */
const rowDef = key => { const [t, i] = key.split('-'); return RACI[t].rows[+i - 1]; };
const rowLabel = key => { const [t, i] = key.split('-'); return (t === 'r1' ? 'RACI 1' : 'RACI 2') + ' · row ' + i; };
const rowShort = key => { const [t, i] = key.split('-'); return (t === 'r1' ? '1.' : '2.') + i; };
const allRows = () => [...RACI.r1.rows.map((r, i) => 'r1-' + (i + 1)), ...RACI.r2.rows.map((r, i) => 'r2-' + (i + 1))];

function applyChange(letters, ch){
  const L = letters.slice(); const was = {};
  if (ch && ch.exact) {
    TEAMS.forEach((tm, i) => { const r = (ch.does || []).includes(tm); const v = ch.decides === tm ? (r ? 'A/R' : 'A') : r ? 'R' : (ch.say || []).includes(tm) ? 'C' : (ch.inf || []).includes(tm) ? 'I' : '';
      if ((L[i] || '') !== v) { was[i] = L[i]; L[i] = v; } });
    return {L, was};
  }
  if (!ch || !ch.decides) return {L, was};
  const ni = TEAMS.indexOf(ch.decides); const oi = L.findIndex((x, i) => i < TEAMS.length && /A/.test(x));
  if (ni < 0 || ni === oi) return {L, was};
  if (oi >= 0) { was[oi] = L[oi]; L[oi] = 'R'; }
  was[ni] = L[ni]; L[ni] = 'A';
  if (ch.does) {
    TEAMS.forEach((tm, i) => {
      if (i === ni) return;
      const inDoes = ch.does.includes(tm);
      if (inDoes && !/R/.test(L[i])) { if (!(i in was)) was[i] = L[i]; L[i] = 'R'; }
      if (!inDoes && L[i] === 'R') { if (!(i in was)) was[i] = L[i]; L[i] = 'C'; }
    });
  }
  Object.keys(was).forEach(i => { if (was[i] === L[i]) delete was[i]; });
  return {L, was};
}
/* letters for a row. mode 'aud' applies forum + that audience's challenge; mode 'room' applies forum only */
function letters(key, aud){
  const def = rowDef(key); let L = def.l.slice(); let was = {}; let by = {};
  const f = S.forum[key];
  if (f && f.mode === 'rule' && f.decides) { const r = applyChange(L, {decides:f.decides, does:f.does}); L = r.L; Object.assign(was, r.was); Object.keys(r.was).forEach(i => by[i] = 'forum'); }
  if (aud) {
    const e = (S.raci[aud] || {})[key];
    if (e && e.state === 'challenged' && !(f && f.mode === 'rule')) { const r = applyChange(L, e); L = r.L; Object.keys(r.was).forEach(i => { if (!(i in was)) was[i] = r.was[i]; by[i] = 'aud'; }); }
  }
  return {L, was, by, dec8: def.dec8 || {}};
}
function who(key, aud){
  const {L} = letters(key, aud === undefined ? S.aud : aud);
  const o = {decides:'', does:[], say:[], informed:[], ai: L[TEAMS.length]};
  TEAMS.forEach((t, i) => { const x = L[i]; if (/A/.test(x)) o.decides = t; if (/R/.test(x) && !/A/.test(x)) o.does.push(t); if (x === 'A/R') o.does.unshift(t + ' (decides)'); if (x === 'C') o.say.push(t); if (x === 'I') o.informed.push(t); });
  o.does = o.does.filter(d => !/\(decides\)/.test(d));
  return o;
}
function rowStatus(key){
  const f = S.forum[key];
  if (f && f.mode === 'rule') return {t: f.decides ? 'Changed by the forum' : 'Ruled by the forum', c:'st-forum'};
  if (f && f.mode === 'park') return {t:'Parked · Day 2', c:'st-parked'};
  if (f && f.mode === 'data') return {t:'Needs data first', c:'st-parked'};
  const es = AUDS.map(a => (S.raci[a] || {})[key]).filter(Boolean);
  if (!es.length) return {t:'Not yet discussed', c:'st-notyet'};
  const ag = es.filter(e => e.state === 'agreed').length; const ch = es.filter(e => e.state === 'challenged');
  const decs = new Set(ch.map(e => e.decides));
  if (!ch.length) return ag === 3 ? {t:'Agreed by all teams', c:'st-agreed'} : {t:`Agreed, ${ag} of 3`, c:'st-agreed'};
  if (decs.size > 1) return {t:'Split · to forum', c:'st-split', split:true};
  if (ch.length === 3) return {t:'Changed by all teams', c:'st-changed'};
  if (ag) return {t:`${ag} of 3 agree · to forum`, c:'st-split', split:true};
  return {t:'Challenged', c:'st-challenged', split:true};
}
const STATUS_LABEL = {agreed:'Agreed', challenged:'Challenged', notyet:'Not yet', changed:'Changed'};
const badge = st => `<span class="badge st-${st}">${STATUS_LABEL[st] || st}</span>`;

function whoHTML(w, opts){
  opts = opts || {};
  const p = (cls, lab, arr) => arr.length ? `<div class="muted" style="padding-top:3px">${lab}</div><div>${arr.map(x => `<span class="wp ${cls}">${esc(x)}</span>`).join('')}</div>` : '';
  return `<div class="who">${p('dec', 'Decides', [w.decides].filter(Boolean))}${p('does', 'Does the work', w.does)}${p('say', 'Has a say', opts.short ? w.say.slice(0, 3) : w.say)}${opts.inf && w.informed.length ? `<div class="muted">Kept informed</div><div style="font-size:13px;line-height:19px">${esc(w.informed.join(', '))}</div>` : ''}</div>`;
}
function whoMini(w){
  return `<div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start">
    ${w.decides ? `<span class="wp dec"><i>Decides</i> ${esc(w.decides)}</span>` : ''}
    ${w.does[0] ? `<span class="wp does"><i>Does</i> ${esc(w.does[0])}</span>` : ''}
    ${w.say[0] ? `<span class="wp say"><i>Has a say</i> ${esc(w.say[0])}</span>` : ''}</div>`;
}

/* ---------- decisions ---------- */
function record(o){
  const d = Object.assign({id: uid(), ms: Date.now(), at: now(), aud: S.aud, j: J(S.cur).name, screen: ''}, o);
  S.dec.unshift(d); save(); updateCount(); return d;
}
function updateCount(){ $$('[data-count]').forEach(e => e.textContent = S.dec.filter(d => !d.sample).length + ' saved'); }
function agreeRow(key, ctx){
  S.raci[S.aud][key] = {state:'agreed'};
  record({screen: ctx.screen, what: (ctx.what ? ctx.what + ' · ' : '') + rowLabel(key) + ' · ' + rowDef(key).t, choice: 'Agree: ' + who(key).decides + ' decides', type:'RACI agree', row:key});
}

/* ---------- routing ---------- */
let R = {name:'home', p:[]};
function parse(){
  const h = (location.hash || '#/home').replace(/^#\/?/, '');
  const legacy = {CheckIn:'home', SetUp:'setup/u2k', SetUpEvent:'setup/event', SetUpSales:'setup/sales', Brief:'brief/u2k', BriefEvent:'brief/event', BriefSales:'brief/sales', Journey:'journey/u2k', JourneyEvent:'journey/event', JourneySales:'journey/sales', Output:'decided', Compare:'compare', RunTune:'run', AI:'ai', Readout:'readout', StressTest:'overlaps', SetUpCreate:'create'};
  const parts = (legacy[h] || h).split('/').filter(Boolean);
  return {name: parts[0] || 'home', p: parts.slice(1)};
}
function go(path){ if (('#/' + path) === location.hash) render(); else location.hash = '#/' + path; }

const PAGES = {};      // name -> {w, render(p), after?(p)}
let regions = {};
function region(name, fn){ regions[name] = fn; return `<div data-region="${name}">${fn()}</div>`; }
function refresh(...names){ names.forEach(n => { const el = $(`[data-region="${n}"]`); if (el && regions[n]) el.innerHTML = regions[n](); }); fit(); }

function render(keepScroll){
  closeMenus();
  R = parse();
  const pg = PAGES[R.name] || PAGES.home;
  if (pg.journey && R.p[0]) S.cur = R.p[0];
  S.aud = audOfJ(S.cur);
  if (pg.journey && !R.p[0]) { go(R.name + '/' + S.cur); return; }
  regions = {};
  const y = window.scrollY;
  const app = $('#app');
  app.innerHTML = `<div class="sc" style="width:${pg.w}px">${pg.render(R.p)}</div>`;
  document.title = 'MAP Journey Designer · ' + (typeof pg.title === 'function' ? pg.title(R.p) : pg.title);
  hydrateImgs(app);
  if (pg.after) pg.after(R.p);
  updateCount(); fit();
  window.scrollTo(0, keepScroll ? y : 0);
}
function rerender(){ render(true); }
function fit(){
  const sc = $('#app .sc'); if (!sc) return;
  const w = parseFloat(sc.style.width); const s = Math.min(1, window.innerWidth / w);
  sc.style.transform = 'scale(' + s + ')';
  sc.style.marginLeft = Math.max(0, (window.innerWidth - w) / 2) + 'px';
  $('#app').style.height = (sc.scrollHeight * s) + 'px';
  fitModal();
}
window.addEventListener('hashchange', () => render());
window.addEventListener('resize', fit);

/* ---------- header ---------- */
function header(active, opts){
  opts = opts || {};
  const j = J(S.cur);
  return `<div class="hdr" style="${opts.w ? 'width:' + opts.w + 'px' : ''}">
    <span class="brand" data-go="home"><span class="logo"><img data-logo alt="Capital Group logo"></span><b>MAP Journey Designer</b></span>
    <nav class="nav">
      <span class="grp"><span>DESIGN</span><a href="#/pick" class="${active === 'pick' ? 'on' : ''}">1 Pick</a><a href="#/setup/${j.id}" class="${active === 'setup' ? 'on' : ''}">2 Set it up</a><a href="#/journey/${j.id}" class="${active === 'journey' ? 'on' : ''}">3 Flow</a><a href="#/output/${j.id}" class="${active === 'output' ? 'on' : ''}">4 Our journey</a></span>
      <a href="#/run" class="${active === 'run' ? 'on' : ''}">Run and tune<span class="ex">EXAMPLE</span></a>
      <a href="#/decided" class="${active === 'decided' ? 'on' : ''}">What we decided</a>
    </nav>
    <div class="hright">
      <button class="hbtn" data-modal="Terms">${ic('book')}Terms</button>
      <button class="hbtn" data-modal="Parking">${ic('pin')}Parking lot / Questions</button>
      ${active === 'ai' ? `<a class="hbtn ai" href="#/ai">✦ AI agents</a>` : `<a class="hbtn" href="#/decided">${ic('bookmark')}<span data-count>0 saved</span></a>`}
      ${typeof SYNC !== 'undefined' ? SYNC.pill() : ''}
      <span class="audpill team"><button data-act="openTeam" title="See who is on this audience team">${ic('users', 13)}${esc((AUD_SHORT[S.aud] || AL(S.aud)) + ' audience team')}</button></span>
    </div></div>`;
}
function closeMenus(){ $$('.audmenu').forEach(m => m.remove()); }

/* ---------- modal + drawer ---------- */
let MODAL = null;
function openModal(name, opts){
  MODAL = {name, opts: opts || {}};
  const m = $('#modal'); const def = MODALS[name]; if (!def) return;
  m.innerHTML = `<div class="bd" data-act="closeModal"></div><div class="mscroll"><div class="mwrap" style="width:${def.w}px"><div class="mbox" style="width:${def.w}px">${def.noX ? '' : '<button class="mx" data-act="closeModal" aria-label="Close">×</button>'}<div class="mbody">${def.render(MODAL.opts)}</div></div></div></div>`;
  m.classList.add('on'); document.body.style.overflow = 'hidden';
  $('.mscroll', m).addEventListener('click', e => { if (e.target.classList.contains('mscroll') || e.target.classList.contains('mwrap')) closeModal(); });
  if (def.after) def.after(MODAL.opts);
  hydrateImgs(m); fitModal();
}
function rerenderModal(){ if (!MODAL) return; const def = MODALS[MODAL.name]; const b = $('#modal .mbody'); const sc = $('#modal .mscroll').scrollTop; b.innerHTML = def.render(MODAL.opts); if (def.after) def.after(MODAL.opts); hydrateImgs(b); fitModal(); $('#modal .mscroll').scrollTop = sc; }
function closeModal(){ MODAL = null; const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; document.body.style.overflow = ''; }
function fitModal(){
  const w = $('#modal .mwrap'); if (!w) return;
  const W = parseFloat(w.style.width) + 40; const s = Math.min(1, window.innerWidth / W);
  w.style.transform = `translateX(-50%) scale(${s})`;
  w.style.marginBottom = (-(1 - s) * w.offsetHeight) + 'px';
}
const MODALS = {};

/* ---------- images ---------- */
function hydrateImgs(root){
  $$('img[data-logo]', root).forEach(i => i.src = IMG['/_blob/626268f5c33b04dfc6e2d25c667cc23e']);
  $$('img[data-img]', root).forEach(i => i.src = IMG[i.getAttribute('data-img')]);
}

/* ---------- downloads ---------- */
function download(name, content, type){
  const blob = new Blob([content], {type: type || 'text/plain'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast('Downloaded ' + name);
}

/* ---------- actions (event delegation) ---------- */
const ACT = {};
document.addEventListener('click', e => {
  if (e.target.closest('input,select,textarea,option,label') && !(e.target.dataset && e.target.dataset.act)) return;
  const t = e.target.closest('[data-act],[data-go],[data-modal],[data-see],a[href^="#"]');
  if (!t) { closeMenus(); return; }
  if (t.dataset.act) { e.preventDefault(); const f = ACT[t.dataset.act]; if (f) f(t, e); else console.warn('no action', t.dataset.act); return; }
  if (t.dataset.go) { e.preventDefault(); closeModal(); go(t.dataset.go); return; }
  if (t.dataset.modal) { e.preventDefault(); openModal(t.dataset.modal, Object.assign({}, t.dataset)); return; }
  if (t.dataset.see) { e.preventDefault(); openModal('See', {id: t.dataset.see}); return; }
  if (t.tagName === 'A') {
    const h = t.getAttribute('href');
    if (/^#\//.test(h)) { if (MODAL) closeModal(); closeDrawer(); return; }
    const id = h.slice(1);
    // links inside lifted screens use the original page ids
    if (/^See/.test(id) && id !== 'SetUp') { e.preventDefault(); openModal('See', {id}); return; }
    if (id === 'Terms') { e.preventDefault(); openModal('Terms'); return; }
    if (id === 'ParkingLot') { e.preventDefault(); openModal('Parking'); return; }
    if (id === 'Challenge') { e.preventDefault(); return; }
    e.preventDefault();
    if (t.closest('#modal')) { const tx = t.textContent.trim(); if (!tx || tx === '×') { closeModal(); return; } }
    closeModal(); location.hash = h;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#drawer.on')) closeDrawer(); else if (MODAL) closeModal(); } });

ACT.closeModal = () => closeModal();
ACT.audMenu = (t) => {
  if ($('.audmenu')) { closeMenus(); return; }
  const m = document.createElement('div'); m.className = 'audmenu';
  m.innerHTML = `<div class="lbl">YOUR TABLE'S AUDIENCE</div>` + AUDS.map(a => `<button data-act="setAud" data-aud="${a}" class="${a === S.aud ? 'on' : ''}">${esc(AL(a))}</button>`).join('');
  t.parentElement.appendChild(m);
};
ACT.setAud = (t) => {
  S.aud = t.dataset.aud; save(); closeMenus();
  toast(teamName(S.aud));
  if (t.dataset.to) go(t.dataset.to); else rerender();
};

/* ---------- challenge drawer ---------- */
let CH = null;
function openChallenge(o){
  const cur = who(o.row); const e = (S.raci[S.aud] || {})[o.row];
  CH = Object.assign({}, o, {orig: who(o.row, null).decides, decides: e && e.state === 'challenged' ? e.decides : '', does: e && e.does ? e.does.slice() : cur.does.slice(), reason: e && e.reason || '', note: e && e.note || '', forum: false, adding:false});
  $('#drawer').innerHTML = challengeHTML(); $('#drawer').classList.add('on'); $('#drawerbd').classList.add('on');
}
function closeDrawer(){ $('#drawer').classList.remove('on'); $('#drawerbd').classList.remove('on'); CH = null; }
function challengeHTML(){
  const def = rowDef(CH.row); const orig = CH.orig;
  const dec = CH.decides || orig;
  const moved = CH.decides && CH.decides !== orig;
  const doesList = CH.does.filter(t => t !== dec);
  const doesShow = moved && !doesList.includes(orig) ? [...doesList, orig] : doesList;
  const ok = !!CH.decides && CH.decides !== orig;
  return `<div style="padding:24px">
   <div class="card" style="padding:20px 20px 16px">
    <a class="lnk green" data-act="closeDrawer">${ic('back', 12)} Back to ${esc(CH.back || 'the step')}</a>
    <div style="font-size:21px;font-weight:700;color:#0B2E59;margin:6px 0 6px">Challenge who decides</div>
    <div class="small muted" style="font-size:13px;line-height:19px">${CH.screen === 'Set it up' ? `Proposed to decide ${esc(def.t.toLowerCase())}:` : `Proposed in the starting RACI (${rowShort(CH.row)}, ${esc(def.t.toLowerCase())}):`} ${moved ? `<s>${esc(orig)}</s>` : `<b>${esc(orig)}</b>`}. Pick the one team your table thinks should make the call.</div>
    <div class="lbl" style="margin:16px 0 8px">Decides · one team only</div>
    <div class="chips">${TEAMS.map(t => `<span class="chip round sm ${t === CH.decides ? 'on' : ''} ${t === orig && !CH.decides ? 'was' : ''} ${t === orig && CH.decides ? 'was' : ''}" data-act="chDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>
    <div class="small" style="margin-top:8px;font-weight:600;color:${ok ? '#1D6B4F' : '#5B6472'}">${ok ? 'One team decides: check passed' : 'Pick a team other than the proposed one, or go back and agree.'}</div>
    <div class="lbl" style="margin:16px 0 8px">Does the work</div>
    <div class="chips">${doesShow.map(t => `<span class="chip round sm" style="background:${t === orig && moved ? '#DCEBFA' : '#E8ECF2'};border-color:transparent;font-weight:600;color:#0B2E59">${esc(t)}${t === orig && moved ? ' · moved from decides' : ''} <span data-act="chDoesRm" data-v="${esc(t)}" style="margin-left:4px;opacity:.6">×</span></span>`).join('')}
      ${CH.adding ? `<select class="sel" style="width:auto;font-size:12px;padding:4px 8px" data-act-change="chDoesAdd"><option value="">Pick a team…</option>${TEAMS.filter(t => !doesShow.includes(t) && t !== dec).map(t => `<option>${esc(t)}</option>`).join('')}</select>` : `<span class="chip round sm was" data-act="chAdding">Add a team</span>`}</div>
    <div class="lbl" style="margin:16px 0 8px">Why · pick one</div>
    <div class="chips">${REASONS.map(r => `<span class="chip sm ${r === CH.reason ? 'on' : ''}" style="${r === CH.reason ? 'background:#FDF1D8;color:#7A4F00;border-color:#FDF1D8' : ''}" data-act="chReason" data-v="${esc(r)}">${esc(r)}</span>`).join('')}</div>
    <textarea class="ta" style="margin-top:10px;min-height:56px;background:#F4F6F9;border-color:#F4F6F9" placeholder='One line, optional: "Once the data is in AEP, the platform team answers for it."' data-ch="note">${esc(CH.note)}</textarea>
    <div class="card" style="margin-top:14px;padding:14px;display:flex;gap:12px;align-items:center">
      <button class="toggle ${CH.forum ? 'on' : ''}" data-act="chForum" aria-label="Send to the leadership forum"></button>
      <div style="font-size:13px;line-height:19px"><b style="color:#0B2E59">Can't agree at the table?</b> Send it to the leadership forum for the compare block.</div>
    </div>
    <div class="row" style="margin-top:16px"><button class="btn lg" style="flex:1" data-act="chSave" ${ok ? '' : 'disabled'}>Save challenge as a decision</button><button class="btn ghost lg" data-act="closeDrawer">Cancel</button></div>
    ${CH.screen === 'Set it up' ? '' : `    <div class="hr" style="margin-top:28px"></div>
    <div class="lbl">How it lands in the RACI (output only)</div>
    <div style="font-size:13px;line-height:20px;margin-top:6px">${rowLabel(CH.row)} · ${esc(def.t)}<br>Proposed A: ${esc(orig)} → ${AL(S.aud)}: ${esc(CH.decides || '—')}<br>Reason: ${esc((CH.reason || '—').toLowerCase())} · Status: <b style="color:#7A4F00">${CH.forum ? 'Sent to the forum' : 'Challenged'}</b></div>
    <div class="small muted" style="margin-top:6px">Plain words in the room. Alpha converts to A, R and C in the output.</div>`}
   </div></div>`;
}
const chRe = () => { const sc = $('#drawer').scrollTop; $('#drawer').innerHTML = challengeHTML(); $('#drawer').scrollTop = sc; };
ACT.closeDrawer = () => closeDrawer();
ACT.chDec = t => { CH.decides = t.dataset.v === CH.orig ? '' : t.dataset.v; chRe(); };
ACT.chDoesRm = t => { CH.does = CH.does.filter(x => x !== t.dataset.v); chRe(); };
ACT.chAdding = () => { CH.adding = true; chRe(); };
ACT.chReason = t => { CH.reason = CH.reason === t.dataset.v ? '' : t.dataset.v; chRe(); };
ACT.chForum = () => { CH.forum = !CH.forum; chRe(); };
ACT.chSave = () => {
  const dec = CH.decides; const does = CH.does.filter(t => t !== dec); if (CH.orig !== dec && !does.includes(CH.orig)) does.push(CH.orig);
  S.raci[S.aud][CH.row] = {state:'challenged', decides: dec, does, reason: CH.reason, note: CH.note, forum: CH.forum};
  if (CH.forum && !S.forum[CH.row]) S.forum[CH.row] = {mode:'sent'};
  if (CH.onSave) CH.onSave();
  record({screen: CH.screen || 'Challenge', what: (CH.what ? CH.what + ' · ' : '') + rowLabel(CH.row) + ' · ' + rowDef(CH.row).t, choice: `Challenge: ${dec} decides (was ${CH.orig})${CH.reason ? ' · ' + CH.reason.toLowerCase() : ''}${CH.forum ? ' · sent to forum' : ''}`, type: 'RACI challenge', row: CH.row, note: CH.note});
  save(); closeDrawer(); toast(CH && CH.forum ? 'Challenge saved and sent to the forum' : 'Challenge saved to What we decided'); rerender(); if (MODAL) rerenderModal();
};
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.ch === 'note' && CH) { CH.note = t.value; return; }
  if (t.dataset.bind) { setBind(t.dataset.bind, t.type === 'checkbox' ? t.checked : t.value); if (t.dataset.live) refresh(...t.dataset.live.split(',')); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.actChange) { const f = ACT[t.dataset.actChange]; if (f) f(t, e); return; }
  if (t.dataset.bind && (t.tagName === 'SELECT' || t.type === 'date' || t.type === 'checkbox')) { setBind(t.dataset.bind, t.type === 'checkbox' ? t.checked : t.value); if (t.dataset.live) refresh(...t.dataset.live.split(',')); if (t.dataset.rr) rerender(); }
});
ACT.chDoesAdd = t => { if (t.value) CH.does.push(t.value); CH.adding = false; chRe(); };

/* binding: "brief:<jid>:sec.business.text" style paths resolved by BIND roots */
const BIND = {
  brief: (jid) => brief(jid), jv: (jid) => jv(jid), S: () => S, create: () => S.draftCreate
};
function setBind(path, val){
  const [root, arg, p] = path.split('|'); const obj = BIND[root](arg);
  const keys = p.split('.'); let o = obj; for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
  o[keys[keys.length - 1]] = val;
  if (BIND_HOOK[root]) BIND_HOOK[root](arg, p, val);
  save();
}
const BIND_HOOK = {};
