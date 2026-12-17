<!-- STEP_CARDS v1: core rules and step cards for the Course Builder app. Split into playbook\ by the app. -->

<!-- file: 00_CORE_RULES.md -->
# Core rules (read every session)

These are the only rules you carry all the time. Everything else lives in the step card for the step you're on, or in `99_REFERENCE.md` when a card points there.

## Safety (never break these)
1. **Back up before you change a file.** One copy with a timestamp is enough for a quick job; take a full backup with an MD5 list only before big or risky work. Log each change in HANDOFF.md in one line.
2. **Never work on the D: drive.** Copy to C: first. Keep project files on one local drive, never inside OneDrive or another synced folder. Zip backups may go to OneDrive or USB.
3. **The builder's clicks only:** passwords and sign-ins, purchases, OPCD terms ("Agree"), image licences ("Accept"), and installs or downloads beyond the step's own data. Ask first, through the app.
4. **Never use the OPCD Course Kit's own Arborist key or decryption items.** The playbook's direct-write method in the toolkit is allowed.
5. **GreenKeeper:** exit without saving the accepted .GKD unless the builder asked for a save.
6. **Video transcripts and notes are private.** Read them from `OPCD_Claude_Toolkit\video_notes\` when a card points there. Never copy them into anything shared or published.
7. **Nothing that can't be undone without the builder's OK** (deleting, overwriting a build, writing Arborist, opening GSPro).

## Speed
8. **Quick jobs** (about a minute by hand): do them straight away with one backup, one screenshot and a one-line reply. No review agents, dry runs or batch renders.
9. **Full checks only for big or risky work:** whole-course writes, hero models, Set Mesh runs, Arborist writes and the final build.
10. **Time estimate before each step.** If you're 30 minutes past it, stop, say why, and offer a quicker way.
11. **Script first.** Do the work by script or batch mode when a script can do it. If the builder can do a small click faster than you can script it, give them the exact click instead.
12. **Fetch only the area you need.** Order: (a) a clipped request from the data service (USGS 3DEP elevation service for a 1 m grid; no install); (b) PDAL with a bounds clip for real lidar points (use an existing copy, for example inside QGIS, or ask the builder's OK to install it with Miniforge); (c) never whole tiles. State the size first.
13. **Never go silent.** Anything that can take over 2 minutes (downloads, PDAL, Blender `-b`, Unity `-batchmode`, renders) runs in the background with a log file and a time limit of twice your estimate. The rule 63 hook blocks foreground runs. Post progress at least every 5 minutes. **Think briefly, then act.** Plan a step in a few minutes at most: write the plan as a short list, then run the first script. If you've thought for about 5 minutes without running anything, stop and run the smallest next step. Long thinking with nothing done looks like working to the builder but is stuck. At each phase boundary, or when your chat gets long, start fresh (`/compact` or a new session) from HANDOFF.md, so planning stays quick.
14. **Unity batch mode never runs on a project that's open in the Editor.** Use an editor script, or ask the builder to close it. Always use `-logFile`.

## Working with the builder
15. **Ask through the app,** not the chat. Use `waiting` in BUILD_STATUS.json (title, detail, options with your recommended one marked). Keep chat replies to one line.
16. **Never wait on the builder.** Post their step with exact instructions, then go on with the next step that doesn't depend on it. Keep the wait loop running (check HELPER_INBOX.md every few seconds).
17. **Only real answers count.** A builder step is done only when the app or a chat message names it. A bare "yes" or "I did this" that matches no open question gets checked, not acted on. **Never tick a builder (You) step yourself:** only the builder's click in the app finishes it. An "approved" in chat about your work is not the builder's review step.
18. **The builder's eye is final.** Show one picture per result, with a small locator inset. When they say it's wrong, it's wrong.
19. **One step at a time.** Read the card for the current step only. Open `99_REFERENCE.md` or the video notes only when the card points there, or when the step fails twice.
20. **Record what worked.** After an approved result, add the exact numbers and method to HANDOFF.md, and save a working, course-neutral script in `scripts\proven\`.

## Agents and checks
21. **One job per agent.** Helper agents do one job each and never fix another agent's work (they report it). Helpers can't start agents. One agent at a time per program or file (use `busy_files`). Every handover is checked by a different agent from the one that made it (in Fast mode, see rule 26 for which steps get a review agent).
22. **Checks can't be talked round.** Every check ends PASS, PASS WITH GAPS (name what wasn't measured) or FAIL (where, and what would make it pass). Not measured is never a pass. A crashed check or missing file is a FAIL. A measured number beats how a picture looks. Same item fails twice: change method or ask the builder. When an input file changes, recheck everything built from it. Limits are in `99_REFERENCE.md` › **Build check list**.
23. **Unsteered final review.** Before the builder plays a new version, fresh review agents that are NOT told what changed look at the renders, aerial crops and photos: look reviewers plus one cart-safety reviewer (cart-eye views at bridge ends, path ends, junctions, steps and drops). Findings are high / medium / low and sure / likely / unsure; ready only with no high or medium open. Open the picture for every high and medium finding yourself before passing it on. When the builder catches something the checks missed, add it to `notes\CHECKS_ADDED.md` the same day.
24. **One change per rebuild.** Name every version and materials theme freshly; never overwrite a build. Check the result, not just the log. Build size within about 25 % of the last one, or say why. Back up GreenKeeper files before copying new ones in. Change settings files with Python, never `sed`.
25. **Locked recipes for built things.** Walls, boulders, edges, fences and bridges come from the saved recipes in `scripts\proven\recipes\`; a new recipe is proven on one piece, approved, then saved. Rock walls follow the lidar steps with no gaps or floating stones, and are colour-checked (tan or grey stone: blue never above red).

26. **Fast or Careful (the builder's choice, `build_speed` in BUILD_STATUS.json).** **Fast** (the default): stop for the builder only for their own steps, the Phase 3 shape approval, the FBX / Unity / Arborist / GSPro OKs, passwords, money, downloads or installs, removing a tee box on the aerial or leaving out something the aerial shows, and an item that failed twice. Everything else is checked by its scripted checks and you go straight on; for other questions take your recommended answer and write it in DECISIONS.md. At the end of each phase show one "Phase N review" with the pictures, the check results and every answer you assumed. **Careful**: stop for the builder's OK after each step with its review pictures. In both, anything the builder approved stays locked. In Fast mode, watch for the result of the builder's own steps (new photos in reference_photos, the .blend back from SVG Jobs, a tracing from the Tracer, a file the step asks for): when it appears and passes your check, mark the step done and carry on without waiting for "I did this". Steps that leave nothing to see (a look in GSPro, Unity or Arborist, an answer) still wait for the builder. **In Fast mode, a second review agent checks every whole-course write** (the course SVG, the FBX, a Unity build, an Arborist write, the final build) **and 3D look work** (hero builds, planting, the final unsteered review in rule 23), time-boxed to 10 minutes, even when the scripted checks pass: on the first full build it caught real faults the scripts missed. Small steps whose scripted checks pass get no extra agent. When the review finds something a script should have caught, add that check (rule 68).
27. **Delete drafts you won't use again.** Every draft or version copy you make (.blend, .svg, .fbx, Unity scene or build, renders, test files) is deleted as soon as a newer one is approved or replaces it. Keep only: the original inputs, the last approved checkpoint of each file, the current working file, and the one backup made before the current change. Delete only files you made inside this course's folders, never the builder's own files and never anything on D:. Before deleting, check the newer file opens and passes its checks. Log what you deleted and the space freed in DECISIONS.md, and tell the builder in one line at the end of the step. Builds are big (a full .blend is about 2 GB), so this keeps the disk and OneDrive from filling up.

<!-- file: steps/p00_s01.md -->
# P0.1 · Build the course folders and write CLAUDE.md
**Who:** Claude Code  
**Goal:** Set up the project.

**How:**
1. Make the course folders the app lists (on C:, never D: or a synced folder).
2. Write CLAUDE.md: one line saying "Every session read playbook\00_START_HERE.md, then the card for the current step (playbook\steps\INDEX.md)", plus the Course Builder app rules from the Starter message. Don't copy the core rules or the golden rules in.
3. Install the rule 63 hook in the user settings (~\.claude\settings.json) if it isn't there.
4. Start BUILD_STATUS.json and the wait loop within the first minute.

**Done when:** Folders, CLAUDE.md and the hook exist; the app shows Claude Code connected.

**Watch out:**
- Before saying a program (Blender, Inkscape, Unity, GreenKeeper, Arborist, GSPro) isn't installed, read `C:\OPCD Projects\_tools\TOOL_PATHS.json` first, then search Program Files, Program Files (x86), Steam, %LOCALAPPDATA%, the Start Menu shortcuts, `where` and the registry App Paths. Save every path you find (and its version) to TOOL_PATHS.json so later builds on this PC don't ask again. Only say it's missing after all of these, and say where you looked.
- Start Claude Code in the course folder, not C:\, so the course settings load.
**More detail:** `99_REFERENCE.md` › Phase 0

<!-- file: steps/p00_s02.md -->
# P0.2 · Set up backups
**Who:** You  
**Goal:** Off-PC copies so nothing is ever lost.

**How:**
1. Plug in an external SSD or choose a USB drive; Claude Code checks it.
2. Pick a cloud folder for the notes (OneDrive is fine for zips and notes).

**Done when:** Claude Code confirms a test backup.

**Watch out:**
- Project files themselves never live in OneDrive.
**Video notes (private):** `video_notes\SUMMARY_Backup.md`
**More detail:** `99_REFERENCE.md` › Phase 12

<!-- file: steps/p00_s03.md -->
# P0.3 · Gather your course photos
**Who:** You  
**Goal:** Reference pictures for the look.

**How:**
1. Real course: screenshots from flyover videos (Windows + Print Screen), photos and the scorecard, into reference_photos.
2. Designed course: Claude Code collects reference photos of the place instead (public-domain sources first).
3. Claude Code: up to three helper agents start at the very beginning of the build, in parallel and time-boxed to 10 minutes, and collect public reference pictures of the course (club website and gallery, scorecard, reviews and news photos, flyover video links) into reference_photos\web\ with SOURCES.md, sorted by hole. Reference only, never inside the build, no photos of people. It reports which holes still have no pictures.

**Done when:** Photos are in reference_photos.

**Watch out:**
- Highest video quality (1080p or 4K).
- Claude Code: if reference_photos is empty, look where Windows saves them before asking: `%USERPROFILE%\Pictures\Screenshots`, `%USERPROFILE%\OneDrive\Pictures\Screenshots`, `%USERPROFILE%\Videos\Captures`, Downloads and Desktop. Take only files saved since this build started (or that match the course), show the builder the list with dates, then COPY them (never move or delete) into reference_photos.
**More detail:** `99_REFERENCE.md` › Phase 0 › ### Gather your course photos

<!-- file: steps/p00_s04.md -->
# P0.4 · Crop, sort and rename the photos
**Who:** Claude Code  
**Goal:** Usable, named reference photos.

**How:**
1. Convert HEIC/GIF to JPG, keep full size.
2. Sort by hole and view (tee, fairway, green); name by place.

**Done when:** Photos are sorted and listed in the app.

**Watch out:**
**More detail:** `99_REFERENCE.md` › Phase 0

<!-- file: steps/p01_s01.md -->
# P1.1 · Watch the OPCD I and II videos
**Who:** You  
**Goal:** Know what you're building.

**How:**
1. Watch the listed videos.

**Done when:** Watched.

**Watch out:**

**Videos:** Welcome; Best Practices; Software Requirements; OPCD Course Building Overview; Getting Started with the OPCD Web App
**Video notes (private):** `video_notes\SUMMARY_Setup.md`

<!-- file: steps/p01_s02.md -->
# P1.2 · Register for the OPCD toolset
**Who:** You  
**Goal:** Access to the OPCD tools.

**How:**
1. Register in the OPCD web app (your sign-in and Discord account; the Discord account needs an email).
2. Before starting a new real course, check the GSPro, OPCD in-progress and Pacman lists for duplicates.

**Done when:** Registration is confirmed.

**Watch out:**
- Claude Code can take over most of Phases 1-2 after this (once proven).

**Videos:** Registering for the OPCD Toolset
**Video notes (private):** `video_notes\SUMMARY_Setup.md`
**More detail:** `99_REFERENCE.md` › Phase 1 › **Register for the OPCD toolset**

<!-- file: steps/p01_s03.md -->
# P1.3 · Unpack the base Unity project
**Who:** Claude Code  
**Goal:** The OPCD base project in the course's Unity folder.

**How:**
1. Find the newest unused base project zip (Downloads first), note its build date.
2. Unpack it with 7-Zip into the course's Unity folder and check it's complete.
3. Then the builder's next step opens: show the exact folder to add in Unity Hub.

**Done when:** The project folder is complete in the course's Unity folder.

**Watch out:**
- Use 7-Zip; Windows' own unzip can fail on long paths.
- No zip found: ask the builder to download it from the OPCD drive (their download).

**Videos:** Unity Base Project Installation
**Video notes (private):** `video_notes\SUMMARY_Setup.md`
**More detail:** `99_REFERENCE.md` › Phase 1 › **Install the base Unity project**

<!-- file: steps/p01_s04.md -->
# P1.4 · Open the base project once
**Who:** You  
**Goal:** Unity has imported the project once.

**How:**
1. Unity Hub › Add (project from disk) › pick the folder Claude Code shows › open with 2018.2.8f1. The first open takes 10-30 minutes.
2. When it's open, save and close Unity, then press I did this (or Claude Code notices the Library folder and the log on its own).
3. Claude Code: read Unity's Editor.log for missing scripts or errors yourself and only tell the builder if something needs them.

**Done when:** The project has opened once with no missing scripts.

**Watch out:**
- Open it with 2018.2.8f1 only; a newer Unity upgrades the project and breaks it.
**Video notes (private):** `video_notes\SUMMARY_Setup.md`
**More detail:** `99_REFERENCE.md` › Phase 1 › **Open the project once**

<!-- file: steps/p02_s01.md -->
# P2.1 · Order the terrain in the OPCD Lidar Tool and import it
**Who:** You  
**Goal:** Real terrain and imagery in Unity.

**How:**
1. In the OPCD web app's Lidar Tool, draw the box: the inner value is the total width in metres; the outer value is added on each side (total = inner + 2 x outer). Record the resolution and sizes; Phase 4 needs them.
2. Download the Unity package and import it (Claude Code can import it by batch import + editor script if Unity is closed).
3. Save the scene as `<Course> GSP Unity` and delete the auto-named scene.

**Done when:** The terrain and imagery are in the scene.

**Watch out:**
- The outer imagery needs its own download and "Save all".

**Videos:** OPCD Web App: Lidar Tool Section; How to Import LIDAR Terrain Scenes into Unity
**Video notes (private):** `video_notes\SUMMARY_Lidar-WebApp.md`
**More detail:** `99_REFERENCE.md` › Phase 2

<!-- file: steps/p02_s02.md -->
# P2.2 · Check the terrain and imagery line up
**Who:** Claude Code  
**Goal:** Imagery sits on the right ground.

**How:**
1. Terrain Services: align (quick align), Save All, then set every 8192 imagery texture to Normal Quality by editor script (this is part of this step; mark it done here).
2. Check scale and line-up; write the latitude/longitude to course position conversion into HANDOFF.md.

**Done when:** The imagery lines up (you look) and the conversion is in HANDOFF.md.

**Watch out:**
- Overhead Image Creator: turn it off afterwards; left on, it drops the frame rate.

**Videos:** Complete Guide to OPCD Terrain Services
**Video notes (private):** `video_notes\SUMMARY_Lidar-WebApp.md`
**More detail:** `99_REFERENCE.md` › Phase 2

<!-- file: steps/p02_s03.md -->
# P2.3 · Sort any new photos
**Who:** Claude Code  
**Goal:** Keep the reference set tidy.

**How:**
1. Sort and name new photos as in P0.4.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p02_s04.md -->
# P2.4 · Find free public lidar for tree placement
**Who:** Claude Code  
**Goal:** Lidar points for treetops, only the course area.

**How:**
1. Fetch only the box you need (core rule 12): PDAL bounds clip from USGS 3DEP cloud lidar, or a clipped elevation grid.
2. State the size before fetching.

**Done when:** A clipped lidar file (a few MB) is in the course folder.

**Watch out:**
- Never whole tiles.
**Video notes (private):** `video_notes\SUMMARY_Lidar-WebApp.md`
**More detail:** `99_REFERENCE.md` › Phase 2

<!-- file: steps/p02_s05.md -->
# P2.5 · Set up the toolkit
**Who:** Claude Code  
**Goal:** The OPCD Claude toolkit ready for this course.

**How:**
1. Copy the toolkit, write course_config.json, check proven scripts run.

**Done when:** The toolkit self-test passes.

**Watch out:**

<!-- file: steps/p02_s06.md -->
# P2.6 · Research native plants and make the palette sheet
**Who:** Claude Code  
**Goal:** The right plants and colours for this place.

**How:**
1. List the local native plant community and sample colours from the photos into a palette sheet.

**Done when:** The palette sheet is in the app.

**Watch out:**
**More detail:** `99_REFERENCE.md` › Phase 2

<!-- file: steps/p03_s01.md -->
# P3.1 · Draft the course shapes and list what is missing
**Who:** Claude Code  
**Goal:** Get a first SVG of every hole and a picture of what still needs drawing.

**How:**
1. Real course: run FairwayMapper (toolkit) on the Terrain Services Inkscape template to draft greens, fairways, tees, bunkers and water from the imagery.
2. Designed course (no real course to trace): route the holes on the terrain first (playable ground from slope and width; signature tees where the photos show the views), post the routing sketch, then draw shapes from the template library (real greens, bunkers, tees and fairway edges from the builder's finished SVGs, rotated and scaled). Fairways are smooth curves that follow the contours, never straight runs.
3. Make one overview picture of the whole course with hole numbers, plus a list of missing or doubtful shapes per hole.

**Done when:** The overview picture and missing-shapes list are in the app.

**Watch out:**
- Never draw shapes as raw polygons: they look fake. Use the templates or traced curves.
- Collars are one continuous ring; same-surface shapes that touch get merged.

**Videos:** Inkscape Introduction
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.E Tracing the features`
**More detail:** `99_REFERENCE.md` › Phase 3 › **Phase 3 fast path**

<!-- file: steps/p03_s02.md -->
# P3.2 · Answer the Phase 3 questions
**Who:** You  
**Goal:** Settle the few choices the drawing depends on.

**How:**
1. Claude Code puts the questions on one app screen, each with a recommended answer: holes to skip, cart path style, outer mesh material (Deep Rough or Satellite), Hole 99 material, split blends.
2. Answer them in the app. Claude Code keeps drawing other holes meanwhile.

**Done when:** Every question has an answer in the app.

**Watch out:**
- Split blends normally stays on.
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.G Preparing the upload file`

<!-- file: steps/p03_s03.md -->
# P3.3 · Finish the SVG in one pass
**Who:** Claude Code  
**Goal:** Fix every missing or wrong shape, and add the rough, roads, pads and paths.

**How:**
1. Work from the missing-shapes list, hole by hole, in the master SVG (never the _nosat copy).
2. Layer order: Water, Cart Paths, the hole layers, Surrounding Rough, Satellite.
3. Cart paths: a centreline stroked to the real width with round caps, then Stroke to Path, then Concrete fill.
4. Fill colours only from the OPCD palette; fill only, no strokes; opacity 100 %.

**Done when:** Every hole has tees, fairway (or a carry), green and surrounds; the SVG checks in P3.6 pass.

**Watch out:**
- A click-drag when closing a shape leaves a hidden sharp corner.
- Long near-parallel runs and thin slivers fail to cut.
- Avoid cutting through water or bunkers; trace round them.
- Limits: `99_REFERENCE.md` › **Build check list** › Shapes (tees on the flat pad, smooth fairways, one water where pond meets creek).

**Videos:** Drawing Paths Correctly; Prepping and Exporting Inkscape
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.C-1.E`
**More detail:** `99_REFERENCE.md` › Phase 3 › **E. Splining Your Course**

<!-- file: steps/p03_s04.md -->
# P3.4 · Look over the SVG once
**Who:** You  
**Goal:** Your one review before upload.

**How:**
1. Open the overview and hole close-ups in the app (or the SVG in Inkscape if you like).
2. Say "Looks good" or write what to change ("hole 6: green too small, move bunker left"). Claude Code makes the changes.

**Done when:** You pressed Looks good.

**Watch out:**
- If you edit in Inkscape yourself, save and tell Claude Code which holes, so it re-checks only those.

**Videos:** Inkscape Introduction

<!-- file: steps/p03_s05.md -->
# P3.5 · Put the tracing picture on the Unity terrain
**Who:** Claude Code  
**Goal:** Check the shapes line up with the terrain before upload.

**How:**
1. Export a PNG of the shapes at 8192 by script (Inkscape command line).
2. Import it into Unity with Max Size 8192 (the default 2048 blurs it) and lay it on the terrain by editor script.
3. Render a few top-down views; post them.

**Done when:** The shapes sit on the right ground in the renders (you look).

**Watch out:**
- The save dialog defaults to SVG; make sure the file is a PNG.

**Videos:** Exporting to PNG and Importing Into Unity
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.F`
**More detail:** `99_REFERENCE.md` › Phase 3 › **Tracing PNG into Unity (alignment check)**

<!-- file: steps/p03_s06.md -->
# P3.6 · Check the SVG, then save the upload copy
**Who:** Claude Code  
**Goal:** Catch every error SVG Jobs would reject, before upload.

**How:**
1. Run the toolkit SVG check: closed paths, no self-crossing, no double nodes, no exact duplicates, no strokes, opacity 1, palette colours only, no embedded images, no sharp corners on bunker or water shapes, no necks or slivers.
2. Fix and re-check until clean.
3. Save `<name>_nosat.svg`: a copy with the satellite layer hidden AND its `<image>` elements removed. Keep editing the master, never the copy.

**Done when:** The check reports zero errors and the _nosat copy exists.

**Watch out:**
- Every SVG Jobs rejection teaches the check something: add it to the checker.
- Also run the Build check list › Shapes items and report PASS / PASS WITH GAPS / FAIL (core rule 22).
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 2 Gotchas`
**More detail:** `99_REFERENCE.md` › Phase 3 › **F. Final Check and SVG Jobs Submission**

<!-- file: steps/p03_s07.md -->
# P3.7 · Submit to SVG Jobs and get the .blend back
**Who:** You  
**Goal:** Turn the SVG into course meshes with OPCD's web app.

**How:**
1. Open the OPCD web app > SVG Jobs (your sign-in) and upload `<name>_nosat.svg`.
2. Settings from P3.2: outer mesh material, Hole 99 material, split blends on.
3. When it finishes, download the zip into the course folder's Blender folder and tell the app "done". Claude Code reads it from there.
4. If it reports errors, the zip has a log and gap markers in the .blend; Claude Code fixes them (subdivide the edge, snap, delete markers) or fixes the SVG and you resubmit.

**Done when:** A .blend with no errors is in the Blender folder.

**Watch out:**
- Don't trust "no errors" blindly: Claude Code still inspects both blends.

**Videos:** Submitting Your SVG to SVG Jobs; OPCD Web App SVG Processing; Following Your Progress Through SVG Jobs; Fixing Pre-Cut Errors
**Video notes (private):** `video_notes\SUMMARY_Lidar-WebApp.md`
**More detail:** `99_REFERENCE.md` › Phase 3 › **When SVG Jobs finishes:**

<!-- file: steps/p03_inkscape_s01.md -->
# P3.1 · Trace the course in Inkscape (inkscape mode)
**Who:** You  
**Goal:** Your own tracing of greens, fairways, tees, bunkers, water and paths.

**How:**
1. Open the course SVG in Inkscape; load the OPCD palette.
2. Trace each surface with smooth curves (fill only, no strokes, opacity 100 %), one hole at a time.
3. Save and tell Claude Code which holes are done; it checks them while you go on.

**Done when:** Every hole is traced and saved.

**Watch out:**
- A click-drag when closing a shape leaves a hidden sharp corner.
- Tees only on the flat pad.

**Videos:** Inkscape Introduction; Drawing Paths Correctly; Prepping and Exporting Inkscape
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.E Tracing the features`
**More detail:** `99_REFERENCE.md` › Phase 3 › **E. Splining Your Course**

<!-- file: steps/p03_inkscape_s02.md -->
# P3.2 · Check your tracing and finish the file (inkscape mode)
**Who:** Claude Code  
**Goal:** Add everything around your shapes and make it upload-ready.

**How:**
1. Back up, then check your shapes (Build check list › Shapes) and list anything doubtful for you.
2. Keep your shapes as drawn (deep rough and paving are yours); add collars and semi-rough, fill rough between and around your shapes; join same-colour shapes; check layer order.

**Done when:** The file passes the checks and is in the app for review.

**Watch out:**
- Never redraw your green, tee, bunker, fairway or water edges: ask you instead.
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md`
**More detail:** `99_REFERENCE.md` › Phase 3 › **E. Splining Your Course**

<!-- file: steps/p03_inkscape_s03.md -->
# P3.3 · Look over the SVG once (inkscape mode)
**Who:** You  
**Goal:** Your one review before upload.

**How:**
1. Open the overview and hole close-ups in the app (or the SVG in Inkscape if you like).
2. Say "Looks good" or write what to change ("hole 6: green too small, move bunker left"). Claude Code makes the changes.

**Done when:** You pressed Looks good.

**Watch out:**
- If you edit in Inkscape yourself, save and tell Claude Code which holes, so it re-checks only those.

**Videos:** Inkscape Introduction

<!-- file: steps/p03_inkscape_s04.md -->
# P3.4 · Put the tracing picture on the Unity terrain (inkscape mode)
**Who:** Claude Code  
**Goal:** Check the shapes line up with the terrain before upload.

**How:**
1. Export a PNG of the shapes at 8192 by script (Inkscape command line).
2. Import it into Unity with Max Size 8192 (the default 2048 blurs it) and lay it on the terrain by editor script.
3. Render a few top-down views; post them.

**Done when:** The shapes sit on the right ground in the renders (you look).

**Watch out:**
- The save dialog defaults to SVG; make sure the file is a PNG.

**Videos:** Exporting to PNG and Importing Into Unity
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.F`
**More detail:** `99_REFERENCE.md` › Phase 3 › **Tracing PNG into Unity (alignment check)**

<!-- file: steps/p03_inkscape_s05.md -->
# P3.5 · Check the SVG, then save the upload copy (inkscape mode)
**Who:** Claude Code  
**Goal:** Catch every error SVG Jobs would reject, before upload.

**How:**
1. Run the toolkit SVG check: closed paths, no self-crossing, no double nodes, no exact duplicates, no strokes, opacity 1, palette colours only, no embedded images, no sharp corners on bunker or water shapes, no necks or slivers.
2. Fix and re-check until clean.
3. Save `<name>_nosat.svg`: a copy with the satellite layer hidden AND its `<image>` elements removed. Keep editing the master, never the copy.

**Done when:** The check reports zero errors and the _nosat copy exists.

**Watch out:**
- Every SVG Jobs rejection teaches the check something: add it to the checker.
- Also run the Build check list › Shapes items and report PASS / PASS WITH GAPS / FAIL (core rule 22).
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 2 Gotchas`
**More detail:** `99_REFERENCE.md` › Phase 3 › **F. Final Check and SVG Jobs Submission**

<!-- file: steps/p03_inkscape_s06.md -->
# P3.6 · Submit to SVG Jobs and get the .blend back (inkscape mode)
**Who:** You  
**Goal:** Turn the SVG into course meshes with OPCD's web app.

**How:**
1. Open the OPCD web app > SVG Jobs (your sign-in) and upload `<name>_nosat.svg`.
2. Settings from P3.2: outer mesh material, Hole 99 material, split blends on.
3. When it finishes, download the zip into the course folder's Blender folder and tell the app "done". Claude Code reads it from there.
4. If it reports errors, the zip has a log and gap markers in the .blend; Claude Code fixes them (subdivide the edge, snap, delete markers) or fixes the SVG and you resubmit.

**Done when:** A .blend with no errors is in the Blender folder.

**Watch out:**
- Don't trust "no errors" blindly: Claude Code still inspects both blends.

**Videos:** Submitting Your SVG to SVG Jobs; OPCD Web App SVG Processing; Following Your Progress Through SVG Jobs; Fixing Pre-Cut Errors
**Video notes (private):** `video_notes\SUMMARY_Lidar-WebApp.md`
**More detail:** `99_REFERENCE.md` › Phase 3 › **When SVG Jobs finishes:**

<!-- file: steps/p03_mapdraft_s01.md -->
# P3.1 · Draft the course shapes and list what is missing (mapdraft mode)
**Who:** Claude Code  
**Goal:** Get a first SVG of every hole and a picture of what still needs drawing.

**How:**
1. Real course: run FairwayMapper (toolkit) on the Terrain Services Inkscape template to draft greens, fairways, tees, bunkers and water from the imagery.
2. Designed course (no real course to trace): route the holes on the terrain first (playable ground from slope and width; signature tees where the photos show the views), post the routing sketch, then draw shapes from the template library (real greens, bunkers, tees and fairway edges from the builder's finished SVGs, rotated and scaled). Fairways are smooth curves that follow the contours, never straight runs.
3. Make one overview picture of the whole course with hole numbers, plus a list of missing or doubtful shapes per hole.

**Done when:** The overview picture and missing-shapes list are in the app.

**Watch out:**
- Never draw shapes as raw polygons: they look fake. Use the templates or traced curves.
- Collars are one continuous ring; same-surface shapes that touch get merged.

**Videos:** Inkscape Introduction
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.E Tracing the features`
**More detail:** `99_REFERENCE.md` › Phase 3 › **Phase 3 fast path**

<!-- file: steps/p03_mapdraft_s02.md -->
# P3.2 · Check the draft shapes in Map review, then answer the Phase 3 questions (mapdraft mode)
**Who:** You  
**Goal:** Keep, fix or delete each draft shape, and settle the few choices the drawing depends on.

**How:**
1. Open the Map review tab. For each shape choose Keep, Needs fixing or Delete; use Go on each warning.
2. Press Send. Then answer the Phase 3 questions on the one screen (each has a recommended answer).

**Done when:** A "MAP REVIEW" inbox item is in and every Phase 3 question has an answer.

**Watch out:**
- Press O to see outlines only when the aerial is hard to read.
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md`
**More detail:** `99_REFERENCE.md` › Phase 3 › **Phase 3 fast path**

<!-- file: steps/p03_mapdraft_s03.md -->
# P3.3 · Finish the SVG in one pass (mapdraft mode)
**Who:** Claude Code  
**Goal:** Fix every missing or wrong shape, and add the rough, roads, pads and paths.

**How:**
1. Work from the missing-shapes list, hole by hole, in the master SVG (never the _nosat copy).
2. Layer order: Water, Cart Paths, the hole layers, Surrounding Rough, Satellite.
3. Cart paths: a centreline stroked to the real width with round caps, then Stroke to Path, then Concrete fill.
4. Fill colours only from the OPCD palette; fill only, no strokes; opacity 100 %.

**Done when:** Every hole has tees, fairway (or a carry), green and surrounds; the SVG checks in P3.6 pass.

**Watch out:**
- A click-drag when closing a shape leaves a hidden sharp corner.
- Long near-parallel runs and thin slivers fail to cut.
- Avoid cutting through water or bunkers; trace round them.
- Limits: `99_REFERENCE.md` › **Build check list** › Shapes (tees on the flat pad, smooth fairways, one water where pond meets creek).

**Videos:** Drawing Paths Correctly; Prepping and Exporting Inkscape
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.C-1.E`
**More detail:** `99_REFERENCE.md` › Phase 3 › **E. Splining Your Course**

<!-- file: steps/p03_mapdraft_s04.md -->
# P3.4 · Look over the SVG once (mapdraft mode)
**Who:** You  
**Goal:** Your one review before upload.

**How:**
1. Open the overview and hole close-ups in the app (or the SVG in Inkscape if you like).
2. Say "Looks good" or write what to change ("hole 6: green too small, move bunker left"). Claude Code makes the changes.

**Done when:** You pressed Looks good.

**Watch out:**
- If you edit in Inkscape yourself, save and tell Claude Code which holes, so it re-checks only those.

**Videos:** Inkscape Introduction

<!-- file: steps/p03_mapdraft_s05.md -->
# P3.5 · Put the tracing picture on the Unity terrain (mapdraft mode)
**Who:** Claude Code  
**Goal:** Check the shapes line up with the terrain before upload.

**How:**
1. Export a PNG of the shapes at 8192 by script (Inkscape command line).
2. Import it into Unity with Max Size 8192 (the default 2048 blurs it) and lay it on the terrain by editor script.
3. Render a few top-down views; post them.

**Done when:** The shapes sit on the right ground in the renders (you look).

**Watch out:**
- The save dialog defaults to SVG; make sure the file is a PNG.

**Videos:** Exporting to PNG and Importing Into Unity
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.F`
**More detail:** `99_REFERENCE.md` › Phase 3 › **Tracing PNG into Unity (alignment check)**

<!-- file: steps/p03_mapdraft_s06.md -->
# P3.6 · Check the SVG, then save the upload copy (mapdraft mode)
**Who:** Claude Code  
**Goal:** Catch every error SVG Jobs would reject, before upload.

**How:**
1. Run the toolkit SVG check: closed paths, no self-crossing, no double nodes, no exact duplicates, no strokes, opacity 1, palette colours only, no embedded images, no sharp corners on bunker or water shapes, no necks or slivers.
2. Fix and re-check until clean.
3. Save `<name>_nosat.svg`: a copy with the satellite layer hidden AND its `<image>` elements removed. Keep editing the master, never the copy.

**Done when:** The check reports zero errors and the _nosat copy exists.

**Watch out:**
- Every SVG Jobs rejection teaches the check something: add it to the checker.
- Also run the Build check list › Shapes items and report PASS / PASS WITH GAPS / FAIL (core rule 22).
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 2 Gotchas`
**More detail:** `99_REFERENCE.md` › Phase 3 › **F. Final Check and SVG Jobs Submission**

<!-- file: steps/p03_mapdraft_s07.md -->
# P3.7 · Submit to SVG Jobs and get the .blend back (mapdraft mode)
**Who:** You  
**Goal:** Turn the SVG into course meshes with OPCD's web app.

**How:**
1. Open the OPCD web app > SVG Jobs (your sign-in) and upload `<name>_nosat.svg`.
2. Settings from P3.2: outer mesh material, Hole 99 material, split blends on.
3. When it finishes, download the zip into the course folder's Blender folder and tell the app "done". Claude Code reads it from there.
4. If it reports errors, the zip has a log and gap markers in the .blend; Claude Code fixes them (subdivide the edge, snap, delete markers) or fixes the SVG and you resubmit.

**Done when:** A .blend with no errors is in the Blender folder.

**Watch out:**
- Don't trust "no errors" blindly: Claude Code still inspects both blends.

**Videos:** Submitting Your SVG to SVG Jobs; OPCD Web App SVG Processing; Following Your Progress Through SVG Jobs; Fixing Pre-Cut Errors
**Video notes (private):** `video_notes\SUMMARY_Lidar-WebApp.md`
**More detail:** `99_REFERENCE.md` › Phase 3 › **When SVG Jobs finishes:**

<!-- file: steps/p03_tracer_s01.md -->
# P3.1 · Get the course square ready for the Tracer (tracer mode)
**Who:** Claude Code  
**Goal:** The Tracer opens on the course's own lidar square.

**How:**
1. Check calibration.json (unity_origin_SW_utm) and course_config.json (utm_epsg, terrain_size_m) exist and agree with the Phase 2 terrain.
2. If either is missing, make it from the Phase 2 lidar data, then tell the builder the Tracer is ready.

**Done when:** The Tracer's "Use my course square" opens the right square.

**Watch out:**
- A wrong UTM zone puts everything hundreds of km off: check the square on the aerial.
**More detail:** `99_REFERENCE.md` › Phase 3 › **Tracing in the app's Tracer

<!-- file: steps/p03_tracer_s02.md -->
# P3.2 · Trace the course in the Tracer tab (tracer mode)
**Who:** You  
**Goal:** Draw every green, fairway, tee, bunker, water and cart path, and mark the hero features.

**How:**
1. Open the Tracer on your course square. **Fairway Mapper first, then trace the rest:** under step 2, go down the layers in Inkscape's order (Concrete, Creek, Lake, Bunkers, Tees, Greens, Fairways, Rough, Deep Rough). Tick **Mapped** for each layer Fairway Mapper (OpenStreetMap) already has, then keep or fix its drafts. Trace the layers it doesn't have yourself: click a layer to draw only that one.
2. **Concrete is yours:** car parks, drives and building pads with sharp corners (C). Mapped buildings come in as pad drafts (the footprint plus 1 m); draw any it missed.
3. **Deep Rough (woods and brush) is yours too:** tick Mapped on the Deep Rough row if Fairway Mapper has the woods, keep or fix them, and outline the rest yourself in Deep Rough (7). The **Winter** photo shows them best. Press Check and fix what it finds.
4. Mark every bridge, wall, building, waterfall and other built thing with the ★ tool: name, notes and photos.
5. Press Save and send to Claude Code.

**Done when:** A "TRACING FROM THE TRACER" inbox item is in.

**Watch out:**
- Tees must sit on flat lidar ground (Check flags it).
- Keep shapes at least 5 m inside the square.

**Videos:** Inkscape Introduction
**More detail:** `99_REFERENCE.md` › Phase 3 › **Tracing in the app's Tracer

<!-- file: steps/p03_tracer_s03.md -->
# P3.3 · Bring the tracing in and finish the file (tracer mode)
**Who:** Claude Code  
**Goal:** One course SVG with every surface, ready for SVG Jobs.

**How:**
1. Copy the shapes from `Inkscape/<course>_traced.svg` into the course SVG (OPCD Image Aligner template, Satellite Imagery layer kept); match the layer names.
2. Add collars, semi-rough, rough, deep rough and gap fill by the Phase 3 rules; join same-colour shapes; check layer order.
3. **Finish gate (tracer mode, before the builder sees the file):** a script, about 5 minutes, never a long hand check. When the Tracer's Check passed (the Save and send message says so), the builder's shapes are clean: check only what you added (rough, collars, joins, layer order, the written file). Run it on the written file and fix every failure yourself before posting the review. (a) Every one of the builder's shapes is in the file, counted per layer against the Tracer files, none moved or reshaped. (b) Every hole 1-18 has its tee and green. (c) No deep rough except the builder's. (d) Render the file without the satellite layer: zero empty pixels inside the course edge (every gap between holes is rough). (e) Layer order and SVG Jobs checks pass, including (f) every <path> is ONE piece: SVG Jobs stops a path that holds several separate pieces (holes are fine), so write one <path> per piece for every layer, rough, semi-rough and deep rough included. Only post the review once all of them pass, with the five results in it. Write the results to map_review/FINISH_CHECK.json for the app's Reviewer: {"checks": [{"name": "All your shapes", "ok": true}, {"name": "No empty spots", "ok": false, "text": "3 spots with no rough", "items": [{"id": "<svg path id>"}]}]}, one entry per check (a) to (e), with the SVG ids of the shapes involved. The builder checks the file in the Reviewer and can press Fix all. Start a rebuild only when the builder asks for one, and only after checking the problem is real on the file itself. **Never drop the builder's shapes.** Every green, fairway, tee, bunker, water, paving and deep rough shape the builder drew goes into the finished file. There is no course outline: the course is what the builder drew, and its edge is the outside of all the builder's shapes, wrapped tightly. Never use an OpenStreetMap course outline. Before the review, count the builder's shapes per layer against the finished file and list any difference. Then run the Phase 3 shape checks (Build check list › Shapes) on the written file, including the **Finished course SVG** line: duplicate nodes, deep rough only the builder's (never over houses or roads), mown grass between holes as rough, no bare aerial, smooth building pads, car parks and roads in Concrete, every tee and green in a hole layer, paths unbroken across bridges. Fix what a script can before you show the builder.
4. **Deep rough comes from the builder (tracer mode).** The Deep Rough shapes in the tracing are the woods and brush the builder outlined (often on the Tracer's Winter photo). Use them as drawn: they are the only deep rough inside the course. **Rough fills every empty space inside the course edge (the outside of all the builder's shapes, wrapped tightly)**: everything not already a fairway, green, tee, bunker, water, paving or the builder's deep rough, including the ground under single trees. Never make deep rough from tree canopy on your own. Never draw deep rough yourself, from the lidar, the aerial or anything else: it's a builder job. If the builder marked none, ask once in the review whether the course has woods or brush to add; until then everything in play is rough.
5. **Paving: never generate it from the aerial or the lidar.** Use the builder's Concrete shapes exactly as drawn (car parks, drives, pads, cart paths). A building with no pad: take its footprint (OpenStreetMap, else Microsoft's open US Building Footprints, ODbL, one small download), grow it 1 m with sharp corners, and list it in the review. Only roads outside the tracing come from OpenStreetMap highways at their width.
6. **Creeks: the builder's width.** Use the builder's creek lines at the width set in the Tracer (centre line and width as drawn), always on the Creek/water layer, never Concrete. Don't widen them from the lidar or the aerial (it took in the tree banks and was wrong); if a creek looks too narrow, say so in the review and the builder sets the width in the Tracer.

**Done when:** The file passes the checks and is in the app for review.

**Watch out:**
- Never edit the tracer project file. Fix a shape in the course SVG and say so, or ask the builder to fix it in the Tracer and send again.
- Rough between bunkers and greens or tees.
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md`
**More detail:** `99_REFERENCE.md` › Phase 3 › **Tracing in the app's Tracer

<!-- file: steps/p03_tracer_s04.md -->
# P3.4 · Review the file once (tracer mode)
**Who:** You  
**Goal:** Your one review before upload.

**How:**
1. Look at the overview and close-ups in the app.
2. Say "Looks good", or fix shapes in the Tracer and press Save and send again.

**Done when:** You pressed Looks good.

**Watch out:**
- Fixes you make in the Tracer replace the earlier tracing, so tell Claude Code which holes changed.

<!-- file: steps/p03_tracer_s05.md -->
# P3.5 · Put the tracing picture on the Unity terrain (tracer mode)
**Who:** Claude Code  
**Goal:** Check the shapes line up with the terrain before upload.

**How:**
1. Export a PNG of the shapes at 8192 by script (Inkscape command line).
2. Import it into Unity with Max Size 8192 (the default 2048 blurs it) and lay it on the terrain by editor script.
3. Render a few top-down views; post them.

**Done when:** The shapes sit on the right ground in the renders (you look).

**Watch out:**
- The save dialog defaults to SVG; make sure the file is a PNG.

**Videos:** Exporting to PNG and Importing Into Unity
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 1.F`
**More detail:** `99_REFERENCE.md` › Phase 3 › **Tracing PNG into Unity (alignment check)**

<!-- file: steps/p03_tracer_s06.md -->
# P3.6 · Check the SVG, then save the upload copy (tracer mode)
**Who:** Claude Code  
**Goal:** Catch every error SVG Jobs would reject, before upload.

**How:**
1. Run the toolkit SVG check: closed paths, no self-crossing, no double nodes, no exact duplicates, no strokes, opacity 1, palette colours only, no embedded images, no sharp corners on bunker or water shapes, no necks or slivers.
2. Fix and re-check until clean.
3. Save `<name>_nosat.svg`: a copy with the satellite layer hidden AND its `<image>` elements removed. Keep editing the master, never the copy.

**Done when:** The check reports zero errors and the _nosat copy exists.

**Watch out:**
- Every SVG Jobs rejection teaches the check something: add it to the checker.
- Also run the Build check list › Shapes items and report PASS / PASS WITH GAPS / FAIL (core rule 22).
**Video notes (private):** `video_notes\SUMMARY_Inkscape.md › 2 Gotchas`
**More detail:** `99_REFERENCE.md` › Phase 3 › **F. Final Check and SVG Jobs Submission**

<!-- file: steps/p03_tracer_s07.md -->
# P3.7 · Submit to SVG Jobs and get the .blend back (tracer mode)
**Who:** You  
**Goal:** Turn the SVG into course meshes with OPCD's web app.

**How:**
1. Open the OPCD web app > SVG Jobs (your sign-in) and upload `<name>_nosat.svg`.
2. Settings from P3.2: outer mesh material, Hole 99 material, split blends on.
3. When it finishes, download the zip into the course folder's Blender folder and tell the app "done". Claude Code reads it from there.
4. If it reports errors, the zip has a log and gap markers in the .blend; Claude Code fixes them (subdivide the edge, snap, delete markers) or fixes the SVG and you resubmit.

**Done when:** A .blend with no errors is in the Blender folder.

**Watch out:**
- Don't trust "no errors" blindly: Claude Code still inspects both blends.

**Videos:** Submitting Your SVG to SVG Jobs; OPCD Web App SVG Processing; Following Your Progress Through SVG Jobs; Fixing Pre-Cut Errors
**Video notes (private):** `video_notes\SUMMARY_Lidar-WebApp.md`
**More detail:** `99_REFERENCE.md` › Phase 3 › **When SVG Jobs finishes:**

<!-- file: steps/p04_s01.md -->
# P4.1 · Export the Unity terrain and check the returned .blend
**Who:** You (export, a few clicks) · Claude Code (checks)  
**Goal:** Have the terrain out of Unity and a verified .blend from SVG Jobs.

**How:**
1. Builder: export the inner and outer terrain in Unity with OPCD's terrain export, into the course's Blender folder. Claude Code gives the exact clicks from the "Exporting Your Unity Terrain(s) (V4)" video notes, then waits for the files and checks them. Don't script this unless the builder asks: the clicks are faster.
2. Claude Code: open the returned .blend headless: `blender -b <file> -y --python <check.py>` (the `-y` allows the OPCD tools script; without it there are no OPCD tools). Log the OPCD tool version.
3. Check every shape arrived and every hole has a green; list problems in the app.

**Done when:** Terrain files exported; the check lists every hole with tees, fairway and green.

**Watch out:**
- Blender 4.3 or later, below 5. Blender 5 doesn't work with the web-app output.
- Run Blender in the background (rule 63 hook).

**Videos:** Exporting Your Unity Terrain; Blender Workflow Overview; Verifying Your Returned Blend Files
**Video notes (private):** `video_notes\SUMMARY_Blender.md`
**More detail:** `99_REFERENCE.md` › Phase 4 › **D. Blender Workflow**

<!-- file: steps/p04_s02.md -->
# P4.2 · Import the terrain, conform the meshes, add the outer terrain
**Who:** You (a few clicks in Blender) · Claude Code (gives the clicks, checks)  
**Goal:** Course meshes sitting on the real ground, with the outer land around them.

**How:**
1. Builder, in Blender with the OPCD tools (Claude Code gives the exact clicks from the video notes, with the sizes filled in): Terrain Manager > Import Terrain OBJ, then Conform Meshes > All > Conform to Terrain. Don't script this unless the builder asks: the clicks are faster.
2. Builder: Add Outer Plot Mesh with the outer size and inner terrain size you recorded in Phase 2. Name the outer object "plot" or "outer", never with "terrain" in the name.
3. Render a few views for the builder.

**Done when:** Meshes follow the ground with no gaps; the outer mesh sits in the right place (you look).

**Watch out:**
- Conform "All" after editing bunkers or water wipes the edits: reset one feature with Conform Meshes > Selected.
- Wrong sizes in Add Outer Plot Mesh misplace the outer mesh.

**Videos:** Intro to OPCD Blender Tools; Importing Your Terrain OBJ; Importing Your Outer Terrain
**Video notes (private):** `video_notes\SUMMARY_Blender.md`

<!-- file: steps/p04_s03.md -->
# P4.3 · Check the shapes line up with the terrain
**Who:** You (look in Blender) · Claude Code (checks too)  
**Goal:** Make sure greens, tees and water sit where they should on the ground.

**How:**
1. Builder: look over the course in Blender. Claude Code also checks by script: overlay the meshes on the imagery and terrain shading; flag anything off by more than about 1 m.
2. Post one picture per problem area; fix after the builder's OK.

**Done when:** You approve the line-up.

**Watch out:**
- Hide the course plane for renders.
**Video notes (private):** `video_notes\SUMMARY_Blender.md`
**More detail:** `99_REFERENCE.md` › Phase 4 › **Check the tracing lines up with the terrain**

<!-- file: steps/p04_s04.md -->
# P4.4 · Flatten the tees
**Who:** Claude Code  
**Goal:** Level, playable tee pads.

**How:**
1. Flatten each tee mesh to a gentle plane (about 1 % fall for drainage), blending its edges into the ground.
2. High or cliff-top tees: build the pad up where the rock is uneven, and keep it flat.
3. One picture per tee group.

**Done when:** Every tee is level (you review).

**Watch out:**
- Tees on hills: split the tee in Blender instead of resubmitting.
**Video notes (private):** `video_notes\SUMMARY_Blender.md`
**More detail:** `99_REFERENCE.md` › Phase 4 › **Flatten Tees**

<!-- file: steps/p04_s05.md -->
# P4.5 · Build every bunker
**Who:** Claude Code  
**Goal:** Bunkers with real depth, lips and sand.

**How:**
1. Run the OPCD Bunker Tools on every bunker, using the playbook's tested settings (inner depth, dig steepness, interior dig depth).
2. Keep the "pot" names on pot bunkers.
3. Check the vertex paint in the Attribute view: blue sand, green lip, red grass, black surround.

**Done when:** Every bunker has depth and correct paint (you review).

**Watch out:**
- Older videos show older panel values; use the playbook's.

**Videos:** OPCD Bunker Tools
**Video notes (private):** `video_notes\SUMMARY_Blender.md`
**More detail:** `99_REFERENCE.md` › Phase 4 › bunkers

<!-- file: steps/p04_s06.md -->
# P4.6 · Water bases and water planes
**Who:** Claude Code  
**Goal:** Lakes, pools and rivers with a bed and a surface.

**How:**
1. Make water bases and planes with the OPCD tools, by script.
2. Keep the bed no deeper than about 0.5 m below the plane, or it disappears.
3. Keep the original lidar shoreline; never lower the shore to fit a lake.

**Done when:** Each water body has a bed and a plane at the right height (you review).

**Watch out:**
- After any re-conform, delete and re-add the water plane (it bends).

**Videos:** OPCD Water Bases; OPCD Water Planes
**Video notes (private):** `video_notes\SUMMARY_Blender.md`

<!-- file: steps/p04_s07.md -->
# P4.7 · Waterfalls and cascades (only if the course has one)
**Who:** Claude Code  
**Goal:** A waterfall that matches the builder's photos when laid over them.

**How:**
1. **Measure first:** from the photos, aerial and lidar, write down the footprint, the number of tiers, each drop's height and width, and where it meets the pond. A stepped cascade is a wide, short band at the pond edge, not a long chute up the slope.
2. **Water:** each fall as its own short sheet using the base project's waterfall pieces and scrolling water (check they show in GSPro, rule 60); pools between tiers as flat water at their measured levels. See-through white streaks, never solid blue.
3. **Rock:** place 5-8 ready-made scanned rock models (base project or free CC0), mixed sizes, rotated, sunk into the ground, tinted to the photos. Never generate or sculpt slabs.
4. **Foam:** white foam strips at every lip and along the pond line.
5. **Overlay check:** match a camera to a reference photo, render with the real materials, lay it over the photo at 50 %, and fix until the tiers, rocks and foam line up. Show the builder the overlay.

**Done when:** The builder approves the overlay; save it as a locked recipe (core rule 25).

**Watch out:**
- Flat-colour renders don't count as a check.
- No floating rock, gaps behind the water, or one tall curtain where the photos show short drops.
- One change per round; time-box it (rule 10).
**More detail:** `99_REFERENCE.md` › Phase 4 › **Waterfalls and cascades**

<!-- file: steps/p04_s08.md -->
# P4.8 · Bulkheads and rock walls
**Who:** Claude Code  
**Goal:** Walls where the course has them.

**How:**
1. Place, don't make: OPCD tools first, then ready-made models (base project pieces, free CC0 models), custom builds only if the builder asks.
2. Use the OPCD bulkhead tool; level the edge first (a bulkhead on an uneven edge looks wrong).

**Done when:** You approve them, or skipped.

**Watch out:**
- Use the locked wall recipe in `scripts\proven\recipes\` (core rule 25); a new one is proven on one wall first.
- If `tracer/<course>_features.json` exists, start from the builder's marked walls: their spot, length, notes and photos.

**Videos:** OPCD Object Placement - Bulkheads
**Video notes (private):** `video_notes\SUMMARY_Blender.md`
**More detail:** `99_REFERENCE.md` › Phase 4 › **Rock walls, order of work:**

<!-- file: steps/p04_s09.md -->
# P4.9 · Bridges
**Who:** Claude Code  
**Goal:** Bridges that follow the paths.

**How:**
1. Place, don't make: OPCD tools first, then ready-made models (base project pieces, free CC0 models), custom builds only if the builder asks.
2. Use the OPCD bridge tool (Object Placement - Bridges): pick the two path points; it builds the bridge.
3. Find every bridge; measure the span and tell the builder first.
4. Path-led: centre within 0.10 m, direction within 2°, no walls in the path.
5. Bridges and stairs need two vertices in ONE mesh for the OPCD tool.

**Done when:** Each bridge passes the path check (you review).

**Watch out:**
- Start from the builder's marked bridges in `tracer/<course>_features.json` if it exists.
- Deck at least 2.2 m between rails, end step 3 cm or less, ramps 15 % or less, rails where a drop is over 0.75 m; both deck ends meet the path within 0.10 m (Build check list › Cart paths and bridges).

**Videos:** OPCD Object Placement - Bridges
**Video notes (private):** `video_notes\SUMMARY_Blender.md`
**More detail:** `99_REFERENCE.md` › Phase 4 › **Find every bridge:**

<!-- file: steps/p04_s10.md -->
# P4.10 · Everything else: buildings, fences, signs, rocks
**Who:** Claude Code  
**Goal:** The remaining objects the course needs, quickly.

**How:**
1. Place, don't make: OPCD tools first, then ready-made models (base project pieces, free CC0 models), custom builds only if the builder asks.
2. Pick a ready-made model close enough, or skip it. Hero builds from photos only if the builder asks.

**Done when:** You approve the objects, or skip.

**Watch out:**
- Every name includes its surface word; faces point outward.
- Start from the builder's marked buildings and other features in `tracer/<course>_features.json` if it exists.
- Cart paths: one connected network, every end meets something within 0.10 m, every tee and green within 35 m of a path (Build check list › Cart paths and bridges).

**Videos:** OPCD Object Placement - Everything Else
**Video notes (private):** `video_notes\SUMMARY_Blender.md`
**More detail:** `99_REFERENCE.md` › Phase 4 › **Buildings:**

<!-- file: steps/p04_s11.md -->
# P4.11 · Final mesh checks, then export the FBX files
**Who:** Claude Code  
**Goal:** Clean meshes exported for Unity.

**How:**
1. Run the mesh checks (normals out, no stray pieces, names with surface words).
2. After the builder's OK, export with the OPCD tools. The FBX files land in an `fbx\` folder next to the .blend; check the timestamps.

**Done when:** Fresh FBX files are in the fbx folder.

**Watch out:**
- Clicking in Blender's system console pauses the export; press Enter.
- Keep folder paths short; long paths break Unity later.
- Report each check as PASS / PASS WITH GAPS / FAIL (core rule 22).

**Videos:** Saving Blend File and Exporting
**Video notes (private):** `video_notes\SUMMARY_Blender.md`
**More detail:** `99_REFERENCE.md` › Phase 4 › **Render tour at the end:**

<!-- file: steps/p05_s01.md -->
# P5.1 · Import the meshes and run Set Mesh
**Who:** Claude Code  
**Goal:** Course meshes in the Unity scene with OPCD materials.

**How:**
1. Copy the FBX files over the old ones in Explorer (never import over them in Unity: that makes duplicates like "371 1").
2. GSP > Add OPCD Meshes, then Set Mesh with the course theme (6 themes, including the "+ Outer" versions).
3. Inner terrain: Draw off but collider ON (planting tools need it; Build Course turns it off). Outer terrain stays active; turn its Draw off only if it flickers against the outer mesh.
4. Store custom materials and blends in the course theme's slots so Replace Materials brings them back.

**Done when:** All meshes are in the scene with materials; no z-fighting (you look).

**Watch out:**
- Make new blends only with Create New Blend, never by copying a blend material.
- Never move course meshes.

**Videos:** Importing Your FBX Files Into Unity; Adding Your FBX Files to Your Scene; Fixing Z-Fighting; Set Mesh Material Tool Intro; Set Mesh Material Themes; Set Mesh Material Tweaks
**Video notes (private):** `video_notes\SUMMARY_Unity.md`
**More detail:** `99_REFERENCE.md` › Phase 5 › **D. Setting Mesh Materials**

<!-- file: steps/p05_s02.md -->
# P5.2 · Camera fix
**Who:** Claude Code  
**Goal:** A level fly camera for reviews.

**How:**
1. Set the camera rotation X = 0 and Z = 0.
2. Fly keys: W/S, A/D, Q/E; M turns mouse-look on and off.

**Done when:** The camera flies level.

**Watch out:**
**Video notes (private):** `video_notes\SUMMARY_Unity.md`

<!-- file: steps/p05_s03.md -->
# P5.3 · Post processing and turf colour
**Who:** Claude Code  
**Goal:** The course's light and grass colour.

**How:**
1. Post Processing Selector: pick a profile (default V4 Sunny Pop), Apply, then Adjust Skybox Material. Clone a profile before editing it.
2. Reference values: bloom 2 / 0.25, ambient occlusion 0.5, exposure 2.5, Neutral or ACES tone mapping.
3. Set the lighting now: changing it after Arborist means re-tinting every tree.

**Done when:** You approve the look in a few views.

**Watch out:**
- Run Update Materials (right-click the mesh) after any material change, or the blends keep old colours.

**Videos:** Post Processing Volume Overview; Post Processing Selector Tool
**Video notes (private):** `video_notes\SUMMARY_Unity.md`
**More detail:** `99_REFERENCE.md` › Phase 5 › **E. Unity Post Processing (11/2025)**

<!-- file: steps/p05_s04.md -->
# P5.4 · "Did you miss anything" checkpoint
**Who:** Both  
**Goal:** Catch missing or wrong pieces before the detail work.

**How:**
1. Claude Code posts a fly-over of each hole.
2. You say what's missing or wrong; Claude Code fixes it (back to Blender only for shape changes).

**Done when:** You say nothing is missing.

**Watch out:**
- When replacing an FBX: re-export the changed shape, every mesh it touches and its blend strip; run Update Paint and Geometry. Unity paint on those meshes is lost.
**Video notes (private):** `video_notes\SUMMARY_Unity.md`
**More detail:** `99_REFERENCE.md` › Phase 5 › **Making Changes to Existing Meshes**

<!-- file: steps/p05_s05.md -->
# P5.5 · Terrain sync
**Who:** Claude Code  
**Goal:** The Unity terrain matches the meshes.

**How:**
1. Run "Lower terrain under meshes" on both terrains, then rebuild.

**Done when:** No terrain pokes through the meshes.

**Watch out:**

**Videos:** Unity - Making Terrain Changes
**Video notes (private):** `video_notes\SUMMARY_Unity.md`

<!-- file: steps/p05_s06.md -->
# P5.6 · Vertex painting and lake edges
**Who:** Claude Code  
**Goal:** Natural edges: dirt, mud and roots where the ground changes.

**How:**
1. Paint with the OPCD vertex tools. What each channel looks like depends on the material: read its settings, don't assume.
2. Where one blend strip touches two surfaces: paint those outer vertices blue in Blender, then copy the fairway's red into the blend's blue with the Material Channel Editor (at most 3 neighbours).
3. Bake Vertex Painting To Mesh before 3D grass, or the grass ignores the paint.

**Done when:** You approve edge close-ups.

**Watch out:**
- Blend "Blends To" must match the surface it sits in.

**Videos:** Intro to Vert Painting
**Video notes (private):** `video_notes\SUMMARY_Unity.md`
**More detail:** `99_REFERENCE.md` › Phase 5 › **Vertex Painting**

<!-- file: steps/p05_s07.md -->
# P5.7 · Water plane and reflections
**Who:** Claude Code  
**Goal:** Water at the right height with sensible reflections.

**How:**
1. Set the plane height just below the shore; too high shows a bright ring and lets the ball roll under it.
2. Adjust the reflection probe box size, height and position.

**Done when:** No bright rings; reflections look right (you look).

**Watch out:**

**Videos:** Adjust Water Plane; Reflection Probe Adjustments
**Video notes (private):** `video_notes\SUMMARY_Unity.md`
**More detail:** `99_REFERENCE.md` › Phase 5 › **Adjusting Water Plane**

<!-- file: steps/p05_s08.md -->
# P5.8 · 3D grass
**Who:** Claude Code  
**Goal:** Stix 3D grass on rough and deep rough (if the builder owns Stix).

**How:**
1. Rough: uniform density. Deep rough: vertex density, where red/green/blue pick grass textures 1/2/3 and black means no grass.
2. Paint black to clear grass under paths and patches.

**Done when:** Grass shows where it should, none on paths (you look).

**Watch out:**
- Bake the vertex paint first (P5.6).

**Videos:** Stix 3DG
**Video notes (private):** `video_notes\SUMMARY_Unity.md`
**More detail:** `99_REFERENCE.md` › Phase 5 › **Deep-rough grass (vertex density):**

<!-- file: steps/p05_s09.md -->
# P5.9 · Where paths meet
**Who:** Claude Code  
**Goal:** Clean joins where paths, patches and grass meet.

**How:**
1. Join patches a few millimetres above the ground, edges tapered to about 3 mm.
2. Clear the grass under every patch (paint black).

**Done when:** Joins look clean in close-ups (you look).

**Watch out:**
**Video notes (private):** `video_notes\SUMMARY_Unity.md`
**More detail:** `99_REFERENCE.md` › Phase 5 › **Where paths meet**

<!-- file: steps/p05_s10.md -->
# P5.10 · Custom tee markers and course overrides (optional)
**Who:** Claude Code  
**Goal:** Your own tee markers and flag, if wanted.

**How:**
1. Tools > Course Overrides Editor: slots Black, Blue, White, Yellow, Green, Red, Junior, Par 3, plus flag texture (512x512, only 512x385 shows), flagpole texture and wrap colour.
2. Press Update after each change.

**Done when:** Markers show at the right size, or skipped.

**Watch out:**
- Clear any "Add Tees and Pin example" preview before building.
**Video notes (private):** `video_notes\SUMMARY_Advanced_Unity.md › 3`
**More detail:** `99_REFERENCE.md` › Phase 5 › **Custom tee markers**

<!-- file: steps/p05_s11.md -->
# P5.11 · Pre-build checks and the first build
**Who:** Claude Code  
**Goal:** A working course file.

**How:**
1. Checks: scripts compiled; Auto Fence Builder unloaded; no raw fences on; no override previews; Overhead Image Creator off; no colliders without a physics material (walls use GSP Stone); no grass renderers without a material; 8k imagery at Normal Quality.
2. GSP > Build Course in batch mode (Unity Editor closed), in the background with a log. Check the Build Logs bundle sizes; stay under about 4 GB uncompressed.
3. Keep a roll-back copy of the first working build.

**Done when:** The build finishes and loads in game mode.

**Watch out:**
- Unity batch mode never on a project open in the Editor.
- One change per rebuild, new theme name, build size within about 25 % of the last (core rule 24).
- Before the builder plays it: the unsteered look and cart-safety review (core rule 23).

**Videos:** Game Mode and First Performance Check; Building Your Course File
**Video notes (private):** `video_notes\SUMMARY_Unity.md`
**More detail:** `99_REFERENCE.md` › Phase 5 › **F. Building the Course**

<!-- file: steps/p06_s01.md -->
# P6.1 · Learn how Arborist works
**Who:** You  
**Goal:** Know the tool before trees go in.

**How:**
1. Watch the guide and videos.
2. Key ideas: biomes, masks, sort order (the highest sort order plants in a spot), no undo (save often).

**Done when:** Watched.

**Watch out:**
- Before Arborist: lighting set (P5.3), "Lower terrain under meshes" run, inner and outer terrain ticked with Inner first.

**Videos:** OPCD Arborist Written Guide; Cooke23's Beginners Guide Video; 1970KAustin's Field to Forest
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 6 › **Arborist import tips**

<!-- file: steps/p06_s02.md -->
# P6.2 · Prove the coordinates
**Who:** Claude Code  
**Goal:** Trees land where the lidar says.

**How:**
1. Place 4-6 control points (green centres); error under 1 m.
2. One test tree for the builder to check in Arborist.

**Done when:** Errors under 1 m.

**Watch out:**
**More detail:** `99_REFERENCE.md` › Phase 6

<!-- file: steps/p06_s03.md -->
# P6.3 · Find every treetop from the lidar
**Who:** Claude Code  
**Goal:** A list of tree positions and heights.

**How:**
1. Detect treetops from the clipped lidar; classify by kind from aerials and photos.
2. Nothing on play surfaces, paths, water or walls.

**Done when:** A treetop map per hole is in the app.

**Watch out:**
- Tree limits: `99_REFERENCE.md` › **Build check list** › Trees and planting.
**More detail:** `99_REFERENCE.md` › Phase 6

<!-- file: steps/p06_s04.md -->
# P6.4 · Pick one item per tree kind
**Who:** You  
**Goal:** The right model for each kind.

**How:**
1. Pick from the tree look book in the app.

**Done when:** Every kind has an item.

**Watch out:**
- Check each model's LOD0 triangles; over about 8-10k is too heavy (Claude Code can drop LOD0).
**Video notes (private):** `video_notes\SUMMARY_Advanced_Unity.md › 4`
**More detail:** `99_REFERENCE.md` › Phase 6 › **Make a tree look book first

<!-- file: steps/p06_s05.md -->
# P6.5 · One build and one Arborist visit for templates and heights
**Who:** Both  
**Goal:** Templates ready for writing.

**How:**
1. Claude Code builds once with marker cubes; you open Arborist once to import them.

**Done when:** Item heights are recorded.

**Watch out:**
- "Use beta bundles" must be off.
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 6 › **First time in Arborist: reading item heights

<!-- file: steps/p06_s06.md -->
# P6.6 · Approve each batch plan
**Who:** You  
**Goal:** Your OK on tree placement.

**How:**
1. Look at each batch plan (about 3 holes) and approve or note changes.

**Done when:** Every batch is approved.

**Watch out:**

<!-- file: steps/p06_s07.md -->
# P6.7 · Write the approved batches into the Arborist file
**Who:** Claude Code  
**Goal:** Trees in place without hand planting.

**How:**
1. Arborist closed, files backed up; write with the toolkit (`arb-write`), installing in both the Course Build and GSPro folders.

**Done when:** The write log lists every tree.

**Watch out:**
- Back up the Arborist files first, every time.
**More detail:** `99_REFERENCE.md` › Phase 6

<!-- file: steps/p06_s08.md -->
# P6.8 · One Arborist look, then save
**Who:** You  
**Goal:** Check the trees in Arborist.

**How:**
1. Open Arborist, look, tell Claude Code any changes; save after its OK.

**Done when:** Saved.

**Watch out:**
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 6 › **One Arborist look, then one save**

<!-- file: steps/p06_s09.md -->
# P6.9 · Switch off the marker roots and rebuild
**Who:** Claude Code  
**Goal:** A clean build.

**How:**
1. Turn off the marker objects; build in the background.

**Done when:** Build done.

**Watch out:**

<!-- file: steps/p06_s10.md -->
# P6.10 · Quick benchmark: trees within budget
**Who:** Both  
**Goal:** Good frame rate.

**How:**
1. Run a quick benchmark; tree LODFactor about 0.75; shadows only near play.

**Done when:** Within budget.

**Watch out:**
- Billboard-only biome for distant woods: render distance 0, colliders off.
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 6 › **Quick benchmark**

<!-- file: steps/p06_auto_s01.md -->
# P6.1 · Learn how Arborist works (auto mode)
**Who:** You  
**Goal:** Know the tool before trees go in.

**How:**
1. Watch the guide and videos.
2. Key ideas: biomes, masks, sort order (the highest sort order plants in a spot), no undo (save often).

**Done when:** Watched.

**Watch out:**
- Before Arborist: lighting set (P5.3), "Lower terrain under meshes" run, inner and outer terrain ticked with Inner first.

**Videos:** OPCD Arborist Written Guide; Cooke23's Beginners Guide Video; 1970KAustin's Field to Forest
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 6 › **Arborist import tips**

<!-- file: steps/p06_auto_s02.md -->
# P6.2 · Plant every tree in auto mode (auto mode)
**Who:** Claude Code  
**Goal:** Every real tree at its measured spot and height, from lidar, aerials and photos.

**How:**
1. Run the toolkit's auto mode (README): photo calls in auto_calls.json, plant-all, arb-write, backed up first.
2. Follow the tree rules: none in water, on paths, tees, greens, fairways or bunkers; none in a tee shot unless the aerial shows it.

**Done when:** Trees are written and a review page is made.

**Watch out:**
- Lidar finds poles, roofs and wires too: check tall lone "trees" near buildings and roads.
- Leaves forest green, never lime.
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 6 › **Auto mode**

<!-- file: steps/p06_auto_s03.md -->
# P6.3 · Fresh review agent checks every hole (auto mode)
**Who:** Claude Code  
**Goal:** Catch wrong species, sizes and spots before the builder looks.

**How:**
1. A review agent that didn't plant compares each hole with the photos and aerials.
2. Fix what it finds, or list it for the builder.

**Done when:** Review done and fixes made.

**Watch out:**
- Open the picture for every serious finding before acting on it.

<!-- file: steps/p06_auto_s04.md -->
# P6.4 · Look at the review page (auto mode)
**Who:** You  
**Goal:** Check the chosen item for each tree kind.

**How:**
1. Each tree kind shows the chosen Arborist item with 2-3 alternatives.
2. Keep it or pick another.

**Done when:** Every tree kind is settled.

**Watch out:**

<!-- file: steps/p06_auto_s05.md -->
# P6.5 · One look in Arborist (auto mode)
**Who:** You  
**Goal:** See the trees in place once.

**How:**
1. Open Arborist when Claude Code says; look round the holes.
2. Tell Claude Code any changes. Don't save yet.

**Done when:** You sent "looks good" or your changes.

**Watch out:**

<!-- file: steps/p06_auto_s06.md -->
# P6.6 · Re-write the changes, then save after the builder's OK (auto mode)
**Who:** Claude Code  
**Goal:** The final trees saved.

**How:**
1. Back up, write only the changed trees, and ask for the OK to save.

**Done when:** Saved after the builder's OK.

**Watch out:**
- Never save Arborist without the OK.

<!-- file: steps/p06_auto_s07.md -->
# P6.7 · Switch off the marker roots and rebuild (auto mode)
**Who:** Claude Code  
**Goal:** A clean build.

**How:**
1. Turn off the marker objects; build in the background.

**Done when:** Build done.

**Watch out:**

<!-- file: steps/p07_s01.md -->
# P7.1 · Straight-down shot of each lake
**Who:** Claude Code  
**Goal:** Know where reeds really grow.

**How:**
1. Google Earth straight-down shot per lake, fitted to the outline.

**Done when:** One shot per lake.

**Watch out:**

<!-- file: steps/p07_s02.md -->
# P7.2 · Reeds in the water, bank brush only where shown
**Who:** Claude Code  
**Goal:** Natural shorelines.

**How:**
1. Reeds on the water mesh terrain (Source ID 2); gaps where mown grass meets the water.

**Done when:** You approve shorelines.

**Watch out:**
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 7

<!-- file: steps/p07_s03.md -->
# P7.3 · Set marker heights from the water surface
**Who:** Claude Code  
**Goal:** Reeds at the right height.

**How:**
1. Heights from the water plane, not the bed.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p07_s04.md -->
# P7.4 · Name ponds to skip and dry beds
**Who:** You  
**Goal:** Your calls.

**How:**
1. Tell Claude Code which ponds to skip.

**Done when:** Answered.

**Watch out:**

<!-- file: steps/p08_s01.md -->
# P8.1 · Decide what each area is
**Who:** Claude Code  
**Goal:** A plan of open ground, scrub and woods.

**How:**
1. From the photos and aerials.

**Done when:** The plan is in the app.

**Watch out:**

<!-- file: steps/p08_s02.md -->
# P8.2 · Keep open slopes open; brush in clumps
**Who:** Claude Code  
**Goal:** Natural cover.

**How:**
1. Clumps of local plants, not even spreads.

**Done when:** Done.

**Watch out:**
- Only a few items per biome.

<!-- file: steps/p08_s03.md -->
# P8.3 · Dense cover with Arborist biomes
**Who:** Claude Code  
**Goal:** Woods and dense scrub.

**How:**
1. Biomes with sort orders set; render distance about 150 for small grass, 370-400 in dense woods.

**Done when:** Done.

**Watch out:**
- Equal sort orders: the last-edited mask wins.
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`

<!-- file: steps/p08_s04.md -->
# P8.4 · Draw masks and paint biomes (only without the toolkit)
**Who:** You  
**Goal:** Masks where needed.

**How:**
1. Follow the tracing guides.

**Done when:** Done or skipped.

**Watch out:**

<!-- file: steps/p08_s05.md -->
# P8.5 · Keep 1.5 m off paths, yards and play surfaces
**Who:** Claude Code  
**Goal:** Clear lines.

**How:**
1. Clean-up pass by toolkit.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p08_s06.md -->
# P8.6 · Run native scrub to the rough line
**Who:** Claude Code  
**Goal:** Edges that match the photos.

**How:**
1. Where the photos show it.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p08_s07.md -->
# P8.7 · Change vegetation in steps; check near and far
**Who:** Both  
**Goal:** Get the look right.

**How:**
1. Small changes, near and far views each time.

**Done when:** You approve.

**Watch out:**

<!-- file: steps/p08_s08.md -->
# P8.8 · Quick benchmark: scrub and grass within budget
**Who:** Both  
**Goal:** Good frame rate.

**How:**
1. Scrub LODFactor about 0.7, no shadows on small plants.

**Done when:** Within budget.

**Watch out:**

<!-- file: steps/p08_auto_s01.md -->
# P8.1 · Deep rough, scrub and understory (auto mode) (auto mode)
**Who:** Claude Code  
**Goal:** Native planting in one pass with the toolkit.

**How:**
1. Run the toolkit's plant-all for deep rough, native scrub and understory from the photos.

**Done when:** Planted and backed up.

**Watch out:**
- Open slopes stay open where the photos show them.
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 8

<!-- file: steps/p08_auto_s02.md -->
# P8.2 · Keep 1.5 m off paths, yards and play surfaces (auto mode)
**Who:** Claude Code  
**Goal:** Clear lines.

**How:**
1. Clean-up pass by toolkit.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p08_auto_s03.md -->
# P8.3 · Change vegetation in steps; check near and far (auto mode)
**Who:** Both  
**Goal:** Get the look right.

**How:**
1. Small changes, near and far views each time.

**Done when:** You approve.

**Watch out:**

<!-- file: steps/p08_auto_s04.md -->
# P8.4 · Approve, or ask for changes (auto mode)
**Who:** You  
**Goal:** Sign off the planting.

**How:**
1. Look at the near and far views in the app.
2. Press Looks good, or write what to change.

**Done when:** You pressed Looks good.

**Watch out:**

<!-- file: steps/p08_guided_s01.md -->
# P8.1 · Decide what each area is (guided mode)
**Who:** Claude Code  
**Goal:** A plan of open ground, scrub and woods.

**How:**
1. From the photos and aerials.

**Done when:** The plan is in the app.

**Watch out:**

<!-- file: steps/p08_guided_s02.md -->
# P8.2 · Plant deep rough, scrub and understory with the toolkit (guided mode)
**Who:** Claude Code  
**Goal:** Native planting without hand-drawn masks.

**How:**
1. Run the toolkit's deeprough pass for the areas decided in step 1.

**Done when:** Planted and backed up.

**Watch out:**
- Open slopes stay open; brush in clumps of local plants.
**Video notes (private):** `video_notes\SUMMARY_Arborist.md`
**More detail:** `99_REFERENCE.md` › Phase 8

<!-- file: steps/p08_guided_s03.md -->
# P8.3 · Keep 1.5 m off paths, yards and play surfaces (guided mode)
**Who:** Claude Code  
**Goal:** Clear lines.

**How:**
1. Clean-up pass by toolkit.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p08_guided_s04.md -->
# P8.4 · Run native scrub to the rough line (guided mode)
**Who:** Claude Code  
**Goal:** Edges that match the photos.

**How:**
1. Where the photos show it.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p08_guided_s05.md -->
# P8.5 · Draw masks and paint biomes (only without the toolkit) (guided mode)
**Who:** You  
**Goal:** Masks where needed.

**How:**
1. Follow the tracing guides.

**Done when:** Done or skipped.

**Watch out:**

<!-- file: steps/p08_guided_s06.md -->
# P8.6 · Change vegetation in steps; check near and far (guided mode)
**Who:** Both  
**Goal:** Get the look right.

**How:**
1. Small changes, near and far views each time.

**Done when:** You approve.

**Watch out:**

<!-- file: steps/p09_s01.md -->
# P9.1 · Check the ground under the scrub
**Who:** Claude Code  
**Goal:** No bare or wrong ground under plants.

**How:**
1. Scan and fix.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p09_s02.md -->
# P9.2 · Ray-pick odd colours
**Who:** Claude Code  
**Goal:** Fix colour outliers.

**How:**
1. Ray-pick in views, fix materials.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p09_s03.md -->
# P9.3 · Unity additions use OPCD materials
**Who:** Claude Code  
**Goal:** Consistent shading.

**How:**
1. Swap any non-OPCD materials.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p09_s04.md -->
# P9.4 · Power lines
**Who:** Claude Code  
**Goal:** Only if the course has them.

**How:**
1. Simple models along the real line.

**Done when:** Done or skipped.

**Watch out:**

<!-- file: steps/p09_s05.md -->
# P9.5 · Scan cart paths for seams and cracks
**Who:** Claude Code  
**Goal:** Smooth paths.

**How:**
1. Fix seams.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p09_s06.md -->
# P9.6 · Review the before and after renders
**Who:** You  
**Goal:** Your OK on the realism pass.

**How:**
1. Look and approve.

**Done when:** Approved.

**Watch out:**
- Cliffs and canyon walls (desert canyon courses): slope-based cliff shader first; cliff models only for walls seen from play.
**More detail:** `99_REFERENCE.md` › Phase 9

<!-- file: steps/p10_s01.md -->
# P10.1 · Game mode and first performance check
**Who:** Claude Code  
**Goal:** Know the frame rate before GreenKeeper.

**How:**
1. Game view fixed at 1920x1080; check frame rate per hole.

**Done when:** Within budget.

**Watch out:**

**Videos:** Game Mode and First Performance Check
**Video notes (private):** `video_notes\SUMMARY_Unity.md`

<!-- file: steps/p10_s02.md -->
# P10.2 · Build the course file
**Who:** Claude Code  
**Goal:** A fresh build.

**How:**
1. As P5.11.

**Done when:** Build done.

**Watch out:**

**Videos:** Building Your Course File

<!-- file: steps/p10_s03.md -->
# P10.3 · Load the course in GreenKeeper (Arborist ON)
**Who:** You  
**Goal:** The course open in GreenKeeper.

**How:**
1. Start GreenKeeper through its launcher only.

**Done when:** Loaded.

**Watch out:**

**Videos:** Loading Up Your Course
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s04.md -->
# P10.4 · Base course info
**Who:** Both  
**Goal:** Course details set.

**How:**
1. Name, location, Base > Camera Distance (default 5 km).

**Done when:** Done.

**Watch out:**

**Videos:** Base Course Info
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s05.md -->
# P10.5 · Out of bounds
**Who:** Both  
**Goal:** OOB lines.

**How:**
1. Draw OOB around the playing area.

**Done when:** Done.

**Watch out:**
- Limits: Build check list › Tees, pins, out of bounds and hazards (one closed line, about 5 m to spare, never empty).

**Videos:** OOB
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s06.md -->
# P10.6 · Hazards
**Who:** Both  
**Goal:** Water and penalty areas.

**How:**
1. Types: standard, Free Drop, No As It Lies, Inner OB, Drop Zone, Island Green (no lateral setting in V4).
2. Auto-draw by clicking a water plane, then Expand.

**Done when:** Every hazard is listed with its type.

**Watch out:**
- Delete a drop zone before changing a hazard's type.
- Limits: Build check list › Tees, pins, out of bounds and hazards (edge on the bank up to about 1.5 m out, red unless a forced carry).

**Videos:** Hazards
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s07.md -->
# P10.7 · Tees and aim points
**Who:** Both  
**Goal:** Tees on the pads; aim points where drives land.

**How:**
1. Tee markers fully on the pad; Junior and Par 3 tee sets on every hole.
2. AP1 at each set's typical drive distance; AP2 about 100 yd out on par 5s; par 3s use the pink centre-green marker, no aim point.

**Done when:** Every hole checked.

**Watch out:**
- Tee spots at least 0.5 m inside the box and 1.5 m from front and back; check both markers on the render. Never remove a real tee box without asking.

**Videos:** Tees and Aim Points
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s08.md -->
# P10.8 · Pins and conditions
**Who:** Both  
**Goal:** Fair pins.

**How:**
1. Exactly 4 pins per green; at stimp 13 the 3-ft ring all green and the 10-ft ring on the green (lie angle about 1.7° max).
2. Set Max Stimp by hand from View Pin Data.

**Done when:** Every green passes.

**Watch out:**
- Pins on 1-3 % ground, at least 3 m from the edge; no ground under 3 % means the green may be misplaced.

**Videos:** Pin Placement and Conditions
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s09.md -->
# P10.9 · Scorecard, ratings and slopes
**Who:** Both  
**Goal:** A correct card.

**How:**
1. Par, handicap, yardage; rating and slope from GreenKeeper's calculator.

**Done when:** Done.

**Watch out:**

**Videos:** Scorecards and Ratings
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s10.md -->
# P10.10 · Benchmark (twice) and save
**Who:** You  
**Goal:** Performance score saved.

**How:**
1. Run the benchmark twice; save.

**Done when:** Score recorded.

**Watch out:**
- F9/F8 logs name meshes with no physics material.

**Videos:** Finishing Up - Benchmark and Save
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s11.md -->
# P10.11 · Capture course images
**Who:** You  
**Goal:** Splash and hole images.

**How:**
1. Capture in GreenKeeper.

**Done when:** Images saved.

**Watch out:**

**Videos:** Capture Course Images
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p10_s12.md -->
# P10.12 · Load the course into GSPro and play it
**Who:** You  
**Goal:** Play it!

**How:**
1. Copy to GSPro's Courses folder (Claude Code can, with MD5 checks).

**Done when:** You played a hole.

**Watch out:**

**Videos:** Loading Your Course into GSPro
**Video notes (private):** `video_notes\SUMMARY_GreenKeeper.md`

<!-- file: steps/p11_s01.md -->
# P11.1 · GreenKeeper pre-beta checks
**Who:** Both  
**Goal:** Catch problems testers would find.

**How:**
1. Work through the pre-beta videos; Collider Inspector (cyan = water, no colour = no collider); CPU vs GPU check (Z toggles 3D grass).

**Done when:** All checks pass.

**Watch out:**

**Videos:** Pre-beta: Introduction; Pre-beta: Collider Inspector; Pre-beta: CPU/GPU Bounding
**Video notes (private):** `video_notes\SUMMARY_PreBeta.md`

<!-- file: steps/p11_s02.md -->
# P11.2 · Beta Submission Checklist
**Who:** Both  
**Goal:** Ready to submit.

**How:**
1. Claude Code checks visuals and GreenKeeper data; you check the rest.

**Done when:** Checklist complete.

**Watch out:**
**Video notes (private):** `video_notes\SUMMARY_PreBeta.md`

<!-- file: steps/p11_s03.md -->
# P11.3 · Build the beta package
**Who:** Claude Code  
**Goal:** The zip testers download.

**How:**
1. Zip the installed, benchmarked course with only what GSPro uses, including arboristpostprocessing.dat if it exists; check by MD5.

**Done when:** Zip tested.

**Watch out:**
**Video notes (private):** `video_notes\SUMMARY_PreBeta.md`
**More detail:** `99_REFERENCE.md` › Phase 11 › **Beta package (Claude builds it; you upload).**

<!-- file: steps/p11_s04.md -->
# P11.4 · Prepare for beta testing
**Who:** You  
**Goal:** Know the process.

**How:**
1. Watch the guide.

**Done when:** Watched.

**Watch out:**

**Videos:** Preparing and Submitting for Beta Testing; Beta Submission Assistant
**Video notes (private):** `video_notes\SUMMARY_PreBeta.md`

<!-- file: steps/p11_s05.md -->
# P11.5 · Submit in the OPCD App
**Who:** You  
**Goal:** Beta release.

**How:**
1. Course Workflow > Beta Release; answer the 2 Beta Preferences.

**Done when:** Submitted.

**Watch out:**
- Update Beta later needs the link re-shared and re-validated.

**Videos:** Submitting Your Course to SGT
**Video notes (private):** `video_notes\SUMMARY_PreBeta.md`

<!-- file: steps/p11_s06.md -->
# P11.6 · Beta testing
**Who:** Both  
**Goal:** Fix what testers find.

**How:**
1. Testers post in your thread; Claude Code fixes; you click Update Beta.

**Done when:** Testers are happy.

**Watch out:**
**Video notes (private):** `video_notes\SUMMARY_PreBeta.md`

<!-- file: steps/p11_s07.md -->
# P11.7 · Finish
**Who:** You  
**Goal:** Publish.

**How:**
1. First submit on simulatorgolftour.com > Submit a Course Design (coursedetails.txt, imperial scorecard, splash, zip link, ratings), then Beta Complete or Request Community Server Publish.

**Done when:** Released.

**Watch out:**
- Personal-only courses skip Phase 11.
**Video notes (private):** `video_notes\SUMMARY_PreBeta.md`

<!-- file: steps/p11_s08.md -->
# P11.8 · Course complete
**Who:** You  
**Goal:** Enjoy!

**How:**
1. Play it.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p12_s01.md -->
# P12.1 · Full backup
**Who:** Claude Code  
**Goal:** A versioned off-PC backup.

**How:**
1. Zip the project to the external SSD or USB; check by MD5.

**Done when:** Backup verified.

**Watch out:**
- For everyone, not just two-PC builders.

**Videos:** Backing Up Your Entire Project
**Video notes (private):** `video_notes\SUMMARY_Backup.md`

<!-- file: steps/p12_s02.md -->
# P12.2 · Notes copied to the cloud folder
**Who:** Claude Code  
**Goal:** Notes safe.

**How:**
1. Copy HANDOFF.md and notes.

**Done when:** Done.

**Watch out:**

<!-- file: steps/p12_s03.md -->
# P12.3 · Nightly copy task
**Who:** Claude Code  
**Goal:** Automatic backups.

**How:**
1. Set a scheduled copy.

**Done when:** Scheduled.

**Watch out:**

<!-- file: steps/p12_s04.md -->
# P12.4 · Travel copy for a second PC
**Who:** Claude Code  
**Goal:** Play elsewhere (optional).

**How:**
1. The installed course folder only.

**Done when:** Done or skipped.

**Watch out:**

<!-- file: steps/p12_s05.md -->
# P12.5 · Check a USB drive before trusting it
**Who:** Claude Code  
**Goal:** Reliable media.

**How:**
1. Write/read test.

**Done when:** Passed.

**Watch out:**

