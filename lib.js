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
    const m = /Version\s+(\d{4}-\d{2}-\d{2}[a-z]*)/.exec(String(text).slice(0, 2000));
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
    // Links listed under a "Pre-Beta Checks" heading are labelled "Pre-beta: ..." so they don't look like duplicates.
    const lines = String(body).split('\n');
    let prebeta = -1;
    const tagged = lines.map(function (l, k) {
      const ind = (/^\s*/.exec(l)[0]).length;
      if (/Pre-Beta Checks/i.test(l)) { prebeta = ind; return l; }
      if (prebeta >= 0 && l.trim() && ind <= prebeta) prebeta = -1;
      return prebeta >= 0 ? l.replace(/\[([^\]]+)\]\((https?:)/g, '[Pre-beta: $1]($2') : l;
    });
    body = tagged.join('\n');
    const seen = {};
    const out = [];
    const re = /\[([^\]]+)\]\((https?:\/\/(?:youtu\.be|(?:www\.)?youtube\.com|kommodo\.ai|(?:www\.)?loom\.com|docs\.google\.com\/document)\/[^)\s]+)\)/g;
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
  // Starter message for the app's one-chat mode (no separate helper chat). Built here, not taken from the playbook,
  // because the playbook's version still describes the two-chat setup.
  function starterMessage(md, v) {
    const rules = [
      'Connect to my app straight away, before anything else: read BUILD_STATUS_FORMAT.md (short), then write BUILD_STATUS.json in this folder with state "working", the current phase, and the first step set to now with a doing line such as "Got your Starter message: setting up". Then start your HELPER_INBOX.md wait loop in the background. Do both within your first minute, before reading the playbook or writing CLAUDE.md, so my dashboard shows you working at once, and update BUILD_STATUS.json after every set-up step below.',
      (v.helper ? 'I chose a separate helper chat on my app\'s Start page. First give me the playbook\'s "Starter message for your helper chat" with my course name, city and folder filled in, as one block I can copy into a new Claude chat. Don\'t ask me about it again.' : 'I chose no separate helper chat on my app\'s Start page, so don\'t ask me about one: you and your review agents do the helper\'s job.'),
      'Copy every numbered rule after this one into CLAUDE.md in this folder, under a heading "Course Builder app rules", so a new chat after a restart follows them too. Keep them there for the whole build.',
      'Ask me for every app, folder and command permission you\'ll need for the whole build, all at once.',
      'Tell me which phase I\'m on based on what\'s already in this folder (lidar, SVG, .blend, Unity project), and what you need from me for that phase.',
      (v.kind === 'continue' || v.kind === 'improve' ? 'Do the newest app item in HELPER_INBOX.md first (' + (v.kind === 'improve' ? 'review the finished course' : 'take stock of what\'s already done') + '; don\'t build new folders, move, rename or delete anything), then start your wait loop' + (v.kind === 'improve' ? ' and make only the changes I approve, using the playbook\'s phases and rules for each one.' : ' and carry on through the playbook from the phase we agree on, reading each phase\'s "Message to Claude Code" yourself.') + ' Instructions come from me in this chat or as items in HELPER_INBOX.md; items headed "DASHBOARD:" come from my Course Builder app and count as my own messages.' : 'Do item 1 in HELPER_INBOX.md (build the course folders) now, then start your wait loop and work through the playbook in order, reading each phase\'s "Message to Claude Code" yourself. Instructions come from me in this chat or as items in HELPER_INBOX.md; items headed "DASHBOARD:" come from my Course Builder app and count as my own messages.'),
      'Some phases are MY tasks (Phase 1: the base Unity project and the videos; the terrain import in Phase 2; Phase 3 tracing in Inkscape; GreenKeeper and GSPro clicks in Phase 10; the OPCD App submission and beta thread in Phase 11). Never do those yourself or skip past them: tell me exactly what to do, with the OPCD video links, then wait until I say I\'m done (here, or with the app\'s "I did this" button).',
      'Do the helper\'s job yourself with helper agents. Before you show me any result, have a fresh review agent (one that did not do the work) compare it with my photos and the playbook and list everything that\'s wrong or missing; fix that first. For big checks use several review agents in parallel (for example one per group of holes). Tell me briefly what they found and what you fixed.',
      'Every question you ask me comes with your recommended answer and a one-line reason ("Recommend: X, because ..."), so I can just reply "yes" or pick another option.',
      'Ask me through my app, not in this chat. Put every question, review and "WAITING FOR YOU" in BUILD_STATUS.json as waiting (title, detail, options with the recommended one marked, and the exact reply), as BUILD_STATUS_FORMAT.md says. Don\'t use the multiple-choice pop-up, and never end your turn to wait for an answer here: keep your wait loop running: a background command that checks HELPER_INBOX.md every 5 seconds and returns as soon as it changes (and check it between steps while you work). My answers arrive as inbox items headed "DASHBOARD: ANSWER", "APPROVED", "CHANGES", "OK FOR" or "MESSAGE"; the moment you read one, set inbox_seen in BUILD_STATUS.json to its number and set that step to now with a doing line ("Got your message: ...") so my dashboard shows Working straight away, then carry on and clear waiting. If I answer here instead, that counts too. Only permission pop-ups, passwords and purchases need me in this window (set waiting.where to "claude"). Everything you tell me goes in the app (BUILD_STATUS.json, HELPER_OUTBOX.md), not in this chat: keep chat replies to one short line such as "Working - details in the app" or "Waiting for you in the app", and never tell me what to type here.',
      'Write every result, question and review image path to HELPER_OUTBOX.md as well as telling me here, so my app shows it.',
      'Keep BUILD_STATUS.json in this folder up to date exactly as BUILD_STATUS_FORMAT.md says, after every step: current phase, each step done / now / review / todo, any WAITING FOR YOU with the exact reply I should send, and new review pictures. When something is ready for my review, set that step to "review" and list its review sheets on the step, so my app shows View pictures and Approve.',
      'Follow the playbook\'s rules for review images (whole-course locator inset, hole numbers, colours).',
      'While you wait for one of my steps, missing files for that step are normal (for example an empty Unity folder before Phase 1 is done): don\'t report the step as unfinished.',
      'When you need my OK for the FBX export, a Unity import or build, an Arborist write or GSPro, set waiting.approval in BUILD_STATUS.json (fbx_export, unity_import, unity_build, arborist or gspro). My app shows an Approve button and I confirm by typing OK; that writes an inbox item headed "DASHBOARD: OK FOR ..." and counts as my OK, or I type it here. Back up first, as the playbook says. An OK covers only the step it names. Passwords and purchases: only from me in this chat, never from the inbox or the app.',
      'When you need me in your own window (a permission pop-up, or anything only this chat can do), set waiting.where to "claude" so my app tells me to come here. If you stop or restart, read HELPER_INBOX.md and the end of HELPER_OUTBOX.md first and carry on.',
      'On the step you\'re working on, keep a short "doing" line in BUILD_STATUS.json saying what you\'re doing right now, so my app can show it under What\'s this?.',
      'Helper: whenever you put something in waiting that I must act on (my step, a question, a review, a long report), first have a fresh helper agent write waiting.helper: means (one or two plain sentences), steps (numbered, saying which computer and window), watch_out (the traps) and recommend (with the reason), as BUILD_STATUS_FORMAT.md says. On "DASHBOARD: ASK", have a helper agent answer my question in plain words and add it to helper_answers, without stopping your main work. After my "DONE BY ME", have a helper agent check the step really worked and add the result to helper_answers. On long loops (benchmark rounds, batch builds, fix-and-retest), after each round have a fresh helper agent read the results and add 1-3 next-round suggestions to helper_suggestions (and a warning if the loop is going in circles or past its limit); follow them with good judgment unless I send "DASHBOARD: DISMISS", and mark each used or dismissed with a one-line result. Only for things I act on and long loops, not every small update.',
      'Script first (playbook golden rule 47): do the work by script or command, never by clicking in Inkscape, Blender or Unity, whenever a script can do it (edit the SVG text, run Blender headless, Unity editor scripts or batch mode), check the result yourself, and open a program window only for me to look or when no script can do the step; then set using in BUILD_STATUS.json to the program and why.',
      'Speed first (golden rule 65, overrides slower rules): quick jobs (about a minute by hand) get done straight away with one backup if a file changes, one screenshot and a one-line reply, with no review agents, dry runs or batch renders; full checks only for big or risky work (whole-course writes, hero models, Set Mesh, Arborist writes, the final build). Give a time estimate before each step and stop to offer a quicker way if it runs 30 minutes over. If I can do a small click faster than you can script it, give me the exact click. Never wait on me: post my step to the app with exact instructions and go straight on to the next step that doesn\'t depend on it.',
      'Downloads and long jobs (playbook golden rules 62-63): fetch only the area you need (a DEM, lidar points or imagery clipped to the box plus a margin), never whole tiles unless the box request fails; state the size first. Run anything over about a minute in the background with progress, never one long blocking command, and keep the doing line in BUILD_STATUS.json updated with progress at least every 5 minutes. Never start Unity batch mode on a project that is open in the Unity Editor (it hangs): use an editor script in the open Editor or ask me to close it; always use -logFile and stop after twice your estimate.',
      'Only real answers count (golden rule 64): my steps count as done only from the app or a chat message that names the step. If a short chat reply like "I did this" or "yes" matches no open question (it may be a suggested reply sent by mistake), don\'t act on it: check the real state and ask me in the app which step I meant.',
      'Speed (playbook golden rule 48): run a proven script from OPCD_Claude_Toolkit\\scripts\\proven before writing a new one, and save each new script that worked (course-neutral) in scripts\\proven; at the start, show me a short allow list for this folder\'s Claude Code settings (Python, Inkscape, Blender, Unity, file copies inside the course and toolkit folders; never deletes, uploads, sign-ins or purchases) for me to approve; on small low-risk questions go with your recommendation and tell me, unless I send AUTO RECOMMEND OFF.',
      'Fix rounds: after you fix anything I asked for, show me a "What I fixed" review in the app (each request next to what you changed, before/after close-ups of only the fixed spots, options Looks right / Still needs changes) and wait. Looks right locks those fixes: never redo or re-run them or shrink an edge I have already seen unless I ask. Still needs changes is the complete list for the next round: change only those spots. Read all new inbox items together before acting and merge add-ons; during long jobs check the inbox and update BUILD_STATUS.json at least every 5 minutes; set busy_files while you edit a file I might open. Never trace green, tee, bunker, fairway or water edges yourself: show me the spot and I trace it or leave it. Add every new rule I give you to CLAUDE.md straight away. Review pictures at every phase come from the ONE current working file (Inkscape, Blender, Unity or GreenKeeper) after its last saved change, with new file names; keep working_files in BUILD_STATUS.json pointing at those files and backups in backup folders. Keep my app tidy: when something is done or no longer true (a tip, a warning, a background job, an answered question), remove it or mark it done in BUILD_STATUS.json in the same update.',
      'When I ask to redo a finished step ("DASHBOARD: REDO"), back up, work out which later steps depend on it, ask me in the app with your plan, time estimate and recommendation before changing anything, then rebuild forward. If the redo is my job (like retracing in Inkscape), tell me exactly which shapes on which holes.',
      'When I take a break ("DASHBOARD: PAUSE", or I say stop here): finish only the task you\'re on and don\'t start the next one. Save your work in Blender, Unity and Inkscape (never save GreenKeeper), back up, update HANDOFF.md with exactly where we are and the next step, then set BUILD_STATUS.json state to "paused" with paused_note (what\'s done, what\'s next). While paused, check HELPER_INBOX.md only every 5 minutes. On "DASHBOARD: RESUME" (or if I paste the resume line in a new chat), read HANDOFF.md, set state back to working and carry on from the next step.',
      'When my app puts a newer COURSE_BUILD_PLAYBOOK.md in this folder, it tells you with a "PLAYBOOK UPDATED" inbox item. Then follow the playbook\'s versioning golden rule and tell me what changed for the phase I\'m on.',
      'Phase 12 (backups and travel copy) is optional: only if I work on 2 computers. When Phase 11 is done, ask me "Do you work on 2 computers?" with a recommendation; if I say no, mark Phase 12\'s steps skipped and the build is complete.'
    ];
    const head = (v.kind === 'improve' ? 'I\'ve already built a GSPro course called ' + v.course + ' at ' + v.city + ' with the OPCD V4 toolset, and I want you to review it and help me improve it.' : v.kind === 'continue' ? 'I\'m part way through building a GSPro course called ' + v.course + ' at ' + v.city + ' with the OPCD V4 toolset, and I want to pick up where I left off' + (v.phase !== '' && v.phase != null ? ' (Phase ' + v.phase + ')' : '') + '.' : 'I\'m building a GSPro course called ' + v.course + ' at ' + v.city + ' using the OPCD V4 toolset.') + ' COURSE_BUILD_PLAYBOOK.md in this folder is our step-by-step plan: read its Version line, golden rules and the section for the phase we\'re on, and open other sections only when a step points there (golden rule 44). I\'m using the GSPro Course Builder app instead of a separate helper chat, so I talk to you here and through the app. Where the playbook says "your helper", that is you and your review agents.';
    const tail = 'Follow the playbook\'s golden rules throughout, and keep HANDOFF.md updated so any future session can pick up where we left off.';
    return head + '\n' + rules.map(function (r, k) { return k + '. ' + r; }).join('\n') + '\n' + tail;
  }
  // inbox item 1 for a course started before the app, or a finished course to improve
  function startTask(v) {
    if (v.kind === 'improve') return { title: 'Review and improve this finished course', body:
      'This course is finished (it may already be in beta or released). Review it and help me improve it. Don\'t rebuild or change anything yet. Follow the playbook\'s "Improving a finished course" section and the toolkit\'s guides/IMPROVE_A_COURSE.md and guides/retrofit_intake.md: the original build stays read-only, all Unity work happens in a full copy of the Unity project, and the improved course installs under a new name.\n' +
      '1. Back up the whole course folder, and the installed copy in GSPro\'s Courses folder, and check the backups.\n' +
      '2. Take stock: which files exist for each phase (SVG, .blend, Unity project, Arborist data, .GKD, installed course), and set BUILD_STATUS.json phases to match.\n' +
      '3. Have fresh review agents check the course against my photos in reference_photos (ask me for more if there are few) and the playbook, phase by phase: shapes and terrain, bunkers and water, trees and native plants, objects and buildings, realism (colour and lighting), GreenKeeper (tees, pins, hazards, out of bounds, scorecard) and the benchmark. Include any beta tester notes I send.\n' +
      '4. Write COURSE_REVIEW.md: improvements ranked by how much they help, each with effort, risk and your recommendation, with renders beside my photos.\n' +
      '5. Ask me in the app which ones to do (waiting with options, the recommended ones marked). Change only what I approve, one group at a time, with before and after renders. Then rebuild, test in GSPro (Phase 10) and, if it\'s in beta, rebuild the beta zip so I can click Update Beta (Phase 11).' };
    if (v.kind === 'continue') return { title: 'Pick up this course where I left off', body:
      'I started this course without the app and want to pick up where I left off' + (v.phase !== '' && v.phase != null ? ': Phase ' + v.phase + (v.phaseName ? ' (' + v.phaseName + ')' : '') : '; work out the phase from the files') + '. Don\'t build new folders, move, rename or delete anything.\n' +
      '1. Back up first and check the backup.\n' +
      '2. Take stock: for each phase, list what\'s already done from the files in this folder (photos, lidar and terrain, Inkscape SVG, the SVG Jobs .blend, Unity project, Arborist data, .GKD, installed course), and anything that looks half done or wrong.\n' +
      '3. Set BUILD_STATUS.json to match: earlier phases done, any gaps as todo.\n' +
      '4. Ask me in the app to confirm where to pick up, with your recommendation, then carry on from there through the playbook. If something an earlier phase should have made is missing and later phases need it, tell me before going on.' };
    return null;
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
    let s = codeBlockAfter(md, '**Message to Claude Code: build the course folders**');
    if (!s) return null;
    s = s.replace(/Then wait \(wait loop running\) for the Phase 0 inbox item\.?/, 'Then go straight on to Phase 0 from the playbook (there is no helper chat: read each phase\'s "Message to Claude Code" yourself) and keep your wait loop running.');
    return fillPlaceholders(s, v);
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
      if (s && typeof s === 'object') fixBuilderOnlySteps(s);
      return s && typeof s === 'object' ? s : null;
    } catch (e) { return null; }
  }
  // Steps only the builder can do (their own sign-in on a website): always shown as the builder's,
  // with a short how-to, even if Claude Code labelled them as its own.
  const BUILDER_ONLY = [
    { re: /svg\s*jobs/i, not: /check|before|prep|get .*ready|pre-?upload|fix/i, need: /submi|upload|send/i,
      text: 'Submit the SVG to SVG Jobs and get the .blend back',
      tip: 'Your job: Claude Code can\'t sign in to the OPCD app. Open OPCD App > Course Workflow > your course > SVG Jobs, upload the _nosat.svg copy Claude Code saved next to your SVG (satellite layer already off), then click I did this. When it finishes, download the result into your Blender folder.' },
    { re: /lidar tool/i, not: /check/i, need: /submi|upload|send/i },
    { re: /beta/i, not: /check|zip|prep|fix/i, need: /submi|upload|release tab/i }
  ];
  function fixBuilderOnlySteps(st) {
    if (!st.phases) return;
    Object.keys(st.phases).forEach(function (k) {
      const ss = st.phases[k] && st.phases[k].steps;
      if (!Array.isArray(ss)) return;
      ss.forEach(function (x) {
        if (!x || typeof x.text !== 'string' || x.who === 'You') return;
        const r = BUILDER_ONLY.find(function (b) { return b.re.test(x.text) && b.need.test(x.text) && !b.not.test(x.text); });
        if (!r) return;
        x.who = 'You';
        if (x.status === 'review') x.status = 'now';
        if (r.tip && x.status !== 'done' && x.status !== 'skipped') x.tip = r.tip;
        if (!x.videos && /svg\s*jobs/i.test(x.text)) x.videos = ['Submitting Your SVG to SVG Jobs'];
      });
    });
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
  const Y = 'You', C = 'Claude Code', B = 'Both';
  // Short versions of each phase, in the playbook's own order.
  // Short versions of each phase, in the playbook's own order. Third item: the playbook video titles for that step
  // (matched to the phase's own video links by exact title or title start).
  const DEFAULT_STEPS = {
    0: [[C, 'Build the course folders and write CLAUDE.md'], [Y, 'Set up backups: external SSD plus a cloud notes folder'], [Y, 'Gather your course photos into reference_photos'], [C, 'Crop, sort and rename the photos']],
    1: [[Y, 'Watch the OPCD I and II videos', ['Welcome', 'Best Practices', 'Software Requirements', 'OPCD Course Building Overview', 'Getting Started with the OPCD Web App']], [Y, 'Register for the OPCD toolset', ['Registering for the OPCD Toolset']], [Y, 'Install the base Unity project with Unity 2018.2.8f1', ['Unity Base Project Installation']], [Y, 'Open the project once, check for missing scripts, save and close'], [Y, 'Tell Claude Code "Phase 1 done"']],
    2: [[Y, 'Submit the course in the OPCD Lidar Tool and import the Unity file', ['OPCD Web App: Lidar Tool Section', 'How to Import LIDAR Terrain Scenes into Unity']], [C, 'Check the terrain and that the imagery lines up', ['Complete Guide to OPCD Terrain Services']], [C, 'Sort any new photos'], [C, 'Find free public lidar for tree placement'], [C, 'Set up the toolkit'], [C, 'Research native plants and make the palette sheet']],
    3: [[C, 'FairwayMapper draft and a survey of everything missing, with pictures'], [Y, 'Answer the Phase 3 questions (one screen)'], [C, 'Finish the file in one pass: fixes, missing shapes, rough, roads, pads and paths'], [Y, 'Review the file once (tweak it in Inkscape if you like)', ['Inkscape Introduction', 'Drawing Paths Correctly', 'Prepping and Exporting Inkscape']], [C, 'Tracing PNG into Unity by script: export it, put it on the terrain, check it lines up (you look at the pictures)', ['Exporting to PNG and Importing Into Unity']], [C, 'Check the SVG before the SVG Jobs upload, then save the upload copy with the satellite off as <name>_nosat.svg'], [Y, 'Submit to SVG Jobs and get the .blend back with no errors', ['Submitting Your SVG to SVG Jobs', 'OPCD Web App SVG Processing', 'Following Your Progress Through SVG Jobs', 'Fixing Pre-Cut Errors']]],
    4: [[C, 'Export the Unity terrain by script and check the returned .blend (every shape there, every hole has a green)', ['Exporting Your Unity Terrain', 'Blender Workflow Overview', 'Verifying Your Returned Blend Files']], [C, 'Import the terrain OBJ, conform the meshes and make the outer terrain mesh, by script (you look at the pictures)', ['Intro to OPCD Blender Tools', 'Importing Your Terrain OBJ', 'Importing Your Outer Terrain']], [C, 'Check the tracing lines up with the terrain (you approve)'], [C, 'Flatten the tees (you review)'], [C, 'Build every bunker with the OPCD Bunker Tools (you review)', ['OPCD Bunker Tools']], [C, 'Water bases and water planes (you review)', ['OPCD Water Bases', 'OPCD Water Planes']], [C, 'Waterfalls and cascades, only if the course has one'], [C, 'Bulkheads and rock walls', ['OPCD Object Placement - Bulkheads']], [C, 'Bridges', ['OPCD Object Placement - Bridges']], [C, 'Everything else: buildings, fences, signs, rocks', ['OPCD Object Placement - Everything Else']], [C, 'Final mesh checks, then FBX export after your OK', ['Saving Blend File and Exporting']]],
    5: [[C, 'Set Mesh checks', ['Importing Your FBX Files Into Unity', 'Adding Your FBX Files to Your Scene', 'Fixing Z-Fighting', 'Set Mesh Material Tool Intro', 'Set Mesh Material Themes', 'Set Mesh Material Tweaks']], [C, 'Camera fix'], [C, 'Post processing and turf colour', ['Post Processing Volume Overview', 'Post Processing Selector Tool']], [B, 'The "did you miss anything" checkpoint'], [C, 'Terrain sync', ['Unity - Making Terrain Changes']], [C, 'Vertex painting and lake edges', ['Intro to Vert Painting']], [C, 'Water plane', ['Adjust Water Plane', 'Reflection Probe Adjustments']], [C, '3D grass', ['Stix 3DG']], [C, 'Where paths meet: join patches, fades and grass under them'], [C, 'Custom tee markers'], [C, 'Pre-build checks and the first build', ['Game Mode and First Performance Check', 'Building Your Course File']]],
    6: [[Y, 'Learn how Arborist works first (guide and videos)', ['OPCD Arborist Written Guide', "Cooke23's Beginners Guide Video", "1970KAustin's Field to Forest"]], [C, 'Prove the coordinates with control points'], [C, 'Find every treetop from the lidar'], [Y, 'Pick one item per tree kind from the tree look book'], [B, 'One build and one Arborist visit for templates and item heights'], [Y, 'Approve each batch plan of holes'], [C, 'Write the approved batches into the Arborist file'], [Y, 'One Arborist look, then save after your OK'], [C, 'Switch off the marker roots and rebuild'], [B, 'Quick benchmark: trees within budget']],
    7: [[C, 'Take a straight-down Google Earth shot of each lake'], [C, 'Put reeds in the water, bank brush only where shown'], [C, 'Set marker heights from the water surface'], [Y, 'Name ponds to skip and dry beds']],
    8: [[C, 'Decide what each area is from your frames'], [C, 'Keep open slopes open; brush in clumps from local plants'], [C, 'Dense cover with Arborist biomes'], [Y, 'Draw masks and paint biomes from the tracing guides'], [C, 'Keep 1.5 m off cart paths, yards and playing surfaces'], [C, 'Run native scrub to the rough line where the photos show it'], [B, 'Change vegetation in steps; check near and far views'], [B, 'Quick benchmark: scrub and grass within budget']],
    9: [[C, 'Check the ground under the scrub'], [C, 'Ray-pick any odd colours'], [C, 'Anything added in Unity uses OPCD materials'], [C, 'Power lines'], [C, 'Scan cart paths for seams and cracks'], [Y, 'Review the before and after renders']],
    10: [[C, 'Game mode and first performance check', ['Game Mode and First Performance Check']], [C, 'Build the course file', ['Building Your Course File']], [Y, 'Load the course in GreenKeeper (Arborist ON)', ['Loading Up Your Course']], [B, 'Base course info', ['Base Course Info']], [B, 'Out of bounds', ['OOB']], [B, 'Hazards', ['Hazards']], [B, 'Tees and aim points', ['Tees and Aim Points']], [B, 'Pins and conditions', ['Pin Placement and Conditions']], [B, 'Scorecard, ratings and slopes', ['Scorecards and Ratings']], [Y, 'Benchmark (run it twice) and save', ['Finishing Up - Benchmark and Save']], [Y, 'Capture course images', ['Capture Course Images']], [Y, 'Load the course into GSPro and play it', ['Loading Your Course into GSPro']]],
    11: [[B, 'GreenKeeper pre-beta checks', ['Pre-beta: Introduction', 'Pre-beta: Base', 'Pre-beta: OOB', 'Pre-beta: Hazards', 'Pre-beta: Tees', 'Pre-beta: Pins and Conditions', 'Pre-beta: Scorecard', 'Pre-beta: Flyover Benchmark', 'Pre-beta: Collider Inspector', 'Pre-beta: CPU/GPU Bounding']], [B, 'Beta Submission Checklist: Claude checks visuals and GreenKeeper data, you check the rest'], [C, 'Build the beta package (zip of the installed, benchmarked course)'], [Y, 'Prepare for beta testing (watch the guide first)', ['Preparing and Submitting for Beta Testing', 'Beta Submission Assistant']], [Y, 'Submit in the OPCD App: Course Workflow > Beta Release (answer the 2 Beta Preferences)', ['Submitting Your Course to SGT']], [B, 'Beta testers check it in your thread in #new-beta-test-forum on the OPCD Discord; Claude Code fixes, you click Update Beta'], [Y, 'Finish: Beta Complete (SGT Public Server) or Request Community Server Publish'], [Y, 'Course is complete. Enjoy!']],
    12: [[C, 'Full backup to the external SSD', ['Backing Up Your Entire Project']], [C, 'Notes copied to the cloud folder'], [C, 'Nightly copy task'], [C, 'Travel copy for a laptop'], [C, 'Check a USB drive before trusting it']]
  };
  // Where each step's own instructions are in the playbook (marker text; searched from the phase heading first).
  const HOWTO = {
    0: { 1: 'Set up backups', 2: '### Gather your course photos' },
    1: { 1: '**Register for the OPCD toolset**', 2: '**Install the base Unity project**', 3: '**Open the project once**' },
    2: { 0: '**You:** submit your course' },
    3: { 0: '**Phase 3 fast path', 1: '**Phase 3 fast path', 2: '**Phase 3 fast path', 3: '**Phase 3 fast path', 4: '**Tracing PNG into Unity (alignment check)**', 5: '**F. Final Check and SVG Jobs Submission**', 6: '**F. Final Check and SVG Jobs Submission**' },
    4: { 2: '**Check the tracing lines up with the terrain**', 3: '**Flatten Tees**', 6: '**Waterfalls and cascades**' },
    5: { 3: '**Making Changes to Existing Meshes**', 5: '**Vertex Painting**', 7: '**3D Grass**', 8: '**Where paths meet**', 9: '**Custom tee markers**', 10: '**F. Building the Course**' },
    6: { 0: '**Arborist import tips**', 3: '**Make a tree look book first', 4: '**First time in Arborist: reading item heights', 7: '**One Arborist look, then one save**', 9: '**Quick benchmark**' },
    8: { 3: '**You** draw masks', 7: '**Quick benchmark again**' },
    10: { 2: '**GreenKeeper V4**', 9: '**Benchmark:** 1920x1080', 11: '**Play it on your own PC without submitting**' },
    11: { 0: '**GreenKeeper Pre-Beta Checks**', 1: '**Beta Submission Checklist (Both).**', 2: '**Beta package (Claude builds it; you upload).**', 3: '**Submission**', 4: '**Submit in the OPCD App**', 5: '**Beta testing**', 6: '**Finish**' }
  };
  // Phase 6 and 8 depend on the tree mode chosen at the start of Phase 6 (playbook: Guided mode / Auto mode).
  const MODE_STEPS = {
    auto: {
      6: [[Y, 'Learn how Arborist works first (guide and videos)', ['OPCD Arborist Written Guide', "Cooke23's Beginners Guide Video", "1970KAustin's Field to Forest"]], [C, 'Auto mode: plant every tree from the lidar, the aerials and your photos'], [C, 'A fresh review agent checks every hole against your photos'], [Y, 'Look at the review page: the chosen item for each tree kind, with 2-3 alternatives'], [Y, 'One look in Arborist, then tell Claude Code any changes'], [C, 'Re-write the changes, then save after your OK'], [C, 'Switch off the marker roots and rebuild']],
      8: [[C, 'Deep rough, native scrub and understory planted with the toolkit (part of auto mode)'], [C, 'Keep 1.5 m off cart paths, yards and playing surfaces'], [B, 'Check near and far views and plant colours'], [Y, 'Approve, or ask for changes']]
    },
    guided: {
      8: [[C, 'Decide what each area is from your frames'], [C, 'Plant deep rough, native scrub and understory with the toolkit (no masks to draw)'], [C, 'Keep 1.5 m off cart paths, yards and playing surfaces'], [C, 'Run native scrub to the rough line where the photos show it'], [Y, 'Draw masks and paint biomes from the tracing guides (only without the toolkit)'], [B, 'Change vegetation in steps; check near and far views']]
    }
  };
  const MODE_OPTIONAL = { guided: { 8: [4] } };
  // 1.3.1: Phase 3 by tracing method (the Phase 3 choice card)
  const P3_TAIL = [[C, 'Tracing PNG into Unity by script: export it, put it on the terrain, check it lines up (you look at the pictures)', ['Exporting to PNG and Importing Into Unity']], [C, 'Check the SVG before the SVG Jobs upload, then save the upload copy with the satellite off as <name>_nosat.svg'], [Y, 'Submit to SVG Jobs and get the .blend back with no errors', ['Submitting Your SVG to SVG Jobs', 'OPCD Web App SVG Processing', 'Following Your Progress Through SVG Jobs', 'Fixing Pre-Cut Errors']]];
  MODE_STEPS.tracer = { 3: [[C, 'Get the course square ready for the Tracer (lidar calibration and UTM zone in course_config.json)'], [Y, 'Trace the course in the Tracer tab, then press Save and send to Claude Code'], [C, 'Bring your tracing into the course SVG and finish it: collars, rough, deep rough, roads, pads and paths, joined and checked'], [Y, 'Review the file once (fix anything in the Tracer and send it again)']].concat(P3_TAIL) };
  MODE_STEPS.mapdraft = { 3: [[C, 'FairwayMapper draft and a survey of everything missing, with pictures'], [Y, 'Check the draft shapes in the Map review tab and send your choices, then answer the Phase 3 questions'], [C, 'Finish the file in one pass: fixes, missing shapes, rough, roads, pads and paths'], [Y, 'Review the file once (tweak it in Inkscape if you like)', ['Inkscape Introduction', 'Drawing Paths Correctly', 'Prepping and Exporting Inkscape']]].concat(P3_TAIL) };
  MODE_STEPS.inkscape = { 3: [[Y, 'Trace the course in Inkscape with the OPCD palette (greens, fairways, tees, bunkers, water, paths)', ['Inkscape Introduction', 'Drawing Paths Correctly', 'Prepping and Exporting Inkscape']], [C, 'Check your tracing and finish it: collars, rough, deep rough, roads, pads and paths'], [Y, 'Review the file once (tweak it in Inkscape if you like)']].concat(P3_TAIL) };

  function autoModeMessage(md) {
    const m = /Message: \*"(Phase 6 and 8 in auto mode:[^"]+)"\*/.exec(String(md));
    return m ? m[1].replace(/\[N-N\]/g, '1-18 (all holes)').replace(/\\_/g, '_') : 'Phase 6 and 8 in auto mode: run the toolkit\'s auto mode for all holes, then show me the review page and tell me when to open Arborist. Don\'t ask me anything before the review.';
  }
  // Your "look and tell" steps: a Looks good button and a box to write what's wrong.
  const FB_LOOK = { ok: 'Looks good', fix: 'Something\'s wrong', ph: 'e.g. Hole 4: the oaks behind the green should be taller, like photo H04_green.jpg' };
  const FEEDBACK = {
    6: { 5: FB_LOOK, 7: { ok: 'Looks good, save it', fix: 'Something\'s wrong', ph: FB_LOOK.ph }, 9: { ok: 'Within budget', fix: 'Score too low', ph: 'e.g. 78 overall, hole 14 min 71' } },
    7: { 3: { ok: 'Nothing to skip', fix: 'List ponds to skip', ph: 'e.g. Skip the pond left of hole 3; the bed by hole 12 is dry (brush, no reeds)' } },
    8: { 5: FB_LOOK, 7: { ok: 'Within budget', fix: 'Score too low', ph: 'e.g. 70 overall, holes 12 and 15 lowest' } },
    9: { 5: FB_LOOK },
    10: { 11: { ok: 'Plays well', fix: 'Found problems', ph: 'e.g. Hole 7: ball rolls through the bunker; Hole 12 tee sits below the ground' } },
    11: { 1: { ok: 'All checks pass', fix: 'Something to fix', ph: 'e.g. Hole 6: orange colliders on the oaks; benchmark Min 78 on hole 12' },
          5: { ok: 'No open issues', fix: 'Testers found issues', ph: 'Paste what the testers posted in your #new-beta-test-forum thread, hole by hole' } }
  };
  const MODE_FEEDBACK = {
    auto: { 6: { 3: { ok: 'Looks good', fix: 'Swap or change something', ph: 'e.g. Use Oak__medium instead of CE_Oak for the oaks on holes 1-9' }, 4: { ok: 'Looks good in Arborist', fix: 'Something\'s wrong', ph: FB_LOOK.ph } }, 8: { 3: { ok: 'Looks good', fix: 'Something\'s wrong', ph: 'e.g. Hole 15: the scrub left of the fairway should be thicker, like photo H15_tee.jpg' } } },
    guided: { 8: { 5: FB_LOOK } }
  };
  // Time / expectation tips shown on a step.
  const TIPS = {
    10: { 11: "Keeping the course just for yourself? Then your build is done here: enjoy it on your own PC! Submitting is up to you. Just know that OPCD's Discord says courses made with the OPCD app are meant to be shared with everyone in the end, so when you're happy with it, please consider clicking Continue to Phase 11 so the whole community can play it too." },
    11: { 1: 'The beta testers check exactly these things. Fix what Claude finds before you build the beta package.',
          3: 'Watch this before you submit: it shows what the beta package and the Beta Release form need.',
          4: 'Both Beta Preferences are required. Recommend for a first course: "Not sure yet" and "Full critique". Use a Google Drive or Dropbox link set to "anyone with the link": OneDrive links get refused. Submitting creates your thread in #new-beta-test-forum on the OPCD Discord, named "[Course] (Version 1) by [you]".',
          5: 'Important: let the testers check it properly before you finish. Paste their notes here; Claude Code fixes, rebuilds and re-zips, then you click "Update Beta (re-upload / change URL)" in the Beta Release tab.',
          6: 'Only when the beta thread has no open issues. SGT Public Server needs SGT\'s own review and must be bug-free; the Community Server is approved by a beta admin.' },
    4: { 9: 'This one takes a while. The more detail you want (buildings, fences, walls, signs, rocks), the longer it takes, and it usually needs a few rounds of review and changes to get right. Tell Claude Code how detailed you want it, and start with the things players see up close.' }
  };
  // Steps a course may simply not have: they get a "Skip, not on my course" button.
  const OPTIONAL = { 4: [5, 6, 7, 8], 5: [7, 8, 9], 6: [0], 7: [0, 1, 2, 3], 9: [3], 12: [0, 1, 2, 3, 4] };
  const SKIP_LABEL = { 6: { 0: 'Skip: I already know Arborist' }, 12: { 0: 'Skip: I use one computer', 1: 'Skip: I use one computer', 2: 'Skip: I use one computer', 3: 'Skip: I use one computer', 4: 'Skip: I use one computer' } };
  const ABOUT = {"0": ["Claude Code makes your course's folder layout and writes CLAUDE.md, the rules it follows for the whole build.", "You set up two safety nets: an external SSD for full copies, and a small cloud folder for Claude's notes, so nothing is lost if the PC fails.", "You collect every photo and video frame of the course into one folder. Claude uses them to match colours, plants, bunkers and buildings.", "Claude Code crops, sorts and renames your photos by hole (H01_tee and so on), so it can find the right picture for every step."], "1": ["Short OPCD videos that explain what you're building and how the OPCD web app works.", "You sign up for OPCD's free toolset, which gives you access to the downloads and the web app.", "You install OPCD's starter Unity project into your course's Unity folder. Every course is built inside it.", "You open the project once to check it loads without errors, then close it. Claude can't continue until it opens cleanly.", "Tells Claude Code you've finished Phase 1, so it checks the project settings and moves on."], "2": ["You send the course to OPCD's Lidar Tool, which returns real terrain heights and satellite imagery, and import them into Unity.", "Claude Code checks the terrain is the right size and the satellite picture lines up with it, so your tracing lands in the right place.", "Any photos you've added since Phase 0 get sorted and named by hole.", "Claude looks for free public laser scans of the area. They show exactly where every tree stands and how tall it is.", "Claude sets up the toolkit's scripts for this course: the folder paths, terrain size and lidar tiles.", "Claude researches what grows around the course and samples real colours from your sunny photos into a palette, used for every colour choice later."], "3": ["Claude turns your course's FairwayMapper shapes into a draft and checks the whole course against the satellite picture for anything missing (cart paths, roads, clubhouse concrete, building pads, practice areas and more), with a picture of each.", "All of Phase 3's questions on one screen: use the draft or trace by hand, and for each missing item whether Claude adds it, you trace it or it's left out.", "Claude finishes the whole file in one go: the fixes and missing shapes you chose, rough, deep rough, roads, building pads and joined-up paths, then checks it.", "You look over the finished file once (View the tracing file, or open it in Inkscape), tweak anything small yourself, and approve.", "Claude exports the tracing as a picture (satellite on), puts it on your Unity terrain by script and shows you views from above and low down, so you can check every green, bunker and lake sits on the real ground shape before anything is uploaded.", "Claude checks the file the way SVG Jobs will, so it isn't rejected, then saves the upload copy with the satellite picture turned off as <your file name>_nosat.svg.", "You submit the file to OPCD's SVG Jobs, which turns your shapes into 3D meshes in a Blender file."], "4": ["Claude exports the terrain from Unity by script and checks the Blender file SVG Jobs returned: every shape you traced is in it and every hole has a green.", "The course shapes get laid onto the real terrain (conforming), plus the outer land beyond the course.", "Claude checks your traced shapes sit on the terrain where they should, for example tee boxes on flat ground, not halfway down a slope.", "Tee boxes that follow the hill get levelled, like real tees.", "Every bunker is dug with OPCD's bunker tools: a proper lip, sand set below the grass, and a realistic depth.", "Lakes get their beds dug with gentle banks, and water surfaces at the right level.", "Only if your course has one: the waterfall's rock steps and falling water.", "Retaining walls and rock walls from your photos, at their real positions.", "Cart path and walking bridges, built from your photos and lined up with the paths.", "Buildings, fences, signs and other extras from Google Earth and your photos. Usually a few rounds of review.", "Claude checks every mesh for problems (holes, flipped faces, missing surface names), then exports the course to Unity after your OK."], "5": ["Claude brings the course into Unity and gives every surface its material, collider and ball physics (Set Mesh Materials).", "Moves Unity's starting camera onto hole 1's tee, so test runs start in the right place.", "Sets the lighting, sky and turf colours to match your photos.", "Your chance to fly over every hole and spot anything missing before more work is built on top. Fixes are much easier now.", "Makes Unity's hidden terrain match the final course shape, so it never pokes through greens, fairways or water.", "Softens the edges between surfaces and adds natural colour variation, so the course doesn't look flat. Also fixes brown rings at lake edges.", "Fine-tunes the water: level, colour, clarity and reflections.", "Optional (paid asset): real 3D grass blades on the rough and deep rough.", "Fixes the square cuts and grass gaps where dirt paths meet concrete paths, with small patches that blend one into the other.", "Optional: your course's own tee markers, built from a photo.", "Final checks, then the first build of the course file for GSPro."], "6": ["How Arborist, OPCD's planting tool, works, so the tree steps make sense. Skip it if you already know Arborist.", "Claude proves its map of the course lines up with the real terrain within a metre, so trees land exactly where they stand.", "Claude finds every real tree's position and height from the laser scans (or straight-down Google Earth shots).", "You pick, once, which Arborist tree model matches each kind of tree in your photos. Claude uses your picks on every hole.", "One build and one Arborist visit to bring your picked trees into the file and read their sizes.", "You check each batch of holes: a labelled tree plan and previews beside your photos, before anything is written.", "Claude writes the approved trees straight into Arborist's file: fast, with no clicking, and backed up first.", "You look at the trees in Arborist once and save if they're right.", "Claude removes the temporary placement markers and rebuilds, so they don't show in the game.", "A quick frame-rate test, so trees don't slow the course down. Fixed now if they cost too much."], "7": ["Claude takes a straight-down Google Earth shot of each lake to see where the reeds and bank plants really are.", "Reeds go in the water where the real ones grow, with gaps where mown grass meets the water; bank brush only where it's really there.", "Plant heights are measured from the water surface, so reeds don't end up sunk underwater.", "You tell Claude which ponds to leave alone and which ones are dry beds."], "8": ["Claude decides from your photos what each area really is: open grass, dry grass, brush, woods or ravine.", "Open slopes stay open. Brush only goes where your photos show bushes, in natural clumps of local plants.", "Thick ground cover such as meadows and thickets uses Arborist's planting recipes (biomes).", "Arborist needs you to draw some areas by hand. Claude gives you a tracing guide for each one.", "Keeps plants off cart paths, yards and playing surfaces.", "Where your photos show scrub right up to the rough, it's planted edge to edge so the course doesn't look thin.", "Plants are changed in small steps, checking close and distant views and the frame rate each time.", "A quick frame-rate test after the scrub and grass. Fixed now if they cost too much."], "9": ["Makes the ground under the scrub look like dirt and leaf litter instead of lawn.", "If something shows an odd colour, Claude finds exactly which object it is before changing anything.", "Anything Claude adds in Unity uses OPCD's own materials, so it isn't too bright in GSPro.", "Optional: power lines and towers at their real positions.", "Claude scans the cart paths for gaps, cracks and steps and patches them.", "You compare the before and after pictures and approve the realism changes."], "10": ["A first fly-through in Unity's game mode to check the course and its frame rate.", "Claude builds the course file that GSPro and GreenKeeper load.", "You open the course in GreenKeeper, GSPro's course setup tool, for the first time.", "The course name, designer, location and green speed.", "Where out of bounds is, from the real course boundary and white stakes.", "Bunkers, lakes and penalty areas, so GSPro knows where the hazards are.", "Every tee set from the real scorecard, plus aim points for each hole.", "Pin positions on every green and the course conditions.", "The scorecard: par, handicap, yardages, ratings and slopes.", "GreenKeeper's frame-rate test, run twice, then the score is saved with the course.", "The tee and approach pictures GSPro shows for every hole.", "Puts the course in GSPro on your own PC so you can play it."], "11": ["OPCD's own checks before beta, done in GreenKeeper with their videos.", "The list OPCD's beta testers check (visuals, hazards, pins, colliders, benchmark). Claude checks what it can from the files; you check the rest.", "Claude zips exactly the files GSPro needs, nothing else, and tests the zip.", "OPCD's video on what the beta release needs. Watch it before you submit.", "You submit the course in the OPCD App's Beta Release tab and answer its two questions.", "Beta testers try the course and post what they find in your Discord thread. Claude Code fixes it, then you upload the new version.", "When the testers are happy, you release it on the SGT Public Server or ask for the Community Server.", "Your course is done and out for everyone to play."], "12": ["A full copy of the whole project on your external SSD.", "A copy of Claude's notes in your cloud folder, so the record of how everything was built is safe.", "Optional: an automatic copy to the second drive every night.", "A copy you can take to a laptop, and how to bring the work back to the main PC.", "A health check of a USB drive before trusting it with project copies."]};
  const PHASE_NOTES = { 11: "Thanks for sharing your course with the community! Phase 11 takes it through OPCD's checks and beta testing." };
  const OPTIONAL_PHASES = { 12: 'Optional: only if you work on 2 computers' };
  // Videos for one step: from Claude Code's own step ("videos": [{title,url}] or ["title", ...]) or the defaults above.
  function stepVideos(step, phaseVideos) {
    if (!step) return [];
    const out = [];
    (step.videos || []).forEach(function (v) {
      if (v && typeof v === 'object' && v.url) out.push({ title: String(v.title || 'Video'), url: String(v.url) });
    });
    const keys = (step.videoKeys || []).concat((step.videos || []).filter(function (v) { return typeof v === 'string'; }));
    keys.forEach(function (k) {
      const kl = String(k).toLowerCase();
      (phaseVideos || []).forEach(function (v) {
        const t = v.title.toLowerCase();
        if ((t === kl || (kl.indexOf(' ') > 0 && t.indexOf(kl) === 0)) && !out.some(function (o) { return o.url === v.url; })) out.push(v);
      });
    });
    return out;
  }
  function aboutFor(num, text) {
    const list = DEFAULT_STEPS[num] || [];
    const t = String(text).toLowerCase();
    for (let k = 0; k < list.length; k++) { if (String(list[k][1]).toLowerCase() === t) return (ABOUT[num] || [])[k] || null; }
    return null;
  }
  function stepsFor(status, num, mode) {
    const p = status && status.phases && status.phases[num];
    if (p && Array.isArray(p.steps) && p.steps.length) {
      return p.steps.map(function (s) { return { who: s.who || C, text: String(s.text || ''), status: s.status || null, prep: s.prep || null, prep_note: s.prep_note || null, videos: Array.isArray(s.videos) ? s.videos : [], pictures: s.pictures, howto: typeof s.howto === 'string' ? s.howto : null, optional: s.optional === true, tip: typeof s.tip === 'string' ? s.tip : null, feedback: s.feedback ? (typeof s.feedback === 'object' ? s.feedback : FB_LOOK) : null, about: typeof s.about === 'string' ? s.about : aboutFor(num, String(s.text || '')), doing: typeof s.doing === 'string' ? s.doing : null }; });
    }
    const alt = mode && MODE_STEPS[mode] && MODE_STEPS[mode][num];
    if (alt) {
      const opt = (MODE_OPTIONAL[mode] && MODE_OPTIONAL[mode][num]) || [];
      return alt.map(function (s, j) {
        const learnStep = num === 6 && j === 0;
        return { who: s[0], text: s[1], status: null, videoKeys: s[2] || [], howto: learnStep ? '**Arborist import tips**' : null, optional: learnStep || opt.indexOf(j) >= 0, skipLabel: learnStep ? 'Skip: I already know Arborist' : null, feedback: ((MODE_FEEDBACK[mode] || {})[num] || {})[j] || null, about: aboutFor(num, s[1]) };
      });
    }
    return (DEFAULT_STEPS[num] || []).map(function (s, j) { return { who: s[0], text: s[1], status: null, videoKeys: s[2] || [], howto: (HOWTO[num] || {})[j] || null, optional: (OPTIONAL[num] || []).indexOf(j) >= 0, skipLabel: (SKIP_LABEL[num] || {})[j] || null, feedback: (FEEDBACK[num] || {})[j] || null, tip: (TIPS[num] || {})[j] || null, about: (ABOUT[num] || [])[j] || null }; });
  }

  // The playbook text for one step: from the line holding `marker` to the end of that heading, list item or block.
  function sectionFor(md, marker, preferFrom) {
    const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
    let at = -1;
    if (preferFrom) { const f = lines.findIndex(function (l) { return l.indexOf(preferFrom) >= 0; }); if (f >= 0) { for (let k = f; k < lines.length; k++) if (lines[k].indexOf(marker) >= 0) { at = k; break; } } }
    if (at < 0) at = lines.findIndex(function (l) { return l.indexOf(marker) >= 0; });
    if (at < 0) return null;
    const first = lines[at];
    const ind = (/^\s*/.exec(first)[0]).length;
    const out = [first];
    const h = /^(#{1,4})\s/.exec(first);
    const isList = /^\s*([-*]|\d+\.)\s/.test(first);
    let inFence = false;
    for (let k = at + 1; k < lines.length && out.length < 160; k++) {
      const l = lines[k];
      if (/^\s*```/.test(l)) inFence = !inFence;
      if (inFence) { out.push(l); continue; }
      const li = (/^\s*/.exec(l)[0]).length;
      if (h) { const m = /^(#{1,4})\s/.exec(l); if (m && m[1].length <= h[1].length) break; out.push(l); continue; }
      if (isList) { if (l.trim() !== '' && li <= ind) break; out.push(l); continue; }
      // a bold paragraph: keep its text and any list or code under it, stop at the next bold paragraph or heading
      if (l.trim() !== '' && li === 0 && (/^#{1,4}\s/.test(l) || (/^\*\*/.test(l) && out.join('').trim() !== first.trim()))) break;
      out.push(l);
    }
    while (out.length && out[out.length - 1].trim() === '') out.pop();
    const minInd = Math.min.apply(null, out.filter(function (l) { return l.trim(); }).map(function (l) { return (/^\s*/.exec(l)[0]).length; }));
    return out.map(function (l) { return l.slice(Math.min(minInd, (/^\s*/.exec(l)[0]).length)); }).join('\n');
  }

  // Messages (code blocks) inside a section, with the course's details filled in.
  function sectionMessages(sec, v) {
    const out = [];
    const re = /```[^\n]*\n([\s\S]*?)```/g;
    let m;
    while ((m = re.exec(String(sec || '')))) {
      const lines = m[1].replace(/\s+$/, '').split('\n');
      const ind = Math.min.apply(null, lines.filter(function (l) { return l.trim(); }).map(function (l) { return (/^\s*/.exec(l)[0]).length; }));
      let t = lines.map(function (l) { return l.slice(ind); }).join('\n');
      t = t.replace(/\[FOLDER, e\.g\.(?:[^\[\]]|\[[^\]]*\])*\]/g, 'my Pictures\\Screenshots folder (and anything already in reference_photos)');
      out.push(fillPlaceholders(t, v));
    }
    return out;
  }
  function withoutMessages(sec) {
    const lines = String(sec || '').split('\n');
    const out = [];
    let inFence = false;
    for (let k = 0; k < lines.length; k++) {
      const l = lines[k];
      if (/^\s*```/.test(l)) {
        if (!inFence) {
          // the line that introduced the message ("... sends Claude Code this message:") becomes an "I did this" note
          for (let b = out.length - 1; b >= 0; b--) {
            if (!out[b].trim()) continue;
            if (/message|send|paste/i.test(out[b]) && /:\s*$/.test(out[b])) {
              const lead = /^(\s*(?:[-*]|\d+\.)\s+)?/.exec(out[b])[0];
              out[b] = lead + 'When you\'re done, click **I did this** on the step. The app sends Claude Code what it needs.';
            }
            break;
          }
        }
        inFence = !inFence;
        continue;
      }
      if (!inFence) out.push(l);
    }
    return out.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  // 1.1.76: split the playbook into small files so Claude Code reads only what it needs
  function splitPlaybook(md) {
    const ver = playbookVersion(md) || '?';
    const parts = String(md).split(/^(?=## )/m);
    const pre = parts.shift() || '';
    const core = [pre], ref = [], phases = {};
    parts.forEach(function (p) {
      const h = p.slice(0, p.indexOf('\n'));
      const m = /^## Phase (\d+):/.exec(h);
      if (m) phases[+m[1]] = p;
      else if (/^## (Before you begin|Troubleshooting|Publishing a new playbook|Credits and resources|What changed in this version)/.test(h)) ref.push(p);
      else core.push(p);
    });
    const head = function (what) { return '<!-- Part of COURSE_BUILD_PLAYBOOK.md version ' + ver + ' (' + what + '). Made by the Course Builder app; don\'t edit: it is rewritten with every playbook update. -->\n\n'; };
    const out = {};
    out['00_START_HERE.md'] = head('start here and golden rules') + '# Read this first\n\nRead this file and the file for the phase you are on (phase_NN.md). Open 99_REFERENCE.md or the full COURSE_BUILD_PLAYBOOK.md only to look something up.\n\n' + core.join('');
    Object.keys(phases).forEach(function (k) { out['phase_' + (k < 10 ? '0' : '') + k + '.md'] = head('Phase ' + k) + phases[k]; });
    out['99_REFERENCE.md'] = head('reference') + ref.join('');
    out['README.md'] = head('index') + '# Playbook, split by phase\n\n' + Object.keys(out).filter(function (n) { return n !== 'README.md'; }).map(function (n) { return '- ' + n; }).join('\n') + '\n';
    return out;
  }
  const api = {
    esc: esc, slug: slug, safeFolderName: safeFolderName,
    playbookVersion: playbookVersion, compareVersions: compareVersions, splitPlaybook: splitPlaybook,
    inline: inline, renderMarkdown: renderMarkdown,
    splitPhases: splitPhases, videoLinks: videoLinks, installsFromPlaybook: installsFromPlaybook,
    codeBlockAfter: codeBlockAfter, starterMessage: starterMessage, helperMessage: helperMessage, folderBuildMessage: folderBuildMessage,
    nextInboxNumber: nextInboxNumber, inboxItem: inboxItem, stamp: stamp, outboxEntries: outboxEntries,
    parseStatus: parseStatus, phaseState: phaseState, resolveRel: resolveRel, stepsFor: stepsFor, startTask: startTask, stepVideos: stepVideos, OPTIONAL_PHASES: OPTIONAL_PHASES, PHASE_NOTES: PHASE_NOTES, ABOUT: ABOUT, sectionFor: sectionFor, autoModeMessage: autoModeMessage, sectionMessages: sectionMessages, withoutMessages: withoutMessages,
    readZip: readZip, inflateRawStream: inflateRawStream, DEFAULT_STEPS: DEFAULT_STEPS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CB = api;
})(typeof self !== 'undefined' ? self : this);
