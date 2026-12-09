/* MAP Journey Designer · Home, Set it up, Brief */
'use strict';

/* =================== HOME =================== */
PAGES.home = {
  w: 1440, title: 'Home',
  render(){
    let h = FRAG.CheckIn;
    const custom = Object.values(S.custom || {});
    return `<div id="home">${h}</div>${custom.length ? '' : ''}`;
  },
  after(){
    const root = $('#home'); hydrateImgs(root);
    const rt = $$('a', root).find(a => a.getAttribute('href') === '#RunTune');
    if (rt) { rt.insertAdjacentHTML('beforebegin', `<span style="margin-left:auto;margin-right:4px">${SYNC.pill()}</span>`); rt.style.marginLeft = '0'; }
    const audMap = {Advisor:'Advisor', Institutional:'Institutional', 'Strategic Relationship Group':'SRG', SRG:'SRG'};
    const jMap = {Journey:'u2k', JourneyEvent:'event', JourneySales:'sales'};
    $$('a[href]', root).forEach(a => {
      const id = a.getAttribute('href').slice(1);
      const m = id.match(/^(Journey(?:Event|Sales)?)(Advisor|SRG)?$/);
      if (m) { a.setAttribute('href', '#'); a.dataset.act = 'setAud'; a.dataset.aud = m[2] || 'Institutional'; a.dataset.to = 'journey/' + jMap[m[1]]; }
      if (id === 'SetUp' && a.textContent.includes('Journey 1')) a.setAttribute('href', '#/setup/u2k');
      if (id === 'SetUp' && a.textContent.trim() === 'Design a journey') a.setAttribute('href', '#/setup/' + S.cur);
      if (id === 'SetUpEvent') a.setAttribute('href', '#/setup/event');
      if (id === 'SetUpSales') a.setAttribute('href', '#/setup/sales');
      if (id === 'SetUpCreate') a.setAttribute('href', '#/create');
    });
    // audience chips in the hero bar
    $$('span', root).forEach(s => {
      const t = s.textContent.trim();
      if (audMap[t] && !s.children.length && /padding: 7px 12px/.test(s.getAttribute('style') || '')) {
        const on = audMap[t] === S.aud; s.dataset.act = 'setAud'; s.dataset.aud = audMap[t]; s.style.cursor = 'pointer';
        if (on) { s.style.background = '#7BD0E2'; s.style.color = '#061937'; s.style.borderColor = '#7BD0E2'; }
      }
    });
    // highlight the "Open as" link for the current audience
    $$('a[data-to]', root).forEach(a => { if (a.dataset.aud === S.aud) { a.style.background = '#7BD0E2'; a.style.color = '#061937'; a.style.borderColor = '#7BD0E2'; } });
    // "Why the stages matter" toggles its panel
    const why = $$('a,span,div', root).find(e => e.textContent.trim().startsWith('Why the stages matter') && !e.children.length);
    if (why) { const panel = why.nextElementSibling || why.parentElement.nextElementSibling; why.style.cursor = 'pointer'; why.style.color = '#0A63B0'; why.style.fontWeight = '600';
      why.dataset.act = 'toggleWhy'; if (panel) { panel.id = 'whyPanel'; if (S.hideWhy) panel.style.display = 'none'; } }
    // your own journeys
    const custom = Object.values(S.custom || {});
    if (custom.length) {
      const grid = $$('div', root).find(d => /grid-template-columns: repeat\(4/.test(d.getAttribute('style') || ''));
      if (grid) {
        const box = document.createElement('div');
        box.style.cssText = 'position:relative;margin:28px auto 0;width:1240px';
        box.innerHTML = `<div style="font-size:13px;font-weight:700;letter-spacing:.08em;color:#7BD0E2;margin-bottom:10px">YOUR OWN JOURNEYS</div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px">${custom.map(c => `
          <div style="background:#fff;border-radius:12px;padding:16px 18px;color:#00294B">
            <div class="row between"><span class="badge st-forum">${esc(c.kind)}</span><button class="lnk" style="color:#A3195B;font-size:12px" data-act="delCustom" data-id="${c.id}">Delete</button></div>
            <div style="font-size:18px;font-weight:600;margin:8px 0 4px">${esc(c.name)}</div>
            <div class="small muted">${esc(c.blurb)}</div>
            <div class="row" style="margin-top:12px;gap:14px"><a href="#/setup/${c.id}" style="font-weight:600">Set it up ${ic('arrow', 13)}</a><a href="#/journey/${c.id}" style="font-weight:600">Journey ${ic('arrow', 13)}</a></div>
          </div>`).join('')}</div>`;
        grid.after(box);
      }
    }
  }
};
ACT.toggleWhy = () => { S.hideWhy = !S.hideWhy; save(); const p = $('#whyPanel'); if (p) p.style.display = S.hideWhy ? 'none' : ''; fit(); };
ACT.delCustom = t => { if (!confirm('Delete this journey and everything saved for it?')) return; delete S.custom[t.dataset.id]; if (S.cur === t.dataset.id) S.cur = 'u2k'; save(); rerender(); toast('Journey deleted'); };

/* =================== SET IT UP =================== */
const STEP_COLORS = {agreed:'#1D6B4F', changed:'#7A3FA0', challenged:'#C77B00', notyet:'#8A94A6'};
const STEP_LABEL = {agreed:'Agreed', changed:'Changed for us', challenged:'Challenged', notyet:'Not yet'};
function stepBadge(st){ if (!st || st === 'notyet') return ''; const c = {agreed:'st-agreed', changed:'st-changed', challenged:'st-challenged', notyet:'st-notyet'}[st]; return `<span class="badge ${c}">${STEP_LABEL[st]}</span>`; }

PAGES.setup = {
  w: 1440, journey: true, title: p => 'Set it up · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const v = jv(j.id);
    return header('setup') + `<div class="wrap" style="padding-top:26px">
      <div class="eyebrow">SET IT UP · ${esc(j.name)}</div>
      <h1 class="title">Set Up</h1>
      <div class="sub" style="margin:6px 0 20px;font-size:16px">Six steps, four questions each. Agree our proposed answers, or edit them for your table.</div>
      ${region('stepper', () => stepper(j, v))}
      ${region('stepbody', () => stepBody(j, v))}
      <div class="row between" style="margin-top:26px;border-top:1px solid #D9DEE5;padding-top:18px">
        <div class="small muted" style="font-size:13px;max-width:900px">Worked example with illustrative content. Proposed owners are a starting point for your table to agree or challenge.</div>
        <button class="btn lg" data-act="saveSetup">Save and go to the journey</button>
      </div></div>`;
  }
};
function stepper(j, v){
  const ag = SETUP_STEPS.filter(s => v.steps[s.n].status === 'agreed').length;
  const ch = SETUP_STEPS.filter(s => v.steps[s.n].status === 'challenged').length;
  const cg = SETUP_STEPS.filter(s => v.steps[s.n].status === 'changed').length;
  return `<div class="row between" style="margin-bottom:10px"><span></span>
    <div class="row" style="gap:12px;align-items:center"><span class="lbl">Ready to go live</span><b style="font-size:18px;color:#0B2E59">${ag} of 6</b>
      <div class="progress" style="width:140px"><i style="width:${ag / 6 * 100}%"></i></div><span class="small muted">${ch} challenged · ${cg} changed for us</span></div></div>
    <div class="steptabs" role="tablist">${SETUP_STEPS.map(s => { const st = v.steps[s.n].status; const on = v.selStep === s.n;
      return `<button class="steptab ${on ? 'on' : ''}" role="tab" aria-selected="${on}" data-act="selStep" data-n="${s.n}">
        <span class="stepdot" style="background:${on ? '#fff' : STEP_COLORS[st]};color:${on ? '#0B2E59' : '#fff'}">${st === 'agreed' ? '✓' : s.n}</span>
        <span class="st-txt"><span class="st-k">STEP ${s.n}</span><span class="st-t">${s.t}</span><span class="st-s">${st === 'notyet' ? '&nbsp;' : STEP_LABEL[st]}</span></span></button>`; }).join('')}</div>`;
}
function stepBody(j, v){
  const s = SETUP_STEPS.find(x => x.n === v.selStep);
  if (!s) return `<div class="card" style="margin-top:16px;padding:48px;text-align:center"><div class="h3" style="font-size:18px">Pick a step above to open it</div><div class="small muted" style="margin-top:6px;font-size:14px">Each step shows what you complete, who does it, and lets your table agree or challenge.</div><button class="btn" style="margin-top:16px" data-act="selStep" data-n="1">Start with step 1</button></div>`;
  return `<div class="stepopen" style="margin-top:16px">${region('panel', () => stepPanel(j, curV()))}${region('cards', () => stepNav(curV()))}</div>`;
}
function stepNav(v){
  const s = SETUP_STEPS.find(x => x.n === v.selStep); if (!s) return '';
  const prev = SETUP_STEPS.find(x => x.n === s.n - 1), next = SETUP_STEPS.find(x => x.n === s.n + 1);
  return `<div class="row between" style="margin-top:14px">
      ${prev ? `<button class="btn ghost" data-act="selStep" data-n="${prev.n}">← Step ${prev.n}: ${prev.t}</button>` : '<span></span>'}
      ${next ? `<button class="btn" data-act="selStep" data-n="${next.n}">Next: ${next.t} →</button>` : `<button class="btn" data-act="saveSetup">Save and go to the journey →</button>`}</div>`;
}
function gauge(n){ const p = Math.min(n, 3) / 3; const a = Math.PI * (1 - p); const x = 40 + 30 * Math.cos(a), y = 40 - 30 * Math.sin(a);
  return `<svg width="80" height="46" viewBox="0 0 80 46"><path d="M10 40 A30 30 0 0 1 70 40" fill="none" stroke="#E5E9EF" stroke-width="8"/><path d="M10 40 A30 30 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#0A63B0" stroke-width="8"/></svg>`; }
const agentLevel = a => (S.agents && S.agents[a.id] != null) ? S.agents[a.id] : a.level;

function stepPanel(j, v){
  const s = SETUP_STEPS.find(x => x.n === v.selStep);
  if (!s) return `<div class="card empty" style="padding:40px">Pick a step to see what you complete, who decides, and to agree or challenge it.</div>`;
  if (s.n > 1) return qPanel(j, v, s);
  const st = v.steps[s.n]; const b = brief(j.id); const tier = TIERS.find(t => t.id === b.tier);
  const head = `<div style="background:#0B2E59;color:#fff;padding:16px 18px;border-radius:14px 14px 0 0;display:flex;align-items:flex-start;gap:12px">
    <div style="flex:1"><div style="font-size:11px;font-weight:700;letter-spacing:.08em;color:#7BD0E2">STEP ${s.n} · ${s.n === 1 ? `JOINT BRIEF · TIER ${tier.id} ${tier.name.toUpperCase()}` : s.t.toUpperCase()} · ${esc(AL(S.aud).toUpperCase())}</div>
    <div style="font-size:18px;font-weight:700;margin-top:4px">${s.n === 1 ? esc(j.briefTitle || j.name) : esc(s.t)}</div></div>
    ${s.n === 1 ? `<span style="font-size:12px;border:1px solid rgba(255,255,255,.35);border-radius:6px;padding:3px 8px;white-space:nowrap">Workfront · draft v${b.draft}</span>` : stepBadge(st.status)}
    <button class="lnk" style="color:#fff;font-size:18px" data-act="selStep" data-n="0" aria-label="Close">×</button></div>`;
  let body = '';
  if (s.n === 1) {
    body = `<div style="background:#E3F4EE;color:#0F4A43;padding:10px 18px;font-size:13px;line-height:19px">✦ <b>Briefing agent</b> drafted the sections marked AI draft from the kickoff notes the meeting assistant passed on. A person edits and the audience team approves.</div>
    <div style="padding:4px 18px">${BRIEF_SECTIONS.map(sec => { const n = tier.need[sec.k]; const ss = b.sec[sec.k]; let txt = sec.k === 'creative' ? b.creative.map(c => c[0]).join(' · ') : sec.k === 'milestones' ? (b.launch ? 'Launch ' + b.launch + '. ' : 'DL sets milestones for each deliverable. ') + 'Reviewers: ' + b.reviewers + '.' : ss.text;
      const stl = n[0] === 'none' ? '<span class="small muted">Not required</span>' : n[0] === 'inherit' ? '<span class="small muted">From the parent</span>' : ss.status === 'ai' ? '<span class="small" style="color:#1D6B4F;font-weight:600">✦ AI draft</span>' : ss.status === 'done' ? '<span class="small" style="color:#1D6B4F;font-weight:600">Filled</span>' : '<span class="small" style="color:#C77B00;font-weight:600">Open</span>';
      return `<div style="display:grid;grid-template-columns:150px 1fr;gap:12px;padding:11px 0;border-bottom:1px solid #EEF1F5"><div><div style="font-size:13px;font-weight:600;color:#0B2E59">${sec.t}</div><div class="row" style="gap:6px;margin-top:2px">${sec.o ? `<span class="owner" style="font-size:9px">${sec.o}</span>` : ''}${stl}</div></div>
        <div style="font-size:13px;line-height:19px;color:#1F2937;${n[0] === 'none' ? 'opacity:.5' : ''}">${esc(txt) || '<span class="muted">Not written yet</span>'}</div></div>`; }).join('')}</div>`;
  } else body = `<div style="padding:16px 18px">${stepEditor(j, v, s)}</div>`;
  const todo = `<div style="padding:12px 18px;background:#F4F6F9;border-bottom:1px solid #E5E9EF;display:flex;align-items:center;gap:18px;flex-wrap:wrap"><span class="lbl">You complete</span>${s.complete.map((c, i) => `<label class="check ${st.checks[i] ? 'done' : ''}" style="margin:0"><input type="checkbox" ${st.checks[i] ? 'checked' : ''} data-act-change="stepCheck" data-n="${s.n}" data-i="${i}"><span>${esc(c)}</span></label>`).join('')}</div>`;
  const rows = `<div style="padding:4px 18px 8px"><div class="lbl" style="margin:10px 0 8px">Who decides each part · ${esc(AL(S.aud))}</div>
    ${s.rows.map(r => { const e = (S.raci[S.aud] || {})[r]; const w = who(r); const rs = rowStatus(r);
      return `<div style="border:1px solid #E5E9EF;border-radius:10px;padding:10px 12px;margin-bottom:8px"><div class="row between" style="align-items:flex-start"><div style="font-size:13px;font-weight:600;color:#0B2E59">${esc(rowDef(r).t)}</div>${rs.c === 'st-notyet' ? '' : `<span class="badge ${rs.c}">${rs.t}</span>`}</div>
        <div class="row between" style="margin-top:6px"><div style="font-size:12px"><span class="wp dec">${esc(w.decides)}</span>${w.does.slice(0, 2).map(d => `<span class="wp does">${esc(d)}</span>`).join('')}</div>
        <div class="row" style="gap:6px">${e ? `<span class="small" style="font-weight:600;color:${e.state === 'agreed' ? '#1D6B4F' : '#7A4F00'}">${e.state === 'agreed' ? '✓ Agreed' : 'Challenged → ' + esc(e.decides)}</span>` : ''}
          <button class="btn sm agree ${e && e.state === 'agreed' ? 'on' : ''}" data-act="rowAgree" data-row="${r}" data-step="${s.n}">Agree</button><button class="btn sm chal" data-act="rowChal" data-row="${r}" data-step="${s.n}">Challenge</button></div></div></div>`; }).join('')}</div>`;
  const w = who(s.primary);
  const foot = `<div style="padding:12px 18px 18px;border-top:1px solid #E5E9EF"><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px"><span class="lbl" style="margin-right:4px">Who</span>
      <span class="wp dec"><i>Decides</i> ${esc(w.decides)}</span>${w.does.slice(0, 2).map(d => `<span class="wp does"><i>Does</i> ${esc(d)}</span>`).join('')}<span class="agent l${agentLevel(AGENTS.find(a => a.id === s.agent))}" data-go="ai">${esc(AGENTS.find(a => a.id === s.agent).name)} agent</span>${w.say.slice(0, 2).map(d => `<span class="wp say"><i>Has a say</i> ${esc(d)}</span>`).join('')}</div>
    <div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn agree ${st.status === 'agreed' ? 'on' : ''}" data-act="stepAgree" data-n="${s.n}">${st.status === 'agreed' ? '✓ Agreed' : 'Agree'}</button><button class="btn chal" data-act="rowChal" data-row="${s.primary}" data-step="${s.n}">Challenge</button>
      ${s.n === 1 ? `<button class="btn ghost" data-go="brief/${j.id}">Edit the brief</button><span style="margin-left:auto" class="row"><a class="lnk green" data-see="SeeBrief">See the three brief weights</a><a class="lnk green" data-go="brief/${j.id}">Full brief</a></span>`
      : `<button class="btn ghost" data-go="journey/${j.id}">Open the journey</button>${s.see ? `<a class="lnk green" style="margin-left:auto" data-see="${s.see}">See an example</a>` : ''}`}</div></div>`;
  return `<div class="card" style="padding:0;overflow:hidden;box-shadow:0 8px 30px rgba(11,46,89,.12)">${head}${todo}${body}${s.n === 1 ? '' : rows}${foot}</div>`;
}
function stepEditor(j, v, s){
  const bind = (p, val, ph) => `<input class="in" data-bind="jv|${j.id}|${p}" data-live="cards" value="${esc(val)}" placeholder="${esc(ph || '')}">`;
  if (s.n === 2) { const area = (p, val, h) => `<textarea class="ta" style="min-height:${h || 64}px" data-bind="jv|${j.id}|${p}" data-live="cards">${esc(val || '')}</textarea>`;
    const segs = j.segments || []; const on = v.segs || [];
    return `<div class="grid" style="gap:14px">
      ${j.audName ? `<div class="small muted">Starting example: <b style="color:#0B2E59">${esc(j.audName)}</b>. Edit any of it for your table.</div>` : ''}
      <div class="field"><label>Who we target</label>${area('target', v.target, 76)}</div>
      ${segs.length ? `<div class="field"><label>${j.segOne ? 'Who qualifies · pick one' : 'Segments to name in the brief · click to keep in or take out'}</label><div class="chips">${segs.map(x => `<span class="chip ${on.includes(x) ? 'on' : ''}" data-act="audSeg" data-v="${esc(x)}">${on.includes(x) ? '✓ ' : ''}${esc(x)}</span>`).join('')}</div>
        ${j.confirm ? `<div class="note" style="margin-top:8px;font-size:13px"><b>To confirm:</b> ${esc(j.confirm)}</div>` : ''}</div>` : ''}
      <div class="field"><label>Not targeted, or routed elsewhere</label>${area('keptOut', v.keptOut)}</div>
      <div class="field"><label>Source</label>${area('source', v.source, 52)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label>Entry</label>${area('enters', v.enters, 64)}</div><div class="field"><label>Exit</label>${area('leaves', v.leaves, 64)}</div></div>
      <div class="ainote small">✦ The audience agent proposes who to add or hold. A person approves who enters.</div></div>`; }
  if (s.n === 3) return `<div style="display:grid;grid-template-columns:1fr 180px;gap:18px"><div><div class="lbl" style="margin-bottom:8px">Who wins a clash · move to reorder</div>
    ${v.clash.map((c, i) => `<div class="dragitem ${/^This journey/.test(c) ? 'me' : ''}"><b style="opacity:.6">${i + 1}</b> ${esc(c)}<span class="mv"><button data-act="clashMove" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>▲</button><button data-act="clashMove" data-i="${i}" data-d="1" ${i < v.clash.length - 1 ? '' : 'disabled'}>▼</button></span></div>`).join('')}</div>
    <div><div class="lbl" style="margin-bottom:8px">Email cap</div><div style="text-align:center">${gauge(v.cap)}</div><div class="chips" style="justify-content:center;margin-top:6px">${[1, 2, 3].map(n => `<span class="chip sm ${v.cap === n ? 'on' : ''}" data-act="setCap" data-v="${n}">${n} a week</span>`).join('')}</div></div></div>
    <div class="field" style="margin-top:12px"><label>Suppressions</label>${bind('supp', v.supp || 'Opted out · in an RFP quiet period · contacted by Sales in the last 2 days')}</div>`;
  if (s.n === 4) return `<div class="lbl" style="margin-bottom:8px">Assets · set where each one is</div>${v.assets.map((a, i) => `<div class="row" style="gap:10px;margin-bottom:6px"><input class="in" style="flex:1;padding:6px 10px" data-bind="jv|${j.id}|assets.${i}.0" data-live="cards" value="${esc(a[0])}">
      <select class="sel" style="width:170px;padding:6px 8px" data-act-change="setAsset" data-i="${i}">${ASSET_STATES.map((x, k) => `<option value="${k}" ${a[1] === k ? 'selected' : ''}>${x}</option>`).join('')}</select><button class="lnk" style="color:#A3195B" data-act="rmAsset" data-i="${i}">${ic('trash', 13)}</button></div>`).join('')}
    <button class="lnk" data-act="addAsset">+ Add an asset</button><div class="warn small" style="margin-top:12px">${ic('shield', 12)} Compliance check: every asset not built from approved modules goes through full review. Compliance approval is never removed.</div>`;
  if (s.n === 5) return `<div class="lbl" style="margin-bottom:8px">Where the build is · click a stage</div><div class="row" style="justify-content:space-between">${BUILD_STAGES.map((b2, i) => `<button class="chip sm ${i <= v.build ? 'on' : ''}" data-act="setBuild" data-i="${i}">${i + 1} · ${b2}</button>`).join('')}</div>
    <div class="field" style="margin-top:12px"><label>Channels and data note</label>${bind('buildNote', v.buildNote != null ? v.buildNote : j.buildNote)}</div>
    <div class="ainote small" style="margin-top:12px">✦ The journey check agent checks consent, suppression, rules and links before go-live. <a data-see="SeeBuild">See it in AJO</a></div>`;
  if (s.n === 6) return `<div class="lbl" style="margin-bottom:8px">KPIs on the scorecard · click to include</div><div class="chips">${j.measures.map((m, i) => `<span class="chip sm ${v.measures[i] ? 'on' : ''}" data-act="toggleMeasure" data-i="${i}">${esc(m)}</span>`).join('')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px"><div class="field"><label>Sales alert threshold</label>${bind('threshold', v.threshold || '3 engaged touches in 30 days')}</div><div class="field"><label>Holdout</label>${bind('holdout', v.holdout || '10% of entrants')}</div></div>
    <div class="lbl" style="margin:12px 0 4px">Go-live check</div>${['Consent and suppression tested', 'Sales alert routed for ' + AL(S.aud), 'Scorecard live in the Marketing Hub', 'Agents registered'].map((c, i) => `<label class="check ${(v.golive || [])[i] ? 'done' : ''}"><input type="checkbox" ${(v.golive || [])[i] ? 'checked' : ''} data-act-change="goliveCheck" data-i="${i}"><span>${esc(c)}</span></label>`).join('')}`;
  return '';
}
function markChanged(v, n){ if (v.steps[n].status === 'notyet' || v.steps[n].status === 'agreed') v.steps[n].status = 'changed'; }
BIND_HOOK.jv = (jid, p) => { const v = jv(jid); const map = {enters:2, leaves:2, keptOut:2, target:2, source:2, supp:3, buildNote:5, threshold:6, holdout:6}; const k = p.split('.')[0]; markChanged(v, map[k] || (k === 'assets' ? 4 : 0) || 1); };
const curV = () => jv(S.cur);
ACT.selStep = (t) => { const v = curV(); const n = +t.dataset.n; v.selStep = n || 0; save(); refresh('stepbody', 'stepper'); };
ACT.stepCheck = t => { const v = curV(); v.steps[+t.dataset.n].checks[+t.dataset.i] = t.checked; save(); refresh('panel'); };
ACT.goliveCheck = t => { const v = curV(); v.golive = v.golive || []; v.golive[+t.dataset.i] = t.checked; save(); refresh('panel'); };
ACT.cycleAsset = t => { const v = curV(); const a = v.assets[+t.dataset.i]; a[1] = (a[1] + 1) % 3; markChanged(v, 4); save(); refresh('cards', 'panel', 'stepper'); };
ACT.setAsset = t => { const v = curV(); v.assets[+t.dataset.i][1] = +t.value; markChanged(v, 4); save(); refresh('cards', 'stepper'); };
ACT.rmAsset = t => { const v = curV(); v.assets.splice(+t.dataset.i, 1); markChanged(v, 4); save(); refresh('cards', 'panel', 'stepper'); };
ACT.addAsset = () => { const v = curV(); v.assets.push(['New asset', 0]); markChanged(v, 4); save(); refresh('cards', 'panel', 'stepper'); };
ACT.setBuild = t => { const v = curV(); v.build = +t.dataset.i; save(); refresh('cards', 'panel'); };
ACT.toggleMeasure = t => { const v = curV(); const i = +t.dataset.i; v.measures[i] = !v.measures[i]; markChanged(v, 6); save(); refresh('cards', 'panel', 'stepper'); };
ACT.setCap = t => { const v = curV(); v.cap = +t.dataset.v; markChanged(v, 3); save(); refresh('cards', 'panel', 'stepper'); };
ACT.clashMove = t => { const v = curV(); const i = +t.dataset.i, d = +t.dataset.d; const a = v.clash; [a[i], a[i + d]] = [a[i + d], a[i]]; markChanged(v, 3); save(); refresh('cards', 'panel', 'stepper'); };
ACT.stepAgree = t => {
  const v = curV(); const s = SETUP_STEPS.find(x => x.n === +t.dataset.n); const st = v.steps[s.n];
  if (st.status === 'agreed') { st.status = 'notyet'; save(); toast('Agreement undone'); refresh('cards', 'panel', 'stepper'); return; }
  st.status = 'agreed'; const kept = []; s.rows.forEach(r => { const e = S.raci[S.aud][r]; if (e && e.state === 'challenged') kept.push('"' + rowDef(r).t + '"'); else S.raci[S.aud][r] = {state:'agreed'}; });
  if (kept.length) setTimeout(() => toast('Step agreed. Your challenge on ' + kept.join(', ') + ' stands.'), 50);
  record({screen:'Set it up', what:`Step ${s.n} · ${s.t}`, choice:'Agree: ' + who(s.primary).decides + ' decides', type:'Set-up step', row:s.primary});
  toast('Saved to What we decided'); refresh('cards', 'panel', 'stepper');
};
ACT.rowAgree = t => {
  const r = t.dataset.row; const e = S.raci[S.aud][r];
  if (e && e.state === 'agreed') { delete S.raci[S.aud][r]; save(); toast('Agreement undone'); }
  else { agreeRow(r, {screen: PAGES[R.name] && R.name === 'setup' ? 'Set it up' : 'Journey', what: t.dataset.step ? 'Step ' + t.dataset.step : ''}); toast('Saved to What we decided'); }
  rerender();
};
ACT.rowChal = t => {
  const r = t.dataset.row; const n = +t.dataset.step;
  const s = SETUP_STEPS.find(x => x.n === n);
  openChallenge({row:r, back: s ? s.t : 'the step', screen:'Set it up', what: s ? 'Step ' + n + ' · ' + s.t : '', onSave: () => { if (s) curV().steps[n].status = 'challenged'; }});
};
ACT.saveSetup = () => { const j = J(S.cur); const v = curV(); v.saved = now(); const ag = SETUP_STEPS.filter(s => v.steps[s.n].status === 'agreed').length;
  record({screen:'Set it up', what:'Set-up for ' + j.name, choice:`Saved · ${ag} of 6 agreed`, type:'Set-up saved'}); toast('Set-up saved. On to the journey.'); go('journey/' + j.id); };

/* =================== BRIEF =================== */
PAGES.brief = {
  w: 1440, journey: true, title: p => 'Brief · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const b = brief(j.id); const tier = TIERS.find(t => t.id === b.tier);
    return header('setup') + `<div class="wrap" style="padding-top:24px">
      <a class="lnk green" href="#/setup/${j.id}">Set it up · step 1 · Define the brief</a>
      <div class="row between" style="align-items:flex-end;margin-top:4px"><div><h1 class="title" style="margin:0">Joint Brief</h1><div class="sub">One brief per journey, on CG's template. Edit any section, then save. Changes save to your audience version.</div></div>
        <div class="row" style="gap:12px">${region('bmeta', () => `<span class="small muted" style="font-size:13px">${esc(AL(S.aud))} version · draft ${b.draft} · ${b.savedAt ? 'saved ' + esc(b.savedAt) : 'not saved yet'}${briefDirty(b) ? ' · <b style="color:#C77B00">unsaved changes</b>' : ''}</span>`)}
          <button class="btn ghost lg" data-act="briefDiscard">Discard changes</button><button class="btn lg" data-act="briefSave">Save the brief</button></div></div>
      <div class="card row" style="margin-top:18px;padding:12px 14px;gap:16px"><span class="lbl">Type of journey</span>
        <div class="row" style="gap:4px;background:#F1F5FA;border-radius:10px;padding:4px">${TIERS.map(t => `<button class="clickable" data-act="briefTier" data-t="${t.id}" style="border:0;border-radius:8px;padding:7px 14px;text-align:left;background:${b.tier === t.id ? '#0B2E59' : 'transparent'};color:${b.tier === t.id ? '#fff' : '#0B2E59'}"><div style="font-size:14px;font-weight:600">${t.name}</div><div style="font-size:11px;opacity:.85">${t.sub}</div></button>`).join('')}</div>
        <div class="small muted" style="max-width:300px">The type sets how much of the brief gets filled in. A registration (pull) entry is fine inside a nurture.</div><a class="lnk green" style="margin-left:auto" data-see="SeeBrief">What each type needs</a></div>
      <div style="display:grid;grid-template-columns:250px 1fr;gap:20px;margin-top:18px;align-items:start">
        <div class="grid" style="position:sticky;top:12px">
          <div class="card" style="padding:16px">${region('bnav', () => briefNav(j, b, tier))}</div>
          <div class="card grid" style="padding:16px;gap:10px"><div class="lbl">Details</div>
            <div class="field"><label>Workfront project</label><input class="in" data-bind="brief|${j.id}|wf" data-live="bmeta" placeholder="Paste the link" value="${esc(b.wf)}"></div>
            <div class="field"><label>Additional SMEs</label><input class="in" data-bind="brief|${j.id}|smes" data-live="bmeta" value="${esc(b.smes)}"></div></div>
          <div class="ainote">✦ The briefing agent can pre-fill most sections. The audience team approves the brief.</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          ${b.tier === 3 ? `<div class="bsec" style="grid-column:1/3"><div class="row between"><span class="h3">Parent brief</span><span class="badge st-forum">Tier 3</span></div><div class="small muted" style="margin:6px 0 8px">Objective and rules are inherited from the parent. Only what changes is written here.</div><input class="in" data-bind="brief|${j.id}|parent" data-live="bmeta" placeholder="Link to the parent brief in Workfront" value="${esc(b.parent)}"></div>` : ''}
          ${BRIEF_SECTIONS.map(s => briefSection(j, b, tier, s)).join('')}
        </div></div>
      <div class="row between" style="margin-top:22px;border-top:1px solid #D9DEE5;padding-top:16px"><span class="small muted" style="font-size:13px">Illustrative content on CG's brief template. [Bracketed] items are still to be defined with CG.</span>
        <div class="row"><button class="btn chal lg" data-act="briefChal">Challenge who approves it</button><button class="btn lg" data-act="briefSaveBack">Save and back to Set it up</button></div></div></div>`;
  }
};
function briefDirty(b){ const cur = clone(Object.assign({}, b, {snap:null, savedAt:null, draft:0})); const old = clone(Object.assign({}, b.snap || {}, {snap:null, savedAt:null, draft:0})); return JSON.stringify(cur) !== JSON.stringify(old); }
function secStatus(b, tier, k){ const n = tier.need[k][0]; if (n === 'none') return 'none'; if (n === 'inherit') return 'inherit'; return b.sec[k].status; }
const SEC_BADGE = {done:'<span class="badge st-agreed">Done</span>', ai:'<span class="badge st-agreed" style="background:#E3F4EE">✦ AI draft</span>', fill:'<span class="badge st-challenged">To fill</span>', inherit:'<span class="badge st-notyet">From the parent</span>', none:'<span class="badge st-notyet">Not required</span>'};
function briefNav(j, b, tier){
  const pr = briefProgress(b); const col = {done:'#1D6B4F', ai:'#1D6B4F', fill:'#C77B00', inherit:'#8A94A6', none:'#C9D1DC'};
  return `<div class="lbl" style="margin-bottom:8px">Sections</div>${BRIEF_SECTIONS.map(s => { const st = secStatus(b, tier, s.k); return `<a data-act="briefJump" data-k="${s.k}" class="row" style="gap:10px;padding:6px 10px;border-radius:6px;font-size:13px;color:#1F2937;${st === 'none' ? 'opacity:.5' : ''}"><i style="width:7px;height:7px;border-radius:50%;background:${col[st]};flex:none"></i>${s.t}</a>`; }).join('')}
    <div class="progress" style="margin:12px 0 6px"><i style="width:${pr.need ? pr.done / pr.need * 100 : 0}%"></i></div><div class="small muted">${pr.done} of ${pr.need} done · ${pr.ai} AI draft${pr.ai === 1 ? '' : 's'} to review</div>`;
}
function briefSection(j, b, tier, s){
  const st = secStatus(b, tier, s.k); const need = tier.need[s.k];
  const head = () => `<div class="row between"><div class="row" style="gap:8px"><span class="h3">${s.t}</span>${s.o ? `<span class="owner">${s.o}</span>` : ''}</div><div class="row" style="gap:8px"><span class="small muted">${need[1]}</span>${SEC_BADGE[secStatus(b, tier, s.k)]}</div></div>`;
  const cls = st === 'ai' ? 'ai' : st === 'fill' ? 'fill' : st === 'inherit' ? 'inherit' : st === 'none' ? 'none' : '';
  let body;
  if (st === 'none') body = `<div class="small muted" style="margin-top:8px">Not required for a ${tier.name.toLowerCase()} brief.</div>`;
  else if (st === 'inherit') body = `<div class="small muted" style="margin-top:8px">Comes from the parent brief${b.parent ? ': ' + esc(b.parent) : ''}.</div>`;
  else if (s.k === 'milestones') body = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><div class="field"><label>Launch date</label><input type="date" class="in" data-bind="brief|${j.id}|launch" data-live="bmeta,bnav,bh-milestones" value="${esc(b.launch)}"></div><div class="field"><label>Reviewers</label><input class="in" data-bind="brief|${j.id}|reviewers" data-live="bmeta" value="${esc(b.reviewers)}"></div></div>`;
  else if (s.k === 'creative') body = `<table style="width:100%;margin-top:10px;border-collapse:collapse"><tr>${['Deliverable', 'Key message', 'Call to action', ''].map(x => `<th style="text-align:left;font-size:12px;font-weight:600;color:#5B6472;padding:0 6px 6px 0">${x}</th>`).join('')}</tr>
      ${b.creative.map((c, i) => `<tr>${[0, 1, 2].map(k => `<td style="padding:0 6px 6px 0"><input class="in" style="padding:7px 10px" data-bind="brief|${j.id}|creative.${i}.${k}" data-live="bmeta" value="${esc(c[k])}"></td>`).join('')}<td style="width:24px"><button class="lnk" style="color:#A3195B" data-act="rmDeliv" data-i="${i}" aria-label="Remove">${ic('trash', 13)}</button></td></tr>`).join('')}</table><button class="lnk" data-act="addDeliv">+ Add a deliverable</button>`;
  else body = `<textarea class="ta" id="ta-${s.k}" style="margin-top:12px" rows="${s.k === 'objective' || s.k === 'learnings' ? 3 : 3}" data-bind="brief|${j.id}|sec.${s.k}.text" data-live="bmeta,bnav,bh-${s.k}">${esc(b.sec[s.k].text)}</textarea>
      ${st === 'ai' ? `<div class="row between" style="margin-top:8px"><span class="small" style="color:#1D6B4F">✦ Drafted by the briefing agent. Read it and keep or rewrite.</span><span class="row" style="gap:12px"><button class="lnk" style="color:#1D6B4F" data-act="briefKeep" data-k="${s.k}">Keep</button><button class="lnk" style="color:#1D6B4F" data-act="briefRewrite" data-k="${s.k}">Rewrite</button></span></div>` : ''}
      ${s.k === 'design' ? `<a class="lnk green" style="display:inline-block;margin-top:8px" href="#/journey/${j.id}">Open the journey map</a>` : ''}`;
  const wide = s.k === 'creative' ? 'grid-column:1/3;' : '';
  return `<div class="bsec ${cls}" id="sec-${s.k}" style="${wide}">${region('bh-' + s.k, head)}${body}
    ${(st === 'done' || st === 'fill') && s.k !== 'milestones' ? `<div style="text-align:right;margin-top:6px"><button class="lnk" style="font-size:12px;color:#5B6472" data-act="briefMark" data-k="${s.k}">${st === 'done' ? 'Reopen' : 'Mark done'}</button></div>` : ''}</div>`;
}
BIND_HOOK.brief = (jid, p, val) => {
  const b = brief(jid); const m = p.match(/^sec\.(\w+)\.text$/);
  if (m) { const s = b.sec[m[1]]; if (!val.trim()) s.status = 'fill'; else if (s.status === 'fill' || s.status === 'ai') s.status = 'done'; }
  if (p === 'launch') b.sec.milestones.status = val ? 'done' : 'fill';
};
const curB = () => brief(S.cur);
ACT.briefTier = t => { curB().tier = +t.dataset.t; save(); rerender(); toast('Brief type set to ' + TIERS.find(x => x.id === +t.dataset.t).name); };
ACT.briefJump = t => { const el = $('#sec-' + t.dataset.k); if (el) { el.scrollIntoView({behavior:'smooth', block:'center'}); el.style.boxShadow = '0 0 0 3px #7BD0E2'; setTimeout(() => el.style.boxShadow = '', 1200); const ta = $('textarea', el); if (ta) ta.focus({preventScroll:true}); } };
ACT.briefKeep = t => { curB().sec[t.dataset.k].status = 'done'; save(); rerender(); toast('AI draft kept'); };
ACT.briefRewrite = t => { const b = curB(); b.sec[t.dataset.k].text = ''; b.sec[t.dataset.k].status = 'fill'; save(); rerender(); const ta = $('#ta-' + t.dataset.k); if (ta) ta.focus(); };
ACT.briefMark = t => { const s = curB().sec[t.dataset.k]; s.status = s.status === 'done' ? 'fill' : 'done'; save(); rerender(); };
ACT.addDeliv = () => { const b = curB(); b.creative.push(['', '', '']); b.sec.creative.status = 'done'; save(); rerender(); };
ACT.rmDeliv = t => { const b = curB(); b.creative.splice(+t.dataset.i, 1); if (!b.creative.length) b.sec.creative.status = 'fill'; save(); rerender(); };
function briefSaveNow(){ const b = curB(); b.draft++; b.savedAt = now(); b.snap = clone(Object.assign({}, b, {snap:null})); const pr = briefProgress(b);
  record({screen:'Brief', what:'Joint brief · ' + J(S.cur).name, choice:`Saved draft ${b.draft} · ${pr.done} of ${pr.need} sections done`, type:'Brief saved'}); }
ACT.briefSave = () => { briefSaveNow(); toast('Brief saved to your audience version'); rerender(); };
ACT.briefSaveBack = () => { briefSaveNow(); toast('Brief saved'); go('setup/' + S.cur); };
ACT.briefDiscard = () => { const b = curB(); if (!b.snap) return; if (!briefDirty(b)) { toast('Nothing to discard'); return; } const snap = clone(b.snap); Object.keys(b).forEach(k => { if (k !== 'snap') delete b[k]; }); Object.assign(b, snap, {snap: clone(snap)}); save(); rerender(); toast('Changes discarded'); };
ACT.briefChal = () => openChallenge({row:'r1-3', back:'the brief', screen:'Brief', what:'Joint brief · ' + J(S.cur).name});

ACT.audSeg = t => { const v = curV(); v.segs = v.segs || []; const x = t.dataset.v; v.segs = J(S.cur).segOne ? [x] : v.segs.includes(x) ? v.segs.filter(y => y !== x) : v.segs.concat(x);
  markChanged(v, 2); save(); refresh('panel', 'cards'); };

/* ---------- Set it up: question cards (steps 2 to 6) ---------- */
const stepQs = (j, n) => ((STEP_Q[j.from || j.id] || STEP_Q[j.id] || STEP_Q.u2k)[n]) || [];
function qVal(j, v, n, i){
  const base = stepQs(j, n)[i]; const o = (v.qa || {})[n + '.' + i] || {};
  return {q: base[0], a: o.a != null ? o.a : base[1], open: base[2], dec: o.dec || base[3], inf: o.inf != null ? o.inf : base[4], st: o.st, editing: o.editing,
    edited: (o.a != null && o.a !== base[1]) || (o.dec && o.dec !== base[3]) || (o.inf != null && o.inf !== base[4]), base};
}
const qMark = t => esc(t).replace(/\[(to [^\]]+)\]/g, '<span class="qtbc">$1</span>');
function qStatus(j, v, n){
  const qs = stepQs(j, n).map((_, i) => qVal(j, v, n, i)); const st = v.steps[n];
  st.status = qs.length && qs.every(x => x.st === 'agreed') ? 'agreed' : qs.some(x => x.edited) ? 'changed' : 'notyet';
  st.checks = qs.map(x => x.st === 'agreed' || x.edited);
  return qs;
}
function qPanel(j, v, s){
  const meta = STEP_Q_META[s.n]; const qs = qStatus(j, v, s.n); const done = qs.filter(x => x.st === 'agreed').length;
  const head = `<div style="background:#0B2E59;color:#fff;padding:16px 18px;border-radius:14px 14px 0 0;display:flex;align-items:center;gap:12px">
    <div style="flex:1"><div style="font-size:11px;font-weight:700;letter-spacing:.08em;color:#7BD0E2">STEP ${s.n} · ${esc(AL(S.aud).toUpperCase())} TABLE</div>
      <div style="font-size:20px;font-weight:700;margin-top:4px">${esc(s.t)}</div><div style="font-size:14px;color:#DCE6F2;margin-top:2px">${esc(meta.intro)}</div></div>
    <div style="text-align:right"><div style="font-size:22px;font-weight:700">${done} of ${qs.length}</div><div style="font-size:12px;color:#BFD3EA">agreed</div></div>
    <button class="lnk" style="color:#fff;font-size:18px;margin-left:8px" data-act="selStep" data-n="0" aria-label="Close">×</button></div>
    <div class="qhint">Each answer is our proposal. Agree it, or edit the answer and who decides.</div>`;
  const cards = qs.map((x, i) => {
    const id = s.n + '.' + i;
    const who = `<div class="qwho"><span class="qlbl">Decides</span><span class="wp dec">${esc(x.dec)}</span><span class="qlbl" style="margin-left:10px">Informs</span>${x.inf.split(/,\s*/).filter(Boolean).map(t => `<span class="wp say">${esc(t)}</span>`).join('')}</div>`;
    const body = x.editing
      ? `<div class="field" style="margin-top:10px"><label>Our answer</label><textarea class="ta" style="min-height:84px" data-act-change="qaSet" data-id="${id}" data-f="a">${esc(x.a)}</textarea></div>
         <div style="display:grid;grid-template-columns:240px 1fr;gap:12px;margin-top:10px"><div class="field"><label>Who decides</label><select class="sel" data-act-change="qaSet" data-id="${id}" data-f="dec">${[...new Set([x.dec, ...DECIDERS])].map(d => `<option ${d === x.dec ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></div>
         <div class="field"><label>Who informs · separate with commas</label><input class="in" data-act-change="qaSet" data-id="${id}" data-f="inf" value="${esc(x.inf)}"></div></div>
         <div class="row" style="gap:8px;margin-top:12px"><button class="btn sm" data-act="qaDone" data-id="${id}">Save</button>${x.edited ? `<button class="lnk" data-act="qaReset" data-id="${id}">Back to our proposal</button>` : ''}</div>`
      : `<div class="qans">${qMark(x.a)}</div>${x.open ? `<div class="qopen"><b>Open:</b> ${qMark(x.open)}</div>` : ''}${who}
         <div class="row" style="gap:8px;margin-top:12px"><button class="btn sm agree ${x.st === 'agreed' ? 'on' : ''}" data-act="qaAgree" data-id="${id}">${x.st === 'agreed' ? '✓ Agreed' : 'Agree'}</button><button class="btn sm ghost" data-act="qaEdit" data-id="${id}">${ic('edit', 12)} Edit</button></div>`;
    return `<div class="qcard ${x.st === 'agreed' ? 'ok' : x.edited ? 'ed' : ''}"><div class="row" style="gap:10px;align-items:flex-start"><span class="qnum">${i + 1}</span><div style="flex:1">
      <div class="row between" style="gap:10px"><div class="qq">${esc(x.q)}</div>${x.edited ? '<span class="badge st-changed">Edited by your table</span>' : x.st === 'agreed' ? '<span class="badge st-agreed">Agreed</span>' : '<span class="badge st-notyet">Our proposal</span>'}</div>
      ${body}</div></div></div>`;
  }).join('');
  const ag = AGENTS.find(a => a.id === s.agent);
  const foot = `<div class="qfoot"><div class="ainote small" style="margin:0"><b>✦ ${esc(meta.ai[0])}.</b> ${esc(meta.ai[1])}</div>
    <div class="row small muted" style="gap:16px;margin-top:10px;flex-wrap:wrap"><span>${ic('shield', 12)} ${esc(meta.comp)}</span><span>Proposed owners from ${esc(meta.src)}.</span></div>
    <div class="row" style="gap:10px;margin-top:14px"><button class="btn agree" data-act="qaAgreeAll" data-n="${s.n}">${done === qs.length ? '✓ All agreed' : 'Agree all ' + qs.length}</button><button class="btn ghost" data-go="journey/${j.id}">Open the journey</button>${s.see ? `<a class="lnk green" style="margin-left:auto" data-see="${s.see}">See an example</a>` : ''}</div></div>`;
  return `<div class="card" style="padding:0;overflow:hidden;box-shadow:0 8px 30px rgba(11,46,89,.12)">${head}<div style="padding:8px 18px 4px">${cards}</div>${foot}</div>`;
}
const qObj = id => { const v = curV(); v.qa = v.qa || {}; return v.qa[id] = v.qa[id] || {}; };
const qRefresh = () => { save(); refresh('panel', 'cards', 'stepper'); };
const qInfo = id => { const [n, i] = id.split('.').map(Number); const j = J(S.cur); return {n, i, j, x: qVal(j, curV(), n, i)}; };
ACT.qaEdit = t => { qObj(t.dataset.id).editing = true; qRefresh(); };
ACT.qaSet = t => { const o = qObj(t.dataset.id); o[t.dataset.f] = t.value; save(); };
ACT.qaDone = t => { const id = t.dataset.id; const o = qObj(id); o.editing = false; const {n, j, x} = qInfo(id);
  if (x.edited) { o.st = undefined; const b = x.base; const parts = []; if (x.dec !== b[3]) parts.push(x.dec + ' decides (was ' + b[3] + ')'); if (x.a !== b[1]) parts.push('answer: ' + x.a); if (x.inf !== b[4]) parts.push('informs: ' + x.inf);
    record({screen:'Set it up', what:`Step ${n} · ${x.q}`, choice:'Changed: ' + parts.join(' · '), type:'Set-up edit'}); toast('Saved to What we decided'); }
  qRefresh(); };
ACT.qaReset = t => { const v = curV(); delete v.qa[t.dataset.id]; qRefresh(); };
ACT.qaAgree = t => { const id = t.dataset.id; const o = qObj(id); const {n, x} = qInfo(id);
  if (o.st === 'agreed') { o.st = undefined; toast('Agreement undone'); }
  else { o.st = 'agreed'; record({screen:'Set it up', what:`Step ${n} · ${x.q}`, choice:'Agree: ' + x.dec + ' decides', type:'Set-up step'}); toast('Saved to What we decided'); }
  qRefresh(); };
ACT.qaAgreeAll = t => { const n = +t.dataset.n; const j = J(S.cur); const v = curV(); let c = 0;
  stepQs(j, n).forEach((_, i) => { const o = qObj(n + '.' + i); if (o.st !== 'agreed' && !qVal(j, v, n, i).edited) { o.st = 'agreed'; c++; const x = qVal(j, v, n, i); record({screen:'Set it up', what:`Step ${n} · ${x.q}`, choice:'Agree: ' + x.dec + ' decides', type:'Set-up step'}); } });
  toast(c ? 'Agreed ' + c + ', saved to What we decided' : 'Nothing left to agree'); qRefresh(); };
