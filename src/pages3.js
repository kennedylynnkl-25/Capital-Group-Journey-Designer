/* MAP Journey Designer · What we decided, Readout, AI, Run and tune, Create, modals */
'use strict';

/* =================== WHAT WE DECIDED =================== */
const F = () => (S.filt = S.filt || {j:'All', a:'All'});
function decFiltered(){ const f = F(); return S.dec.filter(d => (f.a === 'All' || d.aud === f.a || d.aud === 'All') && (f.j === 'All' || (d.j || '').includes(f.j) || d.j === 'All journeys')); }
function kpis(){
  const rows = allRows(); let agreedAll = 0, forum = 0, parked = 0, notyet = 0;
  rows.forEach(k => { const s = rowStatus(k).t; if (s === 'Agreed by all teams') agreedAll++; if (/forum/.test(s) && /Changed|Ruled/.test(s)) forum++; if (/^Parked|Needs data/.test(s)) parked++; if (s === 'Not yet discussed') notyet++; });
  Object.keys(S.forum).forEach(k => { if (/^ov/.test(k) && /park|data/.test(S.forum[k].mode)) parked++; });
  return {saved: S.dec.length, agreedAll, forum, parked, notyet};
}
function raciTable(tk, aud){
  const T = RACI[tk];
  return `<table class="tbl raci" style="margin-top:10px"><thead><tr><th style="width:290px">${T.title}</th>${TEAMS.map(t => `<th>${esc(t)}</th>`).join('')}<th class="aicol" style="background:#0F4A43">✦ AI agents</th><th style="width:150px">Across tables</th></tr></thead><tbody>
    ${T.rows.map((r, i) => { const k = tk + '-' + (i + 1); const {L, was, by, dec8} = letters(k, aud === 'All' ? null : aud); const st = rowStatus(k); const mine = aud !== 'All' ? (S.raci[aud] || {})[k] : null;
      return `<tr class="${Object.keys(was).length ? '' : ''}"><td>${r.ai ? '✦ ' : ''}${i + 1}. ${esc(r.t)}${r.st ? ` <span class="small muted">${esc(r.st)}</span>` : ''}${mine ? `<div class="small" style="font-weight:600;color:${mine.state === 'agreed' ? '#1D6B4F' : '#7A4F00'}">${esc(AL(aud))}: ${mine.state === 'agreed' ? 'agreed' : 'challenged → ' + esc(mine.decides)}</div>` : ''}</td>
        ${L.map((x, ci) => { const isAI = ci === TEAMS.length; const cls = x === 'A/R' ? 'AR' : x; const w = was[ci]; const d8 = dec8[ci];
          return `<td class="${isAI ? 'aicol' : ''} ${w ? 'cellhl' : ''}">${x ? `<span class="rc ${cls} ${d8 ? 'dec8' : ''} ${w ? 'room' : ''}">${x}</span>` : ''}${w ? `<span class="was">was ${w}${by[ci] === 'aud' ? ' · table' : ''}</span>` : d8 ? `<span class="was">was ${d8}</span>` : ''}</td>`; }).join('')}
        <td style="text-align:left"><span class="badge ${st.c}" style="white-space:normal">${st.t}</span></td></tr>`; }).join('')}</tbody></table>`;
}
PAGES.decided = {
  w: 1440, title: 'What we decided',
  render(){
    const k = kpis(); const ro = readoutData(); const heard = heardGroups();
    const saved = S.dec.filter(d => !d.sample);
    const tables = AUDS.filter(a => saved.some(d => d.aud === a));
    const total = allRows().length; const inDisc = Math.max(0, total - k.agreedAll - k.forum - k.parked - k.notyet);
    const sec = (n, t, right) => `<div class="rp-sec"><span class="rp-n">${n}</span><span class="rp-st">${t}</span>${right ? `<span class="rp-sr">${right}</span>` : ''}</div>`;
    const empty = (cols, t) => `<tr><td colspan="${cols}" class="rp-empty">${t}</td></tr>`;
    const heardRows = heard.map(g => `<tr class="rp-grp"><td colspan="3"><span class="rp-dot" style="background:${g.c}"></span>${g.t}<span class="rp-gc">${g.items.length}</span></td></tr>` +
      g.items.slice(0, 6).map(it => `<tr><td class="rp-item">${esc(it.what)}</td><td class="rp-who">${it.lines.map(l => esc(l.aud)).join('<br>')}</td><td>${it.lines.map(l => esc(l.text)).join('<br>')}</td></tr>`).join('') +
      (g.items.length > 6 ? `<tr><td colspan="3" class="rp-more"><button class="lnk" data-act="openLog" data-type="${esc(g.key)}">${g.items.length - 6} more in the full log</button></td></tr>` : '')).join('');
    return header('decided') + `<div class="rp-wrap"><div class="rp-sheet">
      <div class="rp-top"><div><div class="rp-kicker">MAP Journey Designer · Session Readout</div><h1 class="rp-h1">What We Decided</h1>
          <div class="rp-meta">${esc(now())}<span>·</span>${tables.length ? tables.map(a => esc(AL(a))).join(', ') : 'No tables have saved yet'}<span>·</span>Draft for discussion</div></div>
        <div class="rp-actions"><button class="rp-btn primary" data-modal="Raci">View Full RACI</button><button class="rp-btn" data-go="readout">Day 2 Readout</button></div></div>

      <div class="rp-kpis" style="grid-template-columns:repeat(3,1fr)">${[[saved.length, 'Answers saved'], [k.agreedAll + ro.ruled.length + ' / ' + total, 'RACI rows settled'], [S.parking.length + ro.lead.length, 'Parked and open questions']].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>

      ${sec('01', 'What We Decided', saved.length ? `<button class="lnk" data-act="openLog">Full answer log</button>` : '')}
      <table class="rp-tbl"><colgroup><col style="width:44%"><col style="width:16%"><col></colgroup><thead><tr><th>Item</th><th>Table</th><th>Position</th></tr></thead>
        <tbody>${heardRows || empty(3, 'Nothing decided yet. Agreements, edits, overlap answers and saved briefs appear here as tables work.')}</tbody></table>

      ${sec('02', 'Parking Lot / Open Questions', `<a data-modal="Parking">Add a question or point</a>`)}
      <table class="rp-tbl"><colgroup><col style="width:44%"><col style="width:12%"><col style="width:16%"><col></colgroup><thead><tr><th>Item</th><th>Type</th><th>Raise at</th><th>Raised by</th></tr></thead><tbody>
        ${ro.lead.map(l => `<tr><td class="rp-item">${esc(l.t)}<div class="rp-sub" style="font-weight:400">${esc(l.said || '')}</div></td><td><span class="rp-tag warn">${esc(l.st)}</span></td><td>${esc(l.when)}</td><td>${esc(l.owner)}</td></tr>`).join('')}
        ${S.parking.map(p => `<tr><td class="rp-item">${esc(p.t)}</td><td><span class="rp-tag ${p.kind === 'Question' ? 'part' : ''}">${p.kind === 'Question' ? 'Question' : 'Parked'}</span></td><td>${esc(p.at === 'Day 2' ? 'Day 2 leadership' : p.at)}</td><td>${esc(AL(p.aud) || p.aud)} · ${esc(p.j)}</td></tr>`).join('')}
        ${ro.lead.length || S.parking.length ? '' : empty(4, 'No open questions or parked points.')}</tbody></table>

      ${sec('03', 'RACI Status')}
      <div class="rp-raci"><div style="flex:1">
          <div class="rp-bar">${[[k.agreedAll, '#0B2E59'], [k.forum, '#3B6EA8'], [inDisc, '#8FB0D4'], [k.parked, '#C9A35B'], [k.notyet, '#E3E7ED']].map(([n, c]) => n ? `<span style="flex:${n};background:${c}"></span>` : '').join('')}</div>
          <div class="rp-legend">${[['#0B2E59', 'Agreed by every table', k.agreedAll], ['#3B6EA8', 'Changed or ruled by the forum', k.forum], ['#8FB0D4', 'In discussion', inDisc], ['#C9A35B', 'Parked', k.parked], ['#E3E7ED', 'Not yet discussed', k.notyet]].map(([c, l, n]) => `<span><i style="background:${c}"></i>${l} <b>${n}</b></span>`).join('')}</div>
          <div class="rp-sub" style="margin-top:8px">${total} rows across both RACI tables. Owners stay proposed until CG validates them.</div></div>
        <div class="rp-links"><button class="rp-btn primary" data-modal="Raci">View Full RACI</button><button class="rp-btn" data-modal="Versions">Compare Audience Versions</button></div></div>

      <div class="rp-foot"><span>Export</span><button class="rp-link" data-act="expWord">Word document</button><button class="rp-link" data-act="expRaci">RACI (.csv)</button><button class="rp-link" data-act="expMd">Markdown for agents</button>
        <button class="rp-link danger" style="margin-left:auto" data-act="resetBlank">Clear all answers</button></div>
    </div></div>`;
  }
};
/* What we heard: the latest answer per table, grouped into plain themes. */
const HEARD = [
  {key:'agree', t:'Where Tables Agreed', d:'Owners the tables accepted as proposed.', c:'#1D6B4F', m: d => /^(RACI agree|Set-up step)$/.test(d.type)},
  {key:'challenge', t:'Where Tables Pushed Back', d:'Answers and owners a table changed, and why.', c:'#C77B00', m: d => /^(RACI challenge|Set-up edit)$/.test(d.type)},
  {key:'forum', t:'Forum Rulings', d:'What the facilitator settled for every table.', c:'#0A63B0', m: d => /^Forum/.test(d.type || '')},
  {key:'overlap', t:'Where Journeys Overlap', d:'Who leads when one person is in two journeys.', c:'#7A3FA0', m: d => d.type === 'Overlap'},
  {key:'journey', t:'Journeys, Versions and Briefs', d:'What each audience team saved for its journey.', c:'#0B2E59', m: d => /^(Journey version|Audience version|Brief saved|Set-up saved|Journey created)$/.test(d.type)},
  {key:'tools', t:'AI and the Marketing Hub', d:'Agent levels and the hub features teams want.', c:'#0E7C86', m: d => /^(AI decision|Hub features)$/.test(d.type)}
];
function heardGroups(){
  const saved = S.dec.filter(d => !d.sample);
  return HEARD.map(g => {
    const seen = new Set(); const by = new Map();
    saved.filter(g.m).forEach(d => { const id = d.what + '|' + d.aud; if (seen.has(id)) return; seen.add(id); // newest first, so the first one wins
      if (!by.has(d.what)) by.set(d.what, {what: d.what, lines: []});
      by.get(d.what).lines.push({aud: d.aud === 'All' ? 'Room' : AL(d.aud), text: d.choice}); });
    return Object.assign({}, g, {items: [...by.values()]});
  }).filter(g => g.items.length);
}
ACT.openLog = t => openModal('Log', {type: t.dataset.type || ''});

MODALS.Raci = {
  w: 1360,
  render(){
    const f = F();
    return `<div style="padding:28px 30px"><div class="eyebrow">The RACI</div><div style="font-size:26px;font-weight:700;color:#0B2E59;margin:6px 0 4px">Full RACI</div>
      <div class="small muted" style="font-size:14px">Proposed owners, with every table's challenges and the forum's rulings applied. Nothing here is CG-validated yet.</div>
      <div class="row between" style="margin-top:14px;flex-wrap:wrap;gap:10px"><span class="row" style="gap:6px"><b style="font-size:13px;color:#0B2E59;margin-right:4px">Show</b>${['All', ...AUDS].map(x => `<span class="chip sm round ${f.a === x ? 'on' : ''}" data-act="filt" data-k="a" data-v="${x}">${esc(x === 'All' ? 'The room' : AL(x) + ' table')}</span>`).join('')}</span>
        <span class="row small" style="gap:8px"><span class="rc AR">A/R</span><span class="rc A">A</span><span class="rc R">R</span><span class="rc C">C</span><span class="rc">I</span><span class="rc dec8" style="margin:0 4px">Dec 8</span>updated Dec 8 <span class="rc room" style="margin:0 4px">X</span>changed by ${f.a !== 'All' ? 'the table or ' : ''}the forum</span></div>
      <details class="ro2-det"><summary>What changed in the starting RACI (SteerCo 2 appendix, updated Dec 8)</summary>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 30px;font-size:13px;line-height:19px;margin-top:8px"><div>• RACI 1, row 5: EDO moves from R to C on data readiness and consent.</div><div>• RACI 2: data quality, consent and delivery health become one row. Marketing Enablement holds it.</div><div>• EDO in the run phase drops to I, except C on reusing a journey for a new audience.</div><div>• I&amp;A in the run phase drops from R to C until CG decides whether I&amp;A sits in the run team.</div></div></details>
      ${raciTable('r1', f.a)}${raciTable('r2', f.a)}
      <div class="small muted" style="margin-top:6px">Exactly one A per row. ${f.a === 'All' ? 'Pick a table above to see its challenges applied.' : 'Forum rulings apply to every table and override a table\'s challenge.'}</div>
      <div class="row" style="justify-content:flex-end;margin-top:14px;gap:8px"><button class="btn ghost" data-act="expRaci">${ic('download')} Download (.csv)</button><button class="btn" data-act="closeModal">Done</button></div></div>`;
  }
};
MODALS.Versions = {
  w: 1240,
  render(){
    const f = F(); const jsel = f.j === 'All' ? J(S.cur) : allJourneys().find(x => x.name === f.j) || J(S.cur);
    return `<div style="padding:28px 30px"><div class="eyebrow">Journey versions</div><div style="font-size:26px;font-weight:700;color:#0B2E59;margin:6px 0 4px">What Each Audience Team Changed</div>
      <div class="small muted" style="font-size:14px">Purple: changed by the audience team. Green: added.</div>
      <div class="row" style="gap:6px;margin-top:14px">${allJourneys().map(x => `<span class="chip sm round ${jsel.id === x.id ? 'on' : ''}" data-act="filt" data-k="j" data-v="${esc(x.name)}">${esc(x.name)}</span>`).join('')}</div>
      ${audVersions(jsel)}
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-act="closeModal">Done</button></div></div>`;
  }
};
MODALS.Log = {
  w: 1240,
  render(o){
    const g = HEARD.find(x => x.key === o.type); const list = S.dec.filter(d => !d.sample && (!g || g.m(d)));
    return `<div style="padding:28px 30px"><div class="eyebrow">Saved answers</div><div style="font-size:26px;font-weight:700;color:#0B2E59;margin:6px 0 4px">${g ? g.t : 'Every Saved Answer'} · ${list.length}</div>
      <div class="row between" style="margin-top:6px"><span class="small muted" style="font-size:14px">Newest first. Every Agree, Challenge, choice and save lands here.</span>
        <span class="row" style="gap:8px">${g ? '<button class="btn sm ghost" data-act="openLog">Show everything</button>' : ''}<button class="btn sm ghost" data-act="decCopy">Copy as text</button><button class="btn sm ghost" data-act="decCsv">Download (.csv)</button><button class="btn sm ghost" data-act="decClear">Clear the log</button></span></div>
      ${list.length ? `<div style="margin-top:12px"><table class="tbl"><thead><tr><th>When</th><th>Table</th><th>Journey</th><th>About</th><th>Answer</th><th></th></tr></thead><tbody>
        ${list.map(d => `<tr><td class="small muted" style="white-space:nowrap">${esc(d.at)}</td><td>${esc(d.aud === 'All' ? 'Room' : AL(d.aud))}</td><td class="small">${esc(d.j)}</td><td>${esc(d.what)}${d.note ? `<div class="small muted">"${esc(d.note)}"</div>` : ''}</td><td><b>${esc(d.choice)}</b></td><td><button class="lnk" style="color:#9AA3B2" data-act="decDel" data-id="${d.id}" title="Remove">×</button></td></tr>`).join('')}</tbody></table></div>`
        : '<div class="empty" style="margin-top:12px">Nothing saved yet.</div>'}</div>`;
  }
};
function audVersions(j){
  const ids = ['n1', 'n2', 'n7', 'n3', 'n5', 'n6'];
  const TA = [audOfJ(j.id)];
  return `<table class="tbl" style="margin-top:10px"><thead><tr><th>Step</th>${TA.map(a => `<th>${esc(teamName(a))}</th>`).join('')}</tr></thead><tbody>
    ${ids.map(id => { const base = (j.nodes[id] || {}).t; return `<tr><td style="font-weight:600;color:#0B2E59">${esc(id === 'n7' ? 'Audience step (added)' : base)}</td>${TA.map(a => { const nt = nodeText(j.id, id, a); const v = jv(j.id, a); const st = v.nodes[id].status; const changed = id === 'n7' || nt.t !== base || v.nodes[id].t;
      return `<td style="background:${id === 'n7' ? '#F1FAF5' : changed ? '#F5EEFA' : ''}">${changed ? esc(nt.t) : '<span class="muted">Same as base</span>'}<div style="margin-top:4px">${badge(st)}</div></td>`; }).join('')}</tr>`; }).join('')}</tbody></table>`;
}
ACT.filt = t => { F()[t.dataset.k] = t.dataset.v; save(); if (MODAL) rerenderModal(); else rerender(); };
ACT.cycleOq = t => { S.oq = S.oq || {}; const cur = S.oq[t.dataset.q] || OPEN_QUESTIONS.find(x => x[0] === t.dataset.q)[1]; const order = ['Not covered', 'Partly', 'Answered']; S.oq[t.dataset.q] = order[(order.indexOf(cur) + 1) % 3]; save(); rerender(); };
ACT.decDel = t => { S.dec = S.dec.filter(d => d.id !== t.dataset.id); save(); rerender(); rerenderModal(); };
const decText = () => S.dec.map(d => [d.at, d.aud, d.j, d.screen, d.what, d.choice].join(' | ')).join('\n');
ACT.decCopy = () => navigator.clipboard.writeText(decText()).then(() => toast('Copied ' + S.dec.length + ' decisions'), () => download('decisions.txt', decText()));
const csv = rows => rows.map(r => r.map(x => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(',')).join('\r\n');
ACT.decCsv = () => download('MAP decisions.csv', '﻿' + csv([['When', 'Audience', 'Journey', 'Screen', 'About', 'Decision', 'Type', 'Note'], ...S.dec.map(d => [d.at, d.aud, d.j, d.screen, d.what, d.choice, d.type, d.note])]), 'text/csv');
ACT.decClear = () => { if (!confirm('Clear the decisions log? RACI answers, briefs and overlaps stay.')) return; S.dec = []; save(); rerender(); rerenderModal(); toast('Log cleared'); };
ACT.resetBlank = () => { if (!confirm(SYNC.active() ? 'Clear every answer, brief and decision for EVERY table in shared session ' + SYNC.conf.room + '?' : 'Clear every answer, brief and decision saved in this browser?')) return; const a = S.aud; S = seedState(); S.aud = a; save(); rerender(); toast('All answers cleared'); };
ACT.expRaci = () => {
  const out = [['Table', 'Row', 'Activity', ...TEAMS, 'AI agents', 'Across tables', ...AUDS.map(a => AL(a) + ' table'), 'Forum']];
  ['r1', 'r2'].forEach(tk => RACI[tk].rows.forEach((r, i) => { const k = tk + '-' + (i + 1); const {L} = letters(k, null); const f = S.forum[k];
    out.push([RACI[tk].title, (tk === 'r1' ? '1.' : '2.') + (i + 1), r.t, ...L, rowStatus(k).t, ...AUDS.map(a => { const e = (S.raci[a] || {})[k]; return !e ? '' : e.state === 'agreed' ? 'Agree' : 'Challenge: ' + e.decides + (e.reason ? ' (' + e.reason + ')' : ''); }), f ? (f.mode === 'rule' ? 'Ruled' + (f.decides ? ': ' + f.decides : '') : f.mode === 'park' ? 'Parked' : f.mode === 'data' ? 'Needs data' : 'Sent') + (f.text ? ' · ' + f.text : '') : '']); }));
  download('MAP RACI with the room changes.csv', '﻿' + csv(out), 'text/csv');
};
function mdExport(){
  let m = `# MAP Journey Designer · what we decided\n\nExported ${now()}. Illustrative, proposed owners. Nothing here is CG-validated.\n\n`;
  allJourneys().forEach(j => { m += `## ${j.name}\n\n`; [audOfJ(j.id)].forEach(a => { const v = jv(j.id, a); m += `### ${teamName(a)}\n\n`; FLOW.order.forEach(id => { const nt = nodeText(j.id, id, a); m += `- **${nt.t}** (${STATUS_LABEL[v.nodes[id].status]}). Decides: ${who(NODE_META[id].raci, a).decides}. ${nt.d}\n`; }); m += `- Set-up: ${SETUP_STEPS.map(s => s.t + ' ' + STATUS_LABEL[v.steps[s.n].status].toLowerCase()).join('; ')}\n\n`; }); });
  m += `## RACI (room view)\n\n| Row | Activity | Decides | Does | Status |\n|---|---|---|---|---|\n`;
  allRows().forEach(k => { const w = who(k, null); m += `| ${rowShort(k)} | ${rowDef(k).t} | ${w.decides} | ${w.does.join(', ')} | ${rowStatus(k).t} |\n`; });
  m += `\n## Decisions log\n\n` + S.dec.map(d => `- ${d.at} · ${d.aud} · ${d.j} · ${d.what}: **${d.choice}**`).join('\n') + `\n\n## Parking lot and open questions\n\n` + S.parking.map(p => `- ${p.t} (${p.aud}, ${p.j}, raise at ${p.at})`).join('\n') + '\n';
  return m;
}
ACT.expMd = () => download('MAP decisions for agents.md', mdExport(), 'text/markdown');
function wordDoc(title, body){ return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Calibri,Arial;font-size:11pt;color:#1F2937}h1{color:#0B2E59;font-size:20pt}h2{color:#0B2E59;font-size:15pt;margin-top:18pt}h3{color:#0A63B0;font-size:12pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #C9D1DC;padding:4pt 6pt;font-size:9.5pt;vertical-align:top}th{background:#0B2E59;color:#fff;text-align:left}</style></head><body>${body}</body></html>`; }
ACT.expWord = () => {
  let b = `<h1>MAP Journey Designer · what we decided</h1><p>Exported ${esc(now())}. Illustrative content on a proposed operating model. Owners are proposed, not CG-approved.</p>`;
  allJourneys().forEach(j => { const TA = [audOfJ(j.id)]; b += `<h2>${esc(j.name)} · ${esc(teamName(TA[0]))}</h2><table><tr><th>Step</th>${TA.map(a => `<th>${esc(teamName(a))}</th>`).join('')}</tr>${FLOW.order.map(id => `<tr><td>${esc((j.nodes[id] || {}).t)}</td>${TA.map(a => { const nt = nodeText(j.id, id, a); return `<td>${esc(nt.t)}<br><i>${STATUS_LABEL[jv(j.id, a).nodes[id].status]} · decides: ${esc(who(NODE_META[id].raci, a).decides)}</i></td>`; }).join('')}</tr>`).join('')}</table>`;
    TA.forEach(a => { b += briefHtml(j, a); }); });
  b += `<h2>RACI as the room left it</h2>`;
  ['r1', 'r2'].forEach(tk => { b += `<h3>${RACI[tk].title}</h3><table><tr><th>Activity</th>${TEAMS.map(t => `<th>${esc(t)}</th>`).join('')}<th>AI</th><th>Status</th></tr>${RACI[tk].rows.map((r, i) => { const k = tk + '-' + (i + 1); const {L, was} = letters(k, null); return `<tr><td>${i + 1}. ${esc(r.t)}</td>${L.map((x, ci) => `<td>${x}${was[ci] ? ' (was ' + was[ci] + ')' : ''}</td>`).join('')}<td>${rowStatus(k).t}</td></tr>`; }).join('')}</table>`; });
  b += `<h2>Decisions</h2><table><tr><th>When</th><th>Audience</th><th>Journey</th><th>About</th><th>Decision</th></tr>${S.dec.map(d => `<tr><td>${esc(d.at)}</td><td>${esc(d.aud)}</td><td>${esc(d.j)}</td><td>${esc(d.what)}</td><td>${esc(d.choice)}</td></tr>`).join('')}</table>`;
  b += `<h2>Parking lot and open questions</h2><ul>${S.parking.map(p => `<li>${esc(p.t)} (${esc(p.aud)}, ${esc(p.j)}, raise at ${esc(p.at)})</li>`).join('')}</ul>`;
  download('MAP what we decided.doc', wordDoc('MAP what we decided', b), 'application/msword');
};

/* =================== READOUT =================== */
function fromTo(j){
  const a = audOfJ(j.id); const v = jv(j.id, a); const b = brief(j.id, a); const pr = briefProgress(b); const K = briefKind(b);
  const raci = Object.values(S.raci[a] || {}).filter(x => x && x.state === 'challenged').length;
  const ovs = Object.values(S.ov[a] || {}).filter(x => x && x.status && x.status !== 'open').length;
  const capsT = CAPS.filter(c => capOn(c, 'today')).length, capsG = CAPS.length;
  const teamsToday = new Set(FLOW.order.flatMap(n => HO_TODAY[n].h.flatMap(x => [x[0], x[1]]))).size;
  const rows = [['Handoffs between teams', hoCount('today'), hoCount('target')], ['Teams the work passes through', teamsToday, 'Mostly inside the audience team'], ['What the team does on its own', capsT + ' of ' + capsG, capsG + ' of ' + capsG]];
  return `<div class="card ft"><div class="lbl">${OUTCOME[j.id] ? 'Outcome ' + OUTCOME[j.id].n + ' · ' : ''}${esc(teamName(a))}</div>
    <div class="h3" style="font-size:16px;margin:4px 0 2px">${esc(j.name)}</div><div class="small muted">${esc(OUTCOME[j.id] ? OUTCOME[j.id].t : j.setup.goal || '')}</div>
    <table class="ft-t"><thead><tr><th></th><th>From (today)</th><th>To (target)</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td></tr>`).join('')}</tbody></table>
    <div class="ft-m">Brief: ${esc(K.name)}, ${esc(K.size.toLowerCase())} · ${pr.done} of ${pr.need} fields · ${esc(b.status)}<br>${v.saved ? 'Journey saved by the team' : 'Journey not saved yet'} · ${raci} role${raci === 1 ? '' : 's'} challenged · ${ovs} overlap${ovs === 1 ? '' : 's'} decided</div>
    <button class="btn sm ghost noprint" style="margin-top:10px" data-act="briefDoc" data-j="${j.id}">${ic('download')} Download the brief</button></div>`;
}
function briefHtml(j, a){ const br = brief(j.id, a); const K = briefKind(br);
  return `<h2>Joint brief · ${esc(j.name)}</h2><table><tr><td style="width:28%"><b>Journey</b></td><td>${esc(j.name)}</td></tr><tr><td><b>Type</b></td><td>${esc(K.name)} (${esc(K.sub)}) · ${esc(K.size)} brief</td></tr><tr><td><b>Audience</b></td><td>${esc(AL(a))}</td></tr><tr><td><b>Accountable team</b></td><td>${esc(teamName(a))}</td></tr><tr><td><b>Business goal</b></td><td>${esc(br.bgoal)}</td></tr><tr><td><b>Go-live date</b></td><td>${esc(br.launch || 'To confirm')}</td></tr><tr><td><b>Status</b></td><td>${esc(br.status)} · draft ${br.draft}</td></tr></table>${BRIEF_PARTS.map(pt => `<h3>${pt.n}. ${esc(pt.t)}</h3><table>${BRIEF_SECTIONS.filter(s => s.p === pt.n && briefNeed(br.kind, s) !== 'none').map(s => `<tr><td style="width:28%"><b>${s.t}</b><br><i>${esc(s.o)}</i></td><td>${esc(br.sec[s.k].text) || '<i>To fill</i>'}</td></tr>`).join('')}</table>`).join('')}`; }
ACT.briefDoc = t => { const j = J(t.dataset.j || S.cur); const a = audOfJ(j.id);
  download('Joint brief - ' + j.name + '.doc', wordDoc('Joint brief · ' + j.name, briefHtml(j, a) + '<p><i>Exported ' + esc(now()) + '. Fields, owners and brief sizes are Alpha proposals for discussion, not CG-approved.</i></p>'), 'application/msword'); toast('Brief downloaded'); };
function readoutData(){
  const lead = [];
  compareRows().forEach(r => { const f = S.forum[r.key]; if ((f && (f.mode === 'park' || f.mode === 'data' || f.mode === 'sent')) || (!f && r.st.split)) {
    const said = r.cells.map((c, i) => c.t === '—' ? null : AL(AUDS[i]) + ': ' + c.t).filter(Boolean).join('; ');
    lead.push({t: r.t, said, view: (f && f.text) || '', owner: r.kind === 'raci' && /Sales/.test(r.t) ? 'Marketing leadership with Sales' : 'Marketing leadership', when: f && f.mode === 'data' ? 'Before Sprint 5 · Jan 11' : 'SteerCo 3 · Dec 17', st: f ? (f.mode === 'data' ? 'Needs data' : f.mode === 'sent' ? 'Sent by a table' : 'Parked') : 'Split'}); } });
  OVERLAPS.forEach(o => AUDS.forEach(a => { const x = (S.ov[a] || {})[o.id]; if (x && x.status === 'forum' && !lead.some(l => l.t.startsWith('Overlap ' + o.id + ':'))) lead.push({t:'Overlap ' + o.id + ': ' + o.t, said: AL(a) + ' sent it to the forum', view: x.note || '', owner:'Marketing leadership', when:'SteerCo 3 · Dec 17', st:'Sent by a table'}); }));
  const agreed = allRows().filter(k => rowStatus(k).t === 'Agreed by all teams').map(k => rowDef(k).t);
  const ruled = allRows().filter(k => S.forum[k] && S.forum[k].mode === 'rule').map(k => (S.forum[k].text || rowDef(k).t + ': ' + (S.forum[k].decides || 'as proposed')));
  return {lead, agreed, ruled};
}
PAGES.readout = {
  w: 1440, title: 'Day 2 readout',
  render(){
    const d = readoutData(); const k = kpis();
    const versions = allJourneys().map(j => jv(j.id, audOfJ(j.id)).saved ? 1 : 0);
    return `<div class="hdr noprint"><span class="brand" data-go="home"><span class="logo"><img data-logo alt="Capital Group logo"></span><b>MAP Journey Designer</b></span><span style="font-size:15px;font-weight:600">Day 2 leadership readout</span><span style="color:#BFD3EA;font-size:13px">Generated from What we decided · ${esc(now())}</span>
      <div class="hright"><a class="hbtn" href="#/decided">${ic('back')} Back to What we decided</a></div></div>
      <div class="wrap" id="readout"><div class="eyebrow">For Tuesday's leadership session</div>
      <h1 class="title">Day 2 Readout</h1><div class="sub" style="margin-top:6px;font-size:16px">The working teams settled ${d.agreed.length + d.ruled.length ? 'most of the model' : 'what they could'}, and ${d.lead.length} decision${d.lead.length === 1 ? '' : 's'} need${d.lead.length === 1 ? 's' : ''} leadership.</div>
      <div class="sub">Every row links back to the step, overlap or RACI row it came from. Owners are proposed at team level.</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:18px">${[[k.agreedAll, 'RACI rows agreed by every audience team'], [d.lead.length, 'Decisions for leadership'], [versions.reduce((x, y) => x + y, 0), 'Journeys saved by their audience team'], [S.parking.length, 'Parking lot items']].map(([n, l]) => `<div class="card"><div style="font-size:32px;font-weight:700;color:#0B2E59">${n}</div><div class="small muted" style="font-size:13px">${l}</div></div>`).join('')}</div>
      <h2 class="h3" style="font-size:18px;margin:26px 0 10px">By Audience Team</h2>
      <div style="display:grid;grid-template-columns:repeat(${Math.min(allJourneys().length, 3)},1fr);gap:14px">${allJourneys().map(fromTo).join('')}</div>
      <h2 class="h3" style="font-size:18px;margin:26px 0 0">Decisions for Leadership</h2>
      <table class="tbl" style="margin-top:12px"><thead><tr><th>#</th><th>Decision needed</th><th>What the tables said</th><th>Alpha starting view, for discussion</th><th>Owner (proposed)</th><th>By when</th></tr></thead><tbody>
        ${d.lead.length ? d.lead.map((l, i) => `<tr><td>${i + 1}</td><td style="font-weight:600;color:#0B2E59">${esc(l.t)}<div class="small muted">${esc(l.st)}</div></td><td>${esc(l.said)}</td><td><div contenteditable="true" style="min-height:20px;outline:none;border-bottom:1px dashed #C9D1DC" data-rv="${i}" class="rv">${esc((S.rview || {})[l.t] || l.view || 'Add the starting view')}</div></td><td>${esc(l.owner)}</td><td>${esc(l.when)}</td></tr>`).join('') : '<tr><td colspan="6" class="muted">Nothing is split or parked. Every table agreed, or the forum ruled.</td></tr>'}</tbody></table>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-top:18px">
        <div class="card"><div class="h3" style="font-size:15px">Agreed by the Room</div><ul style="font-size:13px;line-height:20px;padding-left:18px">${d.agreed.map(x => `<li>${esc(x)}</li>`).join('') || '<li class="muted">Nothing agreed by all three audiences yet</li>'}</ul></div>
        <div class="card"><div class="h3" style="font-size:15px">Ruled by the Forum</div><ul style="font-size:13px;line-height:20px;padding-left:18px">${d.ruled.map(x => `<li>${esc(x)}</li>`).join('') || '<li class="muted">No rulings yet</li>'}</ul></div>
        <div class="card"><div class="h3" style="font-size:15px">From the Parking Lot</div><ul style="font-size:13px;line-height:20px;padding-left:18px">${S.parking.filter(p => p.at === 'Day 2').map(p => `<li>${esc(p.t)}</li>`).join('') || '<li class="muted">Nothing parked for Day 2</li>'}</ul></div></div>
      <div class="row between" style="margin-top:20px"><span class="small muted">Draft · For discussion. Owners are proposed at team level. Nothing here is CG-approved.</span>
        <span class="row noprint"><button class="btn ghost" data-act="roWord">${ic('download')} Download as Word</button><button class="btn" data-act="roPdf">${ic('download')} Download as PDF</button></span></div></div>`;
  },
  after(){ $$('.rv').forEach(el => el.addEventListener('blur', () => { const d = readoutData(); const l = d.lead[+el.dataset.rv]; S.rview = S.rview || {}; S.rview[l.t] = el.textContent.trim(); save(); })); }
};
ACT.roWord = () => { const el = $('#readout').cloneNode(true); $$('.noprint', el).forEach(x => x.remove()); download('MAP Day 2 leadership readout.doc', wordDoc('Day 2 leadership readout', el.innerHTML), 'application/msword'); };
ACT.roPdf = () => { toast('Choose "Save as PDF" in the print dialog'); setTimeout(() => window.print(), 300); };

/* =================== AI =================== */
PAGES.ai = {
  w: 1440, title: 'AI in the journeys',
  render(){
    return header('ai') + `<div class="wrap">
      <div style="background:linear-gradient(120deg,#0B2E59,#0F4A43);border-radius:18px;padding:34px 36px;color:#fff;display:flex;gap:30px;align-items:center">
        <div style="flex:1"><div style="font-size:13px;font-weight:700;letter-spacing:.08em;color:#7BD0E2">✦ AI IN THE JOURNEYS</div><div style="font-size:32px;line-height:40px;font-weight:700;margin:10px 0">AI Agents</div><div style="font-size:16px;color:#DCE6F2">Each agent is owned and governed. Agents draft, check and recommend. People decide, and a person approves before anything reaches a client.</div></div>
        <div style="text-align:right"><span style="border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600">Illustrative · none is built or approved yet</span></div></div>
      <div class="row between" style="margin-top:28px"><div class="row" style="gap:12px"><span style="font-size:22px;font-weight:700;color:#0B2E59">Use Cases by Stage</span><span class="muted">Click a level to raise or lower an agent. The change is saved as a decision for the ${esc(AL(S.aud))} table.</span></div>
        <span class="row">${LEVELS.map((l, i) => `<span class="agent l${i}" style="cursor:default">${l}</span>`).join('')}</span></div>
      <div class="card" style="margin-top:14px"><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px">${STAGES.map(s => `<div><div class="stagehd" style="background:${s.color};height:32px;font-size:13px">${s.n ? s.n + ' ' + s.name : 'Set it up'}</div>
          <div style="background:#E3F4EE;border-radius:8px;padding:8px;margin-top:8px;min-height:430px">${AGENTS.filter(g => g.stage === s.n).map(g => { const lv = agentLevel(g); return `<div style="background:#fff;border:1px solid #BDE5D6;border-radius:8px;padding:10px;margin-bottom:8px">
            <span class="agent l${lv}" style="cursor:default">${esc(g.name)}</span><div style="font-size:13px;line-height:17px;margin:8px 0 4px">${esc(g.does)}</div><div class="small muted">Answers: <b style="color:#0B2E59">${esc(g.owner)}</b></div>
            <div class="row" style="gap:3px;margin-top:8px">${LEVELS.map((l, i) => `<button data-act="agentLevel" data-id="${g.id}" data-l="${i}" title="${l}" style="flex:1;font-size:10px;font-weight:600;border:1px solid ${i === lv ? '#0F4A43' : '#C9D1DC'};background:${i === lv ? '#0F4A43' : '#fff'};color:${i === lv ? '#fff' : '#4B5563'};border-radius:5px;padding:3px 2px">${l === 'Acts with approval' ? 'Acts' : l}</button>`).join('')}</div>
            ${lv !== g.level ? `<div class="small" style="color:#7A4F00;margin-top:4px">Changed from ${LEVELS[g.level].toLowerCase()}</div>` : ''}</div>`; }).join('')}</div></div>`).join('')}</div>
        <div class="warn" style="margin-top:12px">${ic('users', 13)} A person approves at every client-facing step. Compliance approval is never removed.</div></div>
      <div style="display:grid;grid-template-columns:590px 1fr;gap:16px;margin-top:20px">
        <div style="background:#1A6B5C;border-radius:16px;padding:26px;color:#fff"><div style="font-size:20px;font-weight:700">${ic('shield', 18)} Every agent is governed the same way</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px">${[['Registered before use', 'RACI 1, row 17'], ['A named owner', 'answers for the output'], ['A set level', 'raised only by a decision'], ['A person approves', 'before anything reaches a client'], ['Every action logged', 'reviewed in RACI 2, row 11'], ['Compliance stays', 'approval is never removed']].map(([a, b]) => `<div class="row" style="align-items:flex-start;gap:10px"><span style="width:22px;height:22px;border-radius:50%;background:#8ED3BC;color:#0F4A43;display:flex;align-items:center;justify-content:center;flex:none">${ic('check', 13)}</span><div><b>${a}</b><div style="font-size:13px;color:#CFEDE3">${b}</div></div></div>`).join('')}</div>
          <div style="border-top:1px solid rgba(255,255,255,.2);margin-top:22px;padding-top:14px;font-size:14px;color:#DDF1EC">A fourth level, acting within limits with no person in the loop, is not switched on for any agent. Turning it on would be a leadership decision.</div></div>
        <div class="grid"><div class="ainote" style="padding:18px"><div class="h3" style="color:#0F4A43">✦ How AI Is Measured <span class="small muted" style="font-weight:400">Under every level, journey to CG-wide · illustrative trend</span></div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px">${[['Suggestions accepted', 'Share of agent outputs used without a major change', [3, 4, 5, 6, 7, 9]], ['Overrides', 'How often an owner stops or changes what an agent did', [8, 7, 6, 5, 4, 3]], ['Incidents', 'Agent errors or limits broken, by severity', [8, 6, 6, 4, 2, 2]]].map(([t, d, v]) => `<div class="card" style="padding:12px"><b style="color:#0B2E59;font-size:14px">${t}</b><div class="small muted" style="margin:4px 0 8px">${d}</div><div class="row" style="gap:4px;align-items:flex-end;height:40px">${v.map((x, i) => `<i style="width:12px;height:${x * 4}px;background:${i === v.length - 1 ? '#0F4A43' : '#A8DCCB'};border-radius:2px"></i>`).join('')}</div></div>`).join('')}</div>
          <div class="small" style="margin-top:10px">Owner: an AI and agent enablement lead.</div></div>
          <div style="background:#0B2E59;color:#fff;border-radius:16px;padding:20px 22px"><b style="font-size:16px">The AI question in every session</b><div style="font-size:14px;color:#DCE6F2;margin-top:6px">Where could an agent help at this step, and what must a person still decide? Tables can raise or lower an agent's level, and that is saved as a decision.</div></div></div></div></div>`;
  }
};
ACT.agentLevel = t => { const g = AGENTS.find(x => x.id === t.dataset.id); const l = +t.dataset.l; S.agents = S.agents || {}; if (agentLevel(g) === l) return; S.agents[g.id] = l;
  record({screen:'AI agents', j:'All journeys', what:g.name + ' agent (' + (g.stage ? 'stage ' + g.stage : 'set-up') + ')', choice:'Level set to ' + LEVELS[l].toLowerCase() + ' (proposed: ' + LEVELS[g.level].toLowerCase() + ')', type:'AI decision'}); toast('Agent level saved as a decision'); rerender(); };

/* =================== RUN AND TUNE =================== */
/* =================== RUN AND TUNE: the Marketing Hub, to explore =================== */
const HUB_FEATURES = [
  {id:'command', t:'Command view', d:'Four numbers to know and the decisions this quarter, on one screen.', go:'index.html', m:/^index/},
  {id:'ask', t:'Ask the hub', d:'Questions in plain language, answered from the same numbers as every screen.', go:'ask.html', m:/^ask/},
  {id:'signals', t:'Signals', d:'What needs a decision, ranked by what it puts at stake.', go:'signals.html', m:/^signals/},
  {id:'journeys', t:'Journey drill-down', d:'Where people sit in each journey, and where they get stuck.', go:'ria-growth.html', m:/^(ria-growth|journeys|micro-journeys|activation|active-etf|campaigns|sales-plays)/},
  {id:'overlap', t:'Overlap check', d:'Who is in more than one activation, and what that does to engagement.', go:'overlap.html', m:/^overlap/},
  {id:'calendar', t:'Calendar', d:'What goes out when, and what is not approved yet.', go:'calendar.html', m:/^calendar/},
  {id:'content', t:'Content and reuse', d:'Which content works, for whom, and what to follow.', go:'content.html', m:/^(content|deliverable|follow|item|approve|draft)/},
  {id:'people', t:'People ready for Sales', d:'Advisors ready for a conversation, sent to Sales once a person approves.', go:'people.html', m:/^(people|person|advisor-page|request-sales)/},
  {id:'requests', t:'Requests into the tools', d:'Holds, contact caps and priority rules raised from the hub, approved by a person.', go:'request-hold.html', m:/^request-(hold|cap|priority)/},
  {id:'activity', t:'Work against priorities', d:'Where effort goes, compared with the targets.', go:'activity.html', m:/^activity/},
  {id:'guided', t:'Guided path', d:'A short tour for anyone new to the hub.', go:'index.html?tour=1&step=0', m:null},
  {id:'settings', t:'Tools by role', d:'Each role picks the tools its numbers come from.', go:'settings.html', m:/^settings/}
];
const HUB_QS = [
  {q:'Why are people stuck at Activate?', re:/stuck|activate|move on|schedule/i, a:'410 people are at Activate in Schedule a Meeting, and 12% moved on in the last 90 days. Model-fit content engages 52% of them; performance content engages 11%.', go:'ria-growth.html', see:'See Schedule a Meeting'},
  {q:'Who should Sales call this week?', re:/sales|call|meeting|42/i, a:'42 RIAs read model-fit content twice this month and none has an open opportunity. 31 of them have been at Activate for more than 60 days. Sending them to Sales lands in Salesforce once a person approves.', go:'people.html', see:'See the 42'},
  {q:'What is going out next week that is not approved?', re:/approv|next week|going out|calendar|hold|compliance/i, a:'The SMA email is scheduled for November 23. Its content has been in compliance review for 6 days and is not approved yet.', go:'calendar.html', see:'See it on the calendar'},
  {q:'Are we contacting RIAs too often?', re:/often|overlap|cap|too many|contact|ria/i, a:'Activations aimed at RIAs went from 3 to 8 since January, and their engaged rate fell from 36% to 30%. 610 people sit in a journey and a campaign at once.', go:'overlap.html', see:'See who is in more than one'},
  {q:'Where is our effort going against priorities?', re:/effort|priorit|work|spend|target/i, a:'Model portfolios with RIAs is a top-three priority and gets 12% of open work, against a 25% target. Active ETFs take the largest share, at 34%.', go:'activity.html', see:'See the work'}
];
const HUB_DEFAULT = {a:'Across all marketing teams this quarter: 26 live activations, 6,480 people engaged this month, 126 meetings sourced, and 5 activations that need attention. Try a suggested question, or open Ask the hub for more.', go:'index.html', see:'Back to the command view'};
const HUBNAV = {path:'index.html', title:'Marketing Command View', seen:{}, ans:null};
function measuresCard(){
  const j = J(S.cur); const ph = MEASURE_PHASES[j.from || j.id] || [['Today', 'To agree'], ['At launch', (j.measures || []).join('; ') || 'To agree'], ['3 months', 'To agree'], ['6 months', 'To agree']];
  return `<div class="mcard"><div class="row between" style="align-items:baseline"><div><span class="lbl">Outcome measures · ${esc(j.name)} · ${esc(teamName(audOfJ(j.id)))}</span>
      <div class="small muted" style="margin-top:3px">Measure people and outcomes, not emails sent. Meet each phase before relying on the next.</div></div>
      <span class="row" style="gap:10px"><span class="mc-jan">Success measures: to agree in January</span><a class="lnk" data-act="openKpi">KPI tree</a></span></div>
    <div class="mc-row">${ph.map(([k, t], i) => `<div class="mc-c ${i === 0 ? 'old' : ''}"><span>${esc(k)}</span><p>${esc(t)}</p></div>`).join('<i class="mc-ar">→</i>')}</div></div>`;
}
MODALS.Kpi = {
  w: 1100,
  render(){
    return `<div class="cp"><div class="cp-hd"><div class="od-lbl">Measures</div><h2>Journey KPIs Roll Up to the Results Leadership Tracks</h2><p>Every team reads the same numbers, from journey KPIs up to the CG-wide results that set the targets.</p></div>
      <table class="tbl"><thead><tr><th>Level</th><th>KPIs</th><th>Accountable role</th><th>Review</th></tr></thead><tbody>${KPI_TREE.map(r => `<tr><td style="font-weight:700;color:#0B2E59;width:170px">${esc(r.l)}</td><td>${esc(r.k)}</td><td>${esc(r.o)}</td><td>${esc(r.c)}</td></tr>`).join('')}</tbody></table>
      <div class="small muted" style="margin-top:10px">Speed measures sit across every level: how fast we notice a signal, and how fast the next step reaches the person.</div>
      <div class="cp-ft"><span class="small muted">Illustrative, from the SteerCo 2 appendix. The final list is agreed with I&amp;A in January.</span><button class="btn" data-act="closeModal">Done</button></div></div>`;
  }
};
ACT.openKpi = () => openModal('Kpi', {});
const hubMine = () => { S.hub = S.hub || {}; return S.hub[S.aud] = S.hub[S.aud] || {picks:[], note:''}; };

PAGES.run = {
  w: 1440, title: 'Run and tune',
  render(){
    const mine = hubMine();
    return header('run') + `<div class="wrap" style="padding-top:24px">
      <div class="row between" style="align-items:flex-start;gap:24px">
        <div><div class="eyebrow">RUN AND TUNE · ILLUSTRATIVE EXAMPLE</div>
          <h1 class="title">Marketing Hub</h1>
          <div class="sub" style="margin-top:6px;font-size:16px;max-width:900px">Three months after go-live, this is where teams see what is working and what needs a decision. Click around freely: nothing here changes your journey. Then pick the features your table would use most.</div></div>
        <div class="row" style="gap:10px;flex:none;padding-top:18px"><button class="btn ghost lg" data-act="hubSave">${mine.savedAt ? '✓ Saved' : 'Save'}</button><button class="btn lg" data-act="hubNext">Next: What we decided →</button></div>
      </div>
      ${measuresCard()}
      <div style="display:grid;grid-template-columns:1fr 360px;gap:20px;margin-top:20px;align-items:start">
        <div class="hubbrowser">
          <div class="hb-bar"><span class="hb-dots"><i></i><i></i><i></i></span>
            <button class="hb-btn" data-act="hubNav" data-nav="back" aria-label="Back">←</button><button class="hb-btn" data-act="hubNav" data-nav="forward" aria-label="Forward">→</button><button class="hb-btn" data-act="hubGo" data-href="index.html" aria-label="Home">⌂</button>
            <div class="hb-addr"><span style="color:#1D6B4F">🔒</span><span>marketinghub.capitalgroup.com/<span id="hubAddr" style="color:#0B2E59">${esc(HUBNAV.path.replace(/\.html.*/, '').replace('index', ''))}</span></span><span class="hb-title" id="hubTitle">${esc(HUBNAV.title)}</span></div>
            <span class="hb-ill">Illustrative</span></div>
          <div class="hb-ask"><span class="hb-spark">✦</span><input class="in" id="hubAskIn" placeholder="Ask the hub a question, for example: who should Sales call this week?" style="flex:1"><button class="btn" data-act="hubAsk">Ask</button></div>
          <div class="hb-chips">${HUB_QS.map((x, i) => `<button class="hb-chip" data-act="hubAskQ" data-i="${i}">${esc(x.q)}</button>`).join('')}</div>
          ${region('hubans', hubAnswer)}
          <iframe id="hubFrame" title="Marketing Hub, illustrative" src="hub/${esc(HUBNAV.path)}"></iframe>
        </div>
        <div style="position:sticky;top:12px">
          <div class="card" style="padding:18px">
            <div class="eyebrow" style="font-size:11px">YOUR AUDIENCE TEAM · ${esc(AL(S.aud).toUpperCase())}</div>
            <div class="h3" style="font-size:18px;margin:4px 0 2px">Pick Your Top Features</div>
            <div class="small muted" style="font-size:13px">Pick up to three. "Show me" opens it in the hub.</div>
            ${region('hubpicks', hubPicks)}
            <div class="field" style="margin-top:12px"><label>Anything missing, or that you would change?</label><textarea class="ta" style="min-height:64px" data-bind="hub||note" placeholder="Optional">${esc(mine.note || '')}</textarea></div>
          </div>
        </div>
      </div></div>`;
  },
  after(){ const f = $('#hubFrame'); if (f) f.addEventListener('load', hubFrameLoaded); const i = $('#hubAskIn'); if (i) i.addEventListener('keydown', e => { if (e.key === 'Enter') hubAsk(i.value); }); },
  live(){ refresh('hubpicks'); }
};
function hubPicks(){
  const mine = hubMine(); const others = AUDS.filter(a => a !== S.aud);
  return `<div class="row between" style="margin:12px 0 6px"><span class="lbl">${mine.picks.length} of 3 picked</span>${mine.savedAt ? `<span class="small" style="color:#1D6B4F;font-weight:600">Saved ${esc(mine.savedAt)}</span>` : ''}</div>
    ${HUB_FEATURES.map(f => { const on = mine.picks.includes(f.id); const seen = HUBNAV.seen[f.id];
      const also = others.filter(a => ((S.hub || {})[a] || {}).picks && S.hub[a].picks.includes(f.id));
      return `<div class="hubfeat ${on ? 'on' : ''}" data-act="hubPick" data-id="${f.id}" role="checkbox" aria-checked="${on}" tabindex="0">
        <span class="hf-box">${on ? '✓' : ''}</span>
        <span style="flex:1;min-width:0"><span class="hf-t">${esc(f.t)}${seen ? ' <span class="hf-seen">Explored</span>' : ''}</span><span class="hf-d">${esc(f.d)}</span>
          ${also.length ? `<span class="hf-also">Also picked by ${also.join(', ')}</span>` : ''}</span>
        <button class="hf-show" data-act="hubGo" data-href="${esc(f.go)}">Show me</button></div>`; }).join('')}`;
}
function hubAnswer(){
  const x = HUBNAV.ans; if (!x) return '';
  return `<div class="hb-ans"><b>✦ ${esc(x.q)}</b><div style="margin-top:4px;color:#1F2937">${esc(x.a)}</div>
    <div class="row between" style="margin-top:8px"><span></span>
    <span class="row" style="gap:12px"><a class="lnk green" data-act="hubGo" data-href="${esc(x.go)}">${esc(x.see)} →</a><a class="lnk" style="color:#5B6472" data-act="hubAnsClose">Close</a></span></div></div>`;
}
function hubAsk(q){
  q = (q || '').trim(); if (!q) { toast('Type a question first'); return; }
  const m = HUB_QS.find(x => x.re.test(q)) || HUB_DEFAULT; HUBNAV.ans = Object.assign({}, m, {q});
  const i = $('#hubAskIn'); if (i) i.value = q; refresh('hubans');
}
function hubFrameLoaded(){ /* same-origin fallback when the hub page cannot message (it always can when served) */ }
window.addEventListener('message', e => {
  const d = e.data || {}; if (d.hub !== 'page') return;
  HUBNAV.path = d.path + (d.search || ''); HUBNAV.title = d.title || '';
  const f = HUB_FEATURES.find(x => x.m && x.m.test(d.path)); const was = f && HUBNAV.seen[f.id];
  if (f) HUBNAV.seen[f.id] = true; if (/tour=1/.test(d.search || '')) HUBNAV.seen.guided = true;
  const a = $('#hubAddr'), t = $('#hubTitle'); if (a) a.textContent = d.path.replace(/\.html$/, '').replace(/^index$/, '') + (d.search || ''); if (t) t.textContent = HUBNAV.title;
  if (R && R.name === 'run' && f && !was) refresh('hubpicks');
});
const hubFrame = () => $('#hubFrame');
ACT.hubNav = t => { const f = hubFrame(); if (f && f.contentWindow) f.contentWindow.postMessage({hubNav: t.dataset.nav}, '*'); };
ACT.hubGo = (t, e) => { if (e) e.stopPropagation(); const f = hubFrame(); if (!f) return; const href = t.dataset.href; f.src = 'hub/' + href; f.scrollIntoView({block:'nearest', behavior:'smooth'}); };
ACT.hubAsk = () => hubAsk(($('#hubAskIn') || {}).value);
ACT.hubAskQ = t => hubAsk(HUB_QS[+t.dataset.i].q);
ACT.hubAnsClose = () => { HUBNAV.ans = null; refresh('hubans'); };
ACT.hubPick = (t, e) => {
  if (e && e.target.closest('.hf-show')) return;
  const mine = hubMine(); const id = t.dataset.id; const i = mine.picks.indexOf(id);
  if (i >= 0) mine.picks.splice(i, 1); else { if (mine.picks.length >= 3) { toast('Pick up to three. Unpick one first.'); return; } mine.picks.push(id); }
  mine.savedAt = null; save(); refresh('hubpicks'); const b = $('[data-act="hubSave"]'); if (b) b.textContent = 'Save';
};
BIND.hub = () => hubMine();
BIND_HOOK.hub = () => { const b = $('[data-act="hubSave"]'); if (b) b.textContent = 'Save'; hubMine().savedAt = null; };
ACT.hubSave = () => {
  const mine = hubMine(); if (!mine.picks.length && !(mine.note || '').trim()) { toast('Pick at least one feature first'); return; }
  const names = mine.picks.map(id => HUB_FEATURES.find(f => f.id === id).t);
  S.dec = S.dec.filter(d => !(d.type === 'Hub features' && d.aud === S.aud));
  record({screen:'Run and tune', j:'Marketing Hub', what:'Marketing Hub features our team would use most', choice:(names.join(', ') || 'No features picked') + ((mine.note || '').trim() ? ' · ' + mine.note.trim() : ''), type:'Hub features'});
  mine.savedAt = now(); save(); refresh('hubpicks'); const b = $('[data-act="hubSave"]'); if (b) b.textContent = '✓ Saved'; toast('Saved');
};
ACT.hubNext = () => go('decided');

/* =================== CREATE YOUR OWN =================== */
const CREATE_STEPS = [
  {n:1, t:'The Brief', row:'r1-1', fields:[['bigIdea', 'Big idea', 'text', 'One line: what this journey is for']]},
  {n:2, t:'Who Is In and Who Is Out', row:'r1-2', fields:[['enters', 'Enters when', ['They read content', 'They register', 'They attend an event', 'They meet Sales', 'A model picks them']], ['leaves', 'Leaves when', ['They book a meeting', 'They opt out', 'A time limit passes', 'They enter another journey'], 'multi']]},
  {n:3, t:'The Rules', row:'r1-7', fields:[['priority', 'Priority', ['Below product launches', 'Above product launches', 'Same as other nurtures']], ['exclusions', 'Exclusions', 'text', 'For example: in Sales follow-up, opted out']]},
  {n:4, t:'Content and Approvals', row:'r1-9', fields:[['content', 'Content', 'text', 'For example: welcome email, two nurture emails'], ['approval', 'Approval path', ['Approved modules only', 'New content: full review']]]},
  {n:5, t:'Data, Build and Test', row:'r1-13', fields:[['data', 'Data and consent', ['Ready', 'Partly ready', 'New data needed']], ['channels', 'Channels', ['Email and web', 'Email, web and Sales connection', 'Add events, paid media and social']]]},
  {n:6, t:'Measures, Sales and Go-Live', row:'r1-16', fields:[['measures', 'Measures', ['Reach', 'Consistent engagement', 'Unknown to known', 'Meetings booked'], 'multi'], ['salesWhen', 'When Sales gets the lead', 'text', 'For example: after three engaged touches']]}
];
function draft(){ return S.draftCreate = S.draftCreate || {name:'', kind:'Pull', leaves:[], measures:[], dec:{}}; }
PAGES.create = {
  w: 1440, title: 'Create your own',
  render(){
    const d = draft();
    return header('setup') + `<div class="wrap" style="max-width:1100px;margin:0 auto">
      <div class="eyebrow">Set it up · your own journey</div><h1 class="title">New Journey</h1>
      <div class="card" style="margin-top:18px"><div class="h3">Does One of These Already Do It?</div><div class="small muted" style="margin-top:2px">Most new journeys are the same pattern for another audience. Start from one, then change what differs. Fewer one-off journeys are easier to run and measure.</div>
        <div class="pat-row">${Object.values(JOURNEYS).map(j => `<button class="pat ${d.from === j.id ? 'on' : ''}" data-act="cPattern" data-j="${j.id}"><span class="lbl">Outcome ${OUTCOME[j.id].n} pattern</span><b>${esc(j.name)}</b><span>${esc(OUTCOME[j.id].t)}</span></button>`).join('')}<button class="pat ${d.from ? '' : 'on'}" data-act="cPattern" data-j=""><span class="lbl">Something new</span><b>Start blank</b><span>Only if none of the three fits</span></button></div>
        <div class="field" style="margin-top:14px"><label>Which audience team owns it?</label><div class="chips">${AUDS.map(a => `<span class="chip ${(d.team || S.aud) === a ? 'on' : ''}" data-act="cPick" data-k="team" data-v="${a}">${esc(teamName(a))}</span>`).join('')}</div></div></div>
      <div class="card row" style="margin-top:14px;gap:16px;flex-wrap:wrap"><div class="field" style="flex:1;min-width:300px"><label>Journey name</label><input class="in" data-bind="create||name" data-live="cfoot" placeholder="For example: New plan sponsor onboarding" value="${esc(d.name)}"></div>
        <div class="field"><label>Kind of journey</label><div class="chips">${['Pull', 'Push', 'Individualized (later)'].map(k => `<span class="chip ${d.kind === k ? 'on' : ''}" data-act="cPick" data-k="kind" data-v="${k}">${k}</span>`).join('')}</div></div></div>
      ${CREATE_STEPS.map(s => { const dec = d.dec[s.n] || who(s.row, null).decides; return `<div class="card" style="margin-top:14px"><div class="row" style="gap:10px"><span class="num">${s.n}</span><span class="h3">${s.t}</span>${s.n === 1 ? '<span class="small muted" style="margin-left:auto">Write and save the full brief on CG\'s template after you create it</span>' : ''}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:14px">${s.fields.map(([k, l, type, ph]) => `<div class="field"><label>${l}${ph === 'multi' ? ' · pick any' : ''}</label>${type === 'text' ? `<input class="in" data-bind="create||${k}" placeholder="${esc(ph)}" value="${esc(d[k] || '')}">` : `<div class="chips">${type.map(o => `<span class="chip sm ${(ph === 'multi' ? (d[k] || []).includes(o) : d[k] === o) ? 'on' : ''}" data-act="cPick" data-k="${k}" data-v="${esc(o)}" data-multi="${ph === 'multi' ? 1 : ''}">${esc(o)}</span>`).join('')}</div>`}</div>`).join('')}</div>
        <div class="field" style="margin-top:14px"><label>Who decides (proposed: ${esc(who(s.row, null).decides)}, ${rowLabel(s.row)})</label><div class="chips">${TEAMS.map(t => `<span class="chip sm round ${dec === t ? 'on' : ''}" data-act="cDec" data-n="${s.n}" data-v="${esc(t)}">${esc(t)}</span>`).join('')}</div></div></div>`; }).join('')}
      ${region('cfoot', () => `<div class="row between" style="margin-top:20px"><span class="small muted">${d.name ? '' : 'Name the journey to create it.'}</span><div class="row"><button class="btn ghost lg" data-act="cReset">Clear the form</button><button class="btn lg" data-act="cCreate" ${d.name.trim() ? '' : 'disabled'}>Save and build the flow</button></div></div>`)}</div>`;
  }
};
ACT.cPick = t => { const d = draft(); const k = t.dataset.k, v = t.dataset.v; if (t.dataset.multi) { d[k] = d[k] || []; d[k] = d[k].includes(v) ? d[k].filter(x => x !== v) : [...d[k], v]; } else d[k] = d[k] === v ? '' : v; save(); rerender(); };
ACT.cDec = t => { const d = draft(); d.dec[t.dataset.n] = t.dataset.v; save(); rerender(); };
ACT.cReset = () => { S.draftCreate = null; save(); rerender(); };
ACT.cFrom = t => { const j = JOURNEYS[t.value]; if (!j) return; const d = draft();
  Object.assign(d, {name: d.name || 'Copy of ' + j.name, kind: j.kind, bigIdea: j.brief.objective, enters: {u2k:'They read content', event:'They attend an event', sales:'They meet Sales'}[j.id], leaves:['They book a meeting', 'They opt out'], priority:'Below product launches', exclusions: j.setup.out, content: j.setup.content, approval:'Approved modules only', data:'Partly ready', channels:'Email and web', measures:['Reach', 'Meetings booked'], salesWhen: j.setup.sales, from: j.id});
  save(); rerender(); toast('Answers copied from ' + j.name); };
ACT.cCreate = () => {
  const d = draft(); const id = 'c' + uid(); const base = JOURNEYS[d.from] || JOURNEYS.u2k; const nm = d.name.trim();
  const kind = d.kind === 'Push' ? 'Push' : 'Pull';
  const def = {id, custom:true, num:0, name:nm, badge:'Your own', kind, blurb: d.bigIdea || 'A journey your team set up.', tests:[], example:'', briefTitle: nm, tier: kind === 'Push' ? 1 : 2,
    kpis:['Time from brief to live', 'Reach', 'Entries', 'Time to first touch', (d.measures || []).join(', ') || 'Engagement', 'Lift against a holdout'],
    diamonds:[d.enters ? d.enters.replace(/^They /, '').replace(/^./, c => c.toUpperCase()) + '?' : 'Qualifies?', 'Ready for Sales?'], reached:'Ready', tacticIf:'if in two',
    tactic:{t:'Already in another journey?', s:'Pops up as overlap 7'}, overlap:7,
    nodes:{ n1:{t: ({'They read content':'Reads content', 'They register':'Registers', 'They attend an event':'Attends an event', 'They meet Sales':'Meets Sales', 'A model picks them':'A model picks them'})[d.enters] || 'Enters the journey', d:'How people come in.', kind, status:'notyet'}, n2:{t:'Joins ' + nm, d:'The profile is matched and the journey starts.', kind, status:'notyet'},
      n3:{t:'First touch', d: (d.content || 'Welcome content') + '.', kind:'Push', status:'notyet'}, n4:{t:'Nurture', d:'Follow-up content until the person is ready.', kind:'Push', status:'notyet'},
      n5:{t:'Sales gets the lead', d: d.salesWhen ? 'Sales gets the lead ' + d.salesWhen.toLowerCase() + '.' : 'Sales gets the lead at an agreed level.', kind:'Push', status:'notyet'}, n6:{t:'Measure and learn', d:'Results against a holdout feed the next brief.', kind:'Push', status:'notyet'},
      n7:{t:'Audience step', d:'Add a step only this audience needs.', kind:'Push', status:'notyet'} },
    aud:{}, team: d.team || S.aud, setup:{goal: d.bigIdea || '', out: d.exclusions || '', rules: d.priority || '', content: d.content || '', channels: d.channels || '', measures:(d.measures || []).join(', '), sales: d.salesWhen || '', approves:'Audience team'},
    enters: d.enters || '', leaves: (d.leaves || []).join(', '), keptOut: d.exclusions || '', clash: d.priority === 'Above product launches' ? ['This journey', 'Live product launch', 'Sales follow-up'] : ['Live product launch', 'Sales follow-up', 'This journey'], cap:1,
    assets: (d.content || 'Welcome email, Nurture email').split(/,|·/).map(x => [x.trim(), 0]).filter(x => x[0]), buildNote: (d.channels || 'Email and web') + '. Data and consent: ' + (d.data || 'to confirm').toLowerCase() + '.',
    measures: (d.measures && d.measures.length ? d.measures : ['Reach', 'Meetings booked']),
    briefKind: d.from && BRIEF_START[d.from] ? BRIEF_START[d.from].kind : kind === 'Push' ? 'push' : 'pull'};
  S.custom = S.custom || {}; S.custom[id] = def; S.cur = id;
  record({screen:'Create your own', j:nm, what:'New journey: ' + nm, choice:'Created · ' + kind + (d.from ? ' · from ' + JOURNEYS[d.from].name : ''), type:'Journey created'});
  CREATE_STEPS.forEach(s => { const dec = d.dec[s.n]; const orig = who(s.row, null).decides; if (dec && dec !== orig) { S.raci[S.aud][s.row] = {state:'challenged', decides:dec, reason:'', note:'Set when creating ' + nm}; record({screen:'Create your own', j:nm, what:rowLabel(s.row) + ' · ' + rowDef(s.row).t, choice:'Challenge: ' + dec + ' decides (was ' + orig + ')', type:'RACI challenge', row:s.row}); } });
  S.draftCreate = null; save(); toast(nm + ' created. Here is its flow.'); go('journey/' + id);
};

/* =================== MODALS =================== */
MODALS.Terms = { w:1200, noX:true, render(){ return bare(FRAG.Terms); } };
MODALS.See = { w:1200, noX:true, render(o){ return bare(FRAG[o.id] || FRAG.SeeBrief); }, after(o){ if (o.id === 'SeeScorecard') scorecard(); } };
function bare(html){ return `<div class="bare">${html.replace(/min-height: \d+px;/, '').replace(/background: rgba\(6, 25, 55, 0\.72\);/, 'background: transparent;')}</div>`; }
const SC = {Reached:[[1180, 1900, 2640, 3120], '3,120 people reached since launch in September, up from 1,180 in the first two weeks. Registration drove most of the growth.', 4000],
  Known:[[380, 720, 1050, 1320], '1,320 became known, 42% of readers. Most registered for CI Pro after the second outlook article.', 2000],
  Engaged:[[120, 290, 470, 610], '610 people engaged three months in a row. Growth slowed in November when the nurture paused for the launch.', 1000],
  Meetings:[[4, 15, 29, 42], '42 meetings booked, 18% more than the holdout. Most came within 30 days of the Sales alert.', 60]};
function scorecard(){
  const box = $('#modal'); const spans = $$('span', box).filter(s => Object.keys(SC).includes(s.textContent.trim()) && /padding: 3px 8px/.test(s.getAttribute('style') || ''));
  const set = k => { spans.forEach(s => { const on = s.textContent.trim() === k; s.style.background = on ? '#00294B' : ''; s.style.color = on ? '#fff' : '#1F2937'; s.style.cursor = 'pointer'; });
    const row = spans[0].parentElement; const head = row.nextElementSibling; if (head) head.textContent = SC[k][1];
    const svg = row.parentElement.querySelector('svg'); if (!svg) return; const W = +svg.getAttribute('width') || svg.viewBox.baseVal.width || 640; const H = +svg.getAttribute('height') || svg.viewBox.baseVal.height || 130;
    const [vals, , max] = SC[k]; const x0 = W * .06, x1 = W * .82, y0 = H * .88, y1 = H * .06; const pts = vals.map((v, i) => [x0 + (x1 - x0) * i / (vals.length - 1), y0 - (y0 - y1) * v / max]);
    svg.innerHTML = `<rect x="${x1}" y="${y1}" width="${W - x1 - 4}" height="${y0 - y1}" fill="#F1F1F1"/><text x="${x1 + 8}" y="${y0 - 8}" font-size="10" fill="#6B7280" font-weight="600">No results yet</text>
      <path d="M${pts.map(p => p.join(' ')).join(' L')} L${pts[3][0]} ${y0} L${x0} ${y0} Z" fill="#EEF1F6"/><path d="M${pts.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#00294B" stroke-width="2"/>
      <line x1="${pts[3][0]}" y1="${y1}" x2="${pts[3][0]}" y2="${y0}" stroke="#6B7280" stroke-dasharray="2 2"/><circle cx="${pts[3][0]}" cy="${pts[3][1]}" r="4" fill="#00294B"/>
      <text x="${pts[3][0] - 6}" y="${pts[3][1] - 8}" text-anchor="end" font-size="11" font-weight="700" fill="#00294B">${vals[3].toLocaleString()} now</text>
      ${['Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => `<text x="${pts[i][0]}" y="${H - 1}" font-size="9" fill="#6B7280" text-anchor="middle">${m}</text>`).join('')}
      <text x="2" y="${y1 + 4}" font-size="9" fill="#6B7280">${max.toLocaleString()}</text><text x="2" y="${y0}" font-size="9" fill="#6B7280">0</text>`; };
  spans.forEach(s => s.onclick = () => set(s.textContent.trim()));
}
MODALS.Parking = {
  w: 760,
  render(){
    const d = S.parkDraft = S.parkDraft || {t:'', at:'Day 2'}; const fj = S.parkFilter || 'All';
    const list = S.parking.filter(p => fj === 'All' || p.at === fj);
    return `<div style="padding:28px 30px"><div class="eyebrow">${ic('pin', 13)} Parking lot / open questions</div><div style="font-size:26px;font-weight:700;color:#0B2E59;margin:6px 0 4px">Parking Lot / Open Questions</div><div class="small muted" style="font-size:14px;margin-bottom:6px">Park a point or log a question so the table can keep moving.</div>
      <div class="small muted" style="font-size:13px">Each item is tagged with your audience team (${esc(AL(S.aud))}) and journey (${esc(J(S.cur).name)}), and lands in What We Decided.</div>
      <div class="card" style="margin-top:16px;padding:14px;background:#F4F6F9"><div class="row" style="gap:6px;margin-bottom:10px">${['Question', 'Point to park'].map(x => `<span class="chip sm ${(d.kind || 'Question') === x ? 'on' : ''}" data-act="parkKind" data-v="${x}">${x === 'Question' ? 'An open question' : 'A point to park'}</span>`).join('')}</div>
        <div class="field"><label>${(d.kind || 'Question') === 'Question' ? 'The question' : 'The point'}</label><input class="in" id="parkIn" placeholder="For example: who owns quiet hours for institutional contacts?" value="${esc(d.t)}"></div>
        <div class="row between" style="margin-top:10px"><div class="row" style="gap:8px"><span class="small muted">Raise it at</span>${['Day 2', 'Sprint 5', 'Follow-up'].map(x => `<span class="chip sm ${d.at === x ? 'on' : ''}" data-act="parkAt" data-v="${x}">${x === 'Day 2' ? 'Day 2 leadership' : x}</span>`).join('')}</div><button class="btn" data-act="parkAdd">Add it</button></div></div>
      <div class="row" style="gap:6px;margin:16px 0 8px"><span class="small muted">Show</span>${['All', 'Day 2', 'Sprint 5', 'Follow-up'].map(x => `<span class="chip sm round ${fj === x ? 'on' : ''}" data-act="parkFilt" data-v="${x}">${x}</span>`).join('')}<span class="small muted" style="margin-left:auto">${S.parking.length} item${S.parking.length === 1 ? '' : 's'}</span></div>
      ${list.length ? list.map(p => `<div class="row" style="border-bottom:1px solid #E5E9EF;padding:10px 0;gap:10px"><div style="flex:1"><div style="font-size:14px;font-weight:600;color:#0B2E59">${esc(p.t)}</div><div class="small muted">${p.kind === 'Question' ? 'Question' : 'Parked point'} · ${esc(AL(p.aud) || p.aud)} · ${esc(p.j)}</div></div>
        <select class="sel" style="width:auto;padding:4px 8px;font-size:12px" data-act-change="parkMove" data-id="${p.id}">${['Day 2', 'Sprint 5', 'Follow-up', 'Confirm with Legal and Compliance'].map(x => `<option ${p.at === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
        <button class="lnk" style="color:#1D6B4F" data-act="parkDone" data-id="${p.id}">Resolved</button></div>`).join('') : '<div class="empty">Nothing here yet.</div>'}</div>`;
  },
  after(){ const i = $('#parkIn'); if (i) { i.addEventListener('input', () => S.parkDraft.t = i.value); i.addEventListener('keydown', e => { if (e.key === 'Enter') ACT.parkAdd(); }); } }
};
ACT.parkAt = t => { S.parkDraft.at = t.dataset.v; rerenderModal(); };
ACT.parkKind = t => { S.parkDraft.kind = t.dataset.v; rerenderModal(); };
ACT.parkFilt = t => { S.parkFilter = t.dataset.v; rerenderModal(); };
ACT.parkAdd = () => { const d = S.parkDraft; if (!d.t.trim()) { toast('Write the point first'); return; } const kind = d.kind || 'Question'; S.parking.unshift({id:uid(), ms:Date.now(), t:d.t.trim(), aud:S.aud, j:J(S.cur).name, at:d.at, kind});
  record({screen:'Parking lot', what:d.t.trim(), choice:(kind === 'Question' ? 'Open question' : 'Parked') + ' · raise at ' + d.at, type:'Parking lot'}); S.parkDraft = {t:'', at:d.at, kind}; save(); rerender(); rerenderModal(); toast(kind === 'Question' ? 'Question logged' : 'Parked'); };
ACT.parkMove = t => { const p = S.parking.find(x => x.id === t.dataset.id); p.at = t.value; save(); rerenderModal(); };
ACT.parkDone = t => { const p = S.parking.find(x => x.id === t.dataset.id); S.parking = S.parking.filter(x => x.id !== t.dataset.id); record({screen:'Parking lot', what:p.t, choice:'Resolved and taken off the parking lot', type:'Parking lot'}); save(); rerenderModal(); toast('Taken off the parking lot'); };

/* boot */
document.addEventListener('DOMContentLoaded', () => { render(); SYNC.start(); });
ACT.cPattern = t => { const d = draft(); const id = t.dataset.j;
  if (!id) { d.from = ''; save(); rerender(); return; }
  ACT.cFrom({value: id}); const dd = draft(); dd.from = id; save(); rerender(); };
