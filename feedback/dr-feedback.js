// Darwin River feedback and gameplay stats.
//
// Add to a game page with:
//   <script src="https://darwinriver.github.io/feedback/dr-feedback.js"
//           data-game="advolition" data-version="2.0" defer></script>
//
// Then, from the game:
//   window.DR?.track('battle_end', { robots: 4, ticks: 10000 });   // count a moment
//   window.DR?.askFeedback({ context: 'battle_end', question: 'How was that battle?' });
//
// Events hold only small numbers and names chosen by the game, never what the
// player typed. Browsers that send Global Privacy Control or Do Not Track, and
// players who opt out on darwinriver.github.io/privacy.html, send no events.
// Feedback is only ever sent when the player presses Send.
(function () {
  'use strict';

  // The public (anon) key is meant to be in web pages: the database only lets
  // it add rows, never read them.
  var SUPABASE_URL = 'https://mozcjrbgqhlotiejnmoi.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_RFykj8V8cIquUUKWslmNTQ_jZB6xXxO';   // public key: insert-only

  var script = document.currentScript;
  var GAME = (script && script.dataset.game) || 'site';
  var VERSION = (script && script.dataset.version) || null;
  var PRIVACY_URL = 'https://darwinriver.github.io/privacy.html';
  var configured = !!(SUPABASE_URL && SUPABASE_KEY);

  function store(kind) {
    try { var s = window[kind]; s.setItem('dr-test', '1'); s.removeItem('dr-test'); return s; }
    catch (e) { return null; }
  }
  var local = store('localStorage'), session = store('sessionStorage');
  function get(s, k) { try { return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function set(s, k, v) { try { if (s) s.setItem(k, v); } catch (e) {} }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }

  // A copy of a game running on a developer's own computer (a local server, a file, or an automated test) sends
  // nothing, so tests never put data in the real database. Set localStorage 'dr-allow-local' to '1' to test sending.
  var devHost = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(location.hostname);
  if (devHost && get(local, 'dr-allow-local') !== '1') configured = false;

  var sessionId = get(local, 'dr-sid') || uuid(); set(local, 'dr-sid', sessionId);   // this browser
  var visitId = get(session, 'dr-vid') || uuid(); set(session, 'dr-vid', visitId);   // this tab's visit

  function optedOut() {
    return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
      get(local, 'dr-optout') === '1';
  }

  function post(table, rows, keepalive) {
    if (!configured) return Promise.resolve(false);
    return fetch(SUPABASE_URL + '/rest/v1/' + table, {
      method: 'POST', keepalive: !!keepalive,
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY, Prefer: 'return=minimal' },
      body: JSON.stringify(rows)
    }).then(function (r) { return r.ok; }, function () { return false; });
  }

  // ---- Events: queued and sent in batches. ----
  var queue = [], sentThisPage = 0, MAX_PER_PAGE = 300, timer = null;

  function clean(props) {
    var out = {};
    if (!props || typeof props !== 'object') return out;
    Object.keys(props).slice(0, 20).forEach(function (k) {
      var v = props[k];
      if (typeof v === 'number' && isFinite(v)) out[k] = v;
      else if (typeof v === 'boolean') out[k] = v;
      else if (typeof v === 'string') out[k] = v.slice(0, 60);
      else if (Array.isArray(v)) out[k] = v.slice(0, 8).map(function (x) { return typeof x === 'number' ? x : String(x).slice(0, 40); });
    });
    return out;
  }

  function track(event, props) {
    if (optedOut() || sentThisPage >= MAX_PER_PAGE) return;
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(event)) return;
    sentThisPage++;
    queue.push({ game: GAME, event: event, props: clean(props), game_version: VERSION,
      session_id: sessionId, visit_id: visitId });
    if (queue.length >= 20) flush(); else if (!timer) timer = setTimeout(flush, 10000);
  }

  function flush(keepalive) {
    clearTimeout(timer); timer = null;
    if (!queue.length) return;
    var rows = queue.splice(0, queue.length);
    post('events', rows, keepalive);
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(true); });
  window.addEventListener('pagehide', function () { flush(true); });

  // Errors in the game's own code (not in a player's robot program).
  var errorsSent = 0;
  window.addEventListener('error', function (e) {
    if (errorsSent++ >= 5) return;
    var file = String(e.filename || '').split('/').pop();
    track('js_error', { message: String(e.message || 'error').slice(0, 60), file: file, line: e.lineno || 0 });
  });

  // ---- Feedback panel. ----
  var css = '\
.dr-fb{position:fixed;right:16px;bottom:16px;z-index:2147483000;width:min(340px,calc(100vw - 32px));\
background:#1d2026;color:#eceef2;border:1px solid #2c3038;border-radius:12px;padding:14px 16px;\
font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4)}\
.dr-fb h2{font-size:15px;margin:0 28px 10px 0}\
.dr-fb .dr-x{position:absolute;top:8px;right:8px;background:none;border:0;color:#a2a8b3;font-size:20px;line-height:1;cursor:pointer;padding:4px 8px}\
.dr-fb .dr-faces{display:flex;gap:8px;margin-bottom:10px}\
.dr-fb .dr-faces button{flex:1;font-size:24px;padding:6px 0;border-radius:8px;border:1px solid #2c3038;background:#14161a;cursor:pointer}\
.dr-fb .dr-faces button[aria-pressed=true]{border-color:#4cc2ad;background:#173a36}\
.dr-fb label{display:block;color:#a2a8b3;font-size:13px;margin:8px 0 4px}\
.dr-fb textarea,.dr-fb input[type=email]{width:100%;box-sizing:border-box;background:#14161a;color:#eceef2;border:1px solid #2c3038;border-radius:8px;padding:8px;font:inherit}\
.dr-fb textarea{min-height:70px;resize:vertical}\
.dr-fb .dr-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}\
.dr-fb .dr-send{background:#4cc2ad;color:#0e1220;border:0;border-radius:8px;padding:8px 16px;font-weight:600;cursor:pointer}\
.dr-fb .dr-send:disabled{opacity:.5;cursor:default}\
.dr-fb .dr-small{font-size:12px;color:#a2a8b3}.dr-fb .dr-small a{color:inherit}\
.dr-fb .dr-never{background:none;border:0;color:#a2a8b3;font-size:12px;text-decoration:underline;cursor:pointer;padding:0}\
.dr-fb .dr-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}\
.dr-tab{position:fixed;right:0;bottom:30%;z-index:2147482999;writing-mode:vertical-rl;transform:rotate(180deg);\
background:#1a6f66;color:#fff;border:0;border-radius:0 8px 8px 0;padding:10px 6px;font:600 13px system-ui,sans-serif;cursor:pointer;opacity:.85}\
.dr-tab:hover{opacity:1}';

  function addStyle() {
    if (document.getElementById('dr-fb-style')) return;
    var s = document.createElement('style'); s.id = 'dr-fb-style'; s.textContent = css;
    document.head.appendChild(s);
  }

  var open = null, battlesThisVisit = 0;
  var DAY = 86400000;

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }

  function showPanel(opts) {
    if (open) return;
    addStyle();
    opts = opts || {};
    var context = String(opts.context || 'manual').slice(0, 40);
    var box = el('div', { 'class': 'dr-fb', role: 'dialog', 'aria-label': 'Feedback' });
    var close = el('button', { 'class': 'dr-x', type: 'button', 'aria-label': 'Close' }, '×');
    var title = el('h2', {}, opts.question || 'How are you finding it?');
    var faces = el('div', { 'class': 'dr-faces', role: 'group', 'aria-label': 'Your reaction' });
    var reaction = null;
    [['😞', 1, 'Not good'], ['😐', 2, 'OK'], ['🙂', 3, 'Good']].forEach(function (f) {
      var b = el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': f[2], title: f[2] }, f[0]);
      b.onclick = function () {
        reaction = f[1];
        Array.prototype.forEach.call(faces.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
        update();
      };
      faces.appendChild(b);
    });
    var cl = el('label', { 'for': 'dr-fb-comment' }, opts.prompt || 'What would you change? (optional)');
    var comment = el('textarea', { id: 'dr-fb-comment', maxlength: '2000' });
    var el2 = el('label', { 'for': 'dr-fb-email' }, 'Email, only if you would like a reply (optional)');
    var email = el('input', { id: 'dr-fb-email', type: 'email', maxlength: '200', autocomplete: 'email' });
    var hp = el('input', { 'class': 'dr-hp', type: 'text', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', name: 'website' });
    var row = el('div', { 'class': 'dr-row' });
    var note = el('span', { 'class': 'dr-small' });
    note.innerHTML = 'Please don\'t include your name. <a href="' + PRIVACY_URL + '" target="_blank" rel="noopener">Privacy</a>';
    var send = el('button', { 'class': 'dr-send', type: 'button' }, 'Send');
    row.append(note, send);
    var never = el('button', { 'class': 'dr-never', type: 'button' }, "Don't ask me again");
    if (opts.auto) { var nr = el('div', { 'class': 'dr-row' }); nr.appendChild(never); }
    box.append(close, title, faces, cl, comment, el2, email, hp, row);
    if (opts.auto) box.appendChild(nr);

    function update() { send.disabled = !(reaction || comment.value.trim()); }
    comment.addEventListener('input', update); update();

    function finish(how) {
      set(local, 'dr-asked-' + GAME, String(Date.now()));
      if (open) { open.remove(); open = null; }
      document.removeEventListener('keydown', onKey);
      track('feedback_' + how, { context: context });
    }
    function onKey(e) { if (e.key === 'Escape') finish('closed'); }
    document.addEventListener('keydown', onKey);
    close.onclick = function () { finish('closed'); };
    never.onclick = function () { set(local, 'dr-never-' + GAME, '1'); finish('never'); };
    send.onclick = function () {
      if (hp.value) { finish('sent'); return; }   // a bot filled the hidden field
      send.disabled = true; send.textContent = 'Sending…';
      var row = { game: GAME, reaction: reaction, comment: comment.value.trim().slice(0, 2000) || null,
        email: email.value.trim().slice(0, 200) || null, context: context, game_version: VERSION,
        session_id: sessionId, visit_id: visitId };
      post('feedback', [row]).then(function (ok) {
        if (!ok && configured) { send.disabled = false; send.textContent = 'Try again'; return; }
        box.innerHTML = ''; box.append(close, el('h2', {}, 'Thank you!'),
          el('p', { 'class': 'dr-small' }, 'Your feedback goes straight to the people who make the game.'));
        set(local, 'dr-asked-' + GAME, String(Date.now()));
        track('feedback_sent', { context: context });
        setTimeout(function () { if (open === box) { box.remove(); open = null; } }, 3000);
      });
    };
    document.body.appendChild(box);
    open = box;
    (opts.auto ? faces.firstChild : comment).focus({ preventScroll: true });
  }

  // Called by the game at a natural pause (a battle ended...). It only opens
  // the panel now and then: from the second such moment in a visit, at most
  // once every 7 days, and never after "Don't ask me again".
  function askFeedback(opts) {
    battlesThisVisit++;
    if (get(local, 'dr-never-' + GAME) === '1') return false;
    var last = +get(local, 'dr-asked-' + GAME) || 0;
    if (battlesThisVisit < 2 || Date.now() - last < 7 * DAY) return false;
    showPanel(Object.assign({}, opts, { auto: true }));
    return true;
  }

  // An always-available "Feedback" tab, unless the page says data-tab="false".
  function addTab() {
    if (script && script.dataset.tab === 'false') return;
    addStyle();
    var tab = el('button', { 'class': 'dr-tab', type: 'button' }, 'Feedback');
    tab.onclick = function () { showPanel({ context: 'tab', question: 'Tell us what you think' }); };
    document.body.appendChild(tab);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addTab); else addTab();

  window.DR = { track: track, askFeedback: askFeedback, openFeedback: showPanel, flush: flush,
    optOut: function () { set(local, 'dr-optout', '1'); queue = []; },
    optIn: function () { set(local, 'dr-optout', '0'); }, optedOut: optedOut, game: GAME };
  track('page_view', { path: location.pathname.slice(0, 60) });
})();
