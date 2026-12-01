/* GSPro Course Builder - pure helpers (no DOM). Works in the browser and in Node for tests. */
(function (root) {
  'use strict';

  // ---------- text helpers ----------
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function safeFolderName(s) {
    // Windows-safe folder name: no \ / : * ? " < > | and no trailing dot/space
    return String(s).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '');
  }

  // ---------- versions ----------
  function playbookVersion(text) {
    const m = /Version\s+(\d{4}-\d{2}-\d{2}[a-z]?)/.exec(String(text).slice(0, 2000));
    return m ? m[1] : null;
  }
  // -1 if a<b, 0 equal, 1 if a>b. Null counts as oldest.
  function compareVersions(a, b) {
    if (a === b) return 0;
    if (!a) return -1;
    if (!b) return 1;
    return a < b ? -1 : 1;
  }

  // ---------- inline markdown ----------
  function inline(s) {
    let t = esc(s);
    const codes = [];
    t = t.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    t = t.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    t = t.replace(/\\([_*\[\]()#\\.\-`])/g, '$1');
    t = t.replace(/\u0000(\d+)\u0000/g, function (_, i) { return '<code>' + codes[+i] + '</code>'; });
    return t;
  }

  // ---------- block markdown (enough for the playbook) ----------
  function renderMarkdown(md) {
    const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let i = 0;
    let codeId = 0;
    function isTableSep(l) { return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(l); }
    function cells(l) {
      let s = l.trim();
      if (s.startsWith('|')) s = s.slice(1);
      if (s.endsWith('|')) s = s.slice(0, -1);
      return s.split(/(?<!\\)\|/).map(function (c) { return c.trim(); });
    }
    while (i < lines.length) {
      const line = lines[i];
      const fence = /^(\s*)```/.exec(line);
      if (fence) {
        const ind = fence[1].length;
        const buf = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) {
          buf.push(lines[i].slice(Math.min(ind, (/^\s*/.exec(lines[i])[0]).length)));
          i++;
        }
        i++;
        codeId++;
        out.push('<div class="code"><button type="button" class="copy" data-copy="c' + codeId + '">Copy</button><pre id="c' + codeId + '">' + esc(buf.join('\n')) + '</pre></div>');
        continue;
      }
      const h = /^(#{1,4})\s+(.*)$/.exec(line);
      if (h) {
        const lvl = h[1].length;
        const text = h[2].trim();
        const pm = /^Phase\s+(\d+)\b/.exec(text);
        const id = pm && lvl === 2 ? 'phase-' + pm[1] : 'h-' + slug(text);
        out.push('<h' + lvl + ' id="' + id + '">' + inline(text) + '</h' + lvl + '>');
        i++;
        continue;
      }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
      if (/^\s*\|/.test(line) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const head = cells(line);
        i += 2;
        const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(cells(lines[i])); i++; }
        out.push('<div class="table"><table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') +
          '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>');
        continue;
      }
      if (/^\s*>/.test(line)) {
        const buf = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) { buf.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
        out.push('<blockquote>' + renderMarkdown(buf.join('\n')) + '</blockquote>');
        continue;
      }
      if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
        // collect the list block (items + indented continuation lines, blank lines inside allowed)
        const buf = [];
        while (i < lines.length) {
          const l = lines[i];
          if (/^\s*([-*]|\d+\.)\s+/.test(l) || (/^\s{2,}\S/.test(l) && buf.length)) { buf.push(l); i++; continue; }
          if (l.trim() === '' && i + 1 < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i + 1]) || /^\s{2,}\S/.test(lines[i + 1]))) { buf.push(l); i++; continue; }
          break;
        }
        out.push(renderList(buf));
        continue;
      }
      if (line.trim() === '') { i++; continue; }
      const para = [line.trim()];
      i++;
      while (i < lines.length && lines[i].trim() !== '' && !/^(#{1,4}\s|\s*```|\s*>|\s*([-*]|\d+\.)\s+|\s*\|)/.test(lines[i])) {
        para.push(lines[i].trim());
        i++;
      }
      out.push('<p>' + inline(para.join(' ')) + '</p>');
    }
    return out.join('\n');
  }

  function renderList(buf) {
    const first = /^(\s*)([-*]|\d+\.)\s+/.exec(buf[0]);
    const base = first[1].length;
    const ordered = /\d/.test(first[2]);
    const items = [];
    let cur = null;
    buf.forEach(function (l) {
      const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(l);
      if (m && m[1].length <= base + 1) {
        cur = { start: ordered ? parseInt(m[2], 10) : null, lines: [m[3]] };
        items.push(cur);
      } else if (cur) {
        cur.lines.push(l.length > base + 3 ? l.slice(Math.min(base + 3, (/^\s*/.exec(l)[0]).length)) : l.trim());
      }
    });
    const start = ordered && items.length && items[0].start !== 1 ? ' start="' + items[0].start + '"' : '';
    return '<' + (ordered ? 'ol' + start : 'ul') + '>' + items.map(function (it) {
      const rest = it.lines.slice(1).join('\n');
      return '<li>' + inline(it.lines[0]) + (rest.trim() ? renderMarkdown(rest) : '') + '</li>';
    }).join('') + '</' + (ordered ? 'ol' : 'ul') + '>';
  }

  // ---------- playbook parsing ----------
  function splitPhases(md) {
    const text = String(md).replace(/\r\n?/g, '\n');
    const re = /^## Phase (\d+):\s*(.+)$/gm;
    const heads = [];
    let m;
    while ((m = re.exec(text))) heads.push({ num: +m[1], name: m[2].trim(), at: m.index });
    const endRe = /^## (?!Phase )/gm;
    return heads.map(function (h, k) {
      let end = k + 1 < heads.length ? heads[k + 1].at : text.length;
      if (k + 1 === heads.length) {
        endRe.lastIndex = h.at + 3;
        const e = endRe.exec(text);
        if (e) end = e.index;
      }
      const body = text.slice(h.at, end);
      const name = h.name.replace(/\s*\(OPCD[^)]*\)\s*$/, '');
      return { num: h.num, name: name, fullName: h.name, body: body, videos: videoLinks(body) };
    });
  }
  function videoLinks(body) {
    const seen = {};
    const out = [];
    const re = /\[([^\]]+)\]\((https?:\/\/(?:youtu\.be|(?:www\.)?youtube\.com)\/[^)\s]+)\)/g;
    let m;
    while ((m = re.exec(body))) {
      if (seen[m[2]]) continue;
      seen[m[2]] = 1;
      out.push({ title: m[1].replace(/\\/g, ''), url: m[2] });
    }
    return out;
  }
  function installsFromPlaybook(md) {
    const text = String(md).replace(/\r\n?/g, '\n');
    const at = text.indexOf('**Downloads and installs');
    if (at < 0) return [];
    const lines = text.slice(at).split('\n');
    const out = [];
    for (let i = 1; i < lines.length && i < 40; i++) {
      const m = /^\|\s*(\d+)\.\s*([^|]+)\|\s*(.*)\|\s*$/.exec(lines[i]);
      if (m) {
        const link = /\((https?:\/\/[^)\s]+)\)/.exec(m[3]);
        out.push({ name: m[2].trim(), url: link ? link[1] : null, note: m[3].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim() });
      } else if (out.length && lines[i].trim() === '') break;
    }
    return out;
  }
  function codeBlockAfter(md, marker) {
    const text = String(md).replace(/\r\n?/g, '\n');
    const at = text.indexOf(marker);
    if (at < 0) return null;
    const start = text.indexOf('```', at);
    if (start < 0) return null;
    const bodyStart = text.indexOf('\n', start) + 1;
    const end = text.indexOf('```', bodyStart);
    if (end < 0) return null;
    const raw = text.slice(bodyStart, end).split('\n');
    const ind = Math.min.apply(null, raw.filter(function (l) { return l.trim(); }).map(function (l) { return (/^\s*/.exec(l)[0]).length; }));
    return raw.map(function (l) { return l.slice(ind); }).join('\n').replace(/\s+$/, '');
  }
  function fillPlaceholders(msg, v) {
    return msg
      .split('[COURSE FOLDER, e.g. C:\\OPCD Projects\\Pine Valley]').join(v.folder)
      .split('[CITY, STATE/COUNTRY]').join(v.city)
      .split('[COURSE LOCATION]').join(v.city)
      .split('[COURSE]').join(v.course);
  }
  const STATUS_LINE = 'Also keep BUILD_STATUS.json in this folder up to date for my Course Builder dashboard, exactly as BUILD_STATUS_FORMAT.md in this folder says: update it after every step (current phase, each step done / now / todo, any WAITING FOR YOU with the exact reply, and new review pictures). Items in HELPER_INBOX.md headed "DASHBOARD:" come from that dashboard and count as my own messages.';
  function starterMessage(md, v) {
    let s = codeBlockAfter(md, '**Starter message to Claude Code**');
    if (!s) {
      s = 'I\'m building a GSPro course called [COURSE] at [CITY, STATE/COUNTRY] using the OPCD V4 toolset. Read COURSE_BUILD_PLAYBOOK.md in this folder; it\'s our step-by-step plan. Ask me for every permission you\'ll need, tell me which phase I\'m on, start your wait loop and wait for the first item in HELPER_INBOX.md.\nFollow the playbook\'s golden rules throughout, and keep HANDOFF.md updated so any future session can pick up where we left off.';
    }
    const lines = s.split('\n');
    let last = -1;
    lines.forEach(function (l, k) { if (/^\d+\.\s/.test(l)) last = k; });
    const n = last >= 0 ? parseInt(lines[last], 10) + 1 : 1;
    lines.splice(last >= 0 ? last + 1 : lines.length, 0, n + '. ' + STATUS_LINE);
    return fillPlaceholders(lines.join('\n'), v);
  }
  function helperMessage(md, v) {
    let s = codeBlockAfter(md, '**Starter message for your helper chat**');
    if (!s) return null;
    s = s.split('\n').map(function (l) {
      return /^0\.\s/.test(l) ? '0. If the course name, city or folder above look wrong, ask me first and connect that folder. Never write an inbox item with brackets.' : l;
    }).join('\n');
    return fillPlaceholders(s, v);
  }
  function folderBuildMessage(md, v) {
    const s = codeBlockAfter(md, '**Message to Claude Code: build the course folders**');
    return s ? fillPlaceholders(s, v) : null;
  }

  // ---------- inbox / outbox ----------
  function nextInboxNumber(text) {
    let max = 0;
    const re = /^##\s+(\d+)\b/gm;
    let m;
    while ((m = re.exec(String(text)))) max = Math.max(max, +m[1]);
    return max + 1;
  }
  function stamp(d) {
    d = d || new Date();
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
    const p = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getDate() + ' ' + mon + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function inboxItem(num, title, body, d) {
    return '\n\n## ' + num + ' - ' + stamp(d) + ' (local) - DASHBOARD: ' + title + '\n' + body.trim() + '\n';
  }
  function outboxEntries(text, n) {
    const parts = String(text).replace(/\r\n?/g, '\n').split(/^(?=##\s)/m).filter(function (p) { return /^##\s/.test(p); });
    return parts.slice(-(n || 5)).reverse().map(function (p) {
      const nl = p.indexOf('\n');
      const title = (nl < 0 ? p : p.slice(0, nl)).replace(/^##\s+/, '').trim();
      const body = nl < 0 ? '' : p.slice(nl + 1).trim();
      return { title: title, body: body, waiting: /WAITING FOR YOU/i.test(p) };
    });
  }

  // ---------- status ----------
  function parseStatus(text) {
    try {
      const s = JSON.parse(text);
      return s && typeof s === 'object' ? s : null;
    } catch (e) { return null; }
  }
  function phaseState(status, num) {
    if (status && status.phases && status.phases[num] && status.phases[num].status) return status.phases[num].status;
    const cur = status && typeof status.phase_current === 'number' ? status.phase_current : 0;
    return num < cur ? 'done' : num === cur ? 'now' : 'todo';
  }
  function resolveRel(rel) {
    // returns array of path segments; '..' allowed only at the start (goes to the parent folder)
    const segs = String(rel).split(/[\\/]+/).filter(function (x) { return x && x !== '.'; });
    let up = 0;
    while (segs[0] === '..') { up++; segs.shift(); }
    if (segs.some(function (x) { return x === '..'; }) || up > 1) return null;
    return { up: up, segs: segs };
  }

  // ---------- zip ----------
  async function readZip(buf, inflateRaw) {
    const u8 = new Uint8Array(buf);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let p = u8.length - 22; p >= Math.max(0, u8.length - 65557); p--) {
      if (dv.getUint32(p, true) === 0x06054b50) { eocd = p; break; }
    }
    if (eocd < 0) throw new Error('Not a zip file');
    const count = dv.getUint16(eocd + 10, true);
    let cd = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    const out = [];
    for (let k = 0; k < count; k++) {
      if (dv.getUint32(cd, true) !== 0x02014b50) throw new Error('Bad zip directory');
      const method = dv.getUint16(cd + 10, true);
      const csize = dv.getUint32(cd + 20, true);
      const nlen = dv.getUint16(cd + 28, true);
      const xlen = dv.getUint16(cd + 30, true);
      const clen = dv.getUint16(cd + 32, true);
      const lho = dv.getUint32(cd + 42, true);
      const name = dec.decode(u8.subarray(cd + 46, cd + 46 + nlen)).replace(/\\/g, '/');
      cd += 46 + nlen + xlen + clen;
      if (name.endsWith('/')) continue;
      const lnlen = dv.getUint16(lho + 26, true);
      const lxlen = dv.getUint16(lho + 28, true);
      const start = lho + 30 + lnlen + lxlen;
      const comp = u8.subarray(start, start + csize);
      let data;
      if (method === 0) data = comp.slice();
      else if (method === 8) data = await inflateRaw(comp);
      else throw new Error('Unsupported zip method ' + method + ' for ' + name);
      const segs = name.split('/');
      if (segs.some(function (s) { return s === '..' || s === ''; })) continue;
      out.push({ name: name, data: data });
    }
    return out;
  }
  async function inflateRawStream(u8) {
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([u8]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  // ---------- default steps per phase (short versions of the playbook) ----------
  const Y = 'You', C = 'Claude Code', H = 'Helper', B = 'Both';
  const DEFAULT_STEPS = {
    0: [[Y, 'Open Claude Code in your course folder and send the Starter message'], [Y, 'Set up backups: external SSD plus a cloud notes folder'], [H, 'Helper sends the Phase 0 message'], [C, 'Write CLAUDE.md and build the course folders'], [Y, 'Gather your course photos into reference_photos'], [C, 'Crop, sort and rename the photos']],
    1: [[Y, 'Watch the OPCD I and II videos'], [Y, 'Register for the OPCD toolset'], [Y, 'Install the base Unity project with Unity 2018.2.8f1'], [Y, 'Apply the clipping-bug fix'], [Y, 'Open the project once, check for missing scripts, save and close'], [Y, 'Tell your helper "Phase 1 done"']],
    2: [[Y, 'Submit the course in the OPCD Lidar Tool and import the Unity file'], [C, 'Check the terrain and that the imagery lines up'], [C, 'Find free public lidar for tree placement'], [C, 'Set up the toolkit'], [C, 'Research native plants and make the palette sheet']],
    3: [[Y, 'Watch the OPCD IV Inkscape videos'], [Y, 'Trace lakes, bunkers, greens, fairways, tees and paths'], [Y, 'Fix outline mistakes in Inkscape, never later in Unity'], [Y, 'Run SVG Jobs and get the .blend back with no errors']],
    4: [[C, 'Shape terrain with the Blender tools, keeping the lidar ground'], [C, 'Set water levels and cut gentle lake beds'], [C, 'Build every bunker with the OPCD Bunker Tools'], [C, 'Widen blend ribbons to about 0.75 m'], [B, 'Buildings, fences, signs and rocks'], [C, 'Final mesh checks, then FBX export after your OK']],
    5: [[C, 'Set Mesh checks and the camera fix'], [C, 'Post processing and turf colour'], [C, 'Terrain sync, vertex painting and lake edges'], [C, 'Water plane, 3D grass and tee markers'], [C, 'Pre-build checks and the first build']],
    6: [[C, 'Prove coordinates with control points'], [C, 'Find every treetop from the lidar'], [Y, 'Pick one item per tree kind from the look book'], [B, 'One build and one Arborist visit for item heights'], [Y, 'Approve each batch plan of holes'], [C, 'Write the trees, then one Arborist look and save']],
    7: [[C, 'Take a straight-down Google Earth shot of each lake'], [C, 'Put reeds in the water, bank brush only where shown'], [C, 'Set marker heights from the water surface'], [Y, 'Name ponds to skip and dry beds']],
    8: [[C, 'Decide what each area is from your frames'], [C, 'Plant brush in clumps from local plants'], [Y, 'Paint biomes and masks from the tracing guides'], [C, 'Keep 1.5 m off cart paths, yards and playing surfaces'], [B, 'Check near and far views and tints']],
    9: [[C, 'Check the ground under the scrub'], [C, 'Ray-pick any odd colours'], [C, 'Power lines and anything added in Unity'], [C, 'Scan cart paths for seams and cracks'], [Y, 'Review the before and after renders']],
    10: [[C, 'Build and install the course in GSPro'], [Y, 'Play-test it in GSPro'], [H, 'GreenKeeper tee and approach images'], [H, 'Flyover benchmark, run twice'], [C, 'Fix low-scoring holes and rebuild'], [Y, 'Package and submit to OPCD']],
    11: [[C, 'Full backup to the external SSD'], [C, 'Notes copied to the cloud folder'], [C, 'Nightly copy task'], [C, 'Travel copy for a laptop'], [C, 'Check a USB drive before trusting it']]
  };
  function stepsFor(status, num) {
    const p = status && status.phases && status.phases[num];
    if (p && Array.isArray(p.steps) && p.steps.length) {
      return p.steps.map(function (s) { return { who: s.who || C, text: String(s.text || ''), status: s.status || null }; });
    }
    return (DEFAULT_STEPS[num] || []).map(function (s) { return { who: s[0], text: s[1], status: null }; });
  }

  const api = {
    esc: esc, slug: slug, safeFolderName: safeFolderName,
    playbookVersion: playbookVersion, compareVersions: compareVersions,
    inline: inline, renderMarkdown: renderMarkdown,
    splitPhases: splitPhases, videoLinks: videoLinks, installsFromPlaybook: installsFromPlaybook,
    codeBlockAfter: codeBlockAfter, starterMessage: starterMessage, helperMessage: helperMessage, folderBuildMessage: folderBuildMessage,
    nextInboxNumber: nextInboxNumber, inboxItem: inboxItem, stamp: stamp, outboxEntries: outboxEntries,
    parseStatus: parseStatus, phaseState: phaseState, resolveRel: resolveRel, stepsFor: stepsFor,
    readZip: readZip, inflateRawStream: inflateRawStream, DEFAULT_STEPS: DEFAULT_STEPS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CB = api;
})(typeof self !== 'undefined' ? self : this);
