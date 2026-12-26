/* GSPro Course Builder - app */
(function () {
  'use strict';
  const CB = window.CB;
  const esc = CB.esc;
  const $ = function (sel) { return document.querySelector(sel); };
  const PHASE_COUNT = 13;
  const POLL_MS = 10000;   // 1.3.102: the dashboard follows Claude Code's work closely
  const UPDATE_CHECK_MS = 10 * 60 * 1000;
  const APP_BUILD = '1.3.112'; // must match content/version.json app_version when published
  const fsOK = 'showDirectoryPicker' in window;
  const STOPPED_MIN = 45;
  const QUIET_MIN = 10;
  const RESUME_LINE = 'We paused the build. Read only what you need: CLAUDE.md, the playbook\'s Version line, golden rules and the section for the phase we\'re on (open other sections only when a step points there), the Current state summary and last entries of HANDOFF.md, HELPER_INBOX.md and the end of HELPER_OUTBOX.md, follow the Course Builder app rules in CLAUDE.md, then carry on from the next step; set BUILD_STATUS.json state back to working and keep your wait loop running.';
  const WAKE_LINE = 'Read only what you need: CLAUDE.md, the playbook\'s Version line, golden rules and the section for the phase we\'re on (open other sections only when a step points there), the Current state summary and last entries of HANDOFF.md, HELPER_INBOX.md and the end of HELPER_OUTBOX.md now, follow the Course Builder app rules in CLAUDE.md, and carry on; keep your wait loop running and keep BUILD_STATUS.json up to date.';
  // Approvals the app may give (never passwords or purchases).
  const APPROVALS = {
    fbx_export: { what: 'export the FBX files from Blender', button: 'Approve the FBX export', note: 'Claude Code backs up the .blend first.' },
    unity_import: { what: 'import into Unity', button: 'Approve the Unity import', note: 'Claude Code backs up the Unity scene first.' },
    unity_build: { what: 'build the course in Unity', button: 'Approve the build', note: 'Claude Code saves and backs up the scene first. A build can take a while.' },
    arborist: { what: 'write the trees and plants into Arborist', button: 'Approve the Arborist write', note: 'Claude Code backs up the Arborist file first, with Arborist closed.' },
    gspro: { what: 'install or open the course in GSPro', button: 'Approve GSPro', note: 'Claude Code backs up the installed course first.' }
  };
  const OPCD_DRIVE = 'https://drive.google.com/drive/folders/1V55x6yW-76_9p_FugHHRDJbhp0ZnLZhP?usp=drive_link';
  const OPCD_IN_PROGRESS = 'https://docs.google.com/spreadsheets/d/1G7Uf2-17U9V_0-LbN1BvwuU9qALFQiyR/edit?usp=sharing';
  const OPCD_NONE_TO_DONE = 'https://docs.google.com/document/d/1l8PRCyN-gvcBsufd3u_P1K_3y7y-pxMMrOn2XWEgU7w/edit?usp=drive_link';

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
    draft: { name: '', city: '', folderPath: '', pickedName: '', kind: 'new', phase: '', helperChat: false, speed: 'fast' },
    pickedHandle: null,
    setupLog: [],
    setupDone: false,
    perm: 'unknown',        // granted | prompt | denied | none
    status: null, statusErr: '',
    outbox: [], outboxAll: false,
    coursePbVersion: null,
    okOpen: false, msgOpen: false, noteOpen: null, redoOpen: null, redoSent: {},
    pics: [], picUrls: [], stepPics: {}, stepPicUrls: [], changeOpen: null, gallery: null,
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
  function settings() { const st = ls.get('settings', {}); if (!st.updateMode) st.updateMode = 'auto'; return st; }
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
    if (course && course.notesHandle) return S.notesPerm === 'granted' ? course.notesHandle : null;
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
  async function loadCards() {
    if (S.cards) return S.cards;
    try { const r = await fetch('content/STEP_CARDS.md?v=' + encodeURIComponent((S.bundle && S.bundle.playbook_version) || ''), { cache: 'no-store' }); if (r.ok) S.cards = await r.text(); } catch (e) {}
    return S.cards || '';
  }
  async function writeSplitPlaybook(cDir, md) {
    const files = CB.splitPlaybook(md, await loadCards());
    for (const n of Object.keys(files)) await writeFile(cDir, 'playbook/' + n, files[n]);
    // 1.3.4: the old per-phase files are replaced by step cards
    if (files['steps/INDEX.md']) {
      try { const pd = await cDir.getDirectoryHandle('playbook'); for await (const [n] of pd.entries()) { if (/^phase_\d+\.md$/.test(n)) { try { await pd.removeEntry(n); } catch (e) {} } } } catch (e) {}
    }
    return Object.keys(files).length;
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
  // 1.1.9: Claude Code sometimes writes full Windows paths (C:\\OPCD Projects\\<course>\\previews\\x.png); turn them into course-relative ones
  function relFromAbs(cDir, nDirParent, rel) {
    const segs = String(rel).split(/[\\/]+/).filter(Boolean);
    if (!(/^[A-Za-z]:$/.test(segs[0] || '') || /^[\\/]/.test(String(rel)))) return rel;
    const low = segs.map(function (x) { return x.toLowerCase(); });
    let i = cDir && cDir.name ? low.lastIndexOf(cDir.name.toLowerCase()) : -1;
    if (i >= 0) return segs.slice(i + 1).join('/');
    i = nDirParent && nDirParent.name ? low.lastIndexOf(nDirParent.name.toLowerCase()) : -1;
    if (i >= 0) return '../' + segs.slice(i + 1).join('/');
    return segs.slice(-1)[0];
  }
  async function findByName(cDir, nDirParent, name) {
    if (!findByName._idx || findByName._at < Date.now() - 60000) {
      const idx = {};
      const roots = [];
      try { const n = await notesDir(S.current); if (n && n !== cDir) roots.push(n); } catch (e) {}
      roots.push(cDir);
      for (const r of roots) { const acc = await scanImages(r, 4, [], ''); acc.forEach(function (x) { const k = x.caption.split('/').pop().toLowerCase(); if (!idx[k] || x.file.lastModified > idx[k].lastModified) idx[k] = x.file; }); }
      findByName._idx = idx; findByName._at = Date.now();
    }
    return findByName._idx[String(name).toLowerCase()] || null;
  }
  async function getByRel(cDir, nDirParent, rel) {
    const f = await getByRel0(cDir, nDirParent, relFromAbs(cDir, nDirParent, rel));
    if (f) return f;
    const name = String(rel).split(/[\\/]+/).pop();
    const g = name ? await findByName(cDir, nDirParent, name) : null;
    if (!g) (S.picMissing = S.picMissing || []).indexOf(rel) < 0 && S.picMissing.push(rel);
    return g;
  }
  async function getByRel0(cDir, nDirParent, rel) {
    const r = CB.resolveRel(rel);
    if (!r || !r.segs.length) return null;
    let d = cDir;
    if (r.up === 1) {
      if (nDirParent) d = nDirParent;
      else if (S.current && S.current.notesHandle && S.notesPerm === 'granted' && /_ClaudeOutput$/i.test(r.segs[0] || '')) { d = S.current.notesHandle; r.segs.shift(); }
      else { S.needNotesFolder = /_ClaudeOutput$/i.test(r.segs[0] || '') ? r.segs[0] : S.needNotesFolder; return null; }
    }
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
      } else if (h.kind === 'directory' && !/^(_recovery_backups|\.|node_modules|Library|Temp|Assets|Packages|ProjectSettings|Logs|UserSettings|lidar|Lidar|backups?)$|^(_recovery_backups|\.)/.test(name)) {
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
    appUpdateCheck();
    // Arborist has no install video in the playbook: point its row at the OPCD Arborist Written Guide the playbook links in Phase 6.
    const arbGuide = /\[OPCD Arborist Written Guide\]\((https?:\/\/[^)\s]+)\)/.exec(S.pb);
    // OPCD web app: the playbook's "Getting Started with the OPCD Web App" video shows the sign-up.
    const webVid = /\[Getting Started with the OPCD Web App\]\((https?:\/\/[^)\s]+)\)/.exec(S.pb);
    const discordInvite = /\[OPCD Discord\]\((https?:\/\/[^)\s]+)\)/.exec(S.pb);
    const k = S.installs.findIndex(function (it) { return /opcd web app/i.test(it.name) && /discord/i.test(it.name); });
    if (k >= 0) {
      const web = S.installs[k];
      S.installs.splice(k, 1,
        { name: 'Discord + OPCD server', note: 'Make a free Discord account (link your email), then join the OPCD Discord server.',
          links: [{ label: 'Make account', url: 'https://discord.com/register' }].concat(discordInvite ? [{ label: 'Join OPCD', url: discordInvite[1] }] : []) },
        { name: 'OPCD web app account', url: web.url, note: 'Sign in at the OPCD web app with the same email; the video shows the first steps.' });
    }
    // Files that come from the OPCD Downloads drive (opens only for registered OPCD users).
    S.installs.forEach(function (it) {
      if (/unity|opcd toolset|inkscape|blender|greenkeeper|arborist/i.test(it.name)) {
        it.links = (it.links || []).concat([{ label: 'OPCD drive', url: OPCD_DRIVE }]);
      }
    });
    S.installs.forEach(function (it) {
      if (/opcd web app/i.test(it.name)) { if (webVid) it.video = webVid[1]; it.urlLabel = 'Open'; }
      if (!it.url && /arborist/i.test(it.name) && arbGuide) { it.url = arbGuide[1]; it.note = 'Download it from the OPCD Downloads drive (link in the OPCD Discord); the written guide covers setup.'; }
    });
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
      pollTimer = setInterval(function () { if (!document.hidden) { refreshDash(true); const lu = document.getElementById('lastUpdate'); if (lu) lu.textContent = lastUpdateText(S.status); } }, POLL_MS);
    } else if (S.current && !S.current.demo) {
      // 1.3.30: keep checking while you're in the Tracer or elsewhere, so you see when Claude Code needs you
      pollTimer = setInterval(function () { if (!document.hidden) refreshDash(true).then(needBanner, needBanner); }, POLL_MS);
    }
    needBanner();
    render();
    if (v === 'playbook' && location.hash.indexOf('#phase-') === 0) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView();
    } else window.scrollTo(0, 0);
  }
  function render() {
    const fn = { start: viewStart, dash: viewDash, map: viewMap, trace: viewTrace, playbook: viewPlaybook, settings: viewSettings }[S.view];
    // 1.1.14: keep what the user is typing (and the cursor) across the automatic refreshes
    const keep = {};
    const act = document.activeElement;
    const actId = act && act.id && /^(TEXTAREA|INPUT)$/.test(act.tagName) ? act.id : null;
    let selS = 0, selE = 0;
    try { if (actId) { selS = act.selectionStart; selE = act.selectionEnd; } } catch (e) {}
    document.querySelectorAll('#view textarea[id], #view input[id]').forEach(function (el) {
      if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'file') return;
      if (el.value) keep[el.id] = el.value;
    });
    const openD = Array.from(document.querySelectorAll('#view details[open][id]')).map(function (d) { return d.id; });
    const radios = Array.from(document.querySelectorAll('#view input[type=radio]:checked')).map(function (r) { return [r.name, r.value]; });
    S._trayN = 0;
    $('#view').innerHTML = fn();
    if (S.view === 'map') mountMap();
    if (S.view === 'trace') mountTrace();
    openD.forEach(function (id) { const d = document.getElementById(id); if (d) d.open = true; });
    radios.forEach(function (nv) { const r = document.querySelector('#view input[type=radio][name="' + nv[0] + '"][value="' + nv[1] + '"]'); if (r) r.checked = true; });
    Object.keys(keep).forEach(function (id) {
      const el = document.getElementById(id);
      if (el && !el.value) el.value = keep[id];
    });
    if (actId) {
      const el = document.getElementById(actId);
      if (el) { el.focus(); try { el.setSelectionRange(selS, selE); } catch (e) {} }
    }
    renderUpdateBanner();
    // 1.1.81: when a new question or review appears, scroll up to it (not while the builder is typing)
    try {
      const st0 = S.status || {}; const w0 = st0.waiting;
      const sig = S.view === 'dash' && w0 && st0.state === 'waiting' ? String(w0.title || '') + '|' + String(w0.detail || w0.question || '').slice(0, 80) : '';
      if (sig && sig !== S._lastWaitSig) {
        const typing = actId && keep[actId];
        const b = document.querySelector('#view section.banner[aria-label="Waiting for you"]') || document.querySelector('#view section.banner');
        if (b && !typing) b.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      S._lastWaitSig = sig;
    } catch (e) {}
  }

  // ----- start -----
  function viewStart() {
    const ticks = ls.get(ticksKey(), {});
    const d = S.draft;
    const folderName = CB.safeFolderName(d.name) || '[Course name]';
    const folderPath = d.folderPath || ('C:\\OPCD Projects\\' + folderName);
    const kind = d.kind || 'new';
    const phObj = S.phases.find(function (x) { return String(x.num) === String(d.phase); });
    const v = { course: d.name.trim() || '[COURSE]', city: d.city.trim() || '[CITY, STATE/COUNTRY]', folder: folderPath, kind: kind, phase: kind === 'continue' ? (d.phase || '') : '', phaseName: phObj ? phObj.name : '', helper: !!d.helperChat, speed: d.speed || 'fast' };
    const ready = d.name.trim() && d.city.trim();
    const done = S.installs.filter(function (x, i) { return ticks[i]; }).length;
    const starter = CB.starterMessage(S.pb, v);
    let h = '';
    if (!fsOK) h += '<div class="banner"><div class="msg"><div class="kicker">Wrong browser</div><div class="title">Open this app in Microsoft Edge or Google Chrome.</div><div class="soft">Other browsers can\'t create your course folder.</div></div></div>';
    if (S.current && !S.setupDone) {
      h += '<div class="banner info"><div class="msg"><div class="kicker">Build in progress</div><div class="title">' + esc(S.current.name) + ' is already set up.</div></div><button type="button" class="btn primary" data-act="goDash">Open my dashboard</button></div>';
    }
    h += '<section class="panel"><div class="kicker">Playbook ' + esc(CB.playbookVersion(S.pb) || '') + ' · toolkit included</div>' +
      '<h1 style="font-size:32px">Build a GSPro course with Claude</h1>' +
      '<p class="soft" style="margin:0;max-width:760px">This app is all you need: the playbook and the toolkit are inside it. Do these steps once. After that Claude Code does the building and the dashboard shows every phase. Basic guide: always check Claude\'s work, and if something isn\'t right, say so. Creative thinking is encouraged.</p>' +
      '<p class="small" style="margin:0;max-width:760px"><b>You need:</b> a Windows PC, <b>Microsoft Edge or Google Chrome</b> (other browsers, such as Firefox and Safari, can\'t set up your course folder), and a <b>Claude Pro</b> plan or higher for Claude Code. <b>Claude Max is recommended</b>: a course build is long, and Max gives you much more use before you hit your limit.</p>' +
      (window.self === window.top && !((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true) ?
        '<div class="row" style="max-width:760px;align-items:center;flex-wrap:wrap">' +
        (deferredInstall ? '<button type="button" class="btn primary" data-act="install">Install the app on this PC</button>' : '') +
        '<button type="button" class="btn' + (deferredInstall ? '' : ' primary') + '" data-act="desktopShortcut">Download a desktop shortcut</button>' +
        '<span class="small soft">' + (deferredInstall ? 'Install gives it its own window and taskbar icon; the shortcut just opens this page.' : 'Save it to your desktop and double-click it to open the app any time. (To install it as an app instead: in Edge click <b>…</b> &gt; <b>Apps</b> &gt; <b>Install this site as an app</b>; if Edge shows an <b>Open in app</b> icon in the address bar, it\'s already installed.)') + '</span></div>' : '') +
      '<details class="readfirst" style="max-width:760px"><summary><b>Read this first</b> (4 quick tips)</summary><ul>' +
      '<li><b>Claude Code is AI and can make mistakes.</b> Check its work at every checkpoint before you approve.</li>' +
      '<li><b>Be patient.</b> Some tasks take a few minutes; others take a lot longer.</li>' +
      '<li><b>This is normal:</b> the same things saved several times, the course rebuilt many times, and programs opening and closing while Claude Code works.</li>' +
      '<li><b>A capable graphics card</b> is needed for builds and the GreenKeeper benchmark.</li></ul></details>' +
      '<label class="check" style="max-width:760px"><input type="checkbox" data-act="autoUpdate"' + (settings().updateMode === 'auto' ? ' checked' : '') + '><span class="n"><b>Always keep my playbook up to date</b> (recommended). New versions go straight into your course folder, the old one is backed up, and Claude Code is told what changed.</span></label></section>';
    // 1 installs
    const allOn = S.installs.length && done === S.installs.length;
    h += '<section class="panel"><div class="row between"><h2>1 · Install the tools</h2><div class="row"><span class="mute small">' + done + ' of ' + S.installs.length + ' ticked</span>' +
      '<button type="button" class="btn ' + (allOn ? '' : 'primary') + '" data-act="tickAll">' + (allOn ? 'Untick all' : 'Tick all (I have them all)') + '</button></div></div>' +
      '<p class="soft small" style="margin:0">In this order. Tick each one when it\'s installed. Do the Discord and OPCD web app sign-up first: Unity 2018.2.8f, the OPCD Blender tools, the Inkscape Palette v4, GreenKeeper, the Base Project and Arborist all come from the <a href="' + OPCD_DRIVE + '" target="_blank" rel="noopener">OPCD Downloads drive</a>, which only opens once you\'re registered with OPCD. Sign in to Google with the same email you registered with.</p>' +
      '<details class="small soft"><summary>The drive says "You need access"?</summary><ol class="howto"><li>Check you\'re signed in to Google with the email you registered with OPCD: click your picture at the top right of the Google page and switch account if needed.</li>' +
      '<li>Just registered? OPCD\'s drive share updates every 5-10 minutes and Google emails you when it\'s ready. Wait 10 minutes and try again.</li>' +
      '<li>Still locked? Ask in the OPCD Discord\'s #getting-started channel, as OPCD\'s welcome message says. Don\'t click "Request access" over and over.</li></ol></details><div class="checks">';
    S.installs.forEach(function (it, i) {
      h += '<label class="check"><input type="checkbox" data-tick="' + i + '"' + (ticks[i] ? ' checked' : '') + '><span class="n">' + esc(it.name) + '</span>' +
        (it.links ? it.links.map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener" class="small">' + esc(l.label) + '</a>'; }).join('') : '') +
        (it.video ? '<a href="' + esc(it.video) + '" target="_blank" rel="noopener" class="small">Video</a>' : '') +
        (it.url ? '<a href="' + esc(it.url) + '" target="_blank" rel="noopener" class="small">' + (it.urlLabel || (/youtu|loom\.com|kommodo/.test(it.url) ? 'Video' : /docs\.google/.test(it.url) ? 'Guide' : 'Download')) + '</a>' : '') + '</label>';
    });
    h += '</div></section>';
    // 2 course
    const kinds = [['new', 'Start a new course', 'From the very beginning, Phase 0.'], ['continue', 'Pick up a course I\'ve already started', 'Claude Code checks what\'s done and carries on from there.'], ['improve', 'Improve a course I\'ve finished', 'Claude Code reviews it against your photos and suggests improvements; it changes only what you approve.']];
    h += '<section class="panel"><h2>2 · Your course</h2>' +
      '<div class="choices">' + kinds.map(function (k) { return '<button type="button" class="opt' + (kind === k[0] ? ' rec' : '') + '" data-act="kind" data-k="' + k[0] + '"><b>' + (kind === k[0] ? '✓ ' : '') + esc(k[1]) + '</b><span>' + esc(k[2]) + '</span></button>'; }).join('') + '</div>' +
      (kind === 'continue' ? '<label class="field" style="flex:none;max-width:420px"><span>Pick up at</span><select data-bind="phase"><option value=""' + (d.phase === '' ? ' selected' : '') + '>Let Claude Code work it out (recommended)</option>' +
        S.phases.map(function (x) { return '<option value="' + x.num + '"' + (String(d.phase) === String(x.num) ? ' selected' : '') + '>Phase ' + x.num + ': ' + esc(x.name) + '</option>'; }).join('') + '</select></label>' : '') +
      '<div class="row">' +
      '<label class="field"><span>Course name</span><input type="text" data-bind="name" value="' + esc(d.name) + '" placeholder="e.g. Pine Valley Golf Club" autocomplete="off"></label>' +
      '<label class="field"><span>City, state or country</span><input type="text" data-bind="city" value="' + esc(d.city) + '" placeholder="e.g. Austin, TX" autocomplete="off"></label></div>' +
      '<label class="field"><span>Full path of the course folder (as File Explorer shows it)</span><input type="text" data-bind="folderPath" value="' + esc(folderPath) + '"></label>' +
      '<p class="mute small" style="margin:0">Keep it on the PC\'s internal drive. You don\'t need to make any folders yourself: step 3 shows how. To use a folder that already exists: open it in File Explorer, click the address bar at the top, press Ctrl+C and paste it here.</p>' +
      '<p class="soft small" style="margin:0">Before you start, check the <a href="' + OPCD_IN_PROGRESS + '" target="_blank" rel="noopener">Course In Progress List</a> that nobody else is already building this course, and add yours to it. OPCD\'s full video list is the <a href="' + OPCD_NONE_TO_DONE + '" target="_blank" rel="noopener">None To Done checklist</a>; the playbook follows it.</p>' +
      '<div class="row" style="max-width:760px;flex-wrap:wrap;gap:12px"><span><b>Build speed:</b></span><label class="radio"><input type="radio" name="spd" value="fast" data-act="draftSpeed"' + ((d.speed || 'fast') === 'fast' ? ' checked' : '') + '><span><b>Fast</b> (recommended): Claude Code only stops for the few things that need you, and you review each phase at the end.</span></label>' +
      '<label class="radio"><input type="radio" name="spd" value="careful" data-act="draftSpeed"' + (d.speed === 'careful' ? ' checked' : '') + '><span><b>Careful</b>: it stops for your OK after every step.</span></label></div>' +
      '<label class="check" style="max-width:760px"><input type="checkbox" data-act="helperChat"' + (d.helperChat ? ' checked' : '') + '><span class="n"><b>I also want a separate helper chat</b> (optional, not needed). Claude Code already checks its own work with review agents and talks to you through this app. Tick this only if you want a second Claude chat as well; Claude Code then gives you the message for it.</span></label></section>';
    // 3 setup
    h += '<section class="panel"><h2>3 · Set up the course folder</h2>' +
      (kind !== 'new' ? '<p class="soft" style="margin:0"><b>Your course folder already exists:</b> in the folder window, go to it (for example <b>C:\\OPCD Projects\\' + esc(folderName) + '</b>), click it once and click <b>Select Folder</b>. The app adds the playbook, the toolkit, the inbox and outbox and the dashboard status file next to your files. It never deletes, moves or replaces anything.</p>' : '') +
      '<p class="soft" style="margin:0' + (kind !== 'new' ? ';display:none' : '') + '">Press Start. A folder window opens: that\'s where you pick your <b>OPCD Projects</b> folder. The app then makes your course folder inside it and adds the playbook, the toolkit, the inbox and outbox, and the dashboard status file. It never deletes or replaces your files.</p>' +
      (kind !== 'new' ? '' : '<ol class="howto small"><li>In the folder window, click the address bar at the top, type <b>C:\\</b> and press Enter.</li>' +
      '<li>First time? Click <b>New folder</b> and name it <b>OPCD Projects</b>. Already have it? Skip this.</li>' +
      '<li>Click <b>OPCD Projects</b> once (don\'t open it), then <b>Select Folder</b>.</li>' +
      '<li>When the browser asks to let the site edit files, click <b>Edit files</b>.</li></ol>') +
      '<div class="row"><button type="button" class="btn big ' + (S.setupDone ? 'done' : 'warn') + '" data-act="setup"' + (ready && fsOK && !S.busy ? '' : ' disabled') + '>' + (S.setupDone ? 'Folder ready' : S.busy ? 'Setting up…' : 'Start: set up my course folder') + '</button>' +
      (ready ? '' : '<span class="small" style="color:var(--red)">Fill in the course name and city in step 2 first; the button turns on then.</span>') + '<span class="mute small">Nothing is uploaded. Everything stays on your PC.</span></div>';
    if (S.setupLog.length) {
      h += '<div class="log">' + S.setupLog.map(function (l) { return '<div><span class="' + (l.ok ? 'ok' : 'bad') + '">' + (l.ok ? '✓' : '✗') + '</span> ' + esc(l.text) + '</div>'; }).join('') + '</div>';
    }
    h += '</section>';
    // 4 claude code (one chat: Claude Code does the helper's job with review agents)
    h += '<section class="panel hl"><h2>4 · Start Claude Code</h2><ol class="howto">' +
      '<li>Open the Claude app (from your desktop or taskbar), click <b>Code</b>, choose <b>Local</b>, then <b>Open folder…</b> and pick your course folder (' + esc(folderPath) + ').</li>' +
      '<li>Choose how much Claude asks you: <b>Manual</b> while you\'re learning, <b>Accept edits</b> or <b>Auto</b> for long jobs.</li>' +
      '<li>Copy this Starter message, paste it into Claude Code and send it. Answer its permission pop-ups.</li>' +
      (d.helperChat ? '<li>You chose a separate helper chat in step 2: Claude Code gives you the message for it first. Paste that into a new Claude chat.</li>' : '<li>No helper chat (step 2): Claude Code won\'t ask about one. It checks its own work with review agents.</li>') + '</ol>' +
      '<p class="small soft" style="margin:0"><b>Tip:</b> grey text in Claude Code\'s chat box is only a suggested reply. Don\'t press Enter on it; answer in this app.</p>' +
      '<pre class="msgbox" id="starterBox">' + esc(starter) + '</pre>' +
      '<div class="row"><button type="button" class="btn primary big" data-act="copyStarter"' + (ready ? '' : ' disabled') + '>Copy Starter message</button>' +
      '<button type="button" class="btn big" data-act="goDash"' + (S.current ? '' : ' disabled') + '>Open my build dashboard</button></div>' +
      '<p class="mute small" style="margin:0">From here on you can stay in the dashboard: it sends your steps, approvals and messages to Claude Code. You only go to Claude Code\'s window for its permission pop-ups (the dashboard tells you when), passwords and purchases.</p></section>';
    return h;
  }

  // ----- dashboard -----
  function viewDash() {
    const c = S.current;
    if (!c) return '<section class="panel"><h2>No course yet</h2><p class="soft" style="margin:0">Set up your course on the Start page first. Want to see what the dashboard looks like during a build?</p><div class="row"><button type="button" class="btn primary" data-act="go" data-to="start">Go to Start</button><button type="button" class="btn" data-act="demoOn">See a sample dashboard</button></div></section>';
    let h = '';
    if (c.demo) h += '<div class="banner info"><div class="msg"><div class="kicker">Sample</div><div class="title">This is a sample build so you can see the dashboard. Buttons don\'t send anything.</div>' +
      '<div class="row small"><span class="soft">Try other moments:</span><button type="button" class="btn" data-act="demoState" data-s="working">Claude Code working</button><button type="button" class="btn" data-act="demoState" data-s="review">A review</button><button type="button" class="btn" data-act="demoState" data-s="question">A question</button><button type="button" class="btn" data-act="demoState" data-s="approval">An approval</button><button type="button" class="btn" data-act="demoState" data-s="claude">A pop-up in Claude Code</button><button type="button" class="btn" data-act="demoState" data-s="stopped">Claude Code stopped</button></div></div>' +
      '<button type="button" class="btn" data-act="demoOff">Close the sample</button></div>';
    const st = S.status;
    const paused = !!(st && st.state === 'paused');
    const pauseKey = 'pauseReq:' + (c.id || '-');
    if (paused && ls.get(pauseKey, null)) ls.set(pauseKey, null);
    const pauseReq = !paused && ls.get(pauseKey, null);
    const stateTxt = !st ? 'No status from Claude Code yet' : paused ? 'Paused' : pauseReq ? 'Stopping after this task' : (st.state === 'waiting' ? 'Waiting for you' : st.state === 'idle' ? 'Claude Code idle' : 'Claude Code working');
    const dotCls = !st ? '' : paused ? '' : st.state === 'waiting' ? 'wait' : st.state === 'idle' ? '' : 'on';
    const breakBtn = paused ? '<button type="button" class="btn primary" data-act="resume">Continue building</button>' :
      pauseReq ? '<button type="button" class="btn" data-act="resume">Keep going</button>' :
      '<button type="button" class="btn" data-act="pause" title="Claude Code finishes the task it is on, saves everything and stops">Take a break</button>';
    h += '<header class="row between"><div style="display:flex;flex-direction:column;gap:4px"><div class="kicker">GSPro course build</div><h1 style="font-size:30px">' + esc(c.name) + '</h1>' +
      '<div class="mute small">' + esc(c.folderPath || '') + ' · course playbook ' + esc(S.coursePbVersion || '?') + '</div>' +
      '<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">' + (S.courses.length > 1 ? '<label class="small mute">Course <select data-act="pickCourse">' + S.courses.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === c.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>' : '') +
      '<button type="button" class="btn sm" data-act="newCourse">Start a new course</button>' + (c.demo ? '' : '<button type="button" class="btn sm" data-act="removeCourse" data-id="' + esc(c.id) + '">Remove this course</button>') + '</div></div>' +
      '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><div class="row"><span class="pill"><span class="dot8 ' + dotCls + '"></span>' + esc(stateTxt) + '</span>' +
      breakBtn + '<button type="button" class="btn" data-act="refresh">Refresh</button></div>' +
      '<span class="mute small" id="lastUpdate">' + lastUpdateText(st) + '</span></div></header>';
    if (S.folderMissing && !c.demo) {
      h += '<div class="banner"><div class="msg"><div class="kicker">Course folder not found</div><div class="title">' + esc(c.folderPath || c.name) + ' isn\'t on this PC any more.</div><div class="soft">If you deleted it, remove the course from the app. If you moved it, start the course again from the Start page and pick the new folder (choose "continue a build").</div></div>' +
        '<div class="row"><button type="button" class="btn primary" data-act="removeCourse" data-id="' + esc(c.id) + '">Remove this course</button><button type="button" class="btn" data-act="newCourse">Start a new course</button></div></div>';
    }
    if (S.perm !== 'granted') {
      h += '<div class="banner info"><div class="msg"><div class="kicker">Folder access</div><div class="title">Allow the app to see your course folder again</div><div class="soft">Your browser asks after a restart. It only works on the folder you picked.</div></div><button type="button" class="btn primary" data-act="reconnect">Reconnect</button></div>';
    }
    const resumeAt = paused ? ls.get('resumeAt:' + (S.current.id || '-'), 0) : 0;
    const waking = paused && resumeAt && (!st.updated || Date.parse(st.updated) < resumeAt) && Date.now() - resumeAt < 30 * 60000;
    if (waking) {
      const wm = Math.floor((Date.now() - resumeAt) / 60000);
      h += '<section class="banner info" aria-label="Waking"><div class="msg"><div class="kicker">Waking Claude Code</div><div class="title"><span class="pulse"></span> Continue building was sent' + (wm ? ' ' + wm + ' min ago' : '') + '.</div>' +
        '<div class="soft">On a break, Claude Code checks for this only every 5 minutes, so it can take <b>up to 5 minutes</b> to start again. To wake it now, paste this into Claude Code\'s own message box and press Enter:</div>' +
        '<code class="reply" id="wakeNow">Check the inbox and resume the build.</code></div><div class="row"><button type="button" class="btn" data-act="copyWakeNow">Copy</button></div></section>';
    } else if (paused) {
      h += '<section class="banner info" aria-label="Paused"><div class="msg"><div class="kicker">Paused</div><div class="title">Claude Code has stopped for a break. Everything is saved.</div>' + bgWarn(st) +
        (st.paused_note ? '<div class="soft" style="white-space:pre-wrap">' + esc(st.paused_note) + '</div>' : '') +
        '<div class="soft">Click <b>Continue building</b> when you\'re ready. If Claude Code is still open and the PC stayed on, that\'s all you need: it starts again within about 5 minutes. Only if you closed Claude Code, or the PC was turned off or went to sleep, open the Claude app from your desktop or taskbar, click <b>Code</b> and click your course\'s chat in the list on the left. If it isn\'t there, start a new chat and pick your course folder as its folder (<b>Open folder…</b>). Then paste this:</div>' +
        '<code class="reply" id="resumeLine">' + esc(RESUME_LINE) + '</code></div><div class="row"><button type="button" class="btn primary" data-act="resume">Continue building</button><button type="button" class="btn" data-act="copyResume">Copy resume line</button></div></section>';
    } else if (pauseReq) {
      h += '<div class="banner info"><div class="msg"><div class="kicker">Break requested</div><div class="title">Claude Code will stop after the task it\'s on.</div>' + bgWarn(st) + '<div class="soft"><b>What happens now:</b></div><ol class="howto small" style="margin:0">' +
        '<li>Claude Code finishes the task it\'s on (usually a few minutes), saves, backs up and writes where it stopped.</li>' +
        '<li>This box then turns into <b>Paused</b>. Don\'t close Claude Code or turn off the PC before that.</li>' +
        (bgJobs(st).length ? '<li>Once it says Paused you can walk away, but leave Claude Code open and the PC on and awake until the background job above finishes.</li>' : '<li>Once it says Paused you can walk away: leave everything open, or close Claude Code and turn off the PC.</li>') +
        '<li>To carry on later: open this app and click <b>Continue building</b>. If you closed Claude Code or turned the PC off, the Paused box gives you a one-line message to paste into Claude Code.</li></ol>' +
        '<div class="soft">Changed your mind? Click Keep going.</div></div><button type="button" class="btn" data-act="resume">Keep going</button></div>';
    }
    // stopped banner: status says "working" but hasn't changed for a while
    const lastAct = Math.max(S.lastActivity || 0, st && st.updated ? Date.parse(st.updated) || 0 : 0);
    const ageMin = lastAct ? (Date.now() - lastAct) / 60000 : 0;
    // 1.1.22: Claude Code is editing a file the builder might open (Inkscape SVG, .blend, Unity project, GKD)
    if (st && st.state === 'working') {
      let lk = Array.isArray(st.busy_files) ? st.busy_files.filter(Boolean) : (st.busy_files ? [st.busy_files] : []);
      lk = lk.map(function (x) { return typeof x === 'string' ? { app: x } : x; }).filter(function (x) { return x && (x.app || x.file); });
      if (!lk.length) {
        const doing = [];
        if (st.phases) Object.keys(st.phases).forEach(function (k) { const ss = st.phases[k] && st.phases[k].steps; if (Array.isArray(ss)) ss.forEach(function (x) { if (x && x.status === 'now' && !x.background && x.who !== 'You') doing.push((x.doing || '') + ' ' + (x.text || '')); }); });
        const d = doing.join(' ');
        if (/inkscape|\.svg\b|tracing file|rough|deep rough|cart path/i.test(d) && +st.phase_current === 3) lk = [{ app: 'Inkscape' }];
      }
      if (lk.length) h += '<div class="bgwarn">🔒 <b>Claude Code is editing ' + lk.map(function (x) { return esc(x.file ? x.file : 'the ' + x.app + ' file'); }).join(', ') + '.</b> Don\'t open ' + Array.from(new Set(lk.map(function (x) { return x.app || 'that file'; }))).map(esc).join(' or ') + ' until this note goes away; if it\'s already open, close it without saving. Saving over the file would undo Claude Code\'s changes.</div>';
    }
    // 1.1.50: Claude Code is working inside a program window instead of a script
    if (st && st.state === 'working' && st.using && st.using !== 'script') {
      const u = typeof st.using === 'string' ? { app: st.using } : st.using;
      if (u && u.app && !/^script/i.test(u.app)) h += '<div class="bgwarn">🖱 <b>Claude Code is working inside ' + esc(u.app) + '</b>' + (u.why ? ': ' + esc(u.why) : '') + '. Scripts are usually much faster; if this looks avoidable, send: "Do this by script instead (golden rule 47)."</div>';
    }
    // 1.1.44: after 30 quiet minutes while working, send Claude Code one automatic status check (once per quiet spell)
    if (!c.demo && st && st.state === 'working' && ageMin > 15) {
      const pk2 = 'statusPing:' + (c.id || '-');
      const last = ls.get(pk2, 0);
      if (last < lastAct) {
        ls.set(pk2, Date.now());
        writeInbox('STATUS CHECK', 'Automatic from my dashboard: no update from you for ' + Math.round(ageMin) + ' minutes while working. Right now: update BUILD_STATUS.json (what you are doing, how far, how long left), read every unread inbox item, and if a command is hanging, stop it and say so. Then carry on and keep the 5-minute heartbeat.').catch(function () {});
      }
    }
    if ((!c.demo || c.demoStopped) && st && st.state === 'working' && ageMin > QUIET_MIN && ageMin <= STOPPED_MIN) {
      h += '<div class="bgwarn">Claude Code hasn\'t reported for ' + Math.round(ageMin) + ' minutes' + (ageMin > 15 ? ' (the app has sent it an automatic status check)' : '') + '; it\'s probably in a long step. Glance at its window: a running timer on a command or agent means it\'s working, so leave it. But <b>Thinking</b> for more than about 5 minutes with nothing ticked off on its list means it\'s stuck: click its window, press <b>Esc</b>, and type <i>Stop planning, run the next step as a script now</i>. Only if that window is idle or closed, use the wake line that appears after ' + STOPPED_MIN + ' minutes.' + (c.demo ? '' : ' <button type="button" class="btn" data-act="nudge">Nudge Claude Code now</button>') + '</div>';
    }
    if ((!c.demo || c.demoStopped) && st && st.state === 'working' && ageMin > STOPPED_MIN) {
      h += '<section class="banner" aria-label="Claude Code looks stopped"><div class="msg"><div class="kicker">Claude Code looks stopped</div>' +
        '<div class="title">No update for ' + Math.round(ageMin) + ' minutes while it was working.</div>' +
        '<div class="soft"><b>First look at Claude Code\'s window:</b> if a line shows <b>…</b> with a running timer, it\'s still working on a long step; leave it. Otherwise the PC may have slept or the chat ended. Open the Claude app from your desktop or taskbar, click <b>Code</b> and click your course\'s chat in the list on the left. If it isn\'t there, start a new chat and pick your course folder as its folder (<b>Open folder…</b>). Then paste this:</div>' +
        '<code class="reply" id="wakeLine">' + esc(WAKE_LINE) + '</code></div><div class="row"><button type="button" class="btn warn" data-act="copyWake">Copy wake line</button></div></section>';
    }
    // waiting banner
    let w = st && st.waiting && (st.waiting.title || st.waiting.reply || st.waiting.question || st.waiting.text || (Array.isArray(st.waiting.options) && st.waiting.options.length)) ? st.waiting : null;
    if (w && !w.title) w = Object.assign({}, w, { title: w.question || w.text || 'Claude Code has a question' });
    // fallback: Claude Code only wrote a report saying it waits; show it whole, with View pictures when it mentions pictures
    // 1.1.19: only when Claude Code is really waiting, and only its latest entry (not the whole running log)
    if (!w && st && st.state === 'waiting' && S.outbox[0] && S.outbox[0].waiting) {
      const body = S.outbox[0].body || '';
      const lines = body.split('\n');
      let k = -1;
      lines.forEach(function (ln, i) { if (/^\s*-\s*\d{1,2}\s+[A-Z][a-z]{2}\s+\d{1,2}:\d{2}/.test(ln)) k = i; });
      const latest = (k >= 0 ? lines.slice(k).join('\n').replace(/^\s*-\s*/, '') : body).slice(0, 1200);
      w = { title: 'Claude Code needs you', detail: latest, fromOutbox: true, picsHint: /picture|View pictures/i.test(latest) };
    }
    S.shownWait = w;
    // 1.3.105: keep every question Claude Code asked, so one replaced by a newer question can still be answered here
    if (w && !w.fromOutbox && w.where !== 'claude' && !w.approval) qhistAdd(w);
    h += earlierQuestionsHtml(w);
    if (w && w.where === 'claude') {
      h += '<section class="banner" aria-label="Claude Code needs you in its window"><div class="msg"><div class="kicker">Go to Claude Code\'s window</div><div class="title">' + esc(w.title || 'Claude Code needs you in its own window') + '</div>' +
        (w.detail ? '<div class="soft" style="white-space:pre-wrap">' + esc(w.detail) + '</div>' : '') +
        '<div class="soft">This one can\'t be done from the app: it\'s a permission pop-up or a question in Claude Code\'s own window. Open the Claude app from your desktop or taskbar, click <b>Code</b>, click your course\'s chat in the list on the left and answer it there (usually <b>Allow</b>).</div></div></section>';
      w = null;
    }
    if (w && w.approval && APPROVALS[w.approval]) {
      const a = APPROVALS[w.approval];
      const fromApp = settings().appApprovals !== false;
      h += '<section class="banner" aria-label="Approval needed"><div class="msg"><div class="kicker">Your OK is needed</div><div class="title">' + esc(w.title || ('Claude Code is ready to ' + a.what)) + '</div>' +
        (w.detail ? '<div class="soft" style="white-space:pre-wrap">' + esc(w.detail) + '</div>' : '') +
        '<div class="soft">' + esc(a.note) + (fromApp ? '' : ' Approvals from the app are off (Settings), so type your OK in Claude Code\'s chat.') + '</div>' +
        (S.okOpen ? '<label class="field" style="flex:none;max-width:420px"><span>Type <b>OK</b> to ' + esc(a.what) + '</span><input type="text" id="okInput" autocomplete="off" placeholder="OK"></label>' +
          '<div class="row"><button type="button" class="btn warn" data-act="sendOk">Confirm: ' + esc(a.button) + '</button><button type="button" class="btn" data-act="cancelOk">Not now</button></div>' : '') +
        '</div><div class="row">' +
        ((w.phase != null && w.step != null) || (w.pictures && w.pictures.length) ? '<button type="button" class="btn" data-act="viewWaitPics">View pictures</button>' : '') +
        (fromApp && !S.okOpen ? '<button type="button" class="btn warn" data-act="openOk">' + esc(a.button) + '</button>' : '') +
        '</div></section>';
      w = null;
    }
    if (!w && st && st.state === 'working') {
      const nn = st.next_need || null;
      const mins = nn && isFinite(+nn.in_min) ? Math.max(1, Math.round(+nn.in_min)) : null;
      h += '<section class="banner sent slim" aria-label="Nothing for you right now"><div class="msg"><div class="soft">☕ <b>Nothing for you right now.</b> ' +
        (mins ? 'Claude Code expects to need you in about <b>' + (mins >= 90 ? Math.round(mins / 60) + ' hours' : mins + ' min') + '</b>' + (nn.what ? ' (' + esc(nn.what) + ')' : '') + '. ' : '') +
        'You can walk away: this page shows a red banner when you\'re needed, and small questions go ahead on Claude Code\'s recommendation.</div></div></section>';
    }
    if (w) {
      const opts = waitOptions(w);
      const answered = isAnswered(w);
      if (answered) {
        h += '<section class="banner sent slim" aria-label="Sent"><div class="msg"><div class="soft"><b>✓ Sent' + (S.answeredText ? ': "' + esc(String(S.answeredText).slice(0, 120)) + '"' : '') + '.</b> Claude Code is on it; nothing else to do here.</div></div></section>';
      } else
      h += '<section class="banner' + (answered ? ' sent' : '') + '" aria-label="Waiting for you"><div class="msg"><div class="kicker">' + (answered ? '✓ Sent' : 'Waiting for you') + '</div><div class="title">' + esc(w.title || 'Claude Code needs you') + '</div>' +
        (answered ? '' : (w.detail ? '<div class="soft" style="white-space:pre-wrap">' + esc(w.detail) + '</div>' : '') + stalePicsNote(w) + notesFolderNote() + helperCard(w.helper) + lookYourself(w) + (/^what i fixed/i.test(w.title || '') ? fixExtras(w) : '') + (/^what i fixed/i.test(w.title || '') ? '<div class="bgwarn">Check every fix in the pictures. If they\'re all right, click <b>Looks right</b>. If anything else needs changing, put <b>all</b> of it in one answer below (attach marked-up pictures), so Claude Code fixes everything in one go and leaves the fixes you\'ve approved alone.</div>' : '')) +
        (answered ? '<div class="soft"><b>Sent' + (S.answeredText ? ': "' + esc(String(S.answeredText).slice(0, 120)) + '"' : '') + '.</b> Claude Code picks it up from its inbox within a minute; nothing else to do here.</div>' :
          (opts.length ? '<div class="choices">' + opts.map(function (o, k) {
            // 1.1.41: on a "What I fixed" review, say plainly that Looks right finishes the step and moves on
            const fin = /^what i fixed/i.test(w.title || '') && /^looks right/i.test(o.label) ? nextStepName(w) : null;
            const lab = fin !== null ? 'Looks right: finish this step and move on' : o.label;
            return '<button type="button" class="opt' + (o.rec ? ' rec' : '') + '" data-act="answerWait" data-k="' + k + '"><b>' + esc(lab) + (o.rec ? ' (recommended)' : '') + '</b>' + (fin !== null ? '<span>' + (fin ? 'Next: ' + esc(fin) : 'Claude Code goes on to the next step') + (o.why ? ' · ' + esc(o.why) : '') + '</span>' : (o.why ? '<span>' + esc(o.why) + '</span>' : '')) + '</button>';
          }).join('') + '</div>' : '') +
          questionsForm(w) +
          (w.reply ? '<code class="reply" id="waitReply">' + esc(w.reply) + '</code>' : '') +
          '<label class="field" style="flex:none;max-width:640px"><span>' + (opts.length || w.reply ? 'Or answer in your own words' : 'Your answer') + '</span><textarea id="waitAnswer" rows="2" placeholder="Type your answer; it goes straight to Claude Code"></textarea></label>' + attachTray() +
          '<div class="row"><button type="button" class="btn primary" data-act="answerWaitText">Send answer</button></div>') +
        '</div><div class="row">' +
        ((w.phase != null && w.step != null) || (w.pictures && w.pictures.length) || w.picsHint ? '<button type="button" class="btn" data-act="viewWaitPics">View pictures</button>' : '') +
        (stalePicsNote(w) ? '' : '') + (S.status && +S.status.phase_current === 3 ? '<button type="button" class="btn" data-act="viewSvg" title="Shows the saved tracing file itself">View the tracing file</button>' : '') +
        (!answered && w.title && !opts.length ? '<button type="button" class="btn warn" data-act="approveWait">Approve</button>' : '') +
        (!answered && w.reply && !w.title ? '<button type="button" class="btn ghost-orange" data-act="sendReply">Send this reply</button>' : '') +
        (w.video ? '<a class="btn ghost-orange" href="' + esc(w.video) + '" target="_blank" rel="noopener">Watch the video</a>' : '') + '</div></section>';
    }
    // phases
    let doneCount = 0, optLeft = 0;
    const cards = S.phases.map(function (p) {
      const s = CB.phaseState(st, p.num);
      const opt = CB.OPTIONAL_PHASES[p.num];
      if (s === 'done') doneCount++; else if (opt) optLeft++;
      const sel = S.selPhase === p.num;
      return '<button type="button" class="phase ' + s + (sel ? ' sel' : '') + '" data-act="phase" data-p="' + p.num + '"><span class="mark ' + s + '">' + (s === 'done' ? '✓' : s === 'now' ? '!' : '') + '</span>' +
        '<span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lbl">Phase ' + p.num + ' · ' + (s === 'done' ? 'Done' : s === 'now' ? 'Current' : opt ? 'Optional' : 'Not started') + '</span><span class="nm">' + esc(p.name) + '</span></span></button>';
    }).join('');
    const total = (S.phases.length || PHASE_COUNT) - optLeft;
    h += '<section class="panel" id="phases"><div class="row between"><h2>All phases</h2><span class="mute small">' + doneCount + ' of ' + total + ' done · tap a phase to see its steps</span></div>' +
      speedCard() + '<div class="progress"><div style="width:' + Math.round(doneCount / total * 100) + '%"></div></div><div class="phases">' + cards + '</div></section>';
    // columns
    h += '<div class="cols"><div class="main">' + phasePanel() + '</div><aside class="side">' + messagePanel() + reportsPanel() + helperPanel() + checksPanel() + '</aside></div>';
    return h;
  }
  function howtoLink(s, pk) {
    return s.howto ? '<button type="button" class="linkbtn" data-act="howto" data-p="' + pk + '" data-m="' + esc(s.howto) + '" data-t="' + esc(s.text) + '">How to do this</button>' : '';
  }
  function traceMode() {
    const ch = ls.get('choices:' + (S.current ? S.current.id : '-'), {});
    return ch.traceMode || (S.status && S.status.trace_mode) || null;
  }
  function modeFor(pk) { return +pk === 3 ? traceMode() : treeMode(); }
  function treeMode() {
    const ch = ls.get('choices:' + (S.current ? S.current.id : '-'), {});
    return ch.treeMode || (S.status && S.status.tree_mode) || null;
  }
  // 1.3.5: build speed. Fast: Claude Code stops only for the short list and shows one review per phase.
  const SPEEDS = {
    fast: ['Fast (recommended)', 'Claude Code keeps going on its own and only stops for your own steps, the shape approval, export / Unity / Arborist / GSPro OKs, passwords, money and downloads. You get one review at the end of each phase.'],
    careful: ['Careful', 'Claude Code stops for your OK after each step with pictures. Slower, but you see everything as it happens.']
  };
  function buildSpeed() {
    const ch = ls.get('choices:' + (S.current ? S.current.id : '-'), {});
    return ch.speed || (S.status && S.status.build_speed) || '';
  }
  function speedCard() {
    const m = buildSpeed();
    if (m && SPEEDS[m]) {
      return '<div class="choice chosen"><div class="msg"><div class="kicker">Build speed</div><div class="title">' + esc(SPEEDS[m][0].replace(' (recommended)', '')) + '</div><div class="soft small">' + esc(SPEEDS[m][1]) + '</div></div>' +
        '<button type="button" class="btn sm" data-act="setSpeed" data-m="' + (m === 'fast' ? 'careful' : 'fast') + '">Switch to ' + (m === 'fast' ? 'Careful' : 'Fast') + '</button></div>';
    }
    return '<div class="choice"><div class="msg"><div class="kicker">Build speed</div><div class="title">How should Claude Code work?</div><div class="soft small">You can switch any time. Claude Code is told your choice.</div></div>' +
      '<div class="choices">' + Object.keys(SPEEDS).map(function (k) { return '<button type="button" class="opt" data-act="setSpeed" data-m="' + k + '"><b>' + esc(SPEEDS[k][0]) + '</b><span>' + esc(SPEEDS[k][1]) + '</span></button>'; }).join('') + '</div></div>';
  }
  function modeCard(pk) {
    // 1.3.38: once the tracing is sent (or Phase 3 is done), these tracing cards go away
    const tSentM = +ls.get('traceSent:' + (S.current ? S.current.id : '-'), 0);
    const p3done = S.status && CB.phaseState(S.status, 3) === 'done';
    if ((pk === 2 || pk === 3) && traceMode() && ((traceMode() === 'tracer' && tSentM) || p3done)) return '';
    if (pk === 2 && (!traceMode() || traceMode() === 'tracer')) {
      return '<div class="choice"><div class="msg"><div class="kicker">While the lidar is being made</div><div class="title">You can start tracing now</div>' +
        '<div class="soft small">In the Tracer, choose <b>Find the course by name</b> and trace as normal. Press Check, then Save and send. You don\'t have to wait for the lidar: Claude Code lines your tracing up with it.</div></div>' +
        '<button type="button" class="btn sm primary" data-act="openView" data-v="trace">Start tracing now</button></div>';
    }
    if (pk === 3) return traceCard();
    if (pk !== 6 && pk !== 8) return '';
    const m = treeMode();
    if (m) {
      return '<div class="choice chosen"><div class="msg"><div class="kicker">Trees and native plants (Phases 6 and 8)</div><div class="title">' +
        (m === 'auto' ? 'Auto mode: Claude Code plants everything closest to your photos, and you review it all at the end.' : 'Guided mode: you pick each tree kind and approve each batch of holes.') + '</div></div>' +
        '<button type="button" class="btn sm" data-act="changeMode">Change</button></div>';
    }
    return '<div class="choice"><div class="msg"><div class="kicker">Choose before Phase 6 starts</div><div class="title">How should the trees and native plants go in?</div>' +
      '<div class="soft small">This covers Phases 6 and 8. You can change it before planting starts.</div></div>' +
      '<div class="choices"><button type="button" class="opt" data-act="setMode" data-m="auto"><b>Auto (fastest)</b><span>Claude Code plants every tree, the deep rough and the native plants in one pass, picking the Arborist items closest to your photos. You get one review page and one look in Arborist at the end, and can swap anything.</span></button>' +
      '<button type="button" class="opt" data-act="setMode" data-m="guided"><b>Guided (most control)</b><span>You pick one Arborist item per tree kind from a look book, approve the plan for each batch of holes, and Claude Code asks for any photos it needs along the way.</span></button></div></div>';
  }
  // 1.3.1: how the course gets traced (Phase 3)
  const TRACE_MODES = {
    tracer: ['Tracer in this app (recommended)', 'You draw the greens, fairways, tees, bunkers, water and paths on the aerial in the Tracer tab (map shapes come in as drafts to keep or fix). Claude Code adds the rough, collars and deep rough, joins everything and gets it ready for SVG Jobs.'],
    mapdraft: ['Map draft from Claude Code', 'Claude Code drafts the course from OpenStreetMap and checks every hole. You check the drafts in the Map review tab (Keep / Needs fixing / Delete), then Claude Code finishes the file.'],
    inkscape: ['Inkscape (OPCD\'s way)', 'You trace everything by hand in Inkscape with the OPCD palette, as the OPCD videos show. Claude Code checks it and finishes the rough and paths.']
  };
  function traceCard() {
    const m = traceMode();
    if (m && TRACE_MODES[m]) {
      return '<div class="choice chosen"><div class="msg"><div class="kicker">How the course gets traced</div><div class="title">' + esc(TRACE_MODES[m][0].replace(' (recommended)', '')) + '</div><div class="soft small">' + esc(TRACE_MODES[m][1]) + '</div></div>' +
        (m === 'tracer' ? '<button type="button" class="btn sm primary" data-act="openView" data-v="trace">Open the Tracer</button>' : m === 'mapdraft' ? '<button type="button" class="btn sm" data-act="openView" data-v="map">Open Map review</button>' : '') +
        '<button type="button" class="btn sm" data-act="changeTrace">Change</button></div>';
    }
    return '<div class="choice"><div class="msg"><div class="kicker">Choose before Phase 3 starts</div><div class="title">How do you want to trace the course?</div>' +
      '<div class="soft small">You can change it until tracing starts. Claude Code is told your choice.</div></div>' +
      '<div class="choices">' + Object.keys(TRACE_MODES).map(function (k) { return '<button type="button" class="opt" data-act="setTrace" data-m="' + k + '"><b>' + esc(TRACE_MODES[k][0]) + '</b><span>' + esc(TRACE_MODES[k][1]) + '</span></button>'; }).join('') + '</div></div>';
  }
  function stepOpenBtn(s, mine, isDone) {
    if (!mine || isDone) return '';
    if (/^review the file/i.test(s.text || '') && /tracer/i.test(s.text || '')) return '<button type="button" class="btn sm primary" data-act="openView" data-v="map" title="Opens the Reviewer (Map review) with Claude Code\'s finished file: approve it, or go to the Tracer to fix anything">Open the Reviewer</button>';
    if (/tracer tab|in the tracer/i.test(s.text || '')) return '<button type="button" class="btn sm primary" data-act="openView" data-v="trace">Open the Tracer</button>';
    if (/map review/i.test(s.text || '')) return '<button type="button" class="btn sm" data-act="openView" data-v="map">Open Map review</button>';
    return '';
  }
  function stepTip(s) {
    return s.tip ? '<div class="tip"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 3.5v4l2.5 1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>' + esc(s.tip) + '</span></div>' : '';
  }
  function stepVideoLinks(s, p) {
    const vids = CB.stepVideos(s, p.videos);
    if (!vids.length) return '';
    const shown = vids.slice(0, 4);
    return '<div class="stepvids">' + shown.map(function (v) {
      return '<a href="' + esc(v.url) + '" target="_blank" rel="noopener"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M3 2l7 4-7 4z" fill="currentColor"/></svg>' + esc(v.title) + '</a>';
    }).join('') + (vids.length > shown.length ? '<a href="#" data-act="fullInstr" data-p="' + p.num + '">+' + (vids.length - shown.length) + ' more</a>' : '') + '</div>';
  }
  function nextPhaseBtns(pk, j, n) {
    if (pk !== 10 || j !== n - 1) return '';
    const sent = S.phaseChoice && S.current && S.phaseChoice[S.current.id || '-'];
    if (sent) return '<button type="button" class="btn done" disabled>' + (sent === 'beta' ? 'Phase 11 requested' : 'Keeping it for myself') + '</button>';
    return '<button type="button" class="btn primary" data-act="toBeta">Continue to Phase 11 (beta)</button>' +
      '<button type="button" class="btn sm" data-act="keepPrivate">I\'m keeping it for myself</button>';
  }
  function waitSig(w) { return JSON.stringify([w.title || '', w.detail || '', w.reply || '', w.options || '']); }
  function waitOptions(w) {
    const raw = Array.isArray(w.options) ? w.options : [];
    return raw.map(function (o) {
      const label = typeof o === 'string' ? o : (o && (o.label || o.text)) || '';
      return { label: label, why: o && typeof o === 'object' ? (o.why || '') : '', rec: !!((o && typeof o === 'object' && o.recommended) || (w.recommend && w.recommend === label)) };
    }).filter(function (o) { return o.label; }).slice(0, 6);
  }
  // answering the red box also ticks the builder's own step it was about (so the step doesn't keep saying "I did this")
  function markAnsweredStep(w) {
    try {
      let pk = w.phase != null ? +w.phase : (S.status && S.status.phase_current != null ? +S.status.phase_current : null);
      if (pk == null || isNaN(pk)) return;
      const steps = CB.stepsFor(S.status, pk, modeFor(pk));
      const marks = ls.get(marksKey(), {});
      let j = w.step != null ? +w.step - 1 : -1;
      // 1.1.9: the question was about one of Claude Code's reviews (e.g. the map check): your answer closes that review too
      let r = j >= 0 && steps[j] && steps[j].who !== 'You' && steps[j].status === 'review' ? j : steps.findIndex(function (x) { return x.who !== 'You' && x.status === 'review'; });
      // 1.3.43: the question belongs to a Claude Code step that isn't marked "review" (yet): close that one at once too
      if (r < 0 && j >= 0 && steps[j] && steps[j].who !== 'You' && steps[j].status !== 'done' && steps[j].status !== 'skipped') r = j;
      if (r < 0) r = steps.findIndex(function (x) { return x.who !== 'You' && (x.status === 'now' || x.status === 'working'); });
      if (r >= 0) { marks[pk + '-' + r] = 'answered'; marks[pk + '-' + r + '#sig'] = stepSig(steps[r]); ls.set(marksKey(), marks); return; }
      if (j < 0 || !steps[j] || steps[j].who !== 'You') {
        j = steps.findIndex(function (x, k) { const m = marks[pk + '-' + k]; return x.who === 'You' && x.status !== 'done' && x.status !== 'skipped' && m !== 'told' && m !== 'void' && m !== 'skip'; });
      }
      if (j < 0 || !steps[j] || steps[j].who !== 'You') return;
      marks[pk + '-' + j] = 'told'; marks[pk + '-' + j + '#sig'] = stepSig(steps[j]);
      ls.set(marksKey(), marks);
    } catch (e) { /* not fatal */ }
  }
  // remember an answered banner (survives a reload) so it collapses to a small green line
  function qhistKey() { return 'qhist_' + ((S.current && S.current.id) || '-'); }
  function qhistAdd(w) {
    const sig = waitSig(w), list = ls.get(qhistKey(), []);
    if (list.some(function (q) { return q.sig === sig; })) return;
    list.push({ sig: sig, title: w.title || 'Claude Code has a question', detail: String(w.detail || '').slice(0, 600), options: waitOptions(w).map(function (o) { return o.label; }), at: Date.now() });
    ls.set(qhistKey(), list.slice(-12));
  }
  function qhistMark(sig, how) { const list = ls.get(qhistKey(), []); list.forEach(function (q) { if (q.sig === sig) q.done = how; }); ls.set(qhistKey(), list); }
  function earlierQuestionsHtml(cur) {
    const curSig = cur ? waitSig(cur) : null, day = 3 * 3600 * 1000;
    const list = ls.get(qhistKey(), []).filter(function (q) { return q.sig !== curSig && !q.done && Date.now() - q.at < day; });
    if (!list.length) return '';
    return '<section class="panel" aria-label="Earlier questions" style="border-color:var(--gold)"><h2 style="margin:0 0 6px">Earlier question' + (list.length > 1 ? 's' : '') + ' you didn\'t get to</h2><p class="small soft" style="margin:0 0 8px">Claude Code moved on to a newer question before you answered ' + (list.length > 1 ? 'these' : 'this one') + '. You can still answer here.</p>' +
      list.map(function (q) { const i = esc(q.sig);
        return '<div class="card" style="margin:8px 0;padding:10px"><div><b>' + esc(q.title) + '</b> <span class="small mute">' + new Date(q.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '</span></div>' + (q.detail ? '<div class="small soft" style="white-space:pre-wrap;margin:4px 0">' + esc(q.detail) + '</div>' : '') +
          '<div class="row" style="flex-wrap:wrap;gap:6px">' + (q.options || []).map(function (o) { return '<button type="button" class="btn sm" data-act="answerEarlier" data-q="' + i + '" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
          '<div class="row" style="gap:6px;margin-top:6px"><textarea rows="1" data-earlier-text="' + i + '" placeholder="Or type your answer" style="flex:1;min-height:34px"></textarea><button type="button" class="btn sm primary" data-act="answerEarlier" data-q="' + i + '">Send</button><button type="button" class="btn sm" data-act="dropEarlier" data-q="' + i + '">Doesn\'t matter now</button></div></div>'; }).join('') + '</section>';
  }
  async function answerEarlier(sig, text) {
    const q = ls.get(qhistKey(), []).find(function (x) { return x.sig === sig; }); if (!q || !text) return;
    try {
      const n = await writeInbox('ANSWER TO AN EARLIER QUESTION - ' + q.title, 'From my dashboard, answering your EARLIER question "' + q.title + '" (a newer question replaced it before I got to it):\n' + text + '\nUse this answer if it still matters, and say in BUILD_STATUS activity what you did with it. Your newer question is still open unless I answer it too.');
      qhistMark(sig, 'answered');
      toast(S.current.demo ? 'Sample: nothing was sent.' : 'Answer sent to Claude Code (inbox item ' + n + ').');
    } catch (e) { toast('Could not write to the inbox: ' + e.message); }
    render();
  }
  function setAnswered(w, text) {
    try { qhistMark(waitSig(w), 'answered'); } catch (e) {}
    S.answered = waitSig(w); S.answeredText = text;
    try { ls.set('answered_' + ((S.current && S.current.id) || '-'), { sig: S.answered, text: text }); } catch (e) {}
  }
  function isAnswered(w) {
    const sig = waitSig(w);
    if (S.answered === sig) return true;
    const a = ls.get('answered_' + ((S.current && S.current.id) || '-'), null);
    if (a && a.sig === sig) { S.answered = sig; S.answeredText = a.text; return true; }
    return false;
  }
  async function sendWaitAnswer(text) {
    // 1.1.16: answer whatever the red box shows (also a question Claude Code only put in a report)
    const w = S.shownWait || (S.status && S.status.waiting);
    if (!w) { toast('There is no open question; use the Message Claude Code box.'); return; }
    try {
      const ctx = (w.title || '') + ' ' + (w.detail || '') + ' ' + text;
      const isRej = /error|reject|fail|didn.?t pass/i.test(text) && /svg\s*jobs|lidar/i.test(ctx);
      const n = isRej
        ? await writeInbox(/lidar/i.test(ctx) && !/svg\s*jobs/i.test(ctx) ? 'LIDAR TOOL ERROR' : 'SVG JOBS REJECTED', 'Answering "' + (w.title || 'your question') + '": ' + text + '.\n' + rejectBody(/lidar/i.test(ctx) && !/svg\s*jobs/i.test(ctx) ? 'the OPCD Lidar Tool' : 'SVG Jobs', w.title || '', ''))
        : await writeInbox('ANSWER - ' + (w.title || 'your question'), 'From my dashboard, answering "' + (w.title || 'your question') + '":\n' + text + '\nCarry on, update BUILD_STATUS.json (clear waiting) and keep your wait loop running.');
      setAnswered(w, text);
      markAnsweredStep(w);
      if (isRej) markFixing(null);
      toast(S.current.demo ? 'Sample: nothing was sent.' : 'Answer sent to Claude Code (inbox item ' + n + ').');
    } catch (e) { toast('Could not write to the inbox: ' + e.message); }
    render();
  }
  function lastUpdateText(st) {
    if (!st || !st.updated || isNaN(Date.parse(st.updated))) return 'No update from Claude Code yet';
    const min = Math.max(0, Math.round((Date.now() - Date.parse(st.updated)) / 60000));
    const ago = min < 1 ? 'just now' : min < 60 ? min + ' min ago' : min < 1440 ? Math.floor(min / 60) + ' h ' + (min % 60) + ' min ago' : new Date(Date.parse(st.updated)).toLocaleString();
    return 'Last update from Claude Code: ' + ago;
  }
  // 1.1.13: background jobs still running (downloads, renders) - shown on the break banners
  function bgJobs(st) {
    const out = [];
    if (st && st.phases) Object.keys(st.phases).forEach(function (k) {
      const ss = st.phases[k] && st.phases[k].steps;
      if (Array.isArray(ss)) ss.forEach(function (x) { if (x && x.status === 'now' && x.background) out.push(x.doing || x.text); });
    });
    return out;
  }
  function bgWarn(st) {
    const b = bgJobs(st);
    if (!b.length) return '';
    return '<div class="bgwarn"><b>⚠ Still running in the background:</b> ' + b.map(esc).join(' · ') + '<br>Until it finishes: <b>don\'t close Claude Code</b>, <b>don\'t shut down or restart the PC</b>, <b>don\'t let it go to sleep</b> (plug a laptop in and set sleep to Never for now) and <b>don\'t install updates</b> (pause Windows Update for tonight). Closing the Course Builder app is fine.</div>';
  }
  // 1.1.9: open the phase the builder is actually at, not a done phase with only a background step left
  function autoPhase(st) {
    let pk = st && typeof st.phase_current === 'number' ? st.phase_current : 0;
    const w = st && st.waiting;
    if (w && w.phase != null && +w.phase > pk) pk = +w.phase;
    const max = S.phases.length ? Math.max.apply(null, S.phases.map(function (x) { return x.num; })) : pk;
    while (pk < max && CB.phaseState(st, pk) === 'done') pk++;
    return pk;
  }
  function backgroundLine(st, pk) {
    if (!st || !st.phases) return '';
    const items = [];
    Object.keys(st.phases).forEach(function (k) {
      if (+k === pk) return;
      const ss = st.phases[k] && st.phases[k].steps;
      if (Array.isArray(ss)) ss.forEach(function (x) { if (x && x.status === 'now' && x.who !== 'You') items.push('Phase ' + k + ': ' + (x.doing || x.text)); });
    });
    if (!items.length) return '';
    return '<div class="tip"><span class="pulse"></span> Still running in the background: ' + items.map(esc).join(' · ') + '</div>';
  }
  function phasePanel() {
    const st = S.status;
    const pk = S.selPhase == null ? autoPhase(st) : S.selPhase;
    const p = S.phases.find(function (x) { return x.num === pk; }) || { num: pk, name: 'Phase ' + pk, videos: [] };
    const ps = CB.phaseState(st, pk);
    const marks = ls.get(marksKey(), {});
    const steps = CB.stepsFor(st, pk, modeFor(pk));
    let doneN = 0;
    // the first unfinished step of the current phase: Claude Code picks it up by itself
    const marks0 = ls.get(marksKey(), {});
    let nextIdx = -1;
    if (ps === 'now') {
      nextIdx = steps.findIndex(function (x, k) {
        let mk = marks0[pk + '-' + k];
        if ((mk === 'approved' || mk === 'answered') && marks0[pk + '-' + k + '#sig'] != null && marks0[pk + '-' + k + '#sig'] !== stepSig(x)) mk = undefined;
        return mk !== 'void' && mk !== 'skip' && x.status !== 'skipped' && x.status !== 'done';
      });
    }
    // 1.1.61: while Claude Code fixes what SVG Jobs (or the Lidar Tool) found, the fix shows first and the submission is reopened, not Done
    const fixIdx = steps.findIndex(function (x) { return x && x.who !== 'You' && x.status !== 'done' && x.status !== 'skipped' && /fix what (svg jobs|the lidar)|(svg jobs|lidar tool).*(error|found|reject)|(error|reject).*(svg jobs|lidar tool)/i.test(x.text || ''); });
    const subIdx = fixIdx < 0 ? -1 : steps.findIndex(function (x) { return x && x.who === 'You' && /svg\s*jobs|lidar tool/i.test(x.text || '') && /submi|upload/i.test(x.text || ''); });
    if (fixIdx >= 0 && subIdx >= 0 && marks[pk + '-' + subIdx]) { delete marks[pk + '-' + subIdx]; delete marks[pk + '-' + subIdx + '#sig']; ls.set(marksKey(), marks); }
    // 1.3.11: just sent a tracing from the Tracer: until Claude Code updates its status, its finishing step is next and the later steps (like the SVG Jobs upload) aren't your turn yet
    const tSent = +ls.get('traceSent:' + (S.current ? S.current.id : '-'), 0);
    const tPending = pk === 3 && tSent && (!st || !st.updated || Date.parse(st.updated) < tSent);
    const finIdx = tPending ? steps.findIndex(function (x) { return x && x.who !== 'You' && /finish|rough|collar|bring .*tracing/i.test(x.text || ''); }) : -1;
    if (finIdx >= 0) nextIdx = finIdx;
    const rowsArr = steps.map(function (s, j) {
      const key = pk + '-' + j;
      if (j === subIdx) s = Object.assign({}, s, { status: 'todo', tip: '' });
      if (finIdx >= 0 && j === finIdx) s = Object.assign({}, s, { status: 'now' });
      else if (finIdx >= 0 && j > finIdx && s.status !== 'skipped') s = Object.assign({}, s, { status: 'todo' });
      let m = marks[key];
      if ((m === 'approved' || m === 'answered' || m === 'changes' || m === 'sent' || m === 'told') && marks[key + '#sig'] != null && marks[key + '#sig'] !== stepSig(s)) m = undefined;
      const isVoid = m === 'void' || m === 'skip' || s.status === 'skipped';
      const isDone = !isVoid && (s.status === 'done' || (!s.status && ps === 'done'));
      const isNow = !isVoid && !isDone && s.status === 'now';
      const w = st && st.waiting;
      const isFeedback = !!(s.feedback && !isVoid && !isDone);
      // a builder's own task is never a 'review' (that would show Approve and could tell Claude Code the phase is done)
      const isReview = !isVoid && !isDone && (isFeedback || (s.who !== 'You' && (s.status === 'review' || (w && +w.phase === pk && +w.step === j + 1 && !w.approval && !(Array.isArray(w.options) && w.options.length) && Array.isArray(w.pictures) && w.pictures.length))));
      const approved = m === 'approved' || m === 'answered';
      if (isDone) doneN++;
      const claimed = !!claimsGet()[key] && s.status !== 'done' && s.status !== 'skipped';
      const mine = s.who === 'You' || claimed;
      const sent = m === 'sent' || m === 'told';
      const gotIt = marks[key + '#n'] == null ? true : !!(st && st.inbox_seen != null && +st.inbox_seen >= +marks[key + '#n']);
      // Claude Code is doing its part of the builder's step until it has read the request; then the builder's own part (I did this) opens
      const forMe = (m === 'forme' || (s.who === 'You' && m === 'sent')) && !isDone && !gotIt;
      const toldMine = m === 'told';
      let note = '';
      if (m === 'skip') note = s.skipLabel ? 'Skipped.' : 'Skipped: not on your course. Claude Code was told to leave it out.';
      else if (isVoid) note = 'Cancelled. Claude Code was told to skip this step (or stop it if it had started).';
      if (!isVoid && m === 'sent') note = (s.who === 'You' && gotIt) ? 'Claude Code got this. When your part above is done, click I did this.' : gotIt ? 'Claude Code got this and is working on it.' : 'Sent to Claude Code\'s inbox. It picks it up within a minute while its wait loop runs.';
      else if (m === 'told') note = 'Done. Claude Code was told and checks it before moving on.';
      else if (m === 'forme') note = gotIt ? 'Claude Code got this and is doing its part. When your part above is done, click I did this.' : 'Sent. Claude Code is doing this part for you.';
      if (isReview && m === 'answered') note = 'Answered in the question box. Claude Code is working on your answer; the next step opens when it marks this one done.';
      else if (isReview && approved) note = 'Approved. Claude Code was told to carry on; the next step opens when it marks this one done.';
      else if (isReview && m === 'changes') note = 'Sent to Claude Code. It will make the changes and post a new review.';
      const nPics = (S.stepPics[key] || []).length;
      if (isReview) {
        const open = S.changeOpen === key;
        const fb = s.feedback || {};
        const live = !isFeedback || s.status === 'review' || j === nextIdx || (w && +w.phase === pk && +w.step === j + 1);
        const okLabel = approved ? (isFeedback ? 'Sent' : m === 'answered' ? '✓ Answered' : 'Approved') : (fb.ok || 'Approve');
        const fixLabel = fb.fix || 'Ask for changes';
        const chip = isFeedback ? (live ? '<span class="who You">Your turn</span>' : '') : '<span class="who You">Ready for your review</span>';
        if (isFeedback && !note && !live) note = 'Comes after the steps above.';
        return '<div class="step' + (live ? ' review' : '') + '"><span class="mark sm' + (live ? ' review' : '') + '">' + (live ? '?' : '') + '</span>' +
          '<div class="body"><div class="txt">' + esc(s.text) + '</div><div class="row small" style="gap:10px"><span class="who ' + whoClass(s.who) + '">' + esc(s.who) + '</span>' + chip + howtoLink(s, pk) + aboutLink(s, key) + '</div>' + aboutBox(s, key) + stepVideoLinks(s, p) + (isDone || m === 'answered' || m === 'approved' ? '' : stepTip(s)) +
          (note ? '<div class="note' + (note === 'Comes after the steps above.' ? ' flow' : '') + '">' + esc(note) + '</div>' : '') +
          (open ? '<label class="field" style="flex:none"><span>' + (isFeedback ? 'What should Claude Code change?' : 'What needs changing?') + '</span><textarea id="chg-' + key + '" rows="3" placeholder="' + esc(fb.ph || 'e.g. Hole 4: the left greenside bunker should be bigger, like photo H04_green.jpg') + '"></textarea></label>' +
            '<div class="row"><button type="button" class="btn warn" data-act="sendChanges" data-p="' + pk + '" data-j="' + j + '">Send to Claude Code</button><button type="button" class="btn" data-act="closeChanges">Back</button></div>' : '') +
          '</div><div class="acts">' +
          (nPics || !isFeedback ? '<button type="button" class="btn" data-act="viewPics" data-p="' + pk + '" data-j="' + j + '"' + (nPics || S.pics.length ? '' : ' disabled') + '>View pictures' + (nPics ? ' (' + nPics + ')' : '') + '</button>' : '') +
          '<button type="button" class="btn ' + (approved ? 'done' : 'primary') + '" data-act="approve" data-p="' + pk + '" data-j="' + j + '"' + (approved ? ' disabled' : '') + '>' + esc(okLabel) + '</button>' +
          (approved ? '' : '<button type="button" class="btn ghost-orange" data-act="openChanges" data-p="' + pk + '" data-j="' + j + '">' + esc(fixLabel) + '</button>') + nextPhaseBtns(pk, j, steps.length) + '</div></div>';
      }
      const fx = fixingNow();
      if (fx && fx.key === key && fixIdx < 0) {
        const mins = Math.max(0, Math.round((Date.now() - fx.t) / 60000));
        let doingTxt = '';
        if (st && st.phases) Object.keys(st.phases).forEach(function (k2) { const s2 = st.phases[k2] && st.phases[k2].steps; if (Array.isArray(s2)) s2.forEach(function (x) { if (x && x.status === 'now' && x.who !== 'You' && x.doing && !doingTxt) doingTxt = x.doing; }); });
        return '<div class="step active" id="current-step"><span class="mark sm now"></span><div class="body"><div class="txt">' + esc(s.text) + '</div><div class="row small" style="gap:10px"><span class="who ' + whoClass(s.who) + '">' + esc(s.who) + '</span></div>' +
          '<div class="note flow">🔧 It found an error. Claude Code is fixing it by script' + (doingTxt ? ': ' + esc(doingTxt) : '') + ' · ' + mins + ' min so far. This step opens again with the new file to upload when it\'s done.</div></div>' +
          '<div class="acts"><button type="button" class="btn sm working" disabled><span class="pulse"></span>Fixing…</button></div></div>';
      }
      let flow = '';
      const working = !mine && !isVoid && !isDone && isNow && !(st && st.state === 'paused');
      if (working) { flow = (s.background ? 'In the background: ' : 'Working: ') + (s.doing ? s.doing : 'Claude Code is on this now.') + stepTimer(s, key); note = ''; }
      else if (!mine && !isVoid && !isDone && !sent) {
        if (isNow) flow = 'Claude Code is working on this now.';
        else if (j === nextIdx) flow = 'Up next · Claude Code starts this automatically.';
        else flow = 'Claude Code does this after the steps above.';
      } else if (mine && !isVoid && !isDone && !toldMine && !forMe && (j === nextIdx || isNow || claimed)) flow = claimed ? 'You\'re doing this one yourself. Claude Code won\'t start it. Click I did this when you\'re done, and it checks your result.' : 'Your turn: Claude Code is waiting for you. Do this, then click I did this.';
      const waitFix = j === subIdx;
      if (waitFix) { flow = 'Waiting for the fix above. When Claude Code finishes, this step opens again with the new file to upload.'; note = ''; }
      if (!isDone && !working && !mine && s.prep) flow = (s.prep === 'ready' ? '🛠 Prepared ahead and tested: ' : '🛠 Being prepared ahead by a helper: ') + (s.prep_note || (s.prep === 'ready' ? 'ready for Claude Code to apply.' : 'scripts and pieces on a scratch copy.')) + ' Claude Code applies it when it gets here.';
      if (flow && !note) note = flow;
      const mainBtn = waitFix ? '<button type="button" class="btn" disabled>Waiting for the fix</button>' : isVoid ? '<button type="button" class="btn" disabled>' + (m === 'skip' || s.status === 'skipped' ? 'Skipped' : 'Cancelled') + '</button>' :
        isDone ? '<button type="button" class="btn done" disabled>Done</button>' :
        (mine && forMe) ? '<button type="button" class="btn sm working" disabled><span class="pulse"></span>Claude Code is on it…</button>' :
        mine ? '<button type="button" class="btn ' + (toldMine ? 'done' : 'ghost-orange') + '" data-act="did" data-p="' + pk + '" data-j="' + j + '">' + (toldMine ? '✓ Done' : 'I did this') + '</button>' :
        working ? '<button type="button" class="btn sm working" disabled><span class="pulse"></span>' + (s.background ? 'In the background…' : 'Working…') + '</button>' :
        '<button type="button" class="btn sm' + (sent ? ' done' : '') + '" data-act="send" data-p="' + pk + '" data-j="' + j + '" title="You don\'t need this: Claude Code gets here by itself. Only to jump ahead or nudge it.">' + (sent ? 'Sent' : (steps.some(function (x) { return x && x.status === 'now' && x.who !== 'You'; }) || j !== steps.findIndex(function (x) { return x && x.who !== 'You' && x.status !== 'done' && x.status !== 'skipped'; }) ? 'Skip ahead to this' : 'Start it now')) + '</button>';
      const offerTxt = s.offer || s.tip || '';
      const forMeBtn = (mine && !isVoid && !isDone && !sent && !forMe && (s.offer || /\bI can\b|\bI\'ll\b.*\bfor you\b|\bfor you\b/i.test(offerTxt))) ? '<button type="button" class="btn primary" data-act="doForMe" data-p="' + pk + '" data-j="' + j + '" title="Claude Code offered to do this part for you">Yes, do it for me</button>' : '';
      const undoBtn = (mine && !isVoid && !isDone && m === 'told') ? '<button type="button" class="btn sm" data-act="undoDid" data-p="' + pk + '" data-j="' + j + '" title="Clicked I did this by mistake? This tells Claude Code it isn\'t done yet.">Undo: not done yet</button>' : '';
      const rejBtn = (mine && !waitFix && !isVoid && /svg\s*jobs|lidar tool/i.test(s.text || '') && !isDone) ? '<button type="button" class="btn ghost-red" data-act="sendReject" data-p="' + pk + '" data-j="' + j + '" title="SVG Jobs (or the Lidar Tool) sent back an error">⚠ It found an error</button>' : '';
      const wipPics = (!isDone && (S.stepPics['wip-' + key] || (working && S.stepPics[key]))) || [];
      const wipBtn = wipPics.length ? '<button type="button" class="btn sm" data-act="peekWip" data-k="' + key + '" title="Pictures Claude Code made while working on this: overlays, renders and checks. Add a note if something looks off.">Latest pictures (' + wipPics.length + ')</button>' : '';
      const prepPics = (!isDone && s.prep && S.stepPics['prep-' + key]) || [];
      const peekBtn = prepPics.length ? '<button type="button" class="btn sm" data-act="peekPrep" data-k="' + key + '" title="Pictures of what a helper prepared ahead. Tell Claude Code early with Add a note if something looks off.">Peek at the prep (' + prepPics.length + ')</button>' : '';
      const claimBtn = (!mine && !isVoid && !isDone && !working && !sent) ? '<button type="button" class="btn sm" data-act="claimMine" data-p="' + pk + '" data-j="' + j + '" title="You do this step yourself; Claude Code won\'t start it">I\'ll do this myself</button>' :
        (claimed && !sent) ? '<button type="button" class="btn sm" data-act="unclaimMine" data-p="' + pk + '" data-j="' + j + '">Let Claude Code do it</button>' : '';
      const skipBtn = (s.optional && !isDone && !isVoid && !sent) ? '<button type="button" class="btn sm" data-act="skip" data-p="' + pk + '" data-j="' + j + '">' + esc(s.skipLabel || 'Skip: not on my course') + '</button>' : '';
      const redoBtn = isDone ? (S.redoSent[key] ? '<button type="button" class="btn sm done" disabled>Redo requested</button>' : '<button type="button" class="btn sm" data-act="openRedo" data-p="' + pk + '" data-j="' + j + '" title="Go back and redo this step; Claude Code works out what else has to be redone after it">Redo this step</button>') : '';
      const cancelBtn = (isDone || waitFix || (mine && sent)) ? '' : '<button type="button" class="btn ' + (isVoid ? '' : 'ghost-red') + (mine ? '' : ' sm') + '" data-act="void" data-p="' + pk + '" data-j="' + j + '">' + (isVoid ? 'Restore' : 'Cancel') + '</button>';
      const doneLook = isDone || (mine && sent);
      const yourTurn = !waitFix && mine && !isVoid && !isDone && !toldMine && !forMe && (j === nextIdx || isNow);
      return '<div class="step' + (isVoid ? ' void' : '') + (working ? ' active' : '') + (yourTurn ? ' yourturn' : '') + '"' + (working || yourTurn ? ' id="current-step"' : '') + '><span class="mark sm ' + (isVoid ? 'void' : doneLook ? 'done' : isNow ? 'now' : '') + '">' + (isVoid ? '–' : doneLook ? '✓' : isNow ? (working ? '<span class="pulse"></span>' : '!') : '') + '</span>' +
        '<div class="body"><div class="txt">' + esc(s.text) + '</div><div class="row small" style="gap:10px"><span class="who ' + whoClass(s.who) + '">' + esc(s.who) + '</span>' + speedTag(s) + howtoLink(s, pk) + aboutLink(s, key) +
        (!mine && !isVoid ? '<button type="button" class="linkbtn" data-act="openNote" data-p="' + pk + '" data-j="' + j + '">' + (isDone ? 'Something\'s wrong?' : 'Add a note for Claude Code') + '</button>' : '') + '</div>' + aboutBox(s, key) + stepVideoLinks(s, p) + (isDone || m === 'answered' || m === 'approved' ? '' : stepTip(s)) +
        (note ? '<div class="note' + (note === flow ? ' flow' : '') + '">' + esc(note) + '</div>' : '') +
        // 1.3.102: live activity: the last few things Claude Code did on this step, newest first (BUILD_STATUS.json "activity")
        (working && st && Array.isArray(st.activity) && st.activity.length ? '<div class="small soft" style="margin-top:4px">' + st.activity.slice(-5).reverse().map(function (a) { const t = a && a.t ? new Date(a.t) : null, txt = typeof a === 'string' ? a : (a && a.text) || ''; return '<div>' + (t && !isNaN(t) ? '<span class="mute">' + t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '</span> ' : '') + esc(txt) + '</div>'; }).join('') + '</div>' : '') +
        (S.noteOpen === key ? '<label class="field" style="flex:none"><span>' + (isDone ? 'What\'s wrong with this step?' : 'Your note for this step') + '</span><textarea id="note-' + key + '" rows="3" placeholder="' + (isDone ? 'e.g. The bridge on hole 7 is missing its railing; see photo H07_bridge.jpg' : 'e.g. Hole 7 has a wooden bridge by the green, see photo H07_bridge.jpg; the lake on 3 has no wall') + '"></textarea></label>' +
          '<div class="row"><button type="button" class="btn warn" data-act="sendNote" data-p="' + pk + '" data-j="' + j + '">Send to Claude Code</button><button type="button" class="btn" data-act="closeNote">Back</button></div>' : '') +
        (S.redoOpen === key ? '<label class="field" style="flex:none"><span>What needs redoing, and why?</span><textarea id="redo-' + key + '" rows="3" placeholder="e.g. Beta testers say the bunker on hole 6 is the wrong shape; I need to retrace it in Inkscape"></textarea></label>' +
          '<div class="soft small">Claude Code backs up first, works out which later steps have to be redone too (for example retracing means SVG Jobs, the course merge, Unity and the build again), and asks you here before it changes anything. If the redo is your job, like Inkscape, it tells you exactly what to fix.</div>' +
          '<div class="row"><button type="button" class="btn warn" data-act="sendRedo" data-p="' + pk + '" data-j="' + j + '">Send to Claude Code</button><button type="button" class="btn" data-act="closeRedo">Back</button></div>' : '') +
        '</div><div class="acts">' + stepOpenBtn(s, mine, isDone) + forMeBtn + mainBtn + undoBtn + rejBtn + wipBtn + peekBtn + claimBtn + redoBtn + skipBtn + cancelBtn + '</div></div>' + (S.rejectOpen === key ? rejectForm(s, pk, j) : '');
    });
    const effSt = steps.map(function (x, j) { return j === subIdx ? 'todo' : x.status; });
    if (fixIdx > subIdx && subIdx >= 0) { const tmp = rowsArr[subIdx]; rowsArr.splice(subIdx, 1); rowsArr.splice(fixIdx, 0, tmp); const t2 = effSt[subIdx]; effSt.splice(subIdx, 1); effSt.splice(fixIdx, 0, t2); }
    // 1.1.38: finished steps listed after unfinished ones are out of place (often work carried over from an earlier phase): fold them away at the bottom
    let firstOpen = -1;
    effSt.forEach(function (x, j) { if (firstOpen < 0 && x !== 'done' && x !== 'skipped') firstOpen = j; });
    const mainRows = [], foldRows = [];
    rowsArr.forEach(function (h, j) { if (firstOpen >= 0 && j > firstOpen && effSt[j] === 'done') foldRows.push(h); else mainRows.push(h); });
    // 1.1.67: Claude Code listed only part of the current phase: show the rest from the playbook as "Still to come"
    let comingRows = '';
    if (st && st.phases && st.phases[pk] && Array.isArray(st.phases[pk].steps) && st.phases[pk].steps.length && ps !== 'done') {
      const defs = CB.stepsFor(null, pk, modeFor(pk));
      const STOP = ['your', 'with', 'then', 'after', 'review', 'from', 'that', 'this', 'into', 'only', 'script', 'claude', 'code'];
      const words = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).map(function (w) { return w.replace(/(es|s)$/, ''); }).filter(function (w) { return w.length > 3 && STOP.indexOf(w) < 0; }); };
      const have = steps.map(function (x) { return words(x.text); });
      const missing = defs.filter(function (d) { const dw = words(d.text); return !have.some(function (hw) { return dw.filter(function (w) { return hw.indexOf(w) >= 0; }).length >= Math.min(2, dw.length); }); });
      if (missing.length) comingRows = '<div class="small mute" style="margin:10px 0 4px">Also in this phase, from the playbook (' + missing.length + '). Claude Code hasn\'t listed these yet; they\'re shown greyed out until it does:</div>' + missing.map(function (d) {
        return '<div class="step" style="opacity:.7"><span class="mark sm"></span><div class="body"><div class="txt">' + esc(d.text) + '</div><div class="row small" style="gap:10px"><span class="who ' + whoClass(d.who) + '">' + esc(d.who) + '</span></div></div><div class="acts"></div></div>';
      }).join('');
    }
    const rows = mainRows.join('') + (foldRows.length ? '<details class="small" id="doneEarlier' + pk + '" style="margin-top:6px"><summary class="mute">Finished earlier (' + foldRows.length + ')</summary>' + foldRows.join('') + '</details>' : '') + comingRows;
    const vids = p.videos.slice(0, 12).map(function (v) { return '<a href="' + esc(v.url) + '" target="_blank" rel="noopener">' + esc(v.title) + '</a>'; }).join('');
    return '<section class="panel hl" id="steps"><div class="row between"><div style="display:flex;flex-direction:column;gap:4px"><span class="kicker">Phase ' + pk + ' · ' + (ps === 'done' ? 'Done' : ps === 'now' ? 'Current' : 'Not started') + '</span><h2 style="font-size:22px">' + esc(p.name) + '</h2></div>' +
      '<div class="row">' + (+pk === 3 ? '<button type="button" class="btn" data-act="viewSvg">View the tracing file</button>' : '') + '<button type="button" class="btn" data-act="fullInstr" data-p="' + pk + '">Full instructions</button><a class="btn" href="#phases">All phases</a></div></div>' +
      '<span class="mute small">' + doneN + ' of ' + steps.length + ' steps done' + (st && st.phases && st.phases[pk] && st.phases[pk].steps ? ' · steps from Claude Code' : ' · short version of the playbook') + '</span>' + backgroundLine(st, pk) + (CB.PHASE_NOTES[pk] ? '<div class="tip">' + esc(CB.PHASE_NOTES[pk]) + '</div>' : '') + (CB.OPTIONAL_PHASES[pk] ? '<div class="tip">' + esc(CB.OPTIONAL_PHASES[pk]) + '. On one computer you can skip it; your course is already done.</div>' : '') + modeCard(pk) + rows +
      (vids ? '<div class="kicker">Videos for this phase</div><div class="videos">' + vids + (p.videos.length > 12 ? '<a href="#" data-act="fullInstr" data-p="' + pk + '">All ' + p.videos.length + ' videos</a>' : '') + '</div>' : '') +
      '<p class="mute small" style="margin:0">Claude Code works through its steps by itself; you only act where a step or the red banner asks you. Start it now and Cancel write to Claude Code\'s inbox. When Claude Code needs your OK for an export, build, Arborist or GSPro, the red banner at the top shows an Approve button. Passwords and purchases always stay in Claude Code\'s own chat.</p></section>';
  }
  function picturesPanel() {
    let g = '';
    if (!S.pics.length) g = '<div class="empty">No pictures yet. Before/after shots, renders and benchmark results appear here as Claude Code makes them.</div>';
    else g = '<div class="gallery">' + S.pics.map(function (p, k) { return '<figure><img src="' + S.picUrls[k] + '" alt="' + esc(p.caption) + '" data-act="zoom" data-k="' + k + '" loading="lazy"><figcaption>' + esc(p.caption) + '</figcaption></figure>'; }).join('') + '</div>';
    return '<section class="panel"><div class="row between"><h2>Pictures</h2><span class="mute small">Newest first</span></div>' + g + '</section>';
  }
  function speedTag(s) {   // 1.3.112
    if (!/claude/i.test(s.who || '')) return '';
    const sp = CB.speed(s.text);
    return sp === 'quick' ? '<span class="who" style="background:#2a3b1d;color:#cde98f" title="Quick step: Claude Code hands it to a fast helper (smaller model, low effort), so it is done fast. If the helper\'s result fails a check, it is redone at full effort.">⚡ Quick</span>' :
      sp === 'heavy' ? '<span class="who" style="background:#3b2a1d;color:#f0c890" title="Heavy step: full effort, checked carefully.">Heavy</span>' : '';
  }
  function aboutLink(s, key) {
    if (!s.about && !s.doing) return '';
    return '<button type="button" class="linkbtn" data-act="about" data-k="' + key + '">' + (S.aboutOpen && S.aboutOpen[key] ? 'Hide' : 'What\'s this?') + '</button>';
  }
  function aboutBox(s, key) {
    if (!(S.aboutOpen && S.aboutOpen[key])) return '';
    return '<div class="about">' + (s.about ? esc(s.about) : '') + (s.doing ? '<div><b>Right now:</b> ' + esc(s.doing) + '</div>' : '') + '</div>';
  }
  function helperCard(hp) {
    if (!hp || typeof hp !== 'object') return '';
    const list = function (a, tag) { return Array.isArray(a) && a.length ? '<' + tag + ' class="howto small">' + a.map(function (x) { return '<li>' + esc(tag === 'ol' ? String(x).replace(/^\s*\d+[.)]\s*/, '') : String(x)) + '</li>'; }).join('') + '</' + tag + '>' : ''; };
    return '<div class="helper"><div class="kicker">Helper</div>' +
      (hp.means ? '<div><b>What this means:</b> ' + esc(hp.means) + '</div>' : '') +
      (hp.steps && hp.steps.length ? '<div><b>What to do:</b></div>' + list(hp.steps, 'ol') : '') +
      (hp.watch_out && hp.watch_out.length ? '<div><b>Watch out for:</b></div>' + list(hp.watch_out, 'ul') : '') +
      (hp.recommend ? '<div><b>Recommended:</b> ' + esc(hp.recommend) + '</div>' : '') + '</div>';
  }
  function helperPanel() {
    const st = S.status || {};
    const ans = Array.isArray(st.helper_answers) ? st.helper_answers.slice(0, 4) : [];
    const sug = Array.isArray(st.helper_suggestions) ? st.helper_suggestions.slice(0, S.sugAll ? 4 : 1) : [];
    const sugMore = Array.isArray(st.helper_suggestions) && st.helper_suggestions.length > 1;
    const sugHtml = sug.length ? '<h3 class="small" style="margin:10px 0 4px">Helper suggestion</h3><div class="helper-answers">' + sug.map(function (g, i) {
      const stt = g.status || 'new';
      const isNew = stt === 'new' && !(S.dismissed && S.dismissed[String(g.id != null ? g.id : g.text)]);
      return '<div class="helper' + (g.warn ? ' warn' : '') + '"><div class="small mute">' + esc(g.round || '') + (g.warn ? ' · <b>Going in circles?</b>' : '') + ' · ' + esc(isNew ? 'new' : (stt === 'new' ? 'dismiss sent' : stt)) + '</div><div style="white-space:pre-wrap">' + esc(g.text || '') + '</div>' + (g.result ? '<div class="small mute">Result: ' + esc(g.result) + '</div>' : '') + (isNew ? '<div class="row"><button type="button" class="btn" data-act="dismissSug" data-i="' + i + '">Dismiss</button></div>' : '') + '</div>';
    }).join('') + '</div>' + (sugMore ? '<button type="button" class="btn sm" data-act="moreSug">' + (S.sugAll ? 'Show fewer' : 'Show earlier') + '</button>' : '') : '';
    const hOn = helperOn();
    const live = st.helper_live === true;
    return '<section class="panel"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Ask the helper</h2>' +
      '<label class="switch small"><input type="checkbox" data-act="helperToggle"' + (hOn ? ' checked' : '') + '> ' + (hOn ? (live ? '<span class="pulse"></span> Helper on' : 'Helper on (starting…)') : 'Helper off') + '</label></div>' +
      '<div class="row" style="justify-content:space-between;align-items:center"><span class="small mute">Small questions: ' + (autoRecOn() ? 'Claude Code goes with its recommendation and tells you (change it any time)' : 'Claude Code waits for your answer on every question') + '</span><label class="switch small"><input type="checkbox" data-act="autoRecToggle"' + (autoRecOn() ? ' checked' : '') + '> Go with recommendations</label></div>' +
      '<p class="mute small" style="margin:0">' + (hOn ? 'A helper agent stays on beside Claude Code: it answers your questions here in plain words within seconds, explains every step you act on, and suggests the next move on long jobs, without stopping Claude Code\'s work.' : 'Turn the helper on to have a helper agent stay on beside Claude Code and answer here straight away. While it\'s off, questions still go to Claude Code, just more slowly.') + '</p>' +
      '<label class="field" style="flex:none"><textarea id="askBox" rows="2" placeholder="e.g. Which computer do I run the benchmark on? Is 72 a good score?"></textarea></label>' +
      '<div class="row"><button type="button" class="btn primary" data-act="askHelper">Ask</button></div>' +
      (ans.length ? '<div class="helper-answers">' + ans.map(function (a) {
        return '<div class="helper"><div class="small mute">' + esc(a.q || (a.check ? 'Check: ' + a.check : '')) + '</div><div style="white-space:pre-wrap">' + esc(a.a || '') + '</div></div>';
      }).join('') + '</div>' : '') + sugHtml + '</section>';
  }
  function autoRecOn() { const v = ls.get('autoRec_' + ((S.current && S.current.id) || '-'), null); return v === null ? true : !!v; }
  function helperOn() { const v = ls.get('helperOn_' + ((S.current && S.current.id) || '-'), null); return v === null ? true : !!v; }
  function messagePanel() {
    return '<section class="panel"><h2>Message Claude Code</h2>' +
      '<label class="field" style="flex:none"><span>Answer a question or tell it what to do. It goes to Claude Code\'s inbox.</span><textarea id="msgBox" rows="3" placeholder="e.g. Yes, use the lake photos from hole 7 for the reeds."></textarea></label>' +
      attachTray() + '<div class="row"><button type="button" class="btn primary" data-act="sendMsg">Send</button></div>' + receiptLine() + '</section>';
  }
  // 1.1.34: warn when review pictures are older than the file they show (any phase: SVG, .blend, Unity, GKD)
  function picsFor(w) {
    if (!w) return [];
    // 1.1.98: the question's own pictures first, then the step's latest work, then the step's list; newest first
    const k = (w.phase != null && w.step != null) ? (+w.phase) + '-' + (+w.step - 1) : null;
    const pick = [S.stepPics.waiting, k && S.stepPics['wip-' + k], k && S.stepPics[k]].find(function (l) { return l && l.length; }) || [];
    return pick.slice().sort(function (a, b) { return (b.mtime || 0) - (a.mtime || 0); });
  }
  function confirmName(n) { toast('That folder is "' + n + '", not "' + S.needNotesFolder + '". Pick the folder named ' + S.needNotesFolder + '.'); return false; }
  function notesFolderNote() {
    if (S.current && S.current.notesHandle && S.notesPerm !== 'granted') return '<div class="bgwarn">📁 The app needs your OK again to show Claude Code\'s pictures. <button type="button" class="btn small" data-act="pickNotes">Allow</button></div>';
    if (!S.needNotesFolder || !S.current || S.current.notesHandle) return '';
    return '<div class="bgwarn">📁 <b>Claude Code keeps its pictures in the folder "' + esc(S.needNotesFolder) + '"</b>, next to your course folder, and the app isn\'t allowed to look there yet. <button type="button" class="btn small" data-act="pickNotes">Show the app that folder</button> (pick <b>' + esc(S.needNotesFolder) + '</b> in the window that opens, then click Select folder and Allow). You only do this once.</div>';
  }
  function stalePicsNote(w) {
    const src = S.newestSource;
    const pics = picsFor(w).filter(function (x) { return x.mtime; });
    if (!src || !pics.length) return '';
    const oldest = Math.min.apply(null, pics.map(function (x) { return x.mtime; }));
    if (oldest >= src.t - 60000) return '';
    const when = new Date(src.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return '<div class="bgwarn">⚠ <b>These pictures are older than ' + esc(src.name) + '</b> (saved ' + when + '), so they may not show the latest changes. Don\'t approve from them. <button type="button" class="btn small" data-act="askFreshPics">Ask for fresh pictures</button></div>';
  }
  // 1.1.33: show the tracing SVG itself (exactly what's saved on disk), not Claude Code's renders
  function joinRel(base, rel) {
    const out = base ? base.split('/').filter(Boolean) : [];
    String(rel).replace(/^file:\/\/\/?/i, '').split(/[\\/]+/).forEach(function (seg) {
      if (!seg || seg === '.') return;
      if (seg === '..') out.pop(); else out.push(seg);
    });
    return out.join('/');
  }
  async function findTracingSvg(cDir) {
    const st = S.status || {};
    const c = S.current || {};
    if (st.svg_file) {
      const rel = relFromAbs(cDir, null, st.svg_file).replace(/\\/g, '/');
      const f = await getByRel0(cDir, null, rel);
      if (f) return { file: f, rel: rel };
    }
    let best = null;
    for (const dirName of ['Inkscape', 'inkscape', '']) {
      let d = cDir;
      try { if (dirName) d = await cDir.getDirectoryHandle(dirName); } catch (e) { continue; }
      for await (const [name, h] of d.entries()) {
        if (h.kind !== 'file' || !/\.svg$/i.test(name) || /backup|_bak|pause|template/i.test(name)) continue;
        const f = await h.getFile();
        if (!best || f.lastModified > best.file.lastModified) best = { file: f, rel: (dirName ? dirName + '/' : '') + name };
      }
      if (best) break;
    }
    return best;
  }
  function blobToDataUrl(b) { return new Promise(function (res, rej) { const r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(b); }); }
  async function viewTracingFile() {
    const c = S.current;
    if (!c || c.demo) { toast('Sample course: there is no tracing file.'); return; }
    toast('Opening the tracing file…');
    try {
      const cDir = await courseDir(c, false);
      const t = await findTracingSvg(cDir);
      if (!t) { toast('No tracing SVG found in the course folder yet.'); return; }
      const doc = new DOMParser().parseFromString(await t.file.text(), 'image/svg+xml');
      const base = t.rel.split('/').slice(0, -1).join('/');
      const imgs = Array.from(doc.getElementsByTagName('image'));
      for (const im of imgs) {
        const href = im.getAttribute('href') || im.getAttribute('xlink:href') || '';
        if (!href || /^data:/i.test(href)) continue;
        let rel = /^[A-Za-z]:[\\/]|^file:/i.test(href) ? relFromAbs(cDir, null, href.replace(/^file:\/\/\/?/i, '')) : joinRel(base, decodeURIComponent(href));
        let f = await getByRel0(cDir, null, rel.replace(/\\/g, '/'));
        if (!f) f = await findByName(cDir, null, String(href).split(/[\\/]/).pop());
        if (f) { const du = await blobToDataUrl(f); im.setAttribute('href', du); im.removeAttribute('xlink:href'); }
      }
      const svgText = new XMLSerializer().serializeToString(doc);
      if (S.svgViewUrl) URL.revokeObjectURL(S.svgViewUrl);
      S.svgViewUrl = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
      const when = new Date(t.file.lastModified).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      openGallery([{ url: S.svgViewUrl, caption: t.rel + ' · saved ' + when + ' (the file itself, as it is right now)' }], 0);
    } catch (e) { toast('Could not open the tracing file: ' + e.message); }
  }
  // 1.1.42: several questions on one screen (waiting.questions), answered together
  function questionsForm(w) {
    const qs = Array.isArray(w.questions) ? w.questions.filter(function (q) { return q && (q.text || q.title) && Array.isArray(q.options) && q.options.length; }) : [];
    if (!qs.length) return '';
    S._qs = qs;
    return '<div class="qform">' + qs.map(function (q, i) {
      const qt = String(q.text || q.title).replace(/^\s*\d+[.)]\s*/, '');
      const pic = S.stepPics['q-' + i] && S.stepPics['q-' + i][0];
      return '<fieldset class="q"><legend>' + (i + 1) + '. ' + esc(qt) + '</legend><div class="qrow"><div class="qopts">' +
        q.options.map(function (o, k) {
          const lab = typeof o === 'string' ? o : (o.label || o.text || '');
          const rec = typeof o === 'object' && o && o.recommended;
          return '<label class="qopt"><input type="radio" name="q' + i + '" value="' + k + '"' + (rec ? ' checked' : '') + '> ' + esc(lab) + (rec && !/recommended/i.test(lab) ? ' <span class="mute small">(recommended)</span>' : '') + '</label>';
        }).join('') + '</div>' + (pic ? '<button type="button" class="qpic" data-act="qPic" data-i="' + i + '" title="Click to see it bigger"><img src="' + pic.url + '" alt="Picture for item ' + (i + 1) + '"></button>' : (q.picture ? '<span class="mute small">Picture not found: ' + esc(q.picture) + '</span>' : '')) + '</div></fieldset>';
    }).join('') + '<div class="row"><button type="button" class="btn primary" data-act="sendQuestions">Send all answers</button><span class="mute small">Recommended answers are already ticked; change any you like. Add notes in the box below.</span></div></div>';
  }
  // 1.1.45: how long Claude Code has been on a step, and when it last reported
  function stepTimer(s, key) {
    const st = S.status || {};
    const tk = 'stepStart:' + ((S.current && S.current.id) || '-') + ':' + key + ':' + (s.text || '');
    let t0 = s.started ? Date.parse(s.started) : 0;
    if (!t0) { t0 = ls.get(tk, 0); if (!t0) { t0 = Date.now(); ls.set(tk, t0); } }
    const mins = function (ms) { const m = Math.max(0, Math.round(ms / 60000)); return m < 1 ? 'under a minute' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
    const lastAct = Math.max(S.lastActivity || 0, st.updated ? Date.parse(st.updated) || 0 : 0);
    return ' · on this step ' + mins(Date.now() - t0) + (lastAct ? ' · last update ' + (Date.now() - lastAct < 60000 ? 'just now' : mins(Date.now() - lastAct) + ' ago') : '');
  }
  function nextStepName(w) {
    const st = S.status || {};
    const pk = w.phase != null ? +w.phase : +st.phase_current;
    const ss = st.phases && st.phases[pk] && st.phases[pk].steps;
    if (!Array.isArray(ss)) return '';
    let j = w.step != null ? +w.step - 1 : ss.findIndex(function (x) { return x.status === 'review' || x.status === 'now'; });
    for (let k = j + 1; k < ss.length; k++) if (ss[k] && ss[k].status !== 'done' && ss[k].status !== 'skipped') return ss[k].text || '';
    return '';
  }
  // 1.1.40: approve the fixes but keep going (more changes, or edit the file yourself) without moving to the next step
  function fixExtras(w) {
    const editing = S.selfEdit && S.selfEdit === waitSig(w);
    return '<div class="choices" style="margin-top:4px">' +
      '<button type="button" class="opt" data-act="approveMore"><b>Approve these fixes, and I have more changes</b><span>Locks what\'s done; type the extra changes in the box below first (attach pictures)</span></button>' +
      '<button type="button" class="opt" data-act="approveSelfEdit"><b>Approve these fixes, and I\'ll change things myself in Inkscape</b><span>Claude Code keeps off the file until you say you\'ve saved it</span></button></div>' +
      (editing ? '<div class="bgwarn">✏️ <b>You\'re editing the file.</b> Open it in Inkscape (steps under "Look at it yourself in Inkscape"), make your changes, press <b>Ctrl+S</b>, <b>close Inkscape</b>, then click: <button type="button" class="btn small" data-act="inkFixed">I fixed issues and saved it</button></div>' : '');
  }
  // 1.1.25: look at the file yourself in Inkscape, and tell Claude Code if you changed it
  // 1.1.75: "I'll do this myself": the builder claims a Claude Code step; written to builder_claims.json so Claude Code never starts it
  function claimsKey() { return 'claims_' + ((S.current && S.current.id) || '-'); }
  function claimsGet() { return ls.get(claimsKey(), {}); }
  async function claimsWrite(cl) {
    ls.set(claimsKey(), cl);
    const c = S.current; if (!c || c.demo) return;
    const cDir = await courseDir(c, false);
    const list = Object.keys(cl).map(function (k) { return cl[k]; });
    await writeFile(cDir, 'builder_claims.json', JSON.stringify({ note: 'Steps the builder is doing themselves. Claude Code: never start these; when one is marked done_by_builder, check the result and mark the step done.', claims: list }, null, 2));
  }
  async function claimStep(pk, j, on) {
    const i = stepInfo(pk, j); if (!i.step) return;
    const key = pk + '-' + j; const cl = claimsGet();
    if (on) cl[key] = { phase: pk, step: j + 1, text: i.step.text, claimed: new Date().toISOString(), done_by_builder: false };
    else delete cl[key];
    try {
      await claimsWrite(cl);
      await writeInbox(on ? 'BUILDER DOING THIS STEP ' + i.label + ' - ' + i.step.text : 'CLAUDE CODE CAN DO THIS STEP AGAIN ' + i.label + ' - ' + i.step.text,
        on ? 'From my dashboard: I\'m doing this step myself. Don\'t start it, even when you finish your current task (it is in builder_claims.json). Set its who to "You" and status "now" in BUILD_STATUS.json, carry on with any other step that doesn\'t depend on it, and when I send DONE BY ME, check my result and mark it done.'
           : 'From my dashboard: I changed my mind, you do this step. It is out of builder_claims.json; set its who back to "Claude Code" and do it when its turn comes.');
      toast(on ? 'Claude Code won\'t start this step. Click I did this when you\'re done.' : 'Claude Code will do this step.');
    } catch (e) { toast('Could not save: ' + e.message); }
    render();
  }
  // 1.1.60: after an SVG Jobs / Lidar rejection, show that Claude Code is fixing it until it posts What I fixed or reopens the step
  function fixKey() { return 'svgFix_' + ((S.current && S.current.id) || '-'); }
  function markFixing(key) {
    if (!key) {
      const st = S.status || {}; const pk = +st.phase_current;
      const ss = st.phases && st.phases[pk] && st.phases[pk].steps;
      const j = Array.isArray(ss) ? ss.findIndex(function (x) { return x && x.who === 'You' && /svg\s*jobs|lidar tool/i.test(x.text || ''); }) : -1;
      if (j >= 0) key = pk + '-' + j;
    }
    ls.set(fixKey(), { t: Date.now(), key: key || '' });
    if (key) { const mk = ls.get(marksKey(), {}); delete mk[key]; delete mk[key + '#sig']; ls.set(marksKey(), mk); }
  }
  function fixingNow() {
    const f = ls.get(fixKey(), null); if (!f || !f.t) return null;
    const st = S.status || {}; const upd = Date.parse(st.updated || '') || 0;
    if (Date.now() - f.t > 3 * 3600000) return null;
    if (upd > f.t && st.waiting && /^what i fixed/i.test(st.waiting.title || '')) { ls.set(fixKey(), null); return null; }
    if (f.key && upd > f.t + 60000) {
      const p = f.key.split('-'); const ss = st.phases && st.phases[p[0]] && st.phases[p[0]].steps; const s = ss && ss[+p[1]];
      if (s && s.status === 'now' && s.round) { ls.set(fixKey(), null); return null; }
    }
    return f;
  }
  function rejectBody(svc, stepText, t) {
    const s = { text: stepText };
    return 'From my dashboard: ' + svc + ' sent back an error for step "' + (s.text || '') + '".' + (t ? '\nTheir message:\n' + t : '') + '\nI downloaded the report into my Downloads folder (%USERPROFILE%\\Downloads). Do this by script (golden rules 47 and 48): 1) find the newest report there from the last few hours with ONE quick listing of the top level of Downloads only, newest first (no subfolders, no searching other folders, done in seconds) (.txt, .csv, .json or .zip, e.g. narrow_neck_shapes.txt), copy it into the course folder under svgjobs_reports\\ with the date in the name, and read it; if there is none, tell me in the app. 2) Back up, then fix exactly the shapes it lists without moving traced edges anywhere else (playbook F, resubmission). 3) Find out why your own check missed it, fix the check, prove it now flags every shape in the report, and save it in scripts\\proven. 4) Remake the _nosat upload copy, re-check, and show me What I fixed with before/after close-ups and the new file path for my resubmission. Then set this step back to now for me.';
  }
  // 1.1.56: SVG Jobs / Lidar Tool sent back an error: Claude Code takes the report from Downloads and fixes it by script
  function rejectForm(s, pk, j) {
    const svc = /lidar/i.test(s.text || '') ? 'the Lidar Tool' : 'SVG Jobs';
    return '<div class="panel small" style="margin:6px 0 10px">' +
      '<b>' + esc(svc) + ' found an error</b><ol class="howto small" style="margin:6px 0">' +
      '<li>Download the report from the link in the message (Discord or the OPCD app). It goes to your <b>Downloads</b> folder; don\'t rename it.</li>' +
      '<li>Paste the message here (optional, but it helps), or attach a screenshot of it.</li>' +
      '<li>Click <b>Send to Claude Code</b>. It takes the newest report from Downloads, fixes the file by script, makes a new upload copy and shows you What I fixed.</li></ol>' +
      '<label class="field" style="flex:none"><textarea id="rejText" rows="3" placeholder="Paste the error message here, e.g. One or more shapes pinch to a neck too narrow..."></textarea></label>' +
      attachTray() +
      '<div class="row"><button type="button" class="btn primary" data-act="sendReject" data-p="' + pk + '" data-j="' + j + '">Send to Claude Code</button><button type="button" class="btn" data-act="closeReject">Close</button></div></div>';
  }
  // 1.1.54: which program a review is about: open_in first, then the file type, then the title (never words further down the text)
  function reviewProgram(w) {
    if (w.open_in && w.open_in.app) return w.open_in.app;
    const f = String(w.file || '');
    if (/\.svg$/i.test(f)) return 'Inkscape';
    if (/\.blend$/i.test(f)) return 'Blender';
    if (/\.unity$/i.test(f)) return 'Unity';
    const t = String(w.title || '');
    if (/unity/i.test(t)) return 'Unity';
    if (/blender|\.blend/i.test(t)) return 'Blender';
    if (/greenkeeper/i.test(t)) return 'GreenKeeper';
    if (/arborist/i.test(t)) return 'Arborist';
    if (/inkscape|\.svg|tracing file|svg/i.test(t)) return 'Inkscape';
    if (/^what i fixed/i.test(t) && S.status && +S.status.phase_current === 3) return 'Inkscape';
    return '';
  }
  function lookYourself(w) {
    const p = reviewProgram(w);
    if (!p) return '';
    if (/inkscape/i.test(p)) return inkscapeCheck(w);
    return openInCheck(Object.assign({}, w, { open_in: Object.assign({ app: p }, w.open_in || {}) }));
  }
  // 1.1.51: any review can say which program to look in (open_in: {app, file}); quick look, close without saving, Looks good
  function openInCheck(w) {
    const o = w && w.open_in; if (!o || !o.app || /opcd|website|discord|browser/i.test(o.app)) return '';
    const c = S.current || {};
    let f = o.file || '';
    if (f && !/^[A-Za-z]:\\/.test(f) && c.folderPath) f = c.folderPath.replace(/\\$/, '') + '\\' + f.replace(/\//g, '\\');
    return '<details class="small inkcheck"><summary><b>Want to see it yourself? Open it in ' + esc(o.app) + '</b></summary><ol class="howto small" style="margin:6px 0">' +
      '<li>Make sure Claude Code isn\'t editing it (no 🔒 note on this page).</li>' +
      '<li>Open <b>' + esc(o.app) + '</b>' + (f ? ' and open <code>' + esc(f) + '</code>' : '') + (o.where ? ', then ' + esc(o.where) : '') + '.</li>' +
      '<li>Look it over, then close it <b>without saving</b> and answer here. If it looks good, the next step starts straight away.</li></ol></details>';
  }
  function inkscapeCheck(w) {
    const st = S.status || {};
    const c = S.current || {};
    let f = w.file || (w.open_in && w.open_in.file) || st.svg_file || '';
    if (f && !/^[A-Za-z]:\\/.test(f) && c.folderPath) f = c.folderPath.replace(/\\$/, '') + '\\' + f.replace(/\//g, '\\');
    return '<details class="small inkcheck" id="inkCheck"><summary><b>Look at it yourself in Inkscape</b> (and fix anything small)</summary><ol class="howto small" style="margin:6px 0">' +
      '<li>Make sure Claude Code isn\'t editing it (no 🔒 note on this page).</li>' +
      '<li>Open <b>Inkscape</b>, click <b>File &gt; Open</b> and open ' + (f ? '<code>' + esc(f) + '</code>' : 'the draft SVG in the course folder\'s <b>Inkscape</b> folder (the file ending <code>_osm_draft.svg</code>)') + '.</li>' +
      '<li>Press <b>Shift+Ctrl+L</b> for the Layers panel and zoom round the course. Turn the Satellite Imagery layer on and off to compare.</li>' +
      '<li>If you change anything: press <b>Ctrl+S</b> to save, then <b>close Inkscape</b>, then click <b>I fixed issues and saved it</b> below. If you only looked, close without saving.</li></ol>' +
      '<button type="button" class="btn" data-act="inkFixed">✏️ I fixed issues and saved it</button></details>';
  }
  // 1.1.15: attach or paste pictures to send with the next message or answer
  function attachTray() {
    const a = S.attach || [];
    return '<div class="attach">' +
      (a.length ? '<div class="thumbs">' + a.map(function (x, k) { return '<span class="thumb"><img src="' + x.url + '" alt="Picture ' + (k + 1) + '"><button type="button" class="x" data-act="attachDel" data-k="' + k + '" aria-label="Remove picture">×</button></span>'; }).join('') + '</div><div class="mute small">' + a.length + ' picture' + (a.length > 1 ? 's' : '') + ' will go with what you send next.</div>' : '') +
      '<div class="row" style="gap:8px;align-items:center"><button type="button" class="btn small" data-act="attachPick">📎 Attach picture</button><span class="mute small">or click in the box and paste (Ctrl+V)</span></div>' +
      '<input type="file" id="attachFile" accept="image/*" multiple hidden>' +
      '<details class="small" id="howFix' + (S._trayN = (S._trayN || 0) + 1) + '"><summary>How to show Claude Code what to fix</summary><ol class="howto small" style="margin:6px 0 0">' +
      '<li>Press <b>Windows+Shift+S</b> and drag a box round the area (a picture in the app, Inkscape, Unity, GSPro…).</li>' +
      '<li>Open <b>Paint</b> and press <b>Ctrl+V</b>.</li>' +
      '<li>Pick the <b>pencil or brush</b> and a bright colour, and draw on what needs fixing: circle it, draw the right edge, add an arrow or a word.</li>' +
      '<li>Press <b>Ctrl+A</b> then <b>Ctrl+C</b> to copy the marked-up picture.</li>' +
      '<li>Click in the message or answer box here, press <b>Ctrl+V</b>, write a line about it and send.</li></ol></details></div>';
  }
  // 1.1.9: shows whether Claude Code has picked up the last thing you sent (from anywhere in the app)
  function inboxSeen(n) {
    const st = S.status;
    if (st && st.inbox_seen != null && +st.inbox_seen >= n) return true;
    const re = new RegExp('inbox\\s*#?\\s*' + n + '\\b', 'i');
    return (S.outbox || []).some(function (o) { return re.test(o.title || '') || re.test(o.body || ''); });
  }
  function receiptLine() {
    const c = S.current;
    if (!c || c.demo) return '';
    const L = ls.get('lastSent_' + c.id, null);
    if (!L || !L.n) return '';
    const what = L.title === 'MESSAGE' ? 'Your message' : 'Your answer';
    const min = Math.floor((Date.now() - L.at) / 60000);
    if (!inboxSeen(L.n) && S.status && S.status.state === 'paused') return '<div class="receipt late">' + (ls.get('resumeAt:' + (c.id || '-'), 0) > L.at - 600000 ? 'Claude Code is waking up (up to 5 minutes); it reads this as soon as it starts again.' : 'Claude Code is on a break, so it won\'t read this until you click <b>Continue building</b> at the top of the page.') + '</div>';
    if (inboxSeen(L.n)) return '<div class="receipt ok">✓ Claude Code got it. ' + what + ' (inbox ' + L.n + ') was picked up.</div>';
    const busy = S.status && S.status.state !== 'waiting' && S.status.state !== 'idle' && S.status.state !== 'paused';
    const seenN = S.status && S.status.inbox_seen != null ? +S.status.inbox_seen : null;
    if (busy && min < 30) return '<div class="receipt"><span class="pulse"></span> Sent (inbox ' + L.n + '). Claude Code is working' + (seenN ? ' (it has read up to inbox ' + seenN + '; the numbers in between include the app\'s own notes)' : '') + ' and will read your message at its next check.</div>';
    if (min >= 3) return '<div class="receipt late">' + what + ' (inbox ' + L.n + ') hasn\'t been picked up yet (' + min + ' min). Claude Code may be in the middle of a long step, or its chat has stopped. Recommended: look at Claude Code\'s window; if it\'s idle, type "check the inbox" there.</div>';
    return '<div class="receipt"><span class="pulse"></span> Sent (inbox ' + L.n + '). Waiting for Claude Code to pick it up…</div>';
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
    const list = S.outboxAll ? S.outbox : S.outbox.slice(0, 3);
    const body = list.length ? list.map(function (r, idx) {
      return '<div class="report"><div class="t">' + (r.waiting && idx === 0 && S.status && S.status.waiting ? '<span class="who You">Waiting</span> ' : '') + esc(r.title) + '</div><div class="b">' + esc(r.body.slice(0, 600)) + '</div></div>';
    }).join('') : '<div class="empty">Claude Code\'s reports (HELPER_OUTBOX.md) appear here.</div>';
    return '<section class="panel"><h2>Latest reports</h2>' + body +
      (S.outbox.length > 3 ? '<button type="button" class="btn" data-act="moreReports">' + (S.outboxAll ? 'Show fewer' : 'Show more') + '</button>' : '') + '</section>';
  }

  // ----- playbook -----
  // 1.2.7: Map review: the aerial with the map-draft shapes, Keep / Needs fixing / Delete per shape, Claude Code's warnings with Go
  // 1.3.0: our own course tracer
  function viewTrace() { return window.CourseTracer ? window.CourseTracer.html() : '<section class="panel"><p>The tracer could not load. Reload the app.</p></section>'; }
  function mountTrace() {
    if (!window.CourseTracer) return;
    window.CourseTracer.mount({ S: S, ls: ls, toast: toast, permOf: permOf, courseDir: courseDir, getByRel0: getByRel0, findByName: findByName, relFromAbs: relFromAbs, joinRel: joinRel, writeFile: writeFile, readText: readText, goDash: function (p) { S.selPhase = p; setView('dash'); }, writeInbox: async function (t, b) { const n = await writeInbox(t, b); if (/^TRACING FROM THE TRACER/.test(t)) ls.set('traceSent:' + (S.current ? S.current.id : '-'), Date.now()); if (/^HERO FEATURES FROM THE TRACER/.test(t)) ls.set('featSent:' + (S.current ? S.current.id : '-'), Date.now()); return n; } });
  }
  function viewMap() { return window.MapReview ? window.MapReview.html() : '<section class="panel"><p>The map review could not load. Reload the app.</p></section>'; }
  function mountMap() {
    if (!window.MapReview) return;
    window.MapReview.mount({ goTrace: function (id) { setView('trace'); setTimeout(function () { if (window.CourseTracer && window.CourseTracer.reviewAuto) window.CourseTracer.reviewAuto(id); }, 600); }, S: S, ls: ls, toast: toast, permOf: permOf, courseDir: courseDir, getByRel0: getByRel0, findByName: findByName, relFromAbs: relFromAbs, joinRel: joinRel, findTracingSvg: findTracingSvg, writeFile: writeFile, writeInbox: writeInbox });
  }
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
      '<label class="radio"><input type="radio" name="um" value="auto" data-act="mode"' + (s.updateMode === 'auto' ? ' checked' : '') + '><span><b>Update automatically</b> (recommended)<br><span class="mute small">When a newer playbook comes out, the app backs up your old copy, puts the new one in your course folder and tells Claude Code.</span></span></label>' +
      '<label class="radio"><input type="radio" name="um" value="ask" data-act="mode"' + (s.updateMode !== 'auto' ? ' checked' : '') + '><span><b>Ask me first</b><br><span class="mute small">You see what changed and choose when to update.</span></span></label>' +
      '<div class="row"><button type="button" class="btn" data-act="checkUpdates">Check for updates now</button><span class="mute small">Latest playbook ' + esc(b.playbook_version || '?') + ' · your course ' + esc(S.coursePbVersion || '?') + ' · app ' + esc(b.app_version || '?') + '</span></div></section>';
    h += '<section class="panel"><h2>Approvals</h2><label class="radio"><input type="checkbox" data-act="appApprovals"' + (s.appApprovals !== false ? ' checked' : '') + '><span><b>Allow approvals from the app</b><br><span class="mute small">When Claude Code needs your OK for the FBX export, a Unity import or build, an Arborist write or GSPro, the dashboard shows an Approve button and you confirm by typing OK. Claude Code backs up first. Turn this off to type every OK in Claude Code\'s chat instead. Passwords and purchases always stay in Claude Code\'s chat.</span></span></label></section>';
    h += '<section class="panel"><h2>Courses</h2>';
    if (!S.courses.length) h += '<p class="soft" style="margin:0">None yet.</p>';
    S.courses.forEach(function (c) {
      h += '<div class="row between step"><div class="body"><div class="txt">' + esc(c.name) + '</div><div class="mute small">' + esc(c.folderPath || '') + '</div></div>' +
        '<div class="row">' + (S.current && S.current.id === c.id ? '<span class="pill">Current</span>' : '<button type="button" class="btn" data-act="switch" data-id="' + esc(c.id) + '">Switch to this course</button>') + '<button type="button" class="btn" data-act="removeCourse" data-id="' + esc(c.id) + '" title="Takes it off this list. The course folder and files on your PC are not touched.">Remove from the app</button></div></div>';
    });
    h += '<div class="row"><button type="button" class="btn" data-act="newCourse">Start another course</button></div></section>';
    h += '<section class="panel"><h2>About</h2><p class="soft" style="margin:0">Everything stays on your PC: the app only reads and writes the folder you picked. It needs Microsoft Edge or Google Chrome. ' +
      'Content from the OPCD videos and toolset belongs to OPCD; this app only links to them.</p></section>';
    return h;
  }

  // 1.3.30: a banner on every page (not just the dashboard) when Claude Code is waiting for you
  function needBanner() {
    const el = document.getElementById('needBanner'); if (!el) return;
    const st = S.status, w = st && st.state === 'waiting' && st.waiting;
    const dashBtn = document.querySelector('.nav [data-view="dash"]');
    if (dashBtn) dashBtn.classList.toggle('needs', !!w);
    const base = document.title.replace(/^\(!\) /, '');
    document.title = w && S.view !== 'dash' ? '(!) ' + base : base;
    if (!w || S.view === 'dash' || (S.current && S.current.demo)) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="banner"><div class="msg"><div class="kicker">Claude Code needs you</div><div class="title">' + esc(w.title || 'A question is waiting on your dashboard') + '</div></div>' +
      '<button type="button" class="btn primary" data-act="goDash">Open the dashboard</button></div>';
  }
  // ---------------- dashboard data ----------------
  async function refreshDash(quiet) {
    const c = S.current;
    if (!c) return;
    if (c.demo) { S.perm = 'granted'; if (!S.status || quiet !== true) { if (!S.status) demoData(); } if (S.view === 'dash' && !quiet) render(); return; }
    try {
      S.perm = await permOf(c.handle, false);
      if (S.perm !== 'granted') { if (!quiet) render(); return; }
      const cDir = await courseDir(c, false);
      if (c.notesHandle) { try { S.notesPerm = await c.notesHandle.queryPermission({ mode: 'read' }); } catch (e) { S.notesPerm = 'denied'; } }
      const txt = await readText(cDir, 'BUILD_STATUS.json');
      S.status = txt == null ? null : CB.parseStatus(txt);
      S.statusErr = txt != null && !S.status ? 'BUILD_STATUS.json could not be read' : '';
      const ob = await readText(cDir, 'HELPER_OUTBOX.md');
      S.outbox = ob ? CB.outboxEntries(ob, 20) : [];
      // 1.1.21: any sign of life counts, not just the 'updated' field (file times of the status, outbox, handoff and heartbeat files)
      let act = S.status && S.status.updated ? Date.parse(S.status.updated) || 0 : 0;
      for (const fn of ['BUILD_STATUS.json', 'HELPER_OUTBOX.md', 'HANDOFF.md', 'HEARTBEAT.txt']) {
        try { const fh = await cDir.getFileHandle(fn); const f = await fh.getFile(); if (f.lastModified > act) act = f.lastModified; } catch (e) {}
      }
      S.lastActivity = act;
      // 1.1.34: the files Claude Code is working on (svg_file, working_files) and their save times, to catch out-of-date review pictures
      const wf = [];
      const st0 = S.status || {};
      if (st0.svg_file) wf.push(st0.svg_file);
      if (st0.working_files && typeof st0.working_files === 'object') Object.keys(st0.working_files).forEach(function (k) { if (st0.working_files[k]) wf.push(st0.working_files[k]); });
      let newest = null;
      for (const pth of wf) {
        try {
          const f = await getByRel0(cDir, null, relFromAbs(cDir, null, String(pth)).replace(/\\/g, '/'));
          if (f && (!newest || f.lastModified > newest.t)) newest = { t: f.lastModified, name: String(pth).split(/[\\/]/).pop() };
        } catch (e) {}
      }
      if (!newest && +st0.phase_current === 3) { try { const t = await findTracingSvg(cDir); if (t) newest = { t: t.file.lastModified, name: t.rel.split('/').pop() }; } catch (e) {} }
      S.newestSource = newest;
      const pbt = await readText(cDir, 'COURSE_BUILD_PLAYBOOK.md');
      S.coursePbVersion = pbt ? CB.playbookVersion(pbt) : null;
      await loadPictures(cDir);
      await loadStepPictures(cDir);
      if (S.view === 'dash') {
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      }
      if (S.folderMissing) S.folderMissing = false;
      checkCourseUpdate();
    } catch (e) {
      const miss = /not ?found|could not be found/i.test(String(e && (e.name + ' ' + e.message)));
      if (miss !== !!S.folderMissing) { S.folderMissing = miss; if (S.view === 'dash') render(); }
      if (!quiet && !miss) toast('Could not read the course folder: ' + e.message);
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
    }
    if (!list.length) {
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

  // ---------------- sample (demo) build ----------------
  function demoData() {
    const now = Date.now();
    const iso = function (minAgo) { return new Date(now - minAgo * 60000).toISOString(); };
    S.coursePbVersion = CB.playbookVersion(S.pb);
    S.status = {
      format: 1, course: 'Sample Golf Club', updated: iso(3), state: 'waiting', phase_current: 4,
      activity: [{ t: iso(9), text: 'Started the mesh checks on holes 1 to 9.' }, { t: iso(6), text: 'Holes 1 to 9 pass. Checking holes 10 to 18.' }, { t: iso(3), text: 'Hole 14 had one open edge: closed it by script and checking again.' }],
      phases: { '4': { status: 'now', steps: CB.stepsFor(null, 4).map(function (x, j) { return { who: x.who, text: x.text, status: j < 4 ? 'done' : j === 4 ? 'review' : 'todo', videos: x.videoKeys, howto: x.howto, optional: x.optional, tip: x.tip }; }) } },
      waiting: { helper: { means: 'The bunkers on holes 1-6 are built. Claude Code wants you to check them against your photos before it does the rest.', steps: ['Click View pictures and compare each sheet with your photo.', 'Click Approve if they match, or Ask for changes and say which hole and bunker.'], watch_out: ['Judge the shape and depth, not the colour: colours come later in Unity.'], recommend: 'Approve if the shapes match; the review agent already fixed the two shallow ones on hole 4.' }, phase: 4, step: 5, title: 'Phase 4: approve the bunker shapes on holes 1-6', detail: 'Six review sheets are in Pictures. The review agent found two bunkers on hole 4 that were too shallow; both are fixed.', reply: 'Bunkers on holes 1-6 approved, carry on.', video: '' },
      checks: { benchmark: null, lowest_hole: null, tee_images: 'Not yet', installed: 'Not yet' }, pictures: [],
      helper_suggestions: [{ id: 2, round: 'Batch 2 of 6 (holes 4-6)', text: 'Hole 5 has two bunkers the aerial shows but the trace missed: build them in this batch instead of a separate pass later.', status: 'new' }, { id: 1, round: 'Batch 1 of 6 (holes 1-3)', text: 'The review agent found the same lip gap on every bunker: fix the lip width once in the settings rather than bunker by bunker.', status: 'used', result: 'Fixed in settings; batch 2 has no lip gaps.' }],
      helper_answers: [{ q: 'Do I need to keep Blender open while Claude Code builds the bunkers?', a: 'No. Claude Code builds them in a background copy of Blender. Keep your Blender window open only if you want to look; save nothing until it asks you to check.' }]
    };
    S.outbox = [
      { title: 'WAITING FOR YOU - bunker review holes 1-6', body: 'Review agent checked every bunker against your photos. Fixed: H4 greenside pair 20 cm deeper. Sheets: previews/bunkers_H01-H06.png. Recommend: approve, because all 23 bunkers now match the photos.', waiting: true },
      { title: 'Lake beds done', body: 'Both lakes cut with a gentle bank; water levels set just under the lowest grass from Google Earth spot heights.', waiting: false },
      { title: 'Terrain shaped', body: 'Kept the lidar ground; tee pads and green surrounds shaped with the Blender tools.', waiting: false }
    ];
    // sample review sheets (drawn here, so the sample needs no files)
    if (!S.stepPics['4-4']) {
      const sheets = [];
      for (let h = 1; h <= 6; h++) {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#2f5d3a"/>' +
          '<path d="M60 430 C 220 360 300 200 420 170 S 640 120 720 70" stroke="#5f9e5a" stroke-width="90" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="700" cy="80" rx="70" ry="48" fill="#79c270"/>' +
          '<ellipse cx="610" cy="140" rx="34" ry="20" fill="#e8dcb0" stroke="#ffd400" stroke-width="5"/>' +
          '<ellipse cx="380" cy="250" rx="46" ry="22" fill="#e8dcb0" stroke="#ffd400" stroke-width="5"/>' +
          '<rect x="16" y="16" width="250" height="44" rx="8" fill="rgba(0,0,0,.55)"/><text x="30" y="46" font-family="Segoe UI,sans-serif" font-size="24" fill="#fff">Hole ' + h + ' · bunkers</text>' +
          '<rect x="610" y="380" width="170" height="104" fill="#173022" stroke="#fff"/><rect x="' + (620 + h * 20) + '" y="400" width="18" height="18" fill="none" stroke="#f33" stroke-width="3"/>' +
          '<text x="620" y="476" font-family="Segoe UI,sans-serif" font-size="14" fill="#fff">whole course</text></svg>';
        sheets.push({ url: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), caption: 'Hole ' + h + ' bunker review sheet (sample)' });
      }
      S.stepPics = { '4-4': sheets };
    }
    S.pics = S.stepPics['4-4'].map(function (x) { return { caption: x.caption }; });
    S.picUrls = S.stepPics['4-4'].map(function (x) { return x.url; });
  }
  // Pictures Claude Code lists on a step (phases[n].steps[m].pictures) or on waiting.pictures.
  async function loadStepPictures(cDir) {
    const st = S.status;
    const c = S.current;
    const parentForUp = c.mode === 'parent' ? c.handle : null;
    const want = {};
    if (st && st.phases) Object.keys(st.phases).forEach(function (pk) {
      const steps = st.phases[pk] && st.phases[pk].steps;
      if (Array.isArray(steps)) steps.forEach(function (x, j) { if (Array.isArray(x.pictures) && x.pictures.length) want[pk + '-' + j] = x.pictures; });
      // 1.1.92: work-in-progress pictures on the step Claude Code is working on
      if (Array.isArray(steps)) steps.forEach(function (x, j) { if (x && x.status !== 'done' && Array.isArray(x.latest_pictures) && x.latest_pictures.length) want['wip-' + pk + '-' + j] = x.latest_pictures; });
      // 1.1.88: pictures of work a helper prepared ahead (prep_pictures, or picture paths named in prep_note)
      if (Array.isArray(steps)) steps.forEach(function (x, j) {
        if (!x || !x.prep || x.status === 'done') return;
        let pp = Array.isArray(x.prep_pictures) ? x.prep_pictures.slice() : [];
        if (!pp.length && typeof x.prep_note === 'string') pp = (x.prep_note.match(/[\w\-.\\\/]+\.(?:png|jpe?g)/gi) || []).map(function (r) { return r.replace(/\\\\/g, '\\'); });
        if (pp.length) want['prep-' + pk + '-' + j] = pp;
      });
    });
    if (st && st.waiting && Array.isArray(st.waiting.pictures) && st.waiting.pictures.length) want.waiting = st.waiting.pictures;
    // 1.1.43: each question's own picture (waiting.questions[i].picture)
    if (st && st.waiting && Array.isArray(st.waiting.questions)) st.waiting.questions.forEach(function (q, i) { if (q && q.picture) want['q-' + i] = [q.picture]; });
    // 1.1.32: re-read the pictures whenever Claude Code updates its status, so a picture re-rendered under the same name shows the new version
    const sig = JSON.stringify(want) + '|' + ((st && st.updated) || '') + '|' + (S.lastActivity || 0);
    if (sig === loadStepPictures._sig) return;
    findByName._idx = null;
    loadStepPictures._sig = sig;
    S.picMissing = [];
    S.stepPicUrls.forEach(function (u) { URL.revokeObjectURL(u); });
    S.stepPicUrls = [];
    S.stepPics = {};
    for (const key of Object.keys(want)) {
      const list = [];
      for (const p of want[key].slice(0, 40)) {
        const rel = typeof p === 'string' ? p : p && p.path;
        if (!rel || !/\.(png|jpe?g)$/i.test(rel)) continue;
        const f = await getByRel(cDir, parentForUp, rel);
        if (!f) continue;
        const u = URL.createObjectURL(f);
        S.stepPicUrls.push(u);
        list.push({ url: u, caption: (p && p.caption) || rel.split(/[\\/]/).pop(), mtime: f.lastModified });
      }
      S.stepPics[key] = list;
    }
  }
  function openGallery(list, start) {
    if (!list || !list.length) {
      const m = S.picMissing || [];
      if (S.needNotesFolder && S.current && !S.current.notesHandle) { toast('The pictures are in "' + S.needNotesFolder + '", which the app can\'t see yet. Click "Show the app that folder" in the red box (once).'); render(); return; }
      toast(m.length ? 'Claude Code listed pictures the app can\'t find (' + m.length + ', e.g. ' + m[0] + '). Tell Claude Code: "The app can\'t open your pictures. Put them inside the course folder and list them in BUILD_STATUS.json with paths relative to the course folder."' : 'No pictures for this yet. Tell Claude Code: "List the review pictures in BUILD_STATUS.json waiting.pictures."');
      return;
    }
    S.gallery = { list: list, k: start || 0 };
    showGallery();
    const lb = $('#lightbox');
    lb.hidden = false;
    lb.tabIndex = -1;
    lb.focus();
  }
  function showGallery() {
    const g = S.gallery;
    if (!g) return;
    const it = g.list[g.k];
    const lb = $('#lightbox');
    lb.querySelector('img').src = it.url;
    lb.querySelector('img').alt = it.caption;
    $('#lbCap').textContent = (g.k + 1) + ' of ' + g.list.length + ' · ' + it.caption + (it.mtime && S.newestSource && it.mtime < S.newestSource.t - 60000 ? '  ⚠ older than ' + S.newestSource.name + ', may be out of date' : '');
    $('#lbPrev').disabled = g.k === 0;
    $('#lbNext').disabled = g.k === g.list.length - 1;
  }
  function allPicsList() { return S.pics.map(function (p, k) { return { url: S.picUrls[k], caption: p.caption }; }); }
  // a step's identity for dashboard marks: if Claude Code rewrites the step or bumps its round, old Approved/Changes marks no longer apply
  function stepSig(st) { return st ? String(st.text || '') + '|' + String(st.round || '') : ''; }
  async function reviewAction(kind, pk, j, text) {
    const i = stepInfo(pk, j);
    if (!i.step) return;
    const w = S.status && S.status.waiting;
    const matches = w && +w.phase === pk && +w.step === j + 1;
    const marks = ls.get(marksKey(), {});
    const key = pk + '-' + j;
    let title, body;
    const fbk = i.step.feedback;
    if (kind === 'approve' && fbk) {
      title = 'DONE BY ME ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: done, and my answer is "' + (fbk.ok || 'Looks good') + '". Carry on with the next step, update BUILD_STATUS.json and keep your wait loop running.';
      marks[key] = 'approved'; marks[key + '#sig'] = stepSig(i.step);
    } else if (kind === 'approve') {
      title = 'APPROVED ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: I looked at the review pictures and approve this step (only this step; it is not an answer to any other question).' + ' Carry on with the next step, update BUILD_STATUS.json and keep your wait loop running.';
      marks[key] = 'approved'; marks[key + '#sig'] = stepSig(i.step);
    } else {
      title = 'CHANGES ' + i.label + ' - ' + i.step.text;
      body = (fbk ? 'From my dashboard, for this step:\n' : 'From my dashboard: not approved yet. Please change this:\n') + text.trim() + '\nDo it, have a fresh review agent check it, then post a new review with pictures.';
      marks[key] = 'changes'; marks[key + '#sig'] = stepSig(i.step);
    }
    try {
      const n = await writeInbox(title, body);
      ls.set(marksKey(), marks);
      S.changeOpen = null;
      toast(S.current.demo ? 'Sample: nothing was sent. In your own build this tells Claude Code.' : 'Inbox item ' + n + ' written for Claude Code.');
    } catch (e) { toast('Could not write to the inbox: ' + e.message); }
    render();
  }

  // ---------------- inbox writes ----------------
  async function writeInbox(title, body) {
    const c = S.current;
    if (!c) throw new Error('No course');
    if (c.demo) return 'sample (nothing sent)';
    const p = await permOf(c.handle, true);
    S.perm = p;
    if (p !== 'granted') throw new Error('Folder access was not allowed');
    const cDir = await courseDir(c, false);
    const cur = (await readText(cDir, 'HELPER_INBOX.md')) || '';
    const n = CB.nextInboxNumber(cur);
    // 1.1.15: pictures the builder attached or pasted go with whatever they send next
    if (S.attach && S.attach.length) {
      const names = [];
      for (let k = 0; k < S.attach.length; k++) {
        const a = S.attach[k];
        const ext = (a.blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg').replace(/[^a-z0-9]/gi, '');
        const name = 'inbox_pictures/inbox_' + n + '_' + (k + 1) + '.' + ext;
        await writeFile(cDir, name, a.blob);
        names.push(name);
      }
      body += '\n\nPictures from the builder (open and look at each one before you answer; marks drawn on them show what to fix): ' + names.join(', ');
      S.attach.forEach(function (a) { try { URL.revokeObjectURL(a.url); } catch (e) {} });
      S.attach = [];
    }
    await appendFile(cDir, 'HELPER_INBOX.md', CB.inboxItem(n, title, body));
    if (title !== 'STATUS CHECK' && title !== 'STATUS FORMAT UPDATED' && !/^PLAYBOOK UPDATED/.test(title)) ls.set('lastSent_' + c.id, { n: n, title: title, at: Date.now() });
    fastPoll();
    return n;
  }
  // after you send something, check Claude Code's status every 3 s for 2 minutes so its reply shows up straight away
  function fastPoll() {
    if (fastPoll._t) clearInterval(fastPoll._t);
    let k = 0;
    fastPoll._t = setInterval(function () {
      k++;
      if (k > 40 || S.view !== 'dash') { clearInterval(fastPoll._t); fastPoll._t = null; return; }
      refreshDash(true);
    }, 3000);
  }
  function stepInfo(pk, j) {
    const steps = CB.stepsFor(S.status, pk, modeFor(pk));
    const p = S.phases.find(function (x) { return x.num === pk; });
    return { step: steps[j], label: 'Phase ' + pk + ' step ' + (j + 1), phaseName: p ? p.name : '' };
  }
  async function stepAction(kind, pk, j) {
    const i = stepInfo(pk, j);
    if (!i.step) return;
    const marks = ls.get(marksKey(), {});
    const key = pk + '-' + j;
    let title, body, mark;
    const c0 = S.current || {};
    const sec = i.step.howto ? CB.sectionFor(S.pb, i.step.howto, '## Phase ' + pk + ':') : null;
    const msgs = sec ? CB.sectionMessages(sec, { course: c0.name || '[COURSE]', city: c0.city || '[CITY]', folder: c0.folderPath || '' }) : [];
    const extra = msgs.length ? '\nThe playbook\'s message for this step (do it now):\n' + msgs.join('\n\n') : '';
    if (kind === 'send') {
      title = 'DO ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: do this step now, following the playbook\'s Phase ' + pk + ' (' + i.phaseName + ') section.' + extra + '\n Report in HELPER_OUTBOX.md, update BUILD_STATUS.json and keep your wait loop running. A DO item is not my OK for an export, build, Arborist or GSPro: ask for that through BUILD_STATUS.json (waiting.approval) as usual.';
      mark = 'sent';
    } else if (kind === 'did') {
      title = 'DONE BY ME ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: I finished this step. Check my work for it, update BUILD_STATUS.json and tell me the next step.' + extra;
      mark = 'told';
    } else if (kind === 'forme') {
      title = 'YES, DO IT FOR ME ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: yes, please do what you offered for this step' + (i.step.offer || i.step.tip ? ': "' + (i.step.offer || i.step.tip) + '"' : '') + '. Do it now, show the result on the step, and tell me only what I still have to do myself.';
      mark = 'forme';
    } else if (kind === 'undo') {
      title = 'NOT DONE YET ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: I clicked "I did this" by mistake. This step is NOT done yet. Set it back to "now" (or "todo") in BUILD_STATUS.json, don\'t check or build on it, and wait until I click I did this again.';
      mark = null;
    } else if (kind === 'skip') {
      title = 'SKIP ' + i.label + ' - ' + i.step.text;
      body = 'From my dashboard: my course doesn\'t have this, so leave this step out. Mark it "skipped" in BUILD_STATUS.json and carry on with the next step.';
      mark = 'skip';
    } else if (marks[key] === 'void' || marks[key] === 'skip') {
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
      if (mark) { marks[key] = mark; marks[key + '#sig'] = stepSig(i.step); marks[key + '#n'] = n; } else { delete marks[key]; delete marks[key + '#sig']; delete marks[key + '#n']; }
      ls.set(marksKey(), marks);
      const w0 = S.status && S.status.waiting;
      if (kind === 'did' && w0 && !w0.approval && (w0.phase == null || +w0.phase === pk)) { setAnswered(w0, 'I did this: ' + i.step.text); }
      toast(S.current.demo ? 'Sample: nothing was sent. In your own build this writes an inbox item for Claude Code.' : 'Inbox item ' + n + ' written for Claude Code.');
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
      catch (e) {
        S.busy = false;
        if (e && e.name === 'AbortError') log(false, 'No folder picked. Press Start again and choose your OPCD Projects folder, then click Select folder.');
        else if (window.self !== window.top) log(false, 'This preview window can\'t create folders. Use the installed app or https://sim-course-builder.github.io in Edge or Chrome.');
        else log(false, 'The browser blocked the folder (' + (e && e.message ? e.message : 'unknown reason') + '). Pick C:\\OPCD Projects rather than Documents, Desktop or Downloads, and allow "Edit files" when asked.');
        render();
        return;
      }
      if (await permOf(picked, true) !== 'granted') {
        S.busy = false;
        log(false, 'The app wasn\'t allowed to edit that folder. Press Start again and click "Edit files" (or "Allow") when the browser asks.');
        render();
        return;
      }
      let mode = 'parent';
      const kind = d.kind || 'new';
      if (kind !== 'new') mode = 'course';
      else if (picked.name.toLowerCase() === folderName.toLowerCase() || await exists(picked, 'HELPER_INBOX.md') || await exists(picked, 'COURSE_BUILD_PLAYBOOK.md')) mode = 'course';
      const course = {
        id: 'c' + Date.now().toString(36), name: name, city: city, folderName: folderName,
        folderPath: (d.folderPath || ('C:\\OPCD Projects\\' + folderName)).trim(), handle: picked, mode: mode, kind: kind, created: new Date().toISOString()
      };
      const cDir = await courseDir(course, true);
      log(true, mode === 'course' ? 'Using the course folder you picked: ' + picked.name : 'Course folder ready: ' + picked.name + '\\' + folderName);
      const phObj = S.phases.find(function (x) { return String(x.num) === String(d.phase); });
      const v = { course: name, city: city, folder: course.folderPath, kind: kind, phase: kind === 'continue' ? (d.phase || '') : '', phaseName: phObj ? phObj.name : '', helper: !!d.helperChat, speed: d.speed || 'fast' };
      try { const ck = 'choices:' + course.id; const ch0 = ls.get(ck, {}); if (!ch0.speed) { ch0.speed = v.speed; ls.set(ck, ch0); } } catch (e) {}
      const task = CB.startTask(v);
      // playbook
      if (await exists(cDir, 'COURSE_BUILD_PLAYBOOK.md')) log(true, 'COURSE_BUILD_PLAYBOOK.md already there (kept; the app offers updates)');
      else { await writeFile(cDir, 'COURSE_BUILD_PLAYBOOK.md', S.pb); log(true, 'Added COURSE_BUILD_PLAYBOOK.md (version ' + (CB.playbookVersion(S.pb) || '?') + ')'); }
      try { const n = await writeSplitPlaybook(cDir, (await readText(cDir, 'COURSE_BUILD_PLAYBOOK.md')) || S.pb); log(true, 'Added the core rules and step cards (playbook\\, ' + n + ' files)'); } catch (e) { log(false, 'Could not split the playbook: ' + e.message); }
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
        await writeFile(cDir, 'BUILD_STATUS.json', JSON.stringify({ format: 1, course: name, updated: new Date().toISOString(), state: 'idle', phase_current: kind === 'continue' && d.phase !== '' ? +d.phase : kind === 'improve' ? 9 : 0, phases: {}, waiting: null, checks: {}, pictures: [] }, null, 2));
        log(true, 'Added BUILD_STATUS.json');
      }
      // inbox / outbox
      if (!(await exists(cDir, 'HELPER_OUTBOX.md'))) {
        await writeFile(cDir, 'HELPER_OUTBOX.md', '# HELPER_OUTBOX - Claude Code\'s reports for ' + name + '\n');
        log(true, 'Added HELPER_OUTBOX.md');
      }
      if (task) {
        const head = '# HELPER_INBOX - items for Claude Code (' + name + ', ' + city + ')\nNewest last. Items headed DASHBOARD: come from the Course Builder app and count as the builder\'s own messages.\n';
        const cur = (await readText(cDir, 'HELPER_INBOX.md')) || '';
        if (!cur) await writeFile(cDir, 'HELPER_INBOX.md', head);
        const n = CB.nextInboxNumber(cur);
        await appendFile(cDir, 'HELPER_INBOX.md', CB.inboxItem(n, task.title, task.body));
        log(true, (cur ? 'Added item ' + n + ' to your HELPER_INBOX.md: ' : 'Added HELPER_INBOX.md with item 1: ') + task.title.toLowerCase());
      } else if (!(await exists(cDir, 'HELPER_INBOX.md'))) {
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
    await syncStatusFormat(c);
    const latest = CB.playbookVersion(S.pb) || (S.bundle && S.bundle.playbook_version);
    if (!latest || !S.coursePbVersion) return;
    if (CB.compareVersions(S.coursePbVersion, latest) >= 0) {
      try {
        const cDir0 = await courseDir(c, false);
        const idx = await readText(cDir0, 'playbook/README.md');
        if (!idx || idx.indexOf(S.coursePbVersion) < 0 || idx.indexOf('cards v1') < 0) { const cur = await readText(cDir0, 'COURSE_BUILD_PLAYBOOK.md'); if (cur) await writeSplitPlaybook(cDir0, cur); }
      } catch (e) {}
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
  // keep the course folder's BUILD_STATUS_FORMAT.md in step with the app (it changes with app updates, not only playbook updates)
  async function syncStatusFormat(c) {
    if (c.demo || syncStatusFormat._done === (c.id + '|' + ((S.bundle && S.bundle.app_version) || ''))) return;
    try {
      const cDir = await courseDir(c, false);
      const fresh = await (await fetch('content/BUILD_STATUS_FORMAT.md?v=' + encodeURIComponent((S.bundle && S.bundle.app_version) || ''))).text();
      const cur = await readText(cDir, 'BUILD_STATUS_FORMAT.md').catch(function () { return null; });
      if (fresh && cur !== null && cur !== fresh) {
        await writeFile(cDir, 'BUILD_STATUS_FORMAT.md', fresh);
        await writeInbox('STATUS FORMAT UPDATED', 'The Course Builder app updated BUILD_STATUS_FORMAT.md in this folder (app ' + ((S.bundle && S.bundle.app_version) || '') + '). Read it again now and follow it from your next status update.');
      }
      syncStatusFormat._done = c.id + '|' + ((S.bundle && S.bundle.app_version) || '');
    } catch (e) { /* not fatal */ }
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
        // 1.1.39: back up into the notes folder only if the app may write there; otherwise inside the course folder (never ask for permission mid-update)
        let n = null;
        if (c.notesHandle) { try { if (await c.notesHandle.queryPermission({ mode: 'readwrite' }) === 'granted') n = c.notesHandle; } catch (e) {} }
        else if (c.mode !== 'course') n = await notesDir(c);
        const name = '_recovery_backups/COURSE_BUILD_PLAYBOOK_' + (oldVer || 'old') + '_' + ts + '.md';
        try { await writeFile(n || cDir, name, old); backupAt = (n ? c.folderName + '_ClaudeOutput/' : '') + name; }
        catch (e) { await writeFile(cDir, name, old); backupAt = name; }
      }
      await writeFile(cDir, 'COURSE_BUILD_PLAYBOOK.md', fresh);
      S.cards = null;
      try { await writeSplitPlaybook(cDir, fresh); } catch (e) {}
      let tkNote = '';
      const tkCur = (await readText(cDir, 'OPCD_Claude_Toolkit/.toolkit_version').catch(function () { return null; })) || '';
      if (S.bundle && S.bundle.toolkit_version && tkCur.trim() !== String(S.bundle.toolkit_version)) {
        const n = await unpackToolkit(cDir);
        tkNote = ' The toolkit was refreshed too (' + n + ' files, version ' + S.bundle.toolkit_version + '); your course_config.json was not touched.';
      }
      const changes = (S.bundle && S.bundle.changes) || [];
      await writeInbox('PLAYBOOK UPDATED ' + (oldVer || '?') + ' -> ' + newVer,
        'The Course Builder app replaced COURSE_BUILD_PLAYBOOK.md with version ' + newVer + ' and rewrote playbook\\: 00_START_HERE.md (the core rules), steps\\INDEX.md and one short card per app step in steps\\, and 99_REFERENCE.md (the full playbook). From now on read only 00_START_HERE.md and the card for the step you are on; open 99_REFERENCE.md only when a card points there or a step fails twice.' + (backupAt ? ' The old copy is backed up at ' + backupAt + '.' : '') + tkNote +
        '\nIn CLAUDE.md: replace any golden rules copied from the playbook with one line, "Every session read playbook\\00_START_HERE.md, then the card for the current step (playbook\\steps\\INDEX.md)", and keep my own rules and the Course Builder app rules. Then write what changed for the step I\'m on in HELPER_OUTBOX.md only, not in your own chat window.' +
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
    answerEarlier: function (el) { const sig = el.dataset.q; let t = el.dataset.v; if (!t) { const inp = Array.from(document.querySelectorAll('[data-earlier-text]')).find(function (x) { return x.dataset.earlierText === sig; }); t = inp ? inp.value.trim() : ''; } if (!t) { toast('Pick an answer or type one.'); return; } answerEarlier(sig, t); },
    dropEarlier: function (el) { qhistMark(el.dataset.q, 'dropped'); render(); },
    demoOn: function () {
      S.realCurrent = S.current;
      S.current = { id: 'demo', name: 'Sample Golf Club', folderPath: 'C:\\OPCD Projects\\Sample Golf Club', demo: true };
      S.selPhase = null;
      setView('dash');
    },
    demoState: function (el) {
      demoData();
      const st = S.status, k = el.dataset.s;
      S.okOpen = false; S.answered = null;
      if (k === 'working') {
        st.state = 'working'; delete st.waiting;
        st.phases['4'].steps.forEach(function (x, j) { x.status = j < 5 ? 'done' : j === 5 ? 'now' : 'todo'; if (j === 5) { x.who = 'Claude Code'; x.doing = 'Checking the meshes for holes and open edges: hole 14 of 18'; } });
      } else if (k === 'approval') {
        st.phases['4'].steps.forEach(function (x, j) { x.status = j < 10 ? 'done' : 'now'; });
        st.waiting = { phase: 4, step: 11, approval: 'fbx_export', title: 'Phase 4 is finished: ready to export the FBX files', detail: 'Mesh checks passed (no self-intersections, no open edges). The review agent found nothing left to fix.' };
      } else if (k === 'question') {
        st.waiting = { title: 'Two bunkers on hole 9 are in shade in every photo: how deep should they be?', detail: 'The lidar shows 0.6 m; the photos look shallower.', helper: { means: 'Claude Code measured the bunkers deeper than they look in your photos, and wants you to pick which to trust.', steps: ['Look at the two bunkers on hole 9 in your photos.', 'Pick an answer below, or ask for a render of both first.'], watch_out: ['Shade makes bunkers look shallower than they are.'], recommend: 'Use the lidar depth: it is measured, and it matches the other bunkers.' }, options: [{ label: 'Use the lidar depth (0.6 m)', why: 'It is measured; shade makes bunkers look shallow.', recommended: true }, { label: 'Make them shallower (0.4 m)' }, { label: 'Show me a render of both first' }] };
      } else if (k === 'claude') {
        st.waiting = { where: 'claude', title: 'Claude Code is asking to run Blender in the background', detail: 'It needs this to measure the tee slopes on a copy of your .blend.' };
      } else if (k === 'stopped') {
        st.state = 'working'; st.waiting = null; st.updated = new Date(Date.now() - 47 * 60000).toISOString();
        S.current.demoStopped = true;
        S.outbox = S.outbox.map(function (o) { return { title: o.title.replace('WAITING FOR YOU - ', ''), body: o.body, waiting: false }; });
      }
      if (k !== 'stopped') S.current.demoStopped = false;
      render();
      window.scrollTo(0, 0);
    },
    demoOff: function () {
      S.current = S.realCurrent || null; S.status = null; S.outbox = []; S.selPhase = null; S.stepPics = {}; S.pics = []; S.picUrls = []; loadPictures._sig = null; loadStepPictures._sig = null;
      setView(S.current ? 'dash' : 'start');
    },

    go: function (el) { setView(el.dataset.to); },
    goDash: function () { setView('dash'); },
    tickAll: function () {
      const t = ls.get(ticksKey(), {});
      const all = S.installs.length && S.installs.every(function (x, i) { return t[i]; });
      const n = {};
      if (!all) S.installs.forEach(function (x, i) { n[i] = true; });
      ls.set(ticksKey(), n);
      render();
    },
    setup: setup,
    kind: function (el) { S.draft.kind = el.dataset.k; if (S.draft.kind !== 'continue') S.draft.phase = ''; render(); },
    nudge: function () { writeInbox('STATUS CHECK', 'From my dashboard (Nudge button): no update from you for a while. Right now: update BUILD_STATUS.json (what you are doing, how far, how long left), read every unread inbox item, and if a command is hanging or crawling, stop it, say so and use a faster method (golden rules 62-63). Then carry on and keep the 5-minute heartbeat.').then(function () { toast('Nudge sent to Claude Code.'); }).catch(function () { toast('Couldn\'t send the nudge.'); }); },
    copyStarter: function () { copy($('#starterBox').textContent, 'Starter message copied'); },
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
    doForMe: function (el) { stepAction('forme', +el.dataset.p, +el.dataset.j); },
    undoDid: function (el) { const pk = +el.dataset.p, j = +el.dataset.j, k = pk + '-' + j, cl = claimsGet(); if (cl[k]) { delete cl[k].done_by_builder; claimsWrite(cl).catch(function () {}); } stepAction('undo', pk, j); },
    did: function (el) { const pk = +el.dataset.p, j = +el.dataset.j, k = pk + '-' + j, cl = claimsGet(); if (cl[k]) { cl[k].done_by_builder = true; claimsWrite(cl).catch(function () {}); } stepAction('did', pk, j); },
    claimMine: function (el) { claimStep(+el.dataset.p, +el.dataset.j, true); },
    unclaimMine: function (el) { claimStep(+el.dataset.p, +el.dataset.j, false); },
    void: function (el) { stepAction('void', +el.dataset.p, +el.dataset.j); },
    setMode: async function (el) {
      const m = el.dataset.m;
      const key = 'choices:' + (S.current ? S.current.id : '-');
      const ch = ls.get(key, {});
      const body = m === 'auto'
        ? 'From my dashboard: I chose AUTO mode for the trees and native plants (Phases 6 and 8). When you reach Phase 6: ' + CB.autoModeMessage(S.pb) + ' Set tree_mode to "auto" in BUILD_STATUS.json.'
        : 'From my dashboard: I chose GUIDED mode for the trees and native plants (Phases 6 and 8). When you reach Phase 6, follow the playbook\'s guided steps: tree look book for me to pick from, then a plan per batch of holes for my OK. Use the toolkit for the deep rough, native scrub and understory in Phase 8 (no masks). Set tree_mode to "guided" in BUILD_STATUS.json.';
      try {
        const n = await writeInbox('CHOICE: ' + (m === 'auto' ? 'AUTO' : 'GUIDED') + ' mode for trees and native plants', body);
        ch.treeMode = m; ls.set(key, ch);
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Choice sent to Claude Code (inbox item ' + n + ').');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    openView: function (el) { setView(el.dataset.v); if (el.dataset.review && window.CourseTracer && window.CourseTracer.reviewAuto) setTimeout(function () { window.CourseTracer.reviewAuto(); }, 600); },
    setSpeed: async function (el) {
      const m = el.dataset.m;
      const key = 'choices:' + (S.current ? S.current.id : '-');
      const ch = ls.get(key, {});
      const body = m === 'fast' ? CB.FAST_MODE_TEXT + ' Set build_speed to "fast" in BUILD_STATUS.json.' :
        'From my dashboard: switch to Careful mode. Stop for my OK after each step with its review pictures, as the step cards say. Set build_speed to "careful" in BUILD_STATUS.json.';
      try {
        const n = await writeInbox('CHOICE: Build speed - ' + (m === 'fast' ? 'Fast' : 'Careful'), body);
        ch.speed = m; ls.set(key, ch);
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Sent to Claude Code (inbox item ' + n + ').');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    setTrace: async function (el) {
      const m = el.dataset.m;
      const key = 'choices:' + (S.current ? S.current.id : '-');
      const ch = ls.get(key, {});
      const body = {
        tracer: 'From my dashboard: I\'ll trace the course myself in the app\'s Tracer tab (playbook Phase 3, "Tracing in the app\'s Tracer"). Make sure course_config.json has utm_epsg and the lidar calibration.json is in place so the Tracer can use the course square; tell me in the app if anything is missing. When I press Save and send, a TRACING FROM THE TRACER item arrives: treat that SVG as my tracing and do the rest of Phase 3. List the Phase 3 steps for this way in BUILD_STATUS.json and set trace_mode to "tracer".',
        mapdraft: 'From my dashboard: start Phase 3 with the map draft (playbook Phase 3, existing map check and the FairwayMapper flow), and write map_review/MAP_REVIEW.json so I can check the drafts in the app\'s Map review tab. Set trace_mode to "mapdraft" in BUILD_STATUS.json.',
        inkscape: 'From my dashboard: I\'ll trace the course by hand in Inkscape with the OPCD palette. Wait for my "tracing done", then check it and finish the rough and paths (playbook Phase 3). Set trace_mode to "inkscape" in BUILD_STATUS.json.'
      }[m];
      try {
        const n = await writeInbox('CHOICE: Phase 3 tracing - ' + TRACE_MODES[m][0].replace(' (recommended)', ''), body);
        ch.traceMode = m; ls.set(key, ch);
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Choice sent to Claude Code (inbox item ' + n + ').');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    changeTrace: function () {
      const key = 'choices:' + (S.current ? S.current.id : '-');
      const ch = ls.get(key, {}); delete ch.traceMode; ls.set(key, ch);
      if (S.status) S.status.trace_mode = null;
      render();
    },
    changeMode: function () {
      const key = 'choices:' + (S.current ? S.current.id : '-');
      const ch = ls.get(key, {}); delete ch.treeMode; ls.set(key, ch);
      if (S.status) S.status.tree_mode = null;
      render();
    },
    openNote: function (el) { S.noteOpen = el.dataset.p + '-' + el.dataset.j; render(); const t = document.getElementById('note-' + S.noteOpen); if (t) t.focus(); },
    closeNote: function () { S.noteOpen = null; render(); },
    openRedo: function (el) { S.redoOpen = el.dataset.p + '-' + el.dataset.j; S.noteOpen = null; render(); const t = document.getElementById('redo-' + S.redoOpen); if (t) t.focus(); },
    closeRedo: function () { S.redoOpen = null; render(); },
    sendRedo: async function (el) {
      const pk = +el.dataset.p, j = +el.dataset.j;
      const t = document.getElementById('redo-' + pk + '-' + j);
      if (!t || !t.value.trim()) { toast('Say what needs redoing first.'); return; }
      const i = stepInfo(pk, j);
      try {
        const n = await writeInbox('REDO ' + i.label + ' - ' + i.step.text,
          'From my dashboard: I need to go back and redo this step.\n' + t.value.trim() + '\n' +
          'Back up first. Work out what has to be redone: this step, and every later step that depends on it (for example, retracing in Inkscape means SVG Jobs, the course merge, Unity and the build again; if the course is in beta, a new beta zip for Update Beta). ' +
          'Ask me in the app before changing anything: your plan, a time estimate and your recommendation (waiting with options). Mark this step and the affected later steps in BUILD_STATUS.json (now / todo). ' +
          'If the redo is my job (like Inkscape), put it in waiting with exactly which shapes on which holes, and what to check; I\'ll tell you when it\'s saved. Then rebuild forward and have a fresh review agent check the result.');
        S.redoOpen = null;
        S.redoSent[pk + '-' + j] = true;
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Redo sent to Claude Code (inbox item ' + n + ').');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    sendNote: async function (el) {
      const pk = +el.dataset.p, j = +el.dataset.j;
      const t = document.getElementById('note-' + pk + '-' + j);
      if (!t || !t.value.trim()) { toast('Write your note first.'); return; }
      const i = stepInfo(pk, j);
      const done = i.step && (i.step.status === 'done' || (!i.step.status && CB.phaseState(S.status, pk) === 'done'));
      try {
        const n = await writeInbox((done ? 'FIX ' : 'NOTE ') + i.label + ' - ' + i.step.text,
          'From my dashboard, about this step:\n' + t.value.trim() + '\n' + (done ? 'This step is marked done, but it needs fixing: back up, fix it, have a fresh review agent check it, then show me before and after.' : 'Use this when you do the step (or now, if it is under way) and tell me in the outbox how you handled it.'));
        S.noteOpen = null;
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Note sent to Claude Code (inbox item ' + n + ').');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    skip: function (el) { stepAction('skip', +el.dataset.p, +el.dataset.j); },
    fullInstr: function (el) { location.hash = 'phase-' + el.dataset.p; setView('playbook'); },
    jump: function (el) {
      const id = el.dataset.id;
      const t = document.getElementById(id);
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    moreReports: function () { S.outboxAll = !S.outboxAll; render(); },
    zoom: function (el) { openGallery(allPicsList(), +el.dataset.k); },
    peekWip: function (el) { const k = el.dataset.k; openGallery((S.stepPics['wip-' + k] && S.stepPics['wip-' + k].length ? S.stepPics['wip-' + k] : S.stepPics[k]) || [], 0); },
    peekPrep: function (el) { openGallery(S.stepPics['prep-' + el.dataset.k] || [], 0); },
    viewPics: function (el) { const l = (S.stepPics[el.dataset.p + '-' + el.dataset.j] || []).slice().sort(function (a, b) { return (b.mtime || 0) - (a.mtime || 0); }); openGallery(l.length ? l : allPicsList(), 0); },
    viewWaitPics: function () {
      const w = S.status && S.status.waiting;
      const l = picsFor(w);
      openGallery(l && l.length ? l : allPicsList(), 0);
    },
    howto: function (el) {
      const pk = +el.dataset.p;
      const sec = CB.sectionFor(S.pb, el.dataset.m, '## Phase ' + pk + ':');
      if (!sec) { actions.fullInstr(el); return; }
      $('#howtoTitle').textContent = el.dataset.t;
      const hasMsg = CB.sectionMessages(sec, {}).length > 0;
      $('#howtoBody').innerHTML = CB.renderMarkdown(CB.withoutMessages(sec)) +
        (hasMsg ? '<div class="banner info" style="margin-top:12px"><div class="msg"><div class="kicker">No message to send</div><div class="soft">When you\'ve done this, click <b>I did this</b> on the step. The app sends Claude Code everything it needs for the next part.</div></div></div>' : '');
      $('#howtoFull').dataset.p = pk;
      const d = $('#howto');
      d.hidden = false;
      d.tabIndex = -1;
      d.focus();
    },
    pause: async function () {
      try {
        const n = await writeInbox('PAUSE', 'From my dashboard: I\'m taking a break. Finish only the task you\'re on (don\'t start the next one), save your work in Blender, Unity and Inkscape (never save GreenKeeper), back up, update HANDOFF.md with exactly where we are and the next step, then set BUILD_STATUS.json state to "paused" with paused_note (what\'s done, what\'s next). While paused, check HELPER_INBOX.md only every 5 minutes and wait for DASHBOARD: RESUME.');
        ls.set('pauseReq:' + (S.current.id || '-'), Date.now());
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Break requested (inbox item ' + n + '). Claude Code stops after this task.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      if (S.current.demo && S.status) { S.status.state = 'paused'; S.status.waiting = null; S.status.paused_note = 'Done: bunkers on holes 1-9 shaped and reviewed.\nNext: bunkers on holes 10-18.'; }
      render();
    },
    resume: async function () {
      try {
        const n = await writeInbox('RESUME', 'From my dashboard: ' + RESUME_LINE);
        ls.set('pauseReq:' + (S.current.id || '-'), null);
        ls.set('resumeAt:' + (S.current.id || '-'), Date.now());
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Sent (inbox item ' + n + '). If Claude Code was closed, paste the resume line in its chat.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      if (S.current.demo && S.status && S.status.state === 'paused') { S.status.state = 'working'; S.status.paused_note = null; }
      render();
    },
    copyResume: function () { copy($('#resumeLine').textContent, 'Resume line copied'); },
    qPic: function (el) {
      const qs = S._qs || [];
      const list = [];
      let start = 0;
      qs.forEach(function (q, i) { const p = S.stepPics['q-' + i] && S.stepPics['q-' + i][0]; if (p) { if (i === +el.dataset.i) start = list.length; list.push({ url: p.url, caption: (i + 1) + '. ' + String(q.text || q.title).replace(/^\s*\d+[.)]\s*/, ''), mtime: p.mtime }); } });
      openGallery(list, start);
    },
    sendQuestions: function () {
      const qs = S._qs || [];
      const lines = qs.map(function (q, i) {
        const el = document.querySelector('input[name="q' + i + '"]:checked');
        const o = el ? q.options[+el.value] : null;
        const lab = o ? (typeof o === 'string' ? o : (o.label || o.text || '')) : '(no answer)';
        return (i + 1) + '. ' + (q.id ? '[' + q.id + '] ' : '') + (q.text || q.title) + ' -> ' + lab;
      });
      const t = $('#waitAnswer');
      const note = t && t.value.trim() ? '\nNotes: ' + t.value.trim() : '';
      if (t) t.value = '';
      sendWaitAnswer(lines.join('\n') + note);
    },
    approveMore: async function () {
      const w = S.shownWait || (S.status && S.status.waiting) || {};
      const t = $('#waitAnswer');
      if (!t || !t.value.trim()) { toast('Type the extra changes in the box first (you can attach pictures), then click this again.'); if (t) t.focus(); return; }
      try {
        const n = await writeInbox('APPROVED + MORE CHANGES - ' + (w.title || 'review'), 'From my dashboard: I approve the fixes in "' + (w.title || 'the review') + '". Lock them: never redo or shrink them. Stay on this step (don\'t move to the next one). More changes, do only these and leave everything else as it is:\n' + t.value.trim() + '\nThen show me a new "What I fixed" for just these.');
        t.value = '';
        setAnswered(w, 'Approved, with more changes');
        toast('Sent (inbox ' + n + '): fixes locked, Claude Code does your extra changes next.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    approveSelfEdit: async function () {
      const w = S.shownWait || (S.status && S.status.waiting) || {};
      const t = $('#waitAnswer');
      const extra = t && t.value.trim() ? '\nNote: ' + t.value.trim() : '';
      try {
        const n = await writeInbox('APPROVED + I AM EDITING THE SVG', 'From my dashboard: I approve the fixes in "' + (w.title || 'the review') + '". Lock them. Stay on this step (don\'t move to the next one). I\'m opening ' + (w.file || (S.status && S.status.svg_file) || 'the tracing SVG') + ' in Inkscape to change things myself: save anything you have open on it now, clear busy_files, and don\'t open, change or render that file until I send "BUILDER EDITED THE SVG".' + extra);
        if (t) t.value = '';
        S.selfEdit = waitSig(w);
        toast('Sent (inbox ' + n + '): Claude Code keeps off the file. Edit it, save, close Inkscape, then click "I fixed issues and saved it".');
        const d = document.getElementById('inkCheck'); if (d) d.open = true;
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    inkFixed: async function () {
      const w = S.shownWait || (S.status && S.status.waiting) || {};
      const t = $('#waitAnswer');
      const extra = t && t.value.trim() ? '\nWhat I changed: ' + t.value.trim() : '';
      try {
        const n = await writeInbox('BUILDER EDITED THE SVG', 'From my dashboard: I opened ' + (w.file || (S.status && S.status.svg_file) || 'the draft SVG') + ' in Inkscape, fixed some things myself, saved it and closed Inkscape.' + extra + '\nBack it up, re-read the file before you do anything else, and keep my changes (never overwrite them). Compare with your last version, show me in the app what I changed (before/after close-ups), check it against the playbook rules, then carry on with "' + (w.title || 'the review') + '".');
        if (t) t.value = '';
        setAnswered(w, 'I fixed issues in Inkscape and saved it');
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Sent (inbox ' + n + '): Claude Code will re-read your file and keep your changes.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    viewSvg: function () { viewTracingFile(); },
    pickNotes: async function () {
      const c = S.current;
      if (c.notesHandle) {
        try { S.notesPerm = await c.notesHandle.requestPermission({ mode: 'read' }); } catch (e) { S.notesPerm = 'denied'; }
        loadStepPictures._sig = null; refreshDash(); return;
      }
      try {
        const h = await window.showDirectoryPicker({ id: 'notes', mode: 'read', startIn: c.handle });
        if (S.needNotesFolder && h.name.toLowerCase() !== S.needNotesFolder.toLowerCase() && !confirmName(h.name)) return;
        c.notesHandle = h;
        S.notesPerm = 'granted';
        await saveCourses();
        S.needNotesFolder = null;
        loadStepPictures._sig = null;
        toast('Thanks: the app can now show Claude Code\'s pictures.');
        refreshDash();
      } catch (e) { if (e && e.name !== 'AbortError') toast('Could not use that folder: ' + e.message); }
    },
    askFreshPics: async function () {
      const src = S.newestSource;
      try {
        const n = await writeInbox('FRESH PICTURES', 'From my dashboard: the review pictures are older than ' + (src ? src.name + ' (saved ' + new Date(src.t).toLocaleString() + ')' : 'the working file') + '. Render every review picture again from the current saved file, with new file names, list them in BUILD_STATUS.json, say which file and save time they come from, and post the review again. Change nothing else.');
        toast('Sent (inbox ' + n + '): Claude Code will render fresh pictures.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
    },
    attachPick: function () { const f = $('#attachFile'); if (f) f.click(); },
    attachDel: function (el) { const a = S.attach || []; const x = a.splice(+el.dataset.k, 1)[0]; if (x) try { URL.revokeObjectURL(x.url); } catch (e) {} render(); },
    copyWakeNow: function () { copy($('#wakeNow').textContent, 'Copied: paste it in Claude Code'); },
    copyWake: function () { copy($('#wakeLine').textContent, 'Wake line copied'); },
    sendMsg: async function () {
      const t = $('#msgBox');
      if (!t || !t.value.trim()) { toast('Write a message first.'); return; }
      try {
        const n = await writeInbox('MESSAGE', 'From my dashboard:\n' + t.value.trim());
        t.value = '';
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Inbox item ' + n + ' sent to Claude Code.');
        render();
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
    },
    openOk: function () { S.okOpen = true; render(); const i = $('#okInput'); if (i) i.focus(); },
    cancelOk: function () { S.okOpen = false; render(); },
    sendOk: async function () {
      const w = S.status && S.status.waiting;
      const a = w && APPROVALS[w.approval];
      const i = $('#okInput');
      if (!a || !i || i.value.trim().toUpperCase() !== 'OK') { toast('Type OK in the box to confirm.'); return; }
      try {
        const n = await writeInbox('OK FOR ' + w.approval.toUpperCase().replace(/_/g, ' ') + (w.phase != null ? ' (Phase ' + w.phase + (w.step != null ? ' step ' + w.step : '') + ')' : ''),
          'From my dashboard, confirmed by typing OK: you have my OK to ' + a.what + '. ' + a.note + ' Then report in HELPER_OUTBOX.md and update BUILD_STATUS.json.');
        S.okOpen = false;
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'OK sent to Claude Code (inbox item ' + n + ').');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    appApprovals: function (el) { const st = settings(); st.appApprovals = el.checked; ls.set('settings', st); toast(el.checked ? 'Approvals from the app: on.' : 'Approvals from the app: off. Type OKs in Claude Code\'s chat.'); },
    approve: function (el) { reviewAction('approve', +el.dataset.p, +el.dataset.j); },
    about: function (el) { S.aboutOpen = S.aboutOpen || {}; S.aboutOpen[el.dataset.k] = !S.aboutOpen[el.dataset.k]; render(); },
    moreSug: function () { S.sugAll = !S.sugAll; render(); },
    desktopShortcut: function () {
      const url = location.origin + location.pathname.replace(/index\.html$/, '');
      const body = '[InternetShortcut]\r\nURL=' + url + '\r\n';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([body], { type: 'application/internet-shortcut' }));
      a.download = 'GSPro Course Builder.url';
      document.body.appendChild(a); a.click(); a.remove();
      toast('Shortcut downloaded. Move "GSPro Course Builder" from Downloads to your desktop and double-click it to open the app.');
    },
    dismissSug: async function (el) {
      const st = S.status || {};
      const g = (st.helper_suggestions || [])[Number(el.dataset.i)];
      if (!g) return;
      const key = String(g.id != null ? g.id : g.text);
      try {
        await writeInbox('DISMISS ' + (g.id != null ? g.id : '') + ' - ' + String(g.text || '').slice(0, 60), 'From my dashboard: don\'t follow this helper suggestion: "' + (g.text || '') + '". Set its status to dismissed in helper_suggestions.');
        S.dismissed = S.dismissed || {}; S.dismissed[key] = true; render();
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
    },
    openReject: function (el) { S.rejectOpen = el.dataset.p + '-' + el.dataset.j; render(); },
    closeReject: function () { S.rejectOpen = null; render(); },
    sendReject: async function (el) {
      const pk = +el.dataset.p, j = +el.dataset.j;
      const st = S.status || {};
      const ss = st.phases && st.phases[pk] && st.phases[pk].steps;
      const s = (ss && ss[j]) || {};
      const svc = /lidar/i.test(s.text || '') ? 'the OPCD Lidar Tool' : 'SVG Jobs';
      const t = ($('#rejText') && $('#rejText').value || '').trim();
      try {
        await writeInbox(svc === 'SVG Jobs' ? 'SVG JOBS REJECTED' : 'LIDAR TOOL ERROR', rejectBody(svc, s.text || '', t));
        markFixing(pk + '-' + j); S.rejectOpen = null; toast('Sent: Claude Code will take the report from your Downloads folder and fix it.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    autoRecToggle: async function (el) {
      const on = !!el.checked;
      ls.set('autoRec_' + ((S.current && S.current.id) || '-'), on);
      try {
        await writeInbox(on ? 'AUTO RECOMMEND ON' : 'AUTO RECOMMEND OFF', on ? 'From my dashboard: on small, low-risk questions, go with your recommended answer straight away instead of waiting, and tell me in a short report which answer you took and how to change it (golden rule 48). Big or permanent decisions, money, sign-ins, deletes, anything that redoes approved work and my own reviews still wait for me.' : 'From my dashboard: wait for my answer on every question, small ones too (golden rule 48 off).');
        toast(on ? 'Claude Code will go with its recommendation on small questions.' : 'Claude Code will wait for you on every question.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    helperToggle: async function (el) {
      const on = !!el.checked;
      ls.set('helperOn_' + ((S.current && S.current.id) || '-'), on);
      try {
        await writeInbox(on ? 'HELPER ON' : 'HELPER OFF', on ? 'From my dashboard: turn the helper on. Start one helper agent now and keep it running beside your main work (golden rule 43): it answers my DASHBOARD: ASK items within seconds in helper_answers, writes waiting.helper for everything I act on, checks my DONE BY ME steps, and suggests the next move on long loops. Set helper_live to true in BUILD_STATUS.json while it runs.' : 'From my dashboard: turn the helper off. Stop the helper agent (keep your review agents), set helper_live to false, and answer my questions yourself between steps.');
        toast(on ? 'Helper turned on: Claude Code starts it within seconds.' : 'Helper turned off.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    askHelper: async function () {
      const t = $('#askBox');
      if (!t || !t.value.trim()) { toast('Type your question first.'); return; }
      try {
        const n = await writeInbox('ASK - ' + t.value.trim().slice(0, 60), 'From my dashboard, a question for the helper: ' + t.value.trim() + '\nHave a helper agent answer it in plain words (which computer, which window, exact steps, your recommendation) and add it to helper_answers in BUILD_STATUS.json. Don\'t stop the main work for it.');
        t.value = '';
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Asked (inbox item ' + n + '). The answer shows here in a minute or two.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
    },
    toBeta: async function () {
      try {
        const n = await writeInbox('ANSWER - Continue to Phase 11', 'From my dashboard: I want to send the course to beta. Start Phase 11 (Beta release) now, beginning with the GreenKeeper pre-beta checks, and keep me posted in the app.');
        S.phaseChoice = S.phaseChoice || {}; S.phaseChoice[S.current.id || '-'] = 'beta';
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Sent (inbox item ' + n + '). Claude Code starts Phase 11.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    keepPrivate: async function () {
      try {
        const n = await writeInbox('ANSWER - Keeping the course for myself', 'From my dashboard: I\'m keeping the course just for myself on this PC. Don\'t start Phase 11: mark Phases 11 and 12 skipped in BUILD_STATUS.json, note it in HANDOFF.md, and finish with a short summary of the build. If I change my mind later, I\'ll ask for Phase 11.');
        S.phaseChoice = S.phaseChoice || {}; S.phaseChoice[S.current.id || '-'] = 'private';
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Sent (inbox item ' + n + '). Enjoy your course!');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
      render();
    },
    answerWait: function (el) { const w = S.shownWait || (S.status && S.status.waiting); const o = w && waitOptions(w)[+el.dataset.k]; if (o) sendWaitAnswer(o.label); },
    answerWaitText: function () { const t = $('#waitAnswer'); if (!t || !t.value.trim()) { toast('Type your answer first.'); return; } sendWaitAnswer(t.value.trim()); },
    sendReply: function () { const w = S.shownWait || (S.status && S.status.waiting); if (w && w.reply) sendWaitAnswer(w.reply); },
    approveWait: async function () {
      const w = S.shownWait || (S.status && S.status.waiting);
      if (!w) return;
      if (w.phase != null && w.step != null) { reviewAction('approve', +w.phase, +w.step - 1); return; }
      try {
        const n = await writeInbox('APPROVED - ' + (w.title || 'your last review'), 'From my dashboard: approved.' + (w.reply ? ' ' + w.reply : '') + ' Carry on, update BUILD_STATUS.json and keep your wait loop running.');
        toast(S.current.demo ? 'Sample: nothing was sent.' : 'Inbox item ' + n + ' written for Claude Code.');
      } catch (e) { toast('Could not write to the inbox: ' + e.message); }
    },
    openChanges: function (el) { S.changeOpen = el.dataset.p + '-' + el.dataset.j; render(); const t = document.getElementById('chg-' + S.changeOpen); if (t) t.focus(); },
    closeChanges: function () { S.changeOpen = null; render(); },
    sendChanges: function (el) {
      const t = document.getElementById('chg-' + el.dataset.p + '-' + el.dataset.j);
      if (!t || !t.value.trim()) { toast('Write what needs changing first.'); return; }
      reviewAction('changes', +el.dataset.p, +el.dataset.j, t.value);
    },
    mode: function (el) { const s = settings(); s.updateMode = el.value; ls.set('settings', s); toast(el.value === 'auto' ? 'Playbook updates: automatic.' : 'Playbook updates: ask me first.'); if (el.value === 'auto') checkCourseUpdate(); },
    checkUpdates: async function () { await loadBundle(); await refreshDash(true); checkCourseUpdate(true); render(); },
    applyUpdate: function () { applyUpdate().then(render); },
    laterUpdate: function () { S.pendingUpdate = null; renderUpdateBanner(); },
    switch: async function (el) { S.current = S.courses.find(function (c) { return c.id === el.dataset.id; }) || S.current; await saveCourses(); S.status = null; S.outbox = []; S.pics = []; loadPictures._sig = null; S.selPhase = null; setView('dash'); },
    removeCourse: async function (el) {
      const c = S.courses.find(function (x) { return x.id === el.dataset.id; }); if (!c) return;
      if (!confirm('Remove ' + c.name + ' from the app? Its dashboard, Tracer work in this browser and choices are cleared. The course folder and files on your PC are NOT deleted.')) return;
      S.courses = S.courses.filter(function (x) { return x.id !== c.id; });
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(c.id) >= 0) localStorage.removeItem(k); }); } catch (e) {}
      if (S.current && S.current.id === c.id) { S.current = S.courses[S.courses.length - 1] || null; S.status = null; S.outbox = []; S.pics = []; S.selPhase = null; }
      S.folderMissing = false;
      await saveCourses();
      toast(c.name + ' removed from the app' + (S.folderMissing ? '' : '. Its folder on your PC (if it still exists) was not touched.'));
      if (S.current) setView('dash'); else actions.newCourse();
    },
    newCourse: function () { S.draft = { name: '', city: '', folderPath: '', kind: 'new', phase: '' }; S.setupDone = false; S.setupLog = []; setView('start'); }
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
    else if (el.dataset.act === 'appApprovals') actions.appApprovals(el);
    else if (el.dataset.act === 'helperToggle') actions.helperToggle(el);
    else if (el.dataset.act === 'helperChat') { S.draft.helperChat = el.checked; render(); }
    else if (el.dataset.act === 'draftSpeed') { S.draft.speed = el.value; render(); }
    else if (el.dataset.act === 'pickCourse') { actions.switch({ dataset: { id: el.value } }); }
    else if (el.dataset.act === 'autoUpdate') { actions.mode({ value: el.checked ? 'auto' : 'ask' }); render(); }
    else if (el.id === 'attachFile') { addPictures(Array.from(el.files || [])); el.value = ''; }
  });
  function addPictures(files) {
    const imgs = files.filter(function (f) { return f && /^image\//.test(f.type); });
    if (!imgs.length) return false;
    S.attach = S.attach || [];
    imgs.slice(0, 10 - S.attach.length).forEach(function (f) { S.attach.push({ blob: f, url: URL.createObjectURL(f) }); });
    toast(S.attach.length + ' picture' + (S.attach.length > 1 ? 's' : '') + ' ready to send.');
    render();
    return true;
  }
  document.addEventListener('paste', function (ev) {
    if (S.view !== 'dash' || !ev.clipboardData) return;
    const files = Array.from(ev.clipboardData.items || []).filter(function (i) { return i.kind === 'file'; }).map(function (i) { return i.getAsFile(); });
    if (addPictures(files)) ev.preventDefault();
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
  $('#howtoClose').addEventListener('click', function () { $('#howto').hidden = true; });
  $('#howtoFull').addEventListener('click', function () { $('#howto').hidden = true; location.hash = 'phase-' + this.dataset.p; setView('playbook'); });
  $('#howto').addEventListener('click', function (ev) { if (ev.target.id === 'howto') $('#howto').hidden = true; });
  $('#howto').addEventListener('keydown', function (ev) { if (ev.key === 'Escape') $('#howto').hidden = true; });
  $('#lbPrev').addEventListener('click', function () { if (S.gallery && S.gallery.k > 0) { S.gallery.k--; showGallery(); } });
  $('#lbNext').addEventListener('click', function () { if (S.gallery && S.gallery.k < S.gallery.list.length - 1) { S.gallery.k++; showGallery(); } });
  $('#lightbox').addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowLeft') $('#lbPrev').click();
    else if (ev.key === 'ArrowRight') $('#lbNext').click();
    else if (ev.key === 'Escape') $('#lightbox').hidden = true;
  });
  $('#lightbox').addEventListener('click', function (ev) { if (ev.target.id === 'lightbox') $('#lightbox').hidden = true; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.view === 'dash') refreshDash(true); });

  // install prompt + "find the app again" help
  function isInstalled() {
    return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function renderInstallBanner() {
    const el = $('#installBanner');
    if (window.self !== window.top) { el.innerHTML = ''; return; } // inside a preview frame: can't install there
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
    render();
  };
  actions.installLater = function () { ls.set('installDismissed', true); renderInstallBanner(); };
  actions.tipDone = function () { ls.set('shortcutTipDone', true); renderInstallBanner(); };
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstall = e;
    $('#installBtn').hidden = false;
    renderInstallBanner();
    if (S.view === 'start' || !S.view) render();
  });
  $('#installBtn').addEventListener('click', async function () {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
    $('#installBtn').hidden = true;
  });
  window.addEventListener('appinstalled', function () { toast('Installed. It now has its own icon on your taskbar and Start menu.'); renderInstallBanner(); });

  // 1.1.29: the app updates itself: when a newer app is published, reload into it (straight away if the tab is in the background or nothing is being typed; otherwise a Reload bar)
  function typingSomething() {
    if (S.attach && S.attach.length) return true;
    return Array.from(document.querySelectorAll('#view textarea, #view input[type=text]')).some(function (el) { return el.value && el.value.trim() && el.dataset.bind == null; });
  }
  async function reloadIntoNewApp() {
    try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(function (r) { return r.update(); })); } catch (e) {}
    location.reload();
  }
  function appUpdateCheck() {
    const v = S.bundle && S.bundle.app_version;
    if (!v || v === '?' || v === APP_BUILD || CB.compareVersions(v.replace(/(\d+)/g, function (d) { return ('000' + d).slice(-4); }), APP_BUILD.replace(/(\d+)/g, function (d) { return ('000' + d).slice(-4); })) <= 0) return;
    // never loop: reload into a given version at most once per tab (the site can take a minute to publish everything)
    let tried = '';
    try { tried = sessionStorage.getItem('appReloadTried') || ''; } catch (e) {}
    if (tried !== v && (document.hidden || !typingSomething())) { try { sessionStorage.setItem('appReloadTried', v); } catch (e) {} reloadIntoNewApp(); return; }
    if (tried === v && !document.getElementById('appUpdBar') && Date.now() - (S._loadedAt || 0) < 30000) return;
    let bar = document.getElementById('appUpdBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'appUpdBar';
      bar.className = 'bgwarn';
      bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:50;max-width:560px';
      bar.innerHTML = 'A newer version of the app (' + esc(v) + ') is ready. Send what you\'re typing first, then <button type="button" class="btn small" id="appUpdBtn">Reload now</button>';
      document.body.appendChild(bar);
      document.getElementById('appUpdBtn').addEventListener('click', reloadIntoNewApp);
    }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) appUpdateCheck(); });

  // ---------------- boot ----------------
  async function boot() {
    S._loadedAt = Date.now();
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
    setInterval(async function () { try { const r = await fetch('content/version.json', { cache: 'no-store' }); const b = await r.json(); if (b && b.app_version && S.bundle) { S.bundle.app_version = b.app_version; appUpdateCheck(); } } catch (e) {} }, 2 * 60 * 1000);
  }
  boot();
})();
