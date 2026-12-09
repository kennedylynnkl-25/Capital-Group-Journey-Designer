/* MAP Journey Designer · Home, Set it up, Brief */
'use strict';

/* =================== HOME =================== */
PAGES.home = {
  w: 1440, title: 'Home',
  render(){
    let h = FRAG.CheckIn;
    const custom = Object.values(S.custom || {});
    const strip = `<div class="mat"><div class="row between" style="align-items:baseline"><h2>Where This Goes</h2><span class="small muted">Proposed path, to agree with CG. Success measures to agree in January.</span></div>
      <div class="mat-row">${MATURITY.map((m, i) => `<div class="mat-c ${i === 1 ? 'on' : ''}"><div class="mat-k">${esc(m.k)}${i === 1 ? ' · what we design now' : ''}</div><div class="mat-t">${esc(m.t)}</div><p>${esc(m.d)}</p><div class="mat-m"><span>Measured by</span>${esc(m.m)}</div></div>`).join('')}</div>
      <div class="mat-cce">${esc(CCE_LINE)}</div></div>`;
    h = h.replace('<div style="padding: 36px 100px 40px; display: flex; flex-direction: column; gap: 16px">', strip + '<div style="padding: 36px 100px 40px; display: flex; flex-direction: column; gap: 16px">');
    return `<div id="home">${h}</div>`;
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
      <div class="sub" style="margin:6px 0 20px;font-size:16px">Six steps. Agree our proposed answers, or edit them for your audience team.</div>
      ${region('stepper', () => stepper(j, v))}
      ${region('stepbody', () => stepBody(j, v))}
      <div class="row between" style="margin-top:26px;border-top:1px solid #D9DEE5;padding-top:18px">
        <span></span>
        <button class="btn lg" data-act="saveSetup">Save and go to the journey</button>
      </div></div>`;
  }
};
function stepper(j, v){
  const ag = SETUP_STEPS.filter(s => v.steps[s.n].status === 'agreed').length;
  const ch = SETUP_STEPS.filter(s => v.steps[s.n].status === 'challenged').length;
  const cg = SETUP_STEPS.filter(s => v.steps[s.n].status === 'changed').length;
  const doneN = SETUP_STEPS.filter(s => v.steps[s.n].status !== 'notyet').length;
  const last = Math.max(0, ...SETUP_STEPS.filter(s => v.steps[s.n].status !== 'notyet').map(s => s.n));
  return `<div class="sx-sum"><span>${ag} of 6 agreed</span>${cg ? `<span>${cg} changed by your team</span>` : ''}${ch ? `<span>${ch} challenged</span>` : ''}</div>
    <div class="sx" role="tablist"><div class="sx-line">${[1, 2, 3, 4, 5].map(n => `<i class="${v.steps[n].status !== 'notyet' && v.steps[n + 1].status !== 'notyet' ? 'on' : ''}"></i>`).join('')}</div>
    ${SETUP_STEPS.map(s => { const st = v.steps[s.n].status; const on = v.selStep === s.n; const done = st !== 'notyet';
      return `<button class="sx-step ${on ? 'on' : ''} ${done ? 'done ' + st : ''}" role="tab" aria-selected="${on}" data-act="selStep" data-n="${s.n}">
        <span class="sx-dot">${st === 'agreed' ? '✓' : s.n}</span><span class="sx-t">${s.t}</span><span class="sx-d">${esc(s.d || '')}</span>${done ? `<span class="sx-st">${STEP_LABEL[st]}</span>` : ''}</button>`; }).join('')}</div>`;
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
      ${prev ? `<button class="btn ghost" data-act="selStep" data-n="${prev.n}">← ${prev.t}</button>` : '<span></span>'}
      ${next ? `<button class="btn" data-act="selStep" data-n="${next.n}">Next: ${next.t} →</button>` : `<button class="btn" data-act="saveSetup">Save and go to the journey →</button>`}</div>`;
}
function gauge(n){ const p = Math.min(n, 3) / 3; const a = Math.PI * (1 - p); const x = 40 + 30 * Math.cos(a), y = 40 - 30 * Math.sin(a);
  return `<svg width="80" height="46" viewBox="0 0 80 46"><path d="M10 40 A30 30 0 0 1 70 40" fill="none" stroke="#E5E9EF" stroke-width="8"/><path d="M10 40 A30 30 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#0A63B0" stroke-width="8"/></svg>`; }
const agentLevel = a => (S.agents && S.agents[a.id] != null) ? S.agents[a.id] : a.level;

function stepPanel(j, v){
  const s = SETUP_STEPS.find(x => x.n === v.selStep);
  if (!s) return `<div class="card empty" style="padding:40px">Pick a step to see what you complete, who decides, and to agree or challenge it.</div>`;
  if (s.n > 1) return qPanel(j, v, s);
  const st = v.steps[s.n]; const b = brief(j.id); const K = briefKind(b); const w = who(s.primary); const pr = briefProgress(b);
  const head = spHead(s, esc(j.briefTitle || j.name), `Joint brief · ${esc(K.name)} (${esc(K.sub)}) · ${esc(K.size)} brief · ${pr.done} of ${pr.need} fields done · draft ${b.draft}`,
    `${st.status === 'notyet' ? '<span class="sp-st">Proposed</span>' : `<span class="sp-st ${st.status === 'agreed' ? 'ok' : 'ed'}">${STEP_LABEL[st.status]}</span>`}
     <button class="btn sm ${st.status === 'agreed' ? 'agree on' : ''}" data-act="stepAgree" data-n="${s.n}">${st.status === 'agreed' ? '✓ Agreed' : 'Agree the brief'}</button><button class="btn sm ghost" data-act="rowChal" data-row="${s.primary}" data-step="${s.n}">Challenge</button>`);
  const todo = `<div class="sp-todo"><span class="sp-ol">You complete</span>${s.complete.map((c, i) => `<label class="check ${st.checks[i] ? 'done' : ''}" style="margin:0"><input type="checkbox" ${st.checks[i] ? 'checked' : ''} data-act-change="stepCheck" data-n="${s.n}" data-i="${i}"><span>${i + 1} ${esc(c)}</span></label>`).join('')}</div>`;
  const stl = x => x === 'none' ? '<span class="sp-st">Not in a light brief</span>' : x === 'ai' ? '<span class="sp-st ai">✦ AI draft</span>' : x === 'done' ? '<span class="sp-st ok">Filled</span>' : '<span class="sp-st op">Open</span>';
  const secs = BRIEF_PARTS.map(pt => `<div class="sp-bp">${pt.n} · ${esc(pt.t)}</div>` + BRIEF_SECTIONS.filter(x => x.p === pt.n).map(x => { const xs = secStatus(b, x.k);
    return `<div class="sp-bs ${xs === 'none' ? 'off' : ''}"><div><div class="sp-bt">${x.t}</div><div class="sp-bo">${esc(x.o)}</div></div><div class="sp-a clamp" style="margin:0">${xs === 'none' ? '<span class="muted">Not needed in a light brief</span>' : esc(b.sec[x.k].text) || `<span class="muted">${esc(x.q)}</span>`}</div><div style="text-align:right">${stl(xs)}</div></div>`; }).join('')).join('');
  const ag = AGENTS.find(a => a.id === s.agent);
  const foot = `<div class="sp-ft"><div class="sp-ai"><b>✦ ${esc(ag.name)} agent</b> drafted the fields marked AI draft from the kickoff notes. A person edits and the audience team approves.</div>
    <div class="sp-who"><span><i>Decides</i>${esc(w.decides)}</span>${w.does.length ? `<span><i>Does the work</i>${esc(w.does.slice(0, 2).join(', '))}</span>` : ''}${w.say.length ? `<span><i>Consulted</i>${esc(w.say.slice(0, 3).join(', '))}</span>` : ''}</div>
    <div class="sp-meta"><button class="btn sm ghost" data-go="brief/${j.id}">Edit the brief</button><a class="lnk" style="margin-left:auto" data-act="openKinds">How the brief changes by kind of journey</a><a class="lnk" data-go="brief/${j.id}">Full brief</a></div></div>`;
  return `<div class="sp">${head}${todo}<div class="sp-cols b"><span>Brief field</span><span>Content</span><span style="text-align:right">Status</span></div>${secs}${foot}</div>`;
}
function stepEditor(j, v, s){
  const bind = (p, val, ph) => `<input class="in" data-bind="jv|${j.id}|${p}" data-live="cards" value="${esc(val)}" placeholder="${esc(ph || '')}">`;
  if (s.n === 2) { const area = (p, val, h) => `<textarea class="ta" style="min-height:${h || 64}px" data-bind="jv|${j.id}|${p}" data-live="cards">${esc(val || '')}</textarea>`;
    const segs = j.segments || []; const on = v.segs || [];
    return `<div class="grid" style="gap:14px">
      ${j.audName ? `<div class="small muted">Starting example: <b style="color:#0B2E59">${esc(j.audName)}</b>. Edit any of it for your audience team.</div>` : ''}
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
const SEC_BADGE = {done:'<span class="badge st-agreed">Done</span>', ai:'<span class="badge st-agreed" style="background:#E3F4EE">✦ AI draft</span>', fill:'<span class="badge st-challenged">To fill</span>', none:'<span class="badge st-notyet">Not in a light brief</span>'};
function secStatus(b, k){ const s = BRIEF_SECTIONS.find(x => x.k === k); return briefNeed(b.kind, s) === 'none' ? 'none' : b.sec[k].status; }
function briefHeader(j, b){
  const K = briefKind(b); const a = audOfJ(j.id);
  const f = (l, v) => `<div class="bh-f"><span>${l}</span>${v}</div>`;
  return `<div class="bh">
    ${f('Journey', `<b>${esc(j.name)}</b>`)}
    ${f('Type', `<div class="bh-seg">${BRIEF_KINDS.map(x => `<button class="${b.kind === x.id ? 'on' : ''}" data-act="briefKind" data-k="${x.id}">${x.name}</button>`).join('')}</div>`)}
    ${f('Audience', `<b>${esc(AL(a))}</b>`)}
    ${f('Accountable team', `<b>${esc(teamName(a))}</b>`)}
    ${f('Brief', `<b>${esc(K.size)}</b>`)}
    ${f('Go-live date', `<input type="date" class="in" data-bind="brief|${j.id}|launch" data-live="bmeta" value="${esc(b.launch)}">`)}
    ${f('Status', `<select class="sel" data-bind="brief|${j.id}|status" data-live="bmeta">${BRIEF_STATUS.map(x => `<option ${b.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`)}
    <div class="bh-f wide"><span>Business goal</span><input class="in" data-bind="brief|${j.id}|bgoal" data-live="bmeta" value="${esc(b.bgoal)}" placeholder="The business goal this journey supports"></div>
  </div>`;
}
function kindStrip(b){
  const K = briefKind(b);
  return `<div class="bk"><div class="bk-hd"><b>${esc(K.name)}</b> <span>(${esc(K.sub)})</span><em>${esc(K.role)}</em><a class="lnk" data-act="openKinds">Compare the three kinds</a></div>
    <div class="bk-grid">${[['Starts when', esc(K.starts)], ['Brief size', `<b>${esc(K.size)}.</b> ${esc(K.sizeD)}`], ['Who writes it', esc(K.who)], ['The question it answers', esc(K.ask)], ['Sections that carry the weight', esc(K.weight)], ['How often it changes', esc(K.changes)], ['What AI does', esc(K.ai)], ['CG examples', esc(K.ex)]].map(([l, v]) => `<div><span>${l}</span><p>${v}</p></div>`).join('')}</div></div>`;
}
MODALS.Kinds = {
  w: 1180,
  render(){
    const rows = [['Starts when', k => esc(k.starts)], ['Brief size', k => `<b>${esc(k.size)}.</b> ${esc(k.sizeD)}`], ['Who writes it', k => esc(k.who)], ['The question it answers', k => esc(k.ask)], ['Sections that carry the weight', k => esc(k.weight)], ['How often it changes', k => esc(k.changes)], ['What AI does', k => esc(k.ai)], ['CG starting examples', k => esc(k.ex)]];
    const col = {pull:'#007A6E', push:'#0B2E59', indiv:'#0A63B0'};
    return `<div class="cp"><div class="cp-hd"><div class="od-lbl">The joint brief</div><h2>How the Brief Changes by Kind of Journey</h2><p>As the decision moves from the person, to us, to the engine, the brief says less about content and more about rules.</p></div>
      <table class="bkt"><thead><tr><th></th>${BRIEF_KINDS.map(k => `<th style="background:${col[k.id]}">${esc(k.name)} <span>(${esc(k.sub)})</span><div>${esc(k.role)}</div></th>`).join('')}</tr></thead>
      <tbody>${rows.map(([l, fn]) => `<tr><td class="bkt-l">${l}</td>${BRIEF_KINDS.map(k => `<td>${fn(k)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <div class="bkt-ft"><b>Most of the brief effort sits in push journeys.</b> Pull briefs become reusable templates, and individualized briefs govern the engine rather than describe a journey.</div>
      <div class="cp-ft"><span class="small muted">Alpha proposal for discussion. Examples from the SteerCo 2 appendix. One journey can move from pull to push: the Summit starts with registration and continues with follow-up. Decision-engine ownership is to be confirmed.</span><button class="btn" data-act="closeModal">Done</button></div></div>`;
  }
};
ACT.openKinds = () => openModal('Kinds', {});
PAGES.brief = {
  w: 1440, journey: true, title: p => 'Brief · ' + J(p[0]).name,
  render(p){
    const j = J(p[0]); const b = brief(j.id);
    return header('setup') + `<div class="wrap" style="padding-top:24px">
      <a class="lnk green" href="#/setup/${j.id}">Set it up · step 1 · Define the brief</a>
      <div class="row between" style="align-items:flex-end;margin-top:4px"><div><h1 class="title" style="margin:0">Joint Brief</h1><div class="sub">One template for every journey, built on CG's 2026 brief. A light brief fills in only the fields marked for it.</div></div>
        <div class="row" style="gap:12px">${region('bmeta', () => `<span class="small muted" style="font-size:13px">${esc(teamName(S.aud))} · draft ${b.draft} · ${esc(b.status)} · ${b.savedAt ? 'saved ' + esc(b.savedAt) : 'not saved yet'}${briefDirty(b) ? ' · <b style="color:#C77B00">unsaved changes</b>' : ''}</span>`)}
          <button class="btn ghost lg" data-act="briefDoc" data-j="${j.id}">Download</button><button class="btn ghost lg" data-act="briefDiscard">Discard changes</button><button class="btn lg" data-act="briefSave">Save the brief</button></div></div>
      ${briefHeader(j, b)}
      ${kindStrip(b)}
      <div style="display:grid;grid-template-columns:250px 1fr;gap:20px;margin-top:18px;align-items:start">
        <div class="grid" style="position:sticky;top:12px">
          <div class="card" style="padding:16px">${region('bnav', () => briefNav(j, b))}</div>
          <div class="card grid" style="padding:16px;gap:10px"><div class="lbl">Details</div>
            <div class="field"><label>Workfront project</label><input class="in" data-bind="brief|${j.id}|wf" data-live="bmeta" placeholder="Paste the link" value="${esc(b.wf)}"></div></div>
          <div class="ainote">✦ The briefing agent can fill most fields from the kickoff notes. The audience team approves the brief.</div>
        </div>
        <div class="grid" style="gap:22px">${BRIEF_PARTS.map(pt => `<div class="bpart" id="part-${pt.n}"><div class="bpart-h"><span>${pt.n}</span>${esc(pt.t)}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${BRIEF_SECTIONS.filter(x => x.p === pt.n).map(x => briefSection(j, b, x)).join('')}</div></div>`).join('')}
          <div class="small muted" style="font-size:12px">Fields, owners and brief sizes are Alpha proposals to test at the onsite. "Central team" is a working label. Confirm consent and disclosure points with CG Compliance and Legal.</div>
        </div></div>
      <div class="row between" style="margin-top:22px;border-top:1px solid #D9DEE5;padding-top:16px"><span></span>
        <div class="row"><button class="btn chal lg" data-act="briefChal">Challenge who approves it</button><button class="btn lg" data-act="briefSaveBack">Save and back to Set it up</button></div></div></div>`;
  }
};
function briefDirty(b){ const cur = clone(Object.assign({}, b, {snap:null, savedAt:null, draft:0})); const old = clone(Object.assign({}, b.snap || {}, {snap:null, savedAt:null, draft:0})); return JSON.stringify(cur) !== JSON.stringify(old); }
function briefNav(j, b){
  const pr = briefProgress(b); const col = {done:'#1D6B4F', ai:'#1D6B4F', fill:'#C77B00', none:'#C9D1DC'};
  return `<div class="lbl" style="margin-bottom:8px">Parts and fields</div>${BRIEF_PARTS.map(pt => `<div class="bn-p">${pt.n} ${esc(pt.t)}</div>${BRIEF_SECTIONS.filter(x => x.p === pt.n).map(s => { const st = secStatus(b, s.k); return `<a data-act="briefJump" data-k="${s.k}" class="row" style="gap:10px;padding:4px 10px;border-radius:6px;font-size:13px;color:#1F2937;${st === 'none' ? 'opacity:.5' : ''}"><i style="width:7px;height:7px;border-radius:50%;background:${col[st]};flex:none"></i>${s.t}</a>`; }).join('')}`).join('')}
    <div class="progress" style="margin:12px 0 6px"><i style="width:${pr.need ? pr.done / pr.need * 100 : 0}%"></i></div><div class="small muted">${pr.done} of ${pr.need} done · ${pr.ai} AI draft${pr.ai === 1 ? '' : 's'} to review</div>`;
}
function briefSection(j, b, s){
  const st = secStatus(b, s.k); const need = briefNeed(b.kind, s);
  const head = () => `<div class="row between" style="align-items:flex-start"><div><span class="h3">${s.t}</span><div class="bq">${esc(s.q)}</div></div>${SEC_BADGE[secStatus(b, s.k)]}</div>`;
  const cls = st === 'ai' ? 'ai' : st === 'fill' ? 'fill' : st === 'none' ? 'none' : '';
  let body;
  if (st === 'none') body = `<div class="small muted" style="margin-top:8px">Not needed in a light brief.</div>`;
  else body = `<textarea class="ta" id="ta-${s.k}" style="margin-top:10px" rows="${need === 'short' ? 2 : 5}" placeholder="${need === 'short' ? 'A line or two' : ''}" data-bind="brief|${j.id}|sec.${s.k}.text" data-live="bmeta,bnav,bh-${s.k}">${esc(b.sec[s.k].text)}</textarea>
      ${st === 'ai' ? `<div class="row between" style="margin-top:8px"><span class="small" style="color:#1D6B4F">✦ Drafted by the briefing agent. Read it and keep or rewrite.</span><span class="row" style="gap:12px"><button class="lnk" style="color:#1D6B4F" data-act="briefKeep" data-k="${s.k}">Keep</button><button class="lnk" style="color:#1D6B4F" data-act="briefRewrite" data-k="${s.k}">Rewrite</button></span></div>` : ''}`;
  return `<div class="bsec ${cls}" id="sec-${s.k}">${region('bh-' + s.k, head)}${body}
    <div class="row between" style="margin-top:6px"><span class="bo">${ic('user', 11)} ${esc(s.o)}${need === 'short' ? ' · a line or two' : ''}</span>${st === 'done' || st === 'fill' ? `<button class="lnk" style="font-size:12px;color:#5B6472" data-act="briefMark" data-k="${s.k}">${st === 'done' ? 'Reopen' : 'Mark done'}</button>` : ''}</div></div>`;
}
BIND_HOOK.brief = (jid, p, val) => {
  const b = brief(jid); const m = p.match(/^sec\.(\w+)\.text$/);
  if (m) { const s = b.sec[m[1]]; if (!val.trim()) s.status = 'fill'; else if (s.status === 'fill' || s.status === 'ai') s.status = 'done'; }
};
const curB = () => brief(S.cur);
ACT.briefKind = t => { curB().kind = t.dataset.k; save(); rerender(); toast('Brief type: ' + briefKind(curB()).name + ' · ' + briefKind(curB()).size + ' brief'); };
ACT.briefJump = t => { const el = $('#sec-' + t.dataset.k); if (el) { el.scrollIntoView({behavior:'smooth', block:'center'}); el.style.boxShadow = '0 0 0 3px #7BD0E2'; setTimeout(() => el.style.boxShadow = '', 1200); const ta = $('textarea', el); if (ta) ta.focus({preventScroll:true}); } };
ACT.briefKeep = t => { curB().sec[t.dataset.k].status = 'done'; save(); rerender(); toast('AI draft kept'); };
ACT.briefRewrite = t => { const b = curB(); b.sec[t.dataset.k].text = ''; b.sec[t.dataset.k].status = 'fill'; save(); rerender(); const ta = $('#ta-' + t.dataset.k); if (ta) ta.focus(); };
ACT.briefMark = t => { const s = curB().sec[t.dataset.k]; s.status = s.status === 'done' ? 'fill' : 'done'; save(); rerender(); };
function briefSaveNow(){ const b = curB(); b.draft++; b.savedAt = now(); b.snap = clone(Object.assign({}, b, {snap:null})); const pr = briefProgress(b);
  record({screen:'Brief', what:'Joint brief · ' + J(S.cur).name, choice:`Saved draft ${b.draft} · ${briefKind(b).name} (${briefKind(b).size.toLowerCase()}) · ${pr.done} of ${pr.need} fields done · ${b.status}`, type:'Brief saved'}); }
ACT.briefSave = () => { briefSaveNow(); toast('Brief saved for your audience team'); rerender(); };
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
function spHead(s, title, intro, right){
  return `<div class="sp-hd"><div><div class="sp-k">Step ${s.n} of 6 · ${esc(teamName(S.aud))}</div><h2>${title}</h2>${intro ? `<p>${intro}</p>` : ''}</div><div class="sp-hr">${right}</div></div>`;
}
function qPanel(j, v, s){
  const meta = STEP_Q_META[s.n]; const qs = qStatus(j, v, s.n); const done = qs.filter(x => x.st === 'agreed').length;
  const head = spHead(s, esc(s.t), esc(meta.intro), `<div class="sp-prog"><b>${done}</b> of ${qs.length} agreed<span><i style="width:${qs.length ? done / qs.length * 100 : 0}%"></i></span></div>
    <button class="btn sm ${done === qs.length ? 'ghost' : ''}" data-act="qaAgreeAll" data-n="${s.n}">${done === qs.length ? '✓ All agreed' : 'Agree all ' + qs.length}</button>`);
  const rows = qs.map((x, i) => {
    const id = s.n + '.' + i;
    const stt = x.edited ? '<span class="sp-st ed">Edited by your team</span>' : x.st === 'agreed' ? '' : '<span class="sp-st">Proposed</span>';
    const main = x.editing
      ? `<textarea class="ta" style="min-height:84px;margin-top:8px" data-act-change="qaSet" data-id="${id}" data-f="a">${esc(x.a)}</textarea>`
      : `<div class="sp-a">${qMark(x.a)}</div>${x.open ? `<div class="sp-open"><b>Open question:</b> ${qMark(x.open)}</div>` : ''}`;
    const owner = x.editing
      ? `<label class="sp-ol">Decides</label><select class="sel" data-act-change="qaSet" data-id="${id}" data-f="dec">${[...new Set([x.dec, ...DECIDERS])].map(d => `<option ${d === x.dec ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select>
         <label class="sp-ol" style="margin-top:8px">Informed · separate with commas</label><input class="in" data-act-change="qaSet" data-id="${id}" data-f="inf" value="${esc(x.inf)}">`
      : `<div class="sp-ol">Decides</div><div class="sp-ov">${esc(x.dec)}</div><div class="sp-ol" style="margin-top:8px">Informed</div><div class="sp-ov light">${esc(x.inf.split(/,\s*/).filter(Boolean).join(', ') || '—')}</div>`;
    const acts = x.editing
      ? `<button class="btn sm" data-act="qaDone" data-id="${id}">Save</button>${x.edited ? `<button class="lnk" data-act="qaReset" data-id="${id}">Back to proposal</button>` : ''}`
      : `<button class="btn sm ${x.st === 'agreed' ? 'agree on' : ''}" data-act="qaAgree" data-id="${id}">${x.st === 'agreed' ? '✓ Agreed' : 'Agree'}</button><button class="btn sm ghost" data-act="qaEdit" data-id="${id}">Edit</button>`;
    return `<div class="sp-row ${x.st === 'agreed' ? 'ok' : x.edited ? 'ed' : ''}"><div class="sp-n">${String(i + 1).padStart(2, '0')}</div>
      <div><div class="sp-q">${esc(x.q)}</div>${main}</div>
      <div class="sp-own">${owner}</div>
      <div class="sp-act">${stt}<div class="sp-btns">${acts}</div></div></div>`;
  }).join('');
  const foot = `<div class="sp-ft"><div class="sp-ai"><b>✦ ${esc(meta.ai[0])}</b> ${esc(meta.ai[1])}</div>
    <div class="sp-meta"><span>${ic('shield', 12)} ${esc(meta.comp)}</span><span>Proposed owners from ${esc(meta.src)}.</span>${s.see ? `<a class="lnk" style="margin-left:auto" data-see="${s.see}">See an example</a>` : ''}</div></div>`;
  return `<div class="sp">${head}<div class="sp-cols"><span></span><span>Question and our proposed answer</span><span>Owner</span><span></span></div>${rows}${foot}</div>`;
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
