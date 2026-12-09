/* MAP Journey Designer · design your own journey.
   1 Pick a journey and fit it to your audience · 2 Set it up · 3 Design the always-on flow (edit, add and move
   stages and steps, confirm who decides) · 4 Our journey: the flow your team designed and the roles it decided. */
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
const AUD_SEGS = {
  Advisor:['Advisors, known and unknown', 'Advisors with a recent sales touch', 'Firm or home-office contacts', 'Advisors new to the firm', 'Clients', 'Prospects'],
  Institutional:['Plan sponsors', 'Consultants', 'Institutional decision-makers and their advisers', 'Clients', 'Prospects'],
  SRG:['Firm or home-office contacts', 'Advisors with a recent sales touch', 'Platform and research teams', 'Clients', 'Prospects']
};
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
  return s.st === 0 ? 'Step ' + (same.indexOf(s) + 1) : stageIx(x, s.st) + '.' + (same.indexOf(s) + 1);
}
function jSum(jid){ const sp = jspec(jid); const o = jx(jid).sum || {}; const d = (f, def) => o[f] != null ? o[f] : def;
  return {purpose: d('purpose', sp.purpose), audience: d('audience', sp.audience), start: d('start', sp.start), exits: d('exits', (sp.exits || []).join('\n')),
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

/* =================== 1 PICK =================== */
function pickDefaults(from){
  const sp = JSPEC[from] || SKELETON; const lib = Object.values(OUTCOME_LIB).flat();
  const tags = lib.filter(it => (sp.tags || []).some(t => t.includes(it.split(' (')[0])));
  return {from, team: JAUD[from] || S.aud, name: from && J(from) ? J(from).name : '', segs: sp.audience ? [sp.audience] : [], topic: sp.example || '', type: sp.type || '', start: sp.start || '',
    exits: (sp.exits || []).slice(), channels: (sp.channels || '').split(/,\s*/).filter(Boolean).map(capF), tags, measures: (PICK_MEASURES[from] || []).slice()};
}
const pk = () => S.pick = S.pick || null;
PAGES.pick = {
  w: 1680, title: '1 Pick a journey',
  render(p){
    if (p[0] && (JSPEC[p[0]] || p[0] === 'blank') && S.pickRoute !== p[0]) { S.pick = pickDefaults(p[0] === 'blank' ? '' : p[0]); S.pickRoute = p[0]; }
    if (!p[0]) S.pickRoute = null;
    const d = pk(); const mine = Object.values(S.custom || {});
    const tile = (id, t, sub, d2, n) => `<button class="pat ${d && d.from === id ? 'on' : ''}" data-act="pkFrom" data-j="${id}"><span class="lbl">${n}</span><b>${esc(t)}</b><span>${esc(sub)}</span><span class="small muted" style="margin-top:4px">${esc(d2)}</span></button>`;
    return header('pick') + `<div class="wrap" style="max-width:1240px;margin:0 auto">
      <div class="eyebrow">1 PICK THE JOURNEY</div><h1 class="title" style="margin:4px 0 6px">Pick a Journey, Then Make It Yours</h1>
      <div class="sub" style="font-size:16px">Start from one of the three journeys, or from a blank always-on journey. Then fit it to your audience with the drop-downs. Everything you pick can be changed later in the flow.</div>
      <div class="card" style="margin-top:18px"><div class="h3">Start From</div>
        <div class="pat-row" style="grid-template-columns:repeat(4,1fr)">${['u2k', 'event', 'sales'].map(id => tile(id, JOURNEYS[id].name, JSPEC[id].type, JSPEC[id].purpose, 'Outcome ' + OUTCOME[id].n + ' pattern')).join('')}
          ${tile('', 'Blank always-on journey', 'You choose', 'One empty step in each of the five stages, for a journey none of the three patterns fits.', 'Start from scratch')}</div></div>
      ${d ? pickForm(d) : ''}
      ${mine.length ? `<div class="card" style="margin-top:16px"><div class="h3">Journeys Your Teams Designed</div><table class="tbl" style="margin-top:10px"><thead><tr><th>Journey</th><th>Audience team</th><th>Started from</th><th>Progress</th><th></th></tr></thead><tbody>
        ${mine.map(j => { const x = jx(j.id); const c = jxCounts(x); return `<tr><td style="font-weight:600;color:#0B2E59">${esc(j.name)}</td><td>${esc(teamName(j.team))}</td><td>${esc(j.from && JOURNEYS[j.from] ? JOURNEYS[j.from].name : 'Blank')}</td><td>${c.conf} of ${c.n} steps confirmed${x.saved ? ' · saved ' + esc(x.saved) : ''}</td>
          <td style="white-space:nowrap"><a class="btn ghost sm" href="#/journey/${j.id}">Design the flow</a> <a class="btn ghost sm" href="#/output/${j.id}">Our journey</a> <button class="btn ghost sm" data-act="delCustom" data-id="${j.id}" title="Delete">${ic('trash', 12)}</button></td></tr>`; }).join('')}</tbody></table></div>` : ''}
    </div>`;
  }
};
function pickForm(d){
  const lib = (L, f) => Object.entries(L).map(([c, a]) => `<div class="pk-g"><span class="lbl">${esc(c)}</span>${chipSet('pkTog', f, a, d[f].filter(x => a.includes(x)))}</div>`).join('');
  const sel = (f, lab, opts) => selBox({v: d[f], opts, act:'pkSel', txt:'pkTxt', f, key:'pick', lab});
  return `<div class="card" style="margin-top:16px;border:2px solid #0A63B0"><div class="h3">Fit It to Your Audience</div><div class="small muted" style="margin-top:2px">Proposed answers come from the ${esc(d.from ? JOURNEYS[d.from].name : 'blank')} pattern. Change any of them.</div>
    <div class="pk-grid">
      <label class="field"><span class="lbl">Audience team</span><select class="sel" data-act-change="pkSel" data-f="team">${AUDS.map(a => `<option value="${a}" ${d.team === a ? 'selected' : ''}>${esc(teamName(a))}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">Journey name</span><input class="in" data-act-change="pkTxt" data-f="name" value="${esc(d.name)}" placeholder="e.g., Unknown to known for new advisors"></label>
      ${sel('topic', 'Topic or theme', TOPICS)}
      ${sel('type', 'Journey type', TYPE_OPTS)}
      <div class="field pk-wide">${sel('start', 'Starting signal', KNOWN.start)}</div>
    </div>
    <div class="pk-sec"><span class="lbl">Who it is for · pick any</span>${chipSet('pkTog', 'segs', AUD_SEGS[d.team] || [], d.segs)}</div>
    <div class="pk-sec"><span class="lbl">When people leave · pick any</span>${chipSet('pkTog', 'exits', KNOWN.exits, d.exits)}</div>
    <div class="pk-sec"><span class="lbl">Channels · pick any</span>${chipSet('pkTog', 'channels', KNOWN.ch, d.channels)}</div>
    <div class="pk-two"><div class="pk-sec"><span class="lbl">Journey outcomes</span>${lib(OUTCOME_LIB, 'tags')}</div><div class="pk-sec"><span class="lbl">Success measures</span>${lib(MEASURE_LIB, 'measures')}</div></div>
    <div class="row between" style="margin-top:18px"><span class="small muted">${d.name ? 'Creates a journey for the ' + esc(teamName(d.team)) + '. You design the flow next.' : 'Name the journey to go on.'}</span>
      <div class="row" style="gap:8px"><button class="btn ghost lg" data-act="pkClear">Clear</button><button class="btn lg" data-act="pkCreate" ${d.name.trim() ? '' : 'disabled'}>Set it up →</button></div></div></div>`;
}
ACT.pkFrom = t => { S.pick = pickDefaults(t.dataset.j); S.pickRoute = t.dataset.j || 'blank'; ['topic', 'type', 'start'].forEach(f => OTHER.delete('pick|' + f)); save(); go('pick/' + S.pickRoute); };
ACT.pkSel = t => { const d = pk(); const f = t.dataset.f; if (t.value === '__other') { OTHER.add('pick|' + f); save(); rerender(); const a = $(`textarea[data-act-change="pkTxt"][data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete('pick|' + f); d[f] = t.value; if (f === 'team') d.segs = d.segs.filter(x => (AUD_SEGS[d.team] || []).includes(x) || x === (JSPEC[d.from] || {}).audience); save(); rerender(); };
ACT.pkTxt = t => { pk()[t.dataset.f] = t.value; save(); if (t.dataset.f === 'name') rerender(); };
ACT.pkTog = t => { const d = pk(); const f = t.dataset.f, v = t.dataset.v; d[f] = d[f].includes(v) ? d[f].filter(x => x !== v) : d[f].concat(v); save(); rerender(); };
ACT.pkClear = () => { S.pick = null; S.pickRoute = null; save(); go('pick'); };
ACT.pkCreate = () => {
  const d = pk(); if (!d || !d.name.trim()) return;
  const id = 'c' + uid(); const base = clone(JOURNEYS[d.from] || JOURNEYS.u2k); const sp = JSPEC[d.from] || SKELETON;
  const def = Object.assign(base, {id, custom:true, from: d.from || null, name: d.name.trim(), team: d.team, badge:'Your own', blurb: sp.purpose || 'A journey your team designed.'});
  S.custom = S.custom || {}; S.custom[id] = def; S.cur = id; S.aud = d.team;
  const x = jx(id);
  x.sum = {audience: d.segs.join('; '), start: d.start, exits: d.exits.join('\n'), channels: d.channels.join(', '), example: d.topic, type: d.type, tags: d.tags.slice(), measures: d.measures.slice()};
  record({screen:'Pick', j: def.name, what:'Journey picked: ' + def.name, choice:`From ${d.from ? JOURNEYS[d.from].name : 'a blank journey'} · ${teamName(d.team)} · ${d.type || 'type to decide'}${d.segs.length ? ' · for ' + d.segs.join(', ') : ''}`, type:'Journey created'});
  S.pick = null; S.pickRoute = null; save(); toast('Journey created. Set it up next.'); go('setup/' + id);
};

/* ---------- a step card on the board ---------- */
function stepCard(x, s){
  const on = x.sel === s.key; const c = s.st === 0 ? STAGE_LIST[0].c : (stageOf(x, s.st) || {}).c;
  return `<button class="dz-card ${on ? 'on' : ''}" style="--sc:${c}" data-act="jxSel" data-k="${esc(s.key)}">
    <div class="dz-ch"><span class="dz-num">${esc(stepNum(x, s))}</span>${typeBadge(s.ty)}${s.status !== 'proposed' ? stBadge(s.status) : ''}</div>
    <div class="dz-t">${esc(s.t || 'Untitled step')}</div>
    ${s.ph === 'setup' ? (s.work ? `<div class="dz-p">${esc(s.work)}</div>` : '') : s.person && s.person !== 'No visible step' ? `<div class="dz-p">${ic('user', 11)} ${esc(s.person)}</div>` : s.work ? `<div class="dz-p muted">${esc(s.work)}</div>` : ''}
    <div class="dz-who">${decChip(s.dec)}${s.does.length ? `<span class="wp does"><i>Does</i> ${esc(s.does.slice(0, 2).join(', '))}${s.does.length > 2 ? ' +' + (s.does.length - 2) : ''}</span>` : ''}</div>
    ${s.br ? `<div class="dz-br">◆ ${esc(s.br.split('?')[0])}?</div>` : ''}
    ${s.raci.length ? `<div class="dz-rows">${s.raci.map(rowChip).join('')}</div>` : ''}
  </button>`;
}

/* ---------- the editor panel ---------- */
function teamChips(field, s, list){
  return `<div class="chips">${list.map(t => `<span class="chip sm round ${(s[field] || []).includes(t) ? 'on' : ''}" data-act="jxTog" data-f="${field}" data-v="${esc(t)}" title="${esc(TEAM_NOTE[t] || '')}">${esc(t)}</span>`).join('')}</div>`;
}
const stepSel = (s, f, lab, opts, none) => selBox({v: s[f], opts, act:'jxPick', txt:'jxF', f, key: s.key, lab, none});
function stepEditorPanel(x){
  if (x.sel && x.sel.startsWith('stage:')) return stageEditorPanel(x, +x.sel.slice(6));
  const s = x.steps.find(y => y.key === x.sel);
  if (!s) return `<div class="card dz-ed"><div class="h3">Pick a step or a stage</div><div class="sub" style="margin-top:6px">Click a step to change it with the drop-downs and confirm who decides, who does the work and who has a say. Click a stage heading to rename it, or add a stage. Use <b>+ Add a step</b> to add a step from a list of known steps, or write your own.</div>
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
      ${setup ? '' : `<div class="dz-2"><label class="field"><span class="lbl">Stage</span><select class="sel" data-act-change="jxStage">${x.stages.map((g, i) => `<option value="${g.id}" ${g.id === s.st ? 'selected' : ''}>${i + 1} ${esc(g.t)}</option>`).join('')}</select></label>
        <label class="field"><span class="lbl">Type</span><select class="sel" data-act-change="jxF" data-f="ty">${Object.keys(JTYPES).map(k => `<option value="${k}" ${s.ty === k ? 'selected' : ''}>${JTYPES[k].n}${k === 'indiv' ? ' (future)' : ''}</option>`).join('')}</select></label></div>
      ${stepSel(s, 'person', 'What the person experiences', KNOWN.person)}`}
      ${stepSel(s, 'work', setup ? 'What this journey needs here' : 'The work', setup ? uniq([...(KNOWN.setupWork[s.id] || []), ...Object.values(KNOWN.setupWork).flat()]) : KNOWN.work)}
      ${setup ? '' : `${stepSel(s, 'sin', 'Signal in', KNOWN.sin)}${stepSel(s, 'out', 'Output', KNOWN.out)}
        <div class="field"><span class="lbl">Channels · pick any</span>${chipSet('jxCh', 'ch', KNOWN.ch, chs)}</div>`}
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
      <div class="field"><span class="lbl">RACI rows</span><div class="dz-rowpick">${rowsFor.map(k => `<span class="dz-row pick ${s.raci.includes(k) ? 'on' : ''}" data-act="jxRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div>
        <div class="dz-rowpick" style="margin-top:4px">${other.filter(k => s.raci.includes(k)).map(k => `<span class="dz-row pick on" data-act="jxRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div>
        ${s.raci.length ? `<div class="small muted">${s.raci.map(k => esc(rowTitle(k))).join(' · ')}</div>` : ''}</div>
      ${stepSel(s, 'ai', 'AI assist (assistive only, a person approves)', KNOWN.ai, 'No AI assist')}
      ${setup ? '' : `<label class="field"><span class="lbl">Measure: KPI category</span><select class="sel" data-act-change="jxF" data-f="mc"><option value="">Pick a category</option>${Object.keys(MEASURE_LIB).map(k => `<option ${s.mc === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
        ${stepSel(s, 'mm', 'Metric', metricOpts)}
        ${stepSel(s, 'tag', 'Outcome tag', tagOpts)}
        ${stepSel(s, 'br', 'Branch (Yes/No, where one exists)', KNOWN.br, 'No branch')}`}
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
function summaryCard(j, x){
  const m = jSum(j.id);
  if (x.editSum) return `<div class="card dz-sum"><div class="row between"><div class="h3">Journey Summary</div><button class="btn sm" data-act="jxSumEdit">Done</button></div>
    <div class="dz-sumg" style="margin-top:12px">${[['purpose', 'Purpose'], ['audience', 'Audience'], ['start', 'Starting signal'], ['exits', 'Exits (one per line)'], ['channels', 'Channels'], ['example', 'Topic or example']].map(([f, l]) => `<label class="field"><span class="lbl">${l}</span><textarea class="ta" style="min-height:64px" data-act-change="jxSum" data-f="${f}">${esc(m[f])}</textarea></label>`).join('')}</div></div>`;
  return `<div class="card dz-sum"><div class="dz-sumg">
    <div><div class="lbl">Purpose</div><div class="dz-sv">${esc(m.purpose || 'Not set yet')}</div><div class="lbl" style="margin-top:10px">Audience</div><div class="dz-sv">${esc(m.audience || 'Not set yet')}</div></div>
    <div><div class="lbl">Type</div><div class="dz-sv"><b>${esc(m.type || 'To decide')}</b></div><div class="lbl" style="margin-top:10px">Starting signal</div><div class="dz-sv">${esc(m.start || 'Not set yet')}</div></div>
    <div><div class="lbl">Exits</div><ul class="dz-ul">${m.exits.split('\n').filter(Boolean).map(e => `<li>${esc(e)}</li>`).join('') || '<li class="muted">Not set yet</li>'}</ul></div>
    <div><div class="lbl">Outcomes</div><div class="dz-sv">${m.tags ? esc(m.tags.join(' · ') || 'Not set yet') : m.tagLines.map(t => `<div>${esc(t)}</div>`).join('')}</div><div class="lbl" style="margin-top:10px">Channels</div><div class="dz-sv">${esc(m.channels || 'Not set yet')}</div>${m.example ? `<div class="small muted" style="margin-top:6px">Topic: ${esc(m.example)}</div>` : ''}</div>
  </div><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn ghost sm" data-act="jxSumEdit">${ic('edit', 12)} Edit summary</button></div></div>`;
}
function jToolbar(j, last){
  return `<div class="row" style="gap:8px"><button class="btn ghost" data-modal="Libs">${ic('book', 13)} Libraries</button><button class="btn ghost" data-act="jxResetAll">${ic('refresh', 13)} Start again</button>${last || ''}</div>`;
}

/* =================== 2 SET IT UP =================== */
PAGES.setup = {
  w: 1680, journey: true, title: p => 'Set it up · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const x = jx(j.id); const sp = jspec(j.id);
    if (x.sel && (x.sel.startsWith('stage:') || (jxStep(x.sel) || {}).ph !== 'setup')) x.sel = null;
    return header('setup') + `<div class="wrap" style="padding-top:24px">
      <div class="row between" style="align-items:flex-end"><div><div class="eyebrow">2 SET IT UP · ONCE PER JOURNEY</div><h1 class="title" style="margin:4px 0 0">${esc(tc(j.name))}</h1>
        <div class="sub" style="margin-top:6px;font-size:16px">Four steps before the journey goes live. Change each one for the ${esc(teamName(S.aud))}, add a step if you need one, and confirm who decides.</div></div>${jToolbar(j, `<button class="btn lg" data-act="jxSaveGo">Save and design the flow →</button>`)}</div>
      ${region('prog', () => progressLine(jxCur(), 'setup'))}
      <div class="dz-main"><div>
        ${region('board', () => setupBoard(j, jxCur()))}
        <div class="dz-two" style="margin-top:18px">
          <div class="card"><div class="row between"><div class="h3">What the Brief Must Settle</div><a class="btn ghost sm" href="#/brief/${j.id}">Open the brief →</a></div>
            <div class="dz-settle">${(sp.settle || []).map(([h, t], i) => `<div><span class="dz-pn">${i + 1}</span><div><b>${esc(h)}</b><div class="small" style="font-size:13px;line-height:19px;margin-top:2px">${esc(t)}</div></div></div>`).join('') || '<div class="muted">Write the brief to set these.</div>'}</div></div>
          <div class="card"><div class="h3">Where the Room Will Debate</div>
            <div class="lbl" style="margin-top:12px">Hardest rows for this journey</div>
            <div style="margin-top:6px">${(sp.hardest || []).map(k => `<div class="dz-hr">${rowChip(k)} ${esc(rowDef(k).t)}</div>`).join('') || '<span class="muted small">None flagged yet</span>'}</div>
            ${sp.openQ ? `<div class="lbl" style="margin-top:14px">Open question</div><div style="font-weight:600;color:#0B2E59;margin:4px 0 6px">${esc(sp.openQ)}</div>
              <textarea class="ta" style="min-height:56px" placeholder="Your table's answer, or who settles it and by when" data-act-change="jxOq">${esc(x.oq || '')}</textarea>` : ''}
            <div class="dz-note" style="margin-top:14px">${esc(SETUP_RULE)}</div></div></div>
      </div><div class="dz-side">${region('editor', () => stepEditorPanel(jxCur()))}</div></div></div>`;
  }
};
function setupBoard(j, x){
  const st = x.steps.filter(s => s.ph === 'setup');
  return `<div class="dz-setup">${st.map((s, i) => `<div class="dz-scol">${i ? '<span class="dz-arrow">→</span>' : ''}${stepCard(x, s)}${setupRowsTable(s)}</div>`).join('')}
    <button class="dz-add tall" data-act="jxAdd" data-st="0">${ic('plus', 14)} Add a set-up step</button></div>
    <div class="dz-note" style="margin-top:10px">Governance check: ${esc(SETUP4[2].note)}</div>`;
}
function setupRowsTable(s){
  if (!s.raci.length) return '';
  return `<div class="dz-rt">${s.raci.map(k => { const w = who(k); const ai = /R/.test(w.ai || '');
    return `<div class="dz-rtr"><div class="dz-rth">${rowChip(k)} ${esc(rowDef(k).t)}</div>
      <div class="small"><b>A</b> ${esc(w.decides || '—')} · <b>R</b> ${esc([...w.does, ...(ai ? ['AI agents'] : [])].join(', ') || '—')}${w.say.length ? ` · <b>C</b> ${esc(w.say.join(', '))}` : ''}</div></div>`; }).join('')}</div>`;
}

/* =================== 3 DESIGN THE FLOW =================== */
PAGES.journey = {
  w: 1680, journey: true, title: p => 'Design the flow · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const x = jx(j.id); const sp = jspec(j.id);
    if (x.sel && !x.sel.startsWith('stage:') && (jxStep(x.sel) || {}).ph !== 'run') x.sel = null;
    return header('journey') + `<div class="wrap" style="padding-top:24px">
      <div class="row between" style="align-items:flex-end"><div><div class="eyebrow">3 DESIGN THE ALWAYS-ON FLOW${OUTCOME[j.from || j.id] ? ' · OUTCOME ' + OUTCOME[j.from || j.id].n + ' PATTERN' : ''}</div><h1 class="title" style="margin:4px 0 0">${esc(tc(j.name))}</h1>
        <div class="sub" style="margin-top:6px;font-size:16px">${esc(teamName(S.aud))}. Change, add and move stages and steps, then confirm the roles on each step.</div></div>${jToolbar(j, `<a class="btn ghost" href="#/across">Across journeys</a><button class="btn lg" data-act="jxSave">Save and see our journey →</button>`)}</div>
      <div style="margin-top:16px">${region('sum', () => summaryCard(j, jxCur()))}</div>
      ${region('prog', () => progressLine(jxCur(), 'run'))}
      <div class="dz-main"><div>
        <div class="dz-loop">${RUN_LOOP.map((t, i) => `<span>${i + 1}. ${esc(t)}</span>`).join('<b>→</b>')}<span class="dz-loopic">${ic('refresh', 14)}</span></div>
        ${region('board', () => runBoard(j, jxCur()))}
        <div class="dz-all"><span class="lbl" style="color:#fff">All stages · RACI 2.12</span> ${esc(ALL_STAGES_ROW.covers)}. <b>Decides:</b> ${esc(ALL_STAGES_ROW.dec)} · <b>Does the work:</b> ${esc(ALL_STAGES_ROW.does)}</div>
        <div class="dz-two" style="margin-top:18px">
          <div class="card"><div class="h3">Rules That Matter Most</div><ul class="dz-ul" style="margin-top:10px">${(sp.rules || []).map(r => `<li>${esc(r)}</li>`).join('') || '<li class="muted">None set yet</li>'}</ul>
            <div class="small muted" style="margin-top:8px">Global rules (frequency, priority, suppression) are set once for the platform: RACI 1.6, marketing leadership decides.</div></div>
          <div class="card"><div class="h3">What If…</div><div class="small muted" style="margin:4px 0 10px">Answer each in a line. The answers save with the journey.</div>
            ${(sp.whatifs || []).map((w, i) => `<div style="margin-bottom:12px"><div style="font-weight:600;color:#0B2E59;font-size:14px;line-height:20px">${esc(w)}</div><textarea class="ta" style="min-height:44px;margin-top:6px" placeholder="Who decides, and what happens" data-act-change="jxWi" data-i="${i}">${esc((x.wi || {})[i] || '')}</textarea></div>`).join('') || '<div class="muted">None yet</div>'}</div></div>
      </div><div class="dz-side">${region('editor', () => stepEditorPanel(jxCur()))}</div></div></div>`;
  }
};
function runBoard(j, x){
  const m = jSum(j.id); const n = x.stages.length;
  return `<div class="dz-flowwrap"><div class="dz-flowin"><span class="lbl">Starts when</span>${esc(m.start || 'Set the starting signal')}</div>
    <div class="dz-board" style="grid-template-columns:repeat(${n},minmax(196px,1fr)) 92px">${x.stages.map((g, i) => { const steps = x.steps.filter(s => s.st === g.id); const sel = x.sel === 'stage:' + g.id;
    return `<div class="dz-col">${i ? '<span class="dz-colarrow">→</span>' : ''}<button class="dz-sh ${sel ? 'on' : ''}" style="background:${g.c}" data-act="jxSel" data-k="stage:${g.id}" title="Click to rename, move or delete this stage"><span class="dz-sn">${i + 1}</span><div style="text-align:left"><b>${esc(g.t)}</b><div class="dz-ss">${esc(g.sub || '')}</div></div><span class="dz-shed">${ic('edit', 12)}</span></button>
      <div class="dz-sm"><div>${esc(g.covers || '')}</div>${g.rows.length ? `<div class="dz-rows" style="margin-top:6px">${g.rows.map(rowChip).join('')}</div>` : ''}${g.dec ? `<div style="margin-top:4px"><b>Decides:</b> ${esc(g.dec)}</div>` : ''}</div>
      ${steps.map(s => stepCard(x, s)).join('<span class="dz-down">↓</span>')}
      <button class="dz-add" data-act="jxAdd" data-st="${g.id}">${ic('plus', 13)} Add a step</button></div>`; }).join('')}
    <button class="dz-add dz-addstage" data-act="stAdd" data-after="${x.stages[n - 1] ? x.stages[n - 1].id : ''}">${ic('plus', 14)} Add a stage</button></div>
    <div class="dz-flowout"><span class="lbl">Leaves when</span>${esc(m.exits.split('\n').filter(Boolean).join(' · ') || 'Set the exits')}</div></div>`;
}

/* ---------- actions: steps ---------- */
const markEdited = s => { if (s.status !== 'forum' || s.dec !== DECIDES_OPEN) s.status = 'changed'; };
const jxRe = (...r) => { save(); refresh(...(r.length ? r : ['board', 'prog', 'editor'])); };
ACT.jxSel = t => { const x = jxCur(); x.sel = t.dataset.k || null; save(); refresh('board', 'editor'); };
ACT.jxF = t => { const s = jxStep(jxCur().sel); if (!s) return; s[t.dataset.f] = t.value; markEdited(s); jxRe('board', 'prog'); const h = $('.dz-ed .h3'); if (h && t.dataset.f === 't') h.textContent = t.value || 'Untitled step'; };
const FILL = ['ty', 'person', 'work', 'sin', 'out', 'ch', 'dec', 'does', 'say', 'raci', 'ai', 'mc', 'mm', 'tag', 'br'];
ACT.jxPick = t => { const x = jxCur(); const s = jxStep(x.sel); if (!s) return; const f = t.dataset.f; const k = s.key + '|' + f;
  if (t.value === '__other') { OTHER.add(k); refresh('editor'); const a = $(`.dz-ed textarea[data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete(k); s[f] = t.value; markEdited(s);
  const tpl = f === 't' && s.ph === 'run' && KNOWN.steps[t.value];
  if (tpl && (s.added || confirm('Fill in this step with the details of the known step "' + t.value + '"? Your roles for it are replaced.'))) { FILL.forEach(g => s[g] = clone(tpl[g])); toast('Filled in from the known step. Change anything that differs for your audience.'); }
  jxRe(); };
ACT.jxCh = t => { const s = jxStep(jxCur().sel); if (!s) return; const a = (s.ch || '').split(/,\s*/).filter(Boolean).map(capF); const v = t.dataset.v;
  s.ch = (a.includes(v) ? a.filter(y => y !== v) : a.concat(v)).join(', '); markEdited(s); jxRe(); };
ACT.jxStage = t => { const x = jxCur(); const s = jxStep(x.sel); if (!s) return; const n = +t.value; x.steps.splice(x.steps.indexOf(s), 1); const last = x.steps.map(y => y.st).lastIndexOf(n);
  x.steps.splice(last < 0 ? x.steps.length : last + 1, 0, s); s.st = n; markEdited(s); jxRe(); };
ACT.jxDec = t => { const s = jxStep(jxCur().sel); if (!s) return; s.dec = s.dec === t.dataset.v ? '' : t.dataset.v; s.say = s.say.filter(y => y !== s.dec); markEdited(s); jxRe(); };
ACT.jxTog = t => { const s = jxStep(jxCur().sel); if (!s) return; const f = t.dataset.f, v = t.dataset.v; if (f === 'say' && v === s.dec) { toast(v + ' decides this step, so it already has more than a say'); return; } s[f] = s[f].includes(v) ? s[f].filter(y => y !== v) : s[f].concat(v); markEdited(s); jxRe(); };
ACT.jxRow = t => { const s = jxStep(jxCur().sel); if (!s) return; const v = t.dataset.v; s.raci = s.raci.includes(v) ? s.raci.filter(y => y !== v) : s.raci.concat(v).sort((a, b) => a.localeCompare(b, undefined, {numeric:true})); markEdited(s); jxRe(); };
const rolesLine = s => `${s.dec === DECIDES_OPEN ? 'Decides: Open' : (s.dec || 'No one') + ' decides'}${s.does.length ? ' · Does the work: ' + s.does.join(', ') : ''}${s.say.length ? ' · Has a say: ' + s.say.join(', ') : ''}`;
ACT.jxConfirm = () => { const x = jxCur(); const s = jxStep(x.sel); if (!s || !s.dec) return;
  if (s.status === 'confirmed') { s.status = 'changed'; jxRe(); return; }
  s.status = 'confirmed'; record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Roles confirmed: ' + rolesLine(s), type:'Roles confirmed', step: s.key});
  toast('Roles confirmed and saved to What we decided'); jxRe(); };
ACT.jxForum = () => { const x = jxCur(); const s = jxStep(x.sel); if (!s) return;
  if (s.status === 'forum') { s.status = 'changed'; jxRe(); return; }
  s.status = 'forum'; record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Open: who decides goes to the leadership forum' + (s.raci.length ? ' (RACI ' + s.raci.map(rowShort).join(', ') + ')' : ''), type:'To forum', step: s.key});
  toast('Sent to the leadership forum'); jxRe(); };
ACT.jxReset = () => { const x = jxCur(); const s = jxStep(x.sel); const p = proposedSteps(S.cur).find(y => y.key === s.key); if (!p) return;
  if (!stageOf(x, p.st) && p.st) p.st = s.st; x.steps.splice(x.steps.indexOf(s), 1, p); save(); rerender(); toast('Back to the proposed step'); };
ACT.jxDel = () => { const x = jxCur(); const s = jxStep(x.sel); if (!s || !confirm('Delete "' + (s.t || 'this step') + '"?')) return; x.steps.splice(x.steps.indexOf(s), 1); x.sel = null; save(); rerender(); toast('Step deleted'); };
ACT.jxMove = t => { const x = jxCur(); const s = jxStep(x.sel); const same = x.steps.filter(y => y.st === s.st); const o = same[same.indexOf(s) + +t.dataset.d]; if (!o) return;
  const a = x.steps.indexOf(s), b = x.steps.indexOf(o); [x.steps[a], x.steps[b]] = [x.steps[b], x.steps[a]]; markEdited(s); jxRe(); };
ACT.jxAdd = t => { const x = jxCur(); const n = +t.dataset.st; const g = stageOf(x, n);
  const s = {key: 'n' + uid(), id:'', ph: n ? 'run' : 'setup', st: n, t:'', ty: n ? 'push' : '', person:'', work:'', sin:'', out:'', ch:'', dec:'Audience team', does:[], say:[], raci: g ? g.rows.slice() : [], ai:'', mc:'', mm:'', tag:'', br:'', status:'changed', added:true};
  const last = x.steps.map(y => y.st).lastIndexOf(n); x.steps.splice(last < 0 ? x.steps.length : last + 1, 0, s); x.sel = s.key; save(); refresh('board', 'prog', 'editor');
  const sel = $('.dz-ed select[data-f="t"]'); if (sel) sel.focus(); toast('Pick a known step to fill it in, or choose Other to write your own'); };

/* ---------- actions: stages ---------- */
const curStage = () => { const x = jxCur(); return x.sel && x.sel.startsWith('stage:') ? stageOf(x, +x.sel.slice(6)) : null; };
ACT.stF = t => { const g = curStage(); if (!g) return; g[t.dataset.f] = t.value; g.edited = true; save(); refresh('board'); };
ACT.stPick = t => { const g = curStage(); if (!g) return; const f = t.dataset.f; const k = 'stage' + g.id + '|' + f;
  if (t.value === '__other') { OTHER.add(k); refresh('editor'); const a = $(`.dz-ed textarea[data-f="${f}"]`); if (a) a.focus(); return; }
  OTHER.delete(k); g[f] = t.value; g.edited = true; save(); refresh('board', 'editor'); };
ACT.stRow = t => { const g = curStage(); if (!g) return; const v = t.dataset.v; g.rows = g.rows.includes(v) ? g.rows.filter(y => y !== v) : g.rows.concat(v).sort((a, b) => a.localeCompare(b, undefined, {numeric:true})); save(); refresh('board', 'editor'); };
ACT.stMove = t => { const x = jxCur(); const g = curStage(); const i = x.stages.indexOf(g); const k = i + +t.dataset.d; if (k < 0 || k >= x.stages.length) return; [x.stages[i], x.stages[k]] = [x.stages[k], x.stages[i]]; save(); refresh('board', 'editor'); };
ACT.stAdd = t => { const x = jxCur(); const id = Math.max(5, ...x.stages.map(g => g.id)) + 1; const after = x.stages.findIndex(g => g.id === +t.dataset.after);
  const g = {id, t:'New stage', sub:'', c: STAGE_COLORS[(id - 6) % STAGE_COLORS.length], rows:[], covers:'', dec:'Audience team', added:true};
  x.stages.splice(after < 0 ? x.stages.length : after + 1, 0, g); x.sel = 'stage:' + id; OTHER.delete('stage' + id + '|t');
  record({screen:'Journey', what: J(S.cur).name + ' · new stage', choice:'Stage added after ' + (x.stages[after] ? x.stages[after].t : 'the last stage'), type:'Stage added'});
  save(); refresh('board', 'editor'); toast('Stage added. Name it, then add steps to it.'); };
ACT.stDel = () => { const x = jxCur(); const g = curStage(); if (!g || x.stages.length < 2) return; const i = x.stages.indexOf(g); const to = x.stages[i ? i - 1 : 1];
  const n = x.steps.filter(s => s.st === g.id).length;
  if (!confirm(`Delete the stage "${g.t}"?` + (n ? ` Its ${n} step${n === 1 ? '' : 's'} move to "${to.t}".` : ''))) return;
  x.steps.forEach(s => { if (s.st === g.id) { s.st = to.id; markEdited(s); } }); x.stages.splice(i, 1); x.sel = null;
  record({screen:'Journey', what: J(S.cur).name + ' · stage: ' + g.t, choice:'Stage deleted' + (n ? ', steps moved to ' + to.t : ''), type:'Stage deleted'}); save(); rerender(); };

/* ---------- actions: summary and saving ---------- */
ACT.jxSumEdit = () => { const x = jxCur(); x.editSum = !x.editSum; save(); refresh('sum'); };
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
ACT.jxSave = () => { jxSaveNow(); toast('Journey saved'); go('output/' + S.cur); };
ACT.jxSaveGo = () => { jxSaveNow(); toast('Set-up saved. Now design the flow.'); go('journey/' + S.cur); };

/* =================== 4 OUR JOURNEY (the output) =================== */
function flowBox(x, s){
  const st = stageOf(x, s.st) || {};
  return `<div class="of-box" style="--sc:${st.c}"><div class="dz-ch"><span class="dz-num">${esc(stepNum(x, s))}</span>${typeBadge(s.ty)}</div><div class="of-t">${esc(s.t || 'Untitled step')}</div>
    ${s.person && s.person !== 'No visible step' ? `<div class="of-p">${ic('user', 11)} ${esc(s.person)}</div>` : ''}${s.ch ? `<div class="of-ch">${esc(s.ch)}</div>` : ''}
    <div class="dz-who" style="margin-top:2px">${decChip(s.dec)}</div>${s.br ? `<div class="of-br">◆ ${esc(s.br)}</div>` : ''}</div>`;
}
function rolesTable(x, ph){
  const steps = ordered(x).filter(s => s.ph === ph);
  return `<table class="tbl"><thead><tr><th style="width:17%">${ph === 'setup' ? 'Set-up step' : 'Stage · step'}</th><th style="width:13%">Decides</th><th>Does the work</th><th>Has a say</th>${ph === 'run' ? '<th style="width:14%">AI assist</th><th style="width:13%">Measure</th>' : ''}<th style="width:7%">RACI</th><th style="width:9%">Status</th></tr></thead><tbody>
    ${steps.map(s => `<tr><td><b style="color:#0B2E59">${esc(stepNum(x, s))} ${esc(s.t)}</b>${ph === 'run' ? `<div class="small muted">${esc((stageOf(x, s.st) || {}).t || '')}</div>` : ''}</td><td>${s.dec === DECIDES_OPEN ? '<span class="wp dz-open">Open</span>' : esc(s.dec || '—')}</td><td>${esc(s.does.join(', ') || '—')}</td><td>${esc(s.say.join(', ') || '—')}</td>
      ${ph === 'run' ? `<td>${esc(s.ai || '—')}</td><td>${esc([s.mc, s.mm].filter(Boolean).join(': ') || '—')}</td>` : ''}<td>${esc(s.raci.map(rowShort).join(', '))}</td><td>${stBadge(s.status)}</td></tr>`).join('')}</tbody></table>`;
}
PAGES.output = {
  w: 1680, journey: true, title: p => 'Our journey · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const x = jx(j.id); const m = jSum(j.id); const sp = jspec(j.id);
    const c = jxCounts(x); const open = x.steps.filter(s => s.dec === DECIDES_OPEN); const notyet = x.steps.filter(s => s.status !== 'confirmed' && s.dec !== DECIDES_OPEN);
    const wis = (sp.whatifs || []).map((w, i) => [w, (x.wi || {})[i]]).filter(a => a[1]);
    return header('output') + `<div class="wrap" style="padding-top:24px">
      <div class="row between" style="align-items:flex-end"><div><div class="eyebrow">4 OUR JOURNEY · ${esc(teamName(S.aud).toUpperCase())}</div><h1 class="title" style="margin:4px 0 0">${esc(tc(j.name))}</h1>
        <div class="sub" style="margin-top:6px;font-size:16px">The always-on journey your team designed, and who decides, does the work and has a say at each step. ${x.saved ? 'Saved ' + esc(x.saved) + '.' : 'Not saved yet.'}</div></div>
        <div class="row" style="gap:8px"><a class="btn ghost" href="#/journey/${j.id}">${ic('edit', 13)} Edit the flow</a><button class="btn lg" data-act="outDoc">${ic('download', 14)} Download (Word)</button></div></div>
      <div class="of-sum">${[['Audience', m.audience], ['Type', m.type], ['Purpose', m.purpose], ['Topic', m.example], ['Channels', m.channels], ['Outcomes', m.tags ? m.tags.join(' · ') : m.tagLines.join(' · ')], ['Success measures', m.measures ? m.measures.join(' · ') : '']].filter(a => a[1]).map(([l, v]) => `<div><span class="lbl">${l}</span><div>${esc(v)}</div></div>`).join('')}</div>
      <div class="of-stats"><span><b>${x.stages.length}</b> stages</span><span><b>${x.steps.filter(s => s.ph === 'run').length}</b> steps in the flow</span><span><b>${c.conf}</b> of ${c.n} steps with roles confirmed</span>${open.length ? `<span class="dz-o"><b>${open.length}</b> still Open</span>` : ''}</div>
      <div class="h3" style="font-size:19px;margin:22px 0 10px">Set It Up · Once</div>
      <div class="of-setup">${x.steps.filter(s => s.ph === 'setup').map(s => `<div class="of-box" style="--sc:${STAGE_LIST[0].c}"><span class="dz-num">${esc(stepNum(x, s))}</span><div class="of-t">${esc(s.t)}</div><div class="dz-who">${decChip(s.dec)}</div></div>`).join('<span class="of-arr">→</span>')}<span class="of-arr">→</span><div class="of-live">Live, always on</div></div>
      <div class="h3" style="font-size:19px;margin:24px 0 10px">The Always-On Flow</div>
      <div class="dz-flowin" style="margin-bottom:10px"><span class="lbl">Starts when</span>${esc(m.start || 'To set')}</div>
      <div class="of-flow">
        ${x.stages.map((g, i) => { const st = x.steps.filter(s => s.st === g.id); return `${i ? '<span class="of-arr">→</span>' : ''}<div class="of-stage"><div class="of-sh" style="background:${g.c}">${i + 1} ${esc(g.t)}</div>
          <div class="of-steps">${st.length ? st.map(s => flowBox(x, s)).join('<span class="of-down">↓</span>') : '<div class="small muted" style="padding:8px">No steps yet</div>'}</div></div>`; }).join('')}
      </div><div class="dz-flowout" style="margin-top:10px"><span class="lbl">Leaves when</span>${esc(m.exits.split('\n').filter(Boolean).join(' · ') || 'To set')}</div>
      <div class="of-loop">${ic('refresh', 15)} Always on. People enter whenever they act or qualify, results are measured as they happen, and the team tunes message, timing or audience before it loops back to the start.</div>
      <div class="h3" style="font-size:19px;margin:26px 0 10px">Roles and Responsibilities We Decided</div>
      <div class="lbl" style="margin-bottom:6px">Set it up</div>${rolesTable(x, 'setup')}
      <div class="lbl" style="margin:16px 0 6px">The flow</div>${rolesTable(x, 'run')}
      <div class="dz-two" style="margin-top:18px">
        <div class="card"><div class="h3">Still to Settle</div>
          ${open.length ? `<div class="lbl" style="margin-top:10px">Decides is Open</div>${open.map(s => `<div class="dz-hr">${esc(stepNum(x, s))} ${esc(s.t)}${s.status === 'forum' ? ' <span class="badge st-challenged">To forum</span>' : ''}</div>`).join('')}` : ''}
          ${notyet.length ? `<div class="lbl" style="margin-top:10px">Roles not confirmed yet</div><div class="small" style="font-size:13px;line-height:20px">${notyet.map(s => esc(stepNum(x, s) + ' ' + s.t)).join(' · ')}</div>` : ''}
          ${!open.length && !notyet.length ? '<div class="sub" style="margin-top:8px">Every step has its roles confirmed.</div>' : ''}
          ${sp.openQ ? `<div class="lbl" style="margin-top:12px">Open question</div><div style="font-size:14px;line-height:20px"><b>${esc(sp.openQ)}</b><br>${esc(x.oq || 'No answer yet')}</div>` : ''}</div>
        <div class="card"><div class="h3">What-Ifs We Answered</div>${wis.length ? wis.map(([q, a]) => `<div style="margin-top:10px;font-size:14px;line-height:20px"><b style="color:#0B2E59">${esc(q)}</b><br>${esc(a)}</div>`).join('') : '<div class="sub" style="margin-top:8px">None answered yet. Answer them on the flow page.</div>'}</div></div>
    </div>`;
  }
};
ACT.outDoc = () => {
  const j = J(S.cur); const x = jx(j.id); const m = jSum(j.id); const sp = jspec(j.id);
  const tbl = ph => `<table><tr><th>${ph === 'setup' ? 'Set-up step' : 'Stage · step'}</th><th>Decides</th><th>Does the work</th><th>Has a say</th>${ph === 'run' ? '<th>AI assist</th><th>Measure</th>' : ''}<th>RACI</th><th>Status</th></tr>${ordered(x).filter(s => s.ph === ph).map(s => `<tr><td>${esc(stepNum(x, s))} ${esc(s.t)}${ph === 'run' ? '<br><i>' + esc((stageOf(x, s.st) || {}).t || '') + '</i>' : ''}</td><td>${esc(s.dec || '—')}</td><td>${esc(s.does.join(', '))}</td><td>${esc(s.say.join(', '))}</td>${ph === 'run' ? `<td>${esc(s.ai)}</td><td>${esc([s.mc, s.mm].filter(Boolean).join(': '))}</td>` : ''}<td>${esc(s.raci.map(rowShort).join(', '))}</td><td>${ST_LBL[s.status][0]}</td></tr>`).join('')}</table>`;
  let b = `<h1>${esc(j.name)}</h1><p>${esc(teamName(audOfJ(j.id)))} · exported ${esc(now())}. Illustrative journey on a proposed operating model. Owners are proposed, not approved.</p>
    <table>${[['Audience', m.audience], ['Type', m.type], ['Purpose', m.purpose], ['Topic', m.example], ['Starts when', m.start], ['Leaves when', m.exits.split('\n').join('; ')], ['Channels', m.channels], ['Outcomes', m.tags ? m.tags.join(', ') : m.tagLines.join('; ')], ['Success measures', m.measures ? m.measures.join(', ') : '']].filter(a => a[1]).map(([l, v]) => `<tr><th style="width:22%">${l}</th><td>${esc(v)}</td></tr>`).join('')}</table>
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

/* home: journey cards and "design a journey" open the pick step */
(() => { const base = PAGES.home.after; PAGES.home.after = function(p){ base.call(this, p);
  $$('#home [data-act="setAud"][data-to^="journey/"]').forEach(a => { a.dataset.to = 'pick/' + a.dataset.to.split('/')[1]; });
  $$('#home a[href="#/create"]').forEach(a => a.setAttribute('href', '#/pick/blank'));
  $$('#home a').forEach(a => { const tx = a.textContent.trim(); if (/^Design a journey$/.test(tx)) a.setAttribute('href', '#/pick');
    const m = tx.match(/^Outcome ([123])/); if (m) a.setAttribute('href', '#/pick/' + ['u2k', 'event', 'sales'][+m[1] - 1]); }); }; })();
PAGES.create = {w: 1440, title: 'Pick a journey', render(){ setTimeout(() => go('pick'), 0); return ''; }};

/* exports: every stage and step with its roles and status */
function stepsExport(jid){
  const x = jx(jid);
  return ordered(x).map(s => ({n: stepNum(x, s), ph: s.ph, st: s.ph === 'setup' ? 'Set it up' : (stageOf(x, s.st) || {}).t, t: s.t, ty: s.ty ? JTYPES[s.ty].n : '', roles: rolesLine(s), status: ST_LBL[s.status][0], raci: s.raci.map(rowShort).join(', ')}));
}
