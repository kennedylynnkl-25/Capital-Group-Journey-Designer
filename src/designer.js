/* MAP Journey Designer · editable journeys (Parts A to E).
   Each table edits the set-up and the run stages of its journey, adds steps, confirms who decides,
   does the work and has a say on every step, and saves the result to What we decided. */
'use strict';

const jspec = jid => { const j = J(jid); return JSPEC[jid] || JSPEC[j.from] || SKELETON; };
function proposedSteps(jid){
  const sp = jspec(jid);
  const setup = SETUP4.map(s => ({id:s.id, ph:'setup', st:0, t:s.t, ty:'', person:'', work:(sp.setup || {})[s.id] || '', sin:'', out:'', ch:'', dec:s.dec, does:s.does.slice(), say:s.say.slice(), raci:s.rows.slice(), ai:'', mc:'', mm:'', tag:'', br:''}));
  const run = sp.steps.map(mkStep);
  return [...setup, ...run].map(s => Object.assign(s, {key: s.ph === 'setup' ? s.id : 'r' + s.id, status:'proposed'}));
}
function jx(jid){
  S.jx = S.jx || {};
  if (!S.jx[jid] || S.jx[jid].v !== 1) S.jx[jid] = {v:1, steps: proposedSteps(jid), sel:null, saved:null, sum:{}, wi:{}, oq:'', setupSel:null};
  return S.jx[jid];
}
const jxCur = () => jx(S.cur);
const jxStep = key => jxCur().steps.find(s => s.key === key);
function stepNum(x, s){
  const same = x.steps.filter(y => y.st === s.st);
  const i = same.indexOf(s) + 1;
  return s.st === 0 ? 'Step ' + i : s.st + '.' + i;
}
function jSum(jid){ const sp = jspec(jid); const o = jx(jid).sum || {};
  return {purpose: o.purpose != null ? o.purpose : sp.purpose, audience: o.audience != null ? o.audience : sp.audience, start: o.start != null ? o.start : sp.start,
    exits: o.exits != null ? o.exits : (sp.exits || []).join('\n'), channels: o.channels != null ? o.channels : sp.channels, example: o.example != null ? o.example : sp.example}; }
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

/* ---------- a step card on the board ---------- */
function stepCard(x, s){
  const on = x.sel === s.key;
  const c = STAGE_LIST[s.st].c;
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
const fIn = (s, f, lab, ph, list) => `<label class="field"><span class="lbl">${lab}</span><input class="in" data-act-change="jxF" data-f="${f}" value="${esc(s[f])}" placeholder="${esc(ph || '')}" ${list ? `list="${list}"` : ''}></label>`;
const fTa = (s, f, lab, ph) => `<label class="field"><span class="lbl">${lab}</span><textarea class="ta" style="min-height:58px" data-act-change="jxF" data-f="${f}" placeholder="${esc(ph || '')}">${esc(s[f])}</textarea></label>`;
function stepEditorPanel(x){
  const s = x.steps.find(y => y.key === x.sel);
  if (!s) return `<div class="card dz-ed"><div class="h3">Pick a step</div><div class="sub" style="margin-top:6px">Click any step to edit it and confirm who decides, who does the work and who has a say. Use <b>+ Add a step</b> under a stage for anything this journey needs that is not on the board.</div>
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
  return `<div class="card dz-ed">
    <div class="row between" style="align-items:flex-start;gap:10px"><div><div class="lbl" style="color:${STAGE_LIST[s.st].c}">${setup ? 'Set it up' : 'Run and tune · ' + s.st + ' ' + esc(STAGE_LIST[s.st].t)} · ${esc(stepNum(x, s))}</div>
      <div class="h3" style="font-size:19px;margin-top:4px">${esc(s.t || 'Untitled step')}</div></div>${stBadge(s.status)}</div>
    <div class="dz-form">
      ${fIn(s, 't', 'Step name', 'e.g., Offer value')}
      ${setup ? '' : `<div class="dz-2"><label class="field"><span class="lbl">Stage</span><select class="sel" data-act-change="jxStage">${STAGE_LIST.slice(1).map(g => `<option value="${g.n}" ${g.n === s.st ? 'selected' : ''}>${g.n} ${esc(g.t)}</option>`).join('')}</select></label>
        <label class="field"><span class="lbl">Type</span><select class="sel" data-act-change="jxF" data-f="ty">${Object.keys(JTYPES).map(k => `<option value="${k}" ${s.ty === k ? 'selected' : ''}>${JTYPES[k].n}${k === 'indiv' ? ' (future)' : ''}</option>`).join('')}</select></label></div>
      ${fTa(s, 'person', 'What the person experiences', 'What the advisor or client sees, or "No visible step"')}`}
      ${fTa(s, 'work', setup ? 'What this journey needs here' : 'The work', 'What the teams do')}
      ${setup ? '' : `<div class="dz-2">${fIn(s, 'sin', 'Signal in', 'What starts it')}${fIn(s, 'out', 'Output', 'What it produces')}</div>${fIn(s, 'ch', 'Channels', 'Email, website, CRM…')}`}
      <div class="dz-roles">
        <div class="lbl">Decides <span class="dz-h">exactly one team, or Open</span></div>
        <div class="chips">${decList.map(t => `<span class="chip sm round ${s.dec === t ? 'on' : ''} ${t === DECIDES_OPEN ? 'dz-openchip' : ''}" data-act="jxDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>
        ${setup ? '<div class="small muted" style="margin-top:4px">Marketing Enablement is never accountable for a journey.</div>' : ''}
        ${(() => { const sp = jspec(S.cur); const n = s.id && ((sp.sayNote || {})[s.id] || (sp.openNote || {})[s.id]); return n ? `<div class="dz-note" style="margin-top:8px">${esc(n)}</div>` : ''; })()}
        <div class="lbl" style="margin-top:12px">Does the work <span class="dz-h">R</span></div>${teamChips('does', s, ROLE_TEAMS)}
        <div class="lbl" style="margin-top:12px">Has a say <span class="dz-h">C</span></div>${teamChips('say', s, ROLE_TEAMS.filter(t => t !== 'AI agents'))}
        <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">
          ${s.dec === DECIDES_OPEN ? `<button class="btn chal ${s.status === 'forum' ? 'on' : ''}" data-act="jxForum">${s.status === 'forum' ? '✓ Sent to the forum' : 'Send to the leadership forum'}</button>`
            : `<button class="btn agree ${s.status === 'confirmed' ? 'on' : ''}" data-act="jxConfirm" ${s.dec ? '' : 'disabled'}>${ic('check', 13)} ${s.status === 'confirmed' ? 'Roles confirmed' : 'Confirm roles'}</button>`}
        </div></div>
      <div class="field"><span class="lbl">RACI rows</span><div class="dz-rowpick">${rowsFor.map(k => `<span class="dz-row pick ${s.raci.includes(k) ? 'on' : ''}" data-act="jxRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div>
        <div class="dz-rowpick" style="margin-top:4px;opacity:.85">${other.filter(k => s.raci.includes(k)).map(k => `<span class="dz-row pick on" data-act="jxRow" data-v="${k}" title="${esc(rowTitle(k))}">${rowShort(k)}</span>`).join('')}</div>
        ${s.raci.length ? `<div class="small muted">${s.raci.map(k => esc(rowTitle(k))).join(' · ')}</div>` : ''}</div>
      ${fIn(s, 'ai', 'AI assist (assistive only, a person approves)', 'e.g., Drafts versions for review')}
      ${setup ? '' : `<div class="dz-2"><label class="field"><span class="lbl">Measure: KPI category</span><select class="sel" data-act-change="jxF" data-f="mc"><option value="">Pick a category</option>${Object.keys(MEASURE_LIB).map(k => `<option ${s.mc === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
        ${fIn(s, 'mm', 'Metric', 'From the measures library', 'dz-metrics')}</div>
      ${fIn(s, 'tag', 'Outcome tag', 'From the outcomes library', 'dz-tags')}
      ${fIn(s, 'br', 'Branch (Yes/No, where one exists)', 'e.g., Registered? Yes → Welcome. No → retarget, then exit.')}`}
    </div>
    <div class="row between dz-foot">
      <div class="row" style="gap:6px">${setup ? '' : `<button class="btn ghost sm" data-act="jxMove" data-d="-1" ${si > 0 ? '' : 'disabled'} title="Move earlier in this stage">↑</button><button class="btn ghost sm" data-act="jxMove" data-d="1" ${si < sameStage.length - 1 ? '' : 'disabled'} title="Move later in this stage">↓</button>`}</div>
      <div class="row" style="gap:6px">${proposed ? `<button class="btn ghost sm" data-act="jxReset">${ic('refresh', 12)} Back to proposed</button>` : ''}<button class="btn ghost sm" data-act="jxDel">${ic('trash', 12)} Delete step</button><button class="btn ghost sm" data-act="jxSel" data-k="">Close</button></div>
    </div></div>`;
}
const libLists = () => `<datalist id="dz-metrics">${Object.entries(MEASURE_LIB).flatMap(([c, a]) => a.map(m => `<option value="${esc(m)}">${esc(c)}</option>`)).join('')}</datalist>
  <datalist id="dz-tags">${Object.entries(OUTCOME_LIB).flatMap(([c, a]) => a.map(m => `<option value="${esc(c + ': ' + m)}"></option>`)).join('')}</datalist>`;

function progressLine(x, ph){
  const c = jxCounts(x, ph);
  return `<div class="dz-prog"><span><b>${c.conf}</b> of ${c.n} steps with roles confirmed</span>${c.changed ? `<span><b>${c.changed}</b> changed, not confirmed yet</span>` : ''}${c.open ? `<span class="dz-o"><b>${c.open}</b> with Decides still Open</span>` : ''}${c.forum ? `<span><b>${c.forum}</b> sent to the forum</span>` : ''}<span class="muted">${x.saved ? 'Saved ' + esc(x.saved) : 'Not saved yet'}</span></div>`;
}
function summaryCard(j, x){
  const sp = jspec(j.id); const m = jSum(j.id);
  if (x.editSum) return `<div class="card dz-sum"><div class="row between"><div class="h3">Journey Summary</div><button class="btn sm" data-act="jxSumEdit">Done</button></div>
    <div class="dz-sumg" style="margin-top:12px">${[['purpose', 'Purpose'], ['audience', 'Audience'], ['start', 'Starting signal'], ['exits', 'Exits (one per line)'], ['channels', 'Channels'], ['example', 'Example']].map(([f, l]) => `<label class="field"><span class="lbl">${l}</span><textarea class="ta" style="min-height:64px" data-act-change="jxSum" data-f="${f}">${esc(m[f])}</textarea></label>`).join('')}</div></div>`;
  return `<div class="card dz-sum"><div class="dz-sumg">
    <div><div class="lbl">Purpose</div><div class="dz-sv">${esc(m.purpose || 'Not set yet')}</div><div class="lbl" style="margin-top:10px">Audience</div><div class="dz-sv">${esc(m.audience)}</div></div>
    <div><div class="lbl">Type</div><div class="dz-sv"><b>${esc(sp.type)}</b>. ${esc(sp.typeD)}</div><div class="lbl" style="margin-top:10px">Starting signal</div><div class="dz-sv">${esc(m.start)}</div></div>
    <div><div class="lbl">Exits</div><ul class="dz-ul">${m.exits.split('\n').filter(Boolean).map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>
    <div><div class="lbl">Outcome tags</div><div class="dz-sv">${(sp.tags || []).map(t => `<div>${esc(t)}</div>`).join('')}</div><div class="lbl" style="margin-top:10px">Channels</div><div class="dz-sv">${esc(m.channels)}</div>${m.example ? `<div class="small muted" style="margin-top:6px">Example: ${esc(m.example)}</div>` : ''}</div>
  </div><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn ghost sm" data-act="jxSumEdit">${ic('edit', 12)} Edit summary</button></div></div>`;
}
function jToolbar(j){
  return `<div class="row" style="gap:8px"><button class="btn ghost" data-modal="Libs">${ic('book', 13)} Libraries</button><a class="btn ghost" href="#/across">Across all three journeys</a><button class="btn ghost" data-act="jxResetAll">${ic('refresh', 13)} Start again</button><button class="btn lg" data-act="jxSave">Save the journey</button></div>`;
}

/* ---------- Set it up ---------- */
PAGES.setup = {
  w: 1680, journey: true, title: p => 'Set it up · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const x = jx(j.id); const sp = jspec(j.id);
    if (x.sel && (jxStep(x.sel) || {}).ph !== 'setup') x.sel = null;
    return header('setup') + `<div class="wrap" style="padding-top:24px">${libLists()}
      <div class="row between" style="align-items:flex-end"><div><div class="eyebrow">1 SET IT UP · ONCE PER JOURNEY</div><h1 class="title" style="margin:4px 0 0">${esc(tc(j.name))}</h1>
        <div class="sub" style="margin-top:6px;font-size:16px">Four steps before the journey goes live. Edit each one for the ${esc(teamName(S.aud))}, add a step if you need one, and confirm who decides.</div></div>${jToolbar(j)}</div>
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
      </div><div class="dz-side">${region('editor', () => stepEditorPanel(jxCur()))}</div></div>
      <div class="row between" style="margin-top:24px;border-top:1px solid #D9DEE5;padding-top:18px"><span class="small muted">Saved set-up and journey steps go to What we decided, with every role your table confirmed.</span>
        <div class="row" style="gap:8px"><button class="btn ghost lg" data-act="jxSave">Save</button><button class="btn lg" data-act="jxSaveGo">Save and go to the journey →</button></div></div></div>`;
  }
};
function setupBoard(j, x){
  const st = x.steps.filter(s => s.ph === 'setup');
  return `<div class="dz-setup">${st.map((s, i) => `<div class="dz-scol">${i ? '<span class="dz-arrow">→</span>' : ''}${stepCard(x, s)}${setupRowsTable(s)}</div>`).join('')}
    <button class="dz-add tall" data-act="jxAdd" data-st="0">${ic('plus', 14)} Add a set-up step</button></div>
    ${(SETUP4.find(s => s.id === 'S3') || {}).note ? `<div class="dz-note" style="margin-top:10px">Governance check: ${esc(SETUP4[2].note)}</div>` : ''}`;
}
function setupRowsTable(s){
  if (!s.raci.length) return '';
  return `<div class="dz-rt">${s.raci.map(k => { const w = who(k); const ai = /R/.test(w.ai || '');
    return `<div class="dz-rtr"><div class="dz-rth">${rowChip(k)} ${esc(rowDef(k).t)}</div>
      <div class="small"><b>A</b> ${esc(w.decides || '—')} · <b>R</b> ${esc([...w.does, ...(ai ? ['AI agents'] : [])].join(', ') || '—')}${w.say.length ? ` · <b>C</b> ${esc(w.say.join(', '))}` : ''}</div></div>`; }).join('')}</div>`;
}

/* ---------- Journey: run and tune, five stages ---------- */
PAGES.journey = {
  w: 1680, journey: true, title: p => 'Journey · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const x = jx(j.id); const sp = jspec(j.id);
    if (x.sel && (jxStep(x.sel) || {}).ph !== 'run') x.sel = null;
    return header('journey') + `<div class="wrap" style="padding-top:24px">${libLists()}
      <div class="row between" style="align-items:flex-end"><div><div class="eyebrow">2 JOURNEY · RUN AND TUNE${OUTCOME[j.from || j.id] ? ' · OUTCOME ' + OUTCOME[j.from || j.id].n : ''}</div><h1 class="title" style="margin:4px 0 0">${esc(tc(j.name))}</h1>
        <div class="sub" style="margin-top:6px;font-size:16px">${esc(teamName(S.aud))}. Edit any step, add steps to a stage, and confirm the roles on each one.</div></div>${jToolbar(j)}</div>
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
  return `<div class="dz-board">${STAGE_LIST.slice(1).map(g => { const r = RUN_STAGE[g.n]; const steps = x.steps.filter(s => s.st === g.n);
    return `<div class="dz-col"><div class="dz-sh" style="background:${g.c}"><span class="dz-sn">${g.n}</span><div><b>${esc(g.t)}</b><div class="dz-ss">${esc(g.sub)}</div></div></div>
      <div class="dz-sm"><div>${esc(r.covers)}</div><div class="dz-rows" style="margin-top:6px">${r.rows.map(rowChip).join('')}</div><div style="margin-top:4px"><b>Decides:</b> ${esc(r.dec)}</div></div>
      ${steps.map(s => stepCard(x, s)).join('')}
      <button class="dz-add" data-act="jxAdd" data-st="${g.n}">${ic('plus', 13)} Add a step</button></div>`; }).join('')}</div>`;
}

/* ---------- actions ---------- */
const markEdited = s => { if (s.status !== 'forum' || s.dec !== DECIDES_OPEN) s.status = 'changed'; };
const jxRe = (...r) => { save(); refresh(...(r.length ? r : ['board', 'prog', 'editor'])); };
ACT.jxSel = t => { const x = jxCur(); x.sel = t.dataset.k || null; save(); refresh('board', 'editor'); if (x.sel && window.innerWidth < 1200) { const e = $('.dz-side'); if (e) e.scrollIntoView({behavior:'smooth'}); } };
ACT.jxF = t => { const s = jxStep(jxCur().sel); if (!s) return; s[t.dataset.f] = t.value; markEdited(s); jxRe('board', 'prog'); const h = $('.dz-ed .h3'); if (h && t.dataset.f === 't') h.textContent = t.value || 'Untitled step'; };
ACT.jxStage = t => { const x = jxCur(); const s = jxStep(x.sel); if (!s) return; const n = +t.value; x.steps.splice(x.steps.indexOf(s), 1); const last = x.steps.map(y => y.st).lastIndexOf(n);
  x.steps.splice(last < 0 ? x.steps.length : last + 1, 0, s); s.st = n; markEdited(s); jxRe(); };
ACT.jxDec = t => { const s = jxStep(jxCur().sel); if (!s) return; s.dec = s.dec === t.dataset.v ? '' : t.dataset.v; s.say = s.say.filter(y => y !== s.dec); markEdited(s); jxRe(); };
ACT.jxTog = t => { const s = jxStep(jxCur().sel); if (!s) return; const f = t.dataset.f, v = t.dataset.v; if (f === 'say' && v === s.dec) { toast(v + ' decides this step, so it already has more than a say'); return; } s[f] = s[f].includes(v) ? s[f].filter(y => y !== v) : s[f].concat(v); markEdited(s); jxRe(); };
ACT.jxRow = t => { const s = jxStep(jxCur().sel); if (!s) return; const v = t.dataset.v; s.raci = s.raci.includes(v) ? s.raci.filter(y => y !== v) : s.raci.concat(v).sort((a, b) => a.localeCompare(b, undefined, {numeric:true})); markEdited(s); jxRe(); };
const rolesLine = s => `${s.dec === DECIDES_OPEN ? 'Decides: Open' : s.dec + ' decides'}${s.does.length ? ' · Does the work: ' + s.does.join(', ') : ''}${s.say.length ? ' · Has a say: ' + s.say.join(', ') : ''}`;
ACT.jxConfirm = () => { const x = jxCur(); const s = jxStep(x.sel); if (!s || !s.dec) return;
  if (s.status === 'confirmed') { s.status = 'changed'; jxRe(); return; }
  s.status = 'confirmed'; record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Roles confirmed: ' + rolesLine(s), type:'Roles confirmed', step: s.key});
  toast('Roles confirmed and saved to What we decided'); jxRe(); };
ACT.jxForum = () => { const x = jxCur(); const s = jxStep(x.sel); if (!s) return;
  if (s.status === 'forum') { s.status = 'changed'; jxRe(); return; }
  s.status = 'forum'; record({screen: s.ph === 'setup' ? 'Set it up' : 'Journey', what: `${J(S.cur).name} · ${stepNum(x, s)} ${s.t}`, choice: 'Open: who decides goes to the leadership forum' + (s.raci.length ? ' (RACI ' + s.raci.map(rowShort).join(', ') + ')' : ''), type:'To forum', step: s.key});
  toast('Sent to the leadership forum'); jxRe(); };
ACT.jxReset = () => { const x = jxCur(); const s = jxStep(x.sel); const p = proposedSteps(S.cur).find(y => y.key === s.key); if (!p) return;
  x.steps.splice(x.steps.indexOf(s), 1, p); save(); rerender(); toast('Back to the proposed step'); };
ACT.jxDel = () => { const x = jxCur(); const s = jxStep(x.sel); if (!s || !confirm('Delete "' + (s.t || 'this step') + '"?')) return; x.steps.splice(x.steps.indexOf(s), 1); x.sel = null; save(); rerender(); toast('Step deleted'); };
ACT.jxMove = t => { const x = jxCur(); const s = jxStep(x.sel); const same = x.steps.filter(y => y.st === s.st); const o = same[same.indexOf(s) + +t.dataset.d]; if (!o) return;
  const a = x.steps.indexOf(s), b = x.steps.indexOf(o); [x.steps[a], x.steps[b]] = [x.steps[b], x.steps[a]]; markEdited(s); jxRe(); };
ACT.jxAdd = t => { const x = jxCur(); const n = +t.dataset.st;
  const s = {key: 'n' + uid(), id:'', ph: n ? 'run' : 'setup', st: n, t:'New step', ty: n ? 'push' : '', person:'', work:'', sin:'', out:'', ch:'', dec:'Audience team', does:[], say:[], raci: n ? RUN_STAGE[n].rows.slice() : [], ai:'', mc:'', mm:'', tag:'', br:'', status:'changed', added:true};
  const last = x.steps.map(y => y.st).lastIndexOf(n); x.steps.splice(last < 0 ? x.steps.length : last + 1, 0, s); x.sel = s.key; save(); refresh('board', 'prog', 'editor');
  const i = $('.dz-ed input[data-f="t"]'); if (i) { i.focus(); i.select(); } };
ACT.jxSumEdit = () => { const x = jxCur(); x.editSum = !x.editSum; save(); refresh('sum'); };
ACT.jxSum = t => { const x = jxCur(); x.sum[t.dataset.f] = t.value; save(); };
ACT.jxWi = t => { const x = jxCur(); x.wi[t.dataset.i] = t.value; save(); };
ACT.jxOq = t => { jxCur().oq = t.value; save(); };
ACT.jxResetAll = () => { if (!confirm('Start this journey again from the proposed steps? Your edits and confirmations for it are cleared. Saved decisions stay in What we decided.')) return; delete S.jx[S.cur]; save(); rerender(); toast('Back to the proposed journey'); };
function jxSaveNow(){
  const j = J(S.cur); const x = jxCur(); x.saved = now(); jv(j.id).saved = x.saved;
  const a = jxCounts(x, 'setup'), b = jxCounts(x, 'run'); const added = x.steps.filter(s => s.added).length;
  record({screen:'Journey', what:'Journey saved · ' + j.name, choice:`Set-up: ${a.conf} of ${a.n} steps confirmed · Run: ${b.conf} of ${b.n} steps confirmed${added ? ' · ' + added + ' step' + (added === 1 ? '' : 's') + ' added' : ''}${a.open + b.open ? ' · ' + (a.open + b.open) + ' still Open' : ''}`, type:'Journey saved'});
}
ACT.jxSave = () => { jxSaveNow(); toast('Journey saved to What we decided'); refresh('prog'); };
ACT.jxSaveGo = () => { jxSaveNow(); toast('Set-up saved. On to the journey.'); go('journey/' + S.cur); };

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
  ['u2k', 'event', 'sales'].forEach(jid => { const x = jx(jid); x.steps.filter(s => s.dec === DECIDES_OPEN).forEach(s => out.push([J(jid).name, stepNum(x, s) + ' ' + s.t + (s.raci.length ? ' (RACI ' + s.raci.map(rowShort).join(', ') + ')' : ''), s.status === 'forum'])); });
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
      <div class="card"><div class="h3">Still Open</div><div class="small muted" style="margin:4px 0 8px">Steps where Decides is Open, live from each table's journey, and questions the room still has to settle.</div>
        ${[...openSteps(), ...CROSS.opens.map(o => [o[0], o[1], false])].map(([jn, t, f]) => `<div class="dz-hr"><span class="wp dz-open">${esc(jn)}</span> ${esc(t)}${f ? ' <span class="badge st-challenged">To forum</span>' : ''}</div>`).join('')}</div></div></div>`;
}
PAGES.across = {
  w: 1680, title: 'Across all three journeys',
  render(){
    return header('journey') + `<div class="wrap" style="padding-top:24px"><div class="eyebrow">ACROSS ALL THREE JOURNEYS</div><h1 class="title" style="margin:4px 0 6px">Where the Journeys Meet</h1>
      <div class="sub" style="font-size:16px;margin-bottom:18px">The same person can qualify for more than one journey. Settle who leads, what the person sees, and which rule decides it.</div>${acrossHTML()}
      <div class="row" style="margin-top:18px;gap:10px"><a class="btn ghost" href="#/journey/${S.cur}">← Back to the journey</a><a class="btn ghost" href="#/overlaps">More overlap scenarios</a></div></div>`;
  }
};
ACT.crPick = t => { const c = S.cross; c[t.dataset.f] = c[t.dataset.f] === t.dataset.v ? '' : t.dataset.v; c.saved = null; save(); rerender(); };
ACT.crText = t => { S.cross[t.dataset.f] = t.value; save(); };
ACT.crSave = () => { const c = S.cross; c.saved = now();
  record({screen:'Across journeys', what:'One advisor, three journeys, one week', choice:`${c.lead} leads · settled by ${c.rule}${c.sees ? ' · The person sees: ' + c.sees : ''}`, type: /forum/i.test(c.rule) ? 'To forum' : 'Overlap decided'});
  toast('Saved to What we decided'); rerender(); };

/* facilitator compare page: add the cross-journey view under the splits */
(() => { const base = PAGES.compare.render; PAGES.compare.render = function(p){ return base.call(this, p) + `<div class="wrap" style="padding-top:0"><div class="h3" style="font-size:20px;margin-bottom:12px">Across All Three Journeys</div>${acrossHTML()}</div>`; }; })();

/* exports: every step with its roles and status */
function stepsExport(jid){
  const x = jx(jid);
  return x.steps.map(s => ({n: stepNum(x, s), ph: s.ph, st: s.st, t: s.t, ty: s.ty ? JTYPES[s.ty].n : '', roles: rolesLine(s), status: ST_LBL[s.status][0], raci: s.raci.map(rowShort).join(', ')}));
}
