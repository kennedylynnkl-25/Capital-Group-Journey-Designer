/* MAP Journey Designer · shared database sync (Supabase REST, no library needed)
   Each answer lives at a path such as ["raci","Advisor","r1-5"]. When this laptop saves,
   the paths that changed are sent as events. Every few seconds the laptop reads the events
   other tables sent and applies them, so all tables see each other's answers. */

const SYNC = (() => {
  const META_KEY = 'mapjd-sync-v1';
  const CFG = (typeof MAPJD_CONFIG !== 'undefined' && MAPJD_CONFIG) || {};
  const qs = new URLSearchParams(location.search);
  let meta; try { meta = JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { meta = {}; }
  if (!meta.client) meta.client = 'c' + Math.random().toString(36).slice(2, 10);
  const conf = {
    url: (qs.get('sb') || meta.url || CFG.supabaseUrl || '').replace(/\/+$/, ''),
    key: qs.get('key') || meta.key || CFG.supabaseAnonKey || '',
    room: (qs.get('room') || meta.room || CFG.room || '').trim()
  };
  const st = {status: 'off', err: '', seen: {}, lastFrom: null, timer: null, push: null, busy: false, pendingRender: false, count: 0};
  let snap = null;

  /* ----- paths ----- */
  const DEPTH = {raci: 2, ov: 2, forum: 1, briefs: 1, agents: 1, custom: 1, hub: 1};
  const LISTS = ['dec', 'parking'];
  function flat(){
    const out = {};
    Object.keys(DEPTH).forEach(root => {
      const o = S[root] || {};
      if (DEPTH[root] === 1) Object.keys(o).forEach(k => { if (o[k] !== undefined) out[JSON.stringify([root, k])] = JSON.stringify(o[k]); });
      else Object.keys(o).forEach(a => Object.keys(o[a] || {}).forEach(k => { if (o[a][k] !== undefined) out[JSON.stringify([root, a, k])] = JSON.stringify(o[a][k]); }));
    });
    LISTS.forEach(root => (S[root] || []).forEach(it => { if (it && it.id) out[JSON.stringify([root, it.id])] = JSON.stringify(it); }));
    return out;
  }
  function applyPath(path, value){
    let p; try { p = JSON.parse(path); } catch (e) { return; }
    const root = p[0];
    if (LISTS.includes(root)) {
      const list = S[root] = S[root] || [];
      const i = list.findIndex(x => x && x.id === p[1]);
      if (value == null) { if (i >= 0) list.splice(i, 1); return; }
      if (i >= 0) { list[i] = value; return; }
      const ms = value.ms || 0;
      let at = list.findIndex(x => (x.ms || 0) < ms);
      if (at < 0) at = list.length;
      list.splice(at, 0, value);
      return;
    }
    if (!DEPTH[root]) return;
    S[root] = S[root] || {};
    let o = S[root];
    if (DEPTH[root] === 2) { o = o[p[1]] = o[p[1]] || {}; p = [root, p[1], p[2]]; }
    const k = p[p.length - 1];
    if (value == null) delete o[k]; else o[k] = value;
  }
  function emptyShared(){
    S.raci = {}; S.ov = {}; AUDS.forEach(a => { S.raci[a] = {}; S.ov[a] = {}; });
    S.forum = {}; S.briefs = {}; S.agents = {}; S.custom = {}; S.hub = {}; S.dec = []; S.parking = [];
  }

  /* ----- persistence of sync bookmark ----- */
  function keep(){
    try { localStorage.setItem(META_KEY, JSON.stringify({client: meta.client, url: conf.url, key: conf.key, room: conf.room, seq: meta.seq || 0, snapRoom: meta.snapRoom, snap})); } catch (e) {}
  }

  /* ----- REST ----- */
  const H = () => ({apikey: conf.key, Authorization: 'Bearer ' + conf.key, 'Content-Type': 'application/json'});
  async function fetchSince(seq){
    const rows = [];
    for (;;) {
      const u = `${conf.url}/rest/v1/mapjd_events?select=id,path,value,by_table,client,created_at&room=eq.${encodeURIComponent(conf.room)}&id=gt.${seq}&order=id.asc&limit=1000`;
      const r = await fetch(u, {headers: H()});
      if (!r.ok) throw new Error('read ' + r.status + ' ' + (await r.text()).slice(0, 160));
      const page = await r.json();
      rows.push(...page);
      if (page.length < 1000) return rows;
      seq = page[page.length - 1].id;
    }
  }
  async function send(rows){
    for (let i = 0; i < rows.length; i += 500) {
      const r = await fetch(`${conf.url}/rest/v1/mapjd_events`, {method: 'POST', headers: Object.assign(H(), {Prefer: 'return=minimal'}), body: JSON.stringify(rows.slice(i, i + 500))});
      if (!r.ok) throw new Error('write ' + r.status + ' ' + (await r.text()).slice(0, 160));
    }
  }

  /* ----- cycle ----- */
  function diff(){
    const cur = flat(); const rows = [];
    Object.keys(cur).forEach(p => { if (snap[p] !== cur[p]) rows.push({p, v: cur[p]}); });
    Object.keys(snap).forEach(p => { if (!(p in cur)) rows.push({p, v: null}); });
    return {cur, rows};
  }
  async function pushNow(){
    if (!snap) return;
    const {rows} = diff();
    if (!rows.length) return;
    await send(rows.map(x => ({room: conf.room, path: x.p, value: x.v == null ? null : JSON.parse(x.v), by_table: S.aud, client: meta.client})));
    rows.forEach(x => { if (x.v == null) delete snap[x.p]; else snap[x.p] = x.v; });
    keep();
  }
  function applyRows(rows, includeOwn){
    let n = 0;
    rows.forEach(r => {
      meta.seq = Math.max(meta.seq || 0, r.id);
      if (r.by_table) { st.seen[r.by_table] = r.created_at; st.lastFrom = r; }
      if (!includeOwn && r.client === meta.client) return;
      applyPath(r.path, r.value);
      if (r.value == null) delete snap[r.path]; else snap[r.path] = JSON.stringify(r.value);
      n++;
    });
    return n;
  }
  async function cycle(){
    if (st.busy || !active()) return;
    st.busy = true;
    try {
      await pushNow();
      const rows = await fetchSince(meta.seq || 0);
      const n = applyRows(rows, false);
      keep();
      if (n) { saveLocal(); st.count += n; remoteRender(); }
      setStatus('live');
    } catch (e) { st.err = String(e.message || e); setStatus('error'); }
    finally { st.busy = false; }
  }
  async function join(){
    setStatus('connecting');
    try {
      if (meta.snapRoom !== roomId() || !meta.snap) { meta.seq = 0; snap = null; } else snap = meta.snap;
      if (!snap) {
        const rows = await fetchSince(0);
        if (rows.length) {
          emptyShared(); snap = {};
          applyRows(rows, true);
          saveLocal(); rerenderAll();
          toast('Joined ' + conf.room + '. Showing every table\'s answers.');
        } else {
          snap = {}; // empty room: this laptop's answers start it
          toast('Started shared session ' + conf.room + '.');
        }
        meta.snapRoom = roomId();
      }
      keep();
      await cycle();
      clearInterval(st.timer); st.timer = setInterval(cycle, 2500);
    } catch (e) { st.err = String(e.message || e); setStatus('error'); clearInterval(st.timer); st.timer = setInterval(() => { if (!snap) join(); else cycle(); }, 8000); }
  }

  /* ----- rendering ----- */
  const typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  function rerenderAll(){ if (typeof rerender === 'function') rerender(); if (typeof rerenderModal === 'function' && MODAL && MODAL.name !== 'Sync') rerenderModal(); }
  function remoteRender(){
    if (typing() || (typeof CH !== 'undefined' && CH)) { st.pendingRender = true; return; }
    st.pendingRender = false; const pg = typeof R !== 'undefined' && R && PAGES[R.name]; if (pg && pg.live) { pg.live(); if (typeof rerenderModal === 'function' && MODAL && MODAL.name !== 'Sync') rerenderModal(); } else rerenderAll();
  }
  document.addEventListener('focusout', () => setTimeout(() => { if (st.pendingRender && !typing() && !(typeof CH !== 'undefined' && CH)) remoteRender(); }, 50));
  setInterval(() => { if (st.pendingRender && !typing() && !(typeof CH !== 'undefined' && CH)) remoteRender(); }, 1500);

  function saveLocal(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  const roomId = () => conf.url + '|' + conf.room;
  const configured = () => !!(conf.url && conf.key && conf.room);
  const active = () => configured() && snap !== null;
  function setStatus(s){ st.status = s; paint(); if (MODAL && MODAL.name === 'Sync') rerenderModal(); }
  function label(){
    if (!configured()) return 'Not shared';
    return {connecting: 'Connecting', live: 'Live · ' + conf.room, error: 'Offline · retrying'}[st.status] || 'Not shared';
  }
  function short(){ if (!configured()) return 'Share'; return {connecting: 'Connecting', live: 'Live', error: 'Offline'}[st.status] || 'Share'; }
  function pill(){ return `<button class="hbtn syncpill" data-modal="Sync" data-sync title="${esc(label())}"><span class="sdot ${configured() ? st.status : 'off'}"></span><span data-sync-l>${esc(short())}</span></button>`; }
  function paint(){ $$('[data-sync]').forEach(b => { b.querySelector('.sdot').className = 'sdot ' + (configured() ? st.status : 'off'); b.querySelector('[data-sync-l]').textContent = short(); b.title = label(); }); }

  /* called by save() */
  function changed(){ if (!active()) return; clearTimeout(st.push); st.push = setTimeout(() => { if (!st.busy) { st.busy = true; pushNow().then(() => setStatus('live'), e => { st.err = String(e.message || e); setStatus('error'); }).finally(() => st.busy = false); } else st.push = setTimeout(changed, 400); }, 500); }

  function connect(url, key, room){
    conf.url = (url || '').trim().replace(/\/+$/, ''); conf.key = (key || '').trim(); conf.room = (room || '').trim();
    clearInterval(st.timer); snap = null; st.seen = {}; st.lastFrom = null; keep();
    if (configured()) join(); else setStatus('off');
  }
  function disconnect(){ clearInterval(st.timer); snap = null; conf.room = ''; meta.snap = null; meta.snapRoom = null; keep(); setStatus('off'); }
  function invite(){
    const u = new URL(location.href.split('#')[0]);
    u.search = ''; u.searchParams.set('room', conf.room);
    if (conf.url !== (CFG.supabaseUrl || '').replace(/\/+$/, '') || conf.key !== CFG.supabaseAnonKey) { u.searchParams.set('sb', conf.url); u.searchParams.set('key', conf.key); }
    return u.toString() + location.hash;
  }
  function start(){ if (configured()) join(); }

  return {changed, connect, disconnect, start, pill, invite, conf, st, configured, active, label, cycle, fromConfig: () => !!(CFG.supabaseUrl && CFG.supabaseAnonKey)};
})();

/* ----- Shared session window ----- */
MODALS.Sync = {
  w: 640,
  render(){
    const c = SYNC.conf, st = SYNC.st; const live = SYNC.active() && st.status === 'live';
    const seen = Object.entries(st.seen).sort((a, b) => a[0].localeCompare(b[0]));
    return `<div style="padding:28px 30px"><div class="eyebrow">SEE EVERY TABLE</div>
      <div style="font-size:26px;font-weight:700;color:#0B2E59;margin:6px 0 4px">Shared Session</div><div class="small muted" style="font-size:14px">See every table's answers.</div>
      <p class="small muted" style="font-size:14px;line-height:21px">Tables that join the same workshop code share one set of answers. Your table's challenges, overlap answers, briefs and decisions appear on the other laptops within a few seconds, and theirs appear here. Answers are saved under the audience team for the journey you are working on.</p>
      <div class="card" style="margin-top:14px;display:flex;align-items:center;gap:10px"><span class="sdot ${SYNC.configured() ? st.status : 'off'}" style="width:10px;height:10px"></span><b style="font-size:14px">${esc(SYNC.label())}</b>
        ${st.status === 'error' && st.err ? `<span class="small" style="color:#B42318;margin-left:6px">${esc(st.err)}</span>` : ''}
        ${live ? `<button class="btn sm ghost" style="margin-left:auto" data-act="syncCopy">Copy invite link</button>` : ''}</div>
      ${seen.length ? `<div class="small muted" style="margin-top:8px;font-size:13px">Tables seen in this session: ${seen.map(([t, at]) => `<b>${esc(t)}</b> (last change ${esc(new Date(at).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'}))})`).join(' · ')}</div>` : ''}
      <label class="small" style="display:block;margin-top:16px;font-weight:600">Workshop code</label>
      <input class="in" id="syncRoom" value="${esc(c.room)}" placeholder="e.g. map-day1" style="width:100%;margin-top:4px">
      ${SYNC.fromConfig() ? '' : `<label class="small" style="display:block;margin-top:12px;font-weight:600">Supabase project URL</label>
      <input class="in" id="syncUrl" value="${esc(c.url)}" placeholder="https://yourproject.supabase.co" style="width:100%;margin-top:4px">
      <label class="small" style="display:block;margin-top:12px;font-weight:600">Supabase anon key</label>
      <input class="in" id="syncKey" value="${esc(c.key)}" placeholder="the public anon key" style="width:100%;margin-top:4px">`}
      <p class="small muted" style="margin-top:10px;font-size:12px;line-height:18px">Joining a code that already has answers replaces what is on this laptop with the shared answers. Starting a new code shares this laptop's answers as the starting point.</p>
      <div class="row" style="gap:8px;margin-top:14px;justify-content:flex-end">
        ${SYNC.active() ? `<button class="btn sm ghost" data-act="syncOff">Stop sharing on this laptop</button>` : ''}
        <button class="btn sm" data-act="syncJoin">${SYNC.active() ? 'Switch code' : 'Join'}</button></div></div>`;
  }
};
ACT.syncJoin = () => {
  const room = ($('#syncRoom') || {}).value || '';
  const url = $('#syncUrl') ? $('#syncUrl').value : SYNC.conf.url; const key = $('#syncKey') ? $('#syncKey').value : SYNC.conf.key;
  if (!room.trim()) { toast('Enter a workshop code'); return; }
  if (!url.trim() || !key.trim()) { toast('Enter the Supabase URL and anon key'); return; }
  SYNC.connect(url, key, room);
};
ACT.syncOff = () => { SYNC.disconnect(); toast('This laptop is no longer sharing. Answers stay saved here.'); };
ACT.syncCopy = () => { const l = SYNC.invite(); (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => toast('Invite link copied'), () => prompt('Copy this link', l)); };
