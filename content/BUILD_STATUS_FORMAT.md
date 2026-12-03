# BUILD_STATUS.json - format for the Course Builder dashboard

The Course Builder app (the builder's dashboard) reads `BUILD_STATUS.json` in the course folder about every 30 seconds.
Claude Code: rewrite the whole file after every step (write to `BUILD_STATUS.tmp` first, then rename it over, so the app never reads half a file).
Keep it valid JSON (UTF-8, no comments, no trailing commas).

```json
{
  "format": 1,
  "course": "Pine Valley",
  "updated": "2026-12-01T15:42:00-06:00",
  "state": "working",
  "phase_current": 2,
  "phases": {
    "0": { "status": "done" },
    "1": { "status": "done" },
    "2": {
      "status": "now",
      "steps": [
        { "who": "You", "text": "Submit the course in the OPCD Lidar Tool and import the Unity file", "status": "done" },
        { "who": "Claude Code", "text": "Check the terrain and that the imagery lines up", "status": "review",
          "pictures": [ { "path": "previews/terrain_overlay_H01-H09.png", "caption": "Overlay, holes 1-9" } ] },
        { "who": "Claude Code", "text": "Find free public lidar for tree placement", "status": "todo" }
      ]
    }
  },
  "waiting": {
    "phase": 2,
    "step": 2,
    "title": "Phase 2: approve the terrain check",
    "detail": "Look at the hillshade overlay in the pictures panel.",
    "reply": "Terrain approved, carry on with Phase 2.",
    "video": "https://youtu.be/..."
  },
  "checks": { "benchmark": null, "lowest_hole": null, "tee_images": "not yet", "installed": "not yet" },
  "pictures": [
    { "path": "previews/terrain_overlay.png", "caption": "Terrain vs imagery overlay" }
  ]
}
```

Fields:

- `state`: `working`, `waiting` (a step is the builder's or needs their OK), `idle` (wait loop running, nothing to do) or `paused` (the builder asked for a break; add `paused_note`: what's done and what's next).
- `phase_current`: the phase number (0-12) the build is on. Phases before it show as done unless `phases` says otherwise.
- `phases`: optional per phase. `status` is `done`, `now` or `todo`. `steps` (optional) replaces the dashboard's short default steps for that phase; `who` is `You`, `Claude Code`, `Helper` or `Both`; step `status` is `done`, `now`, `review`, `todo` or `skipped`. Any step may carry `tip`: a short line about time or expectations (shown in gold under the step). A builder's step may carry `"feedback": true` (or {"ok","fix","ph"} labels) when they should look at something and tell you what's wrong; the dashboard then shows "Looks good" and a box to write changes. A step may carry `"optional": true` when a course may not have it (waterfalls, bridges, lakes...); the dashboard then offers "Skip: not on my course". A step may also carry `howto`: a short piece of text copied exactly from the playbook line where that step's instructions start (for example "**Flatten Tees**"); the dashboard then shows a "How to do this" link that opens just that part. A step may also carry `videos`: playbook video titles (["OPCD Bunker Tools"]) or {"title","url"} objects; the dashboard shows them as links on that step. If a step the builder already approved needs them again (you found a problem), change its `text` or bump its `round` (1, 2, ...): the dashboard then shows it as new and offers Approve / I did this again. Use `review` only for YOUR work that's ready for the builder to look at (never on a step whose `who` is `You`: a builder's own task gets `now` and waits for `DASHBOARD: DONE BY ME`, and an APPROVED item is never an answer to a `waiting` question such as "Phase 1 done"). Set `review` only together with that step's `pictures` (never a review with nothing to look at), and when the builder picks an option that makes the next action theirs, post a `waiting` with `waiting.helper` steps for it right away. Use `review` when a step's result is ready for the builder to look at, and list that step's review sheets in its own `pictures` (same form as the top-level `pictures`). The dashboard then shows **View pictures**, **Approve** and **Ask for changes** on that step.
- **Picking up a message:** the moment you read a new inbox item, before doing anything else, update BUILD_STATUS.json: `inbox_seen` set to that item's number (the dashboard then shows the builder "✓ Claude Code got it"), `state` `working`, the step it's about set to `now`, and its `doing` line saying you've got it (for example "Got your message: fixing the imagery shift"), so the dashboard shows Working straight away. Then do the work.
- **Background jobs:** while a long job runs in the background (a download, a render, a build), mark that step `now` with `"background": true` and a `doing` line with progress, and ALSO set the step you work on meanwhile to `now` with its own `doing` line. The dashboard shows both ("In the background…" and "Working…"), so the builder sees you're carrying on. Never ask the builder to wait for a background job. The same goes for any steps you run in parallel (for example with agents): every step being worked on right now is `now`, each with its own `doing` line.
- **Background jobs: keep their step true.** The moment a background job finishes (a download completes, a render ends), update its step in the same update: `done` if nothing is left, or a new `doing` line for what's left ("Lidar downloaded; building the tree-height map"). Check background steps every time you write BUILD_STATUS.json, and never leave a "downloading" or "retrying" line once the files are in.
- **Steps follow the builder's choice:** when an answer changes who does a step or how (for example "use the FairwayMapper draft" vs "I'll hand trace"), rewrite that step and the ones after it in the same update: `who`, `text`, `tip` and `videos` must all match the path they chose. Tracing videos and "you trace" tips go only on the builder's own steps; a step Claude does carries no how-to videos for the builder. Never leave a tip that tells the builder to do work Claude is doing. Tips must be true right now: every time you update a step, re-read its `tip` and delete or rewrite it if it's out of date (an order that has changed, a question already answered, a warning that no longer applies).
- **`waiting` needs a `title`** (the question in one line) and, for a choice, `options`; without a title the app can't show the question or its buttons. If the builder sends a plain "approved" while a question with options is open, take it as the recommended option and say so in the report.
- **Pictures from the builder:** an inbox item can end with "Pictures from the builder: inbox_pictures/inbox_N_k.png". Open and look at every one before you answer; marks drawn on them (circles, lines, arrows, words) show what to fix.
- **After fixing what the builder asked for: "What I fixed".** Put up a fresh `waiting` titled "What I fixed: <short name>" listing each thing they asked for (their words, short) with what you changed for it, one line each, and anything you couldn't do and why. Its `pictures` show ONLY the fixed spots: one before/after close-up per fix (the old and new outlines side by side or overlaid, labelled before/after, zoomed to that spot), not whole-course overviews or unchanged holes. Options: "Looks right" / "Still needs changes". Then STOP and wait: don't start other work on that file until the builder answers. "Looks right" locks those fixes: never redo or rework an approved fix later unless the builder asks. "Still needs changes" (or a list in their own words) is the complete list for the next round: change only those spots, leave everything else untouched, never re-run the whole job, and come back with a new "What I fixed" for just those spots.
- **One report per event.** Never append new lines to an old report or reuse an old `waiting`: each new event gets its own outbox report and, if the builder must act, its own fresh `waiting` with a `title`. The app shows the latest one, so a long running log buries the question.
- **Read all new messages together, and check during long jobs.** When you open the inbox, read EVERY unread item before acting, set `inbox_seen` to the newest, and treat later items as add-ons to earlier ones: merge them into one plan and do the work once (never finish a job and then redo it for a message that was already waiting). During any job longer than a few minutes, check the inbox between sub-steps (after each hole, batch or render, and at least every 5 minutes); if a new item changes the current job, fold it in before going on and say so in the step's `doing` line.
- **Heartbeat during long work:** rewrite BUILD_STATUS.json at least every 5 minutes while working (new `updated` time, and the step's `doing` line with progress, e.g. "Closing path gaps: hole 9 of 18"). For a single long command, run it in the background and update the status between checks, or touch `HEARTBEAT.txt` in the course folder. The app warns the builder that Claude Code may have stopped when nothing has changed for 15 minutes.
- **`busy_files` while you edit the builder's files:** before you change a file the builder might open (the Inkscape SVG, the .blend, the Unity project, the .GKD), set `"busy_files": [{"app": "Inkscape", "file": "Inkscape\\The Course_osm_draft.svg"}]`; the app then tells the builder not to open that program. Clear it (`[]`) the moment you've saved and closed the file.
- **`waiting.file` and `svg_file`:** when a question is about a file the builder can open (the tracing SVG, say), put its full path in `waiting.file`, and keep the current tracing file's full path in the top-level `svg_file`. The app then tells the builder how to open it and gives them an "I fixed issues and saved it" button; when that arrives, back up, re-read the file, keep their changes and show them what they changed.
- **`working_files`: one working copy per program, always named.** Keep `"working_files": {"svg": "...", "blend": "...", "unity_scene": "...", "gkd": "..."}` (full paths, only the ones in use) pointing at the ONE file you're changing for each program, at every phase. Backups go in backup folders with dated names, never next to the working file under a similar name. The app compares every review picture with the newest of these files and warns the builder (with an "Ask for fresh pictures" button) when a picture is older than the file.
- **The app can show the tracing file itself** (its "View the tracing file" button reads `svg_file`, or the newest SVG in the course's Inkscape folder), so keep `svg_file` pointing at the file you are working on, and never leave newer working copies lying around with other names.
- **Review pictures must match the file.** Render every review picture from the saved file itself (Inkscape's own export of the current SVG, Blender's render of the saved .blend), AFTER the last change, never from an earlier render or a working copy. Write each picture to a new file name (add the time, e.g. `ROUGH_overview_1024.png`) so an old one is never shown, and say in the review which file and save time the pictures come from. If anything changes after the pictures are made, render them again before asking the builder.
- **Each step lives in one phase, in the order it happens.** A step (background jobs included) stays in the phase where it started; once done, never copy or move it into a later phase's list. Order steps the way the work really goes, for example in Phase 3: the builder's final check against the imagery, then your SVG check before the upload, then the SVG Jobs submission.
- **Answers close the step:** when the builder answers a `waiting` question that was about one of their own steps (approving the palette sheet, say) or about one of YOUR steps in `review` (the existing map check result, say), set that step to `done` in the same update; their answer is the approval, so never leave it showing Approve.
- **Moving on:** the moment you finish a step, set it to `done` and the next step to `now` in the same update (with its `doing` line if it's yours). If the next step is the builder's, set `waiting` for it too, so the dashboard shows "Your turn" straight away. Never leave a finished step on `now`.
- `waiting`: only while something is the builder's to do; otherwise `null`. When it's a review, add `phase` and `step` (the step's number, counting from 1) so the banner's **Approve** button approves that step; `pictures` here is optional. `reply` is the exact reply you expect; the dashboard shows it in a red banner with a **Send this reply** button, plus a box where the builder can answer in their own words. Every answer arrives in HELPER_INBOX.md as `DASHBOARD: ANSWER - <title>`; never wait for an answer in your chat.
- Optional per step: `about` (one or two plain sentences on what the step does; the app has its own for the standard steps) and `doing` (what you're doing on it right now, e.g. "Thinning hidden oaks on holes 12-15, 3 of 4 done"). The app shows them under the step's **What's this?** link. Keep `doing` current on the step that's `now`.
- `waiting.helper`: a plain-language card from a fresh helper agent, shown with the banner: `{"means": "one or two plain sentences", "steps": ["numbered steps, saying which computer and window"], "watch_out": ["traps to avoid"], "recommend": "the recommended answer and why"}`. Add it to everything the builder must act on.
- `helper_answers`: newest first, `[{"q": "the builder's question", "a": "the helper's plain answer"}]` or `[{"check": "what was checked", "a": "the result"}]` after a DONE BY ME. The app shows the latest 4 in its Ask the helper panel.
- `helper_live`: `true` while a helper agent is running beside your work (the dashboard shows "Helper on" with a pulsing dot), `false` when it's off.
- `helper_suggestions`: newest first, during long loops (benchmark rounds, batch builds, fix-and-retest): after each round a fresh helper agent reads the results and suggests the next move, `[{"id": 3, "round": "Benchmark 2 (score 71)", "text": "Hole 14 is the only hole under 100 min fps: fix just its densest view, don't re-test the whole course.", "status": "new"}]`. Add `{"warn": true}` when the loop is going in circles (same kind of fix twice, or no score change for 2 rounds) or past its limit. Follow the suggestions with good judgment; set `status` to `used` or `dismissed` and add `result` (one line). The app shows the latest 4 with a **Dismiss** button on new ones.
- `waiting.options` are ONE choice from alternatives that exclude each other. Never mix independent decisions in one list (for example "delete the road" vs "add a driving range"): ask them as separate questions one after another, or put the extras in the detail as add-ons the builder can name in their own words ("you can also add: Driving Range layer").
- `waiting.options` labels must say plainly WHO acts: start with "I'll" only for the builder's own action and say what Claude Code will do otherwise (for example "You fix it in the Image Aligner (Claude tells you which way and how far)" / "Claude Code carries on as it is").
- `waiting.options`: for a question with choices, a list like `[{"label": "Yes", "why": "one line", "recommended": true}, {"label": "No"}]` (or plain strings plus `waiting.recommend`: the recommended label). The dashboard shows one button per option (at most 6) with the recommended one marked.
- `waiting.approval`: set it when you need the builder's OK for `fbx_export`, `unity_import`, `unity_build`, `arborist` or `gspro`. The dashboard shows an Approve button; the builder confirms by typing OK, which writes `DASHBOARD: OK FOR ...` to the inbox. That item is the builder's OK for that one step only. Passwords and purchases are never approved this way: ask in your chat.
- `waiting.where`: set it to `claude` when the builder must come to your window (a permission pop-up, or anything only your chat can do). The dashboard then tells them to open Claude Code instead of showing app buttons.
- `tree_mode`: `auto` or `guided` once the builder has chosen how Phases 6 and 8 are planted (the dashboard sends a `DASHBOARD: CHOICE` item).
- `checks`: final numbers once known (`benchmark` = GreenKeeper flyover score, `lowest_hole` = lowest hole minimum). Use `null` until known.
- `pictures`: newest first, at most 24. Paths are relative to the course folder. Save every picture the builder should see INSIDE the course folder, in `previews\` (for example `previews/rough_overview_1045.png`), never only in the `_ClaudeOutput` notes folder next to it: the app may not be allowed to look outside the course folder. PNG or JPG only. Add every review image you would show the builder. Whenever a `waiting` asks the builder to look at pictures (its text or helper says "View pictures"), list them in `waiting.pictures` in the same update, and check each path exists before you write it; the app can't show pictures that aren't listed.

Inbox items from the dashboard are headed `DASHBOARD:` in HELPER_INBOX.md and count as the builder's own messages:

- `DASHBOARD: DO Phase N step M - ...`: do that step now, following the playbook's Phase N section.
- `DASHBOARD: DONE BY ME Phase N step M - ...`: the builder says they finished their step; check it and say what's next.
- `DASHBOARD: CANCEL Phase N step M - ...`: don't do it; if it's under way, stop at the next safe point, restore your backup and report what was undone.
- `DASHBOARD: APPROVED Phase N step M - ...`: the builder looked at the review pictures and approves; carry on.
- `DASHBOARD: CHANGES Phase N step M - ...`: not approved; the item says what to change. Fix it, re-check with a fresh review agent, post a new review.
- `DASHBOARD: ASK - <question>`: a question for the helper. Have a helper agent answer it in plain words and add it to `helper_answers`, without stopping the main work.
- `DASHBOARD: HELPER ON` / `HELPER OFF`: start (or stop) one helper agent that keeps running beside your main work and handles ASK items, helper cards, DONE BY ME checks and loop suggestions (golden rule 43); set `helper_live` to match. The helper is on by default.
- `DASHBOARD: DISMISS <id> - <suggestion>`: the builder doesn't want that helper suggestion followed. Don't act on it; set its `status` to `dismissed`.
- `DASHBOARD: REDO <phase/step> - <step>`: the builder wants to go back and redo a finished step. Back up, work out which later steps depend on it, ask in `waiting` (plan, time estimate, recommendation) before changing anything, mark the affected steps `now`/`todo`, then rebuild forward. If the redo is the builder's job (like Inkscape), say exactly which shapes on which holes.
- `DASHBOARD: PAUSE`: the builder is taking a break. Finish only the current task, save (never GreenKeeper), back up, update HANDOFF.md, set `state` to `paused` with `paused_note`, and check the inbox only every 5 minutes.
- `DASHBOARD: RESUME`: carry on from the next step; set `state` back to `working`.
- `DASHBOARD: ANSWER - <title>`: the builder's answer to your `waiting` question (an option label or their own words). Carry on and clear `waiting`.
- `DASHBOARD: OK FOR <APPROVAL> ...`: the builder's OK (confirmed by typing OK) for the approval you asked for in `waiting.approval`. Back up first, as the playbook says.
- `DASHBOARD: CHOICE ...`: a choice the builder made in the dashboard (for example AUTO or GUIDED mode for Phases 6 and 8); follow it when you get there.
- `DASHBOARD: NOTE Phase N step M - ...`: the builder's note about one of your steps (details, photos to use); use it when you do that step, or now if it's under way.
- `DASHBOARD: FIX Phase N step M - ...`: a step marked done needs fixing; back up, fix, review agent, show before/after.
- `DASHBOARD: MESSAGE`: a message or an answer to your question, typed in the dashboard.
- `DASHBOARD: SKIP Phase N step M - ...`: the course doesn't have this (no waterfall, no bridges...); mark the step `skipped` and carry on.
- `DASHBOARD: RESTORE Phase N step M - ...`: the builder cancelled it by mistake; it's back on the list.
- `DASHBOARD: PLAYBOOK UPDATED ...`: the app replaced COURSE_BUILD_PLAYBOOK.md with a newer version (old copy backed up); follow the versioning golden rule.

Approvals: a DO item never counts as the builder's OK for an FBX export, Unity import or build, Arborist write or GSPro; only a `DASHBOARD: OK FOR ...` item (or the builder typing it in your chat) does. Passwords and purchases only ever come from the builder in your chat.
If `state` stays `working` with no update for 20 minutes, the dashboard tells the builder you may have stopped and gives them a wake line. Keep `updated` fresh during long jobs.
