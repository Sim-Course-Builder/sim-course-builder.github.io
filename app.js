/* GSPro Course Builder - app */
(function () {
  'use strict';
  const CB = window.CB;
  const esc = CB.esc;
  const $ = function (sel) { return document.querySelector(sel); };
  const PHASE_COUNT = 12;
  const POLL_MS = 30000;
  const UPDATE_CHECK_MS = 60 * 60 * 1000;
  const fsOK = 'showDirectoryPicker' in window;

  // ---------------- storage ----------------
  const idb = (function () {
    let dbp = null;
    function db() {
      if (!dbp) dbp = new Promise(function (res, rej) {
        const r = indexedDB.open('gspro-course-builder', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      });
      return dbp;
    }
    return {
      get: async function (k) {
        const d = await db();
        return new Promise(function (res, rej) {
          const q = d.transaction('kv').objectStore('kv').get(k);
          q.onsuccess = function () { res(q.result); };
          q.onerror = function () { rej(q.error); };
        });
      },
      set: async function (k, v) {
        const d = await db();
        return new Promise(function (res, rej) {
          const t = d.transaction('kv', 'readwrite');
          t.objectStore('kv').put(v, k);
          t.oncomplete = function () { res(); };
          t.onerror = function () { rej(t.error); };
        });
      }
    };
  })();
  const ls = {
    get: function (k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } }
  };

  // ---------------- state ----------------
  const S = {
    view: 'start',
    bundle: null,           // content/version.json
    pb: '',                 // bundled (latest) playbook text
    phases: [],
    installs: [],
    courses: [],
    current: null,          // course object
    draft: { name: '', city: '', folderPath: '', pickedName: '' },
    pickedHandle: null,
    setupLog: [],
    setupDone: false,
    perm: 'unknown',        // granted | prompt | denied | none
    status: null, statusErr: '',
    outbox: [], outboxAll: false,
    coursePbVersion: null,
    pics: [], picUrls: [],
    selPhase: null,
    pendingUpdate: null,
    busy: false
  };
  let pollTimer = null;
  let deferredInstall = null;

  // ---------------- small ui helpers ----------------
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 4200);
  }
  async function copy(text, label) {
    try { await navigator.clipboard.writeText(text); toast((label || 'Copied') + ' to the clipboard.'); }
    catch (e) { toast('Copy failed: select the text and press Ctrl+C.'); }
  }
  function marksKey() { return 'marks:' + (S.current ? S.current.id : '-'); }
  function ticksKey() { return 'ticks'; }
  function settings() { return ls.get('settings', { updateMode: 'ask' }); }
  function ago(iso) {
    const t = Date.parse(iso);
    if (!t) return '';
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    const h = Math.round(m / 60);
    if (h < 48) return h + ' h ago';
    return Math.round(h / 24) + ' days ago';
  }
  function whoClass(w) { return w === 'Claude Code' ? 'Claude' : (w === 'You' || w === 'Helper' || w === 'Both') ? w : 'Claude'; }

  // ---------------- file system ----------------
  async function permOf(handle, ask) {
    if (!handle) return 'none';
    const opts = { mode: 'readwrite' };
    let p = await handle.queryPermission(opts);
    if (p !== 'granted' && ask) p = await handle.requestPermission(opts);
    return p;
  }
  async function courseDir(course, create) {
    if (!course || !course.handle) return null;
    if (course.mode === 'course') return course.handle;
    return course.handle.getDirectoryHandle(course.folderName, { create: !!create });
  }
  async function notesDir(course) {
    if (!course || course.mode === 'course') return null;
    try { return await course.handle.getDirectoryHandle(course.folderName + '_ClaudeOutput'); } catch (e) { return null; }
  }
  async function exists(dir, name, kind) {
    try {
      if (kind === 'dir') await dir.getDirectoryHandle(name);
      else await dir.getFileHandle(name);
      return true;
    } catch (e) { return false; }
  }
  async function readText(dir, name) {
    try {
      const segs = name.split('/');
      let d = dir;
      for (let k = 0; k < segs.length - 1; k++) d = await d.getDirectoryHandle(segs[k]);
      const f = await (await d.getFileHandle(segs[segs.length - 1])).getFile();
      return await f.text();
    } catch (e) { return null; }
  }
  async function writeFile(dir, path, data) {
    const segs = path.split('/');
    let d = dir;
    for (let k = 0; k < segs.length - 1; k++) d = await d.getDirectoryHandle(segs[k], { create: true });
    const fh = await d.getFileHandle(segs[segs.length - 1], { create: true });
    const w = await fh.createWritable();
    await w.write(data);
    await w.close();
  }
  async function appendFile(dir, name, text) {
    const fh = await dir.getFileHandle(name, { create: true });
    const size = (await fh.getFile()).size;
    const w = await fh.createWritable({ keepExistingData: true });
    await w.seek(size);
    await w.write(text);
    await w.close();
  }
  async function getByRel(cDir, nDirParent, rel) {
    const r = CB.resolveRel(rel);
    if (!r || !r.segs.length) return null;
    let d = cDir;
    if (r.up === 1) { if (!nDirParent) return null; d = nDirParent; }
    try {
      for (let k = 0; k < r.segs.length - 1; k++) d = await d.getDirectoryHandle(r.segs[k]);
      return await (await d.getFileHandle(r.segs[r.segs.length - 1])).getFile();
    } catch (e) { return null; }
  }
  async function scanImages(dir, depth, acc, prefix) {
    if (!dir || depth < 0 || acc.length > 600) return acc;
    for await (const [name, h] of dir.entries()) {
      if (acc.length > 600) break;
      if (h.kind === 'file' && /\.(png|jpe?g)$/i.test(name)) {
        try { const f = await h.getFile(); acc.push({ file: f, caption: prefix + name }); } catch (e) { /* skip */ }
      } else if (h.kind === 'directory' && !/^(_recovery_backups|\.|node_modules|Library|Temp)/.test(name)) {
        await scanImages(h, depth - 1, acc, prefix + name + '/');
      }
    }
    return acc;
  }

  // ---------------- content ----------------
  async function loadBundle() {
    try {
      const r = await fetch('content/version.json', { cache: 'no-store' });
      S.bundle = await r.json();
    } catch (e) {
      S.bundle = S.bundle || { playbook_version: '?', app_version: '?' };
    }
    try {
      const r = await fetch('content/COURSE_BUILD_PLAYBOOK.md?v=' + encodeURIComponent(S.bundle.playbook_version || ''));
      S.pb = await r.text();
    } catch (e) { S.pb = S.pb || ''; }
    S.phases = CB.splitPhases(S.pb);
    S.installs = CB.installsFromPlaybook(S.pb);
    $('#verPill').textContent = 'Playbook ' + (CB.playbookVersion(S.pb) || S.bundle.playbook_version || '?');
  }
  async function fetchBytes(path) {
    const r = await fetch(path + '?v=' + encodeURIComponent((S.bundle && (S.bundle.toolkit_version || S.bundle.playbook_version)) || ''));
    if (!r.ok) throw new Error('Could not load ' + path);
    return r.arrayBuffer();
  }

  // ---------------- courses ----------------
  async function loadCourses() {
    S.courses = (await idb.get('courses')) || [];
    const cur = await idb.get('currentId');
    S.current = S.courses.find(function (c) { return c.id === cur; }) || S.courses[S.courses.length - 1] || null;
  }
  async function saveCourses() {
    await idb.set('courses', S.courses);
    await idb.set('currentId', S.current ? S.current.id : null);
  }

  // ---------------- views ----------------
  function setView(v) {
    S.view = v;
    document.querySelectorAll('.nav [data-view]').forEach(function (b) {
      if (b.dataset.view === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    clearInterval(pollTimer);
    if (v === 'dash') {
      refreshDash();
      pollTimer = setInterval(function () { if (!document.hidden) refreshDash(true); }, POLL_MS);
    }
    render();
    if (v === 'playbook' && location.hash.indexOf('#phase-') === 0) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView();
    } else window.scrollTo(0, 0);
  }
  function render() {
    const fn = { start: viewStart, dash: viewDash, playbook: viewPlaybook, settings: viewSettings }[S.view];
    $('#view').innerHTML = fn();
    renderUpdateBanner();
  }

  // ----- start -----
  function viewStart() {
    const ticks = ls.get(ticksKey(), {});
    const d = S.draft;
    const folderName = CB.safeFolderName(d.name) || '[Course name]';
    const folderPath = d.folderPath || ('C:\\OPCD Projects\\' + folderName);
    const v = { course: d.name.trim() || '[COURSE]', city: d.city.trim() || '[CITY, STATE/COUNTRY]', folder: folderPath };
    const ready = d.name.trim() && d.city.trim();
    const done = S.installs.filter(function (x, i) { return ticks[i]; }).length;
    const starter = CB.starterMessage(S.pb, v);
    const helper = CB.helperMessage(S.pb, v) || '';
    let h = '';
    if (!fsOK) h += '<div class="banner"><div class="msg"><div class="kicker">Wrong browser</div><div class="title">Open this app in Microsoft Edge or Google Chrome.</div><div class="soft">Other browsers can\'t create your course folder.</div></div></div>';
    if (S.current && !S.setupDone) {
      h += '<div class="banner info"><div class="msg"><div class="kicker">Build in progress</div><div class="title">' + esc(S.current.name) + ' is already set up.</div></div><button type="button" class="btn primary" data-act="goDash">Open my dashboard</button></div>';
    }
    h += '<section class="panel"><div class="kicker">Playbook ' + esc(CB.playbookVersion(S.pb) || '') + ' · toolkit included</div>' +
      '<h1 style="font-size:32px">Build a GSPro course with Claude</h1>' +
      '<p class="soft" style="margin:0;max-width:760px">This app is all you need: the playbook and the toolkit are inside it. Do these steps once. After that Claude Code does the building and the dashboard shows every phase. Basic guide: always check Claude\'s work, and if something isn\'t right, say so. Creative thinking is encouraged.</p></section>';
    // 1 installs
    h += '<section class="panel"><div class="row between"><h2>1 · Install the tools</h2><span class="mute small">' + done + ' of ' + S.installs.length + ' ticked</span></div>' +
      '<p class="soft small" style="margin:0">In this order. Tick each one when it\'s installed.</p><div class="checks">';
    S.installs.forEach(function (it, i) {
      h += '<label class="check"><input type="checkbox" data-tick="' + i + '"' + (ticks[i] ? ' checked' : '') + '><span class="n">' + esc(it.name) + '</span>' +
        (it.url ? '<a href="' + esc(it.url) + '" target="_blank" rel="noopener" class="small">' + (/youtu/.test(it.url) ? 'Video' : 'Download') + '</a>' : '<span class="mute small" title="' + esc(it.note) + '">OPCD Discord</span>') + '</label>';
    });
    h += '</div></section>';
    // 2 course
    h += '<section class="panel"><h2>2 · Your course</h2><div class="row">' +
      '<label class="field"><span>Course name</span><input type="text" data-bind="name" value="' + esc(d.name) + '" placeholder="e.g. Pine Valley Golf Club" autocomplete="off"></label>' +
      '<label class="field"><span>City, state or country</span><input type="text" data-bind="city" value="' + esc(d.city) + '" placeholder="e.g. Austin, TX" autocomplete="off"></label></div>' +
      '<label class="field"><span>Full path of the course folder (as File Explorer shows it)</span><input type="text" data-bind="folderPath" value="' + esc(folderPath) + '"></label>' +
      '<p class="mute small" style="margin:0">Keep it on the PC\'s internal drive. Make the <b>C:\\OPCD Projects</b> folder in File Explorer first if it doesn\'t exist yet.</p></section>';
    // 3 setup
    h += '<section class="panel"><h2>3 · Set up the course folder</h2>' +
      '<p class="soft" style="margin:0">Pick your <b>OPCD Projects</b> folder (or an existing course folder). The app makes the course folder in it and adds the playbook, the toolkit, the inbox and outbox, and the dashboard status file. It never deletes or replaces your files. Your browser asks once to allow this.</p>' +
      '<div class="row"><button type="button" class="btn big ' + (S.setupDone ? 'done' : 'warn') + '" data-act="setup"' + (ready && fsOK && !S.busy ? '' : ' disabled') + '>' + (S.setupDone ? 'Folder ready' : S.busy ? 'Setting up…' : 'Start: set up my course folder') + '</button>' +
      (ready ? '' : '<span class="mute small">Fill in the course name and city first.</span>') + '<span class="mute small">Nothing is uploaded. Everything stays on your PC.</span></div>';
    if (S.setupLog.length) {
      h += '<div class="log">' + S.setupLog.map(function (l) { return '<div><span class="' + (l.ok ? 'ok' : 'bad') + '">' + (l.ok ? '✓' : '✗') + '</span> ' + esc(l.text) + '</div>'; }).join('') + '</div>';
    }
    h += '</section>';
    // 4 claude code
    h += '<section class="panel hl"><h2>4 · Start Claude Code</h2><ol class="howto">' +
      '<li>Open the Claude app, click <b>Code</b>, choose <b>Local</b>, then <b>Open folder…</b> and pick your course folder (' + esc(folderPath) + ').</li>' +
      '<li>Choose how much Claude asks you: <b>Manual</b> while you\'re learning, <b>Accept edits</b> or <b>Auto</b> for long jobs.</li>' +
      '<li>Copy this Starter message, paste it into Claude Code and send it. Answer its permission pop-ups.</li></ol>' +
      '<pre class="msgbox" id="starterBox">' + esc(starter) + '</pre>' +
      '<div class="row"><button type="button" class="btn primary big" data-act="copyStarter"' + (ready ? '' : ' disabled') + '>Copy Starter message</button></div></section>';
    // 5 helper
    h += '<section class="panel"><h2>5 · Start your helper chat</h2><ol class="howto">' +
      '<li>In Claude, make a <b>Project</b> named after your course and start a new chat in it. Use the Claude desktop app linked to this PC so the helper can read your course folder.</li>' +
      '<li>Copy this message and send it. The helper is the chat you talk to; it checks Claude Code\'s work and brings you only real decisions.</li></ol>' +
      '<pre class="msgbox">' + esc(helper) + '</pre>' +
      '<div class="row"><button type="button" class="btn primary" data-act="copyHelper"' + (ready ? '' : ' disabled') + '>Copy helper message</button>' +
      '<button type="button" class="btn big" data-act="goDash"' + (S.current ? '' : ' disabled') + '>Open my build dashboard</button></div></section>';
    return h;
  }

  // ----- dashboard -----
  function viewDash() {
    const c = S.current;
    if (!c) return '<section class="panel"><h2>No course yet</h2><p class="soft" style="margin:0">Set up your course on the Start page first.</p><div><button type="button" class="btn primary" data-act="go" data-to="start">Go to Start</button></div></section>';
    let h = '';
    const st = S.status;
    const stateTxt = !st ? 'No status from Claude Code yet' : (st.state === 'waiting' ? 'Waiting for you' : st.state === 'idle' ? 'Claude Code idle' : 'Claude Code working') + (st.updated ? ' · updated ' + ago(st.updated) : '');
    const dotCls = !st ? '' : st.state === 'waiting' ? 'wait' : st.state === 'idle' ? '' : 'on';
    h += '<header class="row between"><div style="display:flex;flex-direction:column;gap:4px"><div class="kicker">GSPro course build</div><h1 style="font-size:30px">' + esc(c.name) + '</h1>' +
      '<div class="mute small">' + esc(c.folderPath || '') + ' · course playbook ' + esc(S.coursePbVersion || '?') + '</div></div>' +
      '<div class="row"><span class="pill"><span class="dot8 ' + dotCls + '"></span>' + esc(stateTxt) + '</span>' +
      '<button type="button" class="btn" data-act="refresh">Refresh</button></div></header>';
    if (S.perm !== 'granted') {
      h += '<div class="banner info"><div class="msg"><div class="kicker">Folder access</div><div class="title">Allow the app to see your course folder again</div><div class="soft">Your browser asks after a restart. It only works on the folder you picked.</div></div><button type="button" class="btn primary" data-act="reconnect">Reconnect</button></div>';
    }
    // waiting banner
    let w = st && st.waiting && (st.waiting.title || st.waiting.reply) ? st.waiting : null;
    if (!w && S.outbox[0] && S.outbox[0].waiting) w = { title: S.outbox[0].title, detail: S.outbox[0].body.slice(0, 400) };
    if (w) {
      h += '<section class="banner" aria-label="Waiting for you"><div class="msg"><div class="kicker">Waiting for you</div><div class="title">' + esc(w.title || 'Claude Code needs you') + '</div>' +
        (w.detail ? '<div class="soft" style="white-space:pre-wrap">' + esc(w.detail) + '</div>' : '') +
        (w.reply ? '<code class="reply" id="waitReply">' + esc(w.reply) + '</code>' : '') + '</div><div class="row">' +
        (w.reply ? '<button type="button" class="btn warn" data-act="copyReply">Copy reply</button>' : '') +
        (w.video ? '<a class="btn ghost-orange" href="' + esc(w.video) + '" target="_blank" rel="noopener">Watch the video</a>' : '') + '</div></section>';
    }
    // phases
    let doneCount = 0;
    const cards = S.phases.map(function (p) {
      const s = CB.phaseState(st, p.num);
      if (s === 'done') doneCount++;
      const sel = S.selPhase === p.num;
      return '<button type="button" class="phase ' + s + (sel ? ' sel' : '') + '" data-act="phase" data-p="' + p.num + '"><span class="mark ' + s + '">' + (s === 'done' ? '✓' : s === 'now' ? '!' : '') + '</span>' +
        '<span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lbl">Phase ' + p.num + ' · ' + (s === 'done' ? 'Done' : s === 'now' ? 'Current' : 'Not started') + '</span><span class="nm">' + esc(p.name) + '</span></span></button>';
    }).join('');
    const total = S.phases.length || PHASE_COUNT;
    h += '<section class="panel" id="phases"><div class="row between"><h2>All phases</h2><span class="mute small">' + doneCount + ' of ' + total + ' done · tap a phase to see its steps</span></div>' +
      '<div class="progress"><div style="width:' + Math.round(doneCount / total * 100) + '%"></div></div><div class="phases">' + cards + '</div></section>';
    // columns
    h += '<div class="cols"><div class="main">' + phasePanel() + picturesPanel() + '</div><aside class="side">' + checksPanel() + reportsPanel() + '</aside></div>';
    return h;
  }
  function phasePanel() {
    const st = S.status;
    const pk = S.selPhase == null ? (st && typeof st.phase_current === 'number' ? st.phase_current : 0) : S.selPhase;
    const p = S.phases.find(function (x) { return x.num === pk; }) || { num: pk, name: 'Phase ' + pk, videos: [] };
    const ps = CB.phaseState(st, pk);
    const marks = ls.get(marksKey(), {});
    const steps = CB.stepsFor(st, pk);
    let doneN = 0;
    const rows = steps.map(function (s, j) {
      const key = pk + '-' + j;
      const m = marks[key];
      const isVoid = m === 'void' || s.status === 'skipped';
      const isDone = !isVoid && (s.status === 'done' || (!s.status && ps === 'done'));
      const isNow = !isVoid && !isDone && s.status === 'now';
      if (isDone) doneN++;
      const mine = s.who === 'You';
      const sent = m === 'sent' || m === 'told';
      let note = '';
      if (isVoid) note = 'Cancelled. Claude Code was told to skip this step (or stop it if it had started).';
      else if (m === 'sent') note = 'Sent to Claude Code\'s inbox. It picks it up within a minute while its wait loop runs.';
      else if (m === 'told') note = 'Claude Code was told you finished this. It will check and move on.';
      const mainBtn = isVoid ? '<button type="button" class="btn" disabled>Cancelled</button>' :
        isDone ? '<button type="button" class="btn done" disabled>Done</button>' :
        '<button type="button" class="btn ' + (sent ? 'done' : mine ? 'ghost-orange' : 'primary') + '" data-act="' + (mine ? 'did' : 'send') + '" data-p="' + pk + '" data-j="' + j + '">' + (sent ? (mine ? 'Told Claude Code' : 'Sent') : (mine ? 'I did this' : 'Send to Claude Code')) + '</button>';
      const cancelBtn = isDone ? '' : '<button type="button" class="btn ' + (isVoid ? '' : 'ghost-red') + '" data-act="void" data-p="' + pk + '" data-j="' + j + '">' + (isVoid ? 'Restore' : 'Cancel') + '</button>';
      return '<div class="step' + (isVoid ? ' void' : '') + '"><span class="mark sm ' + (isVoid ? 'void' : isDone ? 'done' : isNow ? 'now' : '') + '">' + (isVoid ? '–' : isDone ? '✓' : isNow ? '!' : '') + '</span>' +
        '<div class="body"><div class="txt">' + esc(s.text) + '</div><div class="row small" style="gap:10px"><span class="who ' + whoClass(s.who) + '">' + esc(s.who) + '</span></div>' +
        (note ? '<div class="note">' + esc(note) + '</div>' : '') + '</div><div class="acts">' + mainBtn + cancelBtn + '</div></div>';
    }).join('');
    const vids = p.videos.slice(0, 12).map(function (v) { return '<a href="' + esc(v.url) + '" target="_blank" rel="noopener">' + esc(v.title) + '</a>'; }).join('');
    return '<section class="panel hl" id="steps"><div class="row between"><div style="display:flex;flex-direction:column;gap:4px"><span class="kicker">Phase ' + pk + ' · ' + (ps === 'done' ? 'Done' : ps === 'now' ? 'Current' : 'Not started') + '</span><h2 style="font-size:22px">' + esc(p.name) + '</h2></div>' +
      '<div class="row"><button type="button" class="btn" data-act="fullInstr" data-p="' + pk + '">Full instructions</button><a class="btn" href="#phases">All phases</a></div></div>' +
      '<span class="mute small">' + doneN + ' of ' + steps.length + ' steps done' + (st && st.phases && st.phases[pk] && st.phases[pk].steps ? ' · steps from Claude Code' : ' · short version of the playbook') + '</span>' + rows +
      (vids ? '<div class="kicker">Videos for this phase</div><div class="videos">' + vids + (p.videos.length > 12 ? '<a href="#" data-act="fullInstr" data-p="' + pk + '">All ' + p.videos.length + ' videos</a>' : '') + '</div>' : '') +
      '<p class="mute small" style="margin:0">Send and Cancel write to Claude Code\'s inbox. Your OK for FBX export, Unity imports and builds, Arborist, GSPro, passwords and purchases still goes in Claude Code\'s own chat.</p></section>';
  }
  function picturesPanel() {
    let g = '';
    if (!S.pics.length) g = '<div class="empty">No pictures yet. Before/after shots, renders and benchmark results appear here as Claude Code makes them.</div>';
    else g = '<div class="gallery">' + S.pics.map(function (p, k) { return '<figure><img src="' + S.picUrls[k] + '" alt="' + esc(p.caption) + '" data-act="zoom" data-k="' + k + '" loading="lazy"><figcaption>' + esc(p.caption) + '</figcaption></figure>'; }).join('') + '</div>';
    return '<section class="panel"><div class="row between"><h2>Pictures</h2><span class="mute small">Newest first</span></div>' + g + '</section>';
  }
  function checksPanel() {
    const c = (S.status && S.status.checks) || {};
    function v(x, d) { return x == null || x === '' ? d : esc(String(x)); }
    return '<section class="panel"><h2>Final checks</h2><div class="stats">' +
      '<div class="stat"><div class="mute small">Benchmark score</div><div class="v">' + v(c.benchmark, '—') + '</div></div>' +
      '<div class="stat"><div class="mute small">Lowest hole</div><div class="v">' + v(c.lowest_hole, '—') + '</div></div>' +
      '<div class="stat"><div class="mute small">Tee images</div><div style="font-weight:600">' + v(c.tee_images, 'Not yet') + '</div></div>' +
      '<div class="stat"><div class="mute small">Installed in GSPro</div><div style="font-weight:600">' + v(c.installed, 'Not yet') + '</div></div></div></section>';
  }
  function reportsPanel() {
    const list = S.outboxAll ? S.outbox : S.outbox.slice(0, 4);
    const body = list.length ? list.map(function (r) {
      return '<div class="report"><div class="t">' + (r.waiting ? '<span class="who You">Waiting</span> ' : '') + esc(r.title) + '</div><div class="b">' + esc(r.body.slice(0, 600)) + '</div></div>';
    }).join('') : '<div class="empty">Claude Code\'s reports (HELPER_OUTBOX.md) appear here.</div>';
    return '<section class="panel"><h2>Latest reports</h2>' + body +
      (S.outbox.length > 4 ? '<button type="button" class="btn" data-act="moreReports">' + (S.outboxAll ? 'Show fewer' : 'Show more') + '</button>' : '') + '</section>';
  }

  // ----- playbook -----
  function viewPlaybook() {
    const nav = S.phases.map(function (p) { return '<a href="#phase-' + p.num + '" data-act="jump" data-id="phase-' + p.num + '">' + p.num + ' · ' + esc(p.name) + '</a>'; }).join('');
    if (!viewPlaybook._html || viewPlaybook._src !== S.pb) { viewPlaybook._html = CB.renderMarkdown(S.pb); viewPlaybook._src = S.pb; }
    return '<div class="pb"><nav class="pbnav panel" aria-label="Phases"><a href="#" data-act="jump" data-id="top">Top</a><a href="#" data-act="jump" data-id="h-before-you-begin">Before you begin</a>' + nav +
      '<a href="#" data-act="jump" data-id="h-troubleshooting">Troubleshooting</a></nav><article class="pbdoc" id="top">' + viewPlaybook._html + '</article></div>';
  }

  // ----- settings -----
  function viewSettings() {
    const s = settings();
    const b = S.bundle || {};
    let h = '<section class="panel"><h2>Updates</h2><p class="soft" style="margin:0">The app itself always opens at its newest version. This setting is for the playbook and toolkit copies inside your course folder, which Claude Code reads.</p>' +
      '<label class="radio"><input type="radio" name="um" value="auto" data-act="mode"' + (s.updateMode === 'auto' ? ' checked' : '') + '><span><b>Update automatically</b><br><span class="mute small">When a newer playbook comes out, the app backs up your old copy, puts the new one in your course folder and tells Claude Code.</span></span></label>' +
      '<label class="radio"><input type="radio" name="um" value="ask" data-act="mode"' + (s.updateMode !== 'auto' ? ' checked' : '') + '><span><b>Ask me first</b> (recommended while a phase is under way)<br><span class="mute small">You see what changed and choose when to update.</span></span></label>' +
      '<div class="row"><button type="button" class="btn" data-act="checkUpdates">Check for updates now</button><span class="mute small">Latest playbook ' + esc(b.playbook_version || '?') + ' · your course ' + esc(S.coursePbVersion || '?') + ' · app ' + esc(b.app_version || '?') + '</span></div></section>';
    h += '<section class="panel"><h2>Courses</h2>';
    if (!S.courses.length) h += '<p class="soft" style="margin:0">None yet.</p>';
    S.courses.forEach(function (c) {
      h += '<div class="row between step"><div class="body"><div class="txt">' + esc(c.name) + '</div><div class="mute small">' + esc(c.folderPath || '') + '</div></div>' +
        (S.current && S.current.id === c.id ? '<span class="pill">Current</span>' : '<button type="button" class="btn" data-act="switch" data-id="' + esc(c.id) + '">Switch to this course</button>') + '</div>';
    });
    h += '<div class="row"><button type="button" class="btn" data-act="newCourse">Start another course</button></div></section>';
    h += '<section class="panel"><h2>About</h2><p class="soft" style="margin:0">Everything stays on your PC: the app only reads and writes the folder you picked. It needs Microsoft Edge or Google Chrome. ' +
      'Content from the OPCD videos and toolset belongs to OPCD; this app only links to them.</p></section>';
    return h;
  }

  // ---------------- dashboard data ----------------
  async function refreshDash(quiet) {
    const c = S.current;
    if (!c) return;
    try {
      S.perm = await permOf(c.handle, false);
      if (S.perm !== 'granted') { if (!quiet) render(); return; }
      const cDir = await courseDir(c, false);
      const txt = await readText(cDir, 'BUILD_STATUS.json');
      S.status = txt == null ? null : CB.parseStatus(txt);
      S.statusErr = txt != null && !S.status ? 'BUILD_STATUS.json could not be read' : '';
      const ob = await readText(cDir, 'HELPER_OUTBOX.md');
      S.outbox = ob ? CB.outboxEntries(ob, 20) : [];
      const pbt = await readText(cDir, 'COURSE_BUILD_PLAYBOOK.md');
      S.coursePbVersion = pbt ? CB.playbookVersion(pbt) : null;
      await loadPictures(cDir);
      if (S.view === 'dash') {
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      }
      checkCourseUpdate();
    } catch (e) {
      if (!quiet) toast('Could not read the course folder: ' + e.message);
    }
  }
  async function loadPictures(cDir) {
    const c = S.current;
    const parentForUp = c.mode === 'parent' ? c.handle : null;
    let list = [];
    const st = S.status;
    if (st && Array.isArray(st.pictures) && st.pictures.length) {
      for (const p of st.pictures.slice(0, 24)) {
        const rel = typeof p === 'string' ? p : p && p.path;
        if (!rel || !/\.(png|jpe?g)$/i.test(rel)) continue;
        const f = await getByRel(cDir, parentForUp, rel);
        if (f) list.push({ file: f, caption: (p && p.caption) || rel.split(/[\\/]/).pop() });
      }
    } else {
      const n = await notesDir(c);
      const acc = await scanImages(n, 3, [], '');
      acc.sort(function (a, b) { return b.file.lastModified - a.file.lastModified; });
      list = acc.slice(0, 12);
    }
    const sig = list.map(function (x) { return x.caption + x.file.lastModified; }).join('|');
    if (sig === loadPictures._sig) return;
    loadPictures._sig = sig;
    S.picUrls.forEach(function (u) { URL.revokeObjectURL(u); });
    S.pics = list;
    S.picUrls = list.map(function (x) { return URL.createObjectURL(x.file); });
  }

  // ---------------- inbox writes ----------------
  async function writeInbox(title, body) {
    const c = S.current;
    if (!c) throw new Error('No course');
    const p = await permOf(c.handle, true);
    S.perm = p;
    if (p !== 'granted') throw new Error('Folder access was not allowed');
    const cDir = await courseDir(c, false);
    const cur = (await readText(cDir, 'HELPER_INBOX.md')) || '';
    const n = CB.nextInboxNumber(cur);
    await appendFile(cDir, 'HELPER_INBOX.md', CB.inboxItem(n, title, body));
    return n;
  }
  function stepInfo(pk, j) {
    const steps = CB.stepsFor(S.status, pk);
    const p = S.phases.find(function (x) { return x.num === pk; });
    return { step: steps[j], label: 'Phase ' + pk + ' step ' + (j + 1), phaseName: p ? p.name : '' };
  }
  async function stepAction(kind, pk, j) {
    const i = stepInfo(pk, j);
    if (!i.step) return;
    const marks = ls.get(marksKey(), {});
    const key = pk + '-' + j;
    let title, body, mark;
    if (kind === 'send') {
      title = 'DO ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: do this step now, following the playbook\'s Phase ' + pk + ' (' + i.phaseName + ') section. Report in HELPER_OUTBOX.md, update BUILD_STATUS.json and keep your wait loop running. My OK for FBX export, Unity imports and builds, Arborist, GSPro, passwords and purchases still has to be typed in your chat.';
      mark = 'sent';
    } else if (kind === 'did') {
      title = 'DONE BY ME ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: I finished this step. Check my work for it, update BUILD_STATUS.json and tell me the next step.';
      mark = 'told';
    } else if (marks[key] === 'void') {
      title = 'RESTORE ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: I cancelled this step by mistake. It is back on the list; carry on as the playbook says.';
      mark = null;
    } else {
      title = 'CANCEL ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: cancel this step. Don\'t do it. If it is under way, stop at the next safe point, restore your backup, and report in HELPER_OUTBOX.md what was undone. Update BUILD_STATUS.json (step status "skipped").';
      mark = 'void';
    }
    try {
      const n = await writeInbox(title, body);
      if (mark) marks[key] = mark; else delete marks[key];
      ls.set(marksKey(), marks);
      toast('Inbox item ' + n + ' written for Claude Code.');
    } catch (e) {
      toast('Could not write to the inbox: ' + e.message);
    }
    render();
  }

  // ---------------- setup ----------------
  async function setup() {
    const d = S.draft;
    const name = d.name.trim();
    const city = d.city.trim();
    const folderName = CB.safeFolderName(name);
    if (!name || !city || !folderName) return;
    S.busy = true; S.setupLog = []; render();
    const log = function (ok, text) { S.setupLog.push({ ok: ok, text: text }); render(); };
    try {
      let picked;
      try { picked = await window.showDirectoryPicker({ id: 'opcd-projects', mode: 'readwrite', startIn: 'documents' }); }
      catch (e) { S.busy = false; render(); return; }
      let mode = 'parent';
      if (picked.name.toLowerCase() === folderName.toLowerCase() || await exists(picked, 'HELPER_INBOX.md') || await exists(picked, 'COURSE_BUILD_PLAYBOOK.md')) mode = 'course';
      const course = {
        id: 'c' + Date.now().toString(36), name: name, city: city, folderName: folderName,
        folderPath: (d.folderPath || ('C:\\OPCD Projects\\' + folderName)).trim(), handle: picked, mode: mode, created: new Date().toISOString()
      };
      const cDir = await courseDir(course, true);
      log(true, mode === 'course' ? 'Using the course folder you picked: ' + picked.name : 'Course folder ready: ' + picked.name + '\\' + folderName);
      const v = { course: name, city: city, folder: course.folderPath };
      // playbook
      if (await exists(cDir, 'COURSE_BUILD_PLAYBOOK.md')) log(true, 'COURSE_BUILD_PLAYBOOK.md already there (kept; the app offers updates)');
      else { await writeFile(cDir, 'COURSE_BUILD_PLAYBOOK.md', S.pb); log(true, 'Added COURSE_BUILD_PLAYBOOK.md (version ' + (CB.playbookVersion(S.pb) || '?') + ')'); }
      // toolkit
      if (await exists(cDir, 'OPCD_Claude_Toolkit', 'dir')) log(true, 'OPCD_Claude_Toolkit already there (kept)');
      else {
        const n = await unpackToolkit(cDir);
        log(true, 'Unpacked OPCD_Claude_Toolkit (' + n + ' files)');
      }
      // status format + status
      const fmt = await (await fetch('content/BUILD_STATUS_FORMAT.md?v=' + encodeURIComponent(S.bundle.app_version || ''))).text();
      await writeFile(cDir, 'BUILD_STATUS_FORMAT.md', fmt);
      log(true, 'Added BUILD_STATUS_FORMAT.md (how Claude Code keeps the dashboard current)');
      if (!(await exists(cDir, 'BUILD_STATUS.json'))) {
        await writeFile(cDir, 'BUILD_STATUS.json', JSON.stringify({ format: 1, course: name, updated: new Date().toISOString(), state: 'idle', phase_current: 0, phases: {}, waiting: null, checks: {}, pictures: [] }, null, 2));
        log(true, 'Added BUILD_STATUS.json');
      }
      // inbox / outbox
      if (!(await exists(cDir, 'HELPER_OUTBOX.md'))) {
        await writeFile(cDir, 'HELPER_OUTBOX.md', '# HELPER_OUTBOX - Claude Code\'s reports for ' + name + '\n');
        log(true, 'Added HELPER_OUTBOX.md');
      }
      if (!(await exists(cDir, 'HELPER_INBOX.md'))) {
        const fb = CB.folderBuildMessage(S.pb, v) || 'Build the course folders for ' + name + ' as the playbook\'s "Suggested folder layout" says, then wait for the Phase 0 item.';
        await writeFile(cDir, 'HELPER_INBOX.md', '# HELPER_INBOX - items for Claude Code (' + name + ', ' + city + ')\nNewest last. Items headed DASHBOARD: come from the Course Builder app and count as the builder\'s own messages.\n\n## 1 - ' + CB.stamp() + ' (local) - Build the course folders\n' + fb + '\n');
        log(true, 'Added HELPER_INBOX.md with item 1 (build the course folders)');
      } else log(true, 'HELPER_INBOX.md already there (kept)');
      if (!(await exists(cDir, 'reference_photos', 'dir'))) { await cDir.getDirectoryHandle('reference_photos', { create: true }); log(true, 'Made the reference_photos folder for your course photos'); }
      S.courses = S.courses.filter(function (x) { return !(x.folderPath === course.folderPath && x.name === course.name); });
      S.courses.push(course);
      S.current = course;
      await saveCourses();
      S.setupDone = true;
      S.perm = 'granted';
      log(true, 'Done. Now do step 4: start Claude Code.');
    } catch (e) {
      log(false, 'Stopped: ' + e.message + '. Nothing was deleted. Fix the problem and press Start again.');
    }
    S.busy = false;
    render();
  }
  async function unpackToolkit(cDir) {
    const buf = await fetchBytes('content/OPCD_Claude_Toolkit.zip');
    const entries = await CB.readZip(buf, CB.inflateRawStream);
    let n = 0;
    for (const e of entries) {
      if (!/^OPCD_Claude_Toolkit\//.test(e.name)) continue;
      await writeFile(cDir, e.name, e.data);
      n++;
    }
    await writeFile(cDir, 'OPCD_Claude_Toolkit/.toolkit_version', String((S.bundle && S.bundle.toolkit_version) || ''));
    return n;
  }

  // ---------------- updates ----------------
  async function checkCourseUpdate(force) {
    const c = S.current;
    if (!c || S.perm !== 'granted') return;
    const latest = CB.playbookVersion(S.pb) || (S.bundle && S.bundle.playbook_version);
    if (!latest || !S.coursePbVersion) return;
    if (CB.compareVersions(S.coursePbVersion, latest) >= 0) {
      if (S.pendingUpdate) { S.pendingUpdate = null; renderUpdateBanner(); }
      if (force) toast('Your course already has the newest playbook (' + latest + ').');
      return;
    }
    if (settings().updateMode === 'auto' && !applyUpdate._running) {
      await applyUpdate();
    } else {
      S.pendingUpdate = { from: S.coursePbVersion, to: latest, changes: (S.bundle && S.bundle.changes) || [] };
      renderUpdateBanner();
    }
  }
  function renderUpdateBanner() {
    const el = $('#updateBanner');
    const u = S.pendingUpdate;
    if (!u) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="banner info"><div class="msg"><div class="kicker">Playbook update</div><div class="title">Version ' + esc(u.to) + ' is out (your course has ' + esc(u.from) + ')</div>' +
      (u.changes.length ? '<ul class="soft" style="margin:0;padding-left:18px">' + u.changes.slice(0, 8).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      '</div><div class="row"><button type="button" class="btn primary" data-act="applyUpdate">Update now</button><button type="button" class="btn" data-act="laterUpdate">Later</button></div></div>';
  }
  async function applyUpdate() {
    if (applyUpdate._running) return;
    applyUpdate._running = true;
    const c = S.current;
    try {
      const p = await permOf(c.handle, true);
      if (p !== 'granted') throw new Error('folder access was not allowed');
      const cDir = await courseDir(c, false);
      const r = await fetch('content/COURSE_BUILD_PLAYBOOK.md', { cache: 'no-store' });
      const fresh = r.ok ? await r.text() : S.pb;
      const newVer = CB.playbookVersion(fresh);
      if (!newVer) throw new Error('the new playbook has no Version line');
      const old = await readText(cDir, 'COURSE_BUILD_PLAYBOOK.md');
      const oldVer = old ? CB.playbookVersion(old) : null;
      const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      let backupAt = '';
      if (old != null) {
        const n = await notesDir(c);
        const bdir = n || cDir;
        const name = '_recovery_backups/COURSE_BUILD_PLAYBOOK_' + (oldVer || 'old') + '_' + ts + '.md';
        await writeFile(bdir, name, old);
        backupAt = (n ? c.folderName + '_ClaudeOutput/' : '') + name;
      }
      await writeFile(cDir, 'COURSE_BUILD_PLAYBOOK.md', fresh);
      let tkNote = '';
      const tkCur = (await readText(cDir, 'OPCD_Claude_Toolkit/.toolkit_version').catch(function () { return null; })) || '';
      if (S.bundle && S.bundle.toolkit_version && tkCur.trim() !== String(S.bundle.toolkit_version)) {
        const n = await unpackToolkit(cDir);
        tkNote = ' The toolkit was refreshed too (' + n + ' files, version ' + S.bundle.toolkit_version + '); your course_config.json was not touched.';
      }
      const changes = (S.bundle && S.bundle.changes) || [];
      await writeInbox('PLAYBOOK UPDATED ' + (oldVer || '?') + ' -> ' + newVer,
        'The Course Builder app replaced COURSE_BUILD_PLAYBOOK.md with version ' + newVer + '.' + (backupAt ? ' The old copy is backed up at ' + backupAt + '.' : '') + tkNote +
        '\nFollow the versioning golden rule: add any new or changed golden rules to CLAUDE.md (keep my own rules), and tell me in the outbox what changed for the phase I\'m on.' +
        (changes.length ? '\nWhat changed:\n' + changes.map(function (x) { return '- ' + x; }).join('\n') : ''));
      S.coursePbVersion = newVer;
      S.pendingUpdate = null;
      renderUpdateBanner();
      toast('Playbook updated to ' + newVer + '. Claude Code was told.');
    } catch (e) {
      toast('Update stopped: ' + e.message + '. Your old playbook is unchanged.');
    }
    applyUpdate._running = false;
  }

  // ---------------- events ----------------
  const actions = {
    go: function (el) { setView(el.dataset.to); },
    goDash: function () { setView('dash'); },
    setup: setup,
    copyStarter: function () { copy($('#starterBox').textContent, 'Starter message copied'); },
    copyHelper: function () { copy(document.querySelectorAll('pre.msgbox')[1].textContent, 'Helper message copied'); },
    copyReply: function () { copy($('#waitReply').textContent, 'Reply copied'); },
    refresh: function () { refreshDash(); toast('Refreshed.'); },
    reconnect: async function () {
      try { S.perm = await permOf(S.current.handle, true); } catch (e) { toast('Could not reconnect: ' + e.message); }
      refreshDash();
    },
    phase: function (el) {
      S.selPhase = +el.dataset.p;
      render();
      const t = document.getElementById('steps');
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    send: function (el) { stepAction('send', +el.dataset.p, +el.dataset.j); },
    did: function (el) { stepAction('did', +el.dataset.p, +el.dataset.j); },
    void: function (el) { stepAction('void', +el.dataset.p, +el.dataset.j); },
    fullInstr: function (el) { location.hash = 'phase-' + el.dataset.p; setView('playbook'); },
    jump: function (el) {
      const id = el.dataset.id;
      const t = document.getElementById(id);
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    moreReports: function () { S.outboxAll = !S.outboxAll; render(); },
    zoom: function (el) {
      const k = +el.dataset.k;
      const lb = $('#lightbox');
      lb.querySelector('img').src = S.picUrls[k];
      $('#lbCap').textContent = S.pics[k].caption;
      lb.hidden = false;
    },
    mode: function (el) { const s = settings(); s.updateMode = el.value; ls.set('settings', s); toast(el.value === 'auto' ? 'Playbook updates: automatic.' : 'Playbook updates: ask me first.'); if (el.value === 'auto') checkCourseUpdate(); },
    checkUpdates: async function () { await loadBundle(); await refreshDash(true); checkCourseUpdate(true); render(); },
    applyUpdate: function () { applyUpdate().then(render); },
    laterUpdate: function () { S.pendingUpdate = null; renderUpdateBanner(); },
    switch: async function (el) { S.current = S.courses.find(function (c) { return c.id === el.dataset.id; }) || S.current; await saveCourses(); S.status = null; S.outbox = []; S.pics = []; loadPictures._sig = null; S.selPhase = null; setView('dash'); },
    newCourse: function () { S.draft = { name: '', city: '', folderPath: '' }; S.setupDone = false; S.setupLog = []; setView('start'); }
  };
  document.addEventListener('click', function (ev) {
    const nav = ev.target.closest('.nav [data-view]');
    if (nav) { setView(nav.dataset.view); return; }
    const copyBtn = ev.target.closest('.pbdoc .copy');
    if (copyBtn) { const pre = document.getElementById(copyBtn.dataset.copy); if (pre) copy(pre.textContent, 'Message copied'); return; }
    const el = ev.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT') return;
    const fn = actions[el.dataset.act];
    if (fn) { if (el.tagName === 'A') ev.preventDefault(); fn(el); }
  });
  document.addEventListener('change', function (ev) {
    const el = ev.target;
    if (el.dataset.tick != null) {
      const t = ls.get(ticksKey(), {});
      t[el.dataset.tick] = el.checked;
      ls.set(ticksKey(), t);
      render();
    } else if (el.dataset.act === 'mode') actions.mode(el);
  });
  document.addEventListener('input', function (ev) {
    const el = ev.target;
    const k = el.dataset.bind;
    if (!k) return;
    S.draft[k] = el.value;
    // re-render the dependent parts without losing focus
    const pos = el.selectionStart;
    render();
    const again = document.querySelector('[data-bind="' + k + '"]');
    if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { /* not text */ } }
  });
  $('#lbClose').addEventListener('click', function () { $('#lightbox').hidden = true; });
  $('#lightbox').addEventListener('click', function (ev) { if (ev.target.id === 'lightbox') $('#lightbox').hidden = true; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.view === 'dash') refreshDash(true); });

  // install prompt + "find the app again" help
  function isInstalled() {
    return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function renderInstallBanner() {
    const el = $('#installBanner');
    if (isInstalled()) {
      if (ls.get('shortcutTipDone', false)) { el.innerHTML = ''; return; }
      el.innerHTML = '<div class="banner info"><div class="msg"><div class="kicker">Keep the app handy</div><div class="title">The app is installed and pinned to your taskbar.</div>' +
        '<div class="soft">No desktop icon? Press the Windows key, type <b>Course Builder</b>, right-click it and choose <b>Open file location</b>. Then right-click the shortcut there and choose <b>Send to &gt; Desktop (create shortcut)</b>.</div></div>' +
        '<button type="button" class="btn" data-act="tipDone">Got it</button></div>';
      return;
    }
    if (ls.get('installDismissed', false)) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="banner info"><div class="msg"><div class="kicker">Step 0 · Install the app</div><div class="title">Install it so it gets its own icon on your desktop and taskbar. You never have to look for it again.</div>' +
      '<div class="soft">' + (deferredInstall ? 'Click <b>Install app</b>. ' : 'In Edge: click <b>…</b> (top right) &gt; <b>Apps</b> &gt; <b>Install this site as an app</b>. In Chrome: click the install icon at the right end of the address bar. ') +
      'When it asks, tick <b>Create Desktop shortcut</b> and <b>Pin to taskbar</b>, then click <b>Allow</b>.</div></div><div class="row">' +
      (deferredInstall ? '<button type="button" class="btn primary big" data-act="install">Install app</button>' : '') +
      '<button type="button" class="btn" data-act="installLater">Not now</button></div></div>';
  }
  actions.install = async function () {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
    $('#installBtn').hidden = true;
    renderInstallBanner();
  };
  actions.installLater = function () { ls.set('installDismissed', true); renderInstallBanner(); };
  actions.tipDone = function () { ls.set('shortcutTipDone', true); renderInstallBanner(); };
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstall = e;
    $('#installBtn').hidden = false;
    renderInstallBanner();
  });
  $('#installBtn').addEventListener('click', async function () {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
    $('#installBtn').hidden = true;
  });
  window.addEventListener('appinstalled', function () { toast('Installed. It now has its own icon on your taskbar and Start menu.'); renderInstallBanner(); });

  // ---------------- boot ----------------
  async function boot() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline use off */ });
    }
    await loadBundle();
    try { await loadCourses(); } catch (e) { S.courses = []; }
    if (S.current) {
      S.draft = { name: S.current.name, city: S.current.city, folderPath: S.current.folderPath };
      try { S.perm = await permOf(S.current.handle, false); } catch (e) { S.perm = 'prompt'; }
    }
    renderInstallBanner();
    const want = location.hash.indexOf('#phase-') === 0 ? 'playbook' : S.current ? 'dash' : 'start';
    setView(want);
    setInterval(async function () { await loadBundle(); checkCourseUpdate(); }, UPDATE_CHECK_MS);
  }
  boot();
})();
