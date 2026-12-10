/* MAP Journey Designer · design your own journey.
   Teams pick the journey on the home page. The journey page has 1 Set it up (who it is for, tailor it, the set-up
   steps) · 2 The always-on journey (edit, add and move stages and steps) · 3 Outputs: the journey and its roles. */
'use strict';

/* ---------- what we know, as drop-down options ---------- */
const capF = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const uniq = a => [...new Set(a.filter(Boolean))];
const KNOWN = (() => {
  const k = {steps:{}, byJ:{}, person:[], work:[], sin:[], out:[], ai:[], br:[], ch:[], start:[], exits:[], setupWork:{S1:[], S2:[], S3:[], S4:[]}};
  Object.entries(JSPEC).forEach(([jid, sp]) => {
    k.byJ[jid] = [];
    sp.steps.map(mkStep).forEach(s => { if (!k.steps[s.t]) { k.steps[s.t] = s; k.byJ[jid].push(s.t); }
      ['person', 'work', 'sin', 'out', 'ai', 'br'].forEach(f => k[f].push(s[f])); s.ch.split(/,\s*/).forEach(c => k.ch.push(capF(c))); });
    k.start.push(sp.start); k.exits.push(...sp.exits); sp.channels.split(/,\s*/).forEach(c => k.ch.push(capF(c)));
    Object.keys(k.setupWork).forEach(id => k.setupWork[id].push(sp.setup[id]));
  });
  k.start.push('A person registers or subscribes', 'A person attends an event or webinar', 'A person opens or downloads content', 'The decision engine selects the person (future)');
  k.exits.push('The person books a meeting', 'The person becomes a client', 'The person opts out');
  ['person', 'work', 'sin', 'out', 'ai', 'br', 'ch', 'start', 'exits'].forEach(f => k[f] = uniq(k[f]));
  Object.keys(k.setupWork).forEach(id => k.setupWork[id] = uniq(k.setupWork[id]));
  k.stageNames = uniq([...STAGE_LIST.slice(1).map(g => g.t), 'Onboard', 'Retain and grow', 'Re-engage', 'Service and educate']);
  return k;
})();
const TOPICS = ['A product or market theme (to be decided)', 'Market outlook', 'Retirement', 'Portfolio construction', 'A flagship annual conference', 'A webinar series', 'A recent sales conversation'];
const TYPE_OPTS = ['Pull', 'Push', 'Pull, then push', 'Individualized (future)'];
const PICK_MEASURES = {u2k:['unknown-to-known rate', 'qualified leads accepted by Sales', 'stage progression and time to stage'], event:['engagement depth', 'meetings booked', 'client retention'], sales:['Sales follow-up time', 'meetings booked', 'flows and sales influenced']};
const STAGE_COLORS = ['#8A5A00', '#3A4352', '#A3195B', '#0F7D8C', '#5B3591'];

/* A select with "Other: write your own". Values not in the list show as their own option. */
const OTHER = new Set();
function selBox(o){
  // o: {v, opts (array, or {group: [...]}), act, txt, f, key, none, lab, attrs}
  const v = o.v || ''; const k = o.key + '|' + o.f; const other = OTHER.has(k);
  const groups = Array.isArray(o.opts) ? {'': o.opts} : o.opts; const all = Object.values(groups).flat();
  const opt = x => `<option ${x === v && !other ? 'selected' : ''}>${esc(x)}</option>`;
  return `<label class="field"><span class="lbl">${o.lab}</span><select class="sel" data-act-change="${o.act}" data-f="${o.f}" ${o.attrs || ''}>
    <option value="">${esc(o.none || 'Choose…')}</option>${v && !all.includes(v) ? `<option ${other ? '' : 'selected'}>${esc(v)}</option>` : ''}
    ${Object.entries(groups).map(([g, a]) => g ? `<optgroup label="${esc(g)}">${a.map(opt).join('')}</optgroup>` : a.map(opt).join('')).join('')}
    <option value="__other" ${other ? 'selected' : ''}>Other: write your own…</option></select>
    ${other ? `<textarea class="ta dz-other" style="min-height:46px" data-act-change="${o.txt}" data-f="${o.f}" placeholder="Write it for your audience">${esc(v)}</textarea>` : ''}</label>`;
}
const chipSet = (act, f, opts, on, extra) => `<div class="chips">${uniq([...opts, ...(on || [])]).map(x => `<span class="chip sm ${(on || []).includes(x) ? 'on' : ''}" data-act="${act}" data-f="${f}" data-v="${esc(x)}" ${extra || ''}>${esc(x)}</span>`).join('')}</div>`;

/* ---------- journey state ---------- */
const jspec = jid => { const j = J(jid); return JSPEC[jid] || JSPEC[j.from] || SKELETON; };
const defaultStages = () => STAGE_LIST.slice(1).map(g => ({id: g.n, t: g.t, sub: g.sub, c: g.c, rows: RUN_STAGE[g.n].rows.slice(), covers: RUN_STAGE[g.n].covers, dec: RUN_STAGE[g.n].dec}));
function proposedSteps(jid){
  const sp = jspec(jid);
  const setup = SETUP4.map(s => ({id:s.id, ph:'setup', st:0, t:s.t, ty:'', person:'', work:(sp.setup || {})[s.id] || '', sin:'', out:'', ch:'', dec:s.dec, does:s.does.slice(), say:s.say.slice(), raci:s.rows.slice(), ai:'', mc:'', mm:'', tag:'', br:''}));
  const run = sp.steps.map(mkStep);
  return [...setup, ...run].map(s => Object.assign(s, {key: s.ph === 'setup' ? s.id : 'r' + s.id, status:'proposed'}));
}
function jx(jid){
  S.jx = S.jx || {};
  if (!S.jx[jid] || S.jx[jid].v !== 1) S.jx[jid] = {v:1, steps: proposedSteps(jid), sel:null, saved:null, sum:{}, wi:{}, oq:''};
  const x = S.jx[jid]; if (!x.stages) x.stages = defaultStages();
  return x;
}
const jxCur = () => jx(S.cur);
const ordered = x => [...x.steps.filter(s => s.ph === 'setup'), ...x.stages.flatMap(g => x.steps.filter(s => s.st === g.id))];
const jxStep = key => jxCur().steps.find(s => s.key === key);
const stageOf = (x, id) => x.stages.find(g => g.id === id);
const stageIx = (x, id) => x.stages.findIndex(g => g.id === id) + 1;
function stepNum(x, s){
  const same = x.steps.filter(y => y.st === s.st);
  return s.st === 0 ? 'Step ' + (same.indexOf(s) + 3) : stageIx(x, s.st) + '.' + (same.indexOf(s) + 1);
}
function jSum(jid){ const sp = jspec(jid); const o = jx(jid).sum || {}; const d = (f, def) => o[f] != null ? o[f] : def;
  const au = typeof audSummary === 'function' ? audSummary(jid) : '';
  return {purpose: d('purpose', sp.purpose), audience: au || d('audience', sp.audience), start: d('start', sp.start), exits: d('exits', (sp.exits || []).join('\n')),
    channels: d('channels', sp.channels), example: d('example', sp.example), type: d('type', sp.type), tags: d('tags', null), measures: d('measures', null), tagLines: sp.tags || []}; }
function jxCounts(x, ph){
  const st = x.steps.filter(s => !ph || s.ph === ph);
  return {n: st.length, conf: st.filter(s => s.status === 'confirmed').length, changed: st.filter(s => s.status === 'changed').length,
    forum: st.filter(s => s.status === 'forum').length, open: st.filter(s => s.dec === DECIDES_OPEN).length};
}

const TYPE_C = {pull:['#E3F2EA', '#1D6B4F'], push:['#DCEBFA', '#0B4F8A'], indiv:['#EFE8F7', '#5B3591']};
const typeBadge = ty => ty && JTYPES[ty] ? `<span class="dz-type" style="background:${TYPE_C[ty][0]};color:${TYPE_C[ty][1]}">${JTYPES[ty].n}</span>` : '';
const ST_LBL = {proposed:['Proposed', 'st-notyet'], changed:['Changed', 'st-changed'], confirmed:['Roles confirmed', 'st-agreed'], forum:['To forum', 'st-challenged']};
const stBadge = st => `<span class="badge ${ST_LBL[st][1]}">${ST_LBL[st][0]}</span>`;
const decChip = d => d === DECIDES_OPEN ? `<span class="wp dz-open"><i>Decides</i> Open</span>` : d ? `<span class="wp dec"><i>Decides</i> ${esc(d)}</span>` : `<span class="wp dz-open">No one decides yet</span>`;
const rowTitle = k => { try { return rowShort(k) + ' ' + rowDef(k).t; } catch (e) { return k; } };
const rowChip = k => `<span class="dz-row" title="${esc(rowTitle(k))}">${esc(rowShort(k))}</span>`;

/* ---------- a step box, in the original journey-flow style ---------- */
function nodeBox(x, s){
  const on = x.sel === s.key;
  const dec = s.dec === DECIDES_OPEN ? '<span class="fl-open">Open</span>' : esc(s.dec || 'No one yet');
  const line = s.ph === 'setup' ? s.work : (s.person && s.person !== 'No visible step' ? s.person : s.work);
  return `<div class="node fl-node ${on ? 'on' : ''} ${s.added ? 'added' : ''}" data-act="jxSel" data-k="${esc(s.key)}" role="button" tabindex="0">
    <div class="bd"><span class="fl-num">${esc(stepNum(x, s))}</span>${typeBadge(s.ty)}${s.status !== 'proposed' ? stBadge(s.status) : ''}</div>
    <b>${esc(s.t || 'New step')}</b>${line ? `<div class="fl-p">${esc(line)}</div>` : ''}
    <div class="fl-dec">Decides: ${dec}</div></div>`;
}
const stepCard = nodeBox;
function parseBranch(br){
  const m = String(br || '').match(/^(.*?\?)\s*Yes\s*→?\s*(.*?)\.?\s*No\s*→?\s*(.*)$/);
  return m ? {q: m[1], yes: m[2].replace(/\.$/, ''), no: m[3].replace(/\.$/, '')} : {q: br, yes: '', no: ''};
}

/* ---------- the editor panel ---------- */
function teamChips(field, s, list){
  return `<div class="chips">${list.map(t => `<span class="chip sm round ${(s[field] || []).includes(t) ? 'on' : ''}" data-act="jxTog" data-f="${field}" data-v="${esc(t)}" title="${esc(TEAM_NOTE[t] || '')}">${esc(t)}</span>`).join('')}</div>`;
}
const stepSel = (s, f, lab, opts, none) => selBox({v: s[f], opts, act:'jxPick', txt:'jxF', f, key: s.key, lab, none});
function stepEditorPanel(x){
  if (x.sel && x.sel.startsWith('stage:')) return stageEditorPanel(x, +x.sel.slice(6));
  const s = x.steps.find(y => y.key === x.sel);
  if (!s) return `<div class="card dz-ed"><div class="h3">Pick a step or a stage</div><div class="sub" style="margin-top:6px">Click any box in the journey to change it with the drop-downs and confirm who decides, who does the work and who has a say. Click a stage heading to rename, move or delete it. Use <b>+ Add a step</b> or <b>+ Add a stage</b> to grow the journey.</div>
    <div class="dz-key"><div class="lbl" style="margin-bottom:6px">How roles read</div>
    <div><span class="wp dec">Decides</span> One team is accountable (RACI A). Or <span class="wp dz-open">Open</span> while the room settles it.</div>
    <div><span class="wp does">Does the work</span> Responsible (R). A team that is A/R both decides and does the work.</div>
    <div><span class="wp say">Has a say</span> Consulted (C). Kept informed (I) is not shown on step cards.</div>
    <div class="small muted" style="margin-top:6px">AI agents are assistive only. A person approves. IT sits in RACI 3, not in journey set-up or running.</div></div></div>`;
  const setup = s.ph === 'setup';
  const proposed = proposedSteps(S.cur).find(p => p.key === s.key);
  const decList = [...ROLE_TEAMS.filter(t => t !== 'AI agents' && !(setup && t === 'Marketing Enablement')), DECIDES_OPEN];
  const rowsFor = setup ? RACI.r1.rows.map((r, i) => 'r1-' + (i + 1)) : RACI.r2.rows.map((r, i) => 'r2-' + (i + 1));
  const other = setup ? RACI.r2.rows.map((r, i) => 'r2-' + (i + 1)) : RACI.r1.rows.map((r, i) => 'r1-' + (i + 1));
  const sameStage = x.steps.filter(y => y.st === s.st); const si = sameStage.indexOf(s);
  const sp = jspec(S.cur); const note = s.id && ((sp.sayNote || {})[s.id] || (sp.openNote || {})[s.id]);
  const nameOpts = setup ? SETUP4.map(g => g.t) : Object.fromEntries(Object.entries(KNOWN.byJ).map(([jid, a]) => ['From ' + JOURNEYS[jid].name, a]));
  const chs = (s.ch || '').split(/,\s*/).filter(Boolean).map(capF);
  const metricOpts = s.mc && MEASURE_LIB[s.mc] ? MEASURE_LIB[s.mc] : Object.values(MEASURE_LIB).flat();
  const tagOpts = Object.fromEntries(Object.entries(OUTCOME_LIB).map(([c, a]) => [c, a.map(i => c + ': ' + i)]));
  const st = stageOf(x, s.st);
  return `<div class="card dz-ed">
    <div class="row between" style="align-items:flex-start;gap:10px"><div><div class="lbl" style="color:${setup ? STAGE_LIST[0].c : st.c}">${setup ? 'Set it up' : 'Stage ' + stageIx(x, s.st) + ' · ' + esc(st.t)} · ${esc(stepNum(x, s))}</div>
      <div class="h3" style="font-size:19px;margin-top:4px">${esc(s.t || 'Untitled step')}</div></div>${stBadge(s.status)}</div>
    <div class="dz-form">
      ${stepSel(s, 't', setup ? 'Step' : 'Step · picking a known step fills in its details', nameOpts)}
      <div class="dz-roles">
        <div class="lbl">Decides <span class="dz-h">exactly one team, or Open</span></div>
        <div class="chips">${decList.map(t => `<span class="chip sm round ${s.dec === t ? 'on' : ''} ${t === DECIDES_OPEN ? 'dz-openchip' : ''}" data-act="jxDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>
        ${setup ? '<div class="small muted" style="margin-top:4px">Marketing Enablement is never accountable for a journey.</div>' : ''}
        ${note ? `<div class="dz-note" style="margin-top:8px">${esc(note)}</div>` : ''}
        <div class="lbl" style="margin-top:12px">Does the work <span class="dz-h">R</span></div>${teamChips('does', s, ROLE_TEAMS)}
        <div class="lbl" style="margin-top:12px">Has a say <span class="dz-h">C</span></div>${teamChips('say', s, ROLE_TEAMS.filter(t => t !== 'AI agents'))}
        <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">
          ${s.dec === DECIDES_OPEN ? `<button class="btn chal ${s.status === 'forum' ? 'on' : ''}" data-act="jxForum">${s.status === 'forum' ? '✓ Sent to the forum' : 'Send to the leadership forum'}</button>`
            : `<button class="btn agree ${s.status === 'confirmed' ? 'on' : ''}" data-act="jxConfirm" ${s.dec ? '' : 'disabled'}>${ic('check', 13)} ${s.status === 'confirmed' ? 'Roles confirmed' : 'Confirm roles'}</button>`}
        </div></div>
      <button class="dz-more" data-act="edMore">${S.edMore ? '▾' : '▸'} Step details: what the person sees, signals, channels, RACI rows, AI, measure, branch</button>
      <div class="dz-moreb" ${S.edMore ? '' : 'hidden'}>      ${setup ? '' : `<div class="dz-2"><label class="field"><span class="lbl">Stage</span><select class="sel" data-act-change="jxStage">${x.stages.map((g, i) => `<option value="${g.id}" ${g.id === s.st ? 'selected' : ''}>${i + 1} ${esc(g.t)}</option>`).join('')}</select></label>
        <label class="field"><span class="lbl">Type</span><select class="sel" data-act-change="jxF" data-f="ty">${Object.keys(JTYPES).map(k => `<option value="${k}" ${s.ty === k ? 'selected' : ''}>${JTYPES[k].n}${k === 'indiv' ? ' (future)' : ''}</option>`).join('')}</select></label></div>
      ${stepSel(s, 'person', 'What the person experiences', KNOWN.person)}`}
      ${stepSel(s, 'work', setup ? 'What this journey needs here' : 'The work', setup ? uniq([...(KNOWN.setupWork[s.id] || []), ...Object.values(KNOWN.setupWork).flat()]) : KNOWN.work)}
      ${setup ? '' : `${stepSel(s, 'sin', 'Signal in', KNOWN.sin)}${stepSel(s, 'out', 'Output', KNOWN.out)}
        <div class="field"><span class="lbl">Channels · pick any</span>${chipSet('jxCh', 'ch', KNOWN.ch, chs)}</div>`}
      <div class="field"><span class="lbl">RACI rows</span><div class="dz-rowpick">${rowsFor.map(k => `<span class="dz-row pick ${s.raci.includes(k) ? 'on' : ''}" data-act="jxRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div>
        <div class="dz-rowpick" style="margin-top:4px">${other.filter(k => s.raci.includes(k)).map(k => `<span class="dz-row pick on" data-act="jxRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div>
        ${s.raci.length ? `<div class="small muted">${s.raci.map(k => esc(rowTitle(k))).join(' · ')}</div>` : ''}</div>
      ${stepSel(s, 'ai', 'AI assist (assistive only, a person approves)', KNOWN.ai, 'No AI assist')}
      ${setup ? '' : `<label class="field"><span class="lbl">Measure: KPI category</span><select class="sel" data-act-change="jxF" data-f="mc"><option value="">Pick a category</option>${Object.keys(MEASURE_LIB).map(k => `<option ${s.mc === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
        ${stepSel(s, 'mm', 'Metric', metricOpts)}
        ${stepSel(s, 'tag', 'Outcome tag', tagOpts)}
        ${stepSel(s, 'br', 'Branch (Yes/No, where one exists)', KNOWN.br, 'No branch')}`}
</div>
    </div>
    <div class="row between dz-foot">
      <div class="row" style="gap:6px">${setup ? '' : `<button class="btn ghost sm" data-act="jxMove" data-d="-1" ${si > 0 ? '' : 'disabled'} title="Move earlier in this stage">↑</button><button class="btn ghost sm" data-act="jxMove" data-d="1" ${si < sameStage.length - 1 ? '' : 'disabled'} title="Move later in this stage">↓</button>`}</div>
      <div class="row" style="gap:6px">${proposed ? `<button class="btn ghost sm" data-act="jxReset">${ic('refresh', 12)} Back to proposed</button>` : ''}<button class="btn ghost sm" data-act="jxDel">${ic('trash', 12)} Delete step</button><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div>
    </div></div>`;
}
function stageEditorPanel(x, id){
  const g = stageOf(x, id); if (!g) return '';
  const i = x.stages.indexOf(g); const n = x.steps.filter(s => s.st === id).length;
  const decOpts = uniq([...ROLE_TEAMS.filter(t => t !== 'AI agents'), DECIDES_OPEN]);
  return `<div class="card dz-ed"><div class="lbl" style="color:${g.c}">Stage ${i + 1} · ${n} step${n === 1 ? '' : 's'}</div><div class="h3" style="font-size:19px;margin-top:4px">${esc(g.t)}</div>
    <div class="dz-form">
      ${selBox({v: g.t, opts: KNOWN.stageNames, act:'stPick', txt:'stF', f:'t', key:'stage' + id, lab:'Stage name'})}
      <label class="field"><span class="lbl">Short description</span><input class="in" data-act-change="stF" data-f="sub" value="${esc(g.sub || '')}"></label>
      <label class="field"><span class="lbl">Measure for this stage</span><input class="in" data-act-change="stF" data-f="kpi" value="${esc(g.kpi != null ? g.kpi : (g.id <= 5 ? ((JOURNEYS[J(S.cur).from || S.cur] || {}).kpis || [])[g.id] || '' : ''))}" placeholder="e.g., Entries, time to first touch"></label>
      <label class="field"><span class="lbl">What happens in this stage</span><textarea class="ta" style="min-height:56px" data-act-change="stF" data-f="covers">${esc(g.covers || '')}</textarea></label>
      ${selBox({v: g.dec, opts: decOpts, act:'stPick', txt:'stF', f:'dec', key:'stage' + id, lab:'Who decides in this stage'})}
      <div class="field"><span class="lbl">RACI rows</span><div class="dz-rowpick">${RACI.r2.rows.map((r, k) => 'r2-' + (k + 1)).map(k => `<span class="dz-row pick ${g.rows.includes(k) ? 'on' : ''}" data-act="stRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div></div>
    </div>
    <div class="row between dz-foot"><div class="row" style="gap:6px"><button class="btn ghost sm" data-act="stMove" data-d="-1" ${i > 0 ? '' : 'disabled'} title="Move left">←</button><button class="btn ghost sm" data-act="stMove" data-d="1" ${i < x.stages.length - 1 ? '' : 'disabled'} title="Move right">→</button></div>
      <div class="row" style="gap:6px"><button class="btn ghost sm" data-act="stAdd" data-after="${id}">${ic('plus', 12)} Add a stage after</button><button class="btn ghost sm" data-act="stDel" ${x.stages.length > 1 ? '' : 'disabled'}>${ic('trash', 12)} Delete stage</button><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div></div></div>`;
}

function progressLine(x, ph){
  const c = jxCounts(x, ph);
  return `<div class="dz-prog"><span><b>${c.conf}</b> of ${c.n} steps with roles confirmed</span>${c.changed ? `<span><b>${c.changed}</b> changed, not confirmed yet</span>` : ''}${c.open ? `<span class="dz-o"><b>${c.open}</b> with Decides still Open</span>` : ''}${c.forum ? `<span><b>${c.forum}</b> sent to the forum</span>` : ''}<span class="muted">${x.saved ? 'Saved ' + esc(x.saved) : 'Not saved yet'}</span></div>`;
}
/* =================== THE JOURNEY PAGE: set it up · journey · outputs =================== */
const secs = () => S.secs = S.secs || {setup:true, flow:true, out:false};
function section(id, n, title, sub, body, extra){
  const open = secs()[id];
  return `<section class="sec ${open ? 'open' : ''}" id="sec-${id}"><div class="sec-h"><button class="sec-btn" data-act="secTog" data-s="${id}" aria-expanded="${open}">
      <span class="sec-burger">${ic('menu', 18)}</span><span class="sec-n">${n}</span><span class="sec-t">${title}</span><span class="sec-sub">${sub}</span><span class="sec-chev">${open ? '▾' : '▸'}</span></button>${extra || ''}</div>
    ${open ? `<div class="sec-b">${body()}</div>` : ''}</section>`;
}
ACT.secTog = t => { const o = secs(); o[t.dataset.s] = !o[t.dataset.s]; save(); rerender(); };
const openSec = (id, jid) => { secs()[id] = true; S.jump = 'sec-' + id; save(); go('journey/' + jid); };

PAGES.journey = {
  w: 1776, journey: true, title: p => 'Journey · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const x = jx(j.id);
    if (x.sel && !x.sel.startsWith('stage:') && !jxStep(x.sel)) x.sel = null;
    const o = OUTCOME[j.from || j.id];
    return header('journey') + `<div class="jw">
      <div class="row between" style="align-items:center;gap:16px"><div style="font-size:26px;font-weight:700;color:#0B2E59">${o ? `<span class="jout">Outcome ${o.n}${j.custom ? ' pattern' : ''}</span>` : ''}${esc(tc(j.name))}<span class="alwayson">● Always on</span></div>
        <div class="row" style="gap:8px"><span class="podpill">${ic('users', 13)} Owned by the ${esc(teamName(S.aud))}</span><button class="btn ghost" data-modal="Libs">${ic('book', 13)} Libraries</button><button class="btn" data-act="jxSave">Save the journey</button></div></div>
      ${region('prog', () => progressLine(jxCur()))}
      <div class="jsecs">
        ${section('setup', 1, 'Set It Up', 'Once per journey · who it is for, how you tailor it, then four set-up steps', () => region('setupboard', () => setupSection(j, jxCur())))}
        ${section('flow', 2, 'The Journey', 'Always on · click a box to change it and confirm who decides', () => flowSection(j, jxCur()))}
        ${section('out', 3, 'Outputs', 'The journey we designed and the roles we decided', () => outputSection(j, jxCur()), `<button class="btn ghost sm sec-x" data-act="outDoc">${ic('download', 12)} Download (Word)</button>`)}
      </div>
      <div class="row" style="gap:14px;justify-content:flex-end;margin-top:14px"><a class="lnk" href="#/across">Where the journeys meet</a><a class="lnk" data-act="jxResetAll">Start this journey again</a></div></div>`;
  },
  after(){ if (S.jump) { const e = document.getElementById(S.jump); S.jump = null; if (e) setTimeout(() => e.scrollIntoView({block:'start'}), 30); } }
};
PAGES.setup = {w: 1776, journey: true, title: 'Set it up', render(p){ setTimeout(() => openSec('setup', J(p[0]).id), 0); return ''; }};
PAGES.output = {w: 1776, journey: true, title: 'Outputs', render(p){ setTimeout(() => openSec('out', J(p[0]).id), 0); return ''; }};

/* ---------- 1 Set it up: steps across the top, the open step below ---------- */
function audState(jid){
  const x = jx(jid); if (x.aud) return x.aud;
  const j = J(jid); const key = JSPEC[jid] ? jid : j.from || '';
  x.aud = clone(AUD_DEFAULT[key] || {segs:[], people:[], known:[]}); return x.aud;
}
function audSummary(jid){
  const a = audState(jid); if (!a.segs.length) return '';
  return a.segs.map(id => AUD_SEG[id].n).join(', ') + (a.people.length && a.segs.some(id => AUD_SEG[id].g === 'advisor') ? '. People: ' + a.people.join(', ').toLowerCase() : '') + (a.known.length ? '. ' + (a.known.length > 1 ? 'Known and unknown visitors' : a.known[0] + 's') : '');
}
function audienceBody(j){
  const a = audState(j.id); const adv = a.segs.some(id => AUD_SEG[id].g === 'advisor');
  return `${Object.entries(AUD_GROUPS).map(([g, G]) => `<div class="au-g"><div class="au-gh"><b>${esc(G.n)}</b><span>${esc(G.d)}</span></div>
      <div class="au-segs">${G.segs.map(s => { const on = a.segs.includes(s.id); return `<button class="au-seg ${on ? 'on' : ''}" data-act="auSeg" data-v="${s.id}" aria-pressed="${on}"><span class="au-ck">${on ? '✓' : ''}</span><b>${esc(s.n)}</b><span class="au-who">${esc(s.who)}</span><span class="au-how"><i>How they buy</i> ${esc(s.how)}</span></button>`; }).join('')}</div></div>`).join('')}
    ${adv ? `<div class="au-row"><div><span class="lbl">People within the advisor segments</span>${chipSet('auTog', 'people', AUD_GROUPS.advisor.people, a.people)}</div>
      <div><span class="lbl">Known or unknown</span>${chipSet('auTog', 'known', AUD_GROUPS.advisor.known, a.known)}</div></div>` : ''}`;
}
const ssRe = () => { save(); refresh('setupboard', 'prog'); };
ACT.auSeg = t => { const a = audState(S.cur); const v = t.dataset.v; a.segs = a.segs.includes(v) ? a.segs.filter(y => y !== v) : a.segs.concat(v); a.changed = true; ssRe(); };
ACT.auTog = t => { const a = audState(S.cur); const f = t.dataset.f, v = t.dataset.v; a[f] = a[f].includes(v) ? a[f].filter(y => y !== v) : a[f].concat(v); a.changed = true; ssRe(); };

/* tailoring: options drawn from the three journeys */
const CONTENT_OPTS = ['Gated guide', 'Tool or calculator', 'Subscription', 'Topic articles and insights', 'Market outlook', 'Webinar or event invitation', 'Session recordings', 'Session takeaways', 'Meeting recap', 'Pre-approved topic modules'];
const SALES_OPTS = ['A Sales alert when engagement passes an agreed level', 'Sales takes over named accounts; marketing supports', 'Sales activity starts the journey', 'No Sales hand-off'];
const FOLLOW_OPTS = ['30 days', '60 days', '90 days', '6 months', 'Until Sales takes over', 'No end date'];
const RULE_OPTS = uniq(Object.values(JSPEC).flatMap(sp => sp.rules || []));
const TAILOR_DEF = {
  u2k:{content:['Gated guide', 'Subscription', 'Topic articles and insights'], sales: SALES_OPTS[0], follow:'60 days'},
  event:{content:['Webinar or event invitation', 'Session recordings', 'Session takeaways'], sales: SALES_OPTS[1], follow:'6 months'},
  sales:{content:['Meeting recap', 'Pre-approved topic modules', 'Market outlook'], sales: SALES_OPTS[2], follow:'30 days'}
};
function tailor(jid){
  const x = jx(jid); const o = x.sum = x.sum || {}; const sp = jspec(jid); const j = J(jid); const d = TAILOR_DEF[JSPEC[jid] ? jid : j.from] || {content:[], sales:'', follow:''};
  const lib = Object.values(OUTCOME_LIB).flat();
  const def = {example: sp.example || '', type: sp.type || '', start: sp.start || '', exits: (sp.exits || []).join('\n'), channels: sp.channels || '',
    tags: lib.filter(it => (sp.tags || []).some(t => t.includes(it.split(' (')[0]))), measures: (PICK_MEASURES[JSPEC[jid] ? jid : j.from] || []).slice(),
    content: d.content.slice(), sales: d.sales, follow: d.follow, rules: (sp.rules || []).slice()};
  Object.keys(def).forEach(k => { if (o[k] == null) o[k] = clone(def[k]); });
  return o;
}
function tailorBody(j){
  const o = tailor(j.id); const key = 'tl' + j.id;
  const sel = (f, lab, opts) => selBox({v: o[f], opts, act:'tlSel', txt:'tlTxt', f, key, lab});
  const arr = f => f === 'channels' ? o.channels.split(/,\s*/).filter(Boolean).map(capF) : f === 'exits' ? o.exits.split('\n').filter(Boolean) : o[f];
  const chips = (f, opts) => chipSet('tlTog', f, opts, arr(f));
  const lib = (L, f) => Object.entries(L).map(([c, a]) => `<div class="pk-g"><span class="lbl">${esc(c)}</span>${chipSet('tlTog', f, a, o[f].filter(v => a.includes(v)))}</div>`).join('');
  return `<div class="tl-grid">
      ${j.custom ? `<label class="field"><span class="lbl">Journey name</span><input class="in" data-act-change="tlName" value="${esc(j.name)}"></label>` : ''}
      ${sel('example', 'Topic or theme', uniq([...TOPICS, ...Object.values(JSPEC).map(sp => sp.example)]))}
      ${sel('type', 'Journey type', TYPE_OPTS)}
      ${sel('follow', 'How long the follow-up runs', FOLLOW_OPTS)}
      <div class="tl-wide">${sel('start', 'What starts it', KNOWN.start)}</div>
      <div class="tl-wide">${sel('sales', 'How Sales connects', SALES_OPTS)}</div></div>
    <div class="tl-sec"><span class="lbl">Content we offer · pick any</span>${chips('content', CONTENT_OPTS)}</div>
    <div class="tl-sec"><span class="lbl">Channels · pick any</span>${chips('channels', KNOWN.ch)}</div>
    <div class="tl-sec"><span class="lbl">When people leave · pick any</span>${chips('exits', KNOWN.exits)}</div>
    <div class="tl-sec"><span class="lbl">Rules that matter most · pick any</span>${chips('rules', RULE_OPTS)}</div>
    <details class="tl-more" ${S.tlMore ? 'open' : ''} data-act-toggle><summary data-act="tlMore">Outcomes and success measures</summary>
      <div class="pk-two"><div class="tl-sec"><span class="lbl">Journey outcomes</span>${lib(OUTCOME_LIB, 'tags')}</div><div class="tl-sec"><span class="lbl">Success measures</span>${lib(MEASURE_LIB, 'measures')}</div></div></details>`;
}
const tlMark = () => { const x = jxCur(); x.done = x.done || {}; if (x.done.tailor) x.done.tailor = null; };
ACT.tlSel = t => { const o = tailor(S.cur); const f = t.dataset.f; const k = 'tl' + S.cur + '|' + f;
  if (t.value === '__other') { OTHER.add(k); ssRe(); const a = $(`.ss-body textarea[data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete(k); o[f] = t.value; tlMark(); ssRe(); };
ACT.tlTxt = t => { tailor(S.cur)[t.dataset.f] = t.value; tlMark(); save(); };
ACT.tlName = t => { const j = S.custom && S.custom[S.cur]; if (j && t.value.trim()) { j.name = t.value.trim(); save(); rerender(); } };
ACT.tlMore = (t, e) => { e.preventDefault(); S.tlMore = !S.tlMore; ssRe(); };
ACT.tlTog = t => { const o = tailor(S.cur); const f = t.dataset.f, v = t.dataset.v;
  const tog = a => a.includes(v) ? a.filter(y => y !== v) : a.concat(v);
  if (f === 'channels') o.channels = tog(o.channels.split(/,\s*/).filter(Boolean).map(capF)).join(', ');
  else if (f === 'exits') o.exits = tog(o.exits.split('\n').filter(Boolean)).join('\n');
  else o[f] = tog(o[f]);
  tlMark(); ssRe(); };

/* the set-up steps */
function ssList(x){
  const j = J(S.cur); const a = audState(S.cur); const o = tailor(S.cur); const done = x.done || {};
  const stOf = s => s.status === 'confirmed' ? 'agreed' : s.status === 'forum' ? 'challenged' : s.status === 'changed' ? 'changed' : 'notyet';
  return [{k:'aud', t:'Who it is for', d: a.segs.length ? a.segs.length + ' segment' + (a.segs.length === 1 ? '' : 's') : 'Pick the audiences', st: done.aud ? 'agreed' : a.changed ? 'changed' : 'notyet'},
    {k:'tailor', t:'Tailor the journey', d: [o.type, o.follow].filter(Boolean).join(' · ') || 'Fit it to your use case', st: done.tailor ? 'agreed' : 'notyet'},
    ...x.steps.filter(s => s.ph === 'setup').map(s => ({k: s.key, t: s.t || 'New set-up step', d: s.dec === DECIDES_OPEN ? 'Decides: Open' : (s.dec || 'No one') + ' decides', st: stOf(s), s}))];
}
const SS_LBL = {agreed:'Saved', changed:'Changed', challenged:'To forum', notyet:''};
function setupSection(j, x){
  const L = ssList(x); if (!L.find(i => i.k === x.sstep)) x.sstep = L[0].k;
  const n = L.length; const cur = L.find(i => i.k === x.sstep); const ix = L.indexOf(cur);
  const saved = L.filter(i => i.st === 'agreed').length;
  return `<div class="sx-sum"><span>${saved} of ${n} steps saved</span></div>
    <div class="sx" role="tablist" style="grid-template-columns:repeat(${n},1fr) 120px"><div class="sx-line" style="left:calc(100%/${2 * n + 2});right:calc(120px + (100% - 120px)/${2 * n})">${L.slice(1).map((s, i) => `<i class="${L[i].st !== 'notyet' && s.st !== 'notyet' ? 'on' : ''}"></i>`).join('')}</div>
      ${L.map((s, i) => `<button class="sx-step ${s.k === x.sstep ? 'on' : ''} ${s.st !== 'notyet' ? 'done ' + s.st : ''}" role="tab" aria-selected="${s.k === x.sstep}" data-act="ssSel" data-k="${esc(s.k)}">
        <span class="sx-dot">${s.st === 'agreed' ? '✓' : i + 1}</span><span class="sx-t">${esc(s.t)}</span><span class="sx-d">${esc(s.d)}</span>${SS_LBL[s.st] ? `<span class="sx-st">${SS_LBL[s.st]}</span>` : ''}</button>`).join('')}
      <button class="sx-step sx-addb" data-act="jxAdd" data-st="0"><span class="sx-dot">+</span><span class="sx-t">Add a step</span></button></div>
    <div class="card ss-body">${ssBody(j, x, cur, ix + 1)}
      <div class="row between ss-foot"><span>${ix ? `<button class="btn ghost" data-act="ssSel" data-k="${esc(L[ix - 1].k)}">← ${esc(L[ix - 1].t)}</button>` : ''}</span>
        <div class="row" style="gap:8px">${cur.s && cur.s.dec === DECIDES_OPEN ? `<button class="btn chal ${cur.s.status === 'forum' ? 'on' : ''}" data-act="ssSave">${cur.s.status === 'forum' ? '✓ Sent to the forum' : 'Send who decides to the forum'}</button>`
          : `<button class="btn lg ${cur.st === 'agreed' ? 'agree on' : ''}" data-act="ssSave" ${cur.s && !cur.s.dec ? 'disabled' : ''}>${cur.st === 'agreed' ? '✓ Saved' : 'Save this step'}</button>`}
          ${L[ix + 1] ? `<button class="btn ghost lg" data-act="ssSel" data-k="${esc(L[ix + 1].k)}">Next: ${esc(L[ix + 1].t)} →</button>` : `<button class="btn ghost lg" data-act="ssDone">Go to the journey →</button>`}</div></div></div>`;
}
function ssHead(n, t, sub, right){
  return `<div class="row between" style="align-items:flex-start;gap:16px;margin-bottom:16px"><div><div class="lbl" style="color:#0A63B0">Step ${n}</div><div class="h3" style="font-size:22px;margin-top:2px">${esc(t)}</div><div class="sub" style="margin-top:4px;font-size:14px">${sub}</div></div>${right || ''}</div>`;
}
function ssBody(j, x, cur, n){
  if (cur.k === 'aud') return ssHead(n, 'Who This Journey Is For', `The ${esc(teamName(S.aud))} owns this journey. Pick the audiences it reaches, then the people within them.`) + audienceBody(j);
  if (cur.k === 'tailor') return ssHead(n, 'Tailor the Journey', `Proposed answers come from the ${esc(JOURNEYS[j.from || j.id] ? JOURNEYS[j.from || j.id].name : 'blank')} pattern. Change any of them for what your team wants this journey to do.`) + tailorBody(j);
  const s = cur.s; const sp = jspec(j.id); const def = SETUP4.find(g => g.id === s.id) || {};
  const chk = (x.chk = x.chk || {})[s.key] = (x.chk[s.key] || []);
  const decList = [...ROLE_TEAMS.filter(t => t !== 'AI agents' && t !== 'Marketing Enablement'), DECIDES_OPEN];
  const note = s.id && ((sp.sayNote || {})[s.id] || (sp.openNote || {})[s.id]);
  const extra = s.id === 'S1' ? `<div class="lbl" style="margin-top:16px">What the brief must settle</div><div class="dz-settle">${(sp.settle || []).map(([h, t], i) => `<div><span class="dz-pn">${i + 1}</span><div><b>${esc(h)}</b><div class="small" style="font-size:13px;line-height:19px;margin-top:2px">${esc(t)}</div></div></div>`).join('') || '<div class="muted small">Set in the brief.</div>'}</div>
      ${sp.openQ ? `<label class="field" style="margin-top:14px"><span class="lbl">Open question: ${esc(sp.openQ)}</span><textarea class="ta" style="min-height:50px" placeholder="Your answer, or who settles it and by when" data-act-change="jxOq">${esc(x.oq || '')}</textarea></label>` : ''}
      <a class="btn ghost sm" style="margin-top:12px" href="#/brief/${j.id}">Open the joint brief →</a>`
    : s.id === 'S3' ? `<div class="dz-note" style="margin-top:14px">${esc(def.note || '')}</div>${(sp.hardest || []).length ? `<div class="lbl" style="margin-top:14px">Where the room will debate</div>${sp.hardest.map(k => `<div class="dz-hr">${rowChip(k)} ${esc(rowDef(k).t)}</div>`).join('')}` : ''}` : '';
  return ssHead(n, s.t || 'New set-up step', s.id === 'S1' ? esc(SETUP_RULE) : 'Complete what this journey needs here, confirm who decides, then save the step.', stBadge(s.status)) + `<div class="ss-cols">
    <div><div class="h3" style="font-size:16px">What You Complete</div>
      ${s.id ? '' : selBox({v: s.t, opts: SETUP4.map(g => g.t), act:'jxPick', txt:'jxF', f:'t', key: s.key, lab:'Step name'})}
      ${selBox({v: s.work, opts: uniq([...(KNOWN.setupWork[s.id] || []), ...Object.values(KNOWN.setupWork).flat()]), act:'jxPick', txt:'jxF', f:'work', key: s.key, lab:'What this journey needs here'})}
      ${s.raci.length ? `<div class="lbl" style="margin-top:14px">Checklist</div>${s.raci.map((k, i) => `<label class="check ${chk[i] ? 'done' : ''}" style="margin:4px 0"><input type="checkbox" ${chk[i] ? 'checked' : ''} data-act-change="ssChk" data-i="${i}"><span>${esc(rowDef(k).t)} <span class="muted small">${rowShort(k)}</span></span></label>`).join('')}` : ''}
      ${extra}</div>
    <div class="ss-roles"><div class="h3" style="font-size:16px">Who Does It</div>
      <div class="lbl" style="margin-top:10px">Decides <span class="dz-h">exactly one team, or Open</span></div>
      <div class="chips">${decList.map(t => `<span class="chip sm round ${s.dec === t ? 'on' : ''} ${t === DECIDES_OPEN ? 'dz-openchip' : ''}" data-act="jxDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>
      ${note ? `<div class="dz-note" style="margin-top:8px">${esc(note)}</div>` : ''}
      <div class="lbl" style="margin-top:12px">Does the work</div>${teamChips('does', s, ROLE_TEAMS)}
      <div class="lbl" style="margin-top:12px">Has a say</div>${teamChips('say', s, ROLE_TEAMS.filter(t => t !== 'AI agents'))}
      <div class="small muted" style="margin-top:10px">Marketing Enablement is never accountable for a journey. AI agents assist; a person approves.</div>
      ${s.added ? `<button class="btn ghost sm" style="margin-top:12px" data-act="jxDel">${ic('trash', 12)} Delete this step</button>` : ''}</div></div>`;
}
const inSS = t => !!(t && t.closest && t.closest('.ss-body'));
ACT.ssSel = t => { jxCur().sstep = t.dataset.k; ssRe(); };
ACT.ssChk = t => { const x = jxCur(); x.chk[x.sstep][+t.dataset.i] = t.checked; save(); };
ACT.ssSave = t => { const x = jxCur(); const L = ssList(x); const cur = L.find(i => i.k === x.sstep); const j = J(S.cur); x.done = x.done || {};
  if (cur.k === 'aud') { x.done.aud = x.done.aud ? null : now(); if (x.done.aud) record({screen:'Set it up', what: j.name + ' · who it is for', choice: audSummary(S.cur) || 'No audiences picked', type:'Set-up step'}); }
  else if (cur.k === 'tailor') { const o = tailor(S.cur); x.done.tailor = x.done.tailor ? null : now();
    if (x.done.tailor) record({screen:'Set it up', what: j.name + ' · tailored', choice: [o.type, o.example, 'Starts: ' + o.start, 'Sales: ' + o.sales, 'Follow-up: ' + o.follow, o.content.length ? 'Content: ' + o.content.join(', ') : ''].filter(Boolean).join(' · '), type:'Set-up step'}); }
  else { const s = cur.s; if (s.dec === DECIDES_OPEN) ACT.jxForum(t); else ACT.jxConfirm(t);
    const next = L[L.indexOf(cur) + 1]; if ((s.status === 'confirmed' || s.status === 'forum') && next) { x.sstep = next.k; ssRe(); } return; }
  const next = L[L.indexOf(cur) + 1]; if (x.done[cur.k] && next) x.sstep = next.k;
  if (x.done[cur.k]) toast('Step saved to What we decided'); ssRe(); };
ACT.ssDone = () => { secs().flow = true; S.jump = 'sec-flow'; save(); rerender(); PAGES.journey.after(); };

/* ---------- 2 The journey ---------- */
function flowStrip(j){
  const m = jSum(j.id); const o = tailor(j.id);
  return `<div class="fl-strip">${[['For', m.audience], ['Type', m.type], ['Topic', m.example], ['Content', o.content.join(', ')], ['Sales', o.sales], ['Follow-up', o.follow]].filter(a => a[1]).map(([l, v]) => `<div><span class="lbl">${l}</span><span>${esc(v)}</span></div>`).join('')}
    <button class="lnk" data-act="ssSel2" data-k="tailor">${ic('edit', 12)} Tailor it</button></div>`;
}
ACT.ssSel2 = t => { jxCur().sstep = t.dataset.k; secs().setup = true; S.jump = 'sec-setup'; save(); rerender(); PAGES.journey.after(); };
function flowSection(j, x){
  const sp = jspec(j.id); const rules = tailor(j.id).rules;
  return `${flowStrip(j)}<div class="jgrid"><div class="jleft">
    ${region('board', () => runBoard(j, jxCur()))}
    <div class="dz-all"><span class="lbl" style="color:#fff">All stages · RACI 2.12</span> ${esc(ALL_STAGES_ROW.covers)}. <b>Decides:</b> ${esc(ALL_STAGES_ROW.dec)} · <b>Does the work:</b> ${esc(ALL_STAGES_ROW.does)}</div>
    <div class="dz-two">
      <div class="card"><div class="h3">Rules That Matter Most</div><ul class="dz-ul" style="margin-top:10px">${rules.map(r => `<li>${esc(r)}</li>`).join('') || '<li class="muted">None picked yet. Pick them in Tailor the journey.</li>'}</ul>
        <div class="small muted" style="margin-top:8px">Global rules (frequency, priority, suppression) are set once for the platform: RACI 1.6, marketing leadership decides.</div></div>
      <div class="card"><div class="h3">What If…</div><div class="small muted" style="margin:4px 0 10px">Answer each in a line. The answers save with the journey.</div>
        ${(sp.whatifs || []).map((w, i) => `<div style="margin-bottom:12px"><div style="font-weight:600;color:#0B2E59;font-size:14px;line-height:20px">${esc(w)}</div><textarea class="ta" style="min-height:44px;margin-top:6px" placeholder="Who decides, and what happens" data-act-change="jxWi" data-i="${i}">${esc((x.wi || {})[i] || '')}</textarea></div>`).join('') || '<div class="muted">None yet</div>'}</div></div>
  </div><div class="jright">${region('editor', () => stepEditorPanel(jxCur()))}</div></div>`;
}
function runBoard(j, x){
  const m = jSum(j.id); const n = x.stages.length; const kp = (JOURNEYS[j.from || j.id] || {}).kpis || [];
  return `<div class="fl-in"><span>${ic('arrow', 13)} Starts when</span>${esc(m.start || 'Set the starting signal')}</div>
    <div class="fl" style="grid-template-columns:repeat(${n},minmax(190px,1fr)) 96px">${x.stages.map((g, i) => {
      const steps = x.steps.filter(s => s.st === g.id); const sel = x.sel === 'stage:' + g.id;
      const kpi = g.kpi != null ? g.kpi : (g.id <= 5 ? kp[g.id] || '' : '');
      return `<div class="fl-col"><button class="stagehd fl-sh ${sel ? 'on' : ''}" style="background:${g.c}" data-act="jxSel" data-k="stage:${g.id}" title="Click to rename, move or delete this stage">${i + 1} ${esc(tc(g.t))}<span class="fl-ed">${ic('edit', 11)}</span></button>
        <div class="kpi fl-kpi">${esc(kpi || 'Add a measure for this stage')}</div>
        <div class="fl-steps">${i ? '<span class="fl-carr">→</span>' : ''}${steps.map((s, k) => { const b = s.br ? parseBranch(s.br) : null;
          return `${k ? '<span class="fl-v"></span>' : ''}${nodeBox(x, s)}${b ? `<span class="fl-v"></span><div class="diamond fl-dia">${esc(b.q)}</div>${b.yes ? `<div class="fl-yes">Yes · ${esc(b.yes)}</div>` : ''}${b.no ? `<div class="fl-no"><span>→ NO</span>${esc(b.no)}</div>` : ''}` : ''}`; }).join('')}
          ${steps.length ? '<span class="fl-v short"></span>' : ''}<button class="node fl-add" data-act="jxAdd" data-st="${g.id}">${ic('plus', 13)} Add a step</button></div></div>`; }).join('')}
      <button class="node fl-add fl-addst" data-act="stAdd" data-after="${x.stages[n - 1] ? x.stages[n - 1].id : ''}">${ic('plus', 14)} Add a stage</button></div>
    <div class="fl-out"><span>Leaves when</span>${esc(m.exits.split('\n').filter(Boolean).join(' · ') || 'Set the exits')}</div>
    <div class="fl-loop">${ic('refresh', 14)} ${RUN_LOOP.map(esc).join(' → ')}</div>`;
}

/* ---------- actions: steps ---------- */
ACT.edMore = () => { S.edMore = !S.edMore; save(); refresh('editor'); };
const markEdited = s => { if (s.status !== 'forum' || s.dec !== DECIDES_OPEN) s.status = 'changed'; };
const tgtKey = t => inSS(t) ? jxCur().sstep : jxCur().sel;
const jxRe = (...r) => { save(); refresh(...(r.length ? r : ['board', 'setupboard', 'prog', 'editor'])); };
ACT.jxSel = t => { const x = jxCur(); const k = t.dataset.k || null; const st = k && jxStep(k);
  if (st && st.ph === 'setup') { x.sstep = k; secs().setup = true; S.jump = 'sec-setup'; save(); rerender(); PAGES.journey.after(); return; }
  x.sel = k; save(); refresh('board', 'setupboard', 'editor'); };
ACT.jxF = t => { const s = jxStep(tgtKey(t)); if (!s) return; s[t.dataset.f] = t.value; markEdited(s); jxRe('board', 'setupboard', 'prog'); const h = $('.dz-ed .h3'); if (h && t.dataset.f === 't') h.textContent = t.value || 'Untitled step'; };
const FILL = ['ty', 'person', 'work', 'sin', 'out', 'ch', 'dec', 'does', 'say', 'raci', 'ai', 'mc', 'mm', 'tag', 'br'];
ACT.jxPick = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s) return; const f = t.dataset.f; const k = s.key + '|' + f;
  if (t.value === '__other') { OTHER.add(k); refresh('editor', 'setupboard'); const a = $(`${inSS(t) ? '.ss-body' : '.dz-ed'} textarea[data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete(k); s[f] = t.value; markEdited(s);
  const tpl = f === 't' && s.ph === 'run' && KNOWN.steps[t.value];
  if (tpl && (s.added || confirm('Fill in this step with the details of the known step "' + t.value + '"? Your roles for it are replaced.'))) { FILL.forEach(g => s[g] = clone(tpl[g])); toast('Filled in from the known step. Change anything that differs for your audience.'); }
  jxRe(); };
ACT.jxCh = t => { const s = jxStep(tgtKey(t)); if (!s) return; const a = (s.ch || '').split(/,\s*/).filter(Boolean).map(capF); const v = t.dataset.v;
  s.ch = (a.includes(v) ? a.filter(y => y !== v) : a.concat(v)).join(', '); markEdited(s); jxRe(); };
ACT.jxStage = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s) return; const n = +t.value; x.steps.splice(x.steps.indexOf(s), 1); const last = x.steps.map(y => y.st).lastIndexOf(n);
  x.steps.splice(last < 0 ? x.steps.length : last + 1, 0, s); s.st = n; markEdited(s); jxRe(); };
ACT.jxDec = t => { const s = jxStep(tgtKey(t)); if (!s) return; s.dec = s.dec === t.dataset.v ? '' : t.dataset.v; s.say = s.say.filter(y => y !== s.dec); markEdited(s); jxRe(); };
ACT.jxTog = t => { const s = jxStep(tgtKey(t)); if (!s) return; const f = t.dataset.f, v = t.dataset.v; if (f === 'say' && v === s.dec) { toast(v + ' decides this step, so it already has more than a say'); return; } s[f] = s[f].includes(v) ? s[f].filter(y => y !== v) : s[f].concat(v); markEdited(s); jxRe(); };
ACT.jxRow = t => { const s = jxStep(tgtKey(t)); if (!s) return; const v = t.dataset.v; s.raci = s.raci.includes(v) ? s.raci.filter(y => y !== v) : s.raci.concat(v).sort((a, b) => a.localeCompare(b, undefined, {numeric:true})); markEdited(s); jxRe(); };
const rolesLine = s => `${s.dec === DECIDES_OPEN ? 'Decides: Open' : (s.dec || 'No one') + ' decides'}${s.does.length ? ' · Does the work: ' + s.does.join(', ') : ''}${s.say.length ? ' · Has a say: ' + s.say.join(', ') : ''}`;
ACT.jxConfirm = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s || !s.dec) return;
  if (s.status === 'confirmed') { s.status = 'changed'; jxRe(); return; }
  s.status = 'confirmed'; record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Roles confirmed: ' + rolesLine(s), type:'Roles confirmed', step: s.key});
  toast('Roles confirmed and saved to What we decided'); jxRe(); };
ACT.jxForum = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s) return;
  if (s.status === 'forum') { s.status = 'changed'; jxRe(); return; }
  s.status = 'forum'; record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Open: who decides goes to the leadership forum' + (s.raci.length ? ' (RACI ' + s.raci.map(rowShort).join(', ') + ')' : ''), type:'To forum', step: s.key});
  toast('Sent to the leadership forum'); jxRe(); };
ACT.jxReset = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); const p = proposedSteps(S.cur).find(y => y.key === s.key); if (!p) return;
  if (!stageOf(x, p.st) && p.st) p.st = s.st; x.steps.splice(x.steps.indexOf(s), 1, p); save(); rerender(); toast('Back to the proposed step'); };
ACT.jxDel = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); if (!s || !confirm('Delete "' + (s.t || 'this step') + '"?')) return; x.steps.splice(x.steps.indexOf(s), 1); if (inSS(t)) x.sstep = null; else x.sel = null; save(); rerender(); toast('Step deleted'); };
ACT.jxMove = t => { const x = jxCur(); const s = jxStep(tgtKey(t)); const same = x.steps.filter(y => y.st === s.st); const o = same[same.indexOf(s) + +t.dataset.d]; if (!o) return;
  const a = x.steps.indexOf(s), b = x.steps.indexOf(o); [x.steps[a], x.steps[b]] = [x.steps[b], x.steps[a]]; markEdited(s); jxRe(); };
ACT.jxAdd = t => { const x = jxCur(); const n = +t.dataset.st; const g = stageOf(x, n);
  const s = {key: 'n' + uid(), id:'', ph: n ? 'run' : 'setup', st: n, t:'', ty: n ? 'push' : '', person:'', work:'', sin:'', out:'', ch:'', dec:'Audience pod', does:[], say:[], raci: g ? g.rows.slice() : [], ai:'', mc:'', mm:'', tag:'', br:'', status:'changed', added:true};
  const last = x.steps.map(y => y.st).lastIndexOf(n); x.steps.splice(last < 0 ? x.steps.length : last + 1, 0, s); if (n) x.sel = s.key; else { x.sstep = s.key; s.t = ''; } save(); refresh('board', 'setupboard', 'prog', 'editor');
  if (!n) { const e = $('.ss-body select[data-f="t"]'); if (e) e.focus(); toast('Name the step, then confirm who decides'); return; }
  const sel = $('.dz-ed select[data-f="t"]'); if (sel) sel.focus(); toast('Pick a known step to fill it in, or choose Other to write your own'); };

/* ---------- actions: stages ---------- */
const curStage = () => { const x = jxCur(); return x.sel && x.sel.startsWith('stage:') ? stageOf(x, +x.sel.slice(6)) : null; };
ACT.stF = t => { const g = curStage(); if (!g) return; g[t.dataset.f] = t.value; g.edited = true; save(); refresh('board', 'setupboard'); };
ACT.stPick = t => { const g = curStage(); if (!g) return; const f = t.dataset.f; const k = 'stage' + g.id + '|' + f;
  if (t.value === '__other') { OTHER.add(k); refresh('editor'); const a = $(`.dz-ed textarea[data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete(k); g[f] = t.value; g.edited = true; save(); refresh('board', 'setupboard', 'editor'); };
ACT.stRow = t => { const g = curStage(); if (!g) return; const v = t.dataset.v; g.rows = g.rows.includes(v) ? g.rows.filter(y => y !== v) : g.rows.concat(v).sort((a, b) => a.localeCompare(b, undefined, {numeric:true})); save(); refresh('board', 'setupboard', 'editor'); };
ACT.stMove = t => { const x = jxCur(); const g = curStage(); const i = x.stages.indexOf(g); const k = i + +t.dataset.d; if (k < 0 || k >= x.stages.length) return; [x.stages[i], x.stages[k]] = [x.stages[k], x.stages[i]]; save(); refresh('board', 'setupboard', 'editor'); };
ACT.stAdd = t => { const x = jxCur(); const id = Math.max(5, ...x.stages.map(g => g.id)) + 1; const after = x.stages.findIndex(g => g.id === +t.dataset.after);
  const g = {id, t:'New stage', sub:'', c: STAGE_COLORS[(id - 6) % STAGE_COLORS.length], rows:[], covers:'', dec:'Audience pod', added:true};
  x.stages.splice(after < 0 ? x.stages.length : after + 1, 0, g); x.sel = 'stage:' + id; OTHER.delete('stage' + id + '|t');
  record({screen:'Journey', what: J(S.cur).name + ' · new stage', choice:'Stage added after ' + (x.stages[after] ? x.stages[after].t : 'the last stage'), type:'Stage added'});
  save(); refresh('board', 'setupboard', 'editor'); toast('Stage added. Name it, then add steps to it.'); };
ACT.stDel = () => { const x = jxCur(); const g = curStage(); if (!g || x.stages.length < 2) return; const i = x.stages.indexOf(g); const to = x.stages[i ? i - 1 : 1];
  const n = x.steps.filter(s => s.st === g.id).length;
  if (!confirm(`Delete the stage "${g.t}"?` + (n ? ` Its ${n} step${n === 1 ? '' : 's'} move to "${to.t}".` : ''))) return;
  x.steps.forEach(s => { if (s.st === g.id) { s.st = to.id; markEdited(s); } }); x.stages.splice(i, 1); x.sel = null;
  record({screen:'Journey', what: J(S.cur).name + ' · stage: ' + g.t, choice:'Stage deleted' + (n ? ', steps moved to ' + to.t : ''), type:'Stage deleted'}); save(); rerender(); };

/* ---------- actions: summary and saving ---------- */
ACT.jxSum = t => { const x = jxCur(); x.sum[t.dataset.f] = t.value; save(); };
ACT.jxWi = t => { const x = jxCur(); x.wi[t.dataset.i] = t.value; save(); };
ACT.jxOq = t => { jxCur().oq = t.value; save(); };
ACT.jxResetAll = () => { if (!confirm('Start this journey again from the proposed stages and steps? Your edits and confirmations for it are cleared. Saved decisions stay in What we decided.')) return;
  const keep = (S.jx[S.cur] || {}).sum; delete S.jx[S.cur]; if (keep && S.custom && S.custom[S.cur]) jx(S.cur).sum = keep; save(); rerender(); toast('Back to the proposed journey'); };
function jxSaveNow(){
  const j = J(S.cur); const x = jxCur(); x.saved = now(); jv(j.id).saved = x.saved;
  const a = jxCounts(x, 'setup'), b = jxCounts(x, 'run'); const added = x.steps.filter(s => s.added).length; const ns = x.stages.filter(g => g.added).length;
  record({screen:'Journey', what:'Journey saved · ' + j.name, choice:`${x.stages.length} stages · Set-up: ${a.conf} of ${a.n} steps confirmed · Flow: ${b.conf} of ${b.n} steps confirmed${added ? ' · ' + added + ' step' + (added === 1 ? '' : 's') + ' added' : ''}${ns ? ' · ' + ns + ' stage' + (ns === 1 ? '' : 's') + ' added' : ''}${a.open + b.open ? ' · ' + (a.open + b.open) + ' still Open' : ''}`, type:'Journey saved'});
}
ACT.jxSave = () => { jxSaveNow(); toast('Journey saved. Your outputs are below.'); secs().out = true; S.jump = 'sec-out'; save(); rerender(); PAGES.journey.after(); };
ACT.jxSaveGo = () => { jxSaveNow(); toast('Set-up saved. Now design the flow.'); go('journey/' + S.cur); };

/* ---------- 3 Outputs: the journey we designed and the roles we decided ---------- */
function rolesTable(x, ph){
  const steps = ordered(x).filter(s => s.ph === ph);
  return `<table class="tbl"><thead><tr><th style="width:17%">${ph === 'setup' ? 'Set-up step' : 'Stage · step'}</th><th style="width:13%">Decides</th><th>Does the work</th><th>Has a say</th>${ph === 'run' ? '<th style="width:14%">AI assist</th><th style="width:13%">Measure</th>' : ''}<th style="width:7%">RACI</th><th style="width:9%">Status</th></tr></thead><tbody>
    ${steps.map(s => `<tr class="click" data-act="jxSel" data-k="${esc(s.key)}"><td><b style="color:#0B2E59">${esc(stepNum(x, s))} ${esc(s.t)}</b>${ph === 'run' ? `<div class="small muted">${esc((stageOf(x, s.st) || {}).t || '')}</div>` : ''}</td><td>${s.dec === DECIDES_OPEN ? '<span class="wp dz-open">Open</span>' : esc(s.dec || '—')}</td><td>${esc(s.does.join(', ') || '—')}</td><td>${esc(s.say.join(', ') || '—')}</td>
      ${ph === 'run' ? `<td>${esc(s.ai || '—')}</td><td>${esc([s.mc, s.mm].filter(Boolean).join(': ') || '—')}</td>` : ''}<td>${esc(s.raci.map(rowShort).join(', '))}</td><td>${stBadge(s.status)}</td></tr>`).join('')}</tbody></table>`;
}
function outputSection(j, x){
  const m = jSum(j.id); const sp = jspec(j.id); const c = jxCounts(x); const o = tailor(j.id);
  const open = ordered(x).filter(s => s.dec === DECIDES_OPEN); const notyet = ordered(x).filter(s => s.status !== 'confirmed' && s.dec !== DECIDES_OPEN);
  const wis = (sp.whatifs || []).map((w, i) => [w, (x.wi || {})[i]]).filter(a => a[1]);
  return `<div class="of-sum">${[['Audience pod', teamName(S.aud)], ['Audiences', m.audience], ['Type', m.type], ['Purpose', m.purpose], ['Topic', m.example], ['Starts when', m.start], ['Leaves when', m.exits.split('\n').filter(Boolean).join(' · ')], ['Content we offer', o.content.join(', ')], ['Channels', m.channels], ['How Sales connects', o.sales], ['Follow-up runs', o.follow], ['Rules that matter', o.rules.join(' · ')], ['Outcomes', m.tags ? m.tags.join(' · ') : m.tagLines.join(' · ')], ['Success measures', m.measures ? m.measures.join(' · ') : '']].filter(a => a[1]).map(([l, v]) => `<div><span class="lbl">${l}</span><div>${esc(v)}</div></div>`).join('')}</div>
    <div class="of-stats"><span><b>${x.stages.length}</b> stages</span><span><b>${x.steps.filter(s => s.ph === 'run').length}</b> steps in the journey</span><span><b>${c.conf}</b> of ${c.n} steps with roles confirmed</span>${open.length ? `<span class="dz-o"><b>${open.length}</b> still Open</span>` : ''}<span class="muted">${x.saved ? 'Saved ' + esc(x.saved) : 'Not saved yet'}</span></div>
    <div class="of-flowmini">${x.stages.map((g, i) => `<div><span style="background:${g.c}">${i + 1} ${esc(g.t)}</span>${x.steps.filter(s => s.st === g.id).map(s => `<i>${esc(stepNum(x, s))} ${esc(s.t)}</i>`).join('')}</div>`).join('')}</div>
    <div class="h3" style="font-size:18px;margin:20px 0 10px">Roles and Responsibilities We Decided</div>
    <div class="lbl" style="margin-bottom:6px">Set it up</div>${rolesTable(x, 'setup')}
    <div class="lbl" style="margin:16px 0 6px">The journey</div>${rolesTable(x, 'run')}
    <div class="dz-two" style="margin-top:16px">
      <div class="card"><div class="h3">Still to Settle</div>
        ${open.length ? `<div class="lbl" style="margin-top:10px">Decides is Open</div>${open.map(s => `<div class="dz-hr">${esc(stepNum(x, s))} ${esc(s.t)}${s.status === 'forum' ? ' <span class="badge st-challenged">To forum</span>' : ''}</div>`).join('')}` : ''}
        ${notyet.length ? `<div class="lbl" style="margin-top:10px">Roles not confirmed yet</div><div class="small" style="font-size:13px;line-height:20px">${notyet.map(s => esc(stepNum(x, s) + ' ' + s.t)).join(' · ')}</div>` : ''}
        ${!open.length && !notyet.length ? '<div class="sub" style="margin-top:8px">Every step has its roles confirmed.</div>' : ''}
        ${sp.openQ ? `<div class="lbl" style="margin-top:12px">Open question</div><div style="font-size:14px;line-height:20px"><b>${esc(sp.openQ)}</b><br>${esc(x.oq || 'No answer yet')}</div>` : ''}</div>
      <div class="card"><div class="h3">What-Ifs We Answered</div>${wis.length ? wis.map(([q, a]) => `<div style="margin-top:10px;font-size:14px;line-height:20px"><b style="color:#0B2E59">${esc(q)}</b><br>${esc(a)}</div>`).join('') : '<div class="sub" style="margin-top:8px">None answered yet. Answer them in The Journey.</div>'}</div></div>
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px"><button class="btn ghost lg" data-act="outDoc">${ic('download', 14)} Download (Word)</button><button class="btn lg" data-act="jxSave">Save the journey</button></div>`;
}
ACT.outDoc = () => {
  const j = J(S.cur); const x = jx(j.id); const m = jSum(j.id); const sp = jspec(j.id); const o = tailor(j.id);
  const tbl = ph => `<table><tr><th>${ph === 'setup' ? 'Set-up step' : 'Stage · step'}</th><th>Decides</th><th>Does the work</th><th>Has a say</th>${ph === 'run' ? '<th>AI assist</th><th>Measure</th>' : ''}<th>RACI</th><th>Status</th></tr>${ordered(x).filter(s => s.ph === ph).map(s => `<tr><td>${esc(stepNum(x, s))} ${esc(s.t)}${ph === 'run' ? '<br><i>' + esc((stageOf(x, s.st) || {}).t || '') + '</i>' : ''}</td><td>${esc(s.dec || '—')}</td><td>${esc(s.does.join(', '))}</td><td>${esc(s.say.join(', '))}</td>${ph === 'run' ? `<td>${esc(s.ai)}</td><td>${esc([s.mc, s.mm].filter(Boolean).join(': '))}</td>` : ''}<td>${esc(s.raci.map(rowShort).join(', '))}</td><td>${ST_LBL[s.status][0]}</td></tr>`).join('')}</table>`;
  let b = `<h1>${esc(j.name)}</h1><p>${esc(teamName(audOfJ(j.id)))} · exported ${esc(now())}. Illustrative journey on a proposed operating model. Owners are proposed, not approved.</p>
    <table>${[['Audience', m.audience], ['Type', m.type], ['Purpose', m.purpose], ['Topic', m.example], ['Starts when', m.start], ['Leaves when', m.exits.split('\n').join('; ')], ['Content we offer', o.content.join(', ')], ['Channels', m.channels], ['How Sales connects', o.sales], ['Follow-up runs', o.follow], ['Rules that matter', o.rules.join('; ')], ['Outcomes', m.tags ? m.tags.join(', ') : m.tagLines.join('; ')], ['Success measures', m.measures ? m.measures.join(', ') : '']].filter(a => a[1]).map(([l, v]) => `<tr><th style="width:22%">${l}</th><td>${esc(v)}</td></tr>`).join('')}</table>
    <h2>The always-on flow</h2><table><tr>${x.stages.map((g, i) => `<th>${i + 1} ${esc(g.t)}</th>`).join('')}</tr><tr>${x.stages.map(g => `<td>${x.steps.filter(s => s.st === g.id).map(s => `<p><b>${esc(stepNum(x, s))} ${esc(s.t)}</b>${s.ty ? ' (' + JTYPES[s.ty].n + ')' : ''}<br>${esc(s.person && s.person !== 'No visible step' ? s.person : s.work)}<br><i>Decides: ${esc(s.dec || '—')}</i>${s.br ? '<br>◆ ' + esc(s.br) : ''}</p>`).join('')}</td>`).join('')}</tr></table>
    <p>Always on: people enter whenever they act or qualify, results are measured as they happen, and the team tunes message, timing or audience before it loops back to the start.</p>
    <h2>Roles and responsibilities</h2><h3>Set it up</h3>${tbl('setup')}<h3>The flow</h3>${tbl('run')}`;
  const wis = (sp.whatifs || []).map((w, i) => [w, (x.wi || {})[i]]).filter(a => a[1]);
  if (wis.length || x.oq) b += `<h2>Answers</h2><ul>${sp.openQ && x.oq ? `<li><b>${esc(sp.openQ)}</b> ${esc(x.oq)}</li>` : ''}${wis.map(([q, a]) => `<li><b>${esc(q)}</b> ${esc(a)}</li>`).join('')}</ul>`;
  download(j.name + '.doc', wordDoc(j.name, b), 'application/msword');
};

/* ---------- Libraries ---------- */
MODALS.Libs = {
  w: 1080,
  render(){
    return `<div class="eyebrow">THE SHARED FRAME</div><h2 class="title" style="font-size:28px;margin:4px 0 16px">Libraries</h2>
      <div class="h3">Journey Types</div>
      <table class="tbl" style="margin:10px 0 6px"><thead><tr><th></th><th>What starts it</th><th>Intent</th><th>Rules that matter</th><th>Brief</th></tr></thead><tbody>
        ${Object.entries(JTYPES).map(([k, t]) => `<tr><td>${typeBadge(k)} <span class="small muted">${esc(t.sub)}</span></td><td>${esc(t.d)}</td><td>${esc(t.intent)}</td><td>${esc(t.rules)}</td><td>${esc(t.brief)}</td></tr>`).join('')}</tbody></table>
      <div class="small muted" style="margin-bottom:20px">One journey can move from pull to push.</div>
      <div class="dz-two"><div><div class="h3">Journey Outcomes</div>${Object.entries(OUTCOME_LIB).map(([c, a]) => `<div class="lbl" style="margin:12px 0 4px">${esc(c)}</div><div class="small" style="font-size:13px;line-height:20px">${a.map(esc).join(' · ')}</div>`).join('')}</div>
        <div><div class="h3">Measures</div>${Object.entries(MEASURE_LIB).map(([c, a]) => `<div class="lbl" style="margin:12px 0 4px">${esc(c)}</div><div class="small" style="font-size:13px;line-height:20px">${a.map(esc).join(' · ')}</div>`).join('')}</div></div>
      <div class="h3" style="margin-top:22px">Teams</div>
      <div class="dz-two" style="margin-top:8px"><div><div class="lbl">Marketing</div><div style="margin-top:6px">${ROLE_TEAMS.filter(t => TEAM_GROUP[t]).map(t => `<span class="wp say">${esc(t)}</span>`).join('')}</div></div>
        <div><div class="lbl">Outside Marketing</div><div style="margin-top:6px">${ROLE_TEAMS.filter(t => !TEAM_GROUP[t]).map(t => `<div class="small" style="font-size:13px;line-height:20px"><b>${esc(t)}</b>${TEAM_NOTE[t] ? ' · ' + esc(TEAM_NOTE[t]) : ''}</div>`).join('')}</div></div></div>
      <div class="small muted" style="margin-top:12px">Decides = A · Does the work = R · Has a say = C · I is not shown on step cards. A/R counts as both Decides and Does the work. IT appears only in RACI 3 (platform support), not in journey set-up or running.</div>`;
  }
};

/* ---------- Across all three journeys (Part E) ---------- */
function openSteps(){
  const out = [];
  allJourneys().forEach(j => { const x = jx(j.id); x.steps.filter(s => s.dec === DECIDES_OPEN).forEach(s => out.push([j.name, stepNum(x, s) + ' ' + s.t + (s.raci.length ? ' (RACI ' + s.raci.map(rowShort).join(', ') + ')' : ''), s.status === 'forum'])); });
  return out;
}
function acrossHTML(){
  const c = S.cross = S.cross || {lead:'', sees:'', rule:'', note:'', saved:null};
  const js = ['u2k', 'event', 'sales'].map(J);
  return `<div class="dz-two" style="grid-template-columns:1.25fr 1fr">
    <div class="card" style="border:2px solid #0A63B0"><div class="eyebrow">WHEN JOURNEYS OVERLAP</div><div class="h3" style="font-size:19px;margin-top:4px">One Advisor, Three Journeys, One Week</div>
      <div style="margin-top:8px;font-size:15px;line-height:22px">${esc(CROSS.scenario)}</div>
      <div class="dz-wk">${js.map((j, i) => `<div><span class="lbl">Journey ${i + 1}</span><b>${esc(j.name)}</b><span class="small muted">${esc(['Registers after reading topic content', 'Registers for the event', 'Meets a sales rep'][i])}</span></div>`).join('')}</div>
      <div class="lbl" style="margin-top:14px">Which journey leads?</div>
      <div class="chips" style="margin-top:6px">${js.map(j => `<span class="chip ${c.lead === j.name ? 'on' : ''}" data-act="crPick" data-f="lead" data-v="${esc(j.name)}">${esc(j.name)}</span>`).join('')}</div>
      <label class="field" style="margin-top:12px"><span class="lbl">What does the person see?</span><textarea class="ta" style="min-height:56px" data-act-change="crText" data-f="sees" placeholder="e.g., The event confirmation sends. The sales follow-up leads that week. The topic nurture pauses.">${esc(c.sees)}</textarea></label>
      <div class="lbl" style="margin-top:12px">Which rule settles it?</div>
      <div class="chips" style="margin-top:6px">${CROSS.settle.map(r => `<span class="chip sm ${c.rule === r ? 'on' : ''}" data-act="crPick" data-f="rule" data-v="${esc(r)}">${esc(r)}</span>`).join('')}</div>
      <div class="row" style="margin-top:14px;gap:10px"><button class="btn lg" data-act="crSave" ${c.lead && c.rule ? '' : 'disabled'}>Save the answer</button><span class="small muted">${c.saved ? 'Saved ' + esc(c.saved) : 'Pick who leads and the rule to save.'}</span></div></div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <div class="card"><div class="h3">Patterns Across the Three</div><ul class="dz-ul" style="margin-top:8px">${CROSS.patterns.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <div class="card"><div class="h3">Still Open</div><div class="small muted" style="margin:4px 0 8px">Steps where Decides is Open, live from each team's journey, and questions the room still has to settle.</div>
        ${[...openSteps(), ...CROSS.opens.map(o => [o[0], o[1], false])].map(([jn, t, f]) => `<div class="dz-hr"><span class="wp dz-open">${esc(jn)}</span> ${esc(t)}${f ? ' <span class="badge st-challenged">To forum</span>' : ''}</div>`).join('')}</div></div></div>`;
}
PAGES.across = {
  w: 1680, title: 'Across all three journeys',
  render(){
    return header('journey') + `<div class="wrap" style="padding-top:24px"><div class="eyebrow">ACROSS ALL THREE JOURNEYS</div><h1 class="title" style="margin:4px 0 6px">Where the Journeys Meet</h1>
      <div class="sub" style="font-size:16px;margin-bottom:18px">The same person can qualify for more than one journey. Settle who leads, what the person sees, and which rule decides it.</div>${acrossHTML()}
      <div class="row" style="margin-top:18px;gap:10px"><a class="btn ghost" href="#/journey/${S.cur}">← Back to the flow</a><a class="btn ghost" href="#/overlaps">More overlap scenarios</a></div></div>`;
  }
};
ACT.crPick = t => { const c = S.cross; c[t.dataset.f] = c[t.dataset.f] === t.dataset.v ? '' : t.dataset.v; c.saved = null; save(); rerender(); };
ACT.crText = t => { S.cross[t.dataset.f] = t.value; save(); };
ACT.crSave = () => { const c = S.cross; c.saved = now();
  record({screen:'Across journeys', what:'One advisor, three journeys, one week', choice:`${c.lead} leads · settled by ${c.rule}${c.sees ? ' · The person sees: ' + c.sees : ''}`, type: /forum/i.test(c.rule) ? 'To forum' : 'Overlap decided'});
  toast('Saved to What we decided'); rerender(); };

/* facilitator compare page: add the cross-journey view under the splits */
(() => { const base = PAGES.compare.render; PAGES.compare.render = function(p){ return base.call(this, p) + `<div class="wrap" style="padding-top:0"><div class="h3" style="font-size:20px;margin-bottom:12px">Across All Three Journeys</div>${acrossHTML()}</div>`; }; })();

/* home is where teams pick the journey: the cards open it, "Create your own" starts a blank one */
(() => { const base = PAGES.home.after; PAGES.home.after = function(p){ base.call(this, p);
  const ids = ['u2k', 'event', 'sales'];
  $$('#home a').forEach(a => { const tx = a.textContent.trim(); const h = a.getAttribute('href') || '';
    const m = tx.match(/^Outcome ([123])/) || h.match(/^#\/pick\/(u2k|event|sales)$/);
    if (m) { const id = /^\d$/.test(m[1]) ? ids[+m[1] - 1] : m[1]; a.setAttribute('href', '#'); a.dataset.act = 'setAud'; a.dataset.aud = JAUD[id]; a.dataset.to = 'journey/' + id; return; }
    if (h === '#/create' || h === '#/pick/blank') { a.setAttribute('href', '#'); a.dataset.act = 'newBlank'; return; }
    if (/^Design a journey$/.test(tx) || h === '#/pick') { a.setAttribute('href', '#'); a.dataset.act = 'homeCards'; } });
}; })();
ACT.homeCards = () => { const e = $('#home [data-act="newBlank"]'); if (e) e.parentElement.scrollIntoView({block:'center', behavior:'smooth'}); };
ACT.newBlank = () => {
  const id = 'c' + uid(); const base = clone(JOURNEYS.u2k);
  const def = Object.assign(base, {id, custom:true, from:null, name:'Our new journey', team: S.aud, badge:'Your own', blurb:'A journey your team designed.'});
  S.custom = S.custom || {}; S.custom[id] = def; S.cur = id; const x = jx(id); x.sstep = 'aud';
  record({screen:'Home', j: def.name, what:'New journey started', choice:'Blank journey · ' + teamName(S.aud), type:'Journey created'});
  secs().setup = true; S.jump = 'sec-setup'; save(); toast('New journey. Start with who it is for, then name it in Tailor the journey.'); go('journey/' + id); };
PAGES.pick = {w: 1440, title: 'Pick a journey', render(p){ setTimeout(() => go(p[0] && JSPEC[p[0]] ? 'journey/' + p[0] : 'home'), 0); return ''; }};
PAGES.create = {w: 1440, title: 'Pick a journey', render(){ setTimeout(() => go('home'), 0); return ''; }};

/* exports: every stage and step with its roles and status */
function stepsExport(jid){
  const x = jx(jid);
  return ordered(x).map(s => ({n: stepNum(x, s), ph: s.ph, st: s.ph === 'setup' ? 'Set it up' : (stageOf(x, s.st) || {}).t, t: s.t, ty: s.ty ? JTYPES[s.ty].n : '', roles: rolesLine(s), status: ST_LBL[s.status][0], raci: s.raci.map(rowShort).join(', ')}));
}
