/* MAP Journey Designer · Journey, Overlaps, Facilitator compare */
'use strict';

/* =================== JOURNEY =================== */
PAGES.journey = {
  w: 1776, journey: true, title: p => 'Journey · ' + J(p[0]).name + ' · ' + S.aud,
  render(p){
    const j = J(p[0]); const v = jv(j.id);
    if (p[1] && NODE_META[p[1]]) v.selNode = p[1];
    if (!NODE_META[v.selNode]) v.selNode = 'n2';
    const st = j.setup; const a = (j.aud || {})[S.aud] || {};
    const counts = {agreed:0, challenged:0, changed:0, notyet:0}; FLOW.nodes.forEach(n => counts[v.nodes[n.id].status]++);
    return `<div class="jc" style="min-height:960px">${header('journey', {w:1776})}
      <div class="abs" style="left:56px;top:80px;font-size:24px;font-weight:700;color:#0B2E59">${OUTCOME[j.id] ? `<span class="jout" title="${esc(OUTCOME[j.id].t)}">Outcome ${OUTCOME[j.id].n}</span>` : ''}${esc(tc(j.name))} <span class="alwayson" title="The journey is always looking for people. Each person gets the next message when they are ready, not on a fixed send day.">● Always on · sends when each person is ready</span><button class="techtog ${S.showTech ? 'on' : ''}" data-act="techToggle" title="Show the systems and data behind each step"><span class="sw"><i></i></span>See how technology plays a role</button><button class="techtog ai ${S.showAI ? 'on' : ''}" data-act="aiToggle" title="Show where AI agents help at each step"><span class="sw"><i></i></span>See where AI assists</button></div>
      ${STAGES.map((s, i) => `<div class="abs stagehd" style="left:${36 + i * 216}px;top:128px;width:200px;height:32px;background:${s.color}">${tc(i ? i + ' ' + s.name : s.long)}</div>
        <div class="abs kpi" style="left:${36 + i * 216}px;top:166px;width:200px;height:48px">${esc(j.kpis[i])}</div>`).join('')}
      <div class="abs" id="jSetup" style="left:40px;top:232px;width:192px">${setupCard(j, v, a, st)}</div>
      ${flowSVG(j)}
      ${FLOW.diamonds.map((d, i) => `<div class="abs diamond" style="left:${d.x}px;top:${d.y}px;width:${d.w}px;height:${d.h}px">${esc(j.diamonds[i])}</div>`).join('')}
      ${FLOW.nodes.map(n => flowNode(j, v, n)).join('')}
      ${region('branches', () => branchLayer(j))}
      <div class="abs tactic" style="cursor:default;left:1136px;top:440px;width:160px;height:112px"><span class="tag" style="background:#fff;color:#0B2E59">JOURNEY TACTIC</span><b style="display:block;color:#fff;font-size:13px;margin:8px 0 2px">${esc(j.tactic.t)}</b>${esc(j.tactic.s)}</div>
      ${region('pop', () => popover(j, v, a))}
      ${FLOW.checks.map(c => `<div class="abs dot g" title="Compliance checks here" style="left:${c.x}px;top:${c.y}px" data-act="selNode" data-n="${c.node}">${ic('shield', 11)}</div>`).join('')}
      ${FLOW.bolts.map(c => `<div class="abs dot r" title="Overlap: see the box on the right" style="left:${c.x}px;top:${c.y}px;cursor:default">${ic('bolt', 11)}</div>`).join('')}
      ${j.custom ? '' : FLOW.see.map(c => `<button class="abs seeit" style="left:${c.x}px;top:${c.y}px" data-see="${c.to}">${ic('eye', 11)} See it</button>`).join('')}
      <div class="abs" id="jLegend" style="left:56px;top:892px;width:1240px">${region('legend', () => `<div class="row" style="gap:10px;flex-wrap:wrap;font-size:12px;color:#5B6472">${badge('agreed')} ${counts.agreed} <span>·</span> ${badge('challenged')} ${counts.challenged} <span>·</span> ${badge('changed')} ${counts.changed} <span>·</span> ${counts.notyet} not discussed yet</div>`)}</div>
      <div class="abs" style="left:1328px;top:80px;width:400px">${region('sview', () => stageBar(j))}${region('jpanel', () => nodePanel(j, v))}
        <button class="btn lg block" style="margin-top:16px" data-act="saveVersion">Save</button></div>
    </div>`;
  },
  after(){ placeTimeline(); if (OV_PENDING) { const id = OV_PENDING; OV_PENDING = null; OV_SHOWN.add(S.aud + ':' + id); openModal('Overlap', {id}); } }
};
/* Branches, feedback loops and campaign bursts: proposals the audience team keeps or drops */
const brState = (jid, id) => { S.br = S.br || {}; const a = S.br[S.aud] = S.br[S.aud] || {}; return a[jid + ':' + id] = a[jid + ':' + id] || {}; };
function branchLayer(j){
  const list = BRANCHES[j.id] || []; if (!list.length) return '';
  const edges = list.filter(b => b.edge).map(b => { const c = BRANCH_STYLE[b.k].c; return `<polyline points="${b.edge.map(p => p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#bh${c.slice(1)})"/>`; }).join('');
  const mk = [...new Set(list.map(b => BRANCH_STYLE[b.k].c))].map(c => `<marker id="bh${c.slice(1)}" orient="auto" markerWidth="8" markerHeight="8" refX="6" refY="4"><path d="M0 0 L8 4 L0 8 Z" fill="${c}"/></marker>`).join('');
  return `<svg class="abs" style="left:0;top:0;pointer-events:none" width="1320" height="900"><defs>${mk}</defs>${edges}</svg>` + list.map(b => {
    const st = BRANCH_STYLE[b.k]; const x = brState(j.id, b.id);
    return `<button class="abs brn ${b.k} ${x.v === 'Drop' ? 'dropped' : ''}" data-act="openBranch" data-b="${b.id}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;--bc:${st.c};--bb:${st.bg}">
      <span class="brn-k">${b.k === 'burst' ? ic('bolt', 10) : b.k === 'loop' ? ic('refresh', 10) : ic('arrow', 10)}${esc(b.kick)}${x.v ? `<em>${x.v === 'Keep' ? '✓ Kept' : x.v === 'Drop' ? 'Dropped' : 'Open'}</em>` : ''}</span>
      <b>${esc(b.t)}</b>${b.w > 200 ? `<span class="brn-d">${esc(b.d)}</span>` : ''}</button>`; }).join('');
}
MODALS.Branch = {
  w: 640,
  render(opts){
    const j = J(S.cur); const b = (BRANCHES[j.id] || []).find(x => x.id === opts.id); if (!b) return '';
    const st = BRANCH_STYLE[b.k]; const x = brState(j.id, b.id);
    return `<div class="brm" style="--bc:${st.c};--bb:${st.bg}">
      <div class="brm-hd"><div class="brm-kick">${esc(st.l)} · ${esc(b.kick)}</div><h2>${esc(b.t)}</h2><p>${esc(b.d)}</p></div>
      <div class="brm-grid">
        <div><div class="lbl">Who owns it</div><div class="brm-v">${esc(b.owner)}</div></div>
        <div><div class="lbl">Channels</div><div class="brm-chs">${b.ch.map(c => `<span>${ic(chDef(c).ic, 11)}${esc(c)}</span>`).join('')}</div></div>
      </div>
      <div class="brm-ask"><div class="lbl">For your team</div><div class="brm-q">${esc(b.ask)}</div>
        <input class="in" style="margin-top:8px;width:100%" placeholder="Your team's view, one line" value="${esc(x.note || '')}" data-act-change="brNote" data-b="${b.id}"></div>
      <div class="brm-ft"><span class="small muted">Saved to What we decided.</span><div class="row" style="gap:8px">
        ${['Keep', 'Drop', 'Not sure yet'].map(v => `<button class="btn ${x.v === v ? '' : 'ghost'}" data-act="brPick" data-b="${b.id}" data-v="${v}">${v === 'Keep' ? 'Keep it' : v === 'Drop' ? 'Drop it' : v}</button>`).join('')}</div></div>
    </div>`;
  }
};
ACT.openBranch = t => openModal('Branch', {id: t.dataset.b});
ACT.brNote = t => { brState(S.cur, t.dataset.b).note = t.value; save(); };
ACT.brPick = t => { const j = J(S.cur); const b = BRANCHES[j.id].find(x => x.id === t.dataset.b); const x = brState(j.id, b.id); x.v = t.dataset.v;
  record({screen:'Journey', what:BRANCH_STYLE[b.k].l + ': ' + b.t, choice:(x.v === 'Keep' ? 'Keep it' : x.v === 'Drop' ? 'Drop it' : 'Not sure yet') + (x.note ? ' · ' + x.note : ''), type:'Journey version'});
  save(); toast(x.v === 'Keep' ? 'Kept in the journey' : x.v === 'Drop' ? 'Dropped from the journey' : 'Marked as open'); closeModal(); refresh('branches'); };

function flowSVG(j){
  const lines = FLOW.edges.map((e, i) => {
    const col = e.color || '#5B6472'; const pts = e.p.map(p => p.join(',')).join(' ');
    let lab = '';
    if (e.label) { let t = e.label[0]; if (t === '$reached') t = j.reached; if (t === '$tactic') t = j.tacticIf; lab = `<text x="${e.label[1]}" y="${e.label[2] + 12}" font-size="12" font-weight="600" fill="#5B6472" font-family="Inter,system-ui,sans-serif">${esc(t)}</text>`; }
    return `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.6" ${e.dash ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#ah${col.slice(1)})"/>${lab}`;
  }).join('');
  const mk = c => `<marker id="ah${c.slice(1)}" orient="auto" markerWidth="8" markerHeight="8" refX="6" refY="4"><path d="M0 0 L8 4 L0 8 Z" fill="${c}"/></marker>`;
  return `<svg class="abs" style="left:0;top:0;pointer-events:none" width="1320" height="900"><defs>${mk('#5B6472')}${mk('#A3195B')}${mk('#1D6B4F')}</defs>${lines}</svg>`;
}
function flowNode(j, v, n){
  const nt = nodeText(j.id, n.id); const st = v.nodes[n.id].status; const m = NODE_META[n.id]; const w = who(m.raci);
  const on = v.selNode === n.id;
  return `<div class="abs node ${n.added ? 'added' : ''} ${on ? 'on' : ''}" data-act="selNode" data-n="${n.id}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px">
    <div class="bd">${st === 'notyet' ? '' : badge(st)}${chIcons(j.id, n.id)}</div><b>${esc(nt.t)}</b>${S.showTech && techFor(j.id, n.id) ? `<span class="nsys">${[...new Set(techFor(j.id, n.id).sys.map(x => x[3]))].map(x => `<i style="background:${(SYS[x] || {}).c || '#5B6472'}">${esc(x)}</i>`).join('')}</span>` : ''}${S.showAI && aiFor(j.id, n.id) ? `<span class="nai">${aiFor(j.id, n.id).does.map(x => `<i>✦ ${esc(x[2] || agentById(x[1]).name)}</i>`).join('')}</span>` : ''}</div>`;
}
function popover(j, v, a){
  const o = (S.ov[S.aud] || {})[j.overlap]; const done = o && o.status;
  return `<div class="abs popover ${done ? 'done' : ''}" style="left:1124px;top:572px;width:184px;min-height:196px">
    <div style="font-size:10px;font-weight:700;letter-spacing:.06em;color:${done ? '#1D6B4F' : '#A3195B'}">${done ? '✓ OVERLAP · DECIDED' : `${ic('bolt', 10)} OVERLAP · JUST HAPPENED`}</div>
    <div style="font-size:13px;font-weight:700;color:#0B2E59;line-height:17px;margin:6px 0">${esc(a.pop || OVERLAPS.find(x => x.id === j.overlap).head)}</div>
    <div class="small muted" style="font-size:11px;line-height:15px">${done ? `Your table: ${esc(o.q1 || '—')}. ${esc(o.q2 || '—')} makes the call.` : 'Two journeys want to send this week. Resolve it before you move on.'}</div>
    <button class="btn sm block" style="margin-top:10px;background:${done ? '#fff' : '#A3195B'};border-color:${done ? '#C9D1DC' : '#A3195B'};color:${done ? '#0B2E59' : '#fff'}" data-act="openOverlap" data-ov="${j.overlap}">${done ? 'Review it' : 'Resolve now'}</button></div>`;
}
function nodePanel(j, v){
  const id = v.selNode; const n = FLOW.nodes.find(x => x.id === id); const m = NODE_META[id]; const nt = nodeText(j.id, id); const st = v.nodes[id].status;
  const stage = STAGES[n.stage]; const w = who(m.raci); const e = (S.raci[S.aud] || {})[m.raci]; const e2 = (S.raci[S.aud] || {})[m.also]; const w2 = who(m.also);
  const ag = AGENTS.find(g => g.id === m.agent); const editing = v.editNode === id;
  const idx = FLOW.order.indexOf(id);
  return `<div class="card" style="padding:20px;min-height:640px;display:flex;flex-direction:column">
    <div class="row" style="gap:6px"><span class="tag" style="background:${stage.color}">${stage.n} ${stage.name.toUpperCase()}</span><span class="badge st-notyet">${nt.kind}</span>${st === 'notyet' ? '' : badge(st)}
      <button class="lnk" style="margin-left:auto;color:#5B6472" data-act="editNode">${editing ? 'Done' : 'Edit'}</button></div>
    ${editing ? `<input class="in" style="margin-top:14px;font-size:18px;font-weight:700;color:#0B2E59" data-act-change="nodeText" data-f="t" value="${esc(nt.t)}"><textarea class="ta" style="margin-top:8px;min-height:70px" data-act-change="nodeText" data-f="d">${esc(nt.d)}</textarea><div class="small muted" style="margin-top:4px">Changes save to the ${esc(AL(S.aud))} version and mark the step Changed.</div>`
      : `<div style="font-size:22px;font-weight:700;color:#0B2E59;margin:14px 0 6px">${esc(nt.t)}</div><div style="font-size:15px;line-height:22px;color:#4B5563">${esc(nt.d)}</div>`}
    <div class="small muted" style="margin-top:6px">At the line: <b style="color:#0B2E59">${esc(m.line)}</b></div>
    ${S.showTech ? techPanel(j, id) : ''}
    ${S.showAI ? aiPanel(j, id) : ''}

    <div class="hr"></div>
    ${handoffPanel(j, id)}
    ${raciPanel(m.raci, e)}
    <div class="row between" style="margin-top:auto;padding-top:20px"><button class="lnk" data-act="stepNode" data-d="-1" ${idx > 0 ? '' : 'disabled style="opacity:.4"'}>Previous step</button><span class="small muted">${idx + 1} of ${FLOW.order.length}</span><button class="lnk" data-act="stepNode" data-d="1" ${idx < FLOW.order.length - 1 ? '' : 'disabled style="opacity:.4"'}>Next step</button></div></div>`;
}
const jRefresh = () => { rerender(); };
ACT.selNode = t => { RX = null; const v = curV(); v.selNode = t.dataset.n; v.editNode = null; save(); jRefresh(); };
ACT.stepNode = t => { RX = null; const v = curV(); const i = FLOW.order.indexOf(v.selNode) + +t.dataset.d; if (i < 0 || i >= FLOW.order.length) return; v.selNode = FLOW.order[i]; v.editNode = null; save(); jRefresh(); };
ACT.editNode = () => { const v = curV(); v.editNode = v.editNode ? null : v.selNode; save(); jRefresh(); };
ACT.nodeText = t => { const v = curV(); const n = v.nodes[v.selNode]; n[t.dataset.f] = t.value; if (n.status !== 'challenged') n.status = 'changed';
  record({screen:'Journey', what:'Step: ' + nodeText(S.cur, v.selNode).t, choice:'Edited for ' + AL(S.aud) + (t.dataset.f === 't' ? ': renamed' : ': description changed'), type:'Audience version'}); save(); };
ACT.nodeAgree = () => { const v = curV(); const id = v.selNode; const m = NODE_META[id]; const e = S.raci[S.aud][m.raci];
  if (e && e.state === 'agreed') { delete S.raci[S.aud][m.raci]; v.nodes[id].status = 'notyet'; save(); toast('Agreement undone'); jRefresh(); return; }
  agreeRow(m.raci, {screen:'Journey', what:'Step: ' + nodeText(S.cur, id).t}); v.nodes[id].status = 'agreed'; save(); toast('Saved to What we decided'); jRefresh(); };
ACT.nodeChal = () => { const v = curV(); const id = v.selNode; const m = NODE_META[id]; const t = nodeText(S.cur, id).t;
  openChallenge({row:m.raci, back:t, screen:'Journey', what:'Step: ' + t, onSave: () => { v.nodes[id].status = 'challenged'; }}); };
ACT.alsoAgree = () => { const v = curV(); const m = NODE_META[v.selNode]; agreeRow(m.also, {screen:'Journey', what:'Step: ' + nodeText(S.cur, v.selNode).t}); toast('Saved to What we decided'); jRefresh(); };
ACT.alsoChal = () => { const v = curV(); const m = NODE_META[v.selNode]; const t = nodeText(S.cur, v.selNode).t; openChallenge({row:m.also, back:t, screen:'Journey', what:'Step: ' + t}); };
ACT.openOverlap = t => { OV_SHOWN.add(S.aud + ':' + t.dataset.ov); openModal('Overlap', {id: +t.dataset.ov}); };
ACT.saveVersion = () => { const j = J(S.cur); const v = curV(); v.saved = now(); const c = {agreed:0, challenged:0, changed:0}; FLOW.nodes.forEach(n => { if (c[v.nodes[n.id].status] != null) c[v.nodes[n.id].status]++; });
  record({screen:'Journey', what:j.name + ' · ' + teamName(S.aud), choice:`Saved · ${c.agreed} agreed, ${c.challenged} challenged, ${c.changed} changed`, type:'Journey version'}); toast('Version saved. Here is everything decided so far.'); go('decided'); };

/* =================== OVERLAPS =================== */
/* Overlaps pop up over the journey as a table reaches the step where they happen. */
function ovAt(jid, nid){ const j = J(jid) || {}; return ((OV_AT[j.from || jid] || OV_AT[jid] || {})[nid]) || []; }
function ovStatus(id){ const x = (S.ov[S.aud] || {})[id]; return x && x.status; }
const OV_SHOWN = new Set(); let OV_PENDING = null;
function popOverlaps(jid, nid){
  const ids = ovAt(jid, nid).filter(id => !ovStatus(id) && !OV_SHOWN.has(S.aud + ':' + id));
  if (!ids.length) return;
  ids.forEach(id => OV_SHOWN.add(S.aud + ':' + id));
  setTimeout(() => openModal('Overlap', {id: ids[0], queue: ids.slice(1)}), 250);
}
function ovChip(jid, nid){
  const ids = ovAt(jid, nid); if (!ids.length) return '';
  const done = ids.every(ovStatus);
  return `<span class="ovchip ${done ? 'done' : ''}" data-act="openOverlap" data-ov="${ids[0]}" title="Overlap ${ids.join(', ')} pops up at this step">${ic('bolt', 10)}${done ? '✓' : ids.length > 1 ? ids.length : ''}</span>`;
}
function ovStepNote(jid, nid){
  const ids = ovAt(jid, nid); if (!ids.length) return '';
  return `<div class="ovnote">${ids.map(id => { const o = OVERLAPS.find(x => x.id === id); const st = ovStatus(id);
    return `<div class="row between" style="gap:10px"><div><div class="lbl" style="color:${st ? '#1D6B4F' : '#A3195B'}">${ic('bolt', 10)} Overlap at this step${st === 'forum' ? ' · sent to the forum' : st ? ' · decided' : ''}</div><div style="font-size:13px;font-weight:600;color:#0B2E59;margin-top:3px">${o.id}. ${esc(tc(o.t))}</div></div>
      <button class="btn sm ${st ? 'ghost' : ''}" style="${st ? '' : 'background:#A3195B;border-color:#A3195B'}" data-act="openOverlap" data-ov="${o.id}">${st ? 'Review' : 'Resolve'}</button></div>`; }).join('')}</div>`;
}
MODALS.Overlap = {
  w: 1180,
  render(opts){
    const o = OVERLAPS.find(x => x.id === opts.id) || OVERLAPS[1];
    const a = (S.ov[S.aud] = S.ov[S.aud] || {}); const ans = a[o.id] = a[o.id] || {};
    const fromJ = J(S.cur); const pop = ((fromJ.aud || {})[S.aud] || {}).pop;
    const more = (opts.queue || []).length;
    const D0 = OV_DEC[o.id]; const D = Object.assign({}, D0, {owners: [[CENTRAL_OWNER, 'Frequency, priority and suppression rules sit centrally. SteerCo agreed this; who holds it is still open.'], ...D0.owners]}); const pick = D.opts.find(x => x.t === ans.q1);
    const done = [ans.q1, ans.q2, ans.scope].filter(Boolean).length;
    const dq = (n, t, why, opts, q, val, extra = '') => `<div class="od-row ${val ? 'set' : ''}">
        <div class="od-n">${val ? '✓' : n}</div>
        <div class="od-q"><div class="od-t">${t}${n < 3 ? ' <span class="od-req">Required</span>' : ''}</div><div class="od-why">${why}</div></div>
        <div class="od-opts">${opts}${extra}</div></div>`;
    const ch = (q, list, val) => list.map(x => `<button class="od-opt ${val === x ? 'on' : ''}" data-act="ovPick" data-q="${q}" data-v="${esc(x)}">${esc(x)}</button>`).join('');
    return `<div class="od">
      <div class="od-hd">
        <div class="od-kick">${ic('bolt', 12)} Overlap ${o.id} · at “${esc(tc(o.at))}”${more ? ` · ${more} more at this step` : ''}</div>
        <h2>${esc(o.id === fromJ.overlap && pop ? pop : o.head)}</h2>
        ${(() => { const mine = o.journeys.includes(S.cur) ? S.cur : o.journeys[0]; const other = o.journeys.find(x => x !== mine); return `<div class="od-teams"><span>${esc(J(mine).name)}<i>${esc(teamName(audOfJ(mine)))}</i></span><b>meets</b><span>${esc(J(other).name)}<i>${esc(teamName(audOfJ(other)))}</i></span></div>`; })()}
        <p>${esc(o.sub)}</p>
      </div>
      ${ovVisual(o, ans)}
      <div class="od-sec">
        <div class="od-sechd"><div><div class="od-lbl">The decision</div><div class="od-h">${esc(D.ask)}</div></div><div class="od-prog"><b>${done}</b> of 3 decided<span><i style="width:${done / 3 * 100}%"></i></span></div></div>
        <div class="od-step"><div class="od-n ${ans.q1 ? 'set' : ''}">${ans.q1 ? '✓' : 1}</div><div class="od-st">Choose the approach <span class="od-req">Required</span></div></div>
        <div class="od-cards" style="grid-template-columns:repeat(${D.opts.length},1fr)">${D.opts.map(x => `<button class="od-card ${ans.q1 === x.t ? 'on' : ''}" data-act="ovPick" data-q="q1" data-v="${esc(x.t)}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span><em>${esc(x.rule)}</em></button>`).join('')}</div>
        <div class="od-step"><div class="od-n ${ans.q2 ? 'set' : ''}">${ans.q2 ? '✓' : 2}</div><div class="od-st">Who makes this call when it happens? <span class="od-req">Required</span></div></div>
        <div class="od-cards sm" style="grid-template-columns:repeat(${D.owners.length},1fr)">${D.owners.map(([t, d]) => `<button class="od-card ${ans.q2 === t ? 'on' : ''}" data-act="ovPick" data-q="q2" data-v="${esc(t)}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</div>
        <div class="od-step"><div class="od-n ${ans.scope ? 'set' : ''}">${ans.scope ? '✓' : 3}</div><div class="od-st">Make it a standing rule?${pick ? ` <span class="od-hint">This would be a ${esc(pick.rule.toLowerCase())} rule.</span>` : ''}</div></div>
        <div class="od-cards sm" style="grid-template-columns:repeat(3,1fr)">${OV_SCOPE.map(([t, d]) => `<button class="od-card ${ans.scope === t ? 'on' : ''}" data-act="ovPick" data-q="scope" data-v="${esc(t)}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</div>
      </div>
      <div class="od-also">
        <div><div class="od-lbl">Also discuss</div><div class="od-at">${esc(o.lens)}</div><input class="in" style="margin-top:8px;width:100%" placeholder="Your team's view, one line" value="${esc(ans.note || '')}" data-act-change="ovNote"></div>
        <div><div class="od-lbl" style="color:#0F4A43">✦ AI at this overlap</div><div class="od-at">${esc(o.ai)}</div><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${['Hold on its own', 'Suggest, a person approves', 'Not at this step'].map(x => `<button class="od-opt sm ${ans.ai === x ? 'on' : ''}" data-act="ovPick" data-q="ai" data-v="${esc(x)}">${x}</button>`).join('')}</div></div>
      </div>
      <details class="od-week" ${S.showWeek ? 'open' : ''} ontoggle="S.showWeek=this.open"><summary>See the week day by day</summary>${weekView(o, ans)}</details>
      <div class="od-ft">
        <div class="od-sum">${ans.q1 && ans.q2 ? `<b>Our decision:</b> ${esc(ans.q1)} · ${esc(ans.q2)} makes the call${ans.scope ? ' · ' + esc(ans.scope === 'Decide each time' ? 'no standing rule' : pick.rule.toLowerCase() + ' rule for ' + ans.scope.toLowerCase()) : ''}` : `<span class="muted">Choose the approach and who makes the call to save.</span>`}</div>
        <div class="row" style="gap:8px;flex:none"><button class="btn ghost" data-act="ovLater">Later</button><button class="btn ghost" data-act="ovForum" data-id="${o.id}">${ans.status === 'forum' ? '✓ Sent to the forum' : 'Send to the forum'}</button><button class="btn" data-act="ovSave" data-id="${o.id}" ${ans.q1 && ans.q2 ? '' : 'disabled title="Answer questions 1 and 2 first"'}>${more ? 'Save and see the next overlap' : 'Save decision'}</button></div>
      </div>
    </div>`;
  }
};
/* Visual at the top of an overlap: the journeys converging on one person this week, before and after the table's answer. */
function ovCalc(o, ans, apply){
  const pick = apply && ans.q1 && (OV_DEC[o.id].opts.find(x => x.t === ans.q1));
  const sends = o.week.filter(w => !OV_ACTION.test(w[2]));
  const held = new Set(pick ? sends.filter(w => pick.hold.includes(w[2])) : []);
  const added = pick && pick.add ? pick.add.map(w => Object.assign(w.slice(), {added:true})) : [];
  const live = sends.filter(w => !held.has(w)).concat(added);
  return {sends, held, added, live, pick, week: o.week.concat(added)};
}
function ovVisual(o, ans){
  const c = ovCalc(o, ans, true); const lanes = [...new Set(c.week.map(w => w[1]))];
  const has = !!ans.q1;
  return `<div class="ov-vis">
    <div class="ov-lanes">${lanes.map(l => { const col = JCOL[l] || JCOL.sales; const items = c.week.filter(w => w[1] === l);
      return `<div class="ov-lane"><div class="ov-jn" style="background:${col[1]}">${esc(J(l).name)}</div>
        <div class="ov-items">${items.map(w => { const act = OV_ACTION.test(w[2]); const h = c.held.has(w);
          return `<div class="ov-it ${act ? 'act' : ''} ${h ? 'held' : ''} ${w.added ? 'added' : ''}" style="${act ? `border-color:${col[2]};color:${col[1]}` : `background:${h ? '#fff' : col[0]};border-color:${col[2]};color:${col[1]}`}"><small>${w.added ? 'New · ' : ''}${w[0]}</small>${ic(act ? 'user' : 'mail', 11)}<span>${esc(w[2])}</span></div>`; }).join('<i class="ov-sep"></i>')}</div>
        <div class="ov-arrow" style="border-color:${col[2]}"><b style="border-left-color:${col[2]}"></b></div></div>`; }).join('')}</div>
    <div class="ov-person">
      <div class="ov-av">${ic('user', 22)}</div>
      <div class="ov-pn">One person, one week</div>
      <div class="ov-big ${has ? 'good' : 'bad'}">${has ? c.live.length : c.sends.length}</div>
      <div class="ov-cap">${has ? `message${c.live.length === 1 ? '' : 's'} with your answer<br><s>${c.sends.length} with no decision</s>` : `messages from ${new Set(c.sends.map(w => w[1])).size} journeys<br>with no rule deciding`}</div>
    </div>
  </div>`;
}
/* Old links to #/overlaps/N land on the journey with that overlap open. */
PAGES.overlaps = {
  w: 1440, title: 'Overlap',
  render(p){ const o = OVERLAPS.find(x => x.id === +(p[0] || 2)) || OVERLAPS[1]; const jid = o.journeys.includes(S.cur) ? S.cur : o.journeys[0];
    OV_PENDING = o.id; setTimeout(() => location.replace('#/journey/' + jid), 0); return ''; }
};
function qCard(t, opts, val, q){ return `<div class="card"><div class="h3" style="font-size:15px;margin-bottom:12px">${t}</div><div class="chips">${opts.map(x => `<span class="chip ${val === x ? 'on' : ''}" data-act="ovPick" data-q="${q}" data-v="${esc(x)}">${esc(x)}</span>`).join('')}</div></div>`; }
const JCOL = {u2k:['#DCEBFA', '#0B4F8A', '#2F74C0'], event:['#E1F3EA', '#1D6B4F', '#2E9467'], sales:['#EFE8F7', '#5B3591', '#7C55B5']};
const OV_ACTION = /^(Meets|Reads|Registers|Attends|Advisor attends|Wholesaler meeting|SRG lead meeting|SRG lead meets|Meeting logged|Advisor asks)/;
function weekView(o, ans){
  const canRule = !!ans.q1; const withRule = canRule && S.showRule !== false;
  const c = ovCalc(o, ans, withRule); const sends = c.sends; const held = c.held; const week = c.week;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].filter(d => d !== 'Sat' || week.some(w => w[0] === 'Sat'));
  const lanes = [...new Set(week.map(w => w[1]))];
  const leadJ = null;
  const live = c.live; const perDay = d => live.filter(w => w[0] === d).length;
  const clashDays = days.filter(d => new Set(live.filter(w => w[0] === d).map(w => w[1])).size > 1 || perDay(d) > 1).length;
  const js = new Set(live.map(w => w[1]));
  const before = {n: sends.length, j: new Set(sends.map(w => w[1])).size};
  const chip = w => { const c = JCOL[w[1]] || JCOL.sales; const act = OV_ACTION.test(w[2]); const h = held.has(w); const nw = w.added;
    return act ? `<div class="ow-act" style="border-color:${c[2]};color:${c[1]}">${ic('user', 12)}<span>${esc(w[2])}</span></div>`
      : `<div class="ow-msg ${h ? 'held' : ''} ${nw ? 'added' : ''}" style="background:${h ? '#fff' : c[0]};border-color:${c[2]};color:${c[1]}">${ic('mail', 12)}<span>${esc(w[2])}</span>${h ? '<em>Held</em>' : nw ? '<em>New</em>' : ''}</div>`; };
  return `<div class="ow">
    <div class="ow-top">
      <div><div class="ow-title">One person's week</div><div class="ow-sub">Each row is a journey. ${ic('user', 11)} is something the person did. ${ic('mail', 11)} is a message we send.</div></div>
      <div class="ow-seg"><button class="${withRule ? '' : 'on'}" data-act="ruleView" data-v="0">No decision yet</button><button class="${withRule ? 'on' : ''}" data-act="ruleView" data-v="1" ${canRule ? '' : 'disabled title="Answer question 1 first"'}>With our decision</button></div></div>
    <div class="ow-stats">
      <div class="${withRule ? 'good' : 'bad'}"><b>${live.length}</b><span>message${live.length === 1 ? '' : 's'} in their inbox</span></div>
      <div><b>${js.size}</b><span>journey${js.size === 1 ? '' : 's'} sending</span></div>
      <div class="${clashDays ? 'bad' : 'good'}"><b>${clashDays}</b><span>day${clashDays === 1 ? '' : 's'} with more than one send</span></div>
      ${withRule ? `<div class="good"><b>${before.n - live.length}</b><span>fewer messages with your decision</span></div>` : `<div><b>${canRule ? '→' : '?'}</b><span>${canRule ? 'switch to see your answer' : 'choose the approach to see the effect'}</span></div>`}</div>
    <div class="ow-grid" style="grid-template-columns:150px repeat(${days.length},1fr)">
      <div></div>${days.map(d => { const n = perDay(d); return `<div class="ow-day ${n > 1 ? 'clash' : ''}"><span>${d}</span>${n ? `<i>${n} send${n === 1 ? '' : 's'}</i>` : ''}</div>`; }).join('')}
      ${lanes.map(l => { const c = JCOL[l] || JCOL.sales; return `<div class="ow-lane" style="border-left-color:${c[2]}"><b style="color:${c[1]}">${esc(J(l).name)}</b><span>${withRule && sends.some(w => w[1] === l && held.has(w)) ? 'Some sends held' : ''}</span></div>` +
        days.map(d => `<div class="ow-cell ${perDay(d) > 1 ? 'clash' : ''}">${week.filter(w => w[0] === d && w[1] === l).map(chip).join('')}</div>`).join(''); }).join('')}
    </div>
    <div class="ow-note">${withRule ? `With your decision, ${before.n - live.length ? 'the person gets ' + live.length + ' message' + (live.length === 1 ? '' : 's') + ' instead of ' + before.n + '.' : 'nothing is held. Everything still sends.'}` : `With no decision, ${before.j} journeys send ${before.n} messages in ${days.length} days, and nobody decides which one matters most.`}</div>
  </div>`;
}
const curOv = () => { const id = MODAL && MODAL.opts.id || 2; S.ov[S.aud] = S.ov[S.aud] || {}; return S.ov[S.aud][id] = S.ov[S.aud][id] || {}; };
ACT.ovPick = t => { const a = curOv(); a[t.dataset.q] = a[t.dataset.q] === t.dataset.v ? undefined : t.dataset.v; save(); rerenderModal(); };
ACT.ovNote = t => { curOv().note = t.value; save(); };
ACT.ruleView = t => { S.showRule = t.dataset.v === '1'; save(); rerenderModal(); };
const ovNext = () => { const q = (MODAL && MODAL.opts.queue) || []; closeModal(); rerender(); if (q.length) openModal('Overlap', {id: q[0], queue: q.slice(1)}); };
ACT.ovLater = () => ovNext();
ACT.ovForum = t => { const a = curOv(); const o = OVERLAPS.find(x => x.id === +t.dataset.id);
  if (a.status === 'forum') { a.status = a.q1 ? 'saved' : undefined; save(); rerender(); rerenderModal(); toast('Taken back from the forum'); return; }
  a.status = 'forum'; record({screen:'Overlap', what:'Overlap ' + o.id + ': ' + o.t, choice:'Sent to the forum', type:'Overlap', j:o.journeys.map(x => J(x).name).join(' × ')}); toast('Sent to the leadership forum'); rerender(); rerenderModal(); };
ACT.ovSave = t => { const a = curOv(); const o = OVERLAPS.find(x => x.id === +t.dataset.id); if (a.status !== 'forum') a.status = 'saved'; const pk = OV_DEC[o.id].opts.find(x => x.t === a.q1) || {rule:''};
  record({screen:'Overlap', what:'Overlap ' + o.id + ': ' + o.t, choice:`${a.q1} · ${a.q2} makes the call${a.scope ? ' · ' + (a.scope === 'Decide each time' ? 'no standing rule' : pk.rule.toLowerCase() + ' rule for ' + a.scope.toLowerCase()) : ''}`, type:'Overlap', j:o.journeys.map(x => J(x).name).join(' × ')});
  save(); toast('Overlap decision saved'); ovNext(); };

/* =================== FACILITATOR COMPARE =================== */
function compareRows(){
  const rows = [];
  allRows().forEach(k => {
    const es = AUDS.map(a => (S.raci[a] || {})[k]);
    if (!es.some(Boolean) && !S.forum[k]) return;
    const prop = who(k, null).decides; const def = rowDef(k);
    rows.push({key:k, t: compareName(k) + ' (RACI ' + rowShort(k) + ')', prop: TEAMS.find((x, i) => /A/.test(def.l[i])),
      cells: es.map(e => !e ? {t:'—', m:true} : e.state === 'agreed' ? {t:'Agree'} : {t: e.decides + (e.reason ? ' · ' + e.reason.toLowerCase() : ''), hl:true}), st: rowStatus(k), kind:'raci'});
  });
  OVERLAPS.forEach(o => {
    const inOv = AUDS.map(a => o.journeys.includes(jOfAud(a)));
    const as = AUDS.map(a => (S.ov[a] || {})[o.id]);
    if (!as.some(x => x && x.q1)) return;
    [['q1', 'the approach'], ['q2', 'who makes the call'], ['scope', 'standing rule']].forEach(([q, lab]) => {
      const key = 'ov' + o.id + '-' + q; const vals = as.map((x, i) => inOv[i] && x && x[q]); const need = inOv.filter(Boolean).length;
      const got = vals.filter(Boolean); const uniq = new Set(got); const f = S.forum[key];
      let st;
      if (f && f.mode === 'rule') st = {t:'Ruled by the forum', c:'st-forum'}; else if (f && f.mode === 'park') st = {t:'Parked · Day 2', c:'st-parked'}; else if (f && f.mode === 'data') st = {t:'Needs data first', c:'st-parked'};
      else if (uniq.size > 1) st = {t:'Split · to forum', c:'st-split', split:true}; else if (got.length >= need) st = {t:'Both teams agree', c:'st-agreed'}; else if (!got.length) st = {t:'Not answered yet', c:'st-notyet'}; else st = {t:got.length + ' of ' + need + ' answered', c:'st-notyet'};
      rows.push({key, t:'Overlap ' + o.id + ': ' + lab, prop:'No proposal', cells: vals.map((x, i) => !inOv[i] ? {t:'Not in this overlap', m:true} : x ? {t:x} : {t:'—', m:true}), st, kind:'ov', o, q});
    });
  });
  return rows;
}
function compareName(k){ const map = {'r1-5':'Becomes known: who decides', 'r1-7':'Set journey rules: who decides', 'r2-7':'Sales gets an alert: who decides', 'r1-18':'Approve go-live: who decides', 'r1-15':'Sales hand-off and SLA: who decides'}; return map[k] || rowDef(k).t; }
PAGES.compare = {
  w: 1440, title: 'Facilitator compare',
  render(){
    const rows = compareRows(); const sel = rows.find(r => r.key === S.selCmp) || rows.find(r => r.st.split) || rows[0];
    const reasons = {}; REASONS.forEach(r => reasons[r] = 0); AUDS.forEach(a => Object.values(S.raci[a] || {}).forEach(e => { if (e.state === 'challenged' && e.reason) reasons[e.reason]++; }));
    const reporting = AUDS.filter(a => Object.keys(S.raci[a] || {}).length || Object.keys(S.ov[a] || {}).length).length;
    const f = sel ? (S.forum[sel.key] || {}) : {}; const draft = S.forumDraft && S.forumDraft.key === (sel && sel.key) ? S.forumDraft : {key: sel && sel.key, mode: f.mode === 'sent' ? 'rule' : (f.mode || 'rule'), text: f.text || '', decides: f.decides || ''};
    S.forumDraft = draft;
    return `<div class="hdr"><span class="brand" data-go="home"><span class="logo"><img data-logo alt="Capital Group logo"></span><b>MAP Journey Designer</b></span>
      <span style="background:#C77B00;color:#fff;font-size:14px;font-weight:600;padding:6px 12px;border-radius:6px">Facilitator view</span><span style="color:#DCE6F2;font-size:14px">All sessions · ${allJourneys().length} journeys</span>
      <div class="hright">${SYNC.pill()}<a class="hbtn" href="#/decided">${ic('bookmark')} ${S.dec.length} decisions saved</a><span style="color:#DCE6F2;font-size:14px">${reporting} of 3 audience teams reporting</span><a class="hbtn" href="#/home">Back to the tables</a></div></div>
      <div class="wrap"><h1 class="title" style="margin:0">Compare Answers</h1><div class="sub" style="margin-top:6px;font-size:16px">Each column is one journey and the audience team that owns it. Where teams split is the decision-rights conversation. The forum rules on or parks each split.</div>
      <div class="sub" style="margin-top:6px">Live from every audience team's saved answers. Rows the teams agree on drop out of the conversation. Splits go to the leadership forum. Click a row to rule on it.</div>
      <table class="tbl" style="margin-top:18px"><thead><tr><th style="width:26%">Decision</th><th>Proposed</th>${AUDS.map(a => `<th>${esc(J(jOfAud(a)).name)}<div class="small" style="font-weight:500;color:rgba(255,255,255,.78)">${esc(teamName(a))}</div></th>`).join('')}<th>Status</th></tr></thead><tbody>
        ${rows.length ? rows.map(r => `<tr class="click ${sel && sel.key === r.key ? 'selrow' : ''}" data-act="selCmp" data-k="${r.key}"><td style="font-weight:600;color:#0B2E59">${esc(r.t)}</td><td>${esc(r.prop)}</td>${r.cells.map(c => `<td class="${c.hl ? 'hl' : ''}" style="${c.m ? 'color:#9AA3B2' : ''}">${esc(c.t)}</td>`).join('')}<td><span style="font-weight:600" class="${r.st.c}" >${esc(r.st.t)}</span></td></tr>`).join('') : `<tr><td colspan="6" class="muted">Nothing saved yet. As tables agree, challenge and answer overlaps, the rows appear here.</td></tr>`}</tbody></table>
      <div style="display:grid;grid-template-columns:1fr 458px;gap:16px;margin-top:20px;align-items:start">
        ${sel ? `<div class="card" style="border:2px solid #A3195B"><div class="h3">Forum ruling · ${esc(sel.t)}</div>
          <div class="chips" style="margin:12px 0">${[['rule', 'Rule now'], ['park', 'Park for Day 2 leadership'], ['data', 'Needs data first']].map(([m, l]) => `<span class="chip ${draft.mode === m ? 'on' : ''}" data-act="fMode" data-m="${m}">${l}</span>`).join('')}</div>
          ${draft.mode === 'rule' && sel.kind === 'raci' ? `<div class="lbl" style="margin-bottom:6px">Decides, for every audience team</div><div class="chips" style="margin-bottom:12px">${TEAMS.map(t => `<span class="chip sm round ${draft.decides === t ? 'on' : ''}" data-act="fDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>` : ''}
          ${draft.mode === 'rule' && sel.kind === 'ov' ? `<div class="lbl" style="margin-bottom:6px">Ruling, for every audience team</div><div class="chips" style="margin-bottom:12px">${[...new Set(sel.cells.map(c => c.t).filter(x => x !== '—'))].map(t => `<span class="chip sm ${draft.decides === t ? 'on' : ''}" data-act="fDec" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div>` : ''}
          <textarea class="ta" style="min-height:60px;background:#F4F6F9" placeholder='Ruling, one line: "Sales follow-up leads after a sales touch. The welcome still sends." Rule: journey priority. Held by: [one team].' data-act-change="fText">${esc(draft.text)}</textarea>
          <div class="row" style="margin-top:12px"><button class="btn lg" data-act="fSave" ${draft.mode === 'rule' && sel.kind === 'raci' && !draft.decides ? 'disabled' : ''}>Save ruling</button>${S.forum[sel.key] && S.forum[sel.key].mode !== 'sent' ? `<button class="btn ghost lg" data-act="fClear">Reopen</button>` : ''}<span class="small muted">${draft.mode === 'park' ? 'Parked rulings go to the Day 2 leadership readout.' : draft.mode === 'rule' && sel.kind === 'raci' ? 'The ruling rewrites the RACI row for every audience.' : ''}</span></div></div>` : '<div></div>'}
        <div class="card"><div class="h3">Why Teams Challenged</div><div style="margin-top:10px;font-size:14px;line-height:24px">${REASONS.map(r => `<div class="row between"><span>${r}</span><b>${reasons[r]}</b></div>`).join('')}</div>
          <div class="small muted" style="margin-top:8px">Decision-right challenges go to the RACI. Skills and capacity go to Sprint 5.</div></div></div></div>`;
  }
};
ACT.selCmp = t => { S.selCmp = t.dataset.k; S.forumDraft = null; save(); rerender(); };
ACT.fMode = t => { S.forumDraft.mode = t.dataset.m; rerender(); };
ACT.fDec = t => { S.forumDraft.decides = S.forumDraft.decides === t.dataset.v ? '' : t.dataset.v; rerender(); };
ACT.fText = t => { S.forumDraft.text = t.value; };
ACT.fSave = () => { const d = S.forumDraft; const rows = compareRows(); const r = rows.find(x => x.key === d.key); if (!r) return;
  const orig = r.kind === 'raci' ? who(d.key, null).decides : '';
  S.forum[d.key] = {mode:d.mode, text:d.text, decides: d.mode === 'rule' ? (r.kind === 'raci' && d.decides === orig ? '' : d.decides) : ''};
  record({screen:'Facilitator compare', aud:'All', what:r.t, choice: d.mode === 'rule' ? 'Forum ruling' + (d.decides ? ': ' + d.decides : '') + (d.text ? ' · ' + d.text : '') : d.mode === 'park' ? 'Parked for Day 2 leadership' : 'Needs data first', type: r.kind === 'raci' ? 'Forum · RACI' : 'Forum · overlap', by:'Forum ruling', row: r.kind === 'raci' ? d.key : ''});
  S.forumDraft = null; save(); toast('Ruling saved'); rerender(); };
ACT.fClear = () => { const d = S.forumDraft; delete S.forum[d.key]; S.forumDraft = null; save(); toast('Reopened'); rerender(); };

/* ---------- channels, timing and the always-on timeline ---------- */
function stepCh(jid, nid){
  const base = (STEP_CH[jid] || {})[nid] || STEP_CH_DEFAULT[nid]; const o = (jv(jid).nodes[nid] || {});
  const col = o.col || base.col;
  return {ch: chNorm(o.ch || base.ch), col, tac: o.tac || base.tac, when: o.col ? (col[0] === col[1] ? TIMES[col[0]] : TIMES[col[0]] + ' to ' + TIMES[col[1]]) : base.when, changed: !!(o.ch || o.col || o.tac)};
}
const chDef = k => CHANNELS.find(c => c.k === k) || {k, ic:'spark', lane:'Web'};
function chIcons(jid, nid){
  const c = stepCh(jid, nid);
  return `<span class="chs" title="${esc(c.ch.join(' · '))}">${c.ch.map(k => ic(chDef(k).ic, 11)).join('')}</span>`;
}
function chPanel(j, v, id){
  const c = stepCh(j.id, id);
  return `<div class="chbox"><div class="row between"><div class="lbl">How It Reaches People</div><span class="tacpill" style="background:${TACTICS[c.tac] || '#5B6472'}">${esc(c.tac)}</span></div>
    <div class="chips" style="margin-top:8px;gap:6px">${CHANNELS.map(x => `<span class="chip sm round ${c.ch.includes(x.k) ? 'on' : ''}" data-act="nodeCh" data-k="${esc(x.k)}">${ic(x.ic, 12)} ${esc(x.k)}</span>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><span class="lbl" style="margin-right:2px">When</span>${TIMES.map((t, i) => `<span class="chip sm ${i >= c.col[0] && i <= c.col[1] ? 'on' : ''}" data-act="nodeWhen" data-i="${i}">${t}</span>`).join('')}</div>
    <div class="small" style="margin-top:6px;color:#4B5563">${esc(c.when)}. Click a time to move it, shift-click to stretch it.</div>
    <div class="row" style="gap:8px;margin-top:8px"><span class="lbl">Tactic</span><select class="sel" style="width:auto;padding:4px 8px;font-size:12px" data-act-change="nodeTac">${Object.keys(TACTICS).map(t => `<option ${t === c.tac ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>`;
}
function chChanged(v){ const n = v.nodes[v.selNode]; if (n.status !== 'challenged') n.status = 'changed'; save(); jRefresh(); }
ACT.nodeCh = t => { const v = curV(); const n = v.nodes[v.selNode]; const c = stepCh(S.cur, v.selNode); const k = t.dataset.k;
  const ch = c.ch.includes(k) ? c.ch.filter(x => x !== k) : [...c.ch, k]; if (!ch.length) { toast('Keep at least one channel'); return; } n.ch = ch; chChanged(v); };
ACT.nodeWhen = (t, e) => { const v = curV(); const n = v.nodes[v.selNode]; const c = stepCh(S.cur, v.selNode); const i = +t.dataset.i;
  n.col = e && e.shiftKey ? [Math.min(c.col[0], i), Math.max(c.col[1], i)] : [i, i]; chChanged(v); };
ACT.nodeTac = t => { const v = curV(); v.nodes[v.selNode].tac = t.value; chChanged(v); };

const SIM = {on:false, col:-1, timer:null};
function timelineHTML(j, v){
  const steps = FLOW.order.map(id => Object.assign({id, t: nodeText(j.id, id).t}, stepCh(j.id, id)));
  const lanes = LANES.filter(l => steps.some(s => s.ch.some(k => chDef(k).lane === l)));
  const colW = 100 / TIMES.length;
  const firing = SIM.col >= 0 ? steps.filter(s => SIM.col >= s.col[0] && SIM.col <= s.col[1]) : [];
  return `<div class="card" style="padding:20px 22px">
    <div class="row between" style="align-items:flex-start;gap:20px"><div><div class="h3" style="font-size:20px">Channel Timeline</div>
      <div class="small muted" style="font-size:14px;margin-top:4px">The journey never stops: someone new can enter any day. This is what one person gets from the day they enter, by channel. Click a step to open it.</div></div>
      <div class="row" style="gap:10px;flex:none"><button class="btn ${SIM.on ? '' : 'ghost'}" data-act="simPlay">${SIM.on ? '❚❚ Pause' : '▶ Follow One Person'}</button>${SIM.col >= 0 ? '<button class="btn ghost" data-act="simReset">Reset</button>' : ''}</div></div>
    <div style="display:flex;gap:10px;margin-top:14px;font-size:13px;align-items:center;flex-wrap:wrap">
      <span class="tlend tl-in">Enters when: <b>${esc(v.enters || j.enters || '')}</b></span><span class="tlend tl-out">Leaves when: <b>${esc(v.leaves || j.leaves || '')}</b></span>
      <span class="small muted" style="margin-left:auto;white-space:nowrap">${Object.entries(TACTICS).map(([k, c]) => `<span class="tacdot" style="background:${c}"></span>${k}`).join(' &nbsp; ')}</span></div>
    <div class="tl" style="margin-top:12px">
      <div class="tl-head"><div class="tl-lane"></div><div class="tl-cols">${TIMES.map((t, i) => `<div class="${SIM.col === i ? 'now' : ''}">${t}</div>`).join('')}</div></div>
      ${lanes.map(l => { const ls = steps.filter(s => s.ch.some(k => chDef(k).lane === l)); const deep = Math.max(0, ...ls.map((s, k) => ls.filter((o, oi) => oi < k && !(o.col[1] < s.col[0] || o.col[0] > s.col[1])).length));
        return `<div class="tl-row" style="min-height:${Math.max(66, 38 + deep * 30)}px"><div class="tl-lane">${esc(l)}</div><div class="tl-cols tl-track">${TIMES.map((t, i) => `<div class="${SIM.col === i ? 'now' : ''}"></div>`).join('')}
        ${steps.filter(s => s.ch.some(k => chDef(k).lane === l)).map((s, k, arr) => { const lc = s.ch.filter(x => chDef(x).lane === l);
          const fire = firing.includes(s); const sel = v.selNode === s.id; const stack = arr.filter((o, oi) => oi < k && !(o.col[1] < s.col[0] || o.col[0] > s.col[1])).length;
          return `<div class="tl-step ${fire ? 'fire' : ''} ${sel ? 'sel' : ''}" data-act="selNode" data-n="${s.id}" title="${esc(s.t + ' · ' + s.when)}" style="left:calc(${s.col[0] * colW}% + 4px);width:calc(${(s.col[1] - s.col[0] + 1) * colW}% - 8px);top:${4 + stack * 30}px;border-left-color:${TACTICS[s.tac] || '#5B6472'}">${lc.map(x => ic(chDef(x).ic, 11)).join('')} ${esc(s.t)}</div>`; }).join('')}</div></div>`; }).join('')}
    </div>
    <div class="simcap">${SIM.col >= 0 ? `<b>${TIMES[SIM.col]}:</b> ${firing.length ? firing.map(s => `${esc(s.t)} <span class="muted">(${esc(s.ch.join(', '))})</span>`).join(' · ') : 'Nothing goes out. The person is between touches.'}` : 'Press <b>Follow One Person</b> to step through what one person gets, from the day they enter.'}</div>
  </div>`;
}
function simStep(){ SIM.col++; if (SIM.col >= TIMES.length) { SIM.col = TIMES.length - 1; simStop(); } refresh('jtl'); }
function simStop(){ SIM.on = false; clearInterval(SIM.timer); refresh('jtl'); }
ACT.simPlay = () => { if (SIM.on) { simStop(); return; } SIM.on = true; if (SIM.col >= TIMES.length - 1) SIM.col = -1; simStep(); SIM.timer = setInterval(() => { if (R.name !== 'journey') { simStop(); return; } simStep(); }, 1400); refresh('jtl'); };
ACT.simReset = () => { SIM.on = false; clearInterval(SIM.timer); SIM.col = -1; refresh('jtl'); };

/* The step panel grows with its content: keep the timeline below it and the canvas tall enough. */
function placeTimeline(){
  const jc = $('.jc'), w = $('#jtlWrap'), pnl = $('[data-region="jpanel"]'); if (!jc || !pnl) return;
  const su = $('#jSetup'), lg = $('#jLegend'); if (su && lg) lg.style.top = Math.max(892, su.offsetTop + su.offsetHeight + 28) + 'px';
  if (!w){ jc.style.minHeight = Math.max(960, pnl.parentElement.offsetTop + pnl.parentElement.offsetHeight + 120, lg ? lg.offsetTop + lg.offsetHeight + 60 : 0) + 'px'; fit(); return; }
  if (false){ jc.style.minHeight = Math.max(960, pnl.parentElement.offsetTop + pnl.parentElement.offsetHeight + 120) + 'px'; fit(); return; }
  const panelBottom = pnl.parentElement.offsetTop + pnl.parentElement.offsetHeight;
  const top = Math.max(1130, panelBottom + 28); w.style.top = top + 'px';
  jc.style.minHeight = (top + w.offsetHeight + 40) + 'px'; fit();
}

/* ---------- Technology and data, toggled on the journey page ---------- */
function techFor(jid, nid){ const j = J(jid) || {}; return ((TECH[j.from || jid] || TECH[jid] || {})[nid]) || null; }
function techPanel(j, nid){
  const t = techFor(j.id, nid);
  if (!t) return `<div class="techbox"><div class="lbl" style="color:#0B2E59">Technology and data</div><div class="small muted" style="margin-top:6px">No systems mapped for this step yet.</div></div>`;
  const used = [...new Set(t.sys.map(x => x[3]))];
  return `<div class="techbox"><div class="row between"><div class="lbl" style="color:#0B2E59">Technology and data at this step</div><span class="badge st-notyet">Proposed</span></div>
    <div class="techrows">${t.sys.map(([task, team, l, sys]) => `<div class="techrow"><span class="syschip" style="background:${(SYS[sys] || {}).c || '#5B6472'}">${esc(sys)}</span><div><div style="font-size:13px;color:#1F2937;line-height:18px">${esc(task)}</div><div class="small muted">${esc(team)} · ${esc(l)}</div></div></div>`).join('')}</div>
    <div class="techdata"><b>Data:</b> ${qMark(t.data)}</div>
    ${t.open ? `<div class="qopen" style="margin-top:8px"><b>Open:</b> ${qMark(t.open)}</div>` : ''}
    <div class="techkey">${used.map(x => `<span><i style="background:${(SYS[x] || {}).c || '#5B6472'}"></i><b>${esc(x)}</b> ${esc((SYS[x] || {}).d || '')}</span>`).join('')}</div></div>`;
}
ACT.techToggle = () => { S.showTech = !S.showTech; save(); rerender(); toast(S.showTech ? 'Showing technology and data on each step' : 'Technology and data hidden'); };

/* ---------- Where AI assists, toggled on the journey page ---------- */
function aiFor(jid, nid){ const j = J(jid) || {}; return ((AI_ASSIST[j.from || jid] || AI_ASSIST[jid] || {})[nid]) || null; }
function agentById(id){ return AGENTS.find(g => g.id === id) || {name:'AI', owner:'', level:0, does:''}; }
function aiPanel(j, nid){
  const t = aiFor(j.id, nid);
  if (!t) return `<div class="aibox"><div class="lbl" style="color:#0F4A43">✦ Where AI assists</div><div class="small muted" style="margin-top:6px">No AI assist mapped for this step yet.</div></div>`;
  return `<div class="aibox"><div class="row between"><div class="lbl" style="color:#0F4A43">✦ Where AI assists at this step</div><span class="badge st-notyet">Illustrative</span></div>
    <div class="airows">${t.does.map(([task, id, lab]) => { const g = agentById(id); return `<div class="airow"><span class="agent l${agentLevel(g)}" style="cursor:default">${esc(lab || g.name)}</span><div><div style="font-size:13px;color:#1F2937;line-height:18px">${esc(task)}</div><div class="small muted">${esc(g.name)} agent · ${esc(LEVELS[agentLevel(g)])} · answers to ${esc(g.owner.toLowerCase())}</div></div></div>`; }).join('')}</div>
    <div class="aiperson"><b>A person decides:</b> ${esc(t.person)}.</div>
    <div class="ainever"><b>Limit:</b> ${esc(t.never)}.</div>
    <div class="small muted" style="margin-top:8px">Governed: registered before use, an owning team, every action logged. <a href="#/ai" style="font-weight:600">How agents are governed</a></div></div>`;
}
ACT.aiToggle = () => { S.showAI = !S.showAI; save(); rerender(); toast(S.showAI ? 'Showing where AI assists on each step' : 'AI assists hidden'); };

/* ---------- Roles & Responsibilities on a step: agree, or change any of the four roles ---------- */
const RROLES = [
  ['decides', 'Accountable', 'The owner', 1],
  ['does', 'Responsible', 'Does the work', 0],
  ['say', 'Consulted', 'Subject matter experts', 0],
  ['inf', 'Informed', 'Kept in the loop', 0]
];
let RX = null;
function raciFromL(L){ const d = {decides:'', does:[], say:[], inf:[]}; TEAMS.forEach((t, i) => { const x = L[i] || ''; if (/A/.test(x)) d.decides = t; if (/R/.test(x)) d.does.push(t); if (x === 'C') d.say.push(t); if (x === 'I') d.inf.push(t); }); return d; }
function raciNow(row){ return raciFromL(letters(row, S.aud).L); }
function raciOrig(row){ return raciFromL(letters(row, null).L); }
function raciPanel(row, e){
  const edit = RX && RX.row === row; const d = edit ? RX.d : raciNow(row); const o = raciOrig(row);
  const list = k => k === 'decides' ? [d.decides].filter(Boolean) : d[k];
  const olist = k => k === 'decides' ? [o.decides].filter(Boolean) : o[k];
  const diff = k => { const a = list(k).slice().sort().join('|'), b = olist(k).slice().sort().join('|'); return a !== b; };
  const anyDiff = RROLES.some(r => diff(r[0]));
  const rowsHTML = RROLES.map(([k, lab, sub, single]) => {
    const open = edit && RX.role === k; const ch = diff(k);
    const chips = list(k).length ? list(k).map(t => `<span class="rr-chip ${k} ${olist(k).includes(t) ? '' : 'new'}">${esc(t)}</span>`).join('') : '<span class="small muted">No team</span>';
    const was = ch ? `<div class="rr-was">Proposed: ${esc(olist(k).join(', ') || 'no team')}</div>` : '';
    return `<div class="rr-row ${open ? 'open' : ''} ${ch ? 'changed' : ''}">
      <div class="rr-hd"><div><b>${lab}</b><span>${sub}</span></div>${edit ? `<button class="rr-edit" data-act="rxRole" data-k="${k}">${open ? 'Done' : 'Change'}</button>` : ''}</div>
      <div class="rr-chips">${chips}</div>${was}
      ${open ? `<div class="rr-pick"><div class="small muted" style="margin-bottom:6px">${single ? 'Pick one team' : 'Pick any teams'}</div>${TEAMS.map(t => `<button class="rr-opt ${list(k).includes(t) ? 'on' : ''}" data-act="rxPick" data-k="${k}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
    </div>`; }).join('');
  const st = e ? (e.state === 'agreed' ? '<span class="rr-st ok">✓ Agreed</span>' : '<span class="rr-st ch">Challenged</span>') : '';
  return `<div class="lbl row between" style="margin-bottom:10px"><span>Roles &amp; Responsibilities</span>${edit ? '<span class="rr-st ch">Challenging</span>' : st}</div>
    ${edit ? '<div class="small muted" style="margin:-4px 0 10px">Pick the role to change, choose the team, then save.</div>' : ''}
    <div class="rr">${rowsHTML}</div>
    <button class="lnk rr-team" data-act="openTeam">${ic('users', 13)} Who is on the ${esc(teamName(S.aud))}</button>
    ${edit ? `<div class="row" style="gap:10px;margin-top:14px"><button class="btn lg" style="flex:1" data-act="rxSave" ${anyDiff ? '' : 'disabled title="Change at least one role first"'}>Save changes</button><button class="btn lg ghost" style="flex:1" data-act="rxCancel">Cancel</button></div>`
      : `<div class="row" style="gap:10px;margin-top:14px"><button class="btn lg agree ${e && e.state === 'agreed' ? 'on' : ''}" style="flex:1;${e && e.state === 'agreed' ? '' : 'background:#0B2E59;color:#fff;border-color:#0B2E59'}" data-act="nodeAgree">${e && e.state === 'agreed' ? '✓ Agreed and saved' : 'Agree and save'}</button><button class="btn lg ghost" style="flex:1" data-act="rxStart">${e && e.state === 'challenged' ? 'Edit challenge' : 'Challenge'}</button></div>
        ${e && e.state === 'challenged' ? `<div class="small" style="margin-top:8px"><a data-act="rxReset">Go back to the proposed roles</a></div>` : ''}`}`;
}
ACT.rxStart = () => { const v = curV(); const row = NODE_META[v.selNode].raci; RX = {row, role:null, d: raciNow(row)}; jRefresh(); };
ACT.rxCancel = () => { RX = null; jRefresh(); };
ACT.rxRole = t => { RX.role = RX.role === t.dataset.k ? null : t.dataset.k; jRefresh(); };
ACT.rxPick = t => { const k = t.dataset.k, tm = t.dataset.t, d = RX.d;
  if (k === 'decides') { d.decides = d.decides === tm ? '' : tm; }
  else { const on = d[k].includes(tm); d[k] = on ? d[k].filter(x => x !== tm) : [...d[k], tm]; }
  const picked = k === 'decides' ? d.decides === tm : d[k].includes(tm);
  if (picked) ['decides', 'does', 'say', 'inf'].filter(x => x !== k && !(k === 'decides' && x === 'does') && !(k === 'does' && x === 'decides')).forEach(x => { if (x === 'decides') { if (d.decides === tm) d.decides = ''; } else d[x] = d[x].filter(y => y !== tm); });
  jRefresh(); };
ACT.rxSave = () => { const v = curV(); const id = v.selNode; const row = RX.row; const d = RX.d; const o = raciOrig(row);
  if (!d.decides) { toast('Pick an Accountable team first'); return; }
  S.raci[S.aud][row] = {state:'challenged', exact:true, decides:d.decides, does:d.does.slice(), say:d.say.slice(), inf:d.inf.slice()};
  const ch = RROLES.filter(([k]) => { const a = (k === 'decides' ? [d.decides] : d[k]).slice().sort().join('|'), b = (k === 'decides' ? [o.decides] : o[k]).slice().sort().join('|'); return a !== b; })
    .map(([k, lab]) => `${lab}: ${(k === 'decides' ? [d.decides] : d[k]).join(', ') || 'no team'}`);
  record({screen:'Journey', what:'Step: ' + nodeText(S.cur, id).t + ' · ' + rowLabel(row) + ' · ' + rowDef(row).t, choice:'Challenge · ' + ch.join(' · '), type:'RACI challenge', row});
  v.nodes[id].status = 'challenged'; RX = null; save(); toast('Saved to What we decided'); jRefresh(); };
ACT.rxReset = () => { const v = curV(); const row = NODE_META[v.selNode].raci; delete S.raci[S.aud][row]; v.nodes[v.selNode].status = 'notyet'; save(); toast('Back to the proposed roles'); jRefresh(); };

/* ---------- What we set up: a simple persona card on the journey page ---------- */
const PERSONA = {Advisor:{role:'Financial advisor', ic:'user'}, Institutional:{role:'Plan sponsor or consultant', ic:'users'}, SRG:{role:'Enterprise client contact', ic:'users'}};
function setupCard(j, v, a, st){
  const per = PERSONA[S.aud] || {role:AL(S.aud), ic:'user'};
  const chs = CHANNELS.map(c => c.k).filter(k => FLOW.order.some(n => stepCh(j.id, n).ch.includes(k)));
  const meas = j.measures.filter((m, i) => v.measures[i]); const g = JGOAL[j.from || j.id] || {};
  return `<div class="sc">
    <div class="sc-lbl">What we set up</div>
    <div class="sc-per"><div class="sc-av">${ic(per.ic, 18)}</div><div><div class="sc-pn">${esc(per.role)}</div><div class="sc-pa">${esc(AL(S.aud))} audience</div></div></div>
    <div class="sc-who">${esc(a.setup || st.audience || '')}</div>
    <div class="sc-sec"><div class="sc-h">${ic('target', 12)} Our goal</div><div class="sc-goal">${esc(g.goal || st.goal)}</div>${g.wins ? `<div class="sc-sub">What success looks like</div><ul class="sc-out">${g.wins.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}</div>
    <div class="sc-sec"><div class="sc-h">${ic('globe', 12)} Where we reach them</div><div class="sc-chs">${chs.map(k => `<span>${ic(chDef(k).ic, 11)}${esc(k)}</span>`).join('')}</div></div>
    <div class="sc-sec"><div class="sc-h">${ic('gauge', 12)} How we'll measure</div>${meas.map(m => { const h = (MEASURE_HOW[m] || '').split(' · '); return `<div class="sc-m"><b>${esc(m)}</b>${h[0] ? `<span>${esc(h[0])}</span>` : ''}${h[1] ? `<i>${esc(h[1])}</i>` : ''}</div>`; }).join('')}</div>
    <div class="sc-links"><a href="#/setup/${j.id}">Edit set up</a><a href="#/brief/${j.id}">Edit the brief</a></div>
  </div>`;
}

/* ---------- Handoffs between teams at a step ---------- */
const curView = () => S.view || 'target';
function stageBar(j){
  const vw = curView(); const n = hoCount(vw); const caps = CAPS.filter(c => capOn(c, vw)).length;
  return `<div class="sv">
    <div class="sv-seg">${STAGE_VIEWS.map(([k, l]) => `<button class="${vw === k ? 'on' : ''}" data-act="setView" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="sv-note">${esc(STAGE_NOTE[vw])}</div>
    <div class="sv-stats">
      <div title="Times work passes from one team to another across this journey"><b>${n}</b><span>handoffs between teams<br>${vw === 'today' ? 'across the journey' : 'down from 20 today'}</span></div>
      <button data-act="openCaps"><b>${caps}<i>/10</i></b><span>things the team does on its own ${ic('arrow', 11)}</span></button>
    </div><div class="sv-src">Today draws on CG's current journey workflow and the Schedule a Meeting paper. Handoff counts are illustrative; to confirm with CG.</div></div>`;
}
ACT.setView = t => { S.view = t.dataset.v; save(); refresh('sview', 'jpanel'); };
ACT.openCaps = () => openModal('Caps', {});
ACT.openTeam = () => openModal('Team', {});
MODALS.Caps = {
  w: 720,
  render(){
    const vw = curView(); const on = CAPS.filter(c => capOn(c, vw)).length;
    const col = k => CAPS.filter(c => capOn(c, k)).length;
    return `<div class="cp"><div class="cp-hd"><div class="od-lbl">${esc(teamName(S.aud))}</div><h2>What the team does on its own</h2>
      <p>Today marketers do a couple of things themselves and rely on other teams for the rest. The target is a team that runs its journey on tools built for it.</p>
      <div class="sv-seg" style="margin-top:12px;max-width:360px">${STAGE_VIEWS.map(([k, l]) => `<button class="${vw === k ? 'on' : ''}" data-act="setViewM" data-v="${k}">${l} · ${col(k)}</button>`).join('')}</div></div>
      <div class="cp-list">${CAPS.map(c => { const ok = capOn(c, vw); return `<div class="cp-row ${ok ? 'ok' : ''}"><span class="cp-ck">${ok ? '✓' : ''}</span><div><b>${esc(c.t)}</b>${ok ? '' : `<span>Relies on: ${esc(c.relies)}</span>`}</div><em>${c.now === 'today' ? 'Today' : c.now === 'day1' ? 'Day one' : 'Target'}</em></div>`; }).join('')}</div>
      <div class="cp-ft"><span class="small muted">${on} of 10 on their own · ${hoCount(vw)} handoffs between teams</span><button class="btn" data-act="closeModal">Done</button></div></div>`;
  }
};
ACT.setViewM = t => { S.view = t.dataset.v; save(); rerenderModal(); refresh('sview', 'jpanel'); };
const teamSt = () => { S.team = S.team || {}; return S.team[S.aud] = S.team[S.aud] || {modes:{}, q:''}; };
MODALS.Team = {
  w: 860,
  render(){
    const t = teamSt(); const q = (TEAM_Q[S.cur] || [])[0];
    const sec = (lbl, sub, list, modes) => `<div class="tm-sec"><div class="tm-lh"><b>${lbl}</b><span>${sub}</span></div>${list.map(([r, d]) => `<div class="tm-row"><div><b>${esc(r)}</b><span>${esc(d)}</span></div>${modes ? `<div class="tm-modes">${TEAM_MODES.map(m => `<button class="${(t.modes[r] || 'Dedicated') === m ? 'on' : ''}" data-act="teamMode" data-r="${esc(r)}" data-v="${m}">${m}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>`;
    return `<div class="tm"><div class="cp-hd"><div class="od-lbl">${esc(J(S.cur).name)}</div><h2>Who is on the ${esc(teamName(S.aud))}</h2>
      <p>A small team accountable for its journey end to end. People from Marketing Operations, Marketing Enablement and I&amp;A sit in the team. Choose whether each one is dedicated to this team or shared with a similar one.</p></div>
      ${sec('Above the line', 'Accountable for the journey', TEAM_MAKEUP.above)}
      ${sec('In the team', 'Embedded from central teams', TEAM_MAKEUP.embedded, true)}
      ${sec('Supporting', 'Work with the team at set points', TEAM_MAKEUP.support)}
      <div class="tm-below"><b>Below the line</b> ${esc(TEAM_MAKEUP.below)}</div>
      ${q ? `<div class="tm-q"><div class="od-lbl">For your team</div><div class="brm-q">${esc(q)}</div><input class="in" style="margin-top:8px;width:100%" placeholder="Your team's answer, one line" value="${esc(t.q || '')}" data-act-change="teamQ"></div>` : ''}
      <div class="cp-ft"><span class="small muted">Saved to What we decided.</span><button class="btn" data-act="teamSave">Save the team</button></div></div>`;
  }
};
ACT.teamMode = t => { teamSt().modes[t.dataset.r] = t.dataset.v; save(); rerenderModal(); };
ACT.teamQ = t => { teamSt().q = t.value; save(); };
ACT.teamSave = () => { const t = teamSt(); const q = (TEAM_Q[S.cur] || [])[0];
  record({screen:'Journey', what:'Who is on the ' + teamName(S.aud), choice:TEAM_MAKEUP.embedded.map(([r]) => r + ': ' + (t.modes[r] || 'Dedicated')).join('; ') + (t.q ? ' · ' + q + ' ' + t.q : ''), type:'Team makeup'});
  save(); closeModal(); toast('Team saved to What we decided'); };
function handoffPanel(j, nid){
  const vw = curView();
  if (vw !== 'target') { const h = (vw === 'today' ? HO_TODAY : HO_DAY1)[nid]; if (!h) return '';
    return `<div class="ho ${vw}"><div class="lbl row between" style="margin-bottom:8px"><span>How teams work together</span><span class="badge ${vw === 'today' ? 'st-challenged' : 'st-notyet'}" style="text-transform:none;letter-spacing:0">${vw === 'today' ? 'Today' : 'Day one'} · ${h.h.length} handoff${h.h.length === 1 ? '' : 's'}</span></div>
      ${h.h.map(([f, t, what]) => `<div class="ho-row"><div class="ho-teams"><span>${esc(f)}</span>${ic('arrow', 12)}<span>${esc(t)}</span></div><div class="ho-what">${esc(what)}</div></div>`).join('')}
      <div class="ho-ex"><b>${vw === 'today' ? 'Today' : 'On day one'}:</b> ${esc(h.ex)}</div></div>`; }
  const h = ((HANDOFFS[j.from || j.id] || {})[nid]); if (!h) return '';
  const out = HO_TARGET_OUT[nid] || 0;
  return `<div class="ho"><div class="lbl row between" style="margin-bottom:8px"><span>How teams work together</span><span class="badge st-agreed" style="text-transform:none;letter-spacing:0" title="${out ? out + ' handoff still leaves the audience team here' : 'No handoff leaves the audience team here'}">Target</span></div>
    ${h.h.map(([f, t, what, when]) => `<div class="ho-row"><div class="ho-teams"><span>${esc(f)}</span>${ic('arrow', 12)}<span>${esc(t)}</span></div><div class="ho-what">${esc(what)}</div><div class="ho-when">${esc(when)}</div></div>`).join('')}
    <div class="ho-ex"><b>In practice:</b> ${esc(h.ex)}</div></div>`;
}
