/* GSPro Course Builder - Map review (app 1.2.7)
   The aerial with the map-draft shapes on top. The builder checks each draft shape and marks it
   Keep / Needs fixing / Delete, jumps to Claude Code's warnings with Go, and sends the decisions to Claude Code.
   The app never edits the SVG: Claude Code applies the decisions to a copy, as the playbook says.
   Reads  map_review/MAP_REVIEW.json (written by Claude Code, see BUILD_STATUS_FORMAT.md) and the SVG it names.
   Writes map_review/MAP_REVIEW_DECISIONS.json and one inbox item. */
(function () {
  'use strict';
  const INK = 'http://www.inkscape.org/namespaces/inkscape';
  const SHAPES = 'path,rect,circle,ellipse,polygon,polyline,line';
  const DEC = { keep: 'Keep', fix: 'Needs fixing', delete: 'Delete' };
  const M = { root: null, courseId: null, api: null, loading: false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inkAttr(el, name) { return el.getAttributeNS(INK, name) || el.getAttribute('inkscape:' + name) || ''; }
  function isLayer(el) { return el && el.tagName && el.tagName.toLowerCase() === 'g' && inkAttr(el, 'groupmode') === 'layer'; }
  function layerOf(el) { let p = el.parentNode; while (p && p.tagName) { if (isLayer(p)) return p; p = p.parentNode; } return null; }
  function layerName(g) { return g ? (inkAttr(g, 'label') || g.id || 'Layer') : 'No layer'; }
  function inDefs(el) { return !!el.closest('defs,clipPath,mask,pattern,marker,symbol'); }
  function key() { return 'mapReview:' + M.courseId + ':' + (M.svgRel || ''); }

  function html() { return '<div id="mrHost" class="mr-host"></div>'; }

  function mount(api) {
    M.api = api;
    const host = document.getElementById('mrHost');
    if (!host) return;
    const c = api.S.current;
    if (!c) { host.innerHTML = '<section class="panel"><h2>Map review</h2><p class="soft">Pick or start a course on the Start page first.</p></section>'; return; }
    if (c.demo) { host.innerHTML = '<section class="panel"><h2>Map review</h2><p class="soft">The sample course has no map draft. Open your own course to use this page.</p></section>'; return; }
    if (M.root && M.courseId === c.id) { host.appendChild(M.root); return; }
    M.courseId = c.id;
    build();
    host.appendChild(M.root);
    load();
  }

  function build() {
    const r = document.createElement('div');
    r.className = 'mr';
    r.innerHTML = '<aside class="mr-side" id="mrSide"></aside>' +
      '<div class="mr-main"><div class="mr-bar" id="mrBar"></div><div class="mr-stage" id="mrStage" tabindex="0"><div class="mr-msg soft">Loading the map draft…</div></div></div>';
    M.root = r;
    r.addEventListener('click', onClick);
    r.addEventListener('input', function (ev) {
      if (ev.target.id === 'mrNote' && M.sel) { setDec(M.sel, null, ev.target.value, true); }
    });
    r.addEventListener('change', function (ev) {
      const el = ev.target;
      if (el.dataset.mrLayer != null) { const L = M.layers[+el.dataset.mrLayer]; if (L) { L.shown = el.checked; L.g.style.display = el.checked ? 'inline' : 'none'; } }
      else if (el.id === 'mrShow') { M.show = el.value; restyle(); drawSide(); }
      else if (el.id === 'mrOutline') { M.outline = el.checked; M.svg.classList.toggle('mr-outline', M.outline); }
      else if (el.id === 'mrAerial') { M.aerialOpacity = +el.value; M.aerials.forEach(function (im) { im.style.opacity = M.aerialOpacity; }); }
    });
    const stage = r.querySelector('#mrStage');
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('keydown', onKey);
  }

  // ---------------- loading ----------------
  async function load() {
    if (M.loading) return;
    M.loading = true;
    const api = M.api, c = api.S.current;
    const stage = M.root.querySelector('#mrStage');
    stage.innerHTML = '<div class="mr-msg soft">Loading the map draft…</div>';
    M.side = M.root.querySelector('#mrSide');
    M.side.innerHTML = '';
    M.root.querySelector('#mrBar').innerHTML = '';
    try {
      const p = await api.permOf(c.handle, true);
      if (p !== 'granted') throw new Error('The app needs permission to read your course folder. Click Reload and allow it.');
      const cDir = await api.courseDir(c, false);
      M.cDir = cDir;
      let info = null;
      for (const rel of ['map_review/MAP_REVIEW.json', 'MAP_REVIEW.json']) {
        const f = await api.getByRel0(cDir, null, rel);
        if (f) { try { info = JSON.parse(await f.text()); M.infoRel = rel; } catch (e) { throw new Error(rel + ' could not be read (' + e.message + '). Ask Claude Code to write it again.'); } break; }
      }
      M.info = info || {};
      let svgFile = null;
      if (M.info.svg) {
        const rel = api.relFromAbs(cDir, null, M.info.svg).replace(/\\/g, '/');
        svgFile = await api.getByRel0(cDir, null, rel);
        if (svgFile) M.svgRel = rel;
      }
      if (!svgFile) { const t = await api.findTracingSvg(cDir); if (t) { svgFile = t.file; M.svgRel = t.rel; } }
      if (!svgFile) throw new Error('No tracing SVG in the course folder yet. The map draft is made at the start of Phase 3 (the existing map check).');
      M.plain = !M.infoRel || !M.info.svg || api.relFromAbs(cDir, null, M.info.svg).replace(/\\/g, '/') !== M.svgRel;
      M.gate = null;
      for (const rel of ['map_review/FINISH_CHECK.json', 'phase3/FINISH_CHECK.json']) { try { const gf = await api.getByRel0(cDir, null, rel); if (gf) { M.gate = JSON.parse(await gf.text()); M.gateRel = rel; break; } } catch (e) {} }
      M.svgFile = svgFile;
      M.svgSaved = svgFile.lastModified;
      await buildSvg(await svgFile.text(), cDir);
      fit();
      drawBar();
      drawSide();
    } catch (e) {
      stage.innerHTML = '<div class="mr-msg"><p>' + esc(e.message || e) + '</p><button type="button" class="btn" data-mr="reload">Reload</button></div>';
    }
    M.loading = false;
  }

  function ringsOfD(d) {
    const tok = String(d).match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [];
    const rings = []; let ring = null, i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
    const num = function () { return parseFloat(tok[i++]); }, add = function () { if (!ring) { ring = []; rings.push(ring); } ring.push([x, y]); };
    while (i < tok.length) {
      if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
      if (C === 'Z') { x = sx; y = sy; ring = null; continue; }
      if (i >= tok.length || /[a-zA-Z]/.test(tok[i])) { i++; continue; }
      if (C === 'M') { x = ox + num(); y = oy + num(); sx = x; sy = y; ring = null; add(); cmd = rel ? 'l' : 'L'; }
      else if (C === 'L' || C === 'T') { x = ox + num(); y = oy + num(); add(); }
      else if (C === 'H') { x = ox + num(); add(); } else if (C === 'V') { y = oy + num(); add(); }
      else if (C === 'C') { num(); num(); num(); num(); x = ox + num(); y = oy + num(); add(); }
      else if (C === 'S' || C === 'Q') { num(); num(); x = ox + num(); y = oy + num(); add(); }
      else if (C === 'A') { num(); num(); num(); num(); num(); x = ox + num(); y = oy + num(); add(); }
      else i++;
    }
    return rings.filter(function (r) { return r.length >= 3; });
  }
  function piecesOf(d) {   // rings inside an even number of others (even-odd) are separate pieces; holes don't count
    const rs = ringsOfD(d); if (rs.length < 2) return rs.length;
    const inside = function (p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { if (((poly[i][1] > p[1]) !== (poly[j][1] > p[1])) && (p[0] < (poly[j][0] - poly[i][0]) * (p[1] - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0])) c = !c; } return c; };
    const bb = rs.map(function (r) { let a = [1e18, 1e18, -1e18, -1e18]; r.forEach(function (q) { a[0] = Math.min(a[0], q[0]); a[1] = Math.min(a[1], q[1]); a[2] = Math.max(a[2], q[0]); a[3] = Math.max(a[3], q[1]); }); return a; });
    let n = 0;
    rs.forEach(function (r, k) { const q = r[0]; let depth = 0; rs.forEach(function (o, j) { if (j !== k && q[0] >= bb[j][0] && q[0] <= bb[j][2] && q[1] >= bb[j][1] && q[1] <= bb[j][3] && inside(q, o)) depth++; }); if (depth % 2 === 0) n++; });
    return n;
  }
  async function buildSvg(text, cDir) {
    const api = M.api;
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('The SVG could not be read: ' + M.svgRel);
    const base = M.svgRel.split('/').slice(0, -1).join('/');
    for (const im of Array.from(doc.getElementsByTagName('image'))) {
      const href = im.getAttribute('href') || im.getAttribute('xlink:href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || '';
      if (!href || /^data:/i.test(href)) continue;
      const rel = /^[A-Za-z]:[\\/]|^file:/i.test(href) ? api.relFromAbs(cDir, null, href.replace(/^file:\/\/\/?/i, '')) : api.joinRel(base, decodeURIComponent(href));
      let f = await api.getByRel0(cDir, null, rel.replace(/\\/g, '/'));
      if (!f) f = await api.findByName(cDir, null, String(href).split(/[\\/]/).pop());
      if (f) { im.setAttribute('href', URL.createObjectURL(f)); im.removeAttributeNS('http://www.w3.org/1999/xlink', 'href'); im.removeAttribute('xlink:href'); }
    }
    const svg = document.importNode(doc.documentElement, true);
    let vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    if (vb.length !== 4 || vb.some(isNaN)) vb = [0, 0, parseFloat(svg.getAttribute('width')) || 1000, parseFloat(svg.getAttribute('height')) || 1000];
    svg.removeAttribute('width'); svg.removeAttribute('height');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.classList.add('mr-svg');
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent =
      '.mr-ctx{pointer-events:none}' +
      '.mr-s{vector-effect:non-scaling-stroke;cursor:pointer;stroke-linejoin:round}' +
      '.mr-draft{stroke:#ffffff!important;stroke-width:1.6px!important;stroke-dasharray:6 4!important;fill-opacity:.5!important}' +
      '.mr-warn{stroke:#FF6BD6!important;stroke-width:2.2px!important;stroke-dasharray:6 3!important}' +
      '.mr-keep{stroke:#7FD49A!important;stroke-width:1.8px!important;stroke-dasharray:none!important;fill-opacity:.65!important}' +
      '.mr-fix{stroke:#E8CF8A!important;stroke-width:2.4px!important;stroke-dasharray:3 3!important;fill-opacity:.5!important}' +
      '.mr-delete{stroke:#F2A58E!important;stroke-width:1.6px!important;stroke-dasharray:1 4!important;fill-opacity:.08!important}' +
      '.mr-done{stroke:#7FD49A!important;stroke-width:1px!important;stroke-dasharray:none!important}' +
      '.mr-dim{opacity:.18}' +
      '.mr-outline .mr-s{fill-opacity:0!important}' +
      '.mr-sel{stroke:#8EC5F2!important;stroke-width:4px!important;stroke-dasharray:none!important}';
    svg.insertBefore(style, svg.firstChild);
    const stage = M.root.querySelector('#mrStage');
    stage.innerHTML = '';
    stage.appendChild(svg);
    M.svg = svg;
    M.vb0 = vb.slice();
    M.vb = vb.slice();

    // layers, aerial and the shapes to review
    const layers = Array.from(svg.querySelectorAll('g')).filter(isLayer);
    M.aerials = Array.from(svg.querySelectorAll('image'));
    M.aerials.forEach(function (im) { im.style.pointerEvents = 'none'; });
    M.aerialOpacity = 1;
    const sat = function (g) { return /satellite|imagery|aerial|overlay|photo/i.test(layerName(g)); };
    layers.forEach(function (g) { if (sat(g) || g.querySelector('image')) { g.style.display = 'inline'; } });
    const all = Array.from(svg.querySelectorAll(SHAPES)).filter(function (el) { return !inDefs(el) && !sat(layerOf(el)); });
    let list = [];
    const byId = {};
    all.forEach(function (el, i) { if (!el.id) el.id = 'mr_auto_' + i; byId[el.id] = el; });
    M.mode = 'file';
    const infoShapes = Array.isArray(M.info.shapes) ? M.info.shapes : [];
    if (infoShapes.length) {
      M.mode = 'json';
      infoShapes.forEach(function (s) { const el = s && s.id && byId[s.id]; if (el) list.push({ el: el, id: s.id, layer: s.layer || layerName(layerOf(el)), hole: s.hole, status: s.status || 'draft', cnote: s.note || '' }); });
      M.missing = infoShapes.length - list.length;
    } else {
      const draftLayers = layers.filter(function (g) { return /draft|osm|openstreetmap|fairwaymapper|map/i.test(layerName(g)); });
      const pool = draftLayers.length ? all.filter(function (el) { const L = layerOf(el); return draftLayers.some(function (d) { return d === L || d.contains(el); }); }) : all;
      if (draftLayers.length) M.mode = 'layers';
      list = pool.map(function (el) { return { el: el, id: el.id, layer: layerName(layerOf(el)), status: 'draft' }; });
    }
    M.items = list;
    // 1.3.101: SVG Jobs stops a path that holds several separate pieces (holes are fine). Count each path's pieces.
    M.multi = [];
    list.forEach(function (it) { try { const n = piecesOf(it.el.getAttribute('d') || ''); if (n > 1) M.multi.push({ id: it.id, layer: it.layer, n: n }); } catch (e) {} });
    M.byEl = new Map();
    list.forEach(function (it, i) { it.i = i; M.byEl.set(it.el, it); });
    all.forEach(function (el) { if (!M.byEl.has(el)) el.classList.add('mr-ctx'); });
    // make sure every layer holding a shape to review is visible
    list.forEach(function (it) { let p = it.el.parentNode; while (p && p !== svg) { if (p.style && p.style.display === 'none') p.style.display = 'inline'; p = p.parentNode; } });
    M.layers = layers.filter(function (g) { return !sat(g); }).map(function (g) {
      return { g: g, name: layerName(g), shown: g.style.display !== 'none' && !/display:\s*none/.test(g.getAttribute('style') || ''), n: list.filter(function (it) { return layerOf(it.el) === g; }).length };
    }).filter(function (L) { return L.n || L.g.querySelector(SHAPES); });
    // warnings from Claude Code
    M.warnings = (Array.isArray(M.info.warnings) ? M.info.warnings : []).filter(function (w) { return w && w.text; });
    const wIds = {};
    M.warnings.forEach(function (w) { if (w.id) wIds[w.id] = (wIds[w.id] || 0) + 1; });
    list.forEach(function (it) { it.warn = wIds[it.id] || 0; });
    // saved decisions
    M.dec = M.api.ls.get(key(), {}) || {};
    M.show = M.show || 'all';
    M.sel = null;
    svg.classList.toggle('mr-outline', !!M.outline);
    restyle();
  }

  // ---------------- state ----------------
  function decOf(it) { return M.dec[it.id] || null; }
  function done(it) { return /^(kept|done|applied)$/i.test(it.status || ''); }
  function checked(it) { const d = decOf(it); return done(it) || !!(d && d.d); }
  function setDec(it, d, note, quiet) {
    const cur = M.dec[it.id] || {};
    if (d !== null && d !== undefined) cur.d = d || undefined;
    if (note !== undefined) cur.note = note;
    if (!cur.d && !cur.note) delete M.dec[it.id]; else M.dec[it.id] = cur;
    M.api.ls.set(key(), M.dec);
    styleOne(it);
    if (!quiet) drawSide(); else drawProgress();
  }
  function styleOne(it) {
    const cl = it.el.classList;
    cl.remove('mr-draft', 'mr-keep', 'mr-fix', 'mr-delete', 'mr-done', 'mr-warn', 'mr-sel', 'mr-dim');
    cl.add('mr-s');
    // 1.3.80: a finished file (no Map review list from Claude Code for it) is shown as it is, solid like Inkscape, not as dashed drafts to check
    if (M.plain) { if (M.sel === it) cl.add('mr-sel'); return; }
    const d = decOf(it);
    if (d && d.d) cl.add('mr-' + d.d);
    else if (done(it)) cl.add('mr-done');
    else if (it.warn) cl.add('mr-warn');
    else cl.add('mr-draft');
    if (M.sel === it) cl.add('mr-sel');
    const vis = M.show === 'all' || (M.show === 'todo' && !checked(it)) || (M.show === 'warn' && it.warn) || (M.show === 'fix' && d && d.d === 'fix');
    if (!vis && M.sel !== it) cl.add('mr-dim');
  }
  function restyle() { (M.items || []).forEach(styleOne); }
  function counts() {
    const n = { all: M.items.length, keep: 0, fix: 0, delete: 0, done: 0, todo: 0 };
    M.items.forEach(function (it) { const d = decOf(it); if (d && d.d) n[d.d]++; else if (done(it)) n.done++; else n.todo++; });
    return n;
  }

  // ---------------- drawing the panels ----------------
  function drawBar() {
    const when = new Date(M.svgSaved).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    M.root.querySelector('#mrBar').innerHTML =
      '<span class="soft small" title="' + esc(M.svgRel) + '">' + esc(M.svgRel.split('/').pop()) + ' · saved ' + esc(when) + '</span>' +
      '<label class="small soft">Show <select id="mrShow">' +
      [['all', 'Everything'], ['todo', 'Still to check'], ['warn', 'Warnings'], ['fix', 'Needs fixing']].map(function (o) { return '<option value="' + o[0] + '"' + (M.show === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="small soft"><input type="checkbox" id="mrOutline"' + (M.outline ? ' checked' : '') + '> Outlines only (O)</label>' +
      (M.aerials.length ? '<label class="small soft">Aerial <input type="range" id="mrAerial" min="0" max="1" step="0.05" value="' + M.aerialOpacity + '"></label>' : '') +
      '<button type="button" class="btn small-btn" data-mr="zoomOut" title="Zoom out">−</button><button type="button" class="btn small-btn" data-mr="zoomIn" title="Zoom in">+</button>' +
      '<button type="button" class="btn small-btn" data-mr="fit" title="Whole course (A)">Fit</button>' +
      '<button type="button" class="btn small-btn" data-mr="reload" title="Read the file again">Reload</button>';
  }
  function drawProgress() {
    const el = M.root.querySelector('#mrProg');
    if (!el) return;
    const n = counts();
    const pct = n.all ? Math.round(100 * (n.all - n.todo) / n.all) : 0;
    el.innerHTML = '<div class="mr-progbar"><span style="width:' + pct + '%"></span></div>' +
      '<div class="small soft"><b>' + (n.all - n.todo) + ' of ' + n.all + '</b> checked · ' + n.keep + ' keep · ' + n.fix + ' fix · ' + n.delete + ' delete' + (n.done ? ' · ' + n.done + ' already done' : '') + '</div>';
  }
  function drawSide() {
    const side = M.root.querySelector('#mrSide');
    if (!M.items) return;
    const n = counts();
    const it = M.sel;
    if (M.plain) {
      // 1.3.89: the Reviewer for a finished file: approve it, or go to the Tracer to fix anything (it opens there with the file loaded)
      // 1.3.95: fixes go to Claude Code from here (the Tracer can't load a finished file reliably yet)
      const notes = M.items.filter(function (x) { const d = decOf(x); return d && (d.note || '').trim(); }).length;
      const appH = (M.multi && M.multi.length) ? '<section class="mr-card"><h2>The app\'s check</h2>' + M.multi.slice(0, 8).map(function (m) { return '<div class="small" style="margin:4px 0">✗ <b>' + esc(m.id) + '</b> (' + esc(m.layer) + ') is one path made of ' + m.n + ' separate pieces: SVG Jobs stops the job. Each piece must be its own path.</div>'; }).join('') + (M.multi.length > 8 ? '<div class="small mute">and ' + (M.multi.length - 8) + ' more</div>' : '') + '<div class="row"><button type="button" class="btn primary" data-mr="multiFix">Fix all: one path per piece</button></div></section>'
        : '<section class="mr-card"><h2>The app\'s check</h2><div class="small">✓ Every path is one piece (holes are fine).</div></section>';
      const gate = M.gate && Array.isArray(M.gate.checks) ? M.gate.checks : null, bad = gate ? gate.filter(function (g) { return !g.ok; }) : [];
      const gateH = '<section class="mr-card"><h2>Claude Code\'s checks</h2>' + (!gate ? '<p class="small" style="color:var(--gold)">Claude Code hasn\'t posted its checks for this file yet (map_review/FINISH_CHECK.json). Wait for them before you approve.</p>'
        : gate.map(function (g, gi) { return '<div class="row between small" style="margin:4px 0"><span>' + (g.ok ? '✓ ' : '✗ ') + esc(g.name || 'Check') + (g.ok ? '' : ': ' + esc(g.text || ((g.items || []).length + ' to fix'))) + '</span>' + (g.ok ? '' : '<span class="row" style="gap:4px">' + ((g.items || []).length ? '<button type="button" class="btn small-btn" data-mr="gateGo" data-g="' + gi + '">Show</button>' : '') + '<button type="button" class="btn small-btn primary" data-mr="gateFix" data-g="' + gi + '">Fix all</button></span>') + '</div>'; }).join('') +
          (bad.length > 1 ? '<div class="row"><button type="button" class="btn primary" data-mr="gateFixAll">Fix all ' + bad.length + ' problems</button></div>' : '')) + '</section>';
      let h2 = appH + gateH + '<section class="mr-card"><h2>Review the finished file</h2><p class="small soft">This is Claude Code\'s finished file, shown as it is. Look it over against the aerial (<b>O</b> outlines only, <b>A</b> whole course; drag to move, scroll to zoom).</p>' +
        (notes ? '<div class="row"><button type="button" class="btn primary" data-mr="approve">Send ' + notes + ' fix' + (notes > 1 ? 'es' : '') + ' to Claude Code</button></div><p class="small mute">Claude Code fixes only these spots, then shows you the file again.</p>'
          : '<div class="row"><button type="button" class="btn primary" data-mr="approve">Looks good: approve</button></div><p class="small mute">Something wrong? Click the shape and write what to fix.</p>') + '</section>';
      if (it) { const d = decOf(it) || {}; h2 += '<section class="mr-card mr-selcard"><div class="row between"><b>' + esc(it.layer) + (it.hole ? ' · hole ' + esc(it.hole) : '') + '</b><span class="mute small">' + esc(it.id) + '</span></div>' +
        '<textarea id="mrNote" rows="3" placeholder="What\'s wrong with this shape? (for example: rough missing here, follow the aerial edge)">' + esc(d.note || '') + '</textarea>' +
        '<div class="row"><button type="button" class="btn small-btn" data-mr="noteDone">Add this fix</button><button type="button" class="btn small-btn" data-mr="clear">Remove</button></div></section>'; }
      side.innerHTML = h2; return;
    }
    let h = '<section class="mr-card"><h2>Map review</h2><p class="small soft">' +
      (M.mode === 'json' ? 'Claude Code\'s map draft: check each dashed shape against the aerial.' : M.mode === 'layers' ? 'Shapes on the draft layers of your tracing file.' : 'No map draft list from Claude Code yet, so every shape in your tracing file is listed.') +
      ' Click a shape, then <b>Keep</b> (K), <b>Needs fixing</b> (F) or <b>Delete</b> (D). <b>N</b> jumps to the next one, <b>O</b> shows outlines only, <b>A</b> shows the whole course. Drag to move, scroll to zoom.</p>' +
      (M.info.source ? '<p class="small mute">Source: ' + esc(M.info.source) + '</p>' : '') +
      (M.missing ? '<p class="small" style="color:var(--gold)">' + M.missing + ' shape' + (M.missing > 1 ? 's' : '') + ' in Claude Code\'s list ' + (M.missing > 1 ? 'are' : 'is') + ' not in this SVG (the file may have changed). Ask Claude Code to refresh the map review.</p>' : '') +
      '<div id="mrProg"></div>' +
      '<div class="row"><button type="button" class="btn" data-mr="next">Next to check (N)</button>' +
      '<button type="button" class="btn primary" data-mr="send"' + (n.all - n.todo ? '' : ' disabled') + '>Send to Claude Code</button></div></section>';
    if (it) {
      const d = decOf(it) || {};
      const ws = M.warnings.filter(function (w) { return w.id === it.id; });
      h += '<section class="mr-card mr-selcard"><div class="row between"><b>' + esc(it.layer) + (it.hole ? ' · hole ' + esc(it.hole) : '') + '</b><span class="mute small">' + esc(it.id) + '</span></div>' +
        (done(it) ? '<div class="small" style="color:var(--green2)">Claude Code already applied this one.</div>' : '') +
        (it.cnote ? '<div class="small soft">Claude Code: ' + esc(it.cnote) + '</div>' : '') +
        ws.map(function (w) { return '<div class="small mr-w ' + esc(w.level || 'warn') + '">⚠ ' + esc(w.text) + '</div>'; }).join('') +
        '<div class="row mr-decs">' + Object.keys(DEC).map(function (k) { return '<button type="button" class="btn mr-dec ' + k + (d.d === k ? ' on' : '') + '" data-mr="dec" data-d="' + k + '">' + DEC[k] + '</button>'; }).join('') + '</div>' +
        '<textarea id="mrNote" rows="2" placeholder="What needs fixing? (for example: green is too small on the left side, follow the aerial edge)">' + esc(d.note || '') + '</textarea>' +
        '<div class="row"><button type="button" class="btn small-btn" data-mr="clear">Undo my choice</button><button type="button" class="btn small-btn" data-mr="prev">Back (B)</button>' +
        '<button type="button" class="btn small-btn" data-mr="keepLayer" title="Keep every shape on this layer that you haven\'t checked yet">Keep the rest of ' + esc(it.layer) + '</button><button type="button" class="btn small-btn" data-mr="keepAll" title="Keep every shape in the file that you haven\'t checked yet (your Needs fixing and Delete choices stay)">Keep all the rest</button></div></section>';
    }
    if (M.warnings.length) {
      h += '<section class="mr-card"><h3>Warnings from Claude Code (' + M.warnings.length + ')</h3><div class="mr-wlist">' +
        M.warnings.map(function (w, i) {
          const it2 = w.id && M.items.find(function (x) { return x.id === w.id; });
          const d2 = it2 && decOf(it2);
          return '<div class="mr-wrow' + (d2 && d2.d ? ' checked' : '') + '"><span class="small mr-w ' + esc(w.level || 'warn') + '">' + (d2 && d2.d ? '✓ ' : '') + esc(w.text) + '</span>' +
            ((it2 || Array.isArray(w.where)) ? '<button type="button" class="btn small-btn" data-mr="go" data-i="' + i + '">Go</button>' : '') + '</div>';
        }).join('') + '</div></section>';
    }
    h += '<section class="mr-card"><h3>Layers</h3>' + M.layers.map(function (L, i) {
      const todo = M.items.filter(function (x) { return layerOf(x.el) === L.g && !checked(x); }).length;
      return '<label class="mr-layer"><input type="checkbox" data-mr-layer="' + i + '"' + (L.shown ? ' checked' : '') + '> ' + esc(L.name) + (L.n ? ' <span class="mute small">' + (L.n - todo) + '/' + L.n + '</span>' : '') + '</label>';
    }).join('') + '</section>';
    h += '<p class="small mute">Nothing in your tracing file changes until Claude Code applies your choices (to a backed-up copy). Your choices are saved in this app as you go.</p>';
    side.innerHTML = h;
    drawProgress();
  }

  // ---------------- view: zoom and pan ----------------
  function applyVb() { M.svg.setAttribute('viewBox', M.vb.join(' ')); }
  function fit() { M.vb = M.vb0.slice(); applyVb(); }
  function toSvg(cx, cy) { const pt = M.svg.createSVGPoint(); pt.x = cx; pt.y = cy; return pt.matrixTransform(M.svg.getScreenCTM().inverse()); }
  function zoomAt(cx, cy, f) {
    const p = toSvg(cx, cy), vb = M.vb;
    const w = Math.max(M.vb0[2] / 400, Math.min(M.vb0[2] * 4, vb[2] * f)), k = w / vb[2];
    M.vb = [p.x - (p.x - vb[0]) * k, p.y - (p.y - vb[1]) * k, vb[2] * k, vb[3] * k];
    applyVb();
  }
  function zoomCenter(f) { const r = M.svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, f); }
  function onWheel(ev) { if (!M.svg) return; ev.preventDefault(); zoomAt(ev.clientX, ev.clientY, ev.deltaY > 0 ? 1.2 : 1 / 1.2); }
  function onDown(ev) {
    if (!M.svg) return;
    M.drag = { x: ev.clientX, y: ev.clientY, vb: M.vb.slice(), moved: false, target: ev.target, button: ev.button };
    M.root.querySelector('#mrStage').focus({ preventScroll: true });
  }
  function onMove(ev) {
    const d = M.drag;
    if (!d) return;
    const dx = ev.clientX - d.x, dy = ev.clientY - d.y;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
    d.moved = true;
    const a = M.svg.getScreenCTM().a;
    M.vb = [d.vb[0] - dx / a, d.vb[1] - dy / a, d.vb[2], d.vb[3]];
    applyVb();
  }
  function onUp() {
    const d = M.drag;
    M.drag = null;
    if (!d || d.moved || d.button !== 0) return;
    const it = d.target && M.byEl && M.byEl.get(d.target);
    select(it || null, false);
  }
  function bboxOf(el) {
    const b = el.getBBox(), m = M.svg.getScreenCTM().inverse().multiply(el.getScreenCTM());
    const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(function (q) { const p = M.svg.createSVGPoint(); p.x = q[0]; p.y = q[1]; return p.matrixTransform(m); });
    const xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    return { x: Math.min.apply(null, xs), y: Math.min.apply(null, ys), w: Math.max.apply(null, xs) - Math.min.apply(null, xs), h: Math.max.apply(null, ys) - Math.min.apply(null, ys) };
  }
  function zoomTo(b) {
    const minW = M.vb0[2] / 40, ar = M.vb0[3] / M.vb0[2];
    let w = Math.max(b.w * 3, b.h * 3 / ar, minW), h = w * ar;
    M.vb = [b.x + b.w / 2 - w / 2, b.y + b.h / 2 - h / 2, w, h];
    applyVb();
  }

  // ---------------- selection and actions ----------------
  function select(it, zoom) {
    const prev = M.sel;
    M.sel = it;
    if (prev) styleOne(prev);
    if (it) { styleOne(it); if (zoom) { try { zoomTo(bboxOf(it.el)); } catch (e) {} } }
    drawSide();
  }
  function nextTodo(dir) {
    const L = M.items.length;
    if (!L) return;
    let i = M.sel ? M.sel.i : -1;
    for (let k = 0; k < L; k++) {
      i = (i + dir + L) % L;
      const it = M.items[i];
      if (!checked(it)) { select(it, true); return; }
    }
    M.api.toast('Every shape is checked. Press Send to Claude Code when you\'re ready.');
  }
  function decide(d) {
    if (!M.sel) { M.api.toast('Click a shape first (or press N).'); return; }
    const it = M.sel;
    setDec(it, d);
    if (d === 'fix') { const t = document.getElementById('mrNote'); if (t) t.focus(); return; }
    nextTodo(1);
  }
  async function send() {
    const api = M.api, n = counts();
    if (n.todo && !confirm(n.todo + ' shape' + (n.todo > 1 ? 's are' : ' is') + ' not checked yet. They stay as drafts for now. Send what you have?')) return;
    const fixNoNote = M.items.filter(function (it) { const d = decOf(it); return d && d.d === 'fix' && !(d.note || '').trim(); });
    if (fixNoNote.length && !confirm(fixNoNote.length + ' "Needs fixing" shape' + (fixNoNote.length > 1 ? 's have' : ' has') + ' no note. Claude Code will compare ' + (fixNoNote.length > 1 ? 'them' : 'it') + ' with the aerial and show you a fix. Send anyway?')) return;
    try {
      const cur = await api.getByRel0(M.cDir, null, M.svgRel);
      const changed = cur && cur.lastModified !== M.svgSaved;
      const out = { svg: M.svgRel, svg_saved: new Date(M.svgSaved).toISOString(), sent: new Date().toISOString(), counts: n, decisions: {} };
      M.items.forEach(function (it) { const d = decOf(it); if (d && (d.d || d.note)) out.decisions[it.id] = { layer: it.layer, hole: it.hole, decision: d.d || 'note', note: d.note || '' }; });
      await api.writeFile(M.cDir, 'map_review/MAP_REVIEW_DECISIONS.json', new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
      const lines = M.items.filter(function (it) { const d = decOf(it); return d && (d.d === 'fix' || (d.note && d.d !== 'keep')); }).slice(0, 40).map(function (it) { const d = decOf(it); return '- ' + it.layer + (it.hole ? ' hole ' + it.hole : '') + ' (' + it.id + '): ' + (DEC[d.d] || 'note') + (d.note ? ': ' + d.note : ''); });
      const body = 'From my Map review in the app: ' + (n.all - n.todo) + ' of ' + n.all + ' shapes checked: keep ' + n.keep + ', needs fixing ' + n.fix + ', delete ' + n.delete + (n.todo ? ', ' + n.todo + ' still to check (leave them as drafts)' : '') + '.\n' +
        'All my choices, by shape id, are in map_review/MAP_REVIEW_DECISIONS.json for ' + M.svgRel + (changed ? ' (NOTE: the SVG was saved again after I loaded it; match the ids, and ask me if any are missing)' : '') + '.\n' +
        'Apply them to a backed-up copy of the SVG: kept shapes become normal shapes on their layers, deleted shapes are removed, and fix the "Needs fixing" ones from my notes and the aerial (show me before/after close-ups of those). Then run the layer-order check, update map_review/MAP_REVIEW.json (status of each shape) and keep the playbook rules for approved work.' +
        (lines.length ? '\nFixes and notes:\n' + lines.join('\n') : '');
      const k = await api.writeInbox('MAP REVIEW', body);
      api.toast('Sent to Claude Code (inbox item ' + k + ').');
    } catch (e) { api.toast('Could not send: ' + e.message); }
  }
  async function gateFix(list) {
    try {
      const body = 'From the Reviewer in the app (' + M.svgRel + '): fix all of these, by script, on a backed-up copy. Don\'t change anything else, don\'t rebuild and don\'t redraw my shapes:\n' +
        list.map(function (g) { return '- ' + (g.name || 'Check') + ': ' + (g.text || '') + ((g.items || []).length ? ' (' + (g.items || []).slice(0, 30).map(function (x) { return x.id || x; }).join(', ') + ((g.items || []).length > 30 ? ', …' : '') + ')' : ''); }).join('\n') +
        '\nThen run the finish gate again, write map_review/FINISH_CHECK.json and show me the file in the Reviewer.';
      const k = await M.api.writeInbox('FIX ALL FROM THE REVIEWER', body);
      M.api.toast('Sent to Claude Code (inbox item ' + k + '). The Reviewer shows the new checks when it\'s done.');
    } catch (e) { M.api.toast('Could not send: ' + e.message); }
  }
  async function approveFile() {
    const api = M.api;
    const noted = M.items.filter(function (x) { const d = decOf(x); return d && (d.note || '').trim(); });
    if (!confirm(noted.length ? 'Send your ' + noted.length + ' note' + (noted.length > 1 ? 's' : '') + ' to Claude Code? It fixes only those and shows you just those spots.' : 'Approve Claude Code\'s finished file as it is?')) return;
    try {
      const lines = noted.slice(0, 60).map(function (it) { return '- ' + it.layer + (it.hole ? ' hole ' + it.hole : '') + ' (' + it.id + '): ' + decOf(it).note.trim(); });
      const body = noted.length
        ? 'From my file view in the app (' + M.svgRel + '): I looked over your finished file. Fix only these shapes, on a backed-up copy, and show me before/after close-ups of just these spots. Everything else is approved as it is; don\'t change it:\n' + lines.join('\n')
        : 'From my file view in the app: I looked over your finished file (' + M.svgRel + ') and approve it as it is. This is my "Review the file once" step, done from the app: mark it done in BUILD_STATUS.json and carry on.';
      const k = await api.writeInbox(noted.length ? 'FILE REVIEW NOTES' : 'FILE REVIEW APPROVED', body);
      api.toast((noted.length ? 'Notes sent' : 'Approved') + ' (inbox item ' + k + ').');
    } catch (e) { api.toast('Could not send: ' + e.message); }
  }
  function onClick(ev) {
    const b = ev.target.closest('[data-mr]');
    if (!b) return;
    const a = b.dataset.mr;
    if (a === 'reload') { M.sel = null; load(); }
    else if (a === 'fit') fit();
    else if (a === 'zoomIn') zoomCenter(1 / 1.4);
    else if (a === 'zoomOut') zoomCenter(1.4);
    else if (a === 'next') nextTodo(1);
    else if (a === 'prev') nextTodo(-1);
    else if (a === 'dec') decide(b.dataset.d);
    else if (a === 'clear' && M.sel) { const it = M.sel; delete M.dec[it.id]; M.api.ls.set(key(), M.dec); styleOne(it); drawSide(); }
    else if (a === 'noteDone') { M.sel = null; restyle(); drawSide(); }
    else if (a === 'approve') { if (M.multi && M.multi.length && !confirm(M.multi.length + ' path(s) hold several separate pieces, and SVG Jobs will stop the job. Approve anyway?')) return; approveFile(); }
    else if (a === 'multiFix') { M.api.writeInbox('FIX ALL FROM THE REVIEWER', 'From the Reviewer in the app (' + M.svgRel + '): SVG Jobs stops any path that holds several separate pieces. Split every one of these into one <path> per piece (holes stay with their piece), by script, on a backed-up copy, keeping layer, colour and hole numbers. Change nothing else:\n' + M.multi.map(function (m) { return '- ' + m.id + ' (' + m.layer + '): ' + m.n + ' pieces'; }).join('\n') + '\nCheck EVERY path in the file the same way, not only these. Then remake _nosat from it, run the finish gate again and show me the file in the Reviewer.').then(function (k) { M.api.toast('Sent to Claude Code (inbox item ' + k + ').'); }).catch(function (e) { M.api.toast('Could not send: ' + e.message); }); }
    else if (a === 'gateGo') { const g = M.gate.checks[+b.dataset.g], ids = (g.items || []).map(function (x) { return x.id || x; }); M.gi = ((M.gi || 0) + 1) % Math.max(1, ids.length); const it = M.items.find(function (x) { return x.id === ids[M.gi]; }) || M.items.find(function (x) { return ids.indexOf(x.id) >= 0; }); if (it) { select(it, true); drawSide(); } else M.api.toast('Those shapes are not in this file.'); }
    else if (a === 'gateFix' || a === 'gateFixAll') { gateFix(a === 'gateFix' ? [M.gate.checks[+b.dataset.g]] : M.gate.checks.filter(function (g) { return !g.ok; })); }
    else if (a === 'toTracer') { if (M.api.goTrace) M.api.goTrace(M.sel ? M.sel.id : null); }
    else if (a === 'keepAll') {
      const list = M.items.filter(function (x) { return !checked(x); });
      if (!list.length) { M.api.toast('Nothing left to check.'); return; }
      if (!confirm('Keep all ' + list.length + ' unchecked shapes in the whole file? Your Needs fixing and Delete choices stay.')) return;
      list.forEach(function (x) { setDec(x, 'keep', undefined, true); });
      drawSide();
    }
    else if (a === 'keepLayer' && M.sel) {
      const L = layerOf(M.sel.el), list = M.items.filter(function (x) { return layerOf(x.el) === L && !checked(x); });
      if (!list.length) { M.api.toast('Nothing left to check on this layer.'); return; }
      if (!confirm('Keep all ' + list.length + ' unchecked shape' + (list.length > 1 ? 's' : '') + ' on ' + M.sel.layer + '? Only do this if you\'ve looked them over.')) return;
      list.forEach(function (x) { setDec(x, 'keep', undefined, true); });
      drawSide();
    }
    else if (a === 'go') {
      const w = M.warnings[+b.dataset.i];
      const it = w && w.id && M.items.find(function (x) { return x.id === w.id; });
      if (it) select(it, true);
      else if (w && Array.isArray(w.where)) { const s = M.vb0[2] / 40; zoomTo({ x: w.where[0] - s / 2, y: w.where[1] - s / 2, w: s, h: s }); }
    }
    else if (a === 'send') send();
  }
  function onKey(ev) {
    if (!M.root || !M.root.isConnected || !M.svg) return;
    const t = ev.target;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) { if (ev.key === 'Escape') t.blur(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = ev.key.toLowerCase();
    if (k === 'k') decide('keep');
    else if (k === 'f') decide('fix');
    else if (k === 'd' || k === 'delete') decide('delete');
    else if (k === 'n') nextTodo(1);
    else if (k === 'b') nextTodo(-1);
    else if (k === 'a') fit();
    else if (k === 'o') { M.outline = !M.outline; M.svg.classList.toggle('mr-outline', M.outline); const cb = document.getElementById('mrOutline'); if (cb) cb.checked = M.outline; }
    else if (k === 'u' && M.sel) { delete M.dec[M.sel.id]; M.api.ls.set(key(), M.dec); styleOne(M.sel); drawSide(); }
    else if (k === 'escape') select(null);
    else if (k === '+' || k === '=') zoomCenter(1 / 1.4);
    else if (k === '-') zoomCenter(1.4);
    else return;
    ev.preventDefault();
  }

  window.MapReview = { html: html, mount: mount };
})();
