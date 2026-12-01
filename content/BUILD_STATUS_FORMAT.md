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
        { "who": "Claude Code", "text": "Check the terrain and that the imagery lines up", "status": "now" },
        { "who": "Claude Code", "text": "Find free public lidar for tree placement", "status": "todo" }
      ]
    }
  },
  "waiting": {
    "title": "Phase 2: approve the terrain check",
    "detail": "Look at the hillshade overlay in the pictures panel.",
    "reply": "Terrain approved, carry on with Phase 2.",
    "video": "https://youtu.be/..."
  },
  "checks": { "benchmark": null, "lowest_hole": null, "tee_images": "not yet", "installed": "not yet" },
  "pictures": [
    { "path": "../Pine Valley_ClaudeOutput/previews/terrain_overlay.png", "caption": "Terrain vs imagery overlay" }
  ]
}
```

Fields:

- `state`: `working`, `waiting` (a step is the builder's or needs their OK) or `idle` (wait loop running, nothing to do).
- `phase_current`: the phase number (0-11) the build is on. Phases before it show as done unless `phases` says otherwise.
- `phases`: optional per phase. `status` is `done`, `now` or `todo`. `steps` (optional) replaces the dashboard's short default steps for that phase; `who` is `You`, `Claude Code`, `Helper` or `Both`; step `status` is `done`, `now`, `todo` or `skipped`.
- `waiting`: only while something is the builder's to do; otherwise `null`. `reply` is the exact line the builder (or their helper) should send. The dashboard shows it in a red banner with a Copy button.
- `checks`: final numbers once known (`benchmark` = GreenKeeper flyover score, `lowest_hole` = lowest hole minimum). Use `null` until known.
- `pictures`: newest first, at most 24. Paths are relative to the course folder; `../` reaches the course's `_ClaudeOutput` notes folder next to it. PNG or JPG only. Add every review image you would show the builder.

Inbox items from the dashboard are headed `DASHBOARD:` in HELPER_INBOX.md and count as the builder's own messages:

- `DASHBOARD: DO Phase N step M - ...`: do that step now, following the playbook's Phase N section.
- `DASHBOARD: DONE BY ME Phase N step M - ...`: the builder says they finished their step; check it and say what's next.
- `DASHBOARD: CANCEL Phase N step M - ...`: don't do it; if it's under way, stop at the next safe point, restore your backup and report what was undone.
- `DASHBOARD: RESTORE Phase N step M - ...`: the builder cancelled it by mistake; it's back on the list.
- `DASHBOARD: PLAYBOOK UPDATED ...`: the app replaced COURSE_BUILD_PLAYBOOK.md with a newer version (old copy backed up); follow the versioning golden rule.

Approvals still apply: a DO item never counts as the builder's OK for an FBX export, Unity import or build, Arborist write, GSPro, passwords or purchases. Ask for that OK in your own chat as usual.
