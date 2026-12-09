/* Alpha Marketing Hub prototype. Plain JavaScript, no build step.
   Tool names are chosen per role on the Settings page. LIVE: set window.HUB_LIVE_ENDPOINT to a server
   function that answers {question} to make "Ask the hub" live. Everything else is scripted. */
(function () {
  var page = document.body.getAttribute('data-page');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var qs = function (k) { var m = new RegExp('[?&]' + k + '=([^&#]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : null; };
  var wire = function (el, fn) { if (!el) return; el.setAttribute('data-wired', '1'); el.addEventListener('click', function (e) { e.preventDefault(); fn(e, el); }); };

  /* toast */
  var toastEl = document.createElement('div'); toastEl.className = 'hub-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl);
  var toastT; function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 3200); }

  /* tool names: one per role, chosen in Settings and kept in this browser */
  var DEFAULTS = ['RT-CDP', 'Workfront', 'AEM', 'AJO', 'Seismic', 'Salesforce', 'Caspian'], tools = {};
  try { tools = JSON.parse(store.get('hubtools') || '{}') || {}; } catch (e) { tools = {}; }
  var swapOn = DEFAULTS.some(function (d) { return tools[d] && tools[d] !== d; });
  var swapRe = new RegExp('\\b(' + DEFAULTS.join('|') + ')\\b', 'g');
  function swapText(t) { return t.replace(swapRe, function (m) { return tools[m] || m; }); }
  function swapIn(root) {
    if (!swapOn || !root) return;
    if (root.nodeType === 3) { if (!(root.parentNode && root.parentNode.closest && root.parentNode.closest('[data-noswap]'))) { var t0 = swapText(root.nodeValue); if (t0 !== root.nodeValue) root.nodeValue = t0; } return; }
    if (root.nodeType !== 1) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { if (!(n.parentNode.closest && n.parentNode.closest('[data-noswap]'))) list.push(n); }
    list.forEach(function (n) { var t = swapText(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; });
    $$('[data-say],[aria-label],[placeholder]', root).forEach(function (el) { ['data-say', 'aria-label', 'placeholder'].forEach(function (k) { var v = el.getAttribute(k); if (v) { var s = swapText(v); if (s !== v) el.setAttribute(k, s); } }); });
  }
  /* segmented controls and chips: press one, release its siblings */
  function press(btn) {
    $$('button[aria-pressed]', btn.parentNode).forEach(function (b) {
      var on = b === btn, chip = parseInt(b.style.borderRadius, 10) >= 20;
      b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.background = on ? '#00294B' : '#FFFFFF'; b.style.color = on ? '#FFFFFF' : '#262626'; b.style.fontWeight = on ? '600' : '400';
      if (chip) b.style.borderColor = on ? '#00294B' : '#D9D9D9';
    });
  }
  var segHandlers = [];
  $$('button[aria-pressed]').forEach(function (b) { wire(b, function () { press(b); segHandlers.forEach(function (h) { h(b); }); }); });

  /* ---------- settings: a tool per role ---------- */
  if (page === 'settings') {
    $$('select.toolsel').forEach(function (s) {
      var role = s.getAttribute('data-role'); s.value = tools[role] || role;
      s.addEventListener('change', function () { tools[role] = s.value; store.set('hubtools', JSON.stringify(tools)); location.reload(); });
    });
    var wm = tools.Workfront, tn = $('#toolnote');
    if (tn && (wm === 'Smartsheet' || wm === 'Airtable')) { tn.setAttribute('data-noswap', ''); tn.textContent = wm + ' has no program hierarchy of its own, so the hub keeps the register of identifiers that ties programs, projects and deliverables together.'; tn.hidden = false; }
  }

  /* ---------- home: measure, breakdown, month drill ---------- */
  if (page === 'index') {
    var st = { m: 'Engaged', b: 'type', month: null, risk: false, type: null, aud: null };
    var MONTHS = ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027'];
    var ACTS = window.HUB_ACTS || [], COUNT = window.HUB_COUNT || [];
    var ICON = { 'Off track': '<path d="M6 1 L11.5 11 H0.5 Z" fill="#B42573"></path>', 'Watch': '<circle cx="6" cy="6" r="4.6" fill="#FFC000" stroke="#262626" stroke-width="1.4"></circle>', 'On track': '<circle cx="6" cy="6" r="4.6" fill="#FFFFFF" stroke="#BEB7B3" stroke-width="1.4"></circle>' };
    var ORD = { 'Off track': 0, 'Watch': 1, 'On track': 2 };
    function showVariant() { $$('.variant').forEach(function (v) { v.hidden = v.getAttribute('data-v') !== st.m + '-' + st.b; }); mark(); }
    function mark() {
      $$('.variant').forEach(function (v) {
        $$('svg', v).forEach(function (svg) {
          var g = $('.selmark', svg); if (!g) return; g.innerHTML = '';
          $$('.ml', svg).forEach(function (t) { var on = +t.getAttribute('data-m') === st.month; t.setAttribute('font-weight', on ? '700' : '400'); t.setAttribute('fill', on ? '#262626' : '#595959'); });
          if (st.month == null) return;
          var c = $('.mcol[data-m="' + st.month + '"]', svg); if (!c) return;
          var x = c.getAttribute('data-x'), y = +c.getAttribute('data-y'), big = svg.viewBox.baseVal.width > 500;
          g.innerHTML = '<line x1="' + x + '" x2="' + x + '" y1="' + c.getAttribute('data-t') + '" y2="' + c.getAttribute('data-h') + '" stroke="#00294B" stroke-width="2"></line>' + (y > 0 ? '<circle cx="' + x + '" cy="' + y + '" r="' + (big ? 5 : 3.5) + '" fill="#FFFFFF" stroke="#00294B" stroke-width="2"></circle>' : '');
        });
      });
    }
    function hs(h) { return '<span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">' + ICON[h] + '</svg>' + h + '</span>'; }
    function chip(label, on, attr) { return '<button type="button" ' + attr + ' aria-pressed="' + on + '" style="min-height:44px;padding:0 12px;border:1px solid ' + (on ? '#00294B' : '#BEB7B3') + ';border-radius:999px;background:' + (on ? '#00294B' : '#FFFFFF') + ';color:' + (on ? '#FFFFFF' : '#262626') + ';font:inherit;font-size:12px;cursor:pointer">' + label + '</button>'; }
    function drill() {
      var d = $('#drill'), m = st.month; if (m == null) { d.innerHTML = ''; return; }
      var now = m === 10, all = ACTS.filter(function (a) { return a[3] <= m && a[4] >= m; }).map(function (a) { return now ? a : a.slice(0, 5).concat(['On track', '', m > 10 ? 'Planned' : '', a[8]]); });
      var na = all.filter(function (a) { return a[5] !== 'On track'; }).length;
      var L = all.filter(function (a) { return (!st.type || a[1] === st.type) && (!st.aud || a[2] === st.aud) && (!st.risk || a[5] !== 'On track'); }).sort(function (a, b) { return ORD[a[5]] - ORD[b[5]]; });
      var types = ['Campaign', 'Always-on', 'Micro', 'Sales play'], auds = ['Wirehouse', 'RIA', 'Institutional', 'PCS clients'];
      var td = 'padding:11px 0;border-bottom:1px solid #D9D9D9;font-size:14px', th = 'text-align:left;font-size:12px;font-weight:600;color:#595959;padding:0 0 8px;border-bottom:1px solid #D9D9D9';
      var h = '<div class="drillfade" style="border-top:1px solid #D9D9D9;margin-top:16px"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0 8px;border-bottom:1px solid #D9D9D9;margin-bottom:12px"><div style="font-size:13px;color:#595959"><a href="#" data-close>All months</a> &rsaquo; <span style="font-weight:700;color:#262626">' + MONTHS[m] + '</span></div><a href="#" data-close style="display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid #BEB7B3;border-radius:6px;font-size:13px;text-decoration:none;color:#262626">Close</a></div>';
      h += '<p style="font-size:16px;line-height:24px;font-weight:700;margin:0 0 12px">' + COUNT[m] + ' activations ' + (m > 10 ? 'planned' : 'live') + ' in ' + MONTHS[m] + '.' + (now ? ' ' + na + ' need attention.' : '') + ' Showing ' + L.length + '.</p><div style="display:flex;flex-wrap:wrap;gap:10px 28px;align-items:center;margin-bottom:12px">' + '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span style="font-size:12px;font-weight:600;color:#595959;margin-right:4px">Type</span>';
      types.forEach(function (t) { h += chip(t === 'Always-on' ? 'Always-on journeys' : t === 'Micro' ? 'Micro journeys' : t + 's', st.type === t, 'data-ft="' + t + '"'); });
      h += '</div>' + '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span style="font-size:12px;font-weight:600;color:#595959;margin-right:4px">Audience</span>';
      auds.forEach(function (t) { h += chip(t, st.aud === t, 'data-fa="' + t + '"'); });
      h += '</div>';
      if (now) h += '<div style="margin-left:auto">' + chip('Needs attention ' + na, st.risk, 'data-fr="1"') + '</div>';
      h += '</div><div style="overflow-x:auto"><table style="width:100%;min-width:820px;border-collapse:collapse"><thead><tr><th style="' + th + '">Health</th><th style="' + th + '">Activation</th><th style="' + th + '">Type</th><th style="' + th + '">Audience</th><th style="' + th + ';text-align:right">Engaged this month</th><th style="' + th + ';padding-left:24px">Run</th><th style="' + th + ';text-align:right">vs plan</th></tr></thead><tbody>';
      L.forEach(function (a) {
        h += '<tr><td style="' + td + '">' + hs(a[5]) + '</td><td style="' + td + '"><a href="' + a[8] + '" style="font-weight:600;text-decoration:none">' + a[0] + '</a></td><td style="' + td + '">' + a[1] + '</td><td style="' + td + '">' + a[2] + '</td><td style="' + td + ';text-align:right;font-variant-numeric:tabular-nums">' + a[6] + '</td><td style="' + td + ';padding-left:24px"><div style="position:relative;height:8px;background:#F2F2F2;border-radius:2px;min-width:110px"><i style="position:absolute;top:0;height:8px;left:' + (a[3] / 15 * 100) + '%;width:' + ((a[4] - a[3] + 1) / 15 * 100) + '%;background:#BEB7B3;border-radius:2px"></i><i style="position:absolute;top:-4px;left:' + ((m + 0.5) / 15 * 100) + '%;width:2px;height:16px;background:#262626"></i></div></td><td style="' + td + ';text-align:right;font-weight:600">' + a[7] + '</td></tr>';
      });
      if (!L.length) h += '<tr><td colspan="7" style="' + td + ';color:#595959">Nothing matches these filters.</td></tr>';
      d.innerHTML = h + '</tbody></table></div></div>';
      $$('[data-close]', d).forEach(function (b) { wire(b, function () { st.month = null; st.risk = false; st.type = st.aud = null; drill(); mark(); }); });
      $$('[data-ft]', d).forEach(function (b) { wire(b, function () { var v = b.getAttribute('data-ft'); st.type = st.type === v ? null : v; drill(); }); });
      $$('[data-fa]', d).forEach(function (b) { wire(b, function () { var v = b.getAttribute('data-fa'); st.aud = st.aud === v ? null : v; drill(); }); });
      $$('[data-fr]', d).forEach(function (b) { wire(b, function () { st.risk = !st.risk; drill(); }); });
    }
    function open(m, risk) { st.month = m; st.risk = !!risk; st.type = st.aud = null; var hint = $('#monthhint'); if (hint) hint.hidden = true; mark(); drill(); var d = $('#drill'); if (d.scrollIntoView) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    segHandlers.push(function (b) {
      var g = b.parentNode.getAttribute('data-group'), t = b.textContent;
      if (g === 'measure') st.m = t; if (g === 'breakdown') st.b = t === 'By type' ? 'type' : 'aud';
      if (g) showVariant();
    });
    $$('.mcol').forEach(function (c) { wire(c, function () { open(+c.getAttribute('data-m')); }); });
    $$('a[href^="index.html#month"]').forEach(function (a) { wire(a, function () { open(10, true); }); });
    if (/month=(\d+)/.test(location.hash)) open(+RegExp.$1, /Show/.test(''));
  }

  /* ---------- calendar: lenses and tile drill ---------- */
  if (page === 'calendar') {
    var CIDX = {}; (window.HUB_CONTENT || []).forEach(function (it) { CIDX[it[0]] = it[10]; });
    function itemHref(n, fam, act, status, when) { return CIDX[n] || 'item.html?n=' + encodeURIComponent(n) + '&f=' + encodeURIComponent(fam) + '&a=' + encodeURIComponent(act) + '&s=' + encodeURIComponent(status) + '&d=' + encodeURIComponent(when); }
    var ACTHREF = {}; (window.HUB_ACTS || []).forEach(function (a) { ACTHREF[a[0]] = a[8]; });
    var GM = ['November', 'December', 'January', 'February'], SHORT = ['Nov', 'Dec', 'Jan', 'Feb'];
    var POOL = [['Active ETF follow-up', 'Email', 'Active ETF Suite Launch'], ['Capital Ideas 2027 Outlook webinar invitation', 'Email', 'Capital Ideas 2027 Outlook'], ['Where active ETFs earn a place in your models', 'One-pager', 'Schedule a Meeting'], ['Which sleeve is hardest to fill?', 'Email', 'Schedule a Meeting'], ['Active management series, next article', 'Article', 'Active Management Series'], ['Active ETF advisor webinar', 'Webinar', 'Active ETF Suite Launch'], ['Year-end tax note', 'Email', 'Fixed Income Topic Nurture'], ['Active ETF podcast episode', 'Podcast', 'Active ETF Suite Launch'], ['Fixed income talking points', 'Sales material', 'Sales-led advisor follow-up'], ['Private markets case study', 'Article', 'Private Markets Access'], ['Quarterly consultant update', 'Report', 'Global Summit Follow-Up'], ['Model portfolio series kick-off', 'Email', 'Model Portfolio Series, Q1']];
    var STAT = [['Went out', 'Scheduled, approved'], ['Approved', 'Approved', 'In review', 'Approved', 'In production'], ['In production', 'Briefed', 'In review', 'Briefed'], ['Briefed', 'Briefed', 'In production']];
    segHandlers.push(function (b) { var t = b.textContent, L = $$('.lens'); if (L.some(function (l) { return l.getAttribute('data-lens') === t; })) { L.forEach(function (l) { l.hidden = l.getAttribute('data-lens') !== t; }); $('#caldrill').innerHTML = ''; $$('.tile').forEach(function (x) { x.removeAttribute('aria-current'); }); } });
    var cv = { a: 'Everyone', p: 'All' }, auto = false;
    var AMAP = { 'Wirehouse advisors': 'Wirehouse', 'RIAs': 'RIA', 'Institutions and consultants': 'Institutional', 'PCS clients': 'PCS clients' }, PMAP = { 'Active ETFs': 'Active ETFs', 'SMAs': 'SMAs', 'Model portfolios with RIAs': 'Model portfolios' };
    function showChart() { $$('.cvar').forEach(function (v) { v.hidden = !(v.getAttribute('data-a') === cv.a && v.getAttribute('data-p') === cv.p); }); }
    function setSeg(group, label) { $$('.seg[data-group="' + group + '"] button').forEach(function (b) { if (b.textContent === label) press(b); }); }
    segHandlers.push(function (b) { var g = b.parentNode.getAttribute('data-group'); if (g === 'caud') cv.a = b.textContent; else if (g === 'cpri') cv.p = b.textContent; else return; showChart(); });
    $$('.tile').forEach(function (tile, ti) {
      wire(tile, function () {
        if (!auto) { var lens = tile.closest('.lens').getAttribute('data-lens'), r = tile.getAttribute('data-row'); if (lens === 'Audience' && AMAP[r]) { cv.a = AMAP[r]; setSeg('caud', cv.a); showChart(); } if (lens === 'Growth priority' && PMAP[r]) { cv.p = PMAP[r]; setSeg('cpri', cv.p); showChart(); } }
        $$('.tile').forEach(function (x) { x.removeAttribute('aria-current'); }); tile.setAttribute('aria-current', 'true');
        var row = tile.getAttribute('data-row'), mi = +tile.getAttribute('data-mi'), n = +tile.getAttribute('data-n'), flag = tile.getAttribute('data-flag');
        var td = 'padding:11px 16px 11px 0;border-bottom:1px solid #D9D9D9;font-size:14px', th = 'text-align:left;font-size:12px;font-weight:600;color:#595959;padding:0 0 8px;border-bottom:1px solid #D9D9D9';
        var note = flag === 'cap' ? ' That is ' + (n - 8) + ' more than the proposed contact cap of 8.' : flag === 'appr' ? ' One is scheduled before it is approved.' : flag === 'gap' ? ' This priority is under-served and little is planned.' : '';
        var h = '<div class="drillfade" style="border-top:1px solid #D9D9D9;margin-top:20px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:12px 0 8px;border-bottom:1px solid #D9D9D9;margin-bottom:12px"><div style="font-size:13px;color:#595959">Calendar &rsaquo; ' + row + ' &rsaquo; <span style="font-weight:700;color:#262626">' + GM[mi] + '</span></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a href="#" data-self style="display:inline-flex;align-items:center;min-height:44px;padding:0 14px;box-sizing:border-box;border:1px solid #BEB7B3;border-radius:8px;font-size:13px;font-weight:600;text-decoration:none;color:#262626">Move dates yourself</a><a href="#" data-agent style="display:inline-flex;align-items:center;min-height:44px;padding:0 16px;box-sizing:border-box;border-radius:8px;background:#005F9E;color:#FFFFFF;font-size:13px;font-weight:600;text-decoration:none">Ask the Rules check agent to propose a sequence</a><a href="#" data-close style="display:inline-flex;align-items:center;min-height:44px;padding:0 14px;box-sizing:border-box;border:1px solid #BEB7B3;border-radius:8px;font-size:13px;text-decoration:none;color:#262626">Close</a></div></div>';
        h += '<p style="font-size:16px;line-height:24px;font-weight:700;margin:0 0 12px">' + n + ' deliverable' + (n === 1 ? '' : 's') + (mi === 0 ? ' go out in ' : ' planned for ') + GM[mi] + ' for ' + row + '.' + note + '</p><div id="seq"></div><div style="overflow-x:auto"><table style="width:100%;min-width:820px;border-collapse:collapse"><thead><tr><th style="' + th + '">Day</th><th style="' + th + '">Deliverable</th><th style="' + th + '">Format</th><th style="' + th + '">Activation</th><th style="' + th + '">Status</th></tr></thead><tbody>';
        for (var i = 0; i < n; i++) {
          var p = POOL[(i + ti) % POOL.length], day = Math.max(1, Math.round((i + 1) * 28 / (n + 1))), s = mi === 0 ? (day <= 20 ? 'Went out' : 'Scheduled, approved') : STAT[mi][i % STAT[mi].length], bad = flag === 'appr' && i === n - 1;
          if (bad) s = 'Scheduled, not approved';
          h += '<tr><td style="' + td + ';font-weight:700;color:#595959;white-space:nowrap">' + SHORT[mi] + ' ' + day + '</td><td style="' + td + '"><a href="' + itemHref(p[0], p[1], p[2], s, SHORT[mi] + ' ' + day) + '" style="font-weight:600;text-decoration:none">' + p[0] + '</a></td><td style="' + td + '">' + p[1] + '</td><td style="' + td + '"><a href="' + (ACTHREF[p[2]] || 'activation.html') + '" style="text-decoration:none">' + p[2] + '</a></td><td style="' + td + ';font-weight:600;color:' + (bad ? '#B42573' : '#262626') + '">' + s + '</td></tr>';
        }
        var d = $('#caldrill'); d.innerHTML = h + '</tbody></table></div></div>';
        wire($('[data-close]', d), function () { d.innerHTML = ''; tile.removeAttribute('aria-current'); });
        wire($('[data-self]', d), function () { toast('Opens these deliverables in Workfront, where their dates are kept.'); });
        wire($('[data-agent]', d), function (e, btn) {
          btn.textContent = 'Working'; setTimeout(function () {
            btn.textContent = 'Ask the Rules check agent to propose a sequence';
            $('#seq', d).innerHTML = '<div class="drillfade" style="border:1px solid #005F9E;border-radius:10px;padding:14px 16px;margin-bottom:14px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><div style="flex:1 1 380px;font-size:14px;line-height:21px"><b>The Rules check agent proposes</b> moving the two lowest-priority pieces to the following month and spacing the rest at least three days apart. That leaves ' + Math.max(1, n - 2) + ' in ' + GM[mi] + '. No approved content changes.</div><a href="#" data-send style="display:inline-flex;align-items:center;min-height:44px;padding:0 16px;box-sizing:border-box;border-radius:8px;background:#005F9E;color:#FFFFFF;font-size:13px;font-weight:600;text-decoration:none">Send to Workfront for approval</a></div>';
            wire($('[data-send]', d), function () { toast('Sent to Workfront as a date change request. The activation owners approve it there.'); });
          }, 700);
        });
        if (!auto && d.scrollIntoView) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  /* ---------- draft: by hand first, an agent as the faster path ---------- */
  if (page === 'draft') {
    var out = $('#agent-out'), go = $('#toapprove'), askc = $('#askagent');
    function ready() { go.hidden = false; go.style.display = 'inline-flex'; }
    wire($('#savemine'), function () { toast('Saved as a draft in Workfront. Send it for approval when it is ready.'); ready(); });
    wire(askc, function () {
      askc.textContent = 'Drafting'; setTimeout(function () {
        $$('textarea.v8').forEach(function (t) { t.value = t.getAttribute('data-agent'); });
        out.hidden = false; out.style.display = 'flex'; askc.hidden = true; askc.style.display = 'none'; ready();
        var s = $('#draftsub'); if (s) s.textContent = 'Drafted by the Brief agent from the brief and approved content. Edit anything before it goes for approval. Nothing has been saved or sent.';
      }, 900);
    });
    $$('a', $('main')).forEach(function (a) { if (/Discard/.test(a.textContent)) a.setAttribute('data-wired', '1'); });
    if (qs('agent') === '1') askc.click();
  }

  /* ---------- ask the hub: scripted, live when an endpoint is set ---------- */
  if (page === 'ask') {
    var secs = $$('main > section'), box = secs[1], input = $('#askq'), original = box.innerHTML;
    var CANNED = {
      'which content led to the most meetings this quarter?': ['The model fit one-pager led to the most meetings for the touchpoints it had.', ['It reached 420 people inside Schedule a Meeting, 52% engaged, and 14 meetings followed.', 'Where active management earns its place reached far more people, 7,940 touchpoints across six activations, and 31 meetings followed.', 'The Active ETF performance summary reached 610 people and one meeting followed.']],
      'who should sales call this week?': ['The 42 RIAs who read model fit content twice this month.', ['None of the 42 has an open opportunity.', '31 of them have been at Activate for more than 60 days.', 'They sit across 29 firms, so most calls are to a different firm.']],
      'what is going out next week that is not approved?': ['One email: the tax-managed SMA introduction, scheduled for Monday November 23.', ['It goes to PCS clients as part of the Tax-Managed SMA Push.', 'Its content has been in compliance review for 6 days.', 'Everything else scheduled next week is approved.']],
      'where are we spending effort against our priorities?': ['Model portfolios with RIAs gets 12% of open work against a 25% target.', ['Active ETFs gets 34% against a 30% target.', 'Thought leadership gets 22% against 20%.', 'From January, one deliverable a month is planned for model portfolios with RIAs.']]
    };
    function render(q, head, pts) { box.innerHTML = '<h2 style="font-size:18px;line-height:24px;font-weight:600;color:#262626;margin:0">' + head + '</h2><div style="margin-top:12px">' + pts.map(function (p, i) { return '<div style="display:grid;grid-template-columns:28px 1fr;gap:12px;padding:12px 0;border-bottom:1px solid #D9D9D9"><div style="font-weight:700;color:#595959">' + (i + 1) + '</div><div style="font-size:14px;line-height:21px">' + p + '</div></div>'; }).join('') + '</div><p style="font-size:12px;line-height:16px;color:#595959;margin:14px 0 0">Read only. Answered from the same numbers as every screen. Known contacts only.</p>'; box.classList.add('drillfade'); }
    function answer(q) {
      var k = q.trim().toLowerCase(); input.value = q;
      if (/launch missing with rias/.test(k)) { box.innerHTML = original; return; }
      if (CANNED[k]) return render(q, CANNED[k][0], CANNED[k][1]);
      if (window.HUB_LIVE_ENDPOINT) { box.innerHTML = '<p style="font-size:15px;margin:0">Asking</p>'; fetch(window.HUB_LIVE_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q }) }).then(function (r) { return r.json(); }).then(function (j) { render(q, j.headline || 'Answer', j.points || [String(j.answer || '')]); }).catch(function () { render(q, 'The live answer could not be reached.', ['Try one of the questions below.']); }); return; }
      render(q, 'This prototype answers a fixed set of questions.', ['In a live build the Scorecard agent answers any question from the same governed numbers, and cites the screen each number comes from.', 'Try one of the questions below.']);
    }
    $$('button', secs[0]).forEach(function (b) { wire(b, function () { answer(input.value); }); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') answer(input.value); });
    $$('button', secs[2]).forEach(function (b) { wire(b, function () { answer(b.textContent); }); });
    var more = document.createElement('button'); more.type = 'button'; more.textContent = 'Why is the Active ETF launch missing with RIAs?'; more.style.cssText = secs[2].querySelector('button').style.cssText; secs[2].querySelector('div').appendChild(more); wire(more, function () { answer(more.textContent); });
  }

  /* ---------- signals: filter by owner ---------- */
  if (page === 'signals') {
    segHandlers.push(function (b) { if (!b.hasAttribute('data-owner')) return; var o = b.getAttribute('data-owner'); $$('.sgrow').forEach(function (r) { r.hidden = !!o && r.getAttribute('data-owner') !== o; }); });
  }

  /* ---------- requests: by hand first, an agent as the faster path ---------- */
  if ($('#reqsend')) {
    var note = $('#reqnote'), rc = $('#reqagent'), rs = $('#reqsend');
    wire(rc, function () { rc.textContent = 'Writing'; setTimeout(function () { note.value = note.getAttribute('data-agent'); rc.textContent = 'Ask the Brief agent to write the note'; toast('The Brief agent wrote a first version. Edit it before you send.'); }, 700); });
    wire(rs, function () {
      $$('.reqstat').forEach(function (s, i) { s.textContent = i === 0 ? 'Waiting' : 'Next'; s.style.color = i === 0 ? '#262626' : '#595959'; });
      $('#reqfoot').innerHTML = '<div class="drillfade" style="flex:1 1 100%;border:1px solid #005F9E;border-radius:10px;padding:14px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><div style="flex:1 1 380px;font-size:14px;line-height:21px"><b>Sent.</b> ' + rs.getAttribute('data-sent') + ' Nothing changes until it is approved.</div><a href="activity.html" style="display:inline-flex;align-items:center;min-height:44px;padding:0 16px;box-sizing:border-box;border-radius:8px;border:1px solid #BEB7B3;color:#262626;font-size:13px;font-weight:600;text-decoration:none">See it in Activity</a></div>';
    });
  }

  /* ---------- activation card, drawn from the shared records ---------- */
  if (page === 'activation') {
    var A = window.HUB_ACTS || [], id = Math.max(0, Math.min(A.length - 1, +(qs('id') || 1))), a = A[id];
    var MN = ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027'];
    var IC = { 'Off track': '<path d="M6 1 L11.5 11 H0.5 Z" fill="#B42573"></path>', 'Watch': '<circle cx="6" cy="6" r="4.6" fill="#FFC000" stroke="#262626" stroke-width="1.4"></circle>', 'On track': '<circle cx="6" cy="6" r="4.6" fill="#FFFFFF" stroke="#BEB7B3" stroke-width="1.4"></circle>' };
    var TYPE = { 'Campaign': ['Campaign', 'campaigns.html', 'Campaigns'], 'Always-on': ['Always-on journey', 'journeys.html', 'Always-on journeys'], 'Micro': ['Micro journey', 'micro-journeys.html', 'Micro journeys'], 'Sales play': ['Sales play', 'sales-plays.html', 'Sales plays'] }[a[1]];
    var AUD = { 'RIA': 'RIAs', 'Wirehouse': 'Wirehouse advisors', 'Institutional': 'Institutions and consultants', 'PCS clients': 'PCS clients' }[a[2]] || a[2];
    var e = +a[6].replace(/,/g, ''), planned = a[7] === 'Planned', journey = a[1] !== 'Campaign';
    var S = (window.HUB_STAGES || {})[a[0]] || [Math.round(e * (journey ? 1.18 : 3.1)), e, Math.round(e * (journey ? 0.62 : 0.26)), Math.round(e * (journey ? 0.28 : 0.08)), Math.round(e * (journey ? 0.12 : 0.03))];
    var f = function (n) { return n.toLocaleString('en-US'); }, own = ['Maya Chen', 'Jordan Ellis'][id % 2], nd = 3 + id % 5, nf = nd * 3 + id % 4;
    var card = 'background:#FFFFFF;border:1px solid #D9D9D9;border-radius:10px;padding:24px;box-sizing:border-box', q = 'font-size:16px;line-height:24px;font-weight:600;margin:0 0 10px', src = 'font-size:12px;color:#595959;margin:12px 0 0';
    var kv = function (k, v) { return '<div style="display:grid;grid-template-columns:150px 1fr;gap:12px;padding:7px 0;font-size:14px"><span style="color:#595959">' + k + '</span><span>' + v + '</span></div>'; };
    var btn = 'display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;box-sizing:border-box;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none;';
    var run = MN[a[3]] + ' to ' + (a[4] >= 14 && journey ? 'ongoing' : MN[a[4]]);
    var h = '<header style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between"><div style="flex:1 1 480px;min-width:0"><div style="font-size:13px;color:#595959"><a href="index.html" style="text-decoration:none">Home</a> / <a href="calendar.html" style="text-decoration:none">Activations</a> / <a href="' + TYPE[1] + '" style="text-decoration:none">' + TYPE[2] + '</a> / ' + a[0] + '</div><h1 style="margin:10px 0 0;font-size:30px;line-height:38px;font-weight:600;letter-spacing:-0.01em">' + a[0] + '</h1><div style="display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:14px;color:#595959;margin-top:6px"><span>' + TYPE[0] + ' for ' + AUD + '</span><span>' + run + '</span>' + (planned ? '<span style="font-weight:600;color:#262626">Planned, not started</span>' : '<span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;color:#262626"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">' + IC[a[5]] + '</svg>' + a[5] + '</span>') + '</div></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a href="#" data-say="Opens this program in Workfront, where its plan and tasks are kept." style="' + btn + 'background:#FFFFFF;border:1px solid #BEB7B3;color:#262626">Open in Workfront</a><a href="draft.html" style="' + btn + 'background:#005F9E;color:#FFFFFF">Update the brief</a></div></header>';
    if (planned) h += '<section style="' + card + '"><h2 style="font-size:18px;line-height:24px;font-weight:600;margin:0">This activation starts in ' + MN[a[3]] + '. It has no results yet.</h2><p style="font-size:15px;line-height:22px;color:#595959;margin:6px 0 0">Its plan, brief and deliverables are in Workfront. Results appear here once the first send goes out.</p></section>';
    else {
      var stats = [[a[6], 'people engaged in November'], [a[7], /trend/.test(a[7]) ? 'against its own last 90 days' : 'of plan to date'], [f(S[3]), 'in conversation with sales'], [f(S[4]), 'open opportunities']];
      h += '<section style="display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:0;' + card + ';padding:20px 8px">' + stats.map(function (s, i) { return '<div style="padding:0 16px;border-left:' + (i ? '1px solid #D9D9D9' : '0') + '"><div style="font-size:30px;line-height:36px;font-weight:600;font-variant-numeric:tabular-nums">' + String(s[0]).replace(' of trend', '') + '</div><div style="font-size:13px;color:#595959;margin-top:2px">' + s[1] + '</div></div>'; }).join('') + '</section>';
      var names = ['Identify', 'Qualify', 'Activate', 'Engage', 'Measure'];
      h += '<section style="' + card + '"><h2 style="font-size:18px;line-height:24px;font-weight:600;margin:0">' + f(S[1]) + ' of the ' + f(S[0]) + ' people reached since launch have engaged. ' + f(S[3]) + ' are in conversation with sales.</h2><p style="font-size:15px;line-height:22px;color:#595959;margin:6px 0 16px">Where everyone it has reached stands today. The numbers above are for this month alone.</p><div style="display:flex;flex-direction:column;gap:10px">' + names.map(function (n, i) { return '<div style="display:grid;grid-template-columns:38% 1fr 64px;align-items:center;gap:12px;font-size:14px"><span>' + n + '</span><div style="height:12px;background:#F2F2F2;border-radius:3px;overflow:hidden"><div style="height:100%;width:' + Math.max(1, S[i] / S[0] * 100) + '%;background:#BEB7B3"></div></div><span style="text-align:right;font-variant-numeric:tabular-nums;font-weight:600">' + f(S[i]) + '</span></div>'; }).join('') + '</div><p style="' + src + '">Stages are read from CJA and Salesforce. Known contacts only.</p></section>';
    }
    h += '<div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:24px">';
    h += '<section style="' + card + '"><h2 style="' + q + '">The plan</h2>' + kv('Program', 'PRG-0' + (402 + id)) + kv('Owner', own) + kv('Runs', run) + kv('Brief', 'Version ' + (2 + id % 4) + ', approved') + '<p style="' + src + '">Workfront</p></section>';
    h += '<section style="' + card + '"><h2 style="' + q + '">The content</h2>' + kv('Deliverables', nd + (planned ? ' planned' : ' in use')) + kv('Fragments', nf + ', all approved') + kv('Shared with', (1 + id % 3) + ' other activation' + (id % 3 ? 's' : '')) + kv('See it', '<a href="content.html">Open the content view</a>') + '<p style="' + src + '">Workfront and AEM</p></section>';
    h += '<section style="' + card + '"><h2 style="' + q + '">Reach and engagement</h2>' + (planned ? kv('Identify', 'Not started') + kv('Qualify', 'Not started') : kv('Identify', f(S[0]) + ' people') + kv('Qualify', f(S[1]) + ' people, ' + Math.round(S[1] / S[0] * 100) + '%') + kv('Activate', f(S[2]) + ' people')) + kv('On the calendar', '<a href="calendar.html">See what goes out next</a>') + '<p style="' + src + '">AJO</p></section>';
    h += '<section style="' + card + '"><h2 style="' + q + '">The sales outcome</h2>' + (planned ? kv('Meetings', 'Not started') + kv('Opportunities', 'Not started') : kv('Engage', f(S[3]) + ' people') + kv('Opportunities', f(S[4]) + ' open') + kv('Sales material', a[1] === 'Sales play' ? 'Talking points in Seismic' : 'None attached')) + kv('Who', '<a href="people.html">See the people</a>') + '<p style="' + src + '">Salesforce and Seismic</p></section></div>';
    h += '<p style="font-size:12px;line-height:17px;color:#595959;margin:0;max-width:120ch">This card is drawn from the same records as the command view. <a href="ria-growth.html">Schedule a Meeting</a> and <a href="active-etf.html">Active ETF Suite Launch</a> show the fuller card, with the thread and the content behind each stage.</p>';
    $('#actcard').innerHTML = h; document.title = a[0] + ' | Marketing Hub | Capital Group';
  }

  /* ---------- side panel: a record or a form, without leaving the page ---------- */
  function panel(title, sub, html) {
    var old = $('.hub-scrim'); if (old) old.remove();
    var scrim = document.createElement('div'); scrim.className = 'hub-scrim';
    scrim.innerHTML = '<aside class="hub-panel" role="dialog" aria-modal="true" aria-label="' + title.replace(/"/g, '&quot;') + '"><div class="hub-panel-head"><div style="min-width:0"><div style="font-size:12px;color:#595959">' + sub + '</div><h2 style="font-size:20px;line-height:26px;font-weight:600;margin:4px 0 0">' + title + '</h2></div><button type="button" class="hub-panel-x" aria-label="Close">Close</button></div><div class="hub-panel-body">' + html + '</div></aside>';
    document.body.appendChild(scrim);
    var close = function () { scrim.remove(); document.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    scrim.addEventListener('click', function (e) { if (e.target === scrim) close(); });
    wire($('.hub-panel-x', scrim), close);
    $('.hub-panel-x', scrim).focus();
    return $('.hub-panel-body', scrim);
  }
  var PK = function (k, v) { return '<div style="display:grid;grid-template-columns:140px 1fr;gap:12px;padding:7px 0;font-size:14px;border-bottom:1px solid #F2F2F2"><span style="color:#595959">' + k + '</span><span>' + v + '</span></div>'; };
  var PH = function (t) { return '<h3 style="font-size:14px;font-weight:700;margin:20px 0 6px">' + t + '</h3>'; };
  var PB = 'display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;box-sizing:border-box;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none;';
  var MONOS = 'font-family:AvenirNext LT Com, Avenir Next LT Com, Avenir Next, Avenir, Arial, Helvetica, sans-serif;font-size:12px;color:#595959';
  function hashId(s, base, span) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return base + (h % span); }
  /* the record as the content tool holds it */
  function recordPanel(name, family, built) {
    var id = built ? 'DLV-017940' : 'DLV-0' + hashId(name, 12000, 6000), model = { 'Email': 'Email', 'Written': 'Article', 'Events and webinars': 'Event page', 'Audio and video': 'Media', 'Sales material': 'Sales document' }[family] || 'Article';
    var vars = built ? [['Master', 'Approved', '6 activations'], ['Wirehouse advisors', 'Approved', '2 activations'], ['Institutions and consultants', 'Approved', '1 activation'], ['RIAs', 'None yet', '']] : [['Master', 'Approved', 'The only version']];
    var frs = built ? [['FRG-004398', 'When active management earns its fee', 'Body text'], ['FRG-004411', 'Active share over a market cycle', 'Chart'], ['FRG-004402', 'Where it fits in a portfolio', 'Body text'], ['FRG-000117', 'Standard performance disclosure', 'Disclosure']] : [['FRG-00' + hashId(name, 4500, 400), 'Main text', 'Body text'], ['FRG-000117', 'Standard performance disclosure', 'Disclosure']];
    var tdc = 'padding:9px 12px 9px 0;border-bottom:1px solid #F2F2F2;font-size:14px;vertical-align:top';
    var h = '<p style="font-size:13px;line-height:19px;color:#595959;margin:0 0 4px">The record as AEM holds it. The hub reads it and stores none of it.</p>';
    h += PH('Record') + PK('Identifier', '<span style="' + MONOS + '">' + id + '</span>') + PK('Model', model) + PK('Status', 'Approved') + PK('Review due', 'April 12, 2027') + PK('Owner', built ? 'Enterprise Marketing' : 'Content team') + PK('Tracked in', 'Workfront, against its project');
    h += PH('Variations') + '<table style="width:100%;border-collapse:collapse"><tbody>' + vars.map(function (v) { var none = v[1] === 'None yet'; return '<tr><td style="' + tdc + ';font-weight:600">' + v[0] + '</td><td style="' + tdc + ';color:' + (none ? '#B42573' : '#262626') + ';font-weight:' + (none ? '700' : '400') + '">' + v[1] + '</td><td style="' + tdc + ';color:#595959">' + v[2] + '</td></tr>'; }).join('') + '</tbody></table>';
    h += PH('Fragments') + '<table style="width:100%;border-collapse:collapse"><tbody>' + frs.map(function (v) { return '<tr><td style="' + tdc + '"><span style="' + MONOS + '">' + v[0] + '</span></td><td style="' + tdc + ';font-weight:600">' + v[1] + '</td><td style="' + tdc + ';color:#595959">' + v[2] + '</td></tr>'; }).join('') + '</tbody></table>';
    h += '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:24px"><a href="#" data-var style="' + PB + 'background:#005F9E;color:#FFFFFF">Request a variant</a><a href="#" data-say="Opens this record in AEM, where the content is edited and approved." style="' + PB + 'background:#FFFFFF;border:1px solid #BEB7B3;color:#262626">Open it in AEM</a></div>';
    var b = panel(name, 'Content record', h);
    wire($('[data-var]', b), function () { variantPanel(name, built); });
  }
  /* a request for a new variant: by hand first, an agent as the faster path */
  function variantPanel(name, built) {
    var inp = 'width:100%;box-sizing:border-box;border:1px solid #BEB7B3;border-radius:8px;padding:10px 12px;font:inherit;font-size:14px;line-height:21px;background:#FFFFFF;color:#262626';
    var lab = 'display:block;font-size:13px;font-weight:600;margin:16px 0 6px';
    var h = '<p style="font-size:13px;line-height:19px;color:#595959;margin:0">A request for a new variation of this deliverable. It is raised in Workfront, written in AEM and reviewed by compliance before it is used.</p>';
    h += '<label style="' + lab + '" for="vaud">Audience</label><select id="vaud" style="' + inp + ';min-height:44px"><option>RIAs</option><option>Wirehouse advisors</option><option>Institutions and consultants</option><option>PCS clients</option></select>';
    h += '<label style="' + lab + '" for="vbase">Based on</label><select id="vbase" style="' + inp + ';min-height:44px"><option>Master</option><option>Wirehouse advisors</option></select>';
    h += '<label style="' + lab + '" for="vnote">What should change</label><textarea id="vnote" rows="6" placeholder="Say what this audience needs that the current version does not give them." style="' + inp + ';resize:vertical"></textarea>';
    h += '<div style="margin-top:10px"><a href="#" data-agent style="' + PB + 'background:#FFFFFF;border:1px solid #BEB7B3;color:#262626">Ask the Brief agent to draft the brief</a></div>';
    h += PH('What happens next') + PK('Request', 'A task in Workfront, on the project that owns this deliverable') + PK('Written in', 'AEM, as a new variation that reuses the approved fragments') + PK('Approved by', 'The content owner, then compliance') + PK('Used in', 'The activation that asked for it');
    h += '<div id="vfoot" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:24px"><a href="#" data-send style="' + PB + 'background:#005F9E;color:#FFFFFF">Send request to Workfront</a><a href="#" data-back style="' + PB + 'background:#FFFFFF;border:1px solid #BEB7B3;color:#262626">Back to the record</a></div>';
    var b = panel('Request a variant', name, h), note = $('#vnote', b), cl = $('[data-agent]', b);
    wire(cl, function () { cl.textContent = 'Drafting'; setTimeout(function () { note.value = 'RIAs who run their own models see this article at two stages and engage with it less than wirehouse advisors do. Write a version that starts from where an active fund sits in a model: core, satellite or completion. Keep the approved chart and disclosure. Replace the fee discussion with the model fit argument, which engages 52% of this audience.'; cl.textContent = 'Ask the Brief agent to draft the brief'; }, 700); });
    wire($('[data-back]', b), function () { recordPanel(name, 'Written', built); });
    wire($('[data-send]', b), function () { $('#vfoot', b).innerHTML = '<div class="drillfade" style="flex:1 1 100%;border:1px solid #005F9E;border-radius:10px;padding:14px 16px;font-size:14px;line-height:21px"><b>Sent.</b> Raised in Workfront as a task for the content owner. Nothing is written or used until it is approved. <a href="activity.html">See it in Activity</a></div>'; });
  }
  if (page === 'follow') wire($('#reqvar'), function () { variantPanel('Where active management earns its place', true); });
  if (page === 'deliverable') {
    wire($('#openrec'), function () { recordPanel('Where active management earns its place', 'Written', true); });
    wire($('#reqvar'), function () { variantPanel('Where active management earns its place', true); });
  }

  /* ---------- content: groups, lenses and what to do about each ---------- */
  if (page === 'content') {
    var CL = window.HUB_CLASSES || [], CI = window.HUB_CONTENT || [], cst = { lens: 'Family' };
    var FIELD = { 'Family': 2, 'Audience': 3, 'Stage it supports': 4, 'Teams using it': 11 };
    var rl = $('#reuselens'); if (rl) wire(rl, function () { var b = $$('[data-group="clens"] button').filter(function (x) { return x.textContent === 'Teams using it'; })[0]; if (b) b.click(); });
    var ACT = {
      work: ['Add one to an activation yourself', 'Opens the activation in Workfront, where its deliverables are planned.', 'Ask the Content agent where else these fit', 'using Where active management earns its place at the Qualify stage of Schedule a Meeting, where nothing on active management is in use today. It needs an RIA version first.'],
      nowhere: ['Raise a rework request', 'Raises a request in Workfront for the content owner, listing these deliverables.', 'Ask the Content agent what to change', 'stopping the Active ETF launch announcement for RIAs and replacing the performance summary with the model fit one-pager at Activate. Performance content engages 11% of that audience and model fit content engages 52%.'],
      under: ['Add one to an activation yourself', 'Opens the activation in Workfront, where its deliverables are planned.', 'Ask the Content agent where else these fit', 'adding the model fit one-pager to Active ETF Suite Launch and Model Portfolio Refresh at Activate. That reaches 470 more RIAs with content that engages 52% of them, and no new text is needed.'],
      idle: ['Send a retire list to the owners', 'Sends the list to the content owners in Workfront. Retiring a deliverable happens in AEM.', 'Ask the Content agent which are worth reviving', 'reviving two of these. The Retirement Readiness guide fits PCS Welcome at Activate, and the Fixed Income Moment article fits the wirehouse journey. The rest can be retired.']
    };
    segHandlers.push(function (b) { if (b.parentNode.getAttribute('data-group') !== 'clens') return; cst.lens = b.textContent; $$('.clens').forEach(function (l) { l.hidden = l.getAttribute('data-lens') !== cst.lens; }); $('#cdrill').innerHTML = ''; $$('.ctile').forEach(function (x) { x.removeAttribute('aria-current'); }); });
    function quick(it) {
      var c = CL.filter(function (x) { return x[0] === it[1]; })[0], idle = it[1] === 'idle';
      var h = '<p style="font-size:15px;line-height:22px;margin:0 0 8px"><b>' + c[1] + '.</b> ' + c[3] + '.</p>' + PK('Family', it[2]) + PK('Works best with', it[3]) + PK('Stage it supports', it[4]) + PK('Used in', idle ? 'No activation' : it[5] + ' activation' + (it[5] === 1 ? '' : 's')) + PK('Touchpoints', idle ? 'None in 90 days' : it[6] + ' in 90 days') + (idle ? '' : PK('Engaged', it[7]) + PK('Meetings', it[8] + ' followed')) + PK('Last went out', it[9]) + PK('What to do', c[4]);
      h += '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:24px">' + (it[10] ? '<a href="' + it[10] + '" style="' + PB + 'background:#005F9E;color:#FFFFFF">Open the full card</a><a href="follow.html" style="' + PB + 'background:#FFFFFF;border:1px solid #BEB7B3;color:#262626">Follow this content</a>' : '') + '<a href="#" data-rec style="' + PB + 'background:#FFFFFF;border:1px solid #BEB7B3;color:#262626">See the record in AEM</a></div>' + (it[10] ? '' : '<p style="font-size:12px;line-height:17px;color:#595959;margin:16px 0 0">The prototype has one full deliverable card, for Where active management earns its place.</p>');
      var b = panel(it[0], 'Deliverable', h);
      wire($('[data-rec]', b), function () { recordPanel(it[0], it[2], !!it[10]); });
    }
    $$('.ctile').forEach(function (tile) {
      wire(tile, function () {
        $$('.ctile').forEach(function (x) { x.removeAttribute('aria-current'); }); tile.setAttribute('aria-current', 'true');
        var row = tile.getAttribute('data-row'), ck = tile.getAttribute('data-class'), n = +tile.getAttribute('data-n'), c = CL.filter(function (x) { return x[0] === ck; })[0], a = ACT[ck], idle = ck === 'idle';
        var L = CI.filter(function (it) { return it[1] === ck && it[FIELD[cst.lens]] === row; }), whole = false;
        if (!L.length) { L = CI.filter(function (it) { return it[1] === ck; }); whole = true; }
        L.sort(function (x, y) { return y[8] - x[8] || parseInt(y[6].replace(/,/g, ''), 10) - parseInt(x[6].replace(/,/g, ''), 10); });
        var td = 'padding:11px 16px 11px 0;border-bottom:1px solid #D9D9D9;font-size:14px', th = 'text-align:left;font-size:12px;font-weight:600;color:#595959;padding:0 0 8px;border-bottom:1px solid #D9D9D9', num = ';text-align:right;font-variant-numeric:tabular-nums';
        var btn = 'display:inline-flex;align-items:center;min-height:44px;padding:0 14px;box-sizing:border-box;border-radius:8px;font-size:13px;font-weight:600;text-decoration:none;';
        var h = '<div class="drillfade" style="border-top:1px solid #D9D9D9;margin-top:20px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:12px 0 8px;border-bottom:1px solid #D9D9D9;margin-bottom:12px"><div style="font-size:13px;color:#595959">Content &rsaquo; ' + row + ' &rsaquo; <span style="font-weight:700;color:#262626">' + c[1] + '</span></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a href="#" data-self style="' + btn + 'border:1px solid #BEB7B3;color:#262626">' + a[0] + '</a><a href="#" data-agent style="' + btn + 'background:#005F9E;color:#FFFFFF">' + a[2] + '</a><a href="#" data-close style="' + btn + 'border:1px solid #BEB7B3;color:#262626;font-weight:400">Close</a></div></div>';
        h += '<p style="font-size:16px;line-height:24px;font-weight:700;margin:0 0 4px">' + n + ' deliverable' + (n === 1 ? '' : 's') + (cst.lens === 'Teams using it' ? ' ' + row.charAt(0).toLowerCase() + row.slice(1) : ' in ' + row) + (n === 1 ? ' is' : ' are') + ' ' + c[1].charAt(0).toLowerCase() + c[1].slice(1) + '.</p><p style="font-size:14px;line-height:21px;color:#595959;margin:0 0 12px">' + c[3] + '. The usual response: ' + c[4].charAt(0).toLowerCase() + c[4].slice(1) + '.</p><div id="cseq"></div>';
        h += '<div style="overflow-x:auto"><table style="width:100%;min-width:820px;border-collapse:collapse"><thead><tr><th style="' + th + '">Deliverable</th><th style="' + th + '">Family</th><th style="' + th + '">Works best with</th><th style="' + th + num + '">Used in</th><th style="' + th + num + '">' + (idle ? 'Last went out' : 'Touchpoints') + '</th>' + (idle ? '' : '<th style="' + th + num + '">Engaged</th><th style="' + th + num + '">Meetings</th>') + '</tr></thead><tbody>';
        L.forEach(function (it, i) { h += '<tr><td style="' + td + '"><a href="' + (it[10] || '#') + '" data-i="' + CI.indexOf(it) + '" style="font-weight:600;text-decoration:none">' + it[0] + '</a>' + (it[10] === 'deliverable.html' ? ' <span style="font-size:11px;font-weight:600;color:#005F9E;border:1px solid #005F9E;border-radius:999px;padding:1px 8px;margin-left:6px;white-space:nowrap">Full card</span>' : '') + '</td><td style="' + td + '">' + it[2] + '</td><td style="' + td + '">' + it[3] + '</td><td style="' + td + num + '">' + it[5] + '</td><td style="' + td + num + '">' + (idle ? it[9] : it[6]) + '</td>' + (idle ? '' : '<td style="' + td + num + '">' + it[7] + '</td><td style="' + td + num + ';font-weight:600">' + it[8] + '</td>') + '</tr>'; });
        h += '</tbody></table></div><p style="font-size:12px;color:#595959;margin:10px 0 0">' + (whole ? 'Showing ' + L.length + ' from the whole group, as a sample. The prototype does not hold every deliverable.' : 'Showing ' + L.length + ' of ' + n + ', ranked by the meetings that followed.') + ' Select a deliverable to see it.</p></div>';
        var d = $('#cdrill'); d.innerHTML = h;
        wire($('[data-close]', d), function () { d.innerHTML = ''; tile.removeAttribute('aria-current'); });
        wire($('[data-self]', d), function () { toast(a[1]); });
        wire($('[data-agent]', d), function (e, b) { var t = b.textContent; b.textContent = 'Working'; setTimeout(function () { b.textContent = t; $('#cseq', d).innerHTML = '<div class="drillfade" style="border:1px solid #005F9E;border-radius:10px;padding:14px 16px;margin-bottom:14px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><div style="flex:1 1 380px;font-size:14px;line-height:21px"><b>The Content agent proposes</b> ' + a[3] + '</div><a href="#" data-send style="display:inline-flex;align-items:center;min-height:44px;padding:0 16px;box-sizing:border-box;border-radius:8px;background:#005F9E;color:#FFFFFF;font-size:13px;font-weight:600;text-decoration:none">Send to Workfront for approval</a></div>'; wire($('[data-send]', d), function () { toast('Sent to Workfront as a request. The content owner approves it there.'); }); }, 700); });
        if (!tile._auto && d.scrollIntoView) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  /* ---------- a request raised from a side panel: by hand first, an agent as the faster path ---------- */
  function requestPanel(title, rows, notePh, agentNote, sent) {
    var inp = 'width:100%;box-sizing:border-box;border:1px solid #BEB7B3;border-radius:8px;padding:10px 12px;font:inherit;font-size:14px;line-height:21px;background:#FFFFFF;color:#262626';
    var h = '<p style="font-size:13px;line-height:19px;color:#595959;margin:0 0 8px">What will be raised. Nothing is sent until you send it, and its owner approves it in the tool that holds it.</p>' + rows.map(function (r) { return PK(r[0], r[1]); }).join('');
    h += '<label style="display:block;font-size:13px;font-weight:600;margin:18px 0 6px" for="rnote">Note for the owner</label><textarea id="rnote" rows="6" placeholder="' + notePh + '" style="' + inp + ';resize:vertical"></textarea><div style="margin-top:10px"><a href="#" data-agent style="' + PB + 'background:#FFFFFF;border:1px solid #BEB7B3;color:#262626">Ask the Brief agent to write the note</a></div>';
    h += '<div id="rfoot" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:24px"><a href="#" data-send style="' + PB + 'background:#005F9E;color:#FFFFFF">Send to Workfront</a></div>';
    var b = panel(title, 'Request', h), note = $('#rnote', b), cl = $('[data-agent]', b);
    wire(cl, function () { cl.textContent = 'Writing'; setTimeout(function () { note.value = agentNote; cl.textContent = 'Ask the Brief agent to write the note'; }, 700); });
    wire($('[data-send]', b), function () { $('#rfoot', b).innerHTML = '<div class="drillfade" style="flex:1 1 100%;border:1px solid #005F9E;border-radius:10px;padding:14px 16px;font-size:14px;line-height:21px"><b>Sent.</b> ' + sent + ' Nothing changes until it is approved. <a href="activity.html">See it in Activity</a></div>'; });
  }
  if (page === 'follow') wire($('#reqchange'), function () {
    requestPanel('Raise a change to Capital Ideas 2027 Outlook', [['Request type', 'Remove a deliverable for one audience'], ['Deliverable', 'Where active management earns its place'], ['Activation', 'Capital Ideas 2027 Outlook'], ['Audience', 'PCS clients'], ['Evidence', '18% of PCS clients engage with it, the lowest of any audience. 300 of their 800 touchpoints come through this campaign.'], ['Lands in', 'Workfront, with the campaign owner']], 'Say what you want changed and why.', 'PCS clients engage with this article at 18%, well below every other audience, and 300 of their touchpoints come through Capital Ideas 2027 Outlook. Please take it out of the private client sends for this campaign. The wirehouse sends are working and should stay as they are.', 'Raised in Workfront as a request for the owner of Capital Ideas 2027 Outlook.');
  });

  /* ---------- a card for any deliverable, drawn from the shared records ---------- */
  if (page === 'item') {
    var CL2 = window.HUB_CLASSES || [], CI2 = window.HUB_CONTENT || [], AC = window.HUB_ACTS || [];
    var it = qs('i') !== null && qs('i') !== '' ? CI2[+qs('i')] : null, nm = qs('n');
    if (!it && nm) it = CI2.filter(function (x) { return x[0] === nm; })[0] || null;
    var card = 'background:#FFFFFF;border:1px solid #D9D9D9;border-radius:10px;padding:24px;box-sizing:border-box', q2 = 'font-size:16px;line-height:24px;font-weight:600;margin:0 0 10px', src2 = 'font-size:12px;color:#595959;margin:12px 0 0';
    var kv2 = function (k, v) { return '<div style="display:grid;grid-template-columns:150px 1fr;gap:12px;padding:7px 0;font-size:14px"><span style="color:#595959">' + k + '</span><span>' + v + '</span></div>'; };
    var fmt = function (n) { return n.toLocaleString('en-US'); };
    var head = function (name, meta, btns) { return '<header style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between"><div style="flex:1 1 480px;min-width:0"><div style="font-size:13px;color:#595959"><a href="index.html" style="text-decoration:none">Home</a> / <a href="content.html" style="text-decoration:none">Content</a> / ' + name + '</div><h1 style="margin:10px 0 0;font-size:30px;line-height:38px;font-weight:600;letter-spacing:-0.01em">' + name + '</h1><div style="display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:14px;color:#595959;margin-top:6px">' + meta + '</div></div><div style="display:flex;flex-wrap:wrap;gap:8px">' + btns + '</div></header>'; };
    var statrow = function (st) { return '<section style="display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:0;' + card + ';padding:20px 8px">' + st.map(function (s, i) { return '<div style="padding:0 16px;border-left:' + (i ? '1px solid #D9D9D9' : '0') + ';min-width:0"><div style="font-size:' + (String(s[0]).length > 12 ? '18px;line-height:36px' : '30px;line-height:36px') + ';font-weight:600;font-variant-numeric:tabular-nums">' + s[0] + '</div><div style="font-size:13px;color:#595959;margin-top:2px">' + s[1] + '</div></div>'; }).join('') + '</section>'; };
    var bOut = PB + 'background:#FFFFFF;border:1px solid #BEB7B3;color:#262626', bPri = PB + 'background:#005F9E;color:#FFFFFF';
    var h = '', el = $('#itemcard');
    if (it) {
      var c = CL2.filter(function (x) { return x[0] === it[1]; })[0], idle = it[1] === 'idle', tp = parseInt(it[6].replace(/,/g, ''), 10) || 0, eng = parseInt(it[7], 10) || 0, id = 'DLV-0' + hashId(it[0], 12000, 6000);
      var AK = { 'Wirehouse advisors': 'Wirehouse', 'RIAs': 'RIA', 'Institutions and consultants': 'Institutional', 'PCS clients': 'PCS clients' }[it[3]];
      var live = AC.filter(function (a) { return a[3] <= 10 && 10 <= a[4]; }), mine = live.filter(function (a) { return a[2] === AK; }), rest = live.filter(function (a) { return a[2] !== AK; });
      var off = hashId(it[0], 0, 7) % Math.max(1, mine.length), used = mine.slice(off).concat(mine.slice(0, off), rest).slice(0, it[5]);
      var W = [[1], [0.64, 0.36], [0.5, 0.3, 0.2], [0.42, 0.26, 0.19, 0.13], [0.36, 0.24, 0.17, 0.13, 0.1], [0.32, 0.22, 0.16, 0.12, 0.1, 0.08]][Math.max(0, used.length - 1)] || [], left = tp;
      var parts = used.map(function (a, i) { var v = i === used.length - 1 ? left : Math.round(tp * W[i] / 10) * 10; left -= v; return [a, v]; });
      var team = { 'Email': 'Digital Marketing', 'Written': 'Enterprise Marketing', 'Events and webinars': 'Events', 'Audio and video': 'Enterprise Marketing', 'Sales material': 'Sales Enablement' }[it[2]];
      h += head(it[0], '<span>' + it[2] + '</span><span style="font-weight:600;color:#262626">' + c[1] + '</span><span>Last went out: ' + it[9].charAt(0).toLowerCase() + it[9].slice(1).replace(/^his month/, 'his month') + '</span>', '<a href="#" id="iopen" style="' + bOut + '">Open in AEM</a><a href="#" id="ivar" style="' + bOut + '">Request a variant</a>');
      h += statrow(idle ? [['0', 'activations use it today'], ['None', 'touchpoints in 90 days'], [it[9], 'when it last went out'], ['Approved', 'and still available']] : [[it[5], it[5] === 1 ? 'activation uses it' : 'activations use it'], [it[6], 'touchpoints in 90 days'], [it[7], 'of people reached engaged'], [it[8], it[8] === 1 ? 'meeting followed' : 'meetings followed']]);
      h += '<section style="' + card + '"><h2 style="font-size:18px;line-height:24px;font-weight:600;margin:0">' + (idle ? 'It is approved and has not gone out since ' + it[9] + '.' : it[1] === 'work' ? 'It is doing the work: ' + it[7] + ' engage and ' + it[8] + ' meetings followed.' : it[1] === 'nowhere' ? 'It reaches people and leads nowhere: ' + it[6] + ' touchpoints, ' + it[7] + ' engaged and ' + (it[8] ? 'one meeting' : 'no meetings') + '.' : 'It works where it is used, and it is used in ' + (it[5] === 1 ? 'one activation' : it[5] + ' activations') + '.') + '</h2><p style="font-size:15px;line-height:22px;color:#595959;margin:6px 0 0">A deliverable is placed in this group when: ' + c[3].charAt(0).toLowerCase() + c[3].slice(1) + '.</p>';
      if (parts.length) h += '<h3 style="font-size:14px;font-weight:700;margin:20px 0 10px">Where it went</h3><div style="display:flex;flex-direction:column;gap:12px">' + parts.map(function (p) { return '<div><div style="display:flex;justify-content:space-between;gap:12px;font-size:14px"><a href="' + p[0][8] + '" style="font-weight:600;text-decoration:none">' + p[0][0] + '</a><span style="font-variant-numeric:tabular-nums;font-weight:600">' + fmt(p[1]) + ' <span style="font-weight:400;color:#595959">touchpoints</span></span></div><div style="height:8px;background:#F2F2F2;border-radius:3px;margin-top:6px;overflow:hidden"><div style="height:100%;width:' + Math.max(2, p[1] / Math.max(1, parts[0][1]) * 100) + '%;background:#005F9E"></div></div></div>'; }).join('') + '</div>';
      h += '<p style="' + src2 + '">Results are counted in the activation where it was used. Known contacts only. Read from Workfront, AEM, CJA, Seismic and Salesforce.</p></section>';
      h += '<div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:24px">';
      h += '<section style="' + card + '"><h2 style="' + q2 + '">Details</h2>' + kv2('Identifier', '<span style="' + MONOS + '">' + id + '</span>') + kv2('Family', it[2]) + kv2('Made by', team) + kv2('Status', 'Approved') + '<p style="' + src2 + '">Workfront and AEM</p></section>';
      h += '<section style="' + card + '"><h2 style="' + q2 + '">Performance</h2>' + kv2('Touchpoints', idle ? 'None in 90 days' : it[6] + ' in 90 days') + kv2('Engaged', idle ? 'Not in use' : it[7] + ', ' + fmt(Math.round(tp * eng / 100)) + ' touchpoints') + kv2('No response', idle ? 'Not in use' : fmt(tp - Math.round(tp * eng / 100))) + kv2('Last went out', it[9]) + '<p style="' + src2 + '">AJO and Seismic</p></section>';
      h += '<section style="' + card + '"><h2 style="' + q2 + '">Engagement</h2>' + kv2('Works best with', it[3]) + kv2('Stage it supports', it[4]) + kv2('Used in', idle ? 'No activation' : it[5] + (it[5] === 1 ? ' activation' : ' activations')) + kv2('Versions', 'One, used for every audience') + '<p style="' + src2 + '">AJO and Salesforce</p></section>';
      h += '<section style="' + card + '"><h2 style="' + q2 + '">Outcomes</h2>' + kv2('Meetings', idle ? 'None in 90 days' : it[8] + ' followed') + kv2('Opportunities', idle ? 'None in 90 days' : Math.round(it[8] / 4) + ' opened or advanced') + kv2('Counted in', 'The activation where it was used') + kv2('See the people', '<a href="people.html">People at a stage</a>') + '<p style="' + src2 + '">Salesforce</p></section></div>';
      var other = (mine.filter(function (a) { return used.indexOf(a) < 0; })[0] || rest.filter(function (a) { return used.indexOf(a) < 0; })[0] || live[0] || ['an activation'])[0];
      var SG = { work: ['Use it in more activations', it[7] + ' of the people it reaches engage and ' + it[8] + ' meetings followed. ' + other + ' reaches the same audience and does not use it.', 'Ask to add it to ' + other, 'Add a deliverable to an activation', 'This piece engages ' + it[7] + ' of the people it reaches and ' + it[8] + ' meetings have followed in 90 days. ' + other + ' reaches ' + it[3].toLowerCase().replace('rias', 'RIAs') + ' too and does not use it. Please add it at the ' + it[4] + ' stage.'],
        nowhere: ['Rework it or stop sending it', 'It went out ' + it[6] + ' times in 90 days. ' + it[7] + ' engaged and ' + (it[8] ? 'one meeting' : 'no meetings') + ' followed.', 'Raise a rework request', 'Rework or stop a deliverable', 'This piece went out ' + it[6] + ' times in 90 days, ' + it[7] + ' engaged and ' + (it[8] ? 'one meeting' : 'no meetings') + ' followed. Please either rework it for ' + it[3].toLowerCase().replace('rias', 'RIAs') + ' or take it out of the sends it is in.'],
        under: ['Put it into more activations', it[7] + ' of the people it reaches engage, and it is used in ' + (it[5] === 1 ? 'one activation' : it[5] + ' activations') + '. ' + other + ' reaches the same audience.', 'Ask to add it to ' + other, 'Add a deliverable to an activation', 'This piece engages ' + it[7] + ' of the people it reaches and is used in ' + (it[5] === 1 ? 'one activation' : it[5] + ' activations') + '. ' + other + ' reaches ' + it[3].toLowerCase().replace('rias', 'RIAs') + ' and does not use it. Please add it at the ' + it[4] + ' stage. No new text is needed.'],
        idle: ['Retire it, or find it a use', 'It has not gone out since ' + it[9] + ' and is still approved and available to every team.', 'Send it to its owner for a decision', 'Retire or revive a deliverable', 'This piece has not gone out since ' + it[9] + ' and is still approved. Please either retire it in the content tool or tell us where it should be used.'] }[it[1]];
      h += '<section style="' + card + '"><div style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#005F9E;border:1px solid #005F9E;border-radius:999px;padding:3px 10px;margin-bottom:10px"><svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M6 0 L7.4 4.6 L12 6 L7.4 7.4 L6 12 L4.6 7.4 L0 6 L4.6 4.6 Z" fill="#005F9E"></path></svg>Suggested by the Content agent <span class="lvl" style="margin-left: 8px">Drafts</span></div><h2 style="font-size:18px;line-height:24px;font-weight:600;margin:0">' + SG[0] + '</h2><p style="font-size:15px;line-height:22px;color:#595959;margin:6px 0 16px;max-width:90ch">' + SG[1] + '</p><a href="#" id="isug" style="' + bPri + '">' + SG[2] + '</a><div style="font-size:12px;color:#595959;margin-top:8px">Raised in Workfront, with the owner. A person approves it there.</div></section>';
      h += '<p style="font-size:12px;line-height:17px;color:#595959;margin:0;max-width:120ch">This card is drawn from the same records as the Content page. <a href="deliverable.html">Where active management earns its place</a> shows the fuller card, with its fragments and the view that follows it from where it went to what it led to.</p>';
      el.innerHTML = h; document.title = it[0] + ' | Marketing Hub | Capital Group';
      wire($('#iopen'), function () { recordPanel(it[0], it[2], false); });
      wire($('#ivar'), function () { variantPanel(it[0], false); });
      wire($('#isug'), function () { requestPanel(SG[2], [['Request type', SG[3]], ['Deliverable', it[0]], ['Evidence', SG[1]], ['Lands in', 'Workfront, with the owner']], 'Say what you want done and why.', SG[4], 'Raised in Workfront as a request.'); });
    } else {
      var name = nm || 'Deliverable', fam = qs('f') || 'Deliverable', act = qs('a') || '', stt = qs('s') || 'Planned', when = qs('d') || '', ah = ''; AC.forEach(function (a) { if (a[0] === act) ah = a[8]; });
      var out = /Went out/.test(stt), inuse = stt === 'In use';
      h += head(name, '<span>' + fam + '</span><span style="font-weight:600;color:#262626">' + (inuse ? 'In use' : out ? 'Went out this month' : 'Planned') + '</span>', '<a href="#" id="iopen" style="' + bOut + '">Open in AEM</a><a href="calendar.html" style="' + bOut + '">See it on the calendar</a>');
      h += statrow(inuse ? [['In use', 'where it stands'], ['Approved', 'by compliance'], [act || 'One activation', 'where it is used'], ['1', 'activation uses it']] : [[when || 'Planned', out ? 'when it went out' : 'when it is scheduled'], [stt, 'where it stands'], [fam, 'what it is'], [act ? '1' : '0', 'activation it belongs to']]);
      h += '<section style="' + card + '"><h2 style="font-size:18px;line-height:24px;font-weight:600;margin:0">' + (inuse ? 'It is in use in ' + act + ', and its results are counted there.' : out ? 'It went out this month, and its results are still coming in.' : 'It has not gone out yet, so there are no results.') + '</h2><p style="font-size:15px;line-height:22px;color:#595959;margin:6px 0 0">' + (inuse ? 'Open the activation to see how it does at the stage it supports. The Content page has the deliverables that carry a full record of their own.' : 'Touchpoints, engagement and meetings appear here once it has been out for 30 days. Until then this card shows the plan.') + '</p></section>';
      h += '<div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:24px"><section style="' + card + '"><h2 style="' + q2 + '">Details</h2>' + kv2('Identifier', '<span style="' + MONOS + '">DLV-0' + hashId(name, 18200, 600) + '</span>') + kv2('Kind', fam) + kv2('Status', stt) + kv2('Scheduled', inuse ? 'Already in use' : when || 'To be set') + '<p style="' + src2 + '">Workfront and AEM</p></section><section style="' + card + '"><h2 style="' + q2 + '">The plan</h2>' + kv2('Activation', ah ? '<a href="' + ah + '">' + act + '</a>' : (act || 'Not set')) + kv2('Approval', /approved|Went out|In use/i.test(stt) ? 'Approved by compliance' : 'Not yet approved') + kv2('Results', inuse ? 'On the activation card' : 'After it has been out for 30 days') + kv2('Calendar', '<a href="calendar.html">See what else goes out that month</a>') + '<p style="' + src2 + '">Workfront</p></section></div>';
      el.innerHTML = h; document.title = name + ' | Marketing Hub | Capital Group';
      wire($('#iopen'), function () { recordPanel(name, 'Written', false); });
    }
  }

  segHandlers.push(function (b) { if (b.parentNode.getAttribute('data-group') !== 'fview') return; $$('.fview').forEach(function (v) { v.hidden = v.getAttribute('data-view') !== b.textContent; }); });
  /* ---------- flow diagrams: follow one band or one name ---------- */
  $$('svg.flowx').forEach(function (svg) {
    var cap = $('#flowcap'), fl = $$('.fl', svg), fn = $$('.fn', svg);
    function clear() { svg.classList.remove('hl'); fl.concat(fn).forEach(function (e) { e.classList.remove('on'); }); if (cap) cap.textContent = cap.getAttribute('data-idle'); }
    function nodeOn(id) { fn.forEach(function (n) { if (n.getAttribute('data-node') === id) n.classList.add('on'); }); }
    fl.forEach(function (p) {
      p.addEventListener('mouseenter', function () { clear(); svg.classList.add('hl'); p.classList.add('on'); nodeOn(p.getAttribute('data-from')); nodeOn(p.getAttribute('data-to')); if (cap) cap.textContent = p.getAttribute('data-say') + '.'; });
      p.addEventListener('mouseleave', clear);
    });
    fn.forEach(function (n) {
      n.addEventListener('mouseenter', function () {
        clear(); svg.classList.add('hl'); n.classList.add('on');
        var id = n.getAttribute('data-node'), col = +id.split('-')[0], ins = 0, outs = 0;
        fl.forEach(function (p) { var f = p.getAttribute('data-from'), t = p.getAttribute('data-to'); if (f === id || t === id) { p.classList.add('on'); nodeOn(f); nodeOn(t); if (f === id) outs++; else ins++; } });
        if (cap) cap.textContent = n.getAttribute('data-say') + (col === 0 ? ', reaching ' + outs + (outs === 1 ? ' audience.' : ' audiences.') : col === 1 ? ', through ' + ins + (ins === 1 ? ' activation.' : ' activations.') : ', across ' + ins + ' audiences.');
      });
      n.addEventListener('mouseleave', clear);
    });
  });

  /* ---------- the ask box on a card: suggested questions answer in place ---------- */
  var QA = {
    'Where does it work best?': 'With wirehouse advisors, inside Fixed Income Topic Nurture. 38% of them engage with it there, and 5 meetings followed from 920 touchpoints. Its largest use is Active Management Series, with 3,100 touchpoints and 11 meetings. <a href="follow.html">Follow this content</a> to see every route.',
    'Who has been here longest?': '268 of the 410 have been at Activate for more than 60 days. Marcus Oyelaran of Cedar Ridge Advisors is one of them, at 88 days. <a href="person.html">See what he has received</a>.',
    'Which firms have more than one person here?': 'The 410 people come from 231 firms, so most firms have one or two people at this stage. Where a firm has several, one call from sales can cover them together.',
    'Why are RIAs stuck at Activate?': '410 people are at Activate and 12% of them moved on in the last 90 days. They engage with content about model fit at 52% and with performance content at 11%, and the journey sends mostly performance content at this stage.',
    'What should we put in front of them next?': 'Content about how active ETFs fit the models they run. The model fit one-pager engages 52% of them and is used in this journey alone. <a href="draft.html">Update the brief</a> to put it at the center of the stage.'
  };
  $$('section[aria-label="Assistant"]').forEach(function (sec) {
    var out = $('p', sec), inp = $('input', sec);
    function answer(q, a) { out.innerHTML = '<span style="display:block;font-weight:600;color:#262626;margin-bottom:4px">' + q.replace(/</g, '&lt;') + '</span>' + a; }
    $$('button', sec).forEach(function (b) {
      if (b.hasAttribute('data-wired')) return;
      var t = b.textContent.trim();
      if (t === 'Ask') wire(b, function () { var q = inp.value.trim(); if (!q) { inp.focus(); return; } answer(q, QA[q] || 'The prototype answers the suggested questions under this box. A live build would answer this one from the same records.'); });
      else if (t === 'Draft the brief for an RIA version') wire(b, function () { variantPanel('Where active management earns its place', true); var c = $('.hub-panel [data-agent]'); if (c) c.click(); });
      else if (QA[t]) wire(b, function () { answer(t, QA[t]); });
    });
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = $$('button', sec).filter(function (b) { return b.textContent.trim() === 'Ask'; })[0]; if (a) a.click(); } });
  });

  /* ---------- review pass: nothing on a card ends in a dead end ---------- */
  (function () {
    var wire = function (el, fn) { el.setAttribute('data-wired', '1'); el.addEventListener('click', function (e) { e.preventDefault(); fn(); }); };
    var CIDX2 = {}; (window.HUB_CONTENT || []).forEach(function (it) { CIDX2[it[0]] = it[10]; });
    var AIDX = {}; (window.HUB_ACTS || []).forEach(function (a) { AIDX[a[0]] = a[8]; });
    var actName = page === 'ria-growth' ? 'Schedule a Meeting' : page === 'active-etf' ? 'Active ETF Suite Launch' : '';
    $$('main a[href="#"], main button').forEach(function (el) {
      if (el.hasAttribute('data-wired') || el.getAttribute('data-say') || el.matches('button[aria-pressed]')) return;
      var t = el.textContent.trim();
      if (/^Suppress RIAs in the journey/.test(t)) { el.textContent = 'Ask for a priority rule'; el.setAttribute('href', 'request-priority.html'); return; }
      if (t === 'Update the brief') return wire(el, function () { location.href = 'draft.html'; });
      if (t === 'Ask about this activation') return wire(el, function () { location.href = 'ask.html'; });
      if (t === 'Send to sales as he is') return wire(el, function () { location.href = 'request-sales.html'; });
      if (t === 'Request a variant' && actName) return wire(el, function () { variantPanel(page === 'ria-growth' ? 'Model fit one-pager' : 'Active ETF performance summary', false); });
      if (t === 'Open in Salesforce') return el.setAttribute('data-say', 'Opens this record in Salesforce, where it is kept.');
      if (t === 'Edit' && page === 'advisor-page') return el.setAttribute('data-say', 'Opens the draft for editing. In the prototype the text is fixed.');
      if (t === 'Draft pages for all 42') return wire(el, function () { requestPanel('Draft pages for all 42', [['Request type', '42 pages, one for each advisor'], ['Drafted by', 'The Content agent, from approved content only'], ['Reviewed by', 'Compliance, before sales sees any of them'], ['Lands in', 'Seismic, for each advisor consultant to share'], ['AI budget', 'About $60 of the $1,500 for the month']], 'Say anything compliance should know before reviewing the batch.', 'These 42 advisors have each read our model fit content twice this month and have no open opportunity. Each page is drafted from approved fragments, with one new paragraph that speaks to the models that advisor runs. Please review them as a batch, starting with the ten who have been at Activate longest.', 'Raised in Workfront as a batch for compliance review.'); });
      if (el.tagName.toLowerCase() === 'a' && !t && el.getAttribute('aria-label')) { if (/^Activate/.test(el.getAttribute('aria-label'))) el.setAttribute('href', 'people.html'); else { el.removeAttribute('href'); el.style.cursor = 'default'; } return; }
      if (el.tagName === 'A') {
        var name = t.replace(/^DLV-\d+\s*/, '');
        var bold = $('div[style*="font-weight: 700"]', el); if (bold && AIDX[bold.textContent.trim()]) { el.setAttribute('href', AIDX[bold.textContent.trim()]); return; }
        if (CIDX2[name]) { el.setAttribute('href', CIDX2[name]); return; }
        if (/^DLV-\d+/.test(t) || (actName && name.length > 3 && name.length < 60 && !/[.?]$/.test(name))) { el.setAttribute('href', 'item.html?n=' + encodeURIComponent(name) + '&f=Deliverable&a=' + encodeURIComponent(actName) + '&s=' + encodeURIComponent('In use')); return; }
      }
    });
    if (page === 'people') {
      var chips = $$('main a[href="#"]').filter(function (a) { return /^(Everyone|More than 60 days|Read model fit twice|In another activation)$/.test(a.textContent.trim()); });
      var rows = $$('main tbody tr');
      chips.forEach(function (c) {
        wire(c, function () {
          var t = c.textContent.trim();
          chips.forEach(function (x) { var on = x === c; x.style.background = on ? '#00294B' : '#FFFFFF'; x.style.color = on ? '#FFFFFF' : '#262626'; x.style.borderColor = on ? '#00294B' : '#D9D9D9'; x.style.fontWeight = on ? '600' : '400'; });
          rows.forEach(function (r) { var td = r.children, days = parseInt(td[1].textContent, 10), show = t === 'Everyone' || (t === 'More than 60 days' && days > 60) || (t === 'Read model fit twice' && /read twice/.test(td[2].textContent)) || (t === 'In another activation' && !/^\s*None\s*$/.test(td[3].textContent)); r.hidden = !show; });
        });
      });
    }
  })();

  /* ---------- guided path ---------- */
  var TOUR = [['index.html', 'The command view', 'Four numbers, then the decisions. Open the first decision, "Rewrite the Schedule a Meeting brief around model fit".'], ['signals.html', 'Signals', 'What changed in the tools since yesterday, found by rules. Each signal leads to an action in the tool that owns the record.'], ['overlap.html', 'Who is in more than one', 'The same people sit in several activations at once, and they engage less for it. The rules are read from the customer data layer, and a change is raised as a request.'], ['ria-growth.html', 'The evidence', 'Schedule a Meeting has 410 people at Activate and 12% moved on. The thread shows where they stop and what supports each stage.'], ['people.html', 'The people', 'Who is stuck, for how long, and what they last received. 42 read model fit content twice and have no open opportunity.'], ['content.html', 'The content', '1,240 deliverables sorted by what they are doing: used more, reworked or retired. Select a number, then a deliverable.'], ['follow.html', 'Follow one piece', 'One article followed from who made it to where it went, who it reached and what it led to. The Scorecard agent suggests two changes at the end.'], ['draft.html?agent=1', 'Driving work', 'The brief can be changed by hand. Here the Brief agent has drafted the change and the three pieces of content it calls for.'], ['approve.html', 'Approval', 'Approvals run in the firm\'s own tools. Each person approves the part they own, and compliance signs off last.'], ['activity.html', 'What happened', 'Everything started through the hub, by people and by agents, where it landed and what it cost to run. The register lists each agent with its owner and its level.'], ['person.html', 'Second act: one advisor', 'Everything one person received and what he did with it. He reads model fit content and ignores performance content.'], ['advisor-page.html', 'A page for one person', 'The Content agent drafts a page for this advisor from approved content. Compliance reviews it and sales shares it from Seismic.']];
  if (qs('tour') === '1') {
    var k = Math.max(0, Math.min(TOUR.length - 1, +(qs('step') || 0))), s = TOUR[k];
    var link = function (i) { return TOUR[i][0] + (TOUR[i][0].indexOf('?') > -1 ? '&' : '?') + 'tour=1&step=' + i; };
    var bar = document.createElement('div'); bar.className = 'hub-tour'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Guided path');
    bar.innerHTML = '<div class="t"><b>Guided path, ' + (k + 1) + ' of ' + TOUR.length + ': ' + s[1] + '</b>' + s[2] + '</div>' + (k > 0 ? '<a class="b" href="' + link(k - 1) + '">Back</a>' : '') + (k < TOUR.length - 1 ? '<a class="n" href="' + link(k + 1) + '">Next</a>' : '<a class="n" href="index.html">Finish</a>') + '<a class="b" href="' + location.pathname.split('/').pop() + '" aria-label="Leave the guided path">Leave</a>';
    document.body.appendChild(bar); document.body.style.paddingBottom = '96px';
  }

  /* anything not wired says so */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('a[href="#"],button') : null;
    if (el && !el.hasAttribute('data-wired')) { e.preventDefault(); toast(el.getAttribute('data-say') || 'This control is not wired in the prototype.'); }
  });
  swapIn(document.body); if (swapOn) { document.title = swapText(document.title); new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, swapIn); }); }).observe(document.body, { childList: true, subtree: true }); }
})();
