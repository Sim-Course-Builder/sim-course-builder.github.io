/* GSPro Course Builder - Course Tracer (app 1.3.0)
   Our own tracing tool: draw the course as smooth shapes on free public maps, right in the app.
   - Map square: the course's own lidar square (calibration.json + course_config.json), or found by course name.
   - Maps: Esri World Imagery, USGS NAIP photo, USGS 3DEP lidar hillshade, requested in the square's own projection.
   - OpenStreetMap golf features come in as dashed drafts: Keep, fix or delete each one.
   - Check (SVG Jobs rules) with Go buttons; export an OPCD SVG (1 mm = 1 m, north up) to the course folder.
   Coordinates: SVG frame in metres, x = E - E0, y = S - (N - N0)  (E0, N0 = south-west corner of the square). */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  // OPCD V4 surface colours (the OPCD_v4.gpl palette). Load your own .gpl in the Course box to override.
  const SURF = [
    ['Green', '#BCE5A4', '1', 'smooth'], ['Fairway', '#43E561', '2', 'smooth'], ['Tee', '#A0E5B8', '3', 'sharp'], ['Bunker', '#E5E5AA', '4', 'smooth'],
    ['Semi Rough', '#36B74D', '5', 'smooth'], ['Rough', '#278438', '6', 'smooth'], ['Deep Rough', '#164B20', '7', 'smooth'], ['Concrete', '#BEBEBB', '8', 'sharp'],
    ['Lake', '#0000C0', '9', 'smooth'], ['Creek', '#00FFFF', '0', 'smooth'], ['Pinestraw', '#B84127', '', 'smooth'],
    ['Custom1', '#FCA328', '', 'sharp'], ['Custom2', '#BE02AA', '', 'sharp'], ['Custom3', '#FFFF00', '', 'sharp'], ['Custom4', '#FAA0BE', '', 'sharp'], ['Hole99', '#FF00CB', '', 'sharp']
  ];
  // export layer order, bottom to top (playbook layer-order rule)
  const ORDER = ['Deep Rough', 'Rough', 'Semi Rough', 'Pinestraw', 'Custom1', 'Custom2', 'Custom3', 'Custom4', 'Fairway', 'Green', 'Tee', 'Bunker', 'Lake', 'Creek', 'Concrete', 'Hole99'];
  const LAYER_NAME = { 'Rough': 'Surrounding Rough', 'Concrete': 'Cart Paths', 'Lake': 'Water', 'Creek': 'Creek' };
  const T = { st: null, root: null, api: null, courseId: null, photoUrls: {} };
  // hero features: marked while tracing, for the Phase 4 hero builds (never exported to the SVG Jobs file)
  const FKINDS = [['Bridge', 'line'], ['Wall', 'line'], ['Building', 'area'], ['Waterfall', 'line'], ['Shelter', 'area'], ['Fence', 'line'], ['Sign', 'pin'], ['Other', 'pin']];
  const FCOL = '#FF9F43';
  function isF(sh) { return sh && sh.surface === 'Feature'; }
  const P = function () { return T.st.proj; };

  // ---------------- small helpers ----------------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, attrs) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function uid() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function surf(name) { return SURF.find(function (s) { return s[0] === name; }) || SURF[0]; }
  function colorOf(name) { const p = T.st && T.st.palette; return (p && p[name]) || surf(name)[1]; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function toast(m) { if (T.api) T.api.toast(m); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // ---------------- UTM (WGS84) ----------------
  const A = 6378137, F = 1 / 298.257223563, K0 = 0.9996, E2 = F * (2 - F), EP2 = E2 / (1 - E2);
  function ll2utm(lat, lon, zone) {
    zone = zone || Math.floor((lon + 180) / 6) + 1;
    const phi = lat * Math.PI / 180, lam = lon * Math.PI / 180, lam0 = ((zone - 1) * 6 - 180 + 3) * Math.PI / 180;
    const N = A / Math.sqrt(1 - E2 * Math.sin(phi) ** 2), Tn = Math.tan(phi) ** 2, C = EP2 * Math.cos(phi) ** 2, Aa = Math.cos(phi) * (lam - lam0);
    const M = A * ((1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 ** 3 / 256) * phi - (3 * E2 / 8 + 3 * E2 * E2 / 32 + 45 * E2 ** 3 / 1024) * Math.sin(2 * phi) + (15 * E2 * E2 / 256 + 45 * E2 ** 3 / 1024) * Math.sin(4 * phi) - (35 * E2 ** 3 / 3072) * Math.sin(6 * phi));
    const x = K0 * N * (Aa + (1 - Tn + C) * Aa ** 3 / 6 + (5 - 18 * Tn + Tn * Tn + 72 * C - 58 * EP2) * Aa ** 5 / 120) + 500000;
    let y = K0 * (M + N * Math.tan(phi) * (Aa * Aa / 2 + (5 - Tn + 9 * C + 4 * C * C) * Aa ** 4 / 24 + (61 - 58 * Tn + Tn * Tn + 600 * C - 330 * EP2) * Aa ** 6 / 720));
    if (lat < 0) y += 10000000;
    return { e: x, n: y, zone: zone, south: lat < 0 };
  }
  function utm2ll(e, n, zone, south) {
    const x = e - 500000, y = south ? n - 10000000 : n, lam0 = ((zone - 1) * 6 - 180 + 3) * Math.PI / 180;
    const M = y / K0, mu = M / (A * (1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 ** 3 / 256)), e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
    const phi1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
    const N1 = A / Math.sqrt(1 - E2 * Math.sin(phi1) ** 2), T1 = Math.tan(phi1) ** 2, C1 = EP2 * Math.cos(phi1) ** 2, R1 = A * (1 - E2) / (1 - E2 * Math.sin(phi1) ** 2) ** 1.5, D = x / (N1 * K0);
    const lat = phi1 - (N1 * Math.tan(phi1) / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * EP2) * D ** 4 / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * EP2 - 3 * C1 * C1) * D ** 6 / 720);
    const lon = lam0 + (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * EP2 + 24 * T1 * T1) * D ** 5 / 120) / Math.cos(phi1);
    return { lat: lat * 180 / Math.PI, lon: lon * 180 / Math.PI };
  }
  function epsgZone(epsg) {   // 326zz / 327zz WGS84, 269zz NAD83 (north)
    const s = String(epsg);
    if (/^32[67]\d\d$/.test(s)) return { zone: +s.slice(3), south: s[2] === '7' };
    if (/^269\d\d$/.test(s)) return { zone: +s.slice(3), south: false };
    return null;
  }
  function sq() { return P().square; }
  function llToXY(lat, lon) { const s = sq(), z = epsgZone(s.epsg); const u = ll2utm(lat, lon, z.zone); return [u.e - s.e0, s.size - (u.n - s.n0)]; }
  function xyToLL(x, y) { const s = sq(), z = epsgZone(s.epsg); return utm2ll(s.e0 + x, s.n0 + (s.size - y), z.zone, z.south); }

  // ---------------- smooth curves ----------------
  // closed or open Catmull-Rom through the points; a corner point gets no handles (sharp)
  function segs(pts, corners, closed) {
    const n = pts.length, out = [];
    const get = function (i) { return closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; };
    const cor = function (i) { return closed ? !!corners[(i + n) % n] : (i <= 0 || i >= n - 1 || !!corners[i]); };
    const last = closed ? n : n - 1;
    // 1.3.72: BSpline mode (like Inkscape's BSpline tool): the curve is pulled towards each point instead of passing through it,
    // so it is always smooth and never bulges past your points. Corner points (C) are still hit exactly.
    if (T.st && T.st.proj && T.st.proj.curve === 'bspline' && n >= 3) {
      const ends = function (i) { const p = get(i); if (cor(i)) return p; const a = get(i - 1), b = get(i + 1); return [(a[0] + 4 * p[0] + b[0]) / 6, (a[1] + 4 * p[1] + b[1]) / 6]; };
      for (let i = 0; i < last; i++) {
        const p1 = get(i), p2 = get(i + 1);
        out.push([ends(i), [(2 * p1[0] + p2[0]) / 3, (2 * p1[1] + p2[1]) / 3], [(p1[0] + 2 * p2[0]) / 3, (p1[1] + 2 * p2[1]) / 3], ends(i + 1)]);
      }
      return out;
    }
    for (let i = 0; i < last; i++) {
      const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
      const k = 1 / 6;
      const c1 = cor(i) ? p1 : [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
      const c2 = cor(i + 1) ? p2 : [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
      out.push([p1, c1, c2, p2]);
    }
    return out;
  }
  // 1.3.87: holes (a rough around fairways, roads around city blocks) kept from an imported file, drawn and exported with even-odd fill
  function holesD(sh) { return (sh.holes || []).map(function (h) { return ' M' + h.map(function (q) { return q[0].toFixed(3) + ' ' + q[1].toFixed(3); }).join(' L') + ' Z'; }).join(''); }
  function pathD(sh) {
    const pts = sh.pts; if (!pts.length) return '';
    if (pts.length < 3 && sh.kind === 'area') return 'M' + pts.map(function (p) { return p[0].toFixed(3) + ' ' + p[1].toFixed(3); }).join(' L');
    const closed = sh.kind === 'area', ss = segs(pts, sh.corners || [], closed);
    let d = 'M' + f(ss.length ? ss[0][0] : pts[0]);
    ss.forEach(function (s) { d += ' C' + f(s[1]) + ' ' + f(s[2]) + ' ' + f(s[3]); });
    return d + (closed ? ' Z' : '');
    function f(p) { return p[0].toFixed(3) + ' ' + p[1].toFixed(3); }
  }
  // flatten to straight steps within tol metres of the curve
  function flatten(sh, tol) {
    tol = tol || 0.02;
    const pts = sh.pts, closed = sh.kind === 'area';
    if (pts.length < 2) return pts.slice();
    const ss0 = segs(pts, sh.corners || [], closed);
    const out = [(ss0.length ? ss0[0][0] : pts[0]).slice()];
    ss0.forEach(function (s) {
      const len = dist(s[0], s[1]) + dist(s[1], s[2]) + dist(s[2], s[3]);
      const n = Math.max(1, Math.min(400, Math.ceil(Math.sqrt(len / (8 * tol)) * 2)));
      for (let k = 1; k <= n; k++) {
        const t = k / n, m = 1 - t;
        out.push([m * m * m * s[0][0] + 3 * m * m * t * s[1][0] + 3 * m * t * t * s[2][0] + t * t * t * s[3][0], m * m * m * s[0][1] + 3 * m * m * t * s[1][1] + 3 * m * t * t * s[2][1] + t * t * t * s[3][1]]);
      }
    });
    if (closed) out.pop();
    return out;
  }
  // a cart path / creek centre line -> filled outline (offset both sides, round ends)
  function pathOutline(sh) {
    const c = flatten(sh, 0.05), w = (sh.width || 2.5) / 2, L = [], R = [];
    if (c.length < 2) return [];
    for (let i = 0; i < c.length; i++) {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      L.push([c[i][0] - dy * w, c[i][1] + dx * w]); R.push([c[i][0] + dy * w, c[i][1] - dx * w]);
    }
    const e = c[c.length - 1], e1 = c[c.length - 2], s0 = c[0], s1 = c[1];
    // L goes forward, round the end, R back, round the start
    return L.concat(capOrder(e, e1, w), R.reverse(), capOrder(s0, s1, w));
    function capOrder(p, q, w2) {
      let dx = p[0] - q[0], dy = p[1] - q[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const o = [], a0 = Math.atan2(dy, dx);
      for (let k = 1; k < 8; k++) { const a = a0 + Math.PI / 2 - Math.PI * k / 8; o.push([p[0] + Math.cos(a) * w2, p[1] + Math.sin(a) * w2]); }
      return o;
    }
  }
  function outline(sh) { return sh.kind === 'path' ? pathOutline(sh) : flatten(sh, 0.05); }
  function area(poly) { let a = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += (poly[j][0] + poly[i][0]) * (poly[j][1] - poly[i][1]); return Math.abs(a / 2); }
  function bbox(poly) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; poly.forEach(function (p) { if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1]; }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
  function segX(a, b, c, d) {
    const d1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), d2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    const d3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]), d4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }
  function selfCross(poly) {
    const n = poly.length;
    for (let i = 0; i < n; i++) {
      const a = poly[i], b = poly[(i + 1) % n];
      for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segX(a, b, poly[j], poly[(j + 1) % n])) return a; }
    }
    return null;
  }
  function inside(p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { if (((poly[i][1] > p[1]) !== (poly[j][1] > p[1])) && (p[0] < (poly[j][0] - poly[i][0]) * (p[1] - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0])) c = !c; } return c; }
  function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
  function polyGap(A1, B1) {   // 0 if they touch or overlap, else the closest distance (vertex to edge)
    if (inside(A1[0], B1) || inside(B1[0], A1)) return 0;
    let m = Infinity;
    for (let i = 0; i < A1.length; i++) { const a = A1[i], b = A1[(i + 1) % A1.length]; for (let j = 0; j < B1.length; j++) { const c = B1[j], d = B1[(j + 1) % B1.length]; if (segX(a, b, c, d)) return 0; } }
    const step = function (P1, Q) { for (let i = 0; i < P1.length; i += 2) for (let j = 0; j < Q.length; j++) { const v = segDist(P1[i], Q[j], Q[(j + 1) % Q.length]); if (v < m) m = v; } };
    step(A1, B1); step(B1, A1);
    return m;
  }
  function simplify(pts, tol) {   // Douglas-Peucker, open list
    if (pts.length < 3) return pts.slice();
    let mx = 0, idx = 0;
    for (let i = 1; i < pts.length - 1; i++) { const d = segDist(pts[i], pts[0], pts[pts.length - 1]); if (d > mx) { mx = d; idx = i; } }
    if (mx <= tol) return [pts[0], pts[pts.length - 1]];
    return simplify(pts.slice(0, idx + 1), tol).slice(0, -1).concat(simplify(pts.slice(idx), tol));
  }

  // ---------------- project state ----------------
  function blankProject() { return { v: 1, name: '', square: null, shapes: [], map: 'esri', palette: null }; }
  function key() { return 'tracer:' + (T.courseId || 'nocourse'); }
  function save(quiet) {
    T.snapVer = (T.snapVer || 0) + 1;
    try { localStorage.setItem(key(), JSON.stringify(T.st.proj)); T.st.dirty = true; } catch (e) { if (!quiet) toast('Could not autosave: ' + e.message); }
    // 1.3.29: once Check has run, keep it up to date after every change (no need to press Check again)
    if (T.st.checks && !T.inCheck) { clearTimeout(T.recheckT); T.recheckT = setTimeout(function () { runChecks(true); }, 700); }
  }
  function snapshot() { T.st.undo.push(JSON.stringify(T.st.proj.shapes)); if (T.st.undo.length > 200) T.st.undo.shift(); T.st.redo = []; }
  function undo() { if (!T.st.undo.length) return; T.st.redo.push(JSON.stringify(P().shapes)); P().shapes = JSON.parse(T.st.undo.pop()); T.st.sel = null; T.st.selPt = -1; save(); draw(); side(); }
  function redo() { if (!T.st.redo.length) return; T.st.undo.push(JSON.stringify(P().shapes)); P().shapes = JSON.parse(T.st.redo.pop()); T.st.sel = null; save(); draw(); side(); }
  function selShape() { return P().shapes.find(function (s) { return s.id === T.st.sel; }) || null; }

  // ---------------- mount ----------------
  function html() { return '<div id="trHost" class="tr-host"></div>'; }
  function mount(api) {
    T.api = api;
    const host = document.getElementById('trHost'); if (!host) return;
    const c = api.S.current, cid = c ? c.id : 'nocourse';
    if (T.root && T.courseId === cid) { host.appendChild(T.root); return; }
    T.courseId = cid;
    let proj = null; try { proj = JSON.parse(localStorage.getItem(key()) || 'null'); } catch (e) {}
    T.st = { proj: proj || blankProject(), tool: 'select', surface: 'Green', fkind: 'Bridge', sel: null, selPt: -1, draft: null, undo: [], redo: [], vb: null, mapOn: true, checks: null, showChecks: false };
    if (!T.st.proj.name && c && c.name) T.st.proj.name = c.name;
    // 1.3.96: the finished file is checked in the Reviewer, not here: if it was loaded into the Tracer before, put your own tracing back
    if (T.st.proj.myTracing && !T.st.proj.reviewAligned) { const pj = T.st.proj; pj.shapes = pj.shapes.filter(isF).concat(pj.myTracing); delete pj.myTracing; delete pj.reviewFile; delete pj.reviewAt; try { localStorage.setItem(key(), JSON.stringify(pj)); } catch (e) {} }
    build(); host.appendChild(T.root);
    // 1.3.34: a Check you already ran stays (and keeps itself up to date) after a reload
    if (T.st.proj.checkedAt) { T.st.checks = (T.st.proj.teeChecks || []).slice(); T.st.teeNote = T.st.proj.teeNote || ''; T.st.showChecks = true; }
    { const pj = T.st.proj, na = (pj.shapes || []).filter(function (x) { return x.teeOk; }).length; if (na && !(pj.teeChecks || []).length && /look off/.test(pj.teeNote || '')) T.st.teeNote = pj.teeNote = na + ' tee boxes accepted as drawn: Claude Code lines each one up with its flat pad on the terrain.'; }   // 1.3.97: no stale 'look off' after Accept all
    if (T.st.proj.square) { setupSvg(); fit(); } else showStart();
    side();
    if (T.st.proj.checkedAt && T.st.proj.square) setTimeout(function () { runChecks(true); }, 0);
    knownSends(c, cid);
    delete T.st.proj.boundary;   // 1.3.94: no course outline
    setTimeout(function () { const n = dropDupDrafts(); if (n) { draw(); side(); toast('Removed ' + n + ' duplicate drafts that sat on top of shapes you already kept. Your kept shapes are untouched.'); } }, 300);
  }
  // 1.3.40: remember sends made before this was saved in the project: the app's "tracing sent" mark, or the files in the course folder
  async function knownSends(c, cid) {
    const p = T.st.proj; let changed = false;
    if (!p.sentAt) { const ts = +(T.api.ls && T.api.ls.get('traceSent:' + cid, 0)) || 0; if (ts) { p.sentAt = ts; changed = true; } }
    const feats = p.shapes.filter(isF);
    if (feats.length && !p.featSentAt) { const fs = +(T.api.ls && T.api.ls.get('featSent:' + cid, 0)) || 0; if (fs) { p.featSentAt = fs; p.featSig = featSig(); changed = true; } }
    if ((!p.sentAt || (feats.length && !p.featSentAt)) && c && !c.demo && c.handle) {
      try {
        if (await T.api.permOf(c.handle, false) === 'granted') {
          const cDir = await T.api.courseDir(c, false);
          const has = async function (rel) { try { return !!(await T.api.getByRel0(cDir, null, rel)); } catch (e) { return false; } };
          // 1.3.41: the message log is the surest record of what was sent
          let inbox = ''; try { inbox = (T.api.readText ? await T.api.readText(cDir, 'HELPER_INBOX.md') : '') || ''; } catch (e) {}
          if (!p.sentAt && (/TRACING FROM THE TRACER/.test(inbox) || await has('Inkscape/' + fileBase() + '_traced.svg'))) { p.sentAt = Date.now(); changed = true; }
          if (feats.length && !p.featSentAt && (/HERO FEATURES FROM THE TRACER/.test(inbox) || /Hero features I marked/.test(inbox) || await has('tracer/' + fileBase() + '_features.json'))) { p.featSentAt = Date.now(); p.featSig = featSig(); changed = true; }
        }
      } catch (e) { /* folder not open: leave it */ }
    }
    if (changed && T.st.proj === p) { save(true); side(); }
  }
  function build() {
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<aside class="tr-side" id="trSide"></aside><div class="tr-main"><div class="tr-bar" id="trBar"></div><div class="tr-stage" id="trStage" tabindex="0"></div><div class="tr-status small soft" id="trStatus"></div></div>';
    T.root = r;
    r.addEventListener('click', onClick);
    r.addEventListener('change', onChange);
    r.addEventListener('input', function (e) { const t = e.target; if (t.id === 'trCreekW') { const w = +t.value; P().shapes.forEach(function (x) { if (x.surface === 'Creek' && x.kind === 'path') x.width = w; }); draw(); const v = T.root.querySelector('#trCreekWV'); if (v) v.textContent = w + ' m'; } });
    const st = r.querySelector('#trStage');
    st.addEventListener('wheel', onWheel, { passive: false });
    st.addEventListener('pointerdown', onDown);
    st.addEventListener('dblclick', onDbl);
    st.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', function (e) { if (e.code === 'Space') T.space = false; });
  }

  // ---------------- start: choose the map square ----------------
  function showStart() {
    const st = T.root.querySelector('#trStage');
    st.innerHTML = '<div class="tr-start"><h2>Set up the map square</h2>' +
      '<p class="soft">The tracer needs the square of ground your course sits on (the same square as your terrain), so every shape lines up with the lidar and the game.</p>' +
      '<div class="tr-opt"><b>Use my course\'s lidar square</b> <span class="soft small">(best: reads calibration.json and course_config.json from your course folder)</span><br><button type="button" class="btn primary" data-tr="useCourse">Use my course square</button></div>' +
      '<div class="tr-opt"><b>Find the course by name</b> <span class="soft small">(a square centred on it; for a quick look or before you have lidar)</span><div class="row"><input id="trFind" placeholder="Course name and town, or lat, lon" style="min-width:280px" value="' + esc((function () { const c = T.api && T.api.S && T.api.S.current; return c && !c.demo ? [c.name, c.city].filter(Boolean).join(', ') : ''; })()) + '"> <input id="trSize" type="number" value="1500" min="300" max="6000" step="50" style="width:90px"> m <button type="button" class="btn" data-tr="find">Find</button></div><div id="trFindRes"></div></div>' +
      '<div class="tr-opt"><b>Open a saved tracer project</b> <span class="soft small">(.json)</span><br><input type="file" id="trOpen" accept=".json"></div>' +
      '</div>';
  }
  async function useCourse() {
    const api = T.api, c = api.S.current;
    if (!c || c.demo) { toast('Open your course on the Start page first.'); return; }
    try {
      if (await api.permOf(c.handle, true) !== 'granted') throw new Error('folder access was not allowed');
      const cDir = await api.courseDir(c, false);
      let cfgFile = null, cfgRel = '';
      for (const rel of ['course_config.json', 'toolkit/course_config.json', 'toolkit_work/course_config.json', 'OPCD_Claude_Toolkit/course_config.json']) { const f = await api.getByRel0(cDir, null, rel); if (f) { cfgFile = f; cfgRel = rel; break; } }
      if (!cfgFile) { cfgFile = await api.findByName(cDir, null, 'course_config.json'); cfgRel = 'course_config.json'; }
      if (!cfgFile) throw new Error(P() && P().shapes && P().shapes.length ? 'not ready yet. Claude Code makes it at the end of Phase 2 (lidar and terrain). Keep tracing: your shapes are saved. When Phase 2 is done, click Use my course square again, then Save and send.' : 'not ready yet (Claude Code makes it in Phase 2). Until then, use Find the course by name below: your course is already filled in.');
      const cfg = JSON.parse(await cfgFile.text());
      const base = cfgRel.split('/').slice(0, -1).join('/');
      const lidar = (cfg.lidar_dir || 'terrain').replace(/\\/g, '/');
      let calF = await api.getByRel0(cDir, null, api.joinRel(base, lidar + '/calibration.json'));
      if (!calF) calF = await api.findByName(cDir, null, 'calibration.json');
      if (!calF) throw new Error('not ready yet. Claude Code makes it with the terrain at the end of Phase 2. Keep tracing; when Phase 2 is done, click Use my course square again.');
      const cal = JSON.parse(await calF.text());
      const o = cal.unity_origin_SW_utm, size = +(cfg.terrain_size_m || cal.terrain_size_m), epsg = +(cfg.utm_epsg || cal.utm_epsg || cal.epsg);
      if (!o || !size) throw new Error('calibration.json has no unity_origin_SW_utm or terrain size.');
      if (!epsgZone(epsg)) throw new Error('The course\'s UTM zone (utm_epsg in course_config.json) is missing. Ask Claude Code to fill it in.');
      setSquare({ e0: +o[0], n0: +o[1], size: size, epsg: epsg, from: 'course lidar square' });
    } catch (e) { toast(/^not ready yet/.test(e.message) ? 'Your course\'s lidar square is ' + e.message : 'Course square: ' + e.message); }
  }
  async function find() {
    const q = (document.getElementById('trFind').value || '').trim(), size = +document.getElementById('trSize').value || 1500, out = document.getElementById('trFindRes');
    const m = q.match(/^\s*(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)\s*$/);
    if (m) { squareAtCourse(+m[1], +m[3], size, 'lat, lon'); return; }
    if (!q) return;
    out.innerHTML = '<span class="soft small">Searching…</span>';
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=8&q=' + encodeURIComponent(q));
      const js = await r.json();
      if (!js.length) { out.innerHTML = '<span class="small">Nothing found. Try the town name, or paste lat, lon.</span>'; return; }
      T.found = js;
      out.innerHTML = js.map(function (x, i) { return '<div><button type="button" class="btn small-btn" data-tr="pick" data-i="' + i + '">Use</button> <span class="small">' + esc(x.display_name) + '</span></div>'; }).join('') + '<div class="small mute">Search © OpenStreetMap contributors (Nominatim)</div>';
    } catch (e) { out.innerHTML = '<span class="small">Search failed (' + esc(e.message) + '). Paste lat, lon instead.</span>'; }
  }
  // 1.3.107: the square is centred on the golf course itself (the middle of its OpenStreetMap outline, or of its
  // fairways, greens and tees if it has no outline), whatever point the search gave and whatever size the square is
  async function courseCentre(lat, lon, bbHint) {
    const q = '[out:json][timeout:25];(way["leisure"="golf_course"](around:3000,' + lat + ',' + lon + ');relation["leisure"="golf_course"](around:3000,' + lat + ',' + lon + '););out bb;';
    const q2 = '[out:json][timeout:25];way["golf"~"^(fairway|green|tee)$"](around:1500,' + lat + ',' + lon + ');out bb;';
    const HOSTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
    const ask = async function (qq) {
      for (let h = 0; h < HOSTS.length; h++) {
        try {
          const ctl = window.AbortController ? new AbortController() : null; const tm = ctl ? setTimeout(function () { ctl.abort(); }, 20000) : 0;
          const r = await fetch(HOSTS[h], { method: 'POST', body: 'data=' + encodeURIComponent(qq), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl ? ctl.signal : undefined });
          if (tm) clearTimeout(tm);
          if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.elements)) return j.elements.filter(function (e) { return e.bounds; }); }
        } catch (e) {}
      }
      return null;
    };
    const fromBox = function (b) { const u1 = ll2utm(b.minlat, b.minlon), u2 = ll2utm(b.maxlat, b.maxlon); return { lat: (b.minlat + b.maxlat) / 2, lon: (b.minlon + b.maxlon) / 2, ext: Math.max(Math.abs(u2.e - u1.e), Math.abs(u2.n - u1.n)) }; };
    const u0 = ll2utm(lat, lon);
    const dist = function (b) { const c = ll2utm((b.minlat + b.maxlat) / 2, (b.minlon + b.maxlon) / 2); return Math.hypot(c.e - u0.e, c.n - u0.n); };
    let els = await ask(q);
    if (els && els.length) {
      const inside = els.filter(function (e) { const b = e.bounds; return lat >= b.minlat && lat <= b.maxlat && lon >= b.minlon && lon <= b.maxlon; });
      const pick = (inside.length ? inside : els).sort(function (a, b) { return dist(a.bounds) - dist(b.bounds); })[0];
      return Object.assign(fromBox(pick.bounds), { how: 'the golf course outline' });
    }
    // 1.3.108: OpenStreetMap's map servers are often busy; its search (Nominatim) also knows golf course outlines
    try {
      const d = 0.05, vb = [lon - d, lat + d, lon + d, lat - d].join(',');
      const ctl = window.AbortController ? new AbortController() : null; const tm = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : 0;
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=20&bounded=1&viewbox=' + vb + '&q=' + encodeURIComponent('golf course'), { signal: ctl ? ctl.signal : undefined });
      if (tm) clearTimeout(tm);
      const js = r.ok ? await r.json() : [];
      const g = (js || []).filter(function (x) { return x.type === 'golf_course' && x.boundingbox; }).map(function (x) { const bb = x.boundingbox.map(Number); return { minlat: bb[0], maxlat: bb[1], minlon: bb[2], maxlon: bb[3] }; });
      if (g.length) {
        const inside = g.filter(function (b) { return lat >= b.minlat && lat <= b.maxlat && lon >= b.minlon && lon <= b.maxlon; });
        const b = (inside.length ? inside : g).sort(function (a, c) { return dist(a) - dist(c); })[0];
        if (dist(b) < 5000 || inside.length) return Object.assign(fromBox(b), { how: 'the golf course outline' });
      }
    } catch (e) {}
    els = await ask(q2);
    if (els && els.length) {
      const b = { minlat: 90, minlon: 180, maxlat: -90, maxlon: -180 };
      els.forEach(function (e) { b.minlat = Math.min(b.minlat, e.bounds.minlat); b.minlon = Math.min(b.minlon, e.bounds.minlon); b.maxlat = Math.max(b.maxlat, e.bounds.maxlat); b.maxlon = Math.max(b.maxlon, e.bounds.maxlon); });
      return Object.assign(fromBox(b), { how: 'the course\'s fairways, greens and tees' });
    }
    if (bbHint) return Object.assign(fromBox(bbHint), { how: 'the search result\'s outline' });
    return null;
  }
  async function squareAtCourse(lat, lon, size, from, bbHint, keepIfNone) {
    status('Finding the middle of the golf course…');
    const tok = T.sqTok = (T.sqTok || 0) + 1;
    const c = await courseCentre(lat, lon, bbHint);
    if (tok !== T.sqTok) return;   // a newer search or Centre on course click has taken over
    if (!c && keepIfNone) { status('Couldn\'t find this golf course on OpenStreetMap (or its servers are busy), so the square wasn\'t moved. Try again in a minute, or use Map area and paste the lat, lon of the course\'s middle.'); return; }
    if (!c) { status('Couldn\'t find the golf course on OpenStreetMap near there, so the square is centred on the point you gave.'); squareAt(lat, lon, size, from); return; }
    let sz = size; const need = Math.ceil((c.ext + 200) / 50) * 50;
    if (need > sz) sz = need;
    const before = JSON.stringify(sq() || null);
    squareAt(c.lat, c.lon, sz, from);
    if (JSON.stringify(sq() || null) === before) { status(''); return; }
    status('Square centred on ' + c.how + (sz > size ? ', and made ' + sz + ' m so the whole course fits' : '') + '.');
  }
  async function recentre() {
    const s = sq(); if (!s) return;
    const c = xyToLL(s.size / 2, s.size / 2);
    await squareAtCourse(c.lat, c.lon, s.size, s.from || 'search', null, true);
  }
  function squareAt(lat, lon, size, from) {
    const u = ll2utm(lat, lon), epsg = (u.south ? 32700 : 32600) + u.zone;
    setSquare({ e0: Math.round(u.e - size / 2), n0: Math.round(u.n - size / 2), size: size, epsg: epsg, from: from });
  }
  function setSquare(s) {
    const old = P().square;
    if (P().shapes.length && old) {
      if (!confirm('Move your ' + P().shapes.length + ' shapes onto the new square? They stay on the same ground; anything outside the new square shows up in Check.')) return;
      snapshot();
      const zo = epsgZone(old.epsg), zn = epsgZone(s.epsg), same = old.epsg === s.epsg;
      const mv = function (q) {
        let E = old.e0 + q[0], N = old.n0 + old.size - q[1];
        if (!same && zo && zn) { const ll = utm2ll(E, N, zo.zone, zo.south); const u = ll2utm(ll.lat, ll.lon, zn.zone); E = u.e; N = u.n; }
        return [E - s.e0, s.size - (N - s.n0)];
      };
      P().shapes.forEach(function (sh) { sh.pts = sh.pts.map(mv); });
    }
    P().square = s; save(); setupSvg(); fit(); side();
    toast('Map square set: ' + s.size + ' m, EPSG ' + s.epsg + ' (' + s.from + ').');
  }

  // ---------------- maps ----------------
  const MAPS = {
    esri: { label: 'Aerial', note: 'Esri World Imagery (Esri, Maxar, Earthstar Geographics)', url: function (b, sr, w) { return 'https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/export?bbox=' + b + '&bboxSR=' + sr + '&imageSR=' + sr + '&size=' + w + ',' + w + '&format=jpg&transparent=false&f=image'; }, res: 0.3 },
    naip: { label: 'NAIP', note: 'USGS NAIP photo (US only, public domain)', url: function (b, sr, w) { return 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage?bbox=' + b + '&bboxSR=' + sr + '&imageSR=' + sr + '&size=' + w + ',' + w + '&format=jpgpng&f=image'; }, res: 0.6 },
    summer: { label: 'Summer', wayback: 'summer', note: 'Esri World Imagery Wayback: the newest summer photo of this place (shows the mown edges). Esri, Maxar, Earthstar Geographics and the GIS user community' },
    photo: { label: 'Photo', wayback: 'pick', hidden: true, note: 'Esri World Imagery Wayback: the dated photo you picked' },
    winter: { label: 'Winter', wayback: 'winter', note: 'Esri World Imagery Wayback: the newest winter photo of this place (leaves off: shows the ground under the trees, so you can tell mown grass from woods). Esri, Maxar, Earthstar Geographics and the GIS user community' },
    lidar: { label: 'Lidar', note: 'USGS 3DEP hillshade (US only, public domain)', url: function (b, sr, w) { return 'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=' + b + '&bboxSR=' + sr + '&imageSR=' + sr + '&size=' + w + ',' + w + '&format=jpg&renderingRule=' + encodeURIComponent('{"rasterFunction":"Hillshade Gray"}') + '&f=image'; }, res: 1 }
  };
  function mapTiles(kind) {
    if (MAPS[kind] && MAPS[kind].wayback) { const ss = seasonsReady() && P().seasons[MAPS[kind].wayback]; return ss ? wbTiles(kind) : mapTiles('esri'); }
    const s = sq(), m = MAPS[kind], n = Math.max(1, Math.ceil(s.size / (2000 * m.res))), t = s.size / n, px = Math.min(2000, Math.round(t / m.res));
    const out = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x0 = i * t, y0 = j * t, e0 = s.e0 + x0, n1 = s.n0 + s.size - y0, n0b = n1 - t;
      out.push({ x: x0, y: y0, w: t, url: m.url([e0, n0b, e0 + t, n1].map(function (v) { return v.toFixed(2); }).join(','), s.epsg, px) });
    }
    return out;
  }

  // 1.3.44: summer and winter photos from Esri's World Imagery Wayback (dated captures). Its tiles are Web Mercator,
  // so each 256 px tile is placed on the course square with its own exact corner fit (well under a metre over a tile).
  const WB_CONFIG = 'https://s3-us-west-2.amazonaws.com/config.maptiles.arcgis.com/waybackconfig.json';
  const WB_BASE = 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery';
  function tileXY(lat, lon, z) { const n = Math.pow(2, z), la = lat * Math.PI / 180; return [(lon + 180) / 360 * n, (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n]; }
  function tileLL(x, y, z) { const n = Math.pow(2, z); return { lon: x / n * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI }; }
  function wbZoom() { const s = sq(); return s.size > 3000 ? 17 : 18; }
  function wbTiles(kind) {
    const s = sq(), ss = P().seasons, it = ss && ss[MAPS[kind].wayback];
    if (!it) return [];
    const z = wbZoom(), corners = [xyToLL(0, 0), xyToLL(s.size, 0), xyToLL(0, s.size), xyToLL(s.size, s.size)].map(function (c) { return tileXY(c.lat, c.lon, z); });
    const x0 = Math.floor(Math.min.apply(null, corners.map(function (c) { return c[0]; }))), x1 = Math.floor(Math.max.apply(null, corners.map(function (c) { return c[0]; })));
    const y0 = Math.floor(Math.min.apply(null, corners.map(function (c) { return c[1]; }))), y1 = Math.floor(Math.max.apply(null, corners.map(function (c) { return c[1]; })));
    const out = [];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      const a = tileLL(x, y, z), b = tileLL(x + 1, y, z), c = tileLL(x, y + 1, z);
      const p0 = llToXY(a.lat, a.lon), p1 = llToXY(b.lat, b.lon), p2 = llToXY(c.lat, c.lon);
      out.push({ x: 0, y: 0, w: 256, tf: 'matrix(' + [(p1[0] - p0[0]) / 256, (p1[1] - p0[1]) / 256, (p2[0] - p0[0]) / 256, (p2[1] - p0[1]) / 256, p0[0], p0[1]].map(function (v) { return +v.toFixed(5); }).join(' ') + ')', url: WB_BASE + '/WMTS/1.0.0/default028mm/MapServer/tile/' + it.rel + '/' + z + '/' + y + '/' + x });
    }
    return out;
  }
  // 1.3.108: every archive request has a time limit, so a slow Esri server can't leave Summer/Winter stuck
  async function wbJson(url, ms) {
    const ctl = window.AbortController ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, ms || 15000) : 0;
    try { const r = await fetch(url, { signal: ctl ? ctl.signal : undefined }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    catch (e) { throw new Error(e && e.name === 'AbortError' ? 'timed out' : (e && e.message) || 'no connection'); }
    finally { if (tm) clearTimeout(tm); }
  }
  // walk the archive from newest to oldest, keeping only the versions where this spot's photo really changed, then read each photo's date
  async function findSeasons() {
    const s = sq(), c = xyToLL(s.size / 2, s.size / 2), z = 17, txy = tileXY(c.lat, c.lon, z), tx = Math.floor(txy[0]), ty = Math.floor(txy[1]);
    let cfg = null; try { const k = JSON.parse(localStorage.getItem('tracer-wb-config') || 'null'); if (k && Date.now() - k.t < 7 * 864e5) cfg = k.cfg; } catch (e) {}
    if (!cfg) { cfg = await wbJson(WB_CONFIG); try { localStorage.setItem('tracer-wb-config', JSON.stringify({ t: Date.now(), cfg: cfg })); } catch (e) {} }
    const list = Object.keys(cfg).map(function (k) { const it = cfg[k]; const m = String(it.itemTitle || '').match(/(\d{4}-\d{2}-\d{2})/); return { rel: +k, rd: m ? m[1] : '', meta: it.metadataLayerUrl }; }).filter(function (x) { return x.rd; }).sort(function (a, b) { return a.rd < b.rd ? 1 : -1; });
    const geo = encodeURIComponent(JSON.stringify({ x: c.lon, y: c.lat, spatialReference: { wkid: 4326 } }));
    const dateOf = async function (v) {
      const got = await Promise.all([5, 4, 6].map(async function (lid) {
        try {
          const q = await wbJson(v.meta + '/' + lid + '/query?f=json&where=1%3D1&outFields=SRC_DATE2,SRC_DATE,NICE_DESC&returnGeometry=false&spatialRel=esriSpatialRelIntersects&geometryType=esriGeometryPoint&inSR=4326&geometry=' + geo, 60000);
          const f = q && q.features && q.features[0] && q.features[0].attributes;
          if (f) { let d = f.SRC_DATE2 ? new Date(f.SRC_DATE2) : null; if (!d && f.SRC_DATE) { const sd = String(f.SRC_DATE); d = new Date(sd.slice(0, 4) + '-' + sd.slice(4, 6) + '-' + sd.slice(6, 8)); } if (d && !isNaN(d)) return d.toISOString().slice(0, 10); }
        } catch (e) {}
        return null;
      }));
      return got[0] || got[1] || got[2];
    };
    const mon = function (d) { return +d.slice(5, 7); };
    const isSu = function (d) { return mon(d) >= 5 && mon(d) <= 9; }, isWi = function (d) { return mon(d) === 12 || mon(d) <= 2; }, isWi2 = function (d) { return mon(d) === 11 || mon(d) === 3; };
    const dated = [], seen = {}, vers = []; let i = 0, calls = 0;
    while (i < list.length && calls < 45 && vers.length < 14) {
      calls++;
      let j = null; try { j = await wbJson(WB_BASE + '/MapServer/tilemap/' + list[i].rel + '/' + z + '/' + ty + '/' + tx, 10000); } catch (e) { i++; continue; }
      if (!j || !j.data || j.data[0] !== 1) { i++; continue; }
      const actual = j.select && j.select[0] ? +j.select[0] : list[i].rel;
      let k = list.findIndex(function (x) { return x.rel === actual; }); if (k < 0) k = i;
      if (!seen[list[k].rel]) { seen[list[k].rel] = 1; vers.push(list[k]); }
      i = Math.max(i, k) + 1;
    }
    if (!vers.length) throw new Error('no photos found');
    status('Reading the dates of ' + vers.length + ' photos of this place from Esri… (Esri\'s date server can be slow: up to a minute)');
    const ds = await Promise.all(vers.map(dateOf));
    vers.forEach(function (v, n) { const d = ds[n]; if (d && !dated.some(function (x) { return x.date === d; })) dated.push({ rel: v.rel, date: d }); });
    if (!dated.length) throw new Error('Esri\'s photo date server didn\'t answer');
    dated.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    const su = dated.find(function (v) { return isSu(v.date); }), wi = dated.find(function (v) { return isWi(v.date); }) || dated.find(function (v) { return isWi2(v.date); });
    P().seasons = { at: s.e0 + ',' + s.n0 + ',' + s.size, summer: su ? { rel: su.rel, date: su.date } : null, winter: wi ? { rel: wi.rel, date: wi.date } : null, found: dated.length, all: dated.map(function (v) { return { rel: v.rel, date: v.date }; }) };
    save(true);
    return P().seasons;
  }
  function seasonsReady() { const s = sq(), ss = P().seasons; return ss && ss.at === s.e0 + ',' + s.n0 + ',' + s.size; }
  async function showSeason(kind) {
    const tok = T.mapTok = (T.mapTok || 0) + 1;
    if (!seasonsReady()) {
      status('Finding the newest ' + MAPS[kind].label.toLowerCase() + ' photo of this place in Esri\'s photo archive… (about 10-20 seconds, once)');
      try { if (!T.wbP) T.wbP = findSeasons().finally(function () { T.wbP = null; }); await T.wbP; } catch (e) { status('Couldn\'t reach Esri\'s photo archive (' + e.message + '). Try again in a minute.'); return; }
      drawBar();
      if (tok !== T.mapTok) { status('Summer and Winter photos are ready.'); return; }   // another map was picked while this one was being looked up
    }
    const it = P().seasons[MAPS[kind].wayback];
    if (!it) { status('Esri has no ' + MAPS[kind].label.toLowerCase() + ' photo of this place (' + (P().seasons.found || 0) + ' dated photos found). Use Aerial or NAIP.'); return; }
    P().map = kind; T.st.mapOn = true; save(true); loadMap(); drawBar();
    status(MAPS[kind].label + ' photo from ' + it.date + '. ' + (kind === 'winter' ? 'Leaves off: mown grass under trees is rough; solid woods and brush are Deep Rough.' : 'Shows the mown edges best.'));
  }

  // ---------------- the drawing ----------------
  function setupSvg() {
    const s = sq(), st = T.root.querySelector('#trStage');
    st.innerHTML = '';
    const svg = el('svg', { class: 'tr-svg', preserveAspectRatio: 'xMidYMid meet', viewBox: '0 0 ' + s.size + ' ' + s.size });
    svg.innerHTML = '<rect x="0" y="0" width="' + s.size + '" height="' + s.size + '" fill="#1b2420"/>';
    T.gMap = el('g', { class: 'tr-map' }); T.gShapes = el('g', {}); T.gUi = el('g', {});
    const frame = el('rect', { x: 0, y: 0, width: s.size, height: s.size, fill: 'none', stroke: '#E8CF8A', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' });
    svg.appendChild(T.gMap); svg.appendChild(T.gShapes); svg.appendChild(frame); svg.appendChild(T.gUi);
    st.appendChild(svg);
    T.svg = svg;
    T.st.vb = [0, 0, s.size, s.size];
    loadMap();
    draw();
  }
  // 1.3.28: map pieces are kept (in memory while the app is open, and in the browser's cache between visits), so going to the dashboard and back doesn't download the map again
  const TILE_MEM = window.__trTileMem || (window.__trTileMem = new Map());
  const TILE_CACHE = 'tracer-tiles-v1';
  async function tileHref(url) {
    if (TILE_MEM.has(url)) return TILE_MEM.get(url);
    try {
      if (!window.caches) throw new Error('no cache');
      const c = await caches.open(TILE_CACHE);
      let r = await c.match(url);
      if (!r) {
        // 1.3.107: a busy server gets three tries before the piece is given up on
        for (let k = 0; k < 3; k++) {
          try { r = await fetch(url, { mode: 'cors' }); if (r.ok && /image/.test(r.headers.get('content-type') || '')) break; } catch (e) {}
          r = null; await new Promise(function (res) { setTimeout(res, 1500 * (k + 1)); });
        }
        if (!r) throw new Error('not an image');
        try { await c.put(url, r.clone()); trimTiles(c); } catch (e) {}
      }
      const u = URL.createObjectURL(await r.blob());
      TILE_MEM.set(url, u);
      return u;
    } catch (e) { return url; }
  }
  async function trimTiles(c) {
    try { const keys = await c.keys(); if (keys.length > 2500) for (let i = 0; i < keys.length - 2200; i++) await c.delete(keys[i]); } catch (e) {}
  }
  function loadMap() {
    if (!T.gMap) return;
    T.gMap.innerHTML = '';
    T.gMap.style.display = T.st.mapOn ? '' : 'none';
    const kind = P().map || 'esri';
    mapTiles(kind).forEach(function (t) {
      const im = el('image', { x: t.x, y: t.y, width: t.w, height: t.w, preserveAspectRatio: 'none' });
      if (t.tf) im.setAttribute('transform', t.tf);
      const hit = TILE_MEM.get(t.url);
      if (hit) im.setAttribute('href', hit); else tileHref(t.url).then(function (u) { im.setAttribute('href', u); });
      let tries = 0;
      im.addEventListener('error', function () { if (tries < 2) { tries++; setTimeout(function () { im.setAttribute('href', t.url + (t.url.indexOf('?') >= 0 ? '&' : '?') + '_r=' + tries); }, 3000 * tries); return; } status('A ' + MAPS[kind].label + ' map piece did not load (no picture for this place, or the server is busy). Click Reload map in the top bar in a minute.'); });
      T.gMap.appendChild(im);
    });
    T.gMapHi = el('g', {}); T.gMap.appendChild(T.gMapHi); T.hiSeen = {}; T.hiN = 0;
    hiMap();
  }
  // 1.3.109: when you zoom in (view under 800 m across), the photo's sharpest level (about 0.26 m a pixel, Esri's best)
  // is laid over the part you're looking at, so green, tee and bunker edges are as sharp as the photo allows
  const HI_Z = 19;
  function hiSrc(kind) {
    if (kind === 'esri') return function (z, x, y) { return 'https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/' + z + '/' + y + '/' + x; };
    const m = MAPS[kind], it = m && m.wayback && seasonsReady() && P().seasons[m.wayback];
    if (it) return function (z, x, y) { return WB_BASE + '/WMTS/1.0.0/default028mm/MapServer/tile/' + it.rel + '/' + z + '/' + y + '/' + x; };
    if (m && m.wayback) return hiSrc('esri');   // its photo isn't found yet, so the map shows Aerial: sharpen that
    return null;
  }
  function hiMap() {
    clearTimeout(T.hiT);
    T.hiT = setTimeout(function () {
      if (!T.gMapHi || !T.st.mapOn || !T.st.vb) return;
      const s = sq(), kind = P().map || 'esri', src = hiSrc(kind), vb = T.st.vb;
      if (!src || vb[2] > 800) return;
      // only where Esri really has this sharper level (elsewhere it sends grey 'no data' squares)
      const cc = xyToLL(Math.min(s.size, Math.max(0, vb[0] + vb[2] / 2)), Math.min(s.size, Math.max(0, vb[1] + vb[3] / 2))), ct = tileXY(cc.lat, cc.lon, HI_Z), cx = Math.floor(ct[0]), cy = Math.floor(ct[1]);
      const m = MAPS[kind], it = m && m.wayback && seasonsReady() ? P().seasons[m.wayback] : null;
      const key = kind + (it ? it.rel : '') + '/' + (cx >> 4) + '/' + (cy >> 4);
      T.hiOk = T.hiOk || {};
      if (T.hiOk[key] === undefined) {
        T.hiOk[key] = 'ask';
        const tmU = it ? WB_BASE + '/MapServer/tilemap/' + it.rel + '/' + HI_Z + '/' + cy + '/' + cx : 'https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tilemap/' + HI_Z + '/' + cy + '/' + cx + '/1/1';
        wbJson(tmU, 10000).then(function (j) { T.hiOk[key] = !!(j && j.data && j.data[0] === 1); if (T.hiOk[key]) hiMap(); }, function () { delete T.hiOk[key]; });
        return;
      }
      if (T.hiOk[key] !== true) return;
      if (T.hiN > 700) { T.gMapHi.innerHTML = ''; T.hiSeen = {}; T.hiN = 0; }
      const x0 = Math.max(0, vb[0] - 40), y0 = Math.max(0, vb[1] - 40), x1 = Math.min(s.size, vb[0] + vb[2] + 40), y1 = Math.min(s.size, vb[1] + vb[3] + 40);
      if (x1 <= x0 || y1 <= y0) return;
      const cs = [xyToLL(x0, y0), xyToLL(x1, y0), xyToLL(x0, y1), xyToLL(x1, y1)].map(function (c) { return tileXY(c.lat, c.lon, HI_Z); });
      const tx0 = Math.floor(Math.min.apply(null, cs.map(function (c) { return c[0]; }))), tx1 = Math.floor(Math.max.apply(null, cs.map(function (c) { return c[0]; })));
      const ty0 = Math.floor(Math.min.apply(null, cs.map(function (c) { return c[1]; }))), ty1 = Math.floor(Math.max.apply(null, cs.map(function (c) { return c[1]; })));
      for (let x = tx0; x <= tx1; x++) for (let y = ty0; y <= ty1; y++) {
        const url = src(HI_Z, x, y); if (T.hiSeen[url]) continue; T.hiSeen[url] = 1; T.hiN++;
        const a = tileLL(x, y, HI_Z), b = tileLL(x + 1, y, HI_Z), c = tileLL(x, y + 1, HI_Z);
        const p0 = llToXY(a.lat, a.lon), p1 = llToXY(b.lat, b.lon), p2 = llToXY(c.lat, c.lon);
        const im = el('image', { x: 0, y: 0, width: 256, height: 256, preserveAspectRatio: 'none', transform: 'matrix(' + [(p1[0] - p0[0]) / 256, (p1[1] - p0[1]) / 256, (p2[0] - p0[0]) / 256, (p2[1] - p0[1]) / 256, p0[0], p0[1]].map(function (v) { return +v.toFixed(5); }).join(' ') + ')' });
        im.style.opacity = 0;   // shown once it has loaded, so a missing piece never covers the photo underneath
        im.addEventListener('load', function () { im.style.opacity = 1; });
        im.addEventListener('error', function () { im.remove(); });
        const hit = TILE_MEM.get(url);
        if (hit) im.setAttribute('href', hit); else tileHref(url).then(function (u) { im.setAttribute('href', u); });
        T.gMapHi.appendChild(im);
      }
    }, 250);
  }
  function draw() {
    if (!T.gShapes) return;
    const g = T.gShapes; g.innerHTML = '';
    const sel = T.st.sel;
    ORDER.concat(SURF.map(function (s) { return s[0]; })).filter(function (v, i, a) { return a.indexOf(v) === i; }).forEach(function (name) {
      if ((P().hidden || {})[name]) return;   // 1.3.58: layer switched off with its eye
      P().shapes.filter(function (s) { return s.surface === name; }).forEach(function (s) {
        const col = colorOf(s.surface);
        let e;
        if (s.kind === 'path') e = el('path', { d: pathD(s), fill: 'none', stroke: col, 'stroke-width': s.width || 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': 0.85 });
        else e = el('path', { d: pathD(s) + holesD(s), 'fill-rule': 'evenodd', fill: col, 'fill-opacity': T.st.outlines ? 0 : (s.draft ? Math.min(0.6, opa()) : opa()), stroke: s.draft ? '#ffffff' : col, 'stroke-width': s.draft ? 1.6 : 1.2, 'vector-effect': 'non-scaling-stroke' });
        if (s.draft && s.kind !== 'path') e.setAttribute('stroke-dasharray', '6 4');
        if (s.draft && s.kind === 'path') e.setAttribute('stroke-dasharray', (s.width || 2.5) * 1.5 + ' ' + (s.width || 2.5));
        e.dataset.id = s.id;
        if (T.st.only && s.surface !== T.st.only) { e.setAttribute('opacity', '0.5'); e.setAttribute('pointer-events', 'none'); }
        e.setAttribute('class', 'tr-shape' + (s.id === sel ? ' sel' : ''));
        g.appendChild(e);
      });
    });
    // 1.3.94: no course outline at all
    (P().holes || []).forEach(function (h) {
      if (h.pts.length < 1) return;
      if (h.pts.length > 1) g.appendChild(el('path', { d: 'M' + h.pts.map(function (q) { return q[0] + ',' + q[1]; }).join(' L'), fill: 'none', stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-opacity': 0.7, 'stroke-dasharray': '2 5', 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' }));
      const c = h.pts[0], tx = el('text', { x: c[0], y: c[1], 'font-size': pxToM(15), fill: '#ffe680', stroke: '#000', 'stroke-width': pxToM(3), 'paint-order': 'stroke', 'pointer-events': 'none', 'font-weight': 800, 'text-anchor': 'middle' });
      tx.textContent = String(h.ref); g.appendChild(tx);
    });
    P().shapes.filter(isF).forEach(function (f) {
      const sel1 = f.id === sel, lab = (f.name || f.fkind || 'Feature');
      let e;
      if (f.kind === 'pin' || f.pts.length < 2) { e = el('circle', { cx: f.pts[0][0], cy: f.pts[0][1], r: pxToM(7), fill: FCOL, stroke: '#fff', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }); }
      else e = el('path', { d: pathD(f), fill: f.kind === 'area' ? FCOL : 'none', 'fill-opacity': 0.25, stroke: FCOL, 'stroke-width': f.kind === 'area' ? 2 : 4, 'stroke-dasharray': '8 4', 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' });
      e.dataset.id = f.id; e.setAttribute('class', 'tr-shape tr-feat' + (sel1 ? ' sel' : ''));
      g.appendChild(e);
      const c = f.pts[0], t = el('text', { x: c[0] + pxToM(10), y: c[1] - pxToM(8), 'font-size': pxToM(13), fill: '#fff', stroke: '#000', 'stroke-width': pxToM(3), 'paint-order': 'stroke', 'pointer-events': 'none', 'font-weight': 700 });
      t.textContent = '★ ' + lab; g.appendChild(t);
    });
    drawUi();
  }
  function drawUi() {
    const g = T.gUi; if (!g) return; g.innerHTML = '';
    const sh = selShape(), r = pxToM(5);
    if (T.st.traceLine && T.st.traceLine.length > 1) g.appendChild(el('path', { d: 'M' + T.st.traceLine.map(function (p) { return p[0].toFixed(2) + ' ' + p[1].toFixed(2); }).join(' L'), fill: 'none', stroke: '#FFE066', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' }));
    if (T.st.tool === 'push' && T.st.brushAt && !T.st.traceLine) g.appendChild(el('circle', { cx: T.st.brushAt[0], cy: T.st.brushAt[1], r: brushR(), fill: 'rgba(255,255,255,0.06)', stroke: '#fff', 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' }));
    if (sh) {
      const halo = el('path', { d: pathD(sh), fill: 'none', stroke: '#8EC5F2', 'stroke-width': 2.5, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' });
      g.appendChild(halo);
      sh.pts.forEach(function (p, i) {
        const corner = sh.corners && sh.corners[i];
        const h = corner ? el('rect', { x: p[0] - r, y: p[1] - r, width: 2 * r, height: 2 * r }) : el('circle', { cx: p[0], cy: p[1], r: r });
        h.setAttribute('class', 'tr-pt' + (i === T.st.selPt ? ' on' : '')); h.dataset.pt = i;
        g.appendChild(h);
      });
    }
    const d = T.st.draft;
    if (d && d.pts.length) {
      // 1.3.53: an area is drawn as an open line (like Inkscape) until you close it on the first point or press Enter
      // 1.3.71: the placed points are drawn as they will be; the stretch to the mouse is a plain straight line, so the preview never hooks or overshoots
      const tpts = d.pts.slice(), sharpD = true;   // 1.3.76: every surface draws straight lines between your clicks while you draw (like Inkscape's pen); smooth surfaces are smoothed once you close or finish the shape
      const tmp = { pts: tpts, corners: tpts.map(function () { return sharpD; }), kind: d.kind === 'feature' || d.kind === 'area' ? 'line' : d.kind, width: d.width };
      g.appendChild(el('path', { d: pathD(tmp), fill: d.kind === 'path' || d.kind === 'area' ? 'none' : colorOf(d.surface), 'fill-opacity': 0.3, stroke: d.kind === 'path' ? colorOf(d.surface) : '#ffffff', 'stroke-width': d.kind === 'path' ? (d.width || 2.5) : 1.5, 'vector-effect': d.kind === 'path' ? '' : 'non-scaling-stroke', 'pointer-events': 'none', 'stroke-opacity': 0.8 }));
      if (T.st.hover && d.pts.length) { const a = d.pts[d.pts.length - 1], hv = T.st.hover; g.appendChild(el('line', { x1: a[0], y1: a[1], x2: hv[0], y2: hv[1], stroke: d.kind === 'path' ? colorOf(d.surface) : '#ffffff', 'stroke-width': d.kind === 'path' ? (d.width || 2.5) : 1.5, 'stroke-opacity': 0.8, 'stroke-dasharray': d.kind === 'path' ? '' : '4 3', 'stroke-linecap': 'round', 'vector-effect': d.kind === 'path' ? '' : 'non-scaling-stroke', 'pointer-events': 'none' })); }
      d.pts.forEach(function (p) { g.appendChild(el('circle', { cx: p[0], cy: p[1], r: r * 0.8, class: 'tr-pt draft', 'pointer-events': 'none' })); });
      if (d.kind === 'area' && d.pts.length >= 3) { const f = d.pts[0], near = T.st.hover && dist(T.st.hover, f) < pxToM(12); g.appendChild(el('circle', { cx: f[0], cy: f[1], r: r * (near ? 2 : 1.4), fill: near ? '#6fd08c' : 'none', stroke: '#6fd08c', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' })); }
    }
    draftBar();
    if (T.st.snapAt) { const q = T.st.snapAt, rr = pxToM(6); g.appendChild(el('path', { d: 'M' + (q[0] - rr) + ' ' + q[1] + ' L' + q[0] + ' ' + (q[1] - rr) + ' L' + (q[0] + rr) + ' ' + q[1] + ' L' + q[0] + ' ' + (q[1] + rr) + ' Z', fill: 'none', stroke: '#FF6BD6', 'stroke-width': 2.5, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' })); }
    if (T.st.flash) { const b = T.st.flash; g.appendChild(el('circle', { cx: b[0], cy: b[1], r: pxToM(18), fill: 'none', stroke: '#FF6BD6', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' })); }
  }
  // 1.3.53: while drawing, two buttons on the map: take back the last point, or finish
  function draftBar() {
    const st = T.root && T.root.querySelector('#trStage'); if (!st) return;
    let b = st.querySelector('.tr-draftbar');
    const d = T.st.draft;
    if (!d || !d.pts.length || d.kind === 'feature' && !d.pts.length) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.className = 'tr-draftbar'; st.appendChild(b); }
    const html = '<button type="button" class="btn small-btn" data-tr="undoPt">Undo last point (Backspace)</button>' + (d.pts.length >= (d.kind === 'area' ? 3 : 2) ? '<button type="button" class="btn small-btn primary" data-tr="finishDraft">' + (d.kind === 'area' ? 'Close and finish (Enter)' : 'Finish (Enter)') + '</button>' : '') + '<button type="button" class="btn small-btn" data-tr="cancelDraft">Cancel (Esc)</button>';
    if (b.innerHTML !== html) b.innerHTML = html;   // only when it changes, so a click isn't lost to a redraw
  }
  // 1.3.63: shapes are solid like Inkscape by default; the Opacity slider lets the aerial show through when you want it
  function opa() { const v = P().opacity; return v == null ? 1 : +v; }
  function pxToM(px) { if (!T.svg) return 1; const m = T.svg.getScreenCTM(); return m ? px / m.a : px; }
  function status(t) { const s = T.root && T.root.querySelector('#trStatus'); if (s) s.textContent = t; }

  // ---------------- view ----------------
  function applyVb() { if (T.svg) { T.svg.setAttribute('viewBox', T.st.vb.join(' ')); drawUi(); hiMap(); } }
  function fit() { const s = sq(); if (!s) return; T.st.vb = [-s.size * 0.02, -s.size * 0.02, s.size * 1.04, s.size * 1.04]; applyVb(); }
  function toM(cx, cy) { const pt = T.svg.createSVGPoint(); pt.x = cx; pt.y = cy; const p = pt.matrixTransform(T.svg.getScreenCTM().inverse()); return [p.x, p.y]; }
  function zoomAt(cx, cy, f) { const p = toM(cx, cy), v = T.st.vb, s = sq(); const w = Math.max(5, Math.min(s.size * 3, v[2] * f)), k = w / v[2]; T.st.vb = [p[0] - (p[0] - v[0]) * k, p[1] - (p[1] - v[1]) * k, v[2] * k, v[3] * k]; applyVb(); }
  function zoomTo(b) { const s = sq(); const w = Math.max(b.w * 2.2, b.h * 2.2, 25); T.st.vb = [b.x + b.w / 2 - w / 2, b.y + b.h / 2 - w / 2, w, w]; applyVb(); }
  function onWheel(e) { if (!T.svg) return; e.preventDefault(); if (e.shiftKey && T.st.tool === 'push') { T.st.brushPx = Math.max(10, Math.min(300, (T.st.brushPx || 45) * (e.deltaY > 0 ? 0.85 : 1.18))); T.st.brushAt = toM(e.clientX, e.clientY); drawUi(); status('Brush ' + (brushR() * 2).toFixed(1) + ' m across.'); return; } const r = T.svg.getBoundingClientRect(); zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 1.2 : 1 / 1.2); }

  // ---------------- mouse ----------------
  function onDown(e) {
    if (!T.svg) return;
    if (e.target.closest && e.target.closest('.tr-draftbar')) return;   // the draw buttons on the map aren't map clicks
    T.root.querySelector('#trStage').focus({ preventScroll: true });
    const m = toM(e.clientX, e.clientY);
    const pan = e.button === 1 || e.button === 2 || T.space || T.st.tool === 'hand';
    if (pan) { T.drag = { kind: 'pan', x: e.clientX, y: e.clientY, vb: T.st.vb.slice() }; return; }
    if (e.button !== 0) return;
    // 1.3.27: a hero feature is one click where it is (a pin). Hold Shift and click along or around it to outline it instead.
    if (T.st.tool === 'feature' && !e.shiftKey && !(T.st.draft && T.st.draft.pts.length)) { T.st.draft = { surface: 'Feature', kind: 'feature', pts: [m] }; finishDraft(); return; }
    // 1.3.70: while drawing, a click adds a point but a drag moves the map (so moving around never adds stray points)
    if (T.st.tool === 'draw' || T.st.tool === 'path' || T.st.tool === 'feature') { const sp = T.st.tool === 'draw' ? snapPt(m, null, e, T.st.surface) : { p: m, hit: null }; T.drag = { kind: 'pan', x: e.clientX, y: e.clientY, vb: T.st.vb.slice(), addAt: sp.p, snapHit: sp.hit }; return; }
    if (T.st.tool === 'wand') { wandFill(e).catch(function (er) { status('Fill hit a problem: ' + (er && er.message)); }); return; }
    if (T.st.tool === 'push') {   // 1.3.113: Push brush
      let ps = selShape();
      const hitEl = e.target.closest && e.target.closest('.tr-shape');
      if ((!ps || ps.kind === 'path' || isF(ps)) && hitEl) { T.st.sel = hitEl.dataset.id; T.st.selPt = -1; ps = selShape(); draw(); side(); }
      // 1.3.116: the line follows the cross. Start on the selected shape's edge and the stroke redraws that stretch of
      // edge (end back on the edge); start away from any shape and the stroke draws a new shape (let go to close it).
      // Starting inside a shape still paints the circle's area onto it (Alt erases).
      if (!e.altKey) {
        const es = ps && ps.kind !== 'path' && !isF(ps) ? flatten(ps, 0.05) : null;
        let ed = Infinity; if (es) for (let i = 0; i < es.length; i++) ed = Math.min(ed, segDist(m, es[i], es[(i + 1) % es.length]));
        const nearEdge = es && ed < pxToM(12), onShape = hitEl || (es && inside(m, es));
        if (false && (nearEdge || !onShape)) {   // 1.3.124: tracing lines removed: the brush only paints   // 1.3.123: a plain drag always traces on the cross; Shift paints the circle onto a shape
           if (nearEdge) snapshot(); T.drag = { kind: 'trace', line: [m], reshape: !!nearEdge }; T.st.traceLine = T.drag.line; drawUi(); return; }
      }
      let isNew = false;
      if (ps && !hitEl && !e.altKey && ps.kind !== 'path' && !isF(ps)) { const o = flatten(ps, 0.05); let dd = Infinity; for (let i = 0; i < o.length; i++) dd = Math.min(dd, segDist(m, o[i], o[(i + 1) % o.length])); if (!inside(m, o) && dd > brushR() * 1.5) ps = null; }
      if (!ps || ps.kind === 'path' || isF(ps) || ps.draft) {
        if (e.altKey || T.st.surface === 'Feature') { status('Brush: drag over the ' + T.st.surface.toLowerCase() + ' to paint a new one, or click a shape and paint to add to it (Alt to erase).'); T.drag = { kind: 'pan', x: e.clientX, y: e.clientY, vb: T.st.vb.slice() }; return; }
        snapshot(); const q = brushR() / 10; ps = { id: uid(), surface: T.st.surface, kind: 'area', pts: [[m[0] - q, m[1] - q], [m[0] + q, m[1] - q], [m[0], m[1] + q]], corners: [false, false, false] }; P().shapes.push(ps); T.st.sel = ps.id; T.st.selPt = -1; isNew = true;
      } else snapshot();
      T.drag = { kind: 'push', paint: Object.assign(paintStart(ps, m, e.altKey), { isNew: isNew }), moved: false, isNew: isNew }; paintDab(T.drag.paint, m, m); return;
    }
    const ptEl = e.target.closest && e.target.closest('.tr-pt');
    const sh = selShape();
    if (ptEl && sh && ptEl.dataset.pt != null) { const i = +ptEl.dataset.pt; T.st.selPt = i; snapshot(); T.drag = { kind: 'pt', i: i, moved: false }; drawUi(); return; }
    // 1.3.64: click on the selected shape's edge adds a point there (like Inkscape), and you can drag it straight away
    if (sh && !sh.draft && T.st.tool === 'select') {
      const ins = edgeInsert(sh, m);
      if (ins >= 0) { snapshot(); sh.pts.splice(ins, 0, m); if (sh.corners) { const n0 = sh.corners.length, a = sh.corners[(ins - 1 + n0) % n0], b = sh.corners[ins % n0]; sh.corners.splice(ins, 0, surf(sh.surface)[3] === 'sharp' || (!!a && !!b)); }   /* 1.3.66: a point added between corners (or on a sharp surface like Concrete) is a corner too, so the edges stay straight */ T.st.selPt = ins; T.drag = { kind: 'pt', i: ins, moved: false }; save(true); draw(); side(); status('Point added. Drag it into place; Delete removes it.'); return; }
    }
    const shEl = e.target.closest && e.target.closest('.tr-shape');
    // 1.3.65: a whole shape only moves with Shift held; a plain drag inside it moves the map
    if (shEl) { const id = shEl.dataset.id; if (id === T.st.sel && sh) { if (e.shiftKey) { snapshot(); T.drag = { kind: 'shape', from: m, orig: clone(sh.pts), moved: false }; } else { T.drag = { kind: 'pan', x: e.clientX, y: e.clientY, vb: T.st.vb.slice() }; } } else { T.st.sel = id; T.st.selPt = -1; draw(); side(); } return; }
    T.drag = { kind: 'pan', x: e.clientX, y: e.clientY, vb: T.st.vb.slice(), click: true };
  }
  function onMove(e) {
    if (!T.svg) return;
    if (T.st.tool === 'draw' && !T.drag) { const sp = snapPt(toM(e.clientX, e.clientY), null, e, T.st.surface); const was = !!T.st.snapAt; T.st.snapAt = sp.hit ? sp.p : null; if (T.st.draft) T.st.hover = sp.p; if (T.st.draft || was || T.st.snapAt) drawUi(); }
    else if ((T.st.tool === 'path' || T.st.tool === 'feature') && T.st.draft) { T.st.hover = toM(e.clientX, e.clientY); drawUi(); }
    if (T.st.tool === 'push') { T.st.brushAt = toM(e.clientX, e.clientY); if (!T.drag || T.drag.kind !== 'push') drawUi(); }
    const d = T.drag; if (!d) return;
    if (d.kind === 'trace') { const m0 = toM(e.clientX, e.clientY); if (dist(m0, d.line[d.line.length - 1]) >= pxToM(3)) { d.line.push(m0); drawUi(); } return; }
    if (d.kind === 'push') { const sh0 = selShape(); if (sh0) { const m0 = toM(e.clientX, e.clientY); paintDab(d.paint, d.paint.last, m0); d.paint.last = m0; d.moved = true; if (!d.raf) d.raf = requestAnimationFrame(function () { d.raf = 0; paintApply(sh0, d.paint); draw(); }); } return; }
    if (d.kind === 'pan') {
      if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 3) d.moved = true;
      const a = T.svg.getScreenCTM().a; T.st.vb = [d.vb[0] - (e.clientX - d.x) / a, d.vb[1] - (e.clientY - d.y) / a, d.vb[2], d.vb[3]]; applyVb(); return;
    }
    const sh = selShape(); if (!sh) return;
    const m = toM(e.clientX, e.clientY);
    if (d.kind === 'pt') { const sp = sh.kind === 'path' || isF(sh) ? { p: m, hit: null } : snapPt(m, sh.id, e, sh.surface); sh.pts[d.i] = sp.p; d.snapped = !!sp.hit; T.st.snapAt = sp.hit ? sp.p : null; d.moved = true; }
    else if (d.kind === 'shape') { const dx = m[0] - d.from[0], dy = m[1] - d.from[1]; if (Math.abs(dx) + Math.abs(dy) > pxToM(3)) d.moved = true; if (d.moved) sh.pts = d.orig.map(function (p) { return [p[0] + dx, p[1] + dy]; }); }
    draw();
  }
  function onUp() {
    const d = T.drag; T.drag = null; if (!d) return;
    if (d.kind === 'trace') { T.st.traceLine = null; traceFinish(d); return; }
    if (d.kind === 'push') { const sh = selShape(); if (d.raf) cancelAnimationFrame(d.raf); if (sh) { paintApply(sh, d.paint); if (d.isNew && sh.pts.length < 4) { P().shapes = P().shapes.filter(function (x) { return x !== sh; }); T.st.sel = null; T.st.undo.pop(); draw(); side(); return; } save(); draw(); side(); if (d.isNew) toast('New ' + sh.surface.toLowerCase() + ' painted. Keep painting to add to it, Alt to erase; paint away from it to start another.'); } else T.st.undo.pop(); return; }
    if (d.kind === 'pan' && d.addAt) { if (!d.moved) addDraftPoint(d.addAt, d.snapHit); return; }
    if (d.kind === 'pan' && d.click && !d.moved && T.st.sel) { T.st.sel = null; T.st.selPt = -1; draw(); side(); return; }
    if (d.kind === 'pt' && d.moved && d.snapped) { const sh = selShape(); if (sh && sh.kind !== 'path') { sh.corners = sh.corners || sh.pts.map(function () { return false; }); sh.corners[d.i] = true; } }   // a point on a neighbour's edge is sharp, so the edge between stays on it
    T.st.snapAt = null;
    if ((d.kind === 'pt' || d.kind === 'shape')) { if (d.moved) { save(); draw(); side(); } else T.st.undo.pop(); }
  }
  // 1.3.113: Push brush. Points under the circle move with the drag, most at the centre and none at the rim, so the edge
  // bends smoothly. Long stretches get extra points as they're pulled; on Up, bunched points are thinned. A point is never
  // pushed into a shape of another surface (it stops at the edge, like Snap).
  function brushR() { return pxToM(T.st.brushPx || 45); }
  function inOther(sh, p) {
    let hit = false;
    const own = {};
    snapList().forEach(function (it) { if (it.id === sh.id || it.surface === sh.surface) return; if (p[0] < it.bb.x || p[1] < it.bb.y || p[0] > it.bb.x + it.bb.w || p[1] > it.bb.y + it.bb.h) return; (own[it.id] = own[it.id] || []).push(it); });
    Object.keys(own).forEach(function (id) { const rs = own[id], outer = rs.find(function (x) { return x.ri === 0; }); if (!outer || !inside(p, outer.ring)) return; if (rs.some(function (x) { return x.ri > 0 && inside(p, x.ring); })) return; hit = true; });
    return hit;
  }
  // 1.3.114: the brush paints. Dragging adds the circle's area to the shape (hold Alt as you start to erase instead).
  // The new outline is traced from the painted area and thinned to a few points (within 10 cm), all smooth, so
  // BSpline rounds it. Paint never covers a shape of another surface.
  function traceFinish(d) {
    const tol = Math.max(0.08, pxToM(1.5));
    if (!d.reshape) {
      if (d.line.length < 8) { draw(); return; }
      let r = simplify(d.line.concat([d.line[0]]), tol); r.pop(); if (r.length < 4) { draw(); return; }
      snapshot(); const sh = { id: uid(), surface: T.st.surface, kind: 'area', pts: r, corners: r.map(function () { return surf(T.st.surface)[3] === 'sharp'; }) };
      P().shapes.push(sh); T.st.sel = sh.id; T.st.selPt = -1; save(); draw(); side();
      toast('New ' + sh.surface.toLowerCase() + ' traced (' + r.length + ' points). To fix a stretch, start on its edge and trace the right line back to the edge.');
      return;
    }
    const sh = selShape(); if (!sh) { T.st.undo.pop(); draw(); return; }
    const near = function (p) { let bi = 0, bd = Infinity; sh.pts.forEach(function (q, i) { const v = dist(p, q); if (v < bd) { bd = v; bi = i; } }); return bi; };
    const a = d.line[0], b = d.line[d.line.length - 1], n = sh.pts.length;
    let ed = Infinity; const o = flatten(sh, 0.05); for (let i = 0; i < o.length; i++) ed = Math.min(ed, segDist(b, o[i], o[(i + 1) % o.length]));
    if (d.line.length < 4 || ed > pxToM(14)) { T.st.undo.pop(); draw(); status('To redraw a stretch of edge, start on the edge and finish back on the edge.'); return; }
    const i0 = near(a), i1 = near(b); if (i0 === i1) { T.st.undo.pop(); draw(); return; }
    let mid = simplify(d.line, tol);
    const fwd = (i1 - i0 + n) % n, keep = [];
    // the shorter stretch of old edge between the two ends is swapped for the new line
    if (fwd <= n - fwd) { for (let k = (i1 + 1) % n; k !== i0; k = (k + 1) % n) keep.push(sh.pts[k]); sh.pts = [sh.pts[i0]].concat(mid.slice(1, -1), [sh.pts[i1]], keep); }
    else { for (let k = (i0 + 1) % n; k !== i1; k = (k + 1) % n) keep.push(sh.pts[k]); sh.pts = [sh.pts[i1]].concat(mid.slice().reverse().slice(1, -1), [sh.pts[i0]], keep); }
    sh.corners = sh.pts.map(function () { return surf(sh.surface)[3] === 'sharp'; });
    save(); draw(); side();
  }
  function paintStart(sh, m, erase) {
    const R = brushR(), o = flatten(sh, 0.02), bs = bbox(o), vb = T.st.vb || [bs.x, bs.y, bs.w, bs.h];
    const bx0 = Math.min(bs.x, vb[0]), by0 = Math.min(bs.y, vb[1]), b0 = { x: bx0, y: by0, w: Math.max(bs.x + bs.w, vb[0] + vb[2]) - bx0, h: Math.max(bs.y + bs.h, vb[1] + vb[3]) - by0 };
    const ext = Math.max(b0.w, b0.h) + 8 * R, res = Math.max(0.04, ext / 1400);
    const x0 = b0.x - 4 * R, y0 = b0.y - 4 * R, W = Math.ceil((b0.w + 8 * R) / res), H = Math.ceil((b0.h + 8 * R) / res);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    const poly = function (r) { c.beginPath(); r.forEach(function (p, k) { const x = (p[0] - x0) / res, y = (p[1] - y0) / res; if (k) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); };
    c.fillStyle = '#fff'; poly(o); c.fill();
    const own = c.getImageData(0, 0, W, H).data, mask = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) mask[k] = own[k * 4] > 127 ? 1 : 0;
    c.clearRect(0, 0, W, H);
    snapList().forEach(function (it) { if (it.id === sh.id || it.surface === sh.surface || it.ri > 0) return; const bb = it.bb; if (bb.x > x0 + W * res || bb.y > y0 + H * res || bb.x + bb.w < x0 || bb.y + bb.h < y0) return; poly(it.ring); c.fill(); });
    const nb = c.getImageData(0, 0, W, H).data, block = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) block[k] = nb[k * 4] > 127 ? 1 : 0;
    return { x0: x0, y0: y0, W: W, H: H, res: res, mask: mask, mask0: new Uint8Array(mask), block: block, erase: !!erase, orig: clone(sh.pts), last: m };
  }
  function paintDab(P0, a, b) {
    const R = brushR(), r = R / P0.res, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / (R / 4)));
    for (let s2 = 0; s2 <= n; s2++) {
      const cx = (a[0] + (b[0] - a[0]) * s2 / n - P0.x0) / P0.res, cy = (a[1] + (b[1] - a[1]) * s2 / n - P0.y0) / P0.res;
      const i0 = Math.max(0, Math.floor(cx - r)), i1 = Math.min(P0.W - 1, Math.ceil(cx + r)), j0 = Math.max(0, Math.floor(cy - r)), j1 = Math.min(P0.H - 1, Math.ceil(cy + r));
      for (let y = j0; y <= j1; y++) for (let x = i0; x <= i1; x++) { if ((x + 0.5 - cx) * (x + 0.5 - cx) + (y + 0.5 - cy) * (y + 0.5 - cy) > r * r) continue; const k = y * P0.W + x; if (P0.erase) P0.mask[k] = 0; else if (!P0.block[k]) P0.mask[k] = 1; }
    }
  }
  // outline of the painted area: the cell edges between painted and not, linked into loops; the biggest loop wins
  // 1.3.117: Fill (W): click inside a bunker, green or pond and the shape fills out to where the photo's colour changes.
  // The visible photo is drawn into a hidden canvas at screen size, grown from the clicked spot while the colour stays
  // close to it, kept off other surfaces' shapes, then traced and thinned like the brush. [ and ] change how far it reaches.
  const WAND_IMG = new Map();
  function wandImg(href) {
    if (WAND_IMG.has(href)) return WAND_IMG.get(href);
    const p = new Promise(function (res) { const im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = href; });
    WAND_IMG.set(href, p); return p;
  }
  async function wandFill(e) {
    if (!T.svg || !T.st.mapOn) { status('Fill needs the photo: turn a map on first.'); return; }
    const rect = T.svg.getBoundingClientRect(), W = Math.round(rect.width), H = Math.round(rect.height);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true });
    const ims = Array.prototype.slice.call(T.gMap.querySelectorAll('image'));
    let skipped = 0;
    for (const im of ims) {
      const href = im.getAttribute('href') || ''; if (!/^blob:|^data:/.test(href)) { skipped++; continue; }
      const M = im.getScreenCTM(); if (!M) continue;
      const pic = await wandImg(href); if (!pic) continue;
      c.setTransform(M.a, M.b, M.c, M.d, M.e - rect.left, M.f - rect.top);
      c.drawImage(pic, +im.getAttribute('x') || 0, +im.getAttribute('y') || 0, +im.getAttribute('width'), +im.getAttribute('height'));
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    let px; try { px = c.getImageData(0, 0, W, H).data; } catch (er) { status('Fill can\'t read this photo (it came straight from the map server). Click Reload map and try again.'); return; }
    const sx = Math.round(e.clientX - rect.left), sy = Math.round(e.clientY - rect.top);
    if (sx < 2 || sy < 2 || sx >= W - 2 || sy >= H - 2) return;
    let r0 = 0, g0 = 0, b0 = 0, n0 = 0;
    { const rr = Math.max(2, Math.min(12, Math.round(0.6 / pxToM(1)))); for (let y = Math.max(0, sy - rr); y <= Math.min(H - 1, sy + rr); y++) for (let x = Math.max(0, sx - rr); x <= Math.min(W - 1, sx + rr); x++) { const k = (y * W + x) * 4; r0 += px[k]; g0 += px[k + 1]; b0 += px[k + 2]; n0++; } }   // the colour of the area around the click, so a speck doesn't set it
    r0 /= n0; g0 /= n0; b0 /= n0;
    // 1.3.118: colour is judged mostly by its hue, not its brightness, so a tree's shadow over sand still counts as sand
    // and a shadow over grass doesn't pass for anything light
    // on open turf (greens, tees, fairways) brightness matters as much as hue: a green is usually lighter than the fairway
    const lw = /green|tee|fairway/i.test(T.st.surface) ? 1.2 : 0.35;
    const s0 = r0 + g0 + b0 + 1, cr0 = r0 / s0, cg0 = g0 / s0;
    const cdist = function (r, g, b) { const s1 = r + g + b + 1, a = (r / s1 - cr0) * 700, c = (g / s1 - cg0) * 700, l = (s1 - s0) / 3 * lw; return a * a + c * c + l * l; };
    // other surfaces block the fill
    const bc = document.createElement('canvas'); bc.width = W; bc.height = H; const bx = bc.getContext('2d'); bx.fillStyle = '#fff';
    const sc = function (p) { const pt = T.svg.createSVGPoint(); pt.x = p[0]; pt.y = p[1]; const q = pt.matrixTransform(T.svg.getScreenCTM()); return [q.x - rect.left, q.y - rect.top]; };
    snapList().forEach(function (it) { if (it.surface === T.st.surface || it.ri > 0) return; bx.beginPath(); it.ring.forEach(function (p, k) { const q = sc(p); if (k) bx.lineTo(q[0], q[1]); else bx.moveTo(q[0], q[1]); }); bx.closePath(); bx.fill(); });
    const bd = bx.getImageData(0, 0, W, H).data;
    const add = e.shiftKey && selShape() && selShape().kind === 'area' && !isF(selShape()) ? selShape() : null;
    let lim = null;
    if (add) { const ab = bbox(flatten(add, 0.05)), m2 = Math.max(ab.w, ab.h) * 0.3, p0 = sc([ab.x - m2, ab.y - m2]), p1 = sc([ab.x + ab.w + m2, ab.y + ab.h + m2]); lim = [Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1])]; }
    // 1.3.120: the soft mown edge around greens, tees and fairways stops the fill too. The photo is blurred a little, the
    // change in brightness and green-ness is measured at every pixel, and the strongest few per cent count as an edge.
    const edge = new Uint8Array(W * H), turfF = /green|tee|fairway/i.test(T.st.surface); let LB = null, GB = null;
    { const L = new Float32Array(W * H), G = new Float32Array(W * H);
      for (let k = 0; k < W * H; k++) { const r = px[k * 4], g = px[k * 4 + 1], b = px[k * 4 + 2]; L[k] = r + g + b; G[k] = (2 * g - r - b) * 2; }
      // blur about 0.4 m wide (box blur along rows then columns, twice), so grass texture and specks don't count as edges
      const rb = Math.max(2, Math.min(40, Math.round((turfF ? 0.8 : 0.4) / pxToM(1))));
      const box = function (A) { const B = new Float32Array(W * H), C = new Float32Array(W * H);
        for (let y = 0; y < H; y++) { let acc = 0; const o = y * W; for (let x = -rb; x <= rb; x++) acc += A[o + Math.min(W - 1, Math.max(0, x))]; for (let x = 0; x < W; x++) { B[o + x] = acc / (2 * rb + 1); acc += A[o + Math.min(W - 1, x + rb + 1)] - A[o + Math.max(0, x - rb)]; } }
        for (let x = 0; x < W; x++) { let acc = 0; for (let y = -rb; y <= rb; y++) acc += B[Math.min(H - 1, Math.max(0, y)) * W + x]; for (let y = 0; y < H; y++) { C[y * W + x] = acc / (2 * rb + 1); acc += B[Math.min(H - 1, y + rb + 1) * W + x] - B[Math.max(0, y - rb) * W + x]; } }
        return C; };
      const Lb = box(box(L)), Gb = box(box(G)); LB = Lb; GB = Gb; const M = new Float32Array(W * H), hist = [], st = rb;
      for (let y = st + 1; y < H - st - 1; y++) for (let x = st + 1; x < W - st - 1; x++) { const k = y * W + x; const lx = Lb[k + st] - Lb[k - st], ly = Lb[k + st * W] - Lb[k - st * W], gx = Gb[k + st] - Gb[k - st], gy = Gb[k + st * W] - Gb[k - st * W]; M[k] = Math.sqrt(lx * lx + ly * ly + gx * gx + gy * gy); if ((x + y) % 5 === 0 && Math.abs(x - sx) < 260 && Math.abs(y - sy) < 260) hist.push(M[k]); }
      hist.sort(function (a, b) { return a - b; });
      // an edge must also be a real step: at least the colour reach across it (so texture inside a green never counts)
      const tolE = (T.st.wandTol || (turfF ? 20 : 30)) * 1.5;
      const pct = { 1: 0.97, 2: 0.94, 3: 0.90 }[T.st.wandEdge || 2], thr = hist.length ? hist[Math.floor(hist.length * pct)] : Infinity;
      if (T.st.wandEdge !== 0) for (let k = 0; k < W * H; k++) if (M[k] > thr && M[k] > tolE) edge[k] = 1;
      edge[sy * W + sx] = 0; }
    // on turf the colour is compared after the blur, so mottled patches on a green don't stop the fill
    const L0 = LB ? LB[sy * W + sx] : 0, G0 = GB ? GB[sy * W + sx] : 0;
    const tdist = function (q) { const a = (GB[q] - G0), c = (LB[q] - L0) / 3 * 1.2; return a * a + c * c; };
    const tol = T.st.wandTol || (/green|tee|fairway/i.test(T.st.surface) ? 20 : 30), t2 = tol * tol, mask = new Uint8Array(W * H), stack = [sy * W + sx];
    mask[sy * W + sx] = 1; let cnt = 0;
    while (stack.length) {
      const k = stack.pop(); cnt++; const x = k % W, y = (k - x) / W;
      const nb = [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, y > 0 ? k - W : -1, y < H - 1 ? k + W : -1];
      for (let i = 0; i < 4; i++) { const q = nb[i]; if (q < 0 || mask[q]) continue; if (bd[q * 4] > 127 || edge[q]) continue; if (lim) { const qx = q % W, qy = (q - qx) / W; if (qx < lim[0] || qy < lim[1] || qx > lim[2] || qy > lim[3]) continue; } if (turfF ? tdist(q) > t2 : cdist(px[q * 4], px[q * 4 + 1], px[q * 4 + 2]) > t2) continue; mask[q] = 1; stack.push(q); }
    }
    if (!add && cnt > W * H * 0.5) { status('Fill spread over half the view (the colour around there is too even). Press [ to make it stricter, or zoom in, and click again.'); return; }
    if (cnt < 30) { status('Fill found almost nothing there. Press ] to let it reach further.'); return; }
    // close small gaps: grow then shrink by 2 px
    const grow = function (src, val) { const out = new Uint8Array(src); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (src[k] === val) continue; if (src[k - 1] === val || src[k + 1] === val || src[k - W] === val || src[k + W] === val) out[k] = val; } return out; };
    // 1.3.121: on turf the outline is cleaned harder: strands under about 1 m are cut and bites up to about 3 m filled,
    // because greens, tees and fairways have smooth mown edges (bunkers and water keep their finer detail)
    const turf = /green|tee|fairway/i.test(T.st.surface), pm = pxToM(1);
    const nOpen = Math.max(3, Math.min(30, Math.round((turf ? 0.5 : 0.15) / pm))), nClose = Math.max(3, Math.min(60, Math.round((turf ? 1.5 : 0.15) / pm)));
    let mk = mask; for (let i = 0; i < nOpen; i++) mk = grow(mk, 0); for (let i = 0; i < nOpen; i++) mk = grow(mk, 1);   // cut thin strands off
    for (let i = 0; i < nClose; i++) mk = grow(mk, 1); for (let i = 0; i < nClose; i++) mk = grow(mk, 0);   // fill bites in
    for (let k = 0; k < W * H; k++) if (bd[k * 4] > 127) mk[k] = 0;   // the clean-up never spills onto another surface
    // keep only the piece that holds the clicked spot
    { const keep = new Uint8Array(W * H), st2 = [sy * W + sx]; if (mk[sy * W + sx]) { keep[sy * W + sx] = 1; while (st2.length) { const k = st2.pop(), x = k % W; [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W].forEach(function (q) { if (q >= 0 && q < W * H && mk[q] && !keep[q]) { keep[q] = 1; st2.push(q); } }); } mk = keep; } }
    // Shift+click: add this patch (say the shadowed end) to the selected shape
    if (add) { const ac = document.createElement('canvas'); ac.width = W; ac.height = H; const ax = ac.getContext('2d'); ax.fillStyle = '#fff'; ax.beginPath(); flatten(add, 0.03).forEach(function (p, k) { const q = sc(p); if (k) ax.lineTo(q[0], q[1]); else ax.moveTo(q[0], q[1]); }); ax.closePath(); ax.fill(); const ad = ax.getImageData(0, 0, W, H).data; let own = 0; for (let k = 0; k < W * H; k++) if (ad[k * 4] > 127) own++; if (cnt > own * 1.5) { status('That patch spread too far (it looks like the grass around it). Zoom in, press [ for stricter, or paint it on with the Brush (B).'); return; } for (let k = 0; k < W * H; k++) if (ad[k * 4] > 127) mk[k] = 1; }
    const o = toM(rect.left, rect.top), res = pxToM(1);
    const blk = new Uint8Array(W * H); for (let k = 0; k < W * H; k++) blk[k] = bd[k * 4] > 127 ? 1 : 0;
    let ring = paintTrace({ W: W, H: H, res: res, x0: o[0], y0: o[1], mask: mk, block: blk, smoothM: turf ? 1.5 : 0.6 });
    if (!ring) { status('Fill couldn\'t make an outline there.'); return; }
    ring = simplify(ring.concat([ring[0]]), Math.max(0.15, res * 3)); ring.pop(); const minL = Math.max(0.4, res * 5); ring = ring.filter(function (p, i) { return i === 0 || dist(p, ring[i - 1]) >= minL; }); if (ring.length < 4) return;
    snapshot();
    if (add) { add.pts = ring; add.corners = ring.map(function () { return surf(add.surface)[3] === 'sharp'; }); save(); draw(); side(); toast('Added to the ' + add.surface.toLowerCase() + '.'); return; }
    const sh = { id: uid(), surface: T.st.surface, kind: 'area', pts: ring, corners: ring.map(function () { return surf(T.st.surface)[3] === 'sharp'; }) };
    P().shapes.push(sh); T.st.sel = sh.id; T.st.selPt = -1; save(); draw(); side();
    toast('New ' + sh.surface.toLowerCase() + ' filled (' + ring.length + ' points). Too big or too small? Ctrl+Z, then [ or ] and click again.' + (skipped ? ' Some map pieces could not be read.' : ''));
  }
  function paintTrace(P0) {
    const W = P0.W, H = P0.H, M = P0.mask, at = function (x, y) { return x >= 0 && y >= 0 && x < W && y < H && M[y * W + x]; };
    const nxt = new Map(), key = function (x, y) { return y * (W + 1) + x; };
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
      // edges with the painted side on the right (clockwise on screen)
      if (x < W && at(x, y) !== at(x, y - 1)) { if (at(x, y)) nxt.set(key(x + 1, y), key(x, y)); else nxt.set(key(x, y), key(x + 1, y)); }
      if (y < H && at(x, y) !== at(x - 1, y)) { if (at(x, y)) nxt.set(key(x, y), key(x, y + 1)); else nxt.set(key(x, y + 1), key(x, y)); }
    }
    let best = null, bestA = 0; const seen = new Set();
    nxt.forEach(function (v, k0) {
      if (seen.has(k0)) return;
      const loop = []; let k = k0, guard = 0;
      while (!seen.has(k) && guard++ < 4e6) { seen.add(k); loop.push([(k % (W + 1)) * P0.res + P0.x0, Math.floor(k / (W + 1)) * P0.res + P0.y0]); k = nxt.get(k); if (k === undefined) break; }
      let A = 0; for (let i = 0; i < loop.length; i++) { const p = loop[i], q = loop[(i + 1) % loop.length]; A += p[0] * q[1] - q[0] * p[1]; }
      if (Math.abs(A) > bestA) { bestA = Math.abs(A); best = loop; }
    });
    if (!best || best.length < 8) return null;
    // 1.3.119: smooth the traced edge (a moving average about 1.2 m long, done twice) so fills and brush strokes come
    // out rounded, with no corners or stair steps
    const raw = best.slice();
    const win = Math.max(2, Math.min(80, Math.round((P0.smoothM || 0.6) / P0.res)));
    for (let pass = 0; pass < 2; pass++) {
      const n = best.length, sm = new Array(n);
      let sx = 0, sy = 0; for (let j = -win; j <= win; j++) { const q = best[(j + n) % n]; sx += q[0]; sy += q[1]; }
      for (let i = 0; i < n; i++) { sm[i] = [sx / (2 * win + 1), sy / (2 * win + 1)]; const a = best[(i - win + n) % n], b = best[(i + win + 1) % n]; sx += b[0] - a[0]; sy += b[1] - a[1]; }
      // never let the smoothing push the edge into another surface: keep the traced point where it would
      // 1.3.122: a smoothed point that lands on another surface slides back only as far as that surface's edge (not all
      // the way to the jagged traced point), so the outline stays smooth along a bunker
      if (P0.block) { const isB = function (p) { const cx = Math.floor((p[0] - P0.x0) / P0.res), cy = Math.floor((p[1] - P0.y0) / P0.res); return cx >= 0 && cy >= 0 && cx < P0.W && cy < P0.H && P0.block[cy * P0.W + cx]; };
        for (let i = 0; i < n; i++) { if (!isB(sm[i])) continue; let lo = 0, hi = 1; for (let k = 0; k < 8; k++) { const mid = (lo + hi) / 2, q = [best[i][0] + (sm[i][0] - best[i][0]) * mid, best[i][1] + (sm[i][1] - best[i][1]) * mid]; if (isB(q)) hi = mid; else lo = mid; } sm[i] = [best[i][0] + (sm[i][0] - best[i][0]) * lo, best[i][1] + (sm[i][1] - best[i][1]) * lo]; } }
      best = sm;
    }
    let r = simplify(best.concat([best[0]]), Math.max(0.1, P0.res * 1.2)); r.pop();
    // drop any point that makes a sharp spike or notch (turn sharper than about 70 degrees)
    for (let pass = 0; pass < 3 && r.length > 6; pass++) r = r.filter(function (p, i) { const a = r[(i - 1 + r.length) % r.length], b = r[(i + 1) % r.length]; const v1x = a[0] - p[0], v1y = a[1] - p[1], v2x = b[0] - p[0], v2y = b[1] - p[1]; const c = (v1x * v2x + v1y * v2y) / (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) || 1); return c < 0.34; });
    // nothing may end up on another surface: such a point goes back to the nearest traced edge point
    if (P0.block) { const isB2 = function (p) { const cx = Math.floor((p[0] - P0.x0) / P0.res), cy = Math.floor((p[1] - P0.y0) / P0.res); return cx >= 0 && cy >= 0 && cx < P0.W && cy < P0.H && P0.block[cy * P0.W + cx]; };
      r = r.map(function (p) { if (!isB2(p)) return p; let bq = p, bd = Infinity; for (let j = 0; j < raw.length; j += 2) { const v = dist(p, raw[j]); if (v < bd && !isB2(raw[j])) { bd = v; bq = raw[j]; } } return bq; }); }
    return r.length >= 4 ? r : null;
  }
  // 1.3.125: the new edge is where the CROSS went, not the outside of the circle. Painting out: the painted area is
  // shrunk back by the brush radius (the old shape is kept as it was). Erasing: the old shape loses only up to the cross.
  function minmax(A, W, H, k, isMax) {
    const B = new Uint8Array(W * H), C = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) { const o = y * W; let run = 0;   // distance-to-change along the row, both ways
      for (let x = 0; x < W; x++) B[o + x] = A[o + x];
      if (isMax) { let last = -1e9; for (let x = 0; x < W; x++) { if (A[o + x]) last = x; if (x - last <= k) B[o + x] = 1; } last = 1e9; for (let x = W - 1; x >= 0; x--) { if (A[o + x]) last = x; if (last - x <= k) B[o + x] = 1; } }
      else { let last = -1e9; for (let x = 0; x < W; x++) { if (!A[o + x]) last = x; if (x - last <= k) B[o + x] = 0; } last = 1e9; for (let x = W - 1; x >= 0; x--) { if (!A[o + x]) last = x; if (last - x <= k) B[o + x] = 0; } } }
    for (let x = 0; x < W; x++) {
      for (let y = 0; y < H; y++) C[y * W + x] = B[y * W + x];
      if (isMax) { let last = -1e9; for (let y = 0; y < H; y++) { if (B[y * W + x]) last = y; if (y - last <= k) C[y * W + x] = 1; } last = 1e9; for (let y = H - 1; y >= 0; y--) { if (B[y * W + x]) last = y; if (last - y <= k) C[y * W + x] = 1; } }
      else { let last = -1e9; for (let y = 0; y < H; y++) { if (!B[y * W + x]) last = y; if (y - last <= k) C[y * W + x] = 0; } last = 1e9; for (let y = H - 1; y >= 0; y--) { if (!B[y * W + x]) last = y; if (last - y <= k) C[y * W + x] = 0; } }
    }
    return C;
  }
  function paintApply(sh, P0) {
    const W = P0.W, H = P0.H, k = Math.max(1, Math.round(brushR() * 0.72 / P0.res)), M0 = P0.mask0, n = W * H;
    let mk;
    // a loop drawn round an area fills it in (the hole inside the ring is painted), so you can just run the cross round the edge
    const holes = function (A) { const out = new Uint8Array(A), seen = new Uint8Array(n), st = [];
      for (let x = 0; x < W; x++) { st.push(x, (H - 1) * W + x); } for (let y = 0; y < H; y++) { st.push(y * W, y * W + W - 1); }
      while (st.length) { const q = st.pop(); if (q < 0 || q >= n || seen[q] || A[q]) continue; seen[q] = 1; const x = q % W; if (x > 0) st.push(q - 1); if (x < W - 1) st.push(q + 1); st.push(q - W, q + W); }
      for (let i = 0; i < n; i++) if (!A[i] && !seen[i] && !P0.block[i]) out[i] = 1; return out; };
    // a stroke that doesn't touch the shape (a new one) keeps the full brush width; pushing an existing edge puts the edge at the cross
    let touch = false; if (!P0.erase && !P0.isNew) { for (let i = 0; i < n; i++) if (M0[i] && P0.mask[i] && !P0.block[i]) { const x = i % W; touch = true; break; } }
    if (!P0.erase && !touch) { const f = holes(P0.mask); mk = new Uint8Array(n); for (let i = 0; i < n; i++) mk[i] = (M0[i] || f[i]) && !P0.block[i] ? 1 : 0; }
    else if (!P0.erase) { const er = minmax(holes(P0.mask), W, H, k, false); mk = new Uint8Array(n); for (let i = 0; i < n; i++) mk[i] = (M0[i] || er[i]) && !P0.block[i] ? 1 : 0; }
    else { const di = minmax(P0.mask, W, H, k, true); mk = new Uint8Array(n); for (let i = 0; i < n; i++) mk[i] = M0[i] && di[i] ? 1 : 0; }
    let r = paintTrace(Object.assign({}, P0, { mask: mk })); if (!r) return;
    const minL = Math.max(0.3, brushR() / 10); r = r.filter(function (p, i) { return i === 0 || dist(p, r[i - 1]) >= minL; }); if (r.length > 4 && dist(r[r.length - 1], r[0]) < minL) r.pop(); if (r.length < 4) return;
    sh.pts = r; sh.corners = r.map(function () { return false; }); }
  // where a click on the drawn edge would go in the shape's point list (-1 if the click isn't on the edge)
  function edgeInsert(sh, m) {
    const tol = pxToM(7), o = outline(sh);
    if (!o.length) return -1;
    let od = Infinity; for (let i = 0; i < o.length - 1; i++) od = Math.min(od, segDist(m, o[i], o[i + 1]));
    if (sh.kind !== 'path') od = Math.min(od, segDist(m, o[o.length - 1], o[0]));
    if (sh.kind === 'path') { const hw = (sh.width || 2.5) / 2; od = Math.abs(od - hw) < tol ? 0 : od; }
    if (od > tol) return -1;
    if (sh.pts.some(function (p) { return dist(p, m) < pxToM(9); })) return -1;   // on a point: that's a point drag, not a new point
    const n = sh.pts.length, closed = sh.kind !== 'path';
    let best = -1, bd = Infinity;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const v = segDist(m, sh.pts[i], sh.pts[(i + 1) % n]); if (v < bd) { bd = v; best = i; } }
    return best < 0 ? -1 : best + 1;
  }
  function onDbl(e) {
    if (T.st.tool === 'draw' || T.st.tool === 'path' || T.st.tool === 'feature') { finishDraft(); return; }
    const sh = selShape(); if (!sh) return;
    // double-click on the selected outline adds a point there
    const m = toM(e.clientX, e.clientY), n = sh.pts.length, closed = sh.kind === 'area';
    let best = -1, bd = Infinity;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const v = segDist(m, sh.pts[i], sh.pts[(i + 1) % n]); if (v < bd) { bd = v; best = i; } }
    if (best < 0 || bd > pxToM(25)) return;
    snapshot(); sh.pts.splice(best + 1, 0, m); if (sh.corners) sh.corners.splice(best + 1, 0, false); T.st.selPt = best + 1; save(); draw(); side();
  }

  // ---------------- snap to neighbours (1.3.106) ----------------
  // A point you place or drag near another shape's edge lands exactly on it (on its point if one is close).
  // Two points in a row on the same neighbour follow that neighbour's edge between them, so the two shapes meet with no gap or overlap.
  // Hold Alt to place a point freely. The Snap box in the top bar turns it off.
  function snapOn() { return P().snap !== false; }
  function snapList() {
    if (T.snapCache && T.snapCache.ver === T.snapVer) return T.snapCache.list;
    const list = [];
    P().shapes.forEach(function (sh) {
      if (isF(sh) || sh.kind === 'path' || sh.draft || (P().hidden || {})[sh.surface] || sh.pts.length < 3) return;
      const rings = [flatten(sh, 0.01)].concat((sh.holes || []).map(function (h) { return h.slice(); }));
      rings.forEach(function (r, ri) {
        if (r.length < 3) return;
        // which side of the ring is the neighbour's own surface (its inside, or outside a hole in it)
        let k = 0, L = 0; for (let i = 0; i < r.length; i++) { const l = dist(r[i], r[(i + 1) % r.length]); if (l > L) { L = l; k = i; } }
        const a = r[k], c = r[(k + 1) % r.length], nx = -(c[1] - a[1]) / (L || 1), ny = (c[0] - a[0]) / (L || 1), mid = [(a[0] + c[0]) / 2 + nx * 0.02, (a[1] + c[1]) / 2 + ny * 0.02];
        const leftIn = inside(mid, r), sign = (leftIn ? 1 : -1) * (ri > 0 ? -1 : 1);
        list.push({ id: sh.id, surface: sh.surface, ri: ri, ring: r, bb: bbox(r), sign: sign });
      });
    });
    T.snapCache = { ver: T.snapVer, list: list };
    return list;
  }
  function snapFind(m, exclude, surface) {
    const r = pxToM(10), rv = pxToM(7);
    let best = null;
    snapList().forEach(function (it) {
      if (it.id === exclude || (surface && it.surface === surface)) return;   // the same surface is never snapped to: two of them touching is an SVG Jobs error (they get joined instead)
      const b = it.bb; if (m[0] < b.x - r || m[0] > b.x + b.w + r || m[1] < b.y - r || m[1] > b.y + b.h + r) return;
      const R = it.ring, n = R.length;
      for (let i = 0; i < n; i++) {   // a nearby point of the neighbour wins
        const dv = dist(m, R[i]); if (dv < rv && (!best || best.v === false || dv < best.d)) best = { p: R[i].slice(), d: dv, v: true, it: it, s: i, t: 0 };
      }
      if (best && best.v) return;
      for (let i = 0; i < n; i++) {
        const a = R[i], c = R[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], L = dx * dx + dy * dy;
        let t = L ? ((m[0] - a[0]) * dx + (m[1] - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t));
        const q = [a[0] + t * dx, a[1] + t * dy], dd = dist(m, q);
        if (dd < r && (!best || (!best.v && dd < best.d))) best = { p: q, d: dd, v: false, it: it, s: i, t: t };
      }
    });
    if (best) best.p = snapNudge(best.it, best.s, best.v, best.p);
    return best;
  }
  // 5 cm into the neighbour, so the two shapes always overlap a little and never leave a gap for the rough to show through
  const SNAP_IN = 0.05;
  function snapNormal(it, i) { const R = it.ring, n = R.length, a = R[((i % n) + n) % n], c = R[(((i + 1) % n) + n) % n], L = dist(a, c) || 1; return [-(c[1] - a[1]) / L * it.sign, (c[0] - a[0]) / L * it.sign]; }
  function snapNudge(it, s, onVertex, p) {
    let nv = snapNormal(it, s);
    if (onVertex) { const nb = snapNormal(it, s - 1); nv = [nv[0] + nb[0], nv[1] + nb[1]]; const l = Math.hypot(nv[0], nv[1]) || 1; nv = [nv[0] / l, nv[1] / l]; }
    return [p[0] + nv[0] * SNAP_IN, p[1] + nv[1] * SNAP_IN];
  }
  function snapPt(m, exclude, ev, surface) { if (!snapOn() || (ev && ev.altKey)) return { p: m, hit: null }; const h = snapFind(m, exclude, surface); return h ? { p: h.p, hit: h } : { p: m, hit: null }; }
  // the neighbour's own points between two snap spots on the same ring, the short way round (empty if they're far apart or on different shapes)
  function snapFollow(h0, h1) {
    if (!h0 || !h1 || h0.it.id !== h1.it.id || h0.it.ri !== h1.it.ri) return [];
    const R = h0.it.ring, n = R.length;
    const a = h0.s + h0.t, b = h1.s + h1.t, md = function (v) { return ((v % n) + n) % n; };
    const fwd = [], bwd = [];
    for (let i = Math.floor(a) + 1, k = 0; k < n && md(i - a) < md(b - a) - 1e-9; i++, k++) fwd.push(snapNudge(h0.it, md(i), true, R[md(i)]));
    for (let i = Math.ceil(a) - 1, k = 0; k < n && md(a - i) < md(a - b) - 1e-9; i--, k++) bwd.push(snapNudge(h0.it, md(i), true, R[md(i)]));
    const len = function (pts) { let L = 0, prev = h0.p; pts.forEach(function (q) { L += dist(prev, q); prev = q; }); return L + dist(prev, h1.p); };
    const lf = len(fwd), lb = len(bwd), pick = lf <= lb ? { pts: fwd, L: lf } : { pts: bwd, L: lb };
    return pick.L > 400 ? [] : pick.pts;   // a very long way round is not what you meant
  }

  // ---------------- drawing tools ----------------
  function setTool(t) { if (T.st.draft && t !== T.st.tool) finishDraft(); T.st.tool = t; T.st.hover = null; T.st.brushAt = null; drawBar(); drawUi(); if (t === 'wand') { status('Fill: pick the surface (1-0), then click inside a bunker, green or pond: it fills to where the photo\'s colour changes. Shift+click a missed patch (a shadowed end) to add it. It also stops at the soft mown edge round greens, tees and fairways (, and . set how faint an edge counts). [ stricter, ] reaches further (now ' + (T.st.wandTol || 30) + '). Works best zoomed in.'); return; } if (t === 'push') { status('Brush: drag to paint. Paint on a shape to add to it, away from shapes to start a new one of the chosen surface (1-0). Hold Alt as you start to erase. [ and ] (or Shift+wheel) change the size (now ' + (brushR() * 2).toFixed(1) + ' m across). Right-drag moves the map. Ctrl+Z undoes a stroke.'); return; } status(t === 'draw' ? 'Click around the edge of the ' + T.st.surface.toLowerCase() + '. Click the first point again (or Enter) to close it. Backspace or Ctrl+Z takes back the last point, Esc cancels.' : t === 'path' ? 'Click along the CENTRE of the path. Enter or double-click finishes.' : t === 'feature' ? 'Hero feature (' + T.st.fkind + '): click on the map where it is. (Optional: hold Shift and click along or around it to outline it, then press Enter.)' : 'Click a shape to select it, drag its points, double-click its edge to add a point, C makes a point sharp.'); }
  function addDraftPoint(m, hit) {
    if (!T.st.draft) T.st.draft = T.st.tool === 'feature' ? { surface: 'Feature', kind: 'feature', pts: [] } : { surface: T.st.surface, kind: T.st.tool === 'path' ? 'path' : 'area', pts: [], width: T.st.tool === 'path' ? (T.st.surface === 'Creek' ? 2 : +(P().pathWidth || 2.5)) : undefined };
    const d = T.st.draft;
    // a path started on the end of another path carries it on
    if (d.kind === 'path' && !d.pts.length) {
      const near = P().shapes.find(function (s) { return s.kind === 'path' && s.surface === d.surface && (dist(s.pts[s.pts.length - 1], m) < 1.5 || dist(s.pts[0], m) < 1.5); });
      if (near) { snapshot(); if (dist(near.pts[0], m) < 1.5) near.pts.reverse(); T.st.extend = near.id; d.pts = []; }
    }
    if (d.pts.length && dist(d.pts[d.pts.length - 1], m) < pxToM(3)) return;
    if (d.kind === 'area' && d.pts.length >= 3 && dist(d.pts[0], m) < pxToM(12)) {   // 1.3.53: click the first point to close it
      finishDraft(); return;
    }
    d.hits = d.hits || []; d.sharp = d.sharp || [];
    if (d.kind === 'area' && hit) { const fol = snapFollow(d.hits[d.hits.length - 1], hit); fol.forEach(function (q) { d.pts.push(q); d.sharp.push(true); d.hits.push(null); }); }
    d.pts.push(m); d.sharp.push(!!hit); d.hits.push(hit || null); drawUi();
  }
  function finishDraft() {
    const d = T.st.draft; T.st.draft = null; T.st.hover = null;
    if (!d) { drawUi(); return; }
    if (T.st.extend) { const s = P().shapes.find(function (x) { return x.id === T.st.extend; }); T.st.extend = null; if (s && d.pts.length) { s.pts = s.pts.concat(d.pts); save(); draw(); side(); drawBar(); } return; }
    if (d.kind === 'feature') {
      const fk = FKINDS.find(function (x) { return x[0] === T.st.fkind; }) || FKINDS[7];
      let kind = d.pts.length === 1 ? 'pin' : fk[1] === 'area' && d.pts.length >= 3 ? 'area' : 'line';
      if (fk[1] === 'pin' && d.pts.length > 1) kind = d.pts.length >= 3 && dist(d.pts[0], d.pts[d.pts.length - 1]) < pxToM(20) ? 'area' : 'line';
      snapshot();
      const n = P().shapes.filter(function (x) { return isF(x) && x.fkind === fk[0]; }).length + 1;
      const f = { id: uid(), surface: 'Feature', kind: kind, fkind: fk[0], name: fk[0] + ' ' + n, notes: '', photos: [], pts: d.pts, corners: d.pts.map(function () { return fk[0] === 'Building' || fk[0] === 'Shelter'; }) };
      P().shapes.push(f); T.st.sel = f.id; T.st.tool = 'select'; save(); draw(); side(); drawBar();
      status('Feature added. Name it, add notes and photos in the panel on the left.');
      setTimeout(function () { const n2 = document.getElementById('trFName'); if (n2) { n2.focus(); n2.select(); } }, 50);
      return;
    }
    if ((d.kind === 'path' && d.pts.length < 2) || (d.kind !== 'path' && d.pts.length < 3)) { drawUi(); status('Too few points: that shape was not kept.'); return; }
    if (d.kind === 'area' && d.hits && d.hits.length) {   // closing the shape: if the last and first points are on the same neighbour, follow its edge back round
      let hl = null; for (let i = d.hits.length - 1; i >= 0 && !hl; i--) if (d.hits[i]) hl = i === d.hits.length - 1 ? d.hits[i] : null;
      const fol = snapFollow(hl, d.hits[0]); fol.forEach(function (q) { d.pts.push(q); d.sharp.push(true); });
    }
    snapshot();
    const sharp = surf(d.surface)[3] === 'sharp';
    const sh = { id: uid(), surface: d.surface, kind: d.kind, pts: d.pts, corners: d.pts.map(function (q, i) { return d.kind !== 'path' && (sharp || !!(d.sharp && d.sharp[i])); }), width: d.width };
    // 1.3.55: back to Select when a shape is finished, so the next click moves the map instead of starting a new shape
    P().shapes.push(sh); T.st.sel = null; save(); draw(); side(); drawBar();   // 1.3.70: stay on the same surface, ready for the next one
    status(d.surface + ' added. Click to start the next ' + d.surface.toLowerCase() + ', drag to move the map, V to select and fix a shape.');
  }

  // ---------------- OpenStreetMap drafts ----------------
  async function pullOsm(opts) {
    opts = opts || {};
    const s = sq(); if (!s) return;
    const c = [xyToLL(0, 0), xyToLL(s.size, s.size), xyToLL(0, s.size), xyToLL(s.size, 0)];
    const lats = c.map(function (p) { return p.lat; }), lons = c.map(function (p) { return p.lon; });
    const bb = [Math.min.apply(null, lats), Math.min.apply(null, lons), Math.max.apply(null, lats), Math.max.apply(null, lons)].map(function (v) { return v.toFixed(6); }).join(',');
    const q = '[out:json][timeout:90];(way["golf"](' + bb + ');relation["golf"](' + bb + ');way["natural"="water"](' + bb + ');relation["natural"="water"](' + bb + ');way["waterway"~"stream|ditch|drain|river|canal"](' + bb + ');way["highway"]["golf_cart"](' + bb + ');way["highway"="service"]["service"="golf_cart"](' + bb + ');way["amenity"="parking"](' + bb + ');way["natural"~"^(wood|scrub|heath)$"](' + bb + ');way["leisure"="golf_course"](' + bb + ');way["building"](' + bb + ');relation["leisure"="golf_course"](' + bb + ');relation["natural"="wood"](' + bb + ');way["landuse"="forest"](' + bb + ');relation["landuse"="forest"](' + bb + ');way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service)$"](' + bb + '););out geom;';
    // 1.3.60: the download is kept (in memory and in the browser's cache) for this map square, so it isn't fetched again; Refresh fetches a new copy
    const oKey = s.e0 + ',' + s.n0 + ',' + s.size;
    let js = !opts.fresh && T.st.osmJs && T.st.osmAt === oKey ? T.st.osmJs : null;
    if (!js && !opts.fresh) js = await osmCacheGet(oKey);
    const fromCache = !!js;
    if (!js) status('Asking OpenStreetMap for the course features… (can take up to a minute)');
    // 1.3.28: more OpenStreetMap servers, tried in turn, and a second round after a short wait (they are often busy)
    const HOSTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
    let lastErr = '';
    for (let round = 0; round < 2 && !js; round++) {
      if (round && js) break;
      if (round) { status('OpenStreetMap servers are busy. Trying again in 10 seconds…'); await new Promise(function (r) { setTimeout(r, 10000); }); }
      for (let h = 0; h < HOSTS.length && !js; h++) {
        status('Asking OpenStreetMap for the course features (server ' + (h + 1) + ' of ' + HOSTS.length + ')… can take up to a minute');
        try {
          const ctl = window.AbortController ? new AbortController() : null; const tm = ctl ? setTimeout(function () { ctl.abort(); }, 60000) : 0;
          const r = await fetch(HOSTS[h], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl ? ctl.signal : undefined });
          if (tm) clearTimeout(tm);
          if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.elements)) js = j; else lastErr = 'empty answer'; } else lastErr = 'HTTP ' + r.status;
        } catch (e) { lastErr = e && e.name === 'AbortError' ? 'timed out' : 'no connection'; }
      }
    }
    if (js) { T.st.osmJs = js; T.st.osmAt = oKey; if (!fromCache) { osmCachePut(oKey, js); P().osmAt = Date.now(); save(true); } }
    if (!js) { status('OpenStreetMap didn\'t answer (' + lastErr + '). Its servers are busy: try Pull map shapes again in a few minutes, or keep tracing by hand.'); return; }
    const holes = osmHoles(js);
    if (holes.length) { P().holes = holes; }
    delete P().boundary;   // 1.3.94: no course outline at all (the builder's shapes are the course)
    let made = osmToShapes(js);
    if (opts.holesOnly) {   // 1.3.56: just the hole numbers, for shapes already traced
      if (!holes.length) { save(); side(); status('OpenStreetMap (Fairway Mapper) has no hole lines for this course: pick each shape\'s hole in the shape box, or add the holes in Fairway Mapper and try again.'); return; }
      assignHoles(); save(); draw(); side();
      const n = P().shapes.filter(function (x) { return x.hole; }).length, m = P().shapes.length - n;
      status('Hole numbers: ' + holes.length + ' holes from OpenStreetMap. ' + n + ' shapes numbered' + (m ? ', ' + m + ' too far from any hole line (pick those in the shape box, or leave them for Claude Code)' : '') + '.');
      return;
    }
    if (opts.only) {
      made = made.filter(function (m) { return opts.only.indexOf(m.surface) >= 0; });
      if (!made.length) { save(); draw(); side(); status('OpenStreetMap (Fairway Mapper) has no ' + opts.only.join(', ').toLowerCase() + ' shapes here: trace this layer yourself.'); return; }
    }
    if (!made.length && holes.length) { assignHoles(); save(); draw(); side(); status('OpenStreetMap: ' + holes.length + ' hole lines (hole numbers) added. No new shapes.'); return; }
    if (!made.length) { status('OpenStreetMap has no golf shapes inside this square. Trace it by hand (or with Claude Code\'s help).'); return; }
    snapshot();
    // skip anything already drawn in the same place
    // 1.3.57: the same map shape (same OpenStreetMap id), or one in the same place and about the same size, is never brought in twice
    const have = P().shapes.filter(function (x) { return !isF(x); });
    const keep = made.filter(function (m) { return !have.some(function (h) { return sameShape(h, m); }); });
    P().shapes = P().shapes.concat(keep);
    assignHoles();
    save(); draw(); side();
    const cnt = {}; keep.forEach(function (m) { cnt[m.surface] = (cnt[m.surface] || 0) + 1; });
    status('OpenStreetMap: ' + keep.length + ' drafts (dashed): ' + Object.keys(cnt).map(function (k) { return k + ' ' + cnt[k]; }).join(', ') + '. Check each one against the map, fix it, then Keep.' + (holes.length ? ' Hole numbers: ' + holes.length + ' holes, put on every shape automatically.' : ' OpenStreetMap has no hole numbers for this course: Claude Code numbers them from the scorecard.') + ' © OpenStreetMap contributors (ODbL).');
  }
  // 1.3.39: hole numbers. OpenStreetMap hole lines (golf=hole, tee to green, ref = hole number) put a hole on every shape
  function osmHoles(js) {
    const out = [];
    (js.elements || []).forEach(function (e) {
      const t = e.tags || {};
      if (t.golf !== 'hole' || e.type !== 'way' || !e.geometry || !/^\d+$/.test(t.ref || '')) return;
      out.push({ ref: +t.ref, par: t.par ? +t.par : null, hcp: t.handicap ? +t.handicap : null, name: t.name || '', pts: e.geometry.map(function (p) { return llToXY(p.lat, p.lon); }) });
    });
    return out.sort(function (a, b) { return a.ref - b.ref; });
  }
  function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let u = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; u = Math.max(0, Math.min(1, u)); return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy); }
  // 1.3.74: the course boundary. A mapped outline often comes in pieces (a relation's outer ways): join them end to end into
  // whole rings before drawing, never close a piece with a straight line. If several courses are mapped, keep the one that holds the most greens.
  function osmBoundary(js) {
    const s = sq(), rings = [];
    const key = function (p) { return p.lat.toFixed(7) + ',' + p.lon.toFixed(7); };
    (js.elements || []).forEach(function (e) {
      const t = e.tags || {}; if (t.leisure !== 'golf_course') return;
      if (e.type === 'way' && e.geometry && e.geometry.length > 3) rings.push(e.geometry);
      if (e.type === 'relation' && e.members) {
        let parts = e.members.filter(function (m) { return m.role === 'outer' && m.geometry && m.geometry.length > 1; }).map(function (m) { return m.geometry.slice(); });
        while (parts.length) {
          let ring = parts.shift(), grew = true;
          while (grew && key(ring[0]) !== key(ring[ring.length - 1])) {
            grew = false;
            for (let i = 0; i < parts.length; i++) {
              const p = parts[i], end = key(ring[ring.length - 1]), st = key(ring[0]);
              if (key(p[0]) === end) { ring = ring.concat(p.slice(1)); }
              else if (key(p[p.length - 1]) === end) { ring = ring.concat(p.slice(0, -1).reverse()); }
              else if (key(p[p.length - 1]) === st) { ring = p.concat(ring.slice(1)); }
              else if (key(p[0]) === st) { ring = p.slice().reverse().concat(ring.slice(1)); }
              else continue;
              parts.splice(i, 1); grew = true; break;
            }
          }
          if (key(ring[0]) === key(ring[ring.length - 1]) && ring.length > 3) rings.push(ring);   // only whole rings; an unjoined piece is dropped
        }
      }
    });
    let out = rings.map(function (g) { const pts = g.map(function (p) { return llToXY(p.lat, p.lon); }); if (dist(pts[0], pts[pts.length - 1]) < 0.01) pts.pop(); return pts; })
      .filter(function (pts) { return pts.length > 3 && pts.some(function (p) { return p[0] > 0 && p[1] > 0 && p[0] < s.size && p[1] < s.size; }); });
    if (out.length > 1) {   // several outlines: keep the one(s) with this course's greens and tees inside
      const ours = P().shapes.filter(function (x) { return x.surface === 'Green' || x.surface === 'Tee'; }).map(function (x) { return centroid(x.pts); });
      if (ours.length) {
        const score = out.map(function (r) { return ours.filter(function (c) { return inRing(c, r); }).length; });
        const best = Math.max.apply(null, score);
        if (best > 0) out = out.filter(function (r, i) { return score[i] >= best * 0.2; });
      }
    }
    return out;
  }
  // 1.3.45: Claude Code's woods-and-brush draft (tracer/woods_draft.json, ground positions E/N), brought in as Deep Rough drafts
  async function woodsDraft(quietCheck) {
    const api = T.api, c = api.S.current;
    if (!c || c.demo || !c.handle) { if (!quietCheck) toast('Open your course folder first.'); return; }
    try {
      if (await api.permOf(c.handle, !quietCheck) !== 'granted') return;
      const cDir = await api.courseDir(c, false);
      const txt = api.readText ? await api.readText(cDir, 'tracer/woods_draft.json') : null;
      if (!txt) { if (!quietCheck) toast('Not ready yet: Claude Code makes the woods draft in Phase 2. This button lights up when it\'s there.'); return; }
      const js = JSON.parse(txt);
      if (quietCheck) { if ((js.made || txt.length) !== P().woodsIn) { T.st.woodsReady = true; side(); } return; }
      const s = sq(), zs = epsgZone(s.epsg), zf = epsgZone(js.epsg || s.epsg);
      const toXY = function (q) { if (+js.epsg === +s.epsg || !js.epsg) return [q[0] - s.e0, s.size - (q[1] - s.n0)]; if (!zf || !zs) throw new Error('unknown map projection EPSG ' + js.epsg); const ll = utm2ll(q[0], q[1], zf.zone, zf.south); return llToXY(ll.lat, ll.lon); };
      const have = P().shapes.filter(function (x) { return x.surface === 'Deep Rough'; }).map(function (x) { return centroid(outline(x)); });
      const clamp = function (p) { return [Math.max(6, Math.min(s.size - 6, p[0])), Math.max(6, Math.min(s.size - 6, p[1]))]; };
      snapshot(); let n = 0;
      (js.shapes || []).forEach(function (sh) {
        const ring = (sh.ring || sh.points || []).map(toXY).map(clamp); if (ring.length < 4) return;
        if (dist(ring[0], ring[ring.length - 1]) < 0.01) ring.pop();
        const cc = centroid(ring); if (have.some(function (h) { return dist(h, cc) < 3; })) return;
        P().shapes.push({ id: uid(), surface: 'Deep Rough', kind: 'area', pts: ring, corners: ring.map(function () { return false; }), draft: true, src: 'Claude Code woods draft (' + (sh.kind || 'woods') + (js.source ? ', ' + js.source : '') + ')' });
        n++;
      });
      P().woodsIn = js.made || txt.length; T.st.woodsReady = false;
      save(); draw(); side();
      status('Claude Code\'s woods draft: ' + n + ' Deep Rough drafts (dashed). Check each against the Winter photo, fix it, then Keep.');
    } catch (e) { if (!quietCheck) toast('Could not read the woods draft: ' + e.message); }
  }
  function holeOf(sh) {
    const hs = P().holes; if (!hs || !hs.length) return null;
    const o = outline(sh); if (!o.length) return null;
    const c = centroid(o); let best = null, bd = 1e9;
    hs.forEach(function (h) { for (let i = 0; i < h.pts.length - 1; i++) { const d = segDist(c, h.pts[i], h.pts[i + 1]); if (d < bd) { bd = d; best = h.ref; } } if (h.pts.length === 1) { const d = dist(c, h.pts[0]); if (d < bd) { bd = d; best = h.ref; } } });
    return bd <= 70 ? best : null;   // farther than 70 m from every hole line: leave it for Claude Code
  }
  function assignHoles() { if (!P().holes || !P().holes.length) return; P().shapes.forEach(function (sh) { if (!sh.holeSet) sh.hole = holeOf(sh); }); }
  function centroid(p) { let x = 0, y = 0; p.forEach(function (q) { x += q[0]; y += q[1]; }); return [x / (p.length || 1), y / (p.length || 1)]; }
  function osmToShapes(js) {
    const s = sq(), out = [];
    const inSq = function (p) { return p[0] > -50 && p[1] > -50 && p[0] < s.size + 50 && p[1] < s.size + 50; };
    const clamp = function (p) { return [Math.max(6, Math.min(s.size - 6, p[0])), Math.max(6, Math.min(s.size - 6, p[1]))]; };
    const map = function (t) {
      const g = t.golf, ww = t.waterway;
      if (g === 'green') return ['Green', 'area']; if (g === 'fairway') return ['Fairway', 'area']; if (g === 'tee') return ['Tee', 'area'];
      if (g === 'bunker') return ['Bunker', 'area']; if (g === 'rough') return null;   // 1.3.61: rough is never brought in: Claude Code fills it
      if (g === 'water_hazard' || g === 'lateral_water_hazard' || t.natural === 'water') return ['Lake', 'area'];
      if (g === 'cartpath' || g === 'path' || t.golf_cart || t.service === 'golf_cart') return ['Concrete', 'path'];
      if (t.building) return ['Concrete', 'pad', 'building'];   // 1.3.48: building footprints become pad drafts
      if (t.amenity === 'parking') return ['Concrete', 'area', 'car park'];
      if (/^(wood|scrub|heath)$/.test(t.natural || '') || t.landuse === 'forest') return ['Deep Rough', 'area', 'woods'];   // 1.3.44: woods and brush   // 1.3.42: car parks and roads
      if (t.highway && /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service)$/.test(t.highway)) return ['Concrete', 'road', t.highway];
      if (ww) return ['Creek', 'path'];
      return null;
    };
    (js.elements || []).forEach(function (e) {
      const t = e.tags || {}, m = map(t); if (!m) return;
      const rings = [];
      if (e.type === 'way' && e.geometry) rings.push(e.geometry);
      if (e.type === 'relation' && e.members) e.members.forEach(function (mm) { if (mm.role === 'outer' && mm.geometry) rings.push(mm.geometry); });
      rings.forEach(function (g) {
        let pts = g.map(function (p) { return llToXY(p.lat, p.lon); });
        if (!pts.some(inSq)) return;
        const closed = pts.length > 3 && dist(pts[0], pts[pts.length - 1]) < 0.01;
        if (closed) pts.pop();
        let kind = m[1] === 'road' ? 'path' : m[1] === 'pad' ? 'area' : m[1];
        if (m[1] === 'pad') { if (!closed) return; pts = growRing(pts, 1); }   // the pad: footprint grown 1 m, sharp corners
        const roadW = m[1] === 'road' ? ({ service: 4, residential: 7, unclassified: 6 }[m[2]] || 9) : 0;
        if (kind === 'area' && !closed) return;     // an unclosed area outline is unusable
        if (kind === 'path' && closed && m[0] === 'Concrete') kind = 'area';   // a mapped paved area
        const sharp = surf(m[0])[3] === 'sharp';
        if (kind === 'path') {   // keep only the parts inside the square (6 m in), never slide a line along the edge
          const inn = function (p) { return p[0] >= 6 && p[1] >= 6 && p[0] <= s.size - 6 && p[1] <= s.size - 6; };
          let run = [];
          const flush = function () { if (run.length >= 2) out.push({ id: uid(), surface: m[0], kind: 'path', pts: run, corners: run.map(function () { return false; }), width: roadW || (m[0] === 'Creek' ? 2 : +(P().pathWidth || 2.5)), road: roadW ? m[2] : undefined, draft: true, src: 'OpenStreetMap ' + e.type + ' ' + e.id }); run = []; };
          pts.forEach(function (p) { if (inn(p)) run.push(p); else flush(); });
          flush();
          return;
        }
        pts = pts.map(clamp);
        out.push({ id: uid(), surface: m[0], kind: kind, pts: pts, corners: pts.map(function () { return kind === 'area' && (sharp || m[1] === 'pad'); }), pad: m[1] === 'pad' || undefined, width: kind === 'path' ? (m[0] === 'Creek' ? 2 : +(P().pathWidth || 2.5)) : undefined, draft: true, src: 'OpenStreetMap ' + e.type + ' ' + e.id + (t.ref ? ' (hole ' + t.ref + ')' : '') });
      });
    });
    // 1.3.48: only the course's buildings: inside the mapped course boundary, or (no boundary) within 25 m of a cart path or car park
    const bnd = osmBoundary(js);
    const ways = out.filter(function (x) { return x.surface === 'Concrete' && !x.pad && !x.road; });
    return out.filter(function (x) {
      if (!x.pad) return true;
      const c = centroid(x.pts);
      if (bnd.length) return bnd.some(function (b) { return inRing(c, b); });
      return ways.some(function (w) { const q = w.kind === 'path' ? w.pts : w.pts.concat([w.pts[0]]); for (let i = 0; i < q.length - 1; i++) if (segDist(c, q[i], q[i + 1]) < 25) return true; return false; });
    });
  }
  function inRing(p, ring) { let ins = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return ins; }
  // grow a closed outline outward by d metres, keeping its corners sharp (miter)
  function growRing(pts, d) {
    let s2 = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s2 += a[0] * b[1] - b[0] * a[1]; }
    const n = pts.length;
    const out = pts.map(function (p, i) {
      const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
      const n1 = norm([p[1] - a[1], a[0] - p[0]]), n2 = norm([b[1] - p[1], p[0] - b[0]]);
      let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
      const cos = Math.max(0.35, mx * n1[0] + my * n1[1]);
      return [p[0] + mx * d / cos, p[1] + my * d / cos];
    });
    // the normals above point one way round; if that shrank the outline, go the other way
    if (Math.abs(area(out)) < Math.abs(area(pts))) return pts.map(function (p, i) { return [2 * p[0] - out[i][0], 2 * p[1] - out[i][1]]; });
    return out;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

  // 1.3.48: trace layer by layer, in Inkscape's order (top layer first). Each layer can come from Fairway Mapper (OpenStreetMap).
  const LAYERS = [
    ['Concrete', 'Concrete', 'cart paths, car parks, drives, building pads'],
    ['Creek', 'Creek', ''],
    ['Lake', 'Lake (water)', ''],
    ['Bunker', 'Bunkers', ''],
    ['Tee', 'Tees', ''],
    ['Green', 'Greens', ''],
    ['Fairway', 'Fairways', ''],
    ['Rough', 'Rough', 'only where it is mapped: Claude Code fills the rest'],
    ['Deep Rough', 'Deep Rough', 'woods and brush (Winter photo)']
  ];
  // 1.3.51: the starting-shape buttons sit in step 2, above the layer list
  // 1.3.59: step 2 made simple: one button gets everything Fairway Mapper has, then a plain layer list (top layer first)
  function startShapesHtml() {
    const dr = P().shapes.filter(function (x) { return x.draft; }).length;
    return '<div class="tr-shapes0"><div class="row"><button type="button" class="btn small-btn' + (P().shapes.length ? '' : ' primary') + '" data-tr="osm" title="Brings in every shape Fairway Mapper (OpenStreetMap) has for this course, plus the hole numbers. Shapes you already have are never copied twice.">Get from Fairway Mapper</button>' +
      (P().osmAt ? '<button type="button" class="btn small-btn" data-tr="osmFresh" title="Downloaded ' + new Date(P().osmAt).toLocaleString() + '. Download again, for example after you fixed the course in Fairway Mapper.">Refresh</button>' : '') +
      '<label class="btn small-btn">Import an SVG<input type="file" id="trImport" accept=".svg" hidden></label>' +
      '<button type="button" style="display:none" class="btn small-btn' + (P().sentAt && !P().reviewFile ? ' primary' : '') + '" data-tr="reviewAuto" title="Loads the finished course SVG Claude Code made (rough, collars and all) straight from your course folder, to look it over and fix it here. Your own tracing is kept.">Review Claude Code\'s file</button>' +
      '<label class="btn small-btn" style="display:none" title="Pick the finished SVG yourself">…<input type="file" id="trReview" accept=".svg" hidden></label>' +
      (P().myTracing ? '<button type="button" class="btn small-btn" data-tr="backMine" title="Put your own tracing back in place of Claude Code\'s file">Back to my tracing</button>' : '') + '</div>' +
      (P().reviewFile ? '<div class="small soft">Reviewing Claude Code\'s file: <b>' + esc(P().reviewFile) + '</b>. Fix anything, then Save and send.</div>' : '') +
      (dr ? '<div class="row"><span class="small soft">' + dr + ' dashed shapes to check:</span><button type="button" class="btn small-btn" data-tr="nextDraft">Next (N)</button><button type="button" class="btn small-btn" data-tr="keepAll">Keep all</button><button type="button" class="btn small-btn" data-tr="delDrafts">Delete all</button></div>' : '') +
      '</div>';
  }
  function layersHtml() {
    const hid = P().hidden || {};
    return startShapesHtml() + '<div class="tr-layers"><div class="small soft">Layers, top first. Click a name to draw it, ▸ to see its shapes, 👁 to hide it.</div>' + LAYERS.concat(SURF.filter(function (x) { return !LAYERS.some(function (L) { return L[0] === x[0]; }) && P().shapes.some(function (y) { return y.surface === x[0] && !isF(y); }); }).map(function (x) { return [x[0], x[0], 'from Claude Code\'s file']; })).map(function (L) {
      const k = L[0], all = P().shapes.filter(function (x) { return x.surface === k; }), dr = all.filter(function (x) { return x.draft; }).length, kept = all.length - dr;
      const ok = kept > 0 && !dr, on = T.st.only === k, open = (T.st.lyrOpen || {})[k];
      return '<div class="tr-lyr' + (ok ? ' ok' : '') + (on ? ' on' : '') + '">' +
        '<button type="button" class="tr-eye' + (hid[k] ? ' off' : '') + '" data-tr="lyrEye" data-s="' + esc(k) + '" title="' + (hid[k] ? 'Hidden: click to show' : 'Hide on the map (nothing is deleted)') + '">' + (hid[k] ? '◌' : '👁') + '</button>' +
        '<button type="button" class="tr-lyrtog" data-tr="lyrOpen" data-s="' + esc(k) + '"' + (all.length ? '' : ' disabled') + '>' + (open ? '▾' : '▸') + '</button>' +
        '<button type="button" class="tr-lyrbtn" data-tr="layer" data-s="' + esc(k) + '" title="Draw this layer"><i style="background:' + colorOf(k) + '"></i><b>' + (ok ? '✓ ' : '') + esc(L[1]) + '</b> <span class="mute">' + kept + '</span>' + (dr ? ' <span class="tr-chk">' + dr + ' to check</span>' : '') + '</button>' + (k === 'Concrete' ? '<button type="button" class="tr-lyrkind" data-tr="layerPath" data-s="Concrete" title="Cart path: a smooth line at path width (L)">path</button><button type="button" class="tr-lyrkind" data-tr="layerSlab" data-s="Concrete" title="Slab: car park, drive or pad with sharp corners (8)">slab</button>' : '') + (all.length ? '<button type="button" class="tr-objdel" data-tr="lyrDelAll" data-s="' + esc(k) + '" title="Delete all ' + all.length + ' ' + esc(L[1]) + ' (Ctrl+Z brings them back)">🗑</button>' : '') + '</div>' +
        (open && all.length ? objList(k, all) : '');
    }).join('') + '<div class="small mute">Rough: you don\'t need to draw it. Claude Code fills every empty space between and around your shapes with rough. Draw it only to force rough somewhere specific.</div>' + (T.st.only ? '<div class="row"><button type="button" class="btn small-btn" data-tr="layerAll">Show all layers</button></div>' : '') + '</div>';
  }
  // 1.3.54: each layer opens into a list of its shapes (like Inkscape's Objects panel): click one to select it, ✕ deletes it
  function objList(k, all) {
    const hn = function (h) { return h === 'P' ? 98 : h || 99; };
    const sorted = all.slice().sort(function (a, b) { return hn(a.hole) - hn(b.hole) || (a.draft ? 0 : 1) - (b.draft ? 0 : 1); });
    let lastH = '#';
    // 1.3.68: one width for every creek, set by eye against the photo (Claude Code then fits the real channel from the lidar)
    const cw = k === 'Creek' && all.some(function (x) { return x.kind === 'path'; }) ? '<label class="small soft" title="Width of every creek line. Match it to the channel on the photo; Claude Code uses this width as it is.">All creeks <input type="range" id="trCreekW" min="1" max="30" step="0.5" value="' + (all.find(function (x) { return x.kind === 'path'; }).width || 2) + '" style="width:110px;vertical-align:middle"> <span id="trCreekWV">' + (all.find(function (x) { return x.kind === 'path'; }).width || 2) + ' m</span></label>' : '';
    return '<div class="tr-objs">' + cw + '<div class="row"><button type="button" class="btn small-btn" data-tr="lyrDelAll" data-s="' + esc(k) + '">Delete all ' + all.length + '</button>' + (surf(k)[3] === 'smooth' && all.some(function (x) { return x.kind !== 'path' && (sharpCount(x) || isDense(x)); }) ? '<button type="button" class="btn small-btn" data-tr="lyrSmooth" data-s="' + esc(k) + '" title="Makes every ' + esc(k) + ' outline a smooth curve, no sharp points">Make all smooth</button>' : '') + (all.some(function (x) { return x.draft; }) ? '<button type="button" class="btn small-btn" data-tr="lyrKeep" data-s="' + esc(k) + '">Keep the ' + all.filter(function (x) { return x.draft; }).length + ' to check</button>' : '') + '</div>' + sorted.map(function (x, i) {
      const hk = x.hole || '', head = hk !== lastH && (P().holes || []).length ? '<div class="tr-objh">' + (hk === 'P' ? 'Practice' : hk ? 'Hole ' + hk : 'No hole yet') + '</div>' : ''; lastH = hk;
      const o = outline(x), ar = x.kind === 'path' ? 0 : area(o);
      const label = (x.name || (k + ' ' + (i + 1))) + (x.hole ? ' · Hole ' + x.hole : '') + (x.kind === 'path' ? ' · path' : ' · ' + (ar >= 10000 ? (ar / 10000).toFixed(1) + ' ha' : Math.round(ar) + ' m²')) + (x.draft ? ' · draft' : '');
      return head + '<div class="tr-obj' + (x.id === T.st.sel ? ' sel' : '') + '"><button type="button" class="tr-objgo" data-tr="objGo" data-id="' + esc(x.id) + '">' + esc(label) + '</button><button type="button" class="tr-objdel" data-tr="objDel" data-id="' + esc(x.id) + '" title="Delete this shape">✕</button></div>';
    }).join('') + '</div>';
  }
  function delWhere(fn, what) {
    const n0 = P().shapes.length; snapshot();
    P().shapes = P().shapes.filter(function (x) { return !fn(x); });
    if (T.st.sel && !P().shapes.some(function (x) { return x.id === T.st.sel; })) { T.st.sel = null; T.st.selPt = -1; }
    save(); draw(); side(); toast('Deleted ' + (n0 - P().shapes.length) + ' ' + what + '. Undo (Ctrl+Z) brings them back.');
  }
  const OSM_CACHE = 'tracer-osm-v1';
  async function osmCacheGet(k) { try { if (!window.caches) return null; const c = await caches.open(OSM_CACHE); const r = await c.match('/osm/' + encodeURIComponent(k)); return r ? await r.json() : null; } catch (e) { return null; } }
  async function osmCachePut(k, js) { try { if (!window.caches) return; const c = await caches.open(OSM_CACHE); await c.put('/osm/' + encodeURIComponent(k), new Response(JSON.stringify(js), { headers: { 'Content-Type': 'application/json' } })); } catch (e) { /* the memory copy still works */ } }
  function osmKey(x) { const m = /^OpenStreetMap (\w+ \d+)/.exec(x.src || ''); return m ? m[1] : null; }
  function sameShape(a, b) {
    if (a.surface !== b.surface) return false;
    const ka = osmKey(a), kb = osmKey(b);
    if (ka && kb) return ka === kb && (a.kind !== 'path' || dist(a.pts[0], b.pts[0]) < 5);   // a mapped line can be split into pieces at the square's edge
    if (dist(centroid(a.pts), centroid(b.pts)) > 6) return false;
    if (a.kind === 'path' || b.kind === 'path') return a.kind === b.kind;
    const aa = area(a.pts), ab = area(b.pts); return Math.abs(aa - ab) <= 0.25 * Math.max(aa, ab);
  }
  // drafts that sit on top of a shape you already have (from an earlier pull): removed
  function dropDupDrafts() {
    const kept = P().shapes.filter(function (x) { return !x.draft && !isF(x); }), n0 = P().shapes.length;
    const drafts = P().shapes.filter(function (x) { return x.draft; });
    const gone = {};
    drafts.forEach(function (d, i) {
      if (kept.some(function (k) { return sameShape(k, d); })) gone[d.id] = 1;
      else if (drafts.slice(0, i).some(function (e) { return !gone[e.id] && sameShape(e, d); })) gone[d.id] = 1;
    });
    if (!Object.keys(gone).length) return 0;
    P().shapes = P().shapes.filter(function (x) { return !gone[x.id]; });
    save(true);
    return n0 - P().shapes.length;
  }
  function setFm(k, on) {
    P().fm = P().fm || {}; P().fm[k] = on; save(true);
    if (on) { pullOsm({ only: [k] }); return; }
    const n0 = P().shapes.length;
    snapshot();
    P().shapes = P().shapes.filter(function (x) { return !(x.surface === k && x.draft && /^OpenStreetMap/.test(x.src || '')); });
    save(); draw(); side(); toast('Removed ' + (n0 - P().shapes.length) + ' unchecked ' + k + ' drafts from Fairway Mapper. Shapes you kept or drew stay.');
  }

  // ---------------- checks (SVG Jobs rules) ----------------
  function pcen(p) { let a = 0, x = 0, y = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const f = p[j][0] * p[i][1] - p[i][0] * p[j][1]; a += f; x += (p[j][0] + p[i][0]) * f; y += (p[j][1] + p[i][1]) * f; } return Math.abs(a) < 1e-9 ? centroid(p) : [x / (3 * a), y / (3 * a)]; }
  function dSeg(q, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; let t = L ? ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); }
  function samplesIn(poly, n) { const b = bbox(poly), out = [], st = Math.max(0.5, Math.sqrt(b.w * b.h / (n || 60))); for (let x = b.x + st / 2; x < b.x + b.w; x += st) for (let y = b.y + st / 2; y < b.y + b.h; y += st) if (inside([x, y], poly)) out.push([x, y]); return out.length ? out : [pcen(poly)]; }
  function reviewChecks(shapes, out) {
    const seenM = {}; shapes.forEach(function (x) { if (x.srcMulti && !seenM[x.srcMulti.src]) { seenM[x.srcMulti.src] = 1; out.push({ k: 'multi', lv: 'error', text: 'In Claude Code\'s file, ' + x.srcMulti.src + ' (' + x.surface + ') is one path made of ' + x.srcMulti.n + ' separate pieces: SVG Jobs stops the job. Each piece must be its own path.', id: x.id, src: x.srcMulti.src, n: x.srcMulti.n }); } });
    const mine = P().myTracing, rv = shapes.filter(function (x) { return x.kind !== 'path'; });
    const thin = function (p, k) { if (p.length <= k) return p; const st = p.length / k, o = []; for (let i = 0; i < p.length; i += st) o.push(p[Math.floor(i)]); return o; };
    const polys = {}; rv.forEach(function (x) { polys[x.id] = thin(x.pts, 200); });
    const creeks = mine.filter(function (x) { return x.surface === 'Creek'; });
    const myDeep = mine.filter(function (x) { return x.surface === 'Deep Rough' && x.kind !== 'path'; }).map(function (x) { return thin(x.pts, 200); });
    const bnd = [];
    const near = function (sur, c) { let best = null, bd = 1e9; rv.forEach(function (x) { if (x.surface !== sur) return; const d = dist(pcen(polys[x.id]), c); if (d < bd) { bd = d; best = x; } }); return best; };
    rv.forEach(function (x) {
      const p = polys[x.id];
      if (x.surface === 'Concrete' && creeks.length) {
        const hits = thin(p, 40).filter(function (q) { return creeks.some(function (c) { const w = Math.max(6, 2 * (+c.width || 2)); for (let i = 0; i + 1 < c.pts.length; i++) if (dSeg(q, c.pts[i], c.pts[i + 1]) < w) return true; return false; }); }).length;
        if (hits > 0.6 * Math.min(40, p.length)) out.push({ k: 'revCreek', lv: 'error', text: 'Concrete that follows your creek: the creek went onto the Concrete layer. It belongs on Creek/water.', id: x.id });
      }
      if (x.surface === 'Deep Rough') {
        const sm = samplesIn(p, 30), inMine = sm.filter(function (q) { return myDeep.some(function (m) { return inside(q, m); }); }).length;
        if (inMine < 0.5 * sm.length) out.push({ k: 'revDeep', lv: 'error', text: 'Deep rough you didn\'t draw (' + Math.round(area(p)) + ' m²): only your Deep Rough shapes count.', id: x.id });
      }
      if (bnd.length && /Rough/.test(x.surface)) {
        const sm = samplesIn(p, 30), outN = sm.filter(function (q) { return !bnd.some(function (r) { return inside(q, r); }); }).length;
        if (outN > 0.15 * sm.length) out.push({ k: 'revOut', lv: 'warn', text: x.surface + ' runs outside the course boundary (over houses or roads?).', id: x.id });
      }
    });
    mine.forEach(function (m) {
      if (m.kind === 'path' || isF(m) || !/^(Green|Fairway|Tee|Bunker|Lake|Concrete)$/.test(m.surface)) return;
      const mp = m.pts, mc = pcen(mp), ma = area(mp);
      const ok = rv.some(function (x) { if (x.surface !== m.surface) return false; const p = polys[x.id], a = area(p); if (dist(pcen(p), mc) > Math.max(3, 0.1 * Math.sqrt(ma))) return false; return Math.abs(a - ma) <= 0.15 * Math.max(a, ma) || a >= ma && inside(mc, p) && m.surface === 'Concrete'; });
      if (!ok) { const n = near(m.surface, mc); out.push({ k: 'revChanged', lv: 'warn', text: 'Your ' + m.surface.toLowerCase() + (m.hole ? ' (hole ' + m.hole + ')' : '') + ' was changed or is missing in Claude Code\'s file.', id: n ? n.id : null, at: mc, mine: m.id }); }
    });
  }
  // SVG Jobs neck check (1.3.106): each shape ON ITS OWN, before the shapes above are cut away (SVG Jobs blends 0.12 m each side, so a part needs
  // to be wider than about 0.25 m; overlapping shapes above doesn't matter), shrunk and grown back by 0.18 m (0.35 m safety margin). A part that splits or disappears is a neck.
  // Done on an exact raster (our own scanline fill, 0.06 m pixels, no antialiasing) in 90 m tiles, so it runs in the browser.
  function fillPoly(buf, W, H, x0, y0, res, rings, val, nonzero) {
    // rings: arrays of [x,y] in metres; fills pixel centres inside (even-odd, or nonzero for path outlines). Active-edge scanline.
    const xMax = x0 + W * res, yLo = y0, yHi = y0 + H * res, E = [];
    rings.forEach(function (r) { for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[j], b = r[i]; if (a[1] === b[1]) continue;
      const top = Math.min(a[1], b[1]), bot = Math.max(a[1], b[1]); if (bot < yLo || top > yHi) continue;
      E.push({ ax: a[0], ay: a[1], k: (b[0] - a[0]) / (b[1] - a[1]), top: top, bot: bot, d: b[1] > a[1] ? 1 : -1 }); } });
    if (!E.length) return;
    E.sort(function (p, q) { return p.top - q.top; });
    let ei = 0, act = []; const xs = [];
    for (let ry = 0; ry < H; ry++) {
      const y = y0 + (ry + 0.5) * res;
      while (ei < E.length && E[ei].top <= y) act.push(E[ei++]);
      if (!act.length) { if (ei >= E.length) break; continue; }
      act = act.filter(function (e) { return e.bot > y; });
      xs.length = 0;
      for (let k = 0; k < act.length; k++) { const e = act[k]; if (e.top <= y) xs.push([e.ax + (y - e.ay) * e.k, e.d]); }
      if (xs.length < 2) continue;
      xs.sort(function (a, b) { return a[0] - b[0]; });
      let wind = 0;
      for (let k = 0; k < xs.length - 1; k++) {
        wind += xs[k][1];
        if (nonzero ? wind === 0 : (k % 2 === 1)) continue;
        let c0 = Math.ceil((xs[k][0] - x0) / res - 0.5), c1 = Math.floor((xs[k + 1][0] - x0) / res - 0.5);
        if (c1 < 0 || c0 > W - 1) continue; if (c0 < 0) c0 = 0; if (c1 > W - 1) c1 = W - 1;
        const o = ry * W; for (let c = c0; c <= c1; c++) buf[o + c] = val;
      }
    }
  }
  function labelComps(mask, W, H, lab) {   // 4-connected labels of mask>0; returns count
    lab.fill(0); let n = 0; if (!labelComps.st || labelComps.st.length < W * H) labelComps.st = new Int32Array(W * H); const st = labelComps.st;
    for (let i = 0; i < W * H; i++) {
      if (!mask[i] || lab[i]) continue; n++; let sp = 0; st[sp++] = i; lab[i] = n;
      while (sp) { const p = st[--sp], x = p % W, y = (p - x) / W;
        if (x > 0 && mask[p - 1] && !lab[p - 1]) { lab[p - 1] = n; st[sp++] = p - 1; }
        if (x < W - 1 && mask[p + 1] && !lab[p + 1]) { lab[p + 1] = n; st[sp++] = p + 1; }
        if (y > 0 && mask[p - W] && !lab[p - W]) { lab[p - W] = n; st[sp++] = p - W; }
        if (y < H - 1 && mask[p + W] && !lab[p + W]) { lab[p + W] = n; st[sp++] = p + W; } }
    }
    return n;
  }
  function openMask(m, W, H, r, out, tmp) {   // erode then dilate by a (2r+1) square
    // erode rows
    for (let y = 0; y < H; y++) { let run = 0; const o = y * W; for (let x = 0; x < W; x++) { run = m[o + x] ? run + 1 : 0; tmp[o + x] = run; } }
    for (let y = 0; y < H; y++) { const o = y * W; for (let x = 0; x < W; x++) out[o + x] = (x + r < W && tmp[o + x + r] >= 2 * r + 1) ? 1 : 0; }
    for (let x = 0; x < W; x++) { let run = 0; for (let y = 0; y < H; y++) { run = out[y * W + x] ? run + 1 : 0; tmp[y * W + x] = run; } }
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) out[y * W + x] = (y + r < H && tmp[(y + r) * W + x] >= 2 * r + 1) ? 1 : 0;
    // dilate rows then columns
    for (let y = 0; y < H; y++) { const o = y * W; let last = -1e9; for (let x = 0; x < W; x++) { if (out[o + x]) last = x; tmp[o + x] = (x - last <= r) ? 1 : 0; } last = 1e9; for (let x = W - 1; x >= 0; x--) { if (out[o + x]) last = x; if (last - x <= r) tmp[o + x] = 1; } }
    for (let x = 0; x < W; x++) { let last = -1e9; for (let y = 0; y < H; y++) { if (tmp[y * W + x]) last = y; out[y * W + x] = (y - last <= r) ? 1 : 0; } last = 1e9; for (let y = H - 1; y >= 0; y--) { if (tmp[y * W + x]) last = y; if (last - y <= r) out[y * W + x] = 1; } }
    for (let i = 0; i < W * H; i++) if (!m[i]) out[i] = 0;
  }
  async function neckCheck(shapes, progress) {
    const s = sq(), res = 0.06, R = 3, TILE = 90, PAD = 4, found = {};
    const ordIx = function (x) { const i = ORDER.indexOf(x.surface); return i < 0 ? 99 : i; };
    const list = shapes.filter(function (x) { return !isF(x) && x.pts.length >= 2; }).map(function (x, i) { return { sh: x, i: i }; });
    list.sort(function (a, b) { return ordIx(a.sh) - ordIx(b.sh) || a.i - b.i; });   // draw order: first is lowest
    list.forEach(function (o, k) { const sh = o.sh; o.rings = (sh.kind === 'path' ? [pathOutline(sh)] : [flatten(sh, 0.03)].concat(sh.holes || [])).filter(function (r) { return r.length >= 3; }); o.nz = sh.kind === 'path'; o.b = bbox(o.rings[0] || [[0, 0]]); o.val = k + 1; });
    const n = Math.ceil(TILE / res) + 2 * Math.ceil(PAD / res), W = n, H = n;
    const buf = new Int32Array(W * H), mask = new Uint8Array(W * H), op = new Uint8Array(W * H), tmp = new Int32Array(W * H), lab = new Int32Array(W * H), lab2 = new Int32Array(W * H);
    const tiles = []; for (let ty = 0; ty < s.size; ty += TILE) for (let tx = 0; tx < s.size; tx += TILE) tiles.push([tx, ty]);
    let done = 0;
    for (const t of tiles) {
      done++;
      const x0 = t[0] - PAD, y0 = t[1] - PAD, x1 = x0 + W * res, y1 = y0 + H * res;
      const here = list.filter(function (o) { return o.rings.length && o.b.x < x1 && o.b.x + o.b.w > x0 && o.b.y < y1 && o.b.y + o.b.h > y0; });
      if (!here.length) continue;
      if (done % 6 === 0) { if (progress) progress(done, tiles.length); await new Promise(function (r) { setTimeout(r, 0); }); }
      buf.fill(0);
      // 2026-12-23: each shape is measured on its own, as SVG Jobs does: it needs every part of a shape wider than about 0.25 m (a 0.12 m blend on each side)
      // BEFORE the shapes above are cut away, so overlapping the shapes above doesn't matter
      here.forEach(function (o0) {
        fillPoly(buf, W, H, x0, y0, res, o0.rings, o0.val, o0.nz);
        (function (vk) {
        const v = +vk, o = list[v - 1]; if (found[o.sh.id] && found[o.sh.id].length >= 3) return;
        const e = [Math.max(0, Math.floor((o.b.x - x0) / res)), Math.min(W - 1, Math.ceil((o.b.x + o.b.w - x0) / res)), Math.max(0, Math.floor((o.b.y - y0) / res)), Math.min(H - 1, Math.ceil((o.b.y + o.b.h - y0) / res))], gx0 = Math.max(0, e[0] - R - 2), gx1 = Math.min(W - 1, e[1] + R + 2), gy0 = Math.max(0, e[2] - R - 2), gy1 = Math.min(H - 1, e[3] + R + 2);
        const w = gx1 - gx0 + 1, h = gy1 - gy0 + 1, N = w * h;
        const m = mask.subarray(0, N), opn = op.subarray(0, N), tp = tmp.subarray(0, N), lb = lab.subarray(0, N), lb2 = lab2.subarray(0, N);
        for (let y = 0; y < h; y++) { const so = (y + gy0) * W + gx0, d = y * w; for (let x = 0; x < w; x++) m[d + x] = buf[so + x] === v ? 1 : 0; }
        const nc = labelComps(m, w, h, lb); if (!nc) return;
        openMask(m, w, h, R, opn, tp);
        labelComps(opn, w, h, lb2);
        const kids = {}, edge = {}, cx = {}, cy = {}, cnt = {};
        for (let q = 0; q < N; q++) { const c = lb[q]; if (!c) continue; const x = q % w, y = (q - x) / w, X = x + gx0, Y = y + gy0;
          if (X < 2 || Y < 2 || X > W - 3 || Y > H - 3) edge[c] = 1;
          cnt[c] = (cnt[c] || 0) + 1; cx[c] = (cx[c] || 0) + X; cy[c] = (cy[c] || 0) + Y;
          if (lb2[q]) (kids[c] = kids[c] || {})[lb2[q]] = 1; }
        for (let c = 1; c <= nc; c++) {
          const k = kids[c] ? Object.keys(kids[c]).length : 0;
          let at = null;
          if (k === 0 && !edge[c]) at = [x0 + (cx[c] / cnt[c] + 0.5) * res, y0 + (cy[c] / cnt[c] + 0.5) * res];
          else if (k > 1) {
            // the removed strip that joins two or more of the opened parts is the neck
            for (let q = 0; q < N; q++) m[q] = (lb[q] === c && !opn[q]) ? 1 : 0;
            const nr = labelComps(m, w, h, tp); const adj = {}, sx = {}, sy = {}, sn = {};
            for (let q = 0; q < N; q++) { const rc = tp[q]; if (!rc) continue; const x = q % w, y = (q - x) / w;
              sx[rc] = (sx[rc] || 0) + x + gx0; sy[rc] = (sy[rc] || 0) + y + gy0; sn[rc] = (sn[rc] || 0) + 1;
              if (x > 0 && lb2[q - 1] && lb[q - 1] === c) (adj[rc] = adj[rc] || {})[lb2[q - 1]] = 1;
              if (x < w - 1 && lb2[q + 1] && lb[q + 1] === c) (adj[rc] = adj[rc] || {})[lb2[q + 1]] = 1;
              if (y > 0 && lb2[q - w] && lb[q - w] === c) (adj[rc] = adj[rc] || {})[lb2[q - w]] = 1;
              if (y < h - 1 && lb2[q + w] && lb[q + w] === c) (adj[rc] = adj[rc] || {})[lb2[q + w]] = 1; }
            for (let rc = 1; rc <= nr && !at; rc++) if (adj[rc] && Object.keys(adj[rc]).length >= 2) at = [x0 + (sx[rc] / sn[rc] + 0.5) * res, y0 + (sy[rc] / sn[rc] + 0.5) * res];
          }
          if (at && at[0] >= t[0] && at[1] >= t[1] && at[0] < t[0] + TILE && at[1] < t[1] + TILE) { (found[o.sh.id] = found[o.sh.id] || []).push(at); }
        }
        })(o0.val);
        fillPoly(buf, W, H, x0, y0, res, o0.rings, 0, o0.nz);
      });
    }
    const out = [];
    Object.keys(found).forEach(function (id) { const sh = P().shapes.find(function (x) { return x.id === id; }); found[id].slice(0, 3).forEach(function (at) { out.push({ k: 'neck', lv: 'error', text: (sh ? sh.surface : 'Shape') + ' has a thin spot (under 0.35 m wide): SVG Jobs needs every part of a shape wider than about 0.25 m (its blend takes 0.12 m on each side), measured before the shapes on top are cut away. Widen it, or trim it off.', id: id, at: at }); }); });
    return out;
  }
  // sharp corners on smooth surfaces (a spike: the edge turns back on itself within about half a metre)
  function spikeCheck(shapes) {
    const out = [];
    shapes.forEach(function (sh) {
      if (isF(sh) || sh.kind === 'path' || surf(sh.surface)[3] === 'sharp' || sh.pts.length < 3) return;
      const p = flatten(sh, 0.03), n = p.length; if (n < 6) return;
      let hits = 0;
      for (let i = 0; i < n && hits < 2; i++) {
        let a = null, b = null; for (let k = 1; k < n / 2 && (!a || !b); k++) { if (!a && dist(p[(i - k + n) % n], p[i]) >= 0.4) a = p[(i - k + n) % n]; if (!b && dist(p[(i + k) % n], p[i]) >= 0.4) b = p[(i + k) % n]; }
        if (!a || !b) continue;
        const v1 = [a[0] - p[i][0], a[1] - p[i][1]], v2 = [b[0] - p[i][0], b[1] - p[i][1]];
        const ang = Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1])))));
        if (ang < 35 * Math.PI / 180) { out.push({ k: 'spike', lv: 'error', text: sh.surface + ' has a sharp spike (the edge turns back on itself): round it off.', id: sh.id, at: p[i] }); hits++; i += 10; }
      }
    });
    return out;
  }
  async function runChecks(quiet) {
    const s = sq(), out = [], shapes = P().shapes.filter(function (x) { return !isF(x); });
    T.inCheck = true; setTimeout(function () { T.inCheck = false; }, 0);
    // 1.3.88: while you review Claude Code's finished file, only the quick review checks run (the full SVG Jobs check on a whole finished file
    // takes many seconds and ran after every edit, which froze the app). The full check runs again once you go back to your tracing.
    if (P().reviewFile && P().myTracing) { try { reviewChecks(shapes, out); out.push.apply(out, spikeCheck(shapes)); if (!quiet) { const nk = await neckCheck(shapes, function (d, n) { status('Checking thin spots (SVG Jobs rule): ' + Math.round(100 * d / n) + '%…'); }); out.push.apply(out, nk); status(nk.length ? nk.length + ' thin spots found.' : 'No thin spots.'); } else (T.st.checks || []).forEach(function (c) { if (c.k === 'neck') out.push(c); }); } catch (e) {} T.st.checks = out; if (!quiet) { T.st.showChecks = true; T.st.gi = {}; const first = groups()[0]; if (first) { T.st.curGroup = first.key; goGroup(first.key); } else side(); } else side(); return; }
    const polys = shapes.map(function (sh) { return outline(sh); });
    const drafts = shapes.filter(function (x) { return x.draft; });
    drafts.forEach(function (d) { out.push({ k: 'draft', lv: 'warn', text: 'Draft', id: d.id }); });
    if (false) out.push({ k: 'draft', lv: 'warn', text: drafts.length + ' shapes are still drafts (dashed): check each against the map, fix it, then Keep. Drafts export like any shape.', id: drafts[0].id });
    shapes.forEach(function (sh, i) {
      const p = polys[i], name = sh.surface + (sh.kind === 'path' ? ' path' : '');
      if (p.length < 3) { out.push({ k: 'few', lv: 'error', text: name + ' has too few points.', id: sh.id }); return; }
      const a = area(p);
      if (a < 1) out.push({ k: 'tiny', lv: 'error', text: name + ' is tiny (' + a.toFixed(2) + ' m²): delete it or make it bigger.', id: sh.id });
      const b = bbox(p);
      if (b.x < 0 || b.y < 0 || b.x + b.w > s.size || b.y + b.h > s.size) out.push({ k: 'outside', lv: 'error', text: name + ' goes outside the map square: pull it inside.', id: sh.id });
      else if (b.x < 3 || b.y < 3 || b.x + b.w > s.size - 3 || b.y + b.h > s.size - 3) out.push({ k: 'edge', lv: 'warn', text: name + ' is within 3 m of the square\'s edge, which can hang SVG Jobs: keep shapes at least 5 m inside.', id: sh.id });
      if (sh.kind !== 'path') { const x = selfCross(p); if (x) out.push({ k: 'cross', lv: 'error', text: name + ' crosses over itself: drag the points so the edge doesn\'t cross.', id: sh.id, at: x }); }
    });
    // same surface touching or overlapping (Claude Code joins these before SVG Jobs)
    for (let i = 0; i < shapes.length; i++) for (let j = i + 1; j < shapes.length; j++) {
      if (shapes[i].surface !== shapes[j].surface || shapes[i].kind === 'path' || shapes[j].kind === 'path') continue;
      const bi = bbox(polys[i]), bj = bbox(polys[j]);
      if (bi.x > bj.x + bj.w + 0.3 || bj.x > bi.x + bi.w + 0.3 || bi.y > bj.y + bj.h + 0.3 || bj.y > bi.y + bi.h + 0.3) continue;
      const g = polyGap(polys[i], polys[j]);
      if (g < 0.24) out.push({ k: 'same', lv: 'warn', text: 'Two ' + shapes[i].surface + ' shapes touch or overlap. That\'s fine for paths; Claude Code joins same-colour shapes into one before SVG Jobs.', id: shapes[j].id });
    }
    // bunkers must not run into greens or tees
    shapes.forEach(function (b, i) {
      if (b.surface !== 'Bunker') return;
      shapes.forEach(function (o, j) {
        if (o.surface !== 'Green' && o.surface !== 'Tee') return;
        const bi = bbox(polys[i]), bj = bbox(polys[j]);
        if (bi.x > bj.x + bj.w + 1 || bj.x > bi.x + bi.w + 1 || bi.y > bj.y + bj.h + 1 || bj.y > bi.y + bi.h + 1) return;
        const g = polyGap(polys[i], polys[j]);
        if (g < 0.5) out.push({ k: 'bunker' + o.surface, lv: o.surface === 'Green' ? 'error' : 'warn', text: 'A bunker runs into a ' + o.surface.toLowerCase() + ': leave a strip of rough between them (about 0.6 m or more).', id: b.id });
      });
    });
    // 1.3.42: which hole each tee and green is for (needs the hole lines from Pull map shapes)
    const HS = P().holes || [];
    if (HS.length) shapes.forEach(function (sh, i) {
      if ((sh.surface !== 'Tee' && sh.surface !== 'Green') || sh.kind === 'path' || sh.holeSet) return;
      const c = centroid(polys[i]); let best = null;
      HS.forEach(function (h) {
        let tot = 0; const segs = [];
        for (let k = 0; k < h.pts.length - 1; k++) { const L = dist(h.pts[k], h.pts[k + 1]); segs.push([k, tot, L]); tot += L; }
        segs.forEach(function (sg) { const a = h.pts[sg[0]], b = h.pts[sg[0] + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let u = l ? ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / l : 0; u = Math.max(0, Math.min(1, u)); const d = Math.hypot(c[0] - a[0] - u * dx, c[1] - a[1] - u * dy); if (!best || d < best.d) best = { d: d, ref: h.ref, at: tot ? (sg[1] + u * sg[2]) / tot : 0 }; });
      });
      if (!best) return;
      if (best.d > 70) out.push({ k: 'noHole', lv: 'warn', text: 'A ' + sh.surface.toLowerCase() + ' is more than 70 m from every hole line: pick its hole in the shape box.', id: sh.id });
      else if (sh.surface === 'Tee' && best.at > 0.75) out.push({ k: 'teeHole', lv: 'warn', text: 'A tee sits by the Hole ' + best.ref + ' green: pick which hole it is for in the shape box.', id: sh.id });
      else if (sh.surface === 'Green' && best.at < 0.5) out.push({ k: 'teeHole', lv: 'warn', text: 'A green sits near the Hole ' + best.ref + ' tee: pick which hole it is for in the shape box (or Practice).', id: sh.id });
    });
    // 1.3.42: cart path gaps (an end that stops just short of another path, often at a bridge)
    const cps = shapes.filter(function (x) { return x.surface === 'Concrete' && x.kind === 'path' && !x.road; });
    cps.forEach(function (sh) {
      [0, sh.pts.length - 1].forEach(function (ei) {
        const e = sh.pts[ei]; let bd = 1e9;
        cps.forEach(function (o) { if (o === sh) return; o.pts.forEach(function (q) { const d = dist(e, q); if (d < bd) bd = d; }); });
        if (bd > 1 && bd < 30) out.push({ k: 'pathGap', lv: 'warn', text: 'A cart path stops ' + bd.toFixed(0) + ' m short of another path (a bridge?): Join closes the gap.', id: sh.id, end: ei });
      });
    });
    out.push.apply(out, spikeCheck(shapes));   // 1.3.100
    // 1.3.44: woods and brush are drawn by the builder (Claude Code makes the rest rough)
    if (shapes.length > 30 && !shapes.some(function (x) { return x.surface === 'Deep Rough'; })) out.push({ k: 'noDeep', lv: 'warn', text: 'No woods or brush marked: Claude Code makes everything in play rough, so outline the woods and brush in Deep Rough (7). The Winter photo shows them best.', id: shapes[0].id });
    // 1.3.42: car park and drive
    if (shapes.length > 30 && !shapes.some(function (x) { return x.surface === 'Concrete' && x.kind !== 'path'; })) out.push({ k: 'noPark', lv: 'warn', text: 'No car park or drive drawn: Pull map shapes adds car parks and roads, or draw them in Concrete. Otherwise they end up as rough.', id: shapes[0].id });
    // 1.3.83: checks on Claude Code's finished file, against your own tracing
    if (quiet) {
      // keep the lidar tee results for tees that are still there and unchanged
      const ids = {}; shapes.forEach(function (x) { ids[x.id] = 1; });
      (T.st.checks || []).forEach(function (c) { if ((c.k === 'tee' || c.k === 'neck') && ids[c.id]) out.push(c); });
      T.st.checks = out; side(); return;
    }
    T.st.checks = out; T.st.showChecks = true; T.st.gi = {};
    const first = groups()[0]; if (first) { T.st.curGroup = first.key; goGroup(first.key); } else side();
    // tees should be flat: look them up in the USGS lidar (US only)
    const tees = shapes.filter(function (x) { return x.surface === 'Tee' && x.kind !== 'path'; });
    P().checkedAt = Date.now();
    // 1.3.100: SVG Jobs thin spots (necks), on every Check
    try { const nk = await neckCheck(shapes, function (d, n) { status('Checking thin spots (SVG Jobs rule): ' + Math.round(100 * d / n) + '%…'); }); T.st.checks = (T.st.checks || []).filter(function (c) { return c.k !== 'neck'; }).concat(nk); status(nk.length ? nk.length + ' thin spots found (listed on the left).' : 'No thin spots: every shape is at least 0.35 m wide where it shows.'); side(); } catch (e) { status('The thin-spot check failed: ' + e.message); }
    if (tees.length) { T.st.teeNote = 'Checking ' + tees.length + ' tee boxes against the lidar…'; side(); await teeCheck(tees); }
    P().teeNote = T.st.teeNote || ''; save(true);
  }
  async function teeCheck(tees) {
    const s = sq(), pts = [], owner = [];
    tees.forEach(function (t, k) {
      const p = outline(t), b = bbox(p), c = centroid(p);
      const ring = [c].concat(p.filter(function (_, i) { return i % Math.max(1, Math.floor(p.length / 8)) === 0; }).slice(0, 8).map(function (q) { return [c[0] + (q[0] - c[0]) * 0.75, c[1] + (q[1] - c[1]) * 0.75]; }));
      ring.forEach(function (q) { pts.push(q); owner.push(k); });
    });
    const geom = { points: pts.map(function (q) { return [s.e0 + q[0], s.n0 + s.size - q[1]]; }), spatialReference: { wkid: s.epsg } };
    try {
      const body = new URLSearchParams({ geometryType: 'esriGeometryMultipoint', returnFirstValueOnly: 'true', f: 'json', geometry: JSON.stringify(geom) });
      const r = await fetch('https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/getSamples', { method: 'POST', body: body }); const js = await r.json();
      if (!js.samples) throw new Error('no samples');
      const z = []; js.samples.forEach(function (sm) { z[sm.locationId] = parseFloat(sm.value); });
      let flagged = 0;
      tees.forEach(function (t, k) {
        const idx = owner.map(function (o, i) { return o === k ? i : -1; }).filter(function (i) { return i >= 0 && isFinite(z[i]); });
        if (idx.length < 4) return;
        const zs = idx.map(function (i) { return z[i]; }), drop = Math.max.apply(null, zs) - Math.min.apply(null, zs);
        let maxSlope = 0; for (let a = 1; a < idx.length; a++) { const d = dist(pts[idx[0]], pts[idx[a]]); if (d > 1) maxSlope = Math.max(maxSlope, Math.abs(z[idx[a]] - z[idx[0]]) / d); }
        if (!t.teeOk && (maxSlope > 0.04 || drop > 0.6)) { flagged++; T.st.checks.push({ k: 'tee', lv: 'warn', text: 'Tee box slopes ' + (maxSlope * 100).toFixed(1) + '% (drops ' + drop.toFixed(2) + ' m) on the lidar: real tee pads are flat, so it may be off the pad. Move it onto the flat ground.', id: t.id }); }
      });
      P().teeChecks = T.st.checks.filter(function (c) { return c.k === 'tee'; });
      T.st.teeNote = tees.length + ' tee boxes checked against the USGS lidar: ' + (flagged ? flagged + ' look off the flat pad.' : 'all flat.');
    } catch (e) { T.st.teeNote = 'Couldn\'t check the tees against the lidar (outside the US, or the USGS server is busy).'; }
    side();
  }

  const GTEXT = {
    few: ['shape has too few points', 'shapes have too few points'],
    tiny: ['shape is tiny (under 1 m²): delete it or make it bigger', 'shapes are tiny (under 1 m²): delete them or make them bigger'],
    outside: ['shape goes outside the map square: pull it inside', 'shapes go outside the map square: pull them inside'],
    cross: ['shape crosses over itself: drag its points so the edge doesn\'t cross', 'shapes cross over themselves: drag their points so the edges don\'t cross'],
    bunkerGreen: ['bunker runs into a green: leave a strip of rough (about 0.6 m) between them', 'bunkers run into greens: leave a strip of rough (about 0.6 m) between them'],
    bunkerTee: ['bunker runs into a tee: leave a strip of rough between them', 'bunkers run into tees: leave a strip of rough between them'],
    edge: ['shape is within 3 m of the square\'s edge (that can hang SVG Jobs): keep it at least 5 m inside', 'shapes are within 3 m of the square\'s edge (that can hang SVG Jobs): keep them at least 5 m inside'],
    draft: ['shape is still a draft (dashed): check it against the map, fix it, then Keep (K)', 'shapes are still drafts (dashed): check each against the map, fix it, then Keep (K)'],
    same: ['place where two shapes of the same surface touch or overlap (fine: Claude Code joins them before SVG Jobs)', 'places where two shapes of the same surface touch or overlap (fine: Claude Code joins them before SVG Jobs)'],
    teeHole: ['tee or green looks like it belongs to another hole: click Go, then pick its hole in the shape box', 'tees or greens look like they belong to other holes: click Go, then pick each one\'s hole in the shape box'],
    noHole: ['tee or green is far from every hole line: pick its hole in the shape box', 'tees or greens are far from every hole line: pick each one\'s hole in the shape box'],
    pathGap: ['cart path stops just short of another path (often at a bridge): Join all closes it', 'cart paths stop just short of other paths (often at bridges): Join all closes them'],
    noDeep: ['no woods or brush marked as Deep Rough: outline them (7), the Winter photo shows them best', 'no woods or brush marked'],
    noPark: ['no car park or drive drawn: Pull map shapes adds them, or draw them in Concrete', 'no car park or drive drawn'],
    multi: ['path in Claude Code\'s file holds several separate pieces (SVG Jobs stops the job)', 'paths in Claude Code\'s file hold several separate pieces (SVG Jobs stops the job)'],
    neck: ['thin spot (part of the shape under 0.35 m wide): SVG Jobs rejects it, widen it or trim it off', 'thin spots (parts of shapes under 0.35 m wide): SVG Jobs rejects them, widen or trim each one'],
    spike: ['sharp spike on a smooth shape: round it off', 'sharp spikes on smooth shapes: round each one off'],
    revCreek: ['creek went onto the Concrete layer in Claude Code\'s file', 'creeks went onto the Concrete layer in Claude Code\'s file'],
    revDeep: ['deep rough in Claude Code\'s file that you didn\'t draw', 'deep rough shapes in Claude Code\'s file that you didn\'t draw'],
    revOut: ['rough shape runs outside the course boundary', 'rough shapes run outside the course boundary'],
    revChanged: ['of your shapes was changed or is missing in Claude Code\'s file', 'of your shapes were changed or are missing in Claude Code\'s file'],
    tee: ['tee box slopes on the lidar: real tee pads are flat, so it may be off the pad', 'tee boxes slope on the lidar: real tee pads are flat, so they may be off the pad']
  };
  const GORDER = ['multi', 'neck', 'spike', 'revCreek', 'revDeep', 'revChanged', 'revOut', 'outside', 'cross', 'few', 'tiny', 'bunkerGreen', 'tee', 'bunkerTee', 'teeHole', 'noHole', 'pathGap', 'noDeep', 'noPark', 'edge', 'draft', 'same'];
  function groups() {
    const g = {};
    (T.st.checks || []).forEach(function (c) { const k = c.k || 'other'; (g[k] = g[k] || { key: k, lv: c.lv, items: [] }).items.push(c); if (c.lv === 'error') g[k].lv = 'error'; });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return (a.lv === 'error' ? 0 : 1) - (b.lv === 'error' ? 0 : 1) || GORDER.indexOf(a.key) - GORDER.indexOf(b.key); });
  }
  function goGroup(key) {
    const gr = groups().find(function (x) { return x.key === key; }); if (!gr) return;
    T.st.gi = T.st.gi || {};
    // skip items whose shape was deleted since the check
    let i = T.st.gi[key] == null ? 0 : (T.st.gi[key] + 1) % gr.items.length, n = 0;
    while (n < gr.items.length && !gr.items[i].at && !P().shapes.some(function (s) { return s.id === gr.items[i].id; })) { i = (i + 1) % gr.items.length; n++; }
    T.st.gi[key] = i;
    goTo(gr.items[i]);
  }

  // 1.3.6: one-click fixes in the browser, so simple check items never go to Claude Code
  const FIX_LABEL = { multi: 'Claude Code: fix all', neck: 'Claude Code: fix all', spike: 'Claude Code: fix all', revDeep: 'Use my deep rough', revChanged: 'Put mine back', revOut: 'Trim all', revCreek: 'Delete all', pathGap: 'Join all', cross: 'Fix all', tee: 'Accept all', edge: 'Fix all', outside: 'Fix all', tiny: 'Delete all', few: 'Delete all', bunkerGreen: 'Fix all', bunkerTee: 'Fix all', draft: 'Keep all' };
  function nearestOn(p, poly) {
    let best = null, bd = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[j], b = poly[i], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
      let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t));
      const q = [a[0] + t * dx, a[1] + t * dy], d = dist(p, q);
      if (d < bd) { bd = d; best = q; }
    }
    return { q: best, d: bd };
  }
  function pullBunker(bk, others) {
    // smoothed edges bulge, so push, measure the real gap, and push further until there is a strip of rough
    for (let round = 0, GAP = 0.7; round < 8; round++, GAP += 0.4) {
      const near = others.filter(function (o) { return polyGap(outline(bk), outline(o)) < 0.6; });
      if (!near.length) return;
      pullOnce(bk, near, GAP);
    }
  }
  function pullOnce(bk, others, GAP) {
    others.forEach(function (o) {
      const op = outline(o), oc = centroid(op);
      bk.pts = bk.pts.map(function (p) {
        const n = nearestOn(p, op), ins = inside(p, op);
        if (!ins && n.d >= GAP) return p;
        let vx = p[0] - n.q[0], vy = p[1] - n.q[1], L = Math.hypot(vx, vy);
        if (ins || L < 1e-6) { vx = n.q[0] - oc[0]; vy = n.q[1] - oc[1]; L = Math.hypot(vx, vy) || 1; }
        else if (ins) { vx = -vx; vy = -vy; }
        return [n.q[0] + vx / L * GAP, n.q[1] + vy / L * GAP];
      });
    });
  }
  // untangle a shape that crosses itself: drop points that sit on top of each other, swap the order where two edges cross,
  // and if the smooth curve still loops (usually where a map shape was squeezed against the square's edge), make those points sharp
  function untangle(x) {
    if (!x.pts || x.pts.length < 4) return;
    const P0 = [], C0 = [];
    x.pts.forEach(function (q, i) { if (!P0.length || dist(P0[P0.length - 1], q) > 0.4) { P0.push(q); C0.push(!!(x.corners && x.corners[i])); } });
    if (P0.length > 3 && dist(P0[0], P0[P0.length - 1]) <= 0.4) { P0.pop(); C0.pop(); }
    // drop spikes: a point where the edge doubles back on itself (common where map shapes were squeezed against the square's edge)
    for (let pass = 0; pass < 50 && P0.length > 3; pass++) {
      let removed = false;
      for (let i = 0; i < P0.length && P0.length > 3; i++) {
        const a = P0[(i - 1 + P0.length) % P0.length], b = P0[i], c = P0[(i + 1) % P0.length];
        const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
        const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
        if (!lu || !lv) { P0.splice(i, 1); C0.splice(i, 1); removed = true; i--; continue; }
        if ((ux * vx + uy * vy) / (lu * lv) < -0.94) { P0.splice(i, 1); C0.splice(i, 1); removed = true; i--; }
      }
      if (!removed) break;
    }
    const pts = P0, cor = C0, n = pts.length;
    for (let it = 0; it < 400; it++) {
      let hit = null;
      for (let i = 0; i < n && !hit; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segX(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) { hit = [i, j]; break; } }
      if (!hit) break;
      const a = hit[0] + 1, b = hit[1];
      pts.splice(a, b - a + 1, ...pts.slice(a, b + 1).reverse());
      cor.splice(a, b - a + 1, ...cor.slice(a, b + 1).reverse());
    }
    x.pts = pts; x.corners = cor;
    for (let k = 0; k < 3; k++) {
      const c = selfCross(outline(x)); if (!c) break;
      x.pts.forEach(function (q, i) { if (dist(q, c) < 6 + k * 6) x.corners[i] = true; });
    }
  }
  function fixGroup(key) {
    const gr = groups().find(function (x) { return x.key === key; }); if (!gr) return;
    const ids = {}; gr.items.forEach(function (c) { ids[c.id] = 1; });
    const S0 = sq(); let n = 0;
    snapshot();
    // 1.3.100: thin spots and spikes: Claude Code fixes them all by script (shrink-and-grow by 0.18 m, round spikes), on its own file
    if (key === 'multi') {
      const body = 'From the Tracer\'s Check on your finished file ' + (P().reviewFile || '') + ': SVG Jobs stops any path that holds several separate pieces. Split each of these into one <path> per piece (holes stay with their piece), by script, on a backed-up copy, keeping layer, colour and hole numbers: ' + gr.items.map(function (c) { return c.src + ' (' + c.n + ' pieces)'; }).join(', ') + '. Check EVERY path the same way, change nothing else, remake _nosat, run the finish gate again and show me the file in the Reviewer.';
      if (T.api && T.api.writeInbox && T.api.S.current && !T.api.S.current.demo) T.api.writeInbox('FIX ALL FROM THE TRACER CHECK', body).then(function (k) { toast('Sent to Claude Code (inbox item ' + k + ').'); }); else toast('Open your course on the Start page first.');
      return;
    }
    if (key === 'neck' || key === 'spike') {
      const items = gr.items.map(function (c) { const sh = P().shapes.find(function (x) { return x.id === c.id; }); return (sh ? sh.surface : '?') + ' ' + c.id + (sh && sh.hole ? ' (hole ' + sh.hole + ')' : ''); });
      const body = 'From the Tracer\'s Check: ' + gr.items.length + ' ' + (key === 'neck' ? 'thin spots (parts of a shape under 0.35 m wide, measured on the shape itself before the shapes above are cut away: SVG Jobs needs over about 0.25 m)' : 'sharp spikes on smooth shapes') + ' in ' + (P().reviewFile ? 'your finished file ' + P().reviewFile : 'my tracing') + '. Fix all of them by script' + (key === 'neck' ? ' (shrink and grow each visible part by 0.18 m; where a band has to run thinner, end it or split it there)' : ' (round each spike off, keep the rest of the edge)') + ', on a backed-up copy of ' + (P().reviewFile ? 'your file' : 'the course SVG') + '. Change nothing else. Shapes: ' + items.slice(0, 60).join(', ') + (items.length > 60 ? ', …' : '') + '. Then run the neck check again on the written file (it must find none) and show me the file in the Reviewer.';
      if (T.api && T.api.writeInbox && T.api.S.current && !T.api.S.current.demo) { T.api.writeInbox('FIX ALL FROM THE TRACER CHECK', body).then(function (k) { toast('Sent to Claude Code (inbox item ' + k + '). It fixes them by script.'); }).catch(function (e) { toast('Could not send: ' + e.message); }); }
      else toast('Open your course on the Start page first.');
      return;
    }
    // 1.3.92: one-click fixes for the checks on Claude Code's file
    if (key === 'revDeep' || key === 'revCreek') {
      P().shapes = P().shapes.filter(function (x) { if (ids[x.id]) { n++; return false; } return true; });
      let added = 0;
      if (key === 'revCreek') (P().myTracing || []).forEach(function (m) { if (m.surface !== 'Creek' || P().shapes.some(function (x) { return x.id === m.id; })) return; P().shapes.push(JSON.parse(JSON.stringify(m))); added++; });
      if (key === 'revDeep') (P().myTracing || []).forEach(function (m) { if (m.surface !== 'Deep Rough') return; const c = pcen(m.pts); if (P().shapes.some(function (x) { return x.surface === 'Deep Rough' && inside(c, x.pts); })) return; P().shapes.push(JSON.parse(JSON.stringify(m))); added++; });
      save(); draw(); side(); runChecks(true); toast('Removed ' + n + ' shape' + (n === 1 ? '' : 's') + (added ? ' and put back ' + added + ' of your own ' + (key === 'revDeep' ? 'deep rough' : 'creek lines') : '') + '. Undo (Ctrl+Z) if it looks wrong.'); return;
    }
    if (key === 'revChanged') {
      gr.items.forEach(function (c) {
        const m = (P().myTracing || []).find(function (x) { return x.id === c.mine; }); if (!m) return;
        const mc = pcen(m.pts), ma = area(m.pts);
        const o = c.id && P().shapes.find(function (x) { return x.id === c.id; });
        if (o && o.surface === m.surface && dist(pcen(o.pts), mc) < 15 && area(o.pts) < 2 * ma && area(o.pts) > 0.5 * ma) P().shapes = P().shapes.filter(function (x) { return x !== o; });
        const cp = JSON.parse(JSON.stringify(m)); if (P().shapes.some(function (x) { return x.id === cp.id; })) cp.id = uid(); P().shapes.push(cp); n++;
      });
      save(); draw(); side(); runChecks(true); toast('Put ' + n + ' of your own shapes back. Undo (Ctrl+Z) if it looks wrong.'); return;
    }
    if (key === 'revOut') {
      const bnd = (P().boundary || []).filter(function (r) { return r.length > 3; });
      const snap = function (q) { let best = q, bd = 1e12; bnd.forEach(function (r) { for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[j], b = r[i], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; let t = L ? ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); const p = [a[0] + t * dx, a[1] + t * dy], d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < bd) { bd = d; best = p; } } }); return best; };
      P().shapes.forEach(function (x) { if (!ids[x.id]) return; x.pts = x.pts.map(function (q) { return bnd.some(function (r) { return inside(q, r); }) ? q : snap(q); }); if (x.holes) x.holes = x.holes.filter(function (h) { return bnd.some(function (r) { return inside(h[0], r); }); }); n++; });
      save(); draw(); side(); runChecks(true); toast('Trimmed ' + n + ' rough shape' + (n === 1 ? '' : 's') + ' to the course boundary. Undo (Ctrl+Z) if it looks wrong.'); return;
    }
    if (key === 'cross') {
      P().shapes.forEach(function (x) { if (ids[x.id]) { untangle(x); n++; } });
      save(); draw(); toast('Untangled ' + n + ' shape' + (n === 1 ? '' : 's') + '. Undo (Ctrl+Z) if any look wrong.'); runChecks(true); return;
    }
    if (key === 'tee') { P().shapes.forEach(function (x) { if (ids[x.id]) { x.teeOk = true; n++; } }); save(); draw(); T.st.checks = (T.st.checks || []).filter(function (c) { return c.k !== 'tee'; }); P().teeChecks = []; { const na = P().shapes.filter(function (x) { return x.teeOk; }).length; T.st.teeNote = P().teeNote = na + ' tee boxes accepted as drawn: Claude Code lines each one up with its flat pad on the terrain.'; } save(true); toast('Accepted ' + n + ' tee boxes as drawn. Claude Code lines them up in the terrain alignment check.'); side(); return; }
    if (key === 'pathGap') {
      const cps = P().shapes.filter(function (x) { return x.surface === 'Concrete' && x.kind === 'path' && !x.road; });
      gr.items.forEach(function (c) {
        const sh = P().shapes.find(function (x) { return x.id === c.id; }); if (!sh) return;
        const ei = c.end === 0 ? 0 : sh.pts.length - 1, e = sh.pts[ei]; let bq = null, bd = 1e9;
        cps.forEach(function (o) { if (o === sh) return; o.pts.forEach(function (q) { const d = dist(e, q); if (d < bd) { bd = d; bq = q; } }); });
        if (!bq || bd < 1 || bd > 30) return;
        if (ei === 0) { sh.pts.unshift([bq[0], bq[1]]); if (sh.corners) sh.corners.unshift(false); } else { sh.pts.push([bq[0], bq[1]]); if (sh.corners) sh.corners.push(false); }
        n++;
      });
      save(); draw(); toast('Joined ' + n + ' cart path gap' + (n === 1 ? '' : 's') + '. Undo (Ctrl+Z) if one looks wrong.'); runChecks(true); return;
    }
    if (key === 'draft') { P().shapes.forEach(function (x) { if (x.draft) { delete x.draft; n++; } }); }
    else if (key === 'tiny' || key === 'few') { const before = P().shapes.length; P().shapes = P().shapes.filter(function (x) { return !ids[x.id]; }); n = before - P().shapes.length; }
    else if (key === 'edge' || key === 'outside') {
      P().shapes.forEach(function (x) {
        if (!ids[x.id]) return;
        // smoothed edges bulge past the points, so clamp, measure the real outline, and clamp tighter until it's 5 m in
        for (let m = 5; m < 20; m += 1.5) {
          const lo = m, hi = S0.size - m;
          x.pts = x.pts.map(function (q) { return [Math.min(hi, Math.max(lo, q[0])), Math.min(hi, Math.max(lo, q[1]))]; });
          const b = bbox(outline(x));
          if (b.x >= 5 && b.y >= 5 && b.x + b.w <= S0.size - 5 && b.y + b.h <= S0.size - 5) break;
        }
        n++;
      });
    } else if (key === 'bunkerGreen' || key === 'bunkerTee') {
      const want = key === 'bunkerGreen' ? 'Green' : 'Tee';
      const others = P().shapes.filter(function (x) { return x.surface === want && x.kind !== 'path'; });
      P().shapes.forEach(function (x) {
        if (!ids[x.id]) return;
        const bb = bbox(outline(x));
        pullBunker(x, others.filter(function (o) { const b = bbox(outline(o)); return !(bb.x > b.x + b.w + 2 || b.x > bb.x + bb.w + 2 || bb.y > b.y + b.h + 2 || b.y > bb.y + bb.h + 2); }));
        n++;
      });
    }
    save(); draw();
    toast(key === 'draft' ? 'Kept ' + n + ' drafts.' : key === 'tiny' || key === 'few' ? 'Deleted ' + n + ' shapes.' : 'Fixed ' + n + ' shapes. Undo (Ctrl+Z) if any look wrong.');
    runChecks();
  }
  function lineLen(sh) { const p = flatten(sh, 0.05); let L = 0; for (let i = 1; i < p.length; i++) L += dist(p[i - 1], p[i]); return L; }
  async function courseDirOk() {
    const api = T.api, c = api.S.current;
    if (!c || c.demo) throw new Error('open your course on the Start page first');
    if (await api.permOf(c.handle, true) !== 'granted') throw new Error('folder access was not allowed');
    return api.courseDir(c, false);
  }
  async function loadPhoto(rel) {
    if (T.photoUrls[rel] !== undefined) return;
    T.photoUrls[rel] = null;
    try { const f = await T.api.getByRel0(await courseDirOk(), null, rel); if (f) { T.photoUrls[rel] = URL.createObjectURL(f); side(); } } catch (e) {}
  }
  async function addPhotos(files) {
    const sh = selShape(); if (!sh || !isF(sh)) return;
    try {
      const cDir = await courseDirOk();
      sh.photos = sh.photos || [];
      for (const f of files) {
        const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
        const rel = 'tracer/features/' + sh.id + '_' + (sh.photos.length + 1) + '.' + ext;
        await T.api.writeFile(cDir, rel, f);
        sh.photos.push(rel); T.photoUrls[rel] = URL.createObjectURL(f);
      }
      save(); side(); toast(files.length + ' photo' + (files.length > 1 ? 's' : '') + ' added to ' + (sh.name || 'the feature') + '.');
    } catch (e) { toast('Could not add photos: ' + e.message); }
  }
  function featuresJson() {
    const s = sq();
    return { course: P().name || '', square: s, note: 'Hero features marked in the Tracer. x, y in SVG metres (x east, y south from the square\'s north-west corner); e, n in EPSG ' + s.epsg + '; photos relative to the course folder.',
      features: P().shapes.filter(isF).map(function (f) {
        const pts = f.pts.map(function (p) { return { x: +p[0].toFixed(2), y: +p[1].toFixed(2), e: +(s.e0 + p[0]).toFixed(2), n: +(s.n0 + s.size - p[1]).toFixed(2) }; });
        const c = centroid(f.pts), ll = xyToLL(c[0], c[1]);
        return { id: f.id, kind: f.fkind, name: f.name, notes: f.notes || '', shape: f.kind, points: pts, length_m: f.kind === 'line' ? +lineLen(f).toFixed(1) : undefined, area_m2: f.kind === 'area' ? +area(flatten(f, 0.05)).toFixed(1) : undefined, center_lat_lon: [+ll.lat.toFixed(7), +ll.lon.toFixed(7)], photos: f.photos || [] };
      }) };
  }

  // ---------------- import / export ----------------
  function nearestSurface(hex) {
    if (!hex) return null; hex = hex.toUpperCase();
    const pal = SURF.map(function (s) { return [s[0], colorOf(s[0]).toUpperCase()]; });
    const exact = pal.find(function (p) { return p[1] === hex; }); if (exact) return exact[0];
    const rgb = function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
    if (!/^#[0-9A-F]{6}$/.test(hex)) return null;
    const c = rgb(hex); let best = null, bd = 40;
    pal.forEach(function (p) { const q = rgb(p[1]); const d = Math.hypot(c[0] - q[0], c[1] - q[1], c[2] - q[2]); if (d < bd) { bd = d; best = p[0]; } });
    return best;
  }
  // 1.3.82: find Claude Code's finished course SVG in the course folder (BUILD_STATUS svg_file, else the newest SVG in Inkscape that isn't the Tracer's own export or a backup)
  async function reviewAuto(focusId) {
    const api = T.api, c = api.S.current;
    if (!c || c.demo) { toast('Open your course on the Start page first.'); return; }
    try {
      if (await api.permOf(c.handle, true) !== 'granted') throw new Error('folder access was not allowed');
      const cDir = await api.courseDir(c, false);
      let file = null;
      const st = api.S.status || {};
      if (st.svg_file) { try { file = await api.getByRel0(cDir, null, api.relFromAbs(cDir, null, st.svg_file).replace(/\\/g, '/')); } catch (e) {} }
      if (file && /_traced/i.test(file.name)) file = null;
      if (!file) {
        for (const dn of ['Inkscape', 'inkscape', '']) {
          let d = cDir; try { if (dn) d = await cDir.getDirectoryHandle(dn); } catch (e) { continue; }
          for await (const [name, h] of d.entries()) {
            if (h.kind !== 'file' || !/\.svg$/i.test(name) || /backup|_bak|pause|template|_traced|draft/i.test(name)) continue;
            const f = await h.getFile(); if (!file || f.lastModified > file.lastModified) file = f;
          }
        }
      }
      if (!file) { toast('No finished course SVG from Claude Code in the course folder yet. Use … to pick it.'); return; }
      await importSvg(file, true);
      if (focusId) { const sh = P().shapes.find(function (x) { return x.id === focusId; }); if (sh) { goTo({ id: sh.id }); status('Here is the shape you picked in the Reviewer. Fix it, then Save and send.'); } }
    } catch (e) { toast('Could not read the course folder (' + (e.message || e) + '). Use … to pick the file.'); }
  }
  // 1.3.87: read a path's d straight into point rings (one per M ... piece). getPointAtLength is far too slow on a whole course's paths (millions of points).
  // 1.3.99: a shape's fingerprint, to send Claude Code only the shapes you changed in its finished file
  function shSig(x) { let a = 0, b = 0; x.pts.forEach(function (q) { a += q[0]; b += q[1]; }); return x.surface + '|' + x.pts.length + '|' + a.toFixed(2) + '|' + b.toFixed(2) + '|' + (x.holes ? x.holes.length : 0); }
  function reviewDiff() {
    const o = P().reviewOrig || {}, now = {}, out = { changed: [], added: [], deleted: [] };
    P().shapes.forEach(function (x) { if (isF(x)) return; now[x.id] = 1; if (!(x.id in o)) out.added.push(x); else if (o[x.id] !== shSig(x)) out.changed.push(x); });
    Object.keys(o).forEach(function (id) { if (!now[id]) out.deleted.push(id); });
    return out;
  }
  function parseD(d) {
    const tok = String(d || '').match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [];
    const rings = []; let ring = null, i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0;
    const num = function () { return parseFloat(tok[i++]); };
    const add = function (px, py) { if (!ring) { ring = []; rings.push(ring); } ring.push([px, py]); };
    const cubic = function (x1, y1, x2, y2, ex, ey) { for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; add(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * ex, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ey); } cx = x2; cy = y2; x = ex; y = ey; };
    while (i < tok.length) {
      if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
      if (C === 'Z') { x = sx; y = sy; ring = null; continue; }
      if (i >= tok.length || /[a-zA-Z]/.test(tok[i])) { i++; continue; }
      if (C === 'M') { x = ox + num(); y = oy + num(); sx = x; sy = y; ring = null; add(x, y); cmd = rel ? 'l' : 'L'; }
      else if (C === 'L') { x = ox + num(); y = oy + num(); add(x, y); }
      else if (C === 'H') { x = ox + num(); add(x, y); }
      else if (C === 'V') { y = oy + num(); add(x, y); }
      else if (C === 'C') { const a = ox + num(), b = oy + num(), c = ox + num(), e = oy + num(), f = ox + num(), g = oy + num(); cubic(a, b, c, e, f, g); continue; }
      else if (C === 'S') { const a = 2 * x - cx, b = 2 * y - cy, c = ox + num(), e = oy + num(), f = ox + num(), g = oy + num(); cubic(a, b, c, e, f, g); continue; }
      else if (C === 'Q' || C === 'T') { let qx, qy; if (C === 'Q') { qx = ox + num(); qy = oy + num(); } else { qx = 2 * x - cx; qy = 2 * y - cy; } const ex = ox + num(), ey = oy + num(); cubic(x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), ex + 2 / 3 * (qx - ex), ey + 2 / 3 * (qy - ey), ex, ey); cx = qx; cy = qy; continue; }
      else if (C === 'A') { num(); num(); num(); num(); num(); x = ox + num(); y = oy + num(); add(x, y); }
      else { i++; continue; }
      if (C !== 'C' && C !== 'S') { cx = x; cy = y; }
    }
    return rings;
  }
  function thinPts(r, d) { const o = [r[0]]; for (let k = 1; k < r.length; k++) if (dist(o[o.length - 1], r[k]) >= d) o.push(r[k]); return o; }
  async function importSvg(file, review) {
    const s = sq(); if (!s) { toast('Set the map square first.'); return; }
    const txt = await file.text();
    const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
    // 1.3.92: the file may be on another map square (Claude Code moves the tracing onto the course lidar square). Read its square and move every point onto this one.
    let fromSq = null;
    { const mm = txt.slice(0, 40000).match(/EPSG\s*(\d{4,5})[^\d]+SW(?: corner)?(?: E)?\s*([\d.]+)(?:,\s*| N\s*)([\d.]+),?\s*(?:size\s*)?([\d.]+)\s*m/i);
      if (mm) fromSq = { epsg: +mm[1], e0: +mm[2], n0: +mm[3], size: +mm[4] };
      const md = doc.querySelector('cbtracer'); if (!fromSq && md) { try { fromSq = JSON.parse(md.getAttribute('square')); } catch (e) {} } }
    let reproj = null;
    if (fromSq && (fromSq.epsg !== s.epsg || Math.abs(fromSq.e0 - s.e0) > 0.01 || Math.abs(fromSq.n0 - s.n0) > 0.01 || Math.abs(fromSq.size - s.size) > 0.01)) {
      const zf = epsgZone(fromSq.epsg), zt = epsgZone(s.epsg);
      if (zf && zt && zf.zone === zt.zone && zf.south === zt.south) reproj = function (q) { return [fromSq.e0 + q[0] - s.e0, s.n0 + s.size - (fromSq.n0 + fromSq.size - q[1])]; };   // same UTM zone (NAD83 and WGS84 differ by about a metre)
      else if (zf && zt) reproj = function (q) { const ll = utm2ll(fromSq.e0 + q[0], fromSq.n0 + fromSq.size - q[1], zf.zone, zf.south); const u = ll2utm(ll.lat, ll.lon, zt.zone); return [u.e - s.e0, s.size - (u.n - s.n0)]; };
    }
    const root = doc.documentElement;
    const tmp = document.createElementNS(NS, 'svg');
    tmp.style.cssText = 'position:absolute;left:-99999px;width:10px;height:10px'; document.body.appendChild(tmp);
    tmp.setAttribute('viewBox', root.getAttribute('viewBox') || ('0 0 ' + s.size + ' ' + s.size));
    Array.from(root.querySelectorAll('image')).forEach(function (n) { n.parentNode.removeChild(n); });   // 1.3.88: the embedded aerial isn't needed (and is big)
    Array.from(root.childNodes).forEach(function (n) { tmp.appendChild(document.importNode(n, true)); });
    const shapes = [];
    const els = Array.from(tmp.querySelectorAll('path,rect,ellipse,circle,polygon'));
    for (let ei = 0; ei < els.length; ei++) {
      if (ei % 40 === 0) { status('Reading ' + file.name + ': ' + ei + ' of ' + els.length + ' shapes…'); await new Promise(function (r) { setTimeout(r, 0); }); }
      (function (e) {
      if (e.closest('defs,clipPath,mask,pattern')) return;
      const lay = e.closest('g'); let hidden = false; let p = e; while (p && p !== tmp) { if ((p.getAttribute && /display:\s*none/.test(p.getAttribute('style') || '')) || (p.getAttribute && p.getAttribute('display') === 'none')) hidden = true; p = p.parentNode; }
      const fill = (getComputedStyle(e).fill || '').match(/\d+/g);
      const hex = fill && fill.length >= 3 ? '#' + fill.slice(0, 3).map(function (v) { return (+v).toString(16).padStart(2, '0'); }).join('') : null;
      // 1.3.86: a line drawn with a stroke and no fill (a cart path or creek line) comes in as a line at its stroke width
      let strokeW = 0, name = nearestSurface(hex);
      if (!name) { const sc = (getComputedStyle(e).stroke || '').match(/\d+/g); if (sc && sc.length >= 3) { name = nearestSurface('#' + sc.slice(0, 3).map(function (v) { return (+v).toString(16).padStart(2, '0'); }).join('')); strokeW = parseFloat(getComputedStyle(e).strokeWidth) || 2; } }
      if (!name) return;
      const isPath = e.tagName.toLowerCase() === 'path';
      let len = 1; if (!isPath) { try { len = e.getTotalLength(); } catch (er) { return; } if (!len) return; }
      const m = tmp.getCTM() ? tmp.getScreenCTM().inverse().multiply(e.getScreenCTM()) : null;
      let rings;
      if (e.tagName.toLowerCase() === 'path') {
        const mm = m || { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
        rings = parseD(e.getAttribute('d')).map(function (r) { return thinPts(r.map(function (q) { return [mm.a * q[0] + mm.c * q[1] + mm.e, mm.b * q[0] + mm.d * q[1] + mm.f]; }), 0.2); });
      } else {
      const stepL = review ? 1.5 : 0.25, n = Math.min(review ? 8000 : 20000, Math.max(12, Math.ceil(len / stepL))), dl = len / n;
      // 1.3.86: one SVG path can hold many separate pieces (all the roads, a rough with holes). A jump between samples marks a new piece;
      // each piece becomes its own shape, and holes (pieces inside a bigger piece of the same path) are dropped
      rings = [[]]; let prev = null;
      for (let k = 0; k <= n; k++) { let q = e.getPointAtLength(Math.min(len, dl * k)); if (m) q = q.matrixTransform(m); const pt = [q.x, q.y]; if (prev && dist(prev, pt) > Math.max(2.5 * dl, 0.6)) rings.push([]); rings[rings.length - 1].push(pt); prev = pt; }
      }
      const sharp = surf(name)[3] === 'sharp', id0 = e.id && !P().shapes.some(function (x) { return x.id === e.id; }) ? e.id : null;
      if (reproj) rings = rings.map(function (r) { return r.map(reproj); });
      const good = rings.filter(function (r) { return r.length >= 3; });
      const info = good.map(function (r) { return { r: r, a: area(r), b: bbox(r) }; });
      // 1.3.100: even-odd nesting: a ring inside an odd number of others is a hole; inside an even number (an island in a hole) it's a shape of its own
      const contains = function (o, me) { const q = me.r[0]; return o !== me && o.a > me.a && q[0] >= o.b.x && q[0] <= o.b.x + o.b.w && q[1] >= o.b.y && q[1] <= o.b.y + o.b.h && inside(q, o.r); };
      info.forEach(function (me) { me.depth = strokeW ? 0 : info.filter(function (o) { return contains(o, me); }).length; });
      const isHole = function (k) { return !strokeW && info[k].depth % 2 === 1; };
      const nPieces = info.filter(function (me, k) { return !isHole(k); }).length, srcId = e.id || ('path ' + (ei + 1));
      const holesOf = {};
      if (!strokeW) info.forEach(function (me, k) { if (!isHole(k)) return; let best = -1; info.forEach(function (o, j) { if (j === k || isHole(j) || o.depth !== me.depth - 1 || !contains(o, me)) return; if (best < 0 || o.a < info[best].a) best = j; }); if (best >= 0) (holesOf[best] = holesOf[best] || []).push(simplify(me.r.concat([me.r[0]]), review ? 0.01 : 0.15).slice(0, -1)); });
      good.forEach(function (raw, ri) {
        if (strokeW) { const pts = simplify(raw, 0.3); if (pts.length < 2) return; shapes.push({ id: ri === 0 && id0 ? id0 : uid(), surface: name, kind: 'path', pts: pts, corners: pts.map(function () { return false; }), width: strokeW, src: 'imported ' + file.name }); return; }
        if (isHole(ri)) return;   // a hole
        let pts = simplify(raw.concat([raw[0]]), review ? 0.01 : (sharp ? 0.08 : 0.3)); pts.pop();   // 1.3.100: a finished file keeps its exact shape
        if (pts.length < 3 || area(pts) < 0.5) return;
        const sh = { id: ri === 0 && id0 ? id0 : uid(), surface: name, kind: 'area', pts: pts, corners: pts.map(function () { return review ? true : sharp; }), src: 'imported ' + file.name };   // a finished file's points are dense: kept straight between them so the shape looks exactly like the file
        if (holesOf[ri]) sh.holes = holesOf[ri].filter(function (h) { return h.length >= 3; });
        if (review && nPieces > 1) sh.srcMulti = { src: srcId, n: nPieces };   // 1.3.101: SVG Jobs stops a path with several pieces
        shapes.push(sh);
      });
      })(els[ei]);
    }
    document.body.removeChild(tmp);
    if (!shapes.length) { toast('No OPCD-coloured shapes found in that SVG.'); return; }
    // 1.3.97: line Claude Code's file up with your own tracing by matching greens and tees (its stated map square can't be trusted)
    if (review) {
      const mineS = (P().myTracing || P().shapes.filter(function (x) { return !isF(x); })).filter(function (x) { return (x.surface === 'Green' || x.surface === 'Tee') && x.kind !== 'path' && x.pts.length > 2; });
      const fileS = shapes.filter(function (x) { return (x.surface === 'Green' || x.surface === 'Tee') && x.pts.length > 2; });
      if (mineS.length >= 3 && fileS.length >= 3) {
        const A = mineS.map(function (x) { return { c: pcen(x.pts), s: x.surface }; }), B = fileS.map(function (x) { return { c: pcen(x.pts), s: x.surface }; });
        const score = function (dx, dy) { let n = 0; B.forEach(function (b) { const q = [b.c[0] + dx, b.c[1] + dy]; if (A.some(function (a) { return a.s === b.s && dist(a.c, q) < 6; })) n++; }); return n; };
        let best = { n: score(0, 0), dx: 0, dy: 0 };
        const Ag = A.filter(function (a) { return a.s === 'Green'; }), Bg = B.filter(function (b) { return b.s === 'Green'; });
        (Ag.length && Bg.length ? Ag : A).forEach(function (a) { (Ag.length && Bg.length ? Bg : B).forEach(function (b) { const dx = a.c[0] - b.c[0], dy = a.c[1] - b.c[1], n = score(dx, dy); if (n > best.n) best = { n: n, dx: dx, dy: dy }; }); });
        // refine: average of the matched pairs
        let sx = 0, sy = 0, k = 0; B.forEach(function (b) { const q = [b.c[0] + best.dx, b.c[1] + best.dy]; let m = null, md = 6; A.forEach(function (a) { if (a.s !== b.s) return; const d = dist(a.c, q); if (d < md) { md = d; m = a; } }); if (m) { sx += m.c[0] - b.c[0]; sy += m.c[1] - b.c[1]; k++; } });
        if (k) { best.dx = sx / k; best.dy = sy / k; }
        if (best.n >= Math.max(3, 0.3 * B.length) && (Math.abs(best.dx) > 0.05 || Math.abs(best.dy) > 0.05)) {
          const mv = function (q) { return [q[0] + best.dx, q[1] + best.dy]; };
          shapes.forEach(function (x) { x.pts = x.pts.map(mv); if (x.holes) x.holes = x.holes.map(function (h) { return h.map(mv); }); });
          reproj = reproj || true;
        }
        P().reviewAligned = { n: best.n, of: B.length, dx: +best.dx.toFixed(2), dy: +best.dy.toFixed(2) };
      }
    }
    if (reproj && !review) toast('That file is on another map square (EPSG ' + fromSq.epsg + ', ' + fromSq.size + ' m): every shape was moved onto this square by its real ground position.');
    if (review) {
      // 1.3.78: review Claude Code's finished file: it replaces the shapes (your hero features stay); your own tracing is kept so you can go back
      snapshot(); if (!P().myTracing) P().myTracing = P().shapes.filter(function (x) { return !isF(x); });
      P().shapes = P().shapes.filter(isF).concat(shapes); P().reviewFile = file.name; P().reviewAt = Date.now(); P().reviewOrig = {}; shapes.forEach(function (x) { P().reviewOrig[x.id] = shSig(x); });
      try { assignHoles(); } catch (e) {}
      save(); draw(); side(); drawUi();
      status('Checking Claude Code\'s file against your tracing…'); await new Promise(function (r) { setTimeout(r, 30); });
      try { const out = []; reviewChecks(P().shapes.filter(function (x) { return !isF(x); }), out); T.st.checks = out; T.st.showChecks = true; T.st.gi = {}; const first = groups()[0]; if (first) { T.st.curGroup = first.key; goGroup(first.key); } else side();
        status(out.length ? 'Claude Code\'s file is in. ' + out.length + ' things to look at (listed on the left).' : 'Claude Code\'s file is in. Nothing wrong found against your tracing.'); } catch (e) {}
      return;
    }
    snapshot(); P().shapes = P().shapes.concat(shapes); save(); draw(); side();
    status('Imported ' + shapes.length + ' shapes from ' + file.name + '. Each one is now an editable smooth curve.');
  }
  function exportSvg(withImagery) {
    const s = sq(), lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" width="' + s.size + 'mm" height="' + s.size + 'mm" viewBox="0 0 ' + s.size + ' ' + s.size + '" version="1.1">');
    lines.push('<!-- Course Builder tracer: 1 mm = 1 m, north up. Square: EPSG ' + s.epsg + ', SW corner E ' + s.e0 + ' N ' + s.n0 + ', size ' + s.size + ' m. -->');
    lines.push('<metadata><cbtracer square="' + esc(JSON.stringify(s)) + '"/></metadata>');
    lines.push('<sodipodi:namedview pagecolor="#ffffff" inkscape:document-units="mm"/>');
    if (withImagery) {
      lines.push('<g inkscape:groupmode="layer" id="layer_sat" inkscape:label="Satellite Imagery">');
      mapTiles(P().map || 'esri').forEach(function (t) { lines.push('<image x="' + t.x + '" y="' + t.y + '" width="' + t.w + '" height="' + t.w + '"' + (t.tf ? ' transform="' + t.tf + '"' : '') + ' preserveAspectRatio="none" xlink:href="' + esc(t.url) + '"/>'); });
      lines.push('</g>');
    }
    ORDER.forEach(function (name) {
      const list = P().shapes.filter(function (x) { return x.surface === name; });
      if (!list.length) return;
      lines.push('<g inkscape:groupmode="layer" id="layer_' + name.replace(/\W/g, '') + '" inkscape:label="' + esc(LAYER_NAME[name] || name) + '">');
      list.forEach(function (sh) {
        // 1.3.42: no stacked duplicate nodes (SVG Jobs can reject them)
        const p = (sh.kind === 'path' ? pathOutline(sh) : flatten(sh, 0.025)).filter(function (q, i, a) { return i === 0 || Math.abs(q[0] - a[i - 1][0]) > 0.002 || Math.abs(q[1] - a[i - 1][1]) > 0.002; });
        if (p.length > 3 && Math.abs(p[0][0] - p[p.length - 1][0]) <= 0.002 && Math.abs(p[0][1] - p[p.length - 1][1]) <= 0.002) p.pop();
        if (p.length < 3) return;
        lines.push('<path id="' + esc(sh.id) + '"' + (sh.hole ? ' data-hole="' + sh.hole + '"' : '') + ' style="fill:' + colorOf(name) + ';fill-opacity:1;stroke:none" d="M' + p.map(function (q) { return q[0].toFixed(3) + ',' + q[1].toFixed(3); }).join(' L') + ' Z' + holesD(sh).replace(/ M/g, ' M').replace(/(\d) (\-?\d)/g, '$1,$2') + '"' + (sh.holes && sh.holes.length ? ' fill-rule="evenodd"' : '') + '/>');
      });
      lines.push('</g>');
    });
    lines.push('</svg>');
    return lines.join('\n');
  }
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
  function fileBase() { return (P().name || 'course').replace(/[^\w-]+/g, '_'); }
  // 1.3.33: send the hero features on their own, so a helper can start preparing them while the rest of the build carries on
  // 1.3.39: remember (in the project) that the hero features were sent, and what was sent
  function featSig() { return JSON.stringify(P().shapes.filter(isF).map(function (f) { return [f.id, f.name || '', f.fkind, (f.photos || []).length, (f.notes || '').length, JSON.stringify(f.pts || f.points || f.x || '')]; })); }
  async function sendFeatures() {
    const api = T.api, c = api.S.current, feats = P().shapes.filter(isF);
    if (!feats.length) return;
    if (!c || c.demo) { download(fileBase() + '_features.json', JSON.stringify(featuresJson(), null, 2), 'application/json'); toast('No course folder open: downloaded the features file instead.'); return; }
    try {
      if (await api.permOf(c.handle, true) !== 'granted') throw new Error('folder access was not allowed');
      const cDir = await api.courseDir(c, false);
      const rel = 'tracer/' + fileBase() + '_features.json';
      await api.writeFile(cDir, rel, new Blob([JSON.stringify(featuresJson(), null, 2)], { type: 'application/json' }));
      await api.writeFile(cDir, 'tracer/' + fileBase() + '_tracer.json', new Blob([JSON.stringify(P())], { type: 'application/json' }));
      const first = !P().featSentAt;
      const n = await api.writeInbox('HERO FEATURES FROM THE TRACER' + (first ? '' : ' (updated)'),
        'From my dashboard: I marked ' + feats.length + ' hero feature' + (feats.length === 1 ? '' : 's') + ' in the Tracer: ' + feats.map(function (f) { return (f.name || f.fkind) + ' (' + f.fkind + ', ' + (f.photos || []).length + ' photos)'; }).join(', ') + '. Details, exact positions and photos: ' + rel + ' and tracer/features/.\n' +
        'Start now, in the background, without waiting for Phase 4 and without slowing the main build: one helper agent per feature (at most 3 at a time). Each one gathers references (my photos, reference_photos, the aerial, USGS lidar heights at the spot), writes the measurements, and makes a first build of the feature in its own test scene or .blend (never in the course file), checked against the photos, by the hero method and the locked recipes. Show it on my dashboard as prepared-ahead work on the Phase 4 step ("prep": "working", then "ready" with a prep_note). In Phase 4 the main build places the approved pieces. Ask me only for photos or answers you can\'t find.' + (first ? '' : ' This is an update: keep what you have, and only redo the features I changed or added.'));
      P().featSentAt = Date.now(); P().featSig = featSig(); save(true); side();
      toast('Sent to Claude Code (inbox item ' + n + '). A helper starts on your hero features now.');
    } catch (e) { toast('Could not send: ' + e.message); }
  }
  async function saveToCourse(send) {
    const api = T.api, c = api.S.current;
    assignHoles();
    if (!c || c.demo) { download(fileBase() + '_traced.svg', exportSvg(false), 'image/svg+xml'); download(fileBase() + '_tracer.json', JSON.stringify(P()), 'application/json'); toast('No course folder open: downloaded the SVG and project instead.'); return; }
    try {
      if (await api.permOf(c.handle, true) !== 'granted') throw new Error('folder access was not allowed');
      const cDir = await api.courseDir(c, false);
      const svgRel = 'Inkscape/' + fileBase() + '_traced.svg';
      await api.writeFile(cDir, svgRel, new Blob([exportSvg(false)], { type: 'image/svg+xml' }));
      await api.writeFile(cDir, 'Inkscape/' + fileBase() + '_traced_with_aerial.svg', new Blob([exportSvg(true)], { type: 'image/svg+xml' }));
      await api.writeFile(cDir, 'tracer/' + fileBase() + '_tracer.json', new Blob([JSON.stringify(P())], { type: 'application/json' }));
      const nf = P().shapes.filter(isF).length;
      if (nf) await api.writeFile(cDir, 'tracer/' + fileBase() + '_features.json', new Blob([JSON.stringify(featuresJson(), null, 2)], { type: 'application/json' }));
      T.st.dirty = false;
      T.st.savedTo = (c.folderPath ? c.folderPath + '\\' : '') + svgRel.replace(/\//g, '\\');
      if (!send) { toast('Saved to ' + T.st.savedTo); side(); return; }
      T.st.sentAt = Date.now(); P().sentAt = T.st.sentAt; save(true);
      const cnt = {}; P().shapes.filter(function (x) { return !isF(x); }).forEach(function (x) { cnt[x.surface] = (cnt[x.surface] || 0) + 1; });
      const ch = T.st.checks || [];
      const n = await api.writeInbox('TRACING FROM THE TRACER', 'From my dashboard: I traced the course in the app\'s Tracer. Shapes (' + P().shapes.filter(function (x) { return !isF(x); }).length + '): ' + Object.keys(cnt).map(function (k) { return k + ' ' + cnt[k]; }).join(', ') + '.\n' +
        'Files: ' + svgRel + ' (OPCD colours, 1 mm = 1 m, square EPSG ' + sq().epsg + ' SW ' + sq().e0 + ', ' + sq().n0 + ', ' + sq().size + ' m; no imagery), Inkscape/' + fileBase() + '_traced_with_aerial.svg (same, with the aerial layer) and tracer/' + fileBase() + '_tracer.json (the editable project).\n' +
        (P().shapes.some(function (x) { return x.draft; }) ? 'Some shapes are still map drafts I have not checked; treat those as drafts.\n' : '') +
        (ch.length ? 'The tracer\'s check found: ' + ch.slice(0, 12).map(function (x) { return x.text; }).join(' | ') + '\n' : '') +
        (P().shapes.some(function (x) { return x.teeOk; }) ? 'I accepted ' + P().shapes.filter(function (x) { return x.teeOk; }).length + ' tee boxes as drawn even though the lidar shows some slope: in the "Check the tracing lines up with the terrain" step, line each tee up with its flat pad on the lidar (move or trim it only to fit the pad, keep its size and direction) and show the changes in that one review.\n' : '') + (P().holes && P().holes.length ? 'Hole numbers: the Tracer pulled ' + P().holes.length + ' hole lines from OpenStreetMap (tee to green, with par) and put a hole number on every shape: data-hole="N" on each path in the SVG, "hole" on each shape and the hole lines in "holes" in tracer/' + fileBase() + '_tracer.json. Use them for the Hole 1 to Hole 18 layers and don\'t ask me. ' + P().shapes.filter(function (x) { return !isF(x) && !x.hole; }).length + ' shapes are more than 70 m from every hole line (no number): place those yourself.\n' : 'Hole numbers: OpenStreetMap had no hole lines for this course, so the shapes have no hole numbers. Number them yourself from the scorecard and the course layout and show me the numbering in the one review; don\'t stop to ask.\n') + 'Course edge: there is no course outline (I removed it). The course is everything I drew: the edge is the outside of all my shapes, wrapped tightly. Never delete, clip or move any of my shapes. Don\'t use an OpenStreetMap course outline.\n' + 'Creeks: use my creek lines at the width I set in the Tracer (centre line and width as drawn). Don\'t widen them from the lidar or the aerial; they always go on the Creek/water layer, never Concrete.\n' + 'Paving: use my Concrete shapes exactly as drawn (car parks, drives, building pads, cart paths). Never generate paving from the aerial or the lidar. A building with no pad: its footprint (OpenStreetMap, else Microsoft US Building Footprints) grown 1 m with sharp corners, listed in the review.\n' + (P().shapes.some(function (x) { return x.surface === 'Deep Rough'; }) ? 'Deep rough: I outlined the woods and brush myself (Deep Rough shapes). Use them as drawn: they are the only deep rough inside the course. Fill every empty space inside the course edge with rough: everything that isn\'t already a fairway, green, tee, bunker, water, paving or my deep rough, including under single trees. Never over houses or roads outside the course edge. Don\'t add deep rough from tree canopy; ask me if a big area looks wrong.\n' : 'Deep rough: I didn\'t mark any woods or brush. Fill every empty space inside the course edge with rough. Never draw deep rough yourself; ask me once in the review whether there are woods or brush to add.\n') + (nf ? 'Hero features I marked (' + nf + '): tracer/' + fileBase() + '_features.json (kind, name, notes, exact position and size, photos in tracer/features). Use them for the Phase 4 hero builds: positions, sizes and photo sets come from there; ask me only for what is missing.\n' : '') + 'First, in BUILD_STATUS.json set Phase 3 back to the step where you bring my tracing in and finish it (status "now") and every Phase 3 step after it to "todo", so my dashboard doesn\'t show the SVG Jobs upload as my turn until you\'ve finished the file and I\'ve approved it.\n' + (T.st.checks && !T.st.checks.length && P().checkedAt ? 'The Tracer\'s Check passed with no problems (' + P().shapes.filter(function (x) { return !isF(x); }).length + ' shapes, SVG Jobs rules): my shapes are clean. Don\'t re-check or redraw them. ' : 'I fixed the Tracer\'s checks in the app: don\'t re-check or redraw my shapes. ') + 'Do the finish by script in one pass (aim for about 10 minutes). The finish gate is a script too (about 5 minutes): it checks what you added (rough, collars, joins, the layer order and the written file), never a long hand check of my shapes. Don\'t send me check items one by one.\n' + (/lidar/i.test(sq().from || '') ? '' : 'My tracing is on a map square from a name search (EPSG ' + sq().epsg + ', SW corner ' + sq().e0 + ', ' + sq().n0 + ', ' + sq().size + ' m), not the course lidar square. Move every shape onto the lidar square by its real ground position (E/N in this EPSG; reproject if the lidar uses another), using tracer/' + fileBase() + '_tracer.json, before you bring it into the course SVG. If the lidar square isn\'t made yet, make it first. Don\'t ask me to switch squares.\n') + (P().reviewFile ? (function () { const df = reviewDiff(), L = function (a) { return a.slice(0, 80).map(function (x) { return typeof x === 'string' ? x : x.id + ' (' + x.surface + ')'; }).join(', ') + (a.length > 80 ? ', …' : ''); }; return 'REVIEW OF YOUR FINISHED FILE (' + P().reviewFile + '): keep your file exactly as it is and apply ONLY my changes, by shape id. Never replace your file with my export: the Tracer simplifies shapes, which makes thin spots and sharp corners. ' + (df.changed.length + df.added.length + df.deleted.length ? 'Changed (take these shapes from my export, matched by id): ' + (L(df.changed) || 'none') + '. Added (from my export): ' + (L(df.added) || 'none') + '. Deleted: ' + (L(df.deleted) || 'none') + '. Smooth each changed or added shape to the SVG Jobs rules (no necks under 0.35 m, no sharp corners where the surface is smooth) before you put it in.' : 'I changed nothing: your file is approved as it is.') + ' Then re-run the finish gate and the SVG Jobs checks and show me the result once. Ignore the rest of this message. '; })() : '') + 'Treat this as my tracing (Phase 3): bring it into the course SVG with the right layer names, add the in-between turf (collars, semi-rough, rough, deep rough, gap fill) by the playbook rules, join same-colour shapes, run the layer-order and SVG Jobs checks, and show me the result before SVG Jobs.');
      if (nf) { P().featSentAt = P().featSentAt || Date.now(); P().featSig = featSig(); save(true); }
      toast('Saved and sent to Claude Code (inbox item ' + n + '). Back to your Phase 3 dashboard.');
      if (T.api && T.api.goDash) setTimeout(function () { T.api.goDash(3); }, 600);
    } catch (e) { toast('Could not save to the course folder: ' + e.message); }
  }
  async function loadGpl(file) {
    const pal = {}; (await file.text()).split(/\r?\n/).forEach(function (l) { const m = l.match(/^\s*(\d+)\s+(\d+)\s+(\d+)\s+(.+)$/); if (!m) return; const name = m[4].replace(/#[0-9a-f]{6}\s*/i, '').split(' - ')[0].trim(); const hex = '#' + [m[1], m[2], m[3]].map(function (v) { return (+v).toString(16).padStart(2, '0'); }).join('').toUpperCase(); const sname = SURF.find(function (s) { return s[0].toLowerCase() === name.toLowerCase(); }); if (sname) pal[sname[0]] = hex; });
    if (!Object.keys(pal).length) { toast('No OPCD surface names found in that palette file.'); return; }
    P().palette = pal; save(); draw(); side(); toast('Palette loaded: ' + Object.keys(pal).length + ' surfaces.');
  }

  // ---------------- panels ----------------
  function drawBar() {
    const b = T.root.querySelector('#trBar'); if (!b) return;
    if (!sq() || !T.svg) { b.innerHTML = ''; return; }
    const tool = function (t, lab, k) { return '<button type="button" class="btn small-btn' + (T.st.tool === t ? ' on' : '') + '" data-tr="tool" data-t="' + t + '" title="' + k + '">' + lab + ' (' + k + ')</button>'; };
    b.innerHTML = tool('select', 'Select', 'V') + tool('draw', 'Draw', 'P') + tool('path', 'Path', 'L') + tool('hand', 'Hand', 'H') + tool('push', 'Brush', 'B') + tool('wand', 'Fill', 'W') +
      '<button type="button" class="btn small-btn" data-tr="undo" title="Ctrl+Z">Undo</button><button type="button" class="btn small-btn" data-tr="redo" title="Ctrl+Y">Redo</button>' +
      '<span class="tr-sep"></span>' + Object.keys(MAPS).filter(function (k) { return !MAPS[k].hidden; }).map(function (k) { return '<button type="button" class="btn small-btn' + ((P().map || 'esri') === k && T.st.mapOn ? ' on' : '') + '" data-tr="map" data-m="' + k + '" title="' + esc(MAPS[k].note) + '">' + MAPS[k].label + (MAPS[k].wayback && seasonsReady() && P().seasons[MAPS[k].wayback] ? ' \'' + P().seasons[MAPS[k].wayback].date.slice(2, 4) : '') + '</button>'; }).join('') +
      (function () {   // 1.3.109: every dated photo of this place, to pick the clearest one
        const ss = P().seasons;
        if (!seasonsReady() || !ss.all) return '<button type="button" class="btn small-btn" data-tr="findDates" title="Finds every dated Esri photo of this place, so you can pick the clearest">Photo dates…</button>';
        const mo = function (d) { const m = +d.slice(5, 7); return m >= 5 && m <= 9 ? 'summer' : (m === 12 || m <= 2) ? 'winter' : m <= 4 ? 'spring' : 'autumn'; };
        const cur = P().map === 'photo' && ss.pick ? ss.pick.rel : null;
        return '<select id="trDate" title="Every dated Esri photo of this place. Pick the one where the green, tee and bunker edges are clearest."><option value="">Photo dates (' + ss.all.length + ')</option>' + ss.all.map(function (v, i) { return '<option value="' + i + '"' + (cur === v.rel ? ' selected' : '') + '>' + v.date + ' (' + mo(v.date) + ')</option>'; }).join('') + '</select>';
      })() +
      '<button type="button" class="btn small-btn" data-tr="reloadMap" title="Downloads the map again, if a piece is missing (dark square)">Reload map</button>' +
      '<button type="button" class="btn small-btn" data-tr="recentre" title="Moves the square so the golf course is in the middle (same size, or bigger if the course doesn\'t fit)">Centre on course</button>' +
      '<button type="button" class="btn small-btn" data-tr="newSquare" title="Pick a different place or square size">Map area</button>' +
      '<span class="tr-sep"></span><label class="small soft"><input type="checkbox" id="trOutl"' + (T.st.outlines ? ' checked' : '') + '> Outlines</label>' +
      '<label class="small soft" title="Snap to neighbours: a point placed or dragged near another shape lands exactly on its edge, and two points in a row on the same shape follow its edge between them, so shapes meet with no gap or overlap. Hold Alt to place one point freely."><input type="checkbox" id="trSnap"' + (snapOn() ? ' checked' : '') + '> Snap</label>' +
      '<label class="small soft" title="Smooth edges: Through points = the curve goes through every point you click. BSpline = like Inkscape\'s BSpline tool, the curve is pulled towards each point, always smooth, never bulges past your points. Corners (C) stay sharp either way."><select id="trCurve"><option value="through"' + (P().curve === 'bspline' ? '' : ' selected') + '>Curves: through points</option><option value="bspline"' + (P().curve === 'bspline' ? ' selected' : '') + '>Curves: BSpline</option></select></label>' +
      '<label class="small soft" title="How solid the shapes are (like Inkscape\'s layer opacity). 100 % hides the aerial under them.">Opacity <input type="range" id="trOpa" min="0" max="100" step="5" value="' + Math.round(opa() * 100) + '" style="width:80px;vertical-align:middle"> <span id="trOpaV">' + Math.round(opa() * 100) + '%</span></label>' +
      '<button type="button" class="btn small-btn" data-tr="fit" title="F">Fit</button>';
  }
  function side() {
    drawBar();
    const sd = T.root.querySelector('#trSide'); if (!sd) return;
    const s = sq(), sh = selShape();
    let h = '<section class="tr-card"><div class="row between"><h2>Tracer</h2><span class="mute small">' + (s ? s.size + ' m · EPSG ' + s.epsg : 'no square yet') + '</span></div>' +
      '<input id="trName" value="' + esc(P().name || '') + '" placeholder="Course name" class="tr-in">';
    if (!s) { sd.innerHTML = h + '<p class="small soft">Set up the map square on the right to start.</p></section>'; return; }
    // 1.3.32: the order to work in, with ticks
    {
      const shapes = P().shapes.filter(function (x) { return !isF(x); }), drafts = shapes.filter(function (x) { return x.draft; }).length;
      const ch = T.st.checks, errs = ch ? ch.filter(function (c) { return c.lv === 'error'; }).length : -1;
      const lidarSq = /lidar/i.test(s.from || ''), sent = !!(T.st.sentAt || P().sentAt);
      const steps = [
        [true, 'Map area set', lidarSq ? 'your course\'s lidar square' : 'from a name search'],
        [shapes.length > 0, 'Starting shapes', 'get what Fairway Mapper has, then trace the rest layer by layer'],
        [shapes.length > 0 && drafts === 0, 'Check and keep the drafts', drafts ? drafts + ' still dashed' : 'all kept'],
        [shapes.some(function (x) { return x.surface === 'Deep Rough' && !x.draft; }), 'Mark woods and brush as Deep Rough', 'check the Deep Rough layer (▸) for Fairway Mapper\'s, then press 7 and outline the rest (the Winter photo shows them best)'],
        [P().shapes.some(isF), 'Mark hero features (★)', 'bridges, walls, buildings: one click each (optional)'],
        [ch != null && errs === 0, 'Press Check', ch == null ? 'not run yet' : errs ? errs + ' to fix' : 'no problems'],
        [sent, 'Save and send to Claude Code', sent ? 'sent' : 'last step']
      ];
      const next = steps.findIndex(function (x) { return !x[0]; });
      // 1.3.67: how to use the Tracer, open the first time, then folded away
      // 1.3.84: the review of Claude Code's finished file sits at the top, above the help, so it can't be missed
      if (P().sentAt || P().reviewFile) h += '<div class="tr-shapes0" style="margin-bottom:10px"><div class="small"><b>' + (P().reviewFile ? 'Reviewing Claude Code\'s file' : 'Claude Code\'s finished file') + '</b>' + (P().reviewFile ? ': ' + esc(P().reviewFile) + (P().reviewAligned ? ' (lined up with your tracing on ' + P().reviewAligned.n + ' of ' + P().reviewAligned.of + ' greens and tees)' : '') + '. Check it, fix anything, then Save and send.' : ': load it here to see the rough and check everything against your tracing.') + '</div><div class="row">' +
        '<button type="button" class="btn small-btn' + (P().reviewFile ? '' : ' primary') + '" data-tr="reviewAuto">' + (P().reviewFile ? 'Load it again' : 'Show Claude Code\'s file (with the rough)') + '</button>' +
        (P().myTracing ? '<button type="button" class="btn small-btn" data-tr="backMine">Back to my tracing</button>' : '') + '</div></div>';
      h += '<details class="tr-help"' + (P().helpSeen ? '' : ' open') + '><summary>How to use the Tracer</summary>' +
        '<ol class="small">' +
        '<li><b>Get from Fairway Mapper</b> (step 2) brings in what is already mapped, plus the hole numbers. It comes in <b>dashed</b>: check each one against the photo, fix it, then Keep.</li>' +
        '<li><b>Go down the layers, top first</b> (Concrete, Creek, Lake, Bunkers, Tees, Greens, Fairways, Deep Rough). Click a layer\'s name to draw it; ▸ lists its shapes, 👁 hides it, 🗑 deletes it.</li>' +
        '<li><b>Draw:</b> click around the edge. Click the first point again (or Enter) to close it. A mis-click: Backspace or Ctrl+Z. Esc cancels. It stays on that surface, so your next click starts another one; drag to move the map; V to select and fix a shape.</li>' +
        '<li><b>Fix a shape:</b> click it, drag a point to move it, click the edge to add a point, Delete removes a selected point, C makes a point a sharp corner. Hold Shift and drag to move the whole shape.</li>' +
        '<li><b>You draw:</b> greens, fairways, tees, bunkers, water, cart paths, car parks and building pads, and the woods and brush as Deep Rough. <b>Claude Code fills the rough</b> between and around your shapes.</li>' +
        '<li><b>Mark hero features</b> (★): one click on each bridge, wall or building, then name it and add photos.</li>' +
        '<li><b>Press Check</b>, fix what it lists (most have a one-click fix), then <b>Save and send to Claude Code</b>.</li>' +
        '</ol>' +
        '<div class="small"><b>Keys:</b> V select · P draw · L path · H move the map · 1–0 pick a surface · G hero feature · F zoom to the shape · N next draft · K keep it · Ctrl+Z undo · Ctrl+S save. Scroll to zoom; drag empty map (or hold Space) to move it.</div>' +
        '<div class="small"><b>Map:</b> Aerial, NAIP, Summer and Winter photos (Winter shows the ground under trees), Lidar. Opacity lets the photo show through; Outlines shows edges only.</div>' +
        (P().helpSeen ? '' : '<div class="row"><button type="button" class="btn small-btn" data-tr="helpSeen">Got it</button></div>') +
        '</details>';
      h += '<ol class="tr-steps">' + steps.map(function (x, i) { return '<li class="' + (x[0] ? 'ok' : i === next ? 'now' : '') + '"><b>' + (x[0] ? '✓ ' : '') + esc(x[1]) + '</b><span class="small mute">' + esc(x[2]) + '</span>' + (i === 1 ? layersHtml() : '') + '</li>'; }).join('') + '</ol>';
    }
    h += '<div class="tr-surfs">' + SURF.map(function (x) { return '<button type="button" class="tr-surf' + (T.st.surface === x[0] ? ' on' : '') + '" data-tr="surf" data-s="' + esc(x[0]) + '"><i style="background:' + colorOf(x[0]) + '"></i>' + (x[2] ? '<b>' + x[2] + '</b> ' : '') + esc(x[0]) + ' <span class="mute">' + P().shapes.filter(function (q) { return q.surface === x[0]; }).length + '</span></button>'; }).join('') + '</div></section>';
    if (sh && isF(sh)) {
      h += '<section class="tr-card tr-selcard"><div class="row between"><b>★ Hero feature</b><span class="mute small">' + (sh.kind === 'pin' ? 'pin' : sh.kind === 'area' ? Math.round(area(flatten(sh, 0.05))) + ' m²' : Math.round(lineLen(sh)) + ' m long') + '</span></div>' +
        '<label class="small soft">Kind <select id="trFKind">' + FKINDS.map(function (x) { return '<option' + (x[0] === sh.fkind ? ' selected' : '') + '>' + x[0] + '</option>'; }).join('') + '</select></label>' +
        '<input id="trFName" class="tr-in" value="' + esc(sh.name || '') + '" placeholder="Name (e.g. Hole 7 stone bridge)">' +
        '<textarea id="trFNotes" class="tr-in" rows="3" placeholder="What it is and what matters (stone arch, wood rails, about 3 m high, matches the clubhouse...)">' + esc(sh.notes || '') + '</textarea>' +
        '<div class="tr-photos">' + (sh.photos || []).map(function (r, i) { const u = T.photoUrls[r]; if (!u) loadPhoto(r); return '<span class="tr-ph">' + (u ? '<img src="' + u + '" alt="">' : '<i>…</i>') + '<button type="button" data-tr="delPhoto" data-i="' + i + '" title="Remove">×</button></span>'; }).join('') + '</div>' +
        '<div class="row"><label class="btn small-btn">Add photos<input type="file" id="trFPhotos" accept="image/*" multiple hidden></label><button type="button" class="btn small-btn" data-tr="del">Delete (Del)</button></div>' +
        '<div class="small mute">Photos are saved in your course folder (tracer/features). Drag the points to fit it to the aerial.</div></section>';
    } else if (sh) {
      const a = area(outline(sh));
      h += '<section class="tr-card tr-selcard"><div class="row between"><b>' + esc(sh.surface) + (sh.kind === 'path' ? ' path' : '') + (sh.draft ? ' · <span style="color:var(--gold)">draft</span>' : '') + '</b><span class="mute small">' + a.toFixed(0) + ' m²</span></div>' +
        (sh.src ? '<div class="small mute">From ' + esc(sh.src) + '</div>' : '') +
        '<div class="row">' + (sh.draft ? '<button type="button" class="btn small-btn primary" data-tr="keep">Keep (K)</button>' : '') +
        '<button type="button" class="btn small-btn" data-tr="del">Delete (Del)</button>' +
        (sh.kind === 'path' ? '<label class="small">Width <input type="number" id="trW" value="' + (sh.width || 2.5) + '" step="0.1" min="0.5" max="20" style="width:64px"> m</label>' : '<button type="button" class="btn small-btn" data-tr="corner" title="C">' + (T.st.selPt >= 0 && sh.corners && sh.corners[T.st.selPt] ? 'Smooth point' : 'Sharp point') + ' (C)</button>' + (sharpCount(sh) || isDense(sh) ? '<button type="button" class="btn small-btn" data-tr="smoothSh" title="Turns every sharp point into a smooth curve' + (isDense(sh) ? ' and thins the ' + sh.pts.length + ' points (stays within 15 cm)' : '') + '">Make smooth</button>' : '')) +
        '</div><label class="small soft">Surface <select id="trSurfSel">' + SURF.map(function (x) { return '<option' + (x[0] === sh.surface ? ' selected' : '') + '>' + esc(x[0]) + '</option>'; }).join('') + '</select></label>' +
        ((P().holes || []).length && sh.kind !== 'path' ? '<label class="small soft">Hole <select id="trHoleSel"><option value="">' + (sh.hole ? 'auto (' + sh.hole + ')' : 'auto') + '</option>' + P().holes.map(function (h) { return '<option value="' + h.ref + '"' + (sh.holeSet && sh.hole === h.ref ? ' selected' : '') + '>Hole ' + h.ref + '</option>'; }).join('') + '<option value="P"' + (sh.holeSet && sh.hole === 'P' ? ' selected' : '') + '>Practice / range</option></select></label>' : '') +
        '<div class="small mute">Drag a point to move it. Click the edge to add a point. Delete removes a selected point. Hold Shift and drag to move the whole shape.</div></section>';
    }
    const feats = P().shapes.filter(isF);
    h += '<section class="tr-card"><h3>Hero features ' + (feats.length ? '<span class="mute">(' + feats.length + ')</span>' : '') + '</h3><div class="small mute">Mark every bridge, wall, building, waterfall and other built thing you want made well, with photos. Claude Code uses them for the hero builds. They don\'t go into the SVG Jobs file.</div>' +
      '<div class="tr-fkinds">' + FKINDS.map(function (x) { return '<button type="button" class="tr-surf' + (T.st.tool === 'feature' && T.st.fkind === x[0] ? ' on' : '') + '" data-tr="fkind" data-k="' + x[0] + '"><i style="background:' + FCOL + '"></i>' + x[0] + '</button>'; }).join('') + '</div>' +
      (feats.length ? '<div class="tr-flist">' + feats.map(function (f) { return '<div class="tr-frow' + (f.id === T.st.sel ? ' on' : '') + '"><span class="small">★ ' + esc(f.name || f.fkind) + ' <span class="mute">' + (f.photos || []).length + ' photo' + ((f.photos || []).length === 1 ? '' : 's') + '</span></span><button type="button" class="btn small-btn" data-tr="goF" data-id="' + f.id + '">Go</button></div>'; }).join('') + '</div>' +
        (P().featSentAt && P().featSig === featSig() ? '<div class="small" style="color:#6fd08c">✓ Sent to Claude Code. A helper is preparing them in the background, nothing to do here.</div>' :
        '<div class="row"><button type="button" class="btn small-btn primary" data-tr="sendFeat">' + (P().featSentAt ? 'Send my changes to Claude Code' : 'Start these now') + '</button></div>' +
        (P().featSentAt ? '' : '<div class="row"><button type="button" class="btn small-btn" data-tr="featAlready">I already sent these</button></div>') + '<div class="small mute">' + (P().featSentAt ? 'You changed or added features since you sent them.' : 'A helper agent starts preparing them in the background straight away (photos, measurements, a test build of each), while the rest of the build carries on. You don\'t have to wait for Phase 4.') + '</div>') : '') + '</section>';
    const dr = P().shapes.filter(function (x) { return x.draft; }).length;
    const ch = T.st.checks;
    h += '<section class="tr-card"><div class="row between"><h3>Check (SVG Jobs rules)</h3><button type="button" class="btn small-btn" data-tr="check">Check</button></div>';
    if (ch) {
      const gs = groups(), er = gs.filter(function (x) { return x.lv === 'error'; }).reduce(function (a, x) { return a + x.items.length; }, 0), wa = gs.filter(function (x) { return x.lv !== 'error'; }).reduce(function (a, x) { return a + x.items.length; }, 0);
      h += '<div class="small ' + (er ? 'tr-bad' : 'tr-good') + '">' + (er ? er + ' to fix before SVG Jobs' : 'Ready for SVG Jobs') + (wa ? ' · ' + wa + ' to look at' : '') + ' · ' + P().shapes.length + ' shapes</div>';
      if (!groups().length) h += '<div class="small tr-good">No problems found.</div>';
      h += '<div class="tr-checks">' + groups().map(function (g) {
        const t = GTEXT[g.key] || [g.items[0].text, g.items[0].text], n = g.items.length, at = T.st.gi && T.st.gi[g.key] != null ? T.st.gi[g.key] + 1 : 0;
        const txt = g.key in GTEXT ? n + ' ' + t[n === 1 ? 0 : 1] : g.items[0].text + (n > 1 ? ' (' + n + ')' : '');
        const tip = g.key === 'tee' && n === 1 ? g.items[0].text : '';
        return '<div class="tr-chk ' + g.lv + (T.st.curGroup === g.key ? ' cur' : '') + '"><span class="small" title="' + esc(tip) + '">' + esc(txt) + '</span><span class="row" style="gap:4px;flex-wrap:nowrap">' + (FIX_LABEL[g.key] ? '<button type="button" class="btn small-btn primary" data-tr="fixG" data-k="' + g.key + '" title="Fixes these here, so Claude Code doesn\'t have to">' + FIX_LABEL[g.key] + '</button>' : '') + (g.key === 'same' ? '<span class="small mute">No action needed</span>' : '<button type="button" class="btn small-btn" data-tr="goG" data-k="' + g.key + '">' + (n > 1 ? (at ? at + ' of ' + n + ' · Next' : 'Go to 1 of ' + n) : 'Go') + '</button>') + '</span></div>';
      }).join('') + '</div>';
      if (T.st.teeNote) h += '<div class="small soft">' + esc(T.st.teeNote) + (/Couldn't check/.test(T.st.teeNote) ? ' <button type="button" class="btn small-btn" data-tr="teeRetry">Try again</button>' : '') + '</div>';
    } else h += '<div class="small mute">Finds what SVG Jobs would reject (outside the square, crossed edges, tiny shapes, bunkers into greens) and checks the tees are flat on the lidar.</div>';
    h += '</section>';
    const notLidar = !/lidar/i.test(s.from || '');
    h += '<section class="tr-card"><h3>Finish</h3>' +

      '<div class="row"><button type="button" class="btn primary" data-tr="send">Save and send to Claude Code</button></div>' +
      '<div class="small mute">Saves your tracing into the course folder and tells Claude Code to finish it: it adds the collars, rough and deep rough and joins the shapes.</div>' +
      '<div class="small soft">Saves to: <code>' + esc(((T.api && T.api.S.current && T.api.S.current.folderPath) ? T.api.S.current.folderPath + '\\' : '') + 'Inkscape\\' + fileBase() + '_traced.svg') + '</code>' + (T.st.savedTo ? ' (last saved ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + ')' : '') + '</div>' +
      '<details class="small"><summary>Other ways to save</summary>' +
      '<div class="tr-opt2"><button type="button" class="btn small-btn" data-tr="save">Save without sending</button><div class="mute">Puts your tracing in the course folder but doesn\'t tell Claude Code yet. Use it if you\'re not finished.</div></div>' +
      '<div class="tr-opt2"><button type="button" class="btn small-btn" data-tr="dlSvg">Download the drawing</button><div class="mute">A copy of the tracing to open in Inkscape yourself. You don\'t need this normally.</div></div>' +
      '<div class="tr-opt2"><button type="button" class="btn small-btn" data-tr="dlProj">Download a backup</button><div class="mute">A copy of your work you can open again later or on another PC.</div></div>' +
      '<div class="mute">Your work also saves itself in this browser as you go.</div></details>' +
      '<details class="small"><summary>Settings (you can usually ignore these)</summary>' +
      '<div class="tr-opt2"><div><b>Map area:</b> ' + esc((s.from || '').replace(/^search:\s*/i, '').replace(/,\s*\d+$/, '').replace(/^course lidar square$/i, 'your course\'s lidar square')) + ', ' + (s.size / 1000).toFixed(2) + ' km square</div><div class="mute" title="SW corner E ' + s.e0 + ' N ' + s.n0 + ', EPSG ' + s.epsg + '">The square of ground you\'re tracing on.</div><button type="button" class="btn small-btn" data-tr="newSquare">Change the map area</button><div class="mute">Only if the map shows the wrong place.</div></div>' +
      '<div class="tr-opt2"><label class="small"><b>Cart path width</b> <input type="number" id="trPW" value="' + (P().pathWidth || 2.5) + '" step="0.1" min="1" max="6" style="width:64px"> m</label><div class="mute">How wide new cart paths are drawn (2.5 m is normal).</div></div>' +
      '<div class="tr-opt2"><label class="btn small-btn">Load OPCD colours<input type="file" id="trGpl" accept=".gpl" hidden></label><div class="mute">Only if OPCD ever changes its surface colours. The right colours are already built in.</div></div>' +
      '<div class="mute" style="font-size:11px">Map credits: ' + Object.keys(MAPS).map(function (k) { return MAPS[k].note; }).join(' · ') + '. Map shapes and search © OpenStreetMap contributors (ODbL).</div></details></section>';
    h += '<p class="small mute">Keys: V select · P draw · L path · G hero feature · H hand (or hold Space) · 1-9, 0 surface · K keep · N next draft · C sharp point · Del delete · Q next map · E hide map · F fit · Ctrl+Z / Ctrl+Y · Enter finishes a shape.</p>';
    sd.innerHTML = h;
  }

  // ---------------- events ----------------
  function goTo(item) {
    const sh = P().shapes.find(function (x) { return x.id === item.id; });
    if (!sh) { if (item.at) { zoomTo({ x: item.at[0] - 40, y: item.at[1] - 40, w: 80, h: 80 }); T.st.flash = item.at; draw(); side(); } return; }
    T.st.sel = sh.id; T.st.selPt = -1; T.st.tool = 'select';
    zoomTo(bbox(outline(sh))); T.st.flash = item.at || null; draw(); side();
  }
  function nextDraft() {
    const ds = P().shapes.filter(function (x) { return x.draft; }); if (!ds.length) { toast('No drafts left.'); return; }
    const i = ds.findIndex(function (x) { return x.id === T.st.sel; });
    goTo(ds[(i + 1) % ds.length]);
  }
  function delSel() {
    const sh = selShape(); if (!sh) return;
    snapshot();
    const min = sh.kind === 'path' ? 2 : 3;
    if (T.st.selPt >= 0 && sh.pts.length > min) { sh.pts.splice(T.st.selPt, 1); if (sh.corners) sh.corners.splice(T.st.selPt, 1); T.st.selPt = -1; }
    else { P().shapes = P().shapes.filter(function (x) { return x !== sh; }); T.st.sel = null; T.st.selPt = -1; }
    save(); draw(); side();
  }
  function onClick(e) {
    const b = e.target.closest('[data-tr]'); if (!b) return;
    const a = b.dataset.tr, sh = selShape();
    if (a === 'useCourse') useCourse();
    else if (a === 'find') find();
    else if (a === 'pick') { const x = T.found[+b.dataset.i]; const size = +document.getElementById('trSize').value || 1500; let hint = null; if (x.boundingbox && /golf/i.test((x.type || '') + (x.class || ''))) { const bb = x.boundingbox.map(Number); hint = { minlat: bb[0], maxlat: bb[1], minlon: bb[2], maxlon: bb[3] }; } if (!P().name) P().name = String(x.display_name).split(',')[0]; squareAtCourse(+x.lat, +x.lon, size, 'search: ' + String(x.display_name).split(',').slice(0, 2).join(','), hint); }
    else if (a === 'recentre') recentre();
    else if (a === 'findDates') { const tok = T.mapTok = (T.mapTok || 0) + 1; status('Finding every dated photo of this place in Esri\'s photo archive… (can take up to a minute, once)'); if (!T.wbP) T.wbP = findSeasons().finally(function () { T.wbP = null; }); T.wbP.then(function () { drawBar(); if (tok === T.mapTok) status(P().seasons.all.length + ' dated photos found: pick one in Photo dates.'); }, function (e) { status('Couldn\'t reach Esri\'s photo archive (' + e.message + '). Try again in a minute.'); }); }
    else if (a === 'reloadMap') { mapTiles(P().map || 'esri').forEach(function (t) { const u = TILE_MEM.get(t.url); if (u && /^blob:/.test(u)) URL.revokeObjectURL(u); TILE_MEM.delete(t.url); }); loadMap(); status('Map reloaded.'); }
    else if (a === 'tool') setTool(b.dataset.t);
    else if (a === 'surf') { T.st.surface = b.dataset.s; if (T.st.tool === 'select' || T.st.tool === 'hand') setTool('draw'); side(); }
    else if (a === 'map' && MAPS[b.dataset.m] && MAPS[b.dataset.m].wayback && !((P().map || 'esri') === b.dataset.m && T.st.mapOn)) { showSeason(b.dataset.m); }
    else if (a === 'map') { T.mapTok = (T.mapTok || 0) + 1; if ((P().map || 'esri') === b.dataset.m && T.st.mapOn) { T.st.mapOn = false; } else { P().map = b.dataset.m; T.st.mapOn = true; save(); } loadMap(); drawBar(); }
    else if (a === 'fit') fit();
    else if (a === 'undo') undo(); else if (a === 'redo') redo();
    else if (a === 'smoothSh' && sh) { snapshot(); const n0 = sh.pts.length; if (smoothShape(sh)) { T.st.selPt = -1; save(); draw(); side(); toast('Smooth now' + (sh.pts.length < n0 ? ' (' + n0 + ' points thinned to ' + sh.pts.length + ', within 15 cm of the original)' : '') + '. Ctrl+Z undoes it.'); } }
    else if (a === 'lyrSmooth') { const k = b.dataset.s; snapshot(); let n = 0; P().shapes.forEach(function (x) { if (x.surface === k && smoothShape(x)) n++; }); T.st.selPt = -1; save(); draw(); side(); toast(n + ' ' + k + ' shapes made smooth. Ctrl+Z undoes it.'); }
    else if (a === 'keep' && sh) { snapshot(); delete sh.draft; save(); draw(); nextDraftOrStay(); }
    else if (a === 'del') delSel();
    else if (a === 'corner') toggleCorner();
    else if (a === 'osm') pullOsm();
    else if (a === 'helpSeen') { P().helpSeen = true; save(true); side(); }
    else if (a === 'osmFresh') pullOsm({ fresh: true });
    else if (a === 'getHoles') { T.st.osmJs = null; pullOsm({ holesOnly: true }); }
    else if (a === 'undoPt') { if (T.st.draft) { T.st.draft.pts.pop(); if (!T.st.draft.pts.length) T.st.draft = null; drawUi(); } }
    else if (a === 'finishDraft') finishDraft();
    else if (a === 'cancelDraft') { T.st.draft = null; T.st.extend = null; drawUi(); }
    else if (a === 'layer') { const k = b.dataset.s; T.st.surface = k; T.st.only = T.st.only === k ? null : k; if (T.st.only && (T.st.tool === 'select' || T.st.tool === 'hand')) setTool('draw'); draw(); side(); }
    else if (a === 'lyrEye') { const k = b.dataset.s; P().hidden = P().hidden || {}; P().hidden[k] = !P().hidden[k]; if (P().hidden[k] && selShape() && selShape().surface === k) { T.st.sel = null; T.st.selPt = -1; } save(true); draw(); side(); status(k + (P().hidden[k] ? ' hidden on the map (still saved and sent).' : ' shown again.')); }
    else if (a === 'reviewAuto') { reviewAuto(); }
    else if (a === 'backMine') { snapshot(); P().shapes = P().shapes.filter(isF).concat(P().myTracing || []); delete P().myTracing; delete P().reviewFile; save(); draw(); side(); drawUi(); status('Your own tracing is back.'); }
    else if (a === 'layerSlab') { T.st.surface = b.dataset.s; setTool('draw'); side(); status('Slab: click around the car park, drive or pad. Corners stay sharp; click the first point (or Enter) to close it.'); }
    else if (a === 'layerPath') { T.st.surface = b.dataset.s; setTool('path'); side(); status('Cart path: click along the middle of the path, Enter to finish. It is a smooth line (BSpline if you chose it); slabs and pads stay sharp.'); }
    else if (a === 'lyrOpen') { T.st.lyrOpen = T.st.lyrOpen || {}; T.st.lyrOpen[b.dataset.s] = !T.st.lyrOpen[b.dataset.s]; side(); }
    else if (a === 'objGo') goTo({ id: b.dataset.id });
    else if (a === 'objDel') { const id = b.dataset.id; delWhere(function (x) { return x.id === id; }, 'shape'); }
    else if (a === 'lyrDelAll') { const k = b.dataset.s, n = P().shapes.filter(function (x) { return x.surface === k; }).length; if (confirm('Delete all ' + n + ' ' + k + ' shapes? Ctrl+Z brings them back.')) delWhere(function (x) { return x.surface === k; }, k + ' shapes'); }
    else if (a === 'lyrKeep') { const k = b.dataset.s; snapshot(); let n = 0; P().shapes.forEach(function (x) { if (x.surface === k && x.draft) { delete x.draft; n++; } }); save(); draw(); side(); toast('Kept ' + n + ' ' + k + ' shapes.'); }
    else if (a === 'lyrDelDrafts') { const k = b.dataset.s; delWhere(function (x) { return x.surface === k && x.draft; }, k + ' drafts'); }
    else if (a === 'layerAll') { T.st.only = null; draw(); side(); }
    else if (a === 'nextDraft') nextDraft();
    else if (a === 'keepAll') { const n = P().shapes.filter(function (x) { return x.draft; }).length; if (confirm('Keep all ' + n + ' drafts as they are? Only do this once you\'ve looked them over.')) { snapshot(); P().shapes.forEach(function (x) { delete x.draft; }); save(); draw(); side(); } }
    else if (a === 'delDrafts') { const n = P().shapes.filter(function (x) { return x.draft; }).length; if (confirm('Delete all ' + n + ' drafts?')) { snapshot(); P().shapes = P().shapes.filter(function (x) { return !x.draft; }); T.st.sel = null; save(); draw(); side(); } }
    else if (a === 'check') runChecks();
    else if (a === 'go') goTo(T.st.checks[+b.dataset.i]);
    else if (a === 'fkind') { T.st.fkind = b.dataset.k; if (T.st.draft) finishDraft(); T.st.tool = 'feature'; T.st.hover = null; drawBar(); side(); status('Hero feature (' + T.st.fkind + '): click on the map where it is. (Optional: hold Shift and click along or around it to outline it, then press Enter.)'); }
    else if (a === 'goF') { const f = P().shapes.find(function (x) { return x.id === b.dataset.id; }); if (f) { T.st.sel = f.id; T.st.selPt = -1; zoomTo(f.pts.length > 1 ? bbox(f.pts) : { x: f.pts[0][0] - 20, y: f.pts[0][1] - 20, w: 40, h: 40 }); draw(); side(); } }
    else if (a === 'delPhoto' && sh) { snapshot(); sh.photos.splice(+b.dataset.i, 1); save(); side(); }
    else if (a === 'fixG') { const k = b.dataset.k; if (k === 'draft') { const n = P().shapes.filter(function (x) { return x.draft; }).length; if (!confirm('Keep all ' + n + ' drafts as they are? Only do this once you\'ve looked them over.')) return; } fixGroup(k); }
    else if (a === 'teeRetry') { const tees = P().shapes.filter(function (x) { return x.surface === 'Tee' && x.kind !== 'path'; }); T.st.checks = (T.st.checks || []).filter(function (c) { return c.k !== 'tee'; }); T.st.teeNote = 'Checking ' + tees.length + ' tee boxes against the lidar…'; side(); teeCheck(tees); }
    else if (a === 'goG') { T.st.curGroup = b.dataset.k; goGroup(b.dataset.k); }
    else if (a === 'send') saveToCourse(true);
    else if (a === 'woods') woodsDraft(false);
    else if (a === 'featAlready') { P().featSentAt = Date.now(); P().featSig = featSig(); save(true); side(); toast('Marked as sent. Claude Code already has your hero features.'); }
    else if (a === 'sendFeat') sendFeatures();
    else if (a === 'save') saveToCourse(false);
    else if (a === 'dlSvg') download(fileBase() + '_traced.svg', exportSvg(false), 'image/svg+xml');
    else if (a === 'dlProj') download(fileBase() + '_tracer.json', JSON.stringify(P()), 'application/json');
    else if (a === 'newSquare') { if (confirm('Pick a new map square? Your shapes stay in metres on the page.')) { T.svg = null; T.gShapes = null; showStart(); } }
  }
  function nextDraftOrStay() { if (P().shapes.some(function (x) { return x.draft; })) nextDraft(); else side(); }
  // 1.3.111: Make smooth: an imported or hand-cornered outline becomes a smooth curve (no sharp points), so BSpline and
  // Through points both round it. Very dense outlines (an imported file) are thinned first, staying within 15 cm of the original.
  function sharpCount(sh) { return (sh.corners || []).filter(Boolean).length; }
  function isDense(sh) { const r = sh.pts, n = r.length; if (n < 12) return false; let L = 0; for (let i = 0; i < n; i++) L += dist(r[i], r[(i + 1) % n]); return L / n < 1.2; }
  function smoothShape(sh) {
    if (!sh || sh.kind === 'path') return false;
    let ch = false;
    if (isDense(sh)) { const r = simplify(sh.pts.concat([sh.pts[0]]), 0.15); r.pop(); if (r.length >= 4 && r.length < sh.pts.length) { sh.pts = r; ch = true; } }
    if (sharpCount(sh) || ch || (sh.corners || []).length !== sh.pts.length) { sh.corners = sh.pts.map(function () { return false; }); ch = true; }
    return ch;
  }
  function toggleCorner() { const sh = selShape(); if (!sh || sh.kind === 'path' || T.st.selPt < 0) { toast('Select a point first (click it).'); return; } snapshot(); sh.corners = sh.corners || sh.pts.map(function () { return false; }); sh.corners[T.st.selPt] = !sh.corners[T.st.selPt]; save(); draw(); side(); }
  async function onChange(e) {
    const t = e.target;
    if (t.id === 'trName') { P().name = t.value; save(); }
    else if (t.id === 'trOpen' && t.files[0]) { try { const p = JSON.parse(await t.files[0].text()); if (!p.square) throw new Error('not a tracer project'); T.st.proj = p; save(); setupSvg(); fit(); side(); } catch (er) { toast('Could not open it: ' + er.message); } }
    else if (t.id === 'trImport' && t.files[0]) { await importSvg(t.files[0]); t.value = ''; }
    else if (t.id === 'trReview' && t.files[0]) { await importSvg(t.files[0], true); t.value = ''; }
    else if (t.id === 'trGpl' && t.files[0]) { await loadGpl(t.files[0]); }
    else if (t.id === 'trDate') { const ss = P().seasons, v = t.value === '' ? null : ss.all[+t.value]; if (!v) return; T.mapTok = (T.mapTok || 0) + 1; ss.pick = { rel: v.rel, date: v.date }; P().map = 'photo'; T.st.mapOn = true; save(true); loadMap(); drawBar(); status('Photo from ' + v.date + '. Zoom in to see it at full sharpness.'); }
    else if (t.id === 'trOutl') { T.st.outlines = t.checked; draw(); }
    else if (t.id === 'trSnap') { P().snap = t.checked; save(true); toast(t.checked ? 'Snap to neighbours on: points near another shape land on its edge (hold Alt to place one freely).' : 'Snap to neighbours off.'); }
    else if (t.id === 'trCreekW') { snapshot(); const w = +t.value; P().shapes.forEach(function (x) { if (x.surface === 'Creek' && x.kind === 'path') x.width = w; }); save(); draw(); const v = T.root.querySelector('#trCreekWV'); if (v) v.textContent = w + ' m'; status('Every creek is now ' + w + ' m wide. Claude Code fits the real banks from the lidar when it finishes the file.'); }
    else if (t.id === 'trCurve') { P().curve = t.value; save(true); draw(); drawUi(); const nSh = P().shapes.filter(function (x) { return x.kind !== 'path' && surf(x.surface)[3] === 'smooth' && sharpCount(x) > 2; }).length; status((t.value === 'bspline' ? 'BSpline curves: smooth, pulled towards your points (like Inkscape\'s BSpline). Corners (C) stay sharp.' : 'Curves go through every point you click.') + (nSh ? ' ' + nSh + ' shapes still have sharp points (imported ones often do): open a layer\'s list (▸) and click Make all smooth, or select one and click Make smooth.' : '')); }
    else if (t.id === 'trOpa') { P().opacity = (+t.value) / 100; save(true); draw(); const v = T.root.querySelector('#trOpaV'); if (v) v.textContent = t.value + '%'; }
    else if (t.id === 'trFName') { const sh = selShape(); if (sh) { sh.name = t.value; save(); draw(); side(); } }
    else if (t.id === 'trFNotes') { const sh = selShape(); if (sh) { sh.notes = t.value; save(); } }
    else if (t.id === 'trFKind') { const sh = selShape(); if (sh) { sh.fkind = t.value; save(); draw(); side(); } }
    else if (t.id === 'trFPhotos' && t.files.length) { await addPhotos(Array.from(t.files)); t.value = ''; }
    else if (t.id === 'trW') { const sh = selShape(); if (sh) { snapshot(); sh.width = +t.value || 2.5; save(); draw(); } }
    else if (t.id === 'trPW') { P().pathWidth = +t.value || 2.5; save(); }
    else if (t.dataset && t.dataset.fm) { setFm(t.dataset.fm, t.checked); }
    else if (t.id === 'trHoleSel') { const sh = selShape(); if (sh) { if (t.value) { sh.hole = t.value === 'P' ? 'P' : +t.value; sh.holeSet = true; } else { delete sh.holeSet; sh.hole = holeOf(sh); } save(); side(); } }
    else if (t.id === 'trSurfSel') { const sh = selShape(); if (sh) { snapshot(); sh.surface = t.value; save(); draw(); side(); } }
  }
  function onKey(e) {
    if (!T.root || !T.root.isConnected || !T.svg) return;
    const tg = e.target;
    if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) { if (e.key === 'Escape' || (e.key === 'Enter' && tg.tagName === 'INPUT')) tg.blur(); return; }
    const k = e.key;
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'Z')) { e.preventDefault(); if (!e.shiftKey && T.st.draft && T.st.draft.pts.length) { T.st.draft.pts.pop(); if (T.st.draft.sharp) T.st.draft.sharp.pop(); if (T.st.draft.hits) T.st.draft.hits.pop(); if (!T.st.draft.pts.length) T.st.draft = null; drawUi(); return; } if (e.shiftKey) redo(); else undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (k === 'y' || k === 'Y')) { e.preventDefault(); redo(); return; }
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'S')) { e.preventDefault(); saveToCourse(false); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Space') { T.space = true; e.preventDefault(); return; }
    const lk = k.toLowerCase();
    const sNum = SURF.find(function (s) { return s[2] && s[2] === k; });
    if (sNum) { T.st.surface = sNum[0]; if (T.st.tool === 'select' || T.st.tool === 'hand') setTool('draw'); side(); }
    else if (lk === 'g') { T.st.fkind = T.st.fkind || 'Bridge'; setTool('feature'); side(); }
    else if (lk === 'v') setTool('select'); else if (lk === 'p') setTool('draw'); else if (lk === 'l') setTool('path'); else if (lk === 'h') setTool('hand'); else if (lk === 'b') setTool('push'); else if (lk === 'w') setTool('wand');
    else if ((k === ',' || k === '.') && T.st.tool === 'wand') { const cur = T.st.wandEdge === undefined ? 2 : T.st.wandEdge; T.st.wandEdge = Math.max(0, Math.min(3, cur + (k === '.' ? 1 : -1))); status('Fill edges: ' + ['off (colour only)', 'only the sharpest edges', 'soft mown edges (normal)', 'faint edges too'][T.st.wandEdge] + '. , fewer edges, . more.'); }
    else if ((k === '[' || k === ']') && T.st.tool === 'wand') { T.st.wandTol = Math.max(4, Math.min(90, (T.st.wandTol || (/green|tee|fairway/i.test(T.st.surface) ? 20 : 30)) + (k === ']' ? 4 : -4))); status('Fill reach ' + T.st.wandTol + ' (lower stays tighter to the clicked colour). Ctrl+Z then click again to retry.'); }
    else if ((k === '[' || k === ']') && T.st.tool === 'push') { T.st.brushPx = Math.max(10, Math.min(300, (T.st.brushPx || 45) * (k === ']' ? 1.25 : 0.8))); drawUi(); status('Brush ' + (brushR() * 2).toFixed(1) + ' m across. [ smaller, ] bigger.'); }
    else if (k === 'Enter') finishDraft();
    else if (k === 'Escape') { if (T.st.draft) { T.st.draft = null; T.st.extend = null; drawUi(); } else { T.st.sel = null; T.st.selPt = -1; draw(); side(); } }
    else if ((k === 'Backspace' || k === 'Delete') && T.st.draft) { T.st.draft.pts.pop(); if (T.st.draft.sharp) T.st.draft.sharp.pop(); if (T.st.draft.hits) T.st.draft.hits.pop(); if (!T.st.draft.pts.length) T.st.draft = null; drawUi(); }
    else if (k === 'Delete' || k === 'Backspace') delSel();
    else if (lk === 'k') { const sh = selShape(); if (sh && sh.draft) { snapshot(); delete sh.draft; save(); draw(); nextDraftOrStay(); } }
    else if (lk === 'n') nextDraft();
    else if (lk === 'c') toggleCorner();
    else if (lk === 'f') { const sh = selShape(); if (sh) zoomTo(bbox(outline(sh))); else fit(); }
    else if (lk === 'q') { const ks = Object.keys(MAPS).filter(function (k) { return !MAPS[k].hidden; }), i = ks.indexOf(P().map || 'esri'); P().map = ks[(i + 1) % ks.length]; T.st.mapOn = true; save(); loadMap(); drawBar(); }
    else if (lk === 'e') { T.st.mapOn = !T.st.mapOn; loadMap(); drawBar(); }
    else return;
    e.preventDefault();
  }

  window.CourseTracer = { html: html, mount: mount, reviewAuto: function (id) { return reviewAuto(id); }, _t: { snapFind: snapFind, snapFollow: snapFollow, runChecks: runChecks, draw: draw, side: side, reviewDiff: reviewDiff, neckCheck: neckCheck, spikeCheck: spikeCheck, ll2utm: ll2utm, utm2ll: utm2ll, flatten: flatten, pathOutline: pathOutline, osmToShapes: osmToShapes, exportSvg: exportSvg, featSig: featSig, xyToLL: xyToLL, T: T } };
})();
