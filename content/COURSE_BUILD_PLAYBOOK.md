# Building a GSPro Course with Claude – Step-by-Step Playbook

**Version 2026-12-25a** · Dec 25, 2026

> **Read this first**
>
> - **Claude Code is AI and can make mistakes.** Check its work at every checkpoint before you say OK.
> - **Be patient.** Some tasks take a few minutes; others can take a lot longer.
> - **Everything goes through the Course Builder app.** You don't need a separate helper chat. Claude Code puts its questions on the app's dashboard, each with its recommended answer marked: answer them in the answer box.
> - **This is normal:** over the build you'll see the same things saved several times, the course rebuilt many times, and programs opening and closing while Claude Code works.
> - **Not happy with something, or have more info?** Write it in the dashboard's note box, or click Ask for changes on a review. Claude Code reads it and works out the fix.
> - **Videos:** click them in the app's Playbook tab.
> - **Opening the .md file:** the first time, choose Notepad > Always.

## What you need before you start

- **A paid Claude plan: Pro at minimum.** It includes Claude Code (in the Claude desktop app's Code tab, or in the terminal or an IDE). Max (5x or more) is recommended for a full course build: on Pro and Max, everything you do in Claude and Claude Code counts against the same limits (a five-hour session limit and a weekly limit), and a build day uses a lot (more with several review agents at once, or an extra helper chat). Usage credits can extend a plan once you reach a limit. Plans and limits change, so check the current details: [Use Claude Code with your plan](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-or-max-plan).
- **The Claude desktop app on the Windows PC that runs the tools.** Claude Code runs there, uses computer use and reads the project files.
- **The Course Builder app** ([sim-course-builder.github.io](https://sim-course-builder.github.io), installed from Edge or Chrome). It holds the playbook and the toolkit, and its dashboard is where you follow and answer Claude Code.
- **The course tools,** each installed separately (some need an OPCD account or a paid licence): the OPCD V4 toolset and base Unity project (Unity 2018.2.8f1), Blender 4.x (4.3 or later, not 5), Inkscape, Google Earth Pro, GreenKeeper, Arborist, GSPro, and Python 3.12 (for the toolkit scripts).
- **A capable graphics card** for builds and the GreenKeeper benchmark.

Install links and steps are in Before you begin below.

## Start here

This playbook takes you from an empty folder to a realistic GSPro course, with Claude Code doing the heavy lifting where it can. It follows the official OPCD None to Done (V4) course and adds proven methods, so your first attempt at each step is the right one.

**About the "Message to Claude Code" boxes:** you never paste these into Claude Code yourself. Claude Code reads each one from the playbook when it reaches that step and follows it, so nothing needs sending. To run a single step again, use **Redo this step** in the app. Wherever the playbook says "tell Claude", "send Claude", "ask Claude" or "tell your helper", tell Claude Code through the Course Builder app (the answer box, the note box or the step buttons); the app writes it to HELPER\_INBOX.md for Claude Code. "Your helper" means Claude Code and its review agents: a fresh review agent, not the one that did the work, checks every result against your photos and the playbook before you see it. (If you ticked the separate helper chat on the app's Start page, it can do this too.)

**Who it's for:** anyone who wants to build a GSPro course, including people who have never built one and have little or no game-making experience. You don't need to know Blender or Unity: you follow the OPCD videos for the hands-on steps, and Claude Code does the technical work. Experienced builders can use it to hand repetitive work to Claude.

**How it works:** you do the creative and hands-on parts (splining in Inkscape, approving looks). Claude Code does the measuring, scripting, placing, checking and the app steps. Every phase has the same parts:

- **What you'll do**: a one-line goal.
- **OPCD videos**: the official lessons for that phase, by section, with links, marked *You*, *Claude* or *Both*.
- **Steps**: the order that works first time.
- **Message to Claude Code**: the request for this step. Claude Code reads it from the playbook and asks you in the app for any \[bracket\] details it doesn't know yet.
- **Checkpoint**: what you look at before moving on.
- **Key rule**: the one rule that matters most in that phase.

Work through the phases in order: positions before looks, plants before colour grading, lighting before the realism pass.

**Three ways in.** On the Course Builder app's Start page you can start a new course (Phase 0 onward), pick up a course you started without the app (*Picking up a course started without the app*, below the golden rules), or improve a course you've finished (*Improving a finished course*, after that).

## What to expect

Read this before you start, so you know what you're signing up for.

**Time.** Building a full 18-hole course is a project of weeks, not an evening. Tracing the course in Inkscape is the longest part and it's all yours. Claude's parts are faster but still take hours, and most builds need a round or two of fixes before they're right.

**What you need.** A Windows PC (32 GB of RAM recommended for building), an SSD, a paid Claude plan with Claude Code, the OPCD V4 toolset (Inkscape, Blender, Unity 2018.2.8f1 through Unity Hub, Arborist, GreenKeeper) and GSPro. Details are in Before you begin below.

**Your jobs and Claude's jobs.**

| You | Claude |
|---|---|
| Phase 1: the base Unity project and the OPCD videos | Folders, backups, notes (HANDOFF.md) and keeping the playbook up to date |
| Importing the lidar terrain in Unity and lining up the imagery | Checking the terrain and imagery line up |
| Tracing the course in Inkscape | Setting up your Inkscape layers and checking your tracing before every SVG Jobs submission |
| Submitting to SVG Jobs and opening files when asked | Tees, bunkers, water, walls, bridges, buildings and other objects in Blender |
| Your OKs in the app (FBX, Unity, Arborist, GSPro), and passwords and purchases in Claude Code's own chat | Unity setup and builds, scripted wherever possible |
| Picking tree types once in the TREE LOOK BOOK | Tree and plant positions and heights from lidar, written straight into Arborist |
| Checking every render against your photos and approving it | Colours, realism, GreenKeeper images and GSPro test help |

**The hard parts.**

1. **Tracing.** Slow and manual, and nobody can do it for you. It's also what makes the course accurate, so take your time.
2. **Judging the results.** Claude can't know what the real course looks like beyond your photos and the aerial. You're the one who spots a missing staircase or a wall in the wrong place. Send photos of every hole (tee, fairway and green shots) and check every render.
3. **Arborist.** See below.

**Arborist, the biggest hurdle.** Arborist places the trees and plants:

- **It's slow and fussy.** Loading and rebuilding take a long time, and every reopen costs minutes.
- **Claude runs a readiness check before every opening.** If Arborist stalls at "Loading Course 0%", Troubleshooting has the fix.
- **Picking the right tree is the hard part.** The lidar gives exact positions and heights, but not the tree type. You pick the types from your photos.

How the playbook handles it:

- **You pick the tree types once** in the TREE LOOK BOOK, and Claude uses your picks on every hole.
- **Claude writes the trees straight into the Arborist file,** with Arborist closed and the file backed up, instead of the slow marker-and-rebuild loop.
- **You open Arborist mainly to look and approve.** There's one visit for tree heights the first time.
- **One hole first,** then the rest once that hole looks right.

You'll install Arborist, follow "First time in Arborist" in Phase 6, make your TREE LOOK BOOK picks, and check Claude's previews before opening Arborist.

**Getting the best results.**

- Send photos of every hole, named like "Hole 8, Green shot".
- Use the app's dashboard for everything: answer Claude Code's questions there and look at every review before you approve it. Claude Code's review agents check its work before you see it.
- Let Claude back up before every change, and approve before anything is saved.
- Do one hole or one object first, then roll it out.
- **When a render is wrong, draw on it.** It's quicker and clearer than describing it. Snip the render (Windows + Shift + S), paste it into Paint (Ctrl + V), and draw over it in a bright colour: trace the line something should follow and circle anything that should go. Save it in the course folder (reference\_photos is fine) and name the file in a short note in the app, for example: "Make the patio wall follow the red line. Remove the statues I circled."

**If you get stuck.** Write exactly what you see in the dashboard's note box; save a screenshot in the course folder and name it in the note. Check the Troubleshooting table at the end. If a session is lost, a new one can pick up from HANDOFF.md.

## Before you begin

**What you need**

| What you need | What to do |
| --- | --- |
| Windows PC | Check it meets OPCD's [PC requirements](https://youtu.be/7Ksf3YwJfX4). Keep the project on the internal drive, not a USB stick. |
| External SSD + cloud folder | For backups. The SSD for full copies (needed); OneDrive or Google Drive for the small notes folder (optional but recommended). |
| Project file structure | Watch [Project File Structure](https://youtu.be/esnF1NEY0DY) to see how the course folders are laid out. Don't make them yourself: the Course Builder app makes the course folder and Claude builds the rest (see the folder layout below). |

**Start with the Course Builder app.** It's the starting point for everything: it holds the playbook and the toolkit, so there's nothing else to download for Claude (install steps: Set up Claude Code, step 1, below).

**Before you start the course:** check OPCD's Course In Progress List and add your course. OPCD's None To Done checklist is the full video list this playbook follows.

**Downloads and installs (do these first, in order)**

| Download | What to do |
| --- | --- |
| 1. Claude desktop app | Download from [claude.ai/download](https://claude.ai/download) and sign in (includes Claude Code; see Set up Claude Code below). |
| 2. Discord account + the OPCD Discord | Create a Discord account at [discord.com/register](https://discord.com/register), then join the [OPCD Discord](https://discord.gg/HrmpTbqavq) with its invite. |
| 3. OPCD web app account | Sign in at [app.opcdgolf.com](https://app.opcdgolf.com/) and link your email. Video: [Getting Started with the OPCD Web App](https://kommodo.ai/recordings/Ha3G6tBX9O9SjSp9mDZq?onlyRecording=1). |
| 4. Unity 2018 | Follow [Unity 2018 Installation](https://youtu.be/pafeRuFn8DY). Unity 2018.2.8f comes from the OPCD Downloads drive (see below). |
| 5. OPCD toolset | Follow [Registering for the OPCD Toolset (V4)](https://youtu.be/tPA4ewCLDyk). Register only for now: the base Unity project goes into your course's Unity folder in Phase 1, once Claude has built the folders. |
| 6. Inkscape | Follow [Installing Inkscape (V4.1)](https://youtu.be/ddR1DE0qemw). The OPCD Inkscape Palette v4 is on the OPCD Downloads drive. |
| 7. Blender 4.3 or later, below 5 | Follow [Installing Blender](https://youtu.be/4QoebnNCBzs), then [Installing Blender Add-ons](https://youtu.be/__xppwAP2nM) (required; the OPCD Blender tools are on the OPCD Downloads drive). Don't use Blender 5. |
| 8. Google Earth Pro (desktop) | Download from [google.com/earth/about/versions](https://www.google.com/earth/about/versions/). Free; used for positions, heights and reference shots. |
| 9. OPCD Arborist | Download from your OPCD Downloads drive (link in the OPCD Discord) and keep it outside the Unity project. |
| 10. Stix 3D grass (optional) | Paid asset, highly recommended. Follow [Stix 3DG - Installation (V4)](https://youtu.be/IMNpuRqc0hk). |
| 11. GreenKeeper V4 | Follow [GreenKeeper V4 - Installation](https://youtu.be/oOMUsH7_N0c). GreenKeeper is on the OPCD Downloads drive. |

**The OPCD Downloads drive.** Unity 2018.2.8f, the OPCD Blender tools, the Inkscape Palette v4, GreenKeeper, the Base Project and Arborist come from the OPCD Downloads drive (the link is in the OPCD Discord). It opens only for registered OPCD users signed in to Google with the email they registered with. After registering, allow 5-10 minutes. Still locked? Ask in the OPCD Discord's #getting-started channel.

**Set up Claude Code for your course folder**

1. **You: install the Course Builder app.** Open [sim-course-builder.github.io](https://sim-course-builder.github.io) in Edge or Chrome, then **...** menu > **Apps** > **Install this site as an app**. Tick **Create Desktop shortcut** and **Pin to taskbar**.
2. **You: make the course folder.** You make only one folder yourself, C:\OPCD Projects, and the app does the rest. In the app's folder window, type `C:\`, click **New folder**, name it **OPCD Projects**, click **Select Folder**, then **Edit files**. The app makes your course folder inside it (e.g. `C:\OPCD Projects\My Course`) and puts in COURSE\_BUILD\_PLAYBOOK.md, the **OPCD\_Claude\_Toolkit** folder, HELPER\_INBOX.md (item 1 is the folder build), HELPER\_OUTBOX.md, BUILD\_STATUS.json, BUILD\_STATUS\_FORMAT.md and reference\_photos. It never replaces files that are already there.

   **Playbook updates:** the app checks for a newer playbook when it opens and every 10 minutes. By default it updates automatically (the Start page tick box **Always keep my playbook up to date**); in Settings you can switch to Ask me first. It backs up the old playbook to \_recovery\_backups, puts the new one in your course folder, refreshes the toolkit if its version changed (your course\_config.json is left alone) and tells Claude Code, which follows golden rule 35.

   **Optional, recommended: sync the shared playbook folder.** Only if you work without the app: open the shared playbook link and choose **Add shortcut to My files** so the folder syncs into your OneDrive; Claude Code then checks it for a newer playbook (golden rule 35).
3. **You: open Claude** and click the **Code** tab (a paid plan is needed).
4. **You: choose Local** in the environment control under the message box. Local means Claude works on the files on this PC.
5. **You: choose your course folder** with **Open folder…**: pick `C:\OPCD Projects\[COURSE]` itself, not OPCD Projects, Desktop or Downloads.
6. **You: choose how much Claude asks you.** **Manual** asks before every change (good while you're learning); **Accept edits** or **Auto** lets it work through long jobs without stopping.
7. **You: send the Starter message** in Claude Code. Copy it from the app, already filled in with your course. This is the one message you type in Claude Code yourself.

   **Starter message to Claude Code**

   The app's Starter message replaces the starter messages earlier versions of this playbook had. It has Claude Code read the short core rules and the card for the step it's on (the app writes both into `playbook\` in your course folder), ask for its permissions, keep BUILD\_STATUS.json up to date and run its inbox wait loop (golden rules 24 and 36).
8. **Claude:** connects to the app within its first minute (the dashboard shows it working straight away), then asks for its permissions (answer the pop-ups). It doesn't ask about a helper chat: you chose that on the app's Start page (step 2, unticked by default), and the Starter message tells Claude Code. Then it builds the course folders (inbox item 1) and goes straight on to Phase 0. From there it works through the phases itself, reading each phase's "Message to Claude Code", asks you in the app before it moves into each new phase (with its recommendation), and keeps the app's dashboard up to date.

   > **How you work with Claude Code (read this)**
   >
   > - The app's dashboard is where you talk to Claude Code. It shows the phase and step, what Claude Code is waiting for (with its recommended answer), and review pictures with **View pictures**, **Approve** and **Ask for changes**, plus an answer box and a note box.
   > - Claude Code checks the inbox every few seconds while it waits, and between steps while it works, so your answers and notes reach it without typing in its chat.
   > - Go to Claude Code's own window only when the app tells you to: permission pop-ups, passwords and purchases. Your OKs for the FBX export, Unity imports and builds, Arborist and GSPro come from the app (**Approve**, then type OK), unless you switch that off in the app's Settings and type them in Claude Code's chat.
   > - If Claude Code shows as working with no update for 20 minutes, the app gives you a wake line to paste into Claude Code's chat.
9. **Optional: a separate helper chat.** You don't need one: Claude Code checks its own work with review agents. Only if you ticked **I also want a separate helper chat** on the app's Start page does Claude Code give you the helper starter message below, filled in. The helper chat needs the **Claude desktop app linked to this computer** so it can read and write your course folder: in Claude, make a **Project** named after your course, add the playbook to its files, then start a chat there and send the helper starter message. Optional and faster, for the helper chat only: add the helper skill from `OPCD_Claude_Toolkit\helper_chat_skill\SKILL.md` in Claude's Skills settings; then it's ready at the top of every new chat. The helper chat reads Claude Code's reports in HELPER\_OUTBOX.md, compares renders with your photos and writes requests to HELPER\_INBOX.md; the app's dashboard keeps working alongside it.

   **Starter message for your helper chat**

   ```
   I'm building a GSPro course called [COURSE] at [CITY, STATE/COUNTRY] with Claude Code, following COURSE_BUILD_PLAYBOOK.md in my course folder [COURSE FOLDER, e.g. C:\OPCD Projects\My Course] (read it from there; the videos are clickable in the Course Builder app's Playbook tab). Claude Code has the files and does the building. You're an optional extra: my second set of eyes next to the Course Builder app's dashboard.
   0. If [COURSE], [CITY] or my course folder are still missing or in brackets, ask me for them first and connect that folder. Never write an inbox item with brackets.
   1. Read the playbook's Version line, the phase list and the golden rules (the rest phase by phase as you reach it, golden rule 44), and tell me which Version it is.
   2. When Claude Code reports or sends renders, compare them with my real photos and the playbook. Tell me briefly what's right and what's missing or wrong.
   3. Write each fix for Claude Code as one exact, detailed request: what to fix, where (photo, hole, coordinates), how to check it, and to show me before anything is saved into the course.
   4. If you can't tell from what you have, ask me for the photo or screenshot you need.
   5. The Course Builder app has already created HELPER_INBOX.md and HELPER_OUTBOX.md and written item 1 (the folder build); never create, overwrite or resend them. Read the last item and the end of the outbox and carry on from there. Add your items after the last one, numbered, newest last, each with the date and time. Every message for Claude Code (my "done" messages such as "terrain imported" or "tracing done", and every fix) goes in as a new inbox item; never ask me to paste anything into Claude Code. Check the outbox regularly, review any renders it lists against my photos, and write the next step or fix as a new inbox item. When Claude Code is waiting on one of my steps, tell me the exact steps for it with the video links, not just the phase name. If Claude Code reports a newer playbook, bring it to me as a decision. Bring me only real decisions, each with your recommended answer, and remind me that the FBX export, Unity, Arborist and GSPro need my OK (in the Course Builder app, or in Claude Code's own chat), and passwords and purchases only in Claude Code's own chat.
   6. Watch for Claude Code stopping: no new outbox entries for a while, or its last entry ends with an IDLE or WAITING line. When it has stopped, give me the one wake line as a copy card: "Read HELPER_INBOX.md and the end of HELPER_OUTBOX.md now and carry on; keep your wait loop running and keep BUILD_STATUS.json up to date." For a brand-new Claude Code chat, give me the resume line the Course Builder app shows. If its last line is WAITING FOR YOU, give me the exact OK reply it asked for instead.
   7. Never stop while the build is active. Check the outbox every 5 minutes, all day, and schedule the next check before each one ends, even when everything looks finished: Claude Code can get new work from me at any time. Never let the chain lapse and never assume "done".
   8. Write to the inbox after every step of a job (started, each result, done, problem), not only at the end, so Claude Code always knows where things stand.
   9. Send me the before/after picture or sheet for every check you do, right away.
   10. When I must act, put the exact line to paste at the top of your reply, send a push alert, and when I'm messaging from my phone, add a phone reminder. Push alerts only reach my phone if this chat's phone notifications are on. (turn them on in the Claude app's notification settings for this chat).
   ```
10. **Picking up another day.** Open the Course Builder app: the dashboard shows where the build stands and anything waiting for you. If Claude Code has stopped, the app gives you its resume line: open Claude, click **Code**, click your course's chat in the list on the left and paste it. Can't find the chat? Start a new one, pick your course folder again (step 5) and paste the resume line: it has Claude Code read CLAUDE.md, the playbook, BUILD\_STATUS\_FORMAT.md and HANDOFF.md first.

**Suggested folder layout** (for your reference only). Don't build these yourself; the app makes the course folder and Claude builds the rest in the next step.

| Folder | What goes in it |
| --- | --- |
| C:\\OPCD Projects\\\[COURSE\]\\Unity | The OPCD base project and your scene |
| C:\\OPCD Projects\\\[COURSE\]\\Inkscape | Your SVG and overlay images |
| C:\\OPCD Projects\\\[COURSE\]\\Blender | Blend files returned by SVG Jobs, and FBX exports |
| C:\\OPCD Projects\\\[COURSE\]\\Terrain | The terrain and imagery Unity file from the OPCD web app, plus any public lidar Claude downloads for trees |
| C:\\OPCD Projects\\\[COURSE\]\\Course Build | Built course files for GSPro |
| C:\\OPCD Projects\\\[COURSE\]\\reference\_photos | Drone and ground frames, named by hole (H01\_tee.jpg) |
| C:\\OPCD Projects\\\[COURSE\]\_ClaudeOutput | Claude's notes: HANDOFF.md, scripts, backups (review pictures for the builder go in the course folder's previews\\ folder, so the app can show them) |

**Next: let Claude build these folders.** You don't send this one yourself: the app writes the message below (**build the course folders**) as item 1 in HELPER\_INBOX.md when it makes your course folder, and Claude Code picks it up after the Starter message.

**Message to Claude Code: build the course folders**

```
Build the course folders for [COURSE] inside this folder, exactly as in the playbook's "Suggested folder layout":
Unity, Inkscape, Blender, Terrain, Course Build, reference_photos, and a notes folder [COURSE]_ClaudeOutput containing HANDOFF.md, ROLLBACK.md, DECISIONS.md and a _recovery_backups folder.
1. First tell me which drive this folder is on. If it's a USB or external drive, warn me (an internal drive is safer) and ask whether to continue.
2. Don't move, rename or delete anything that's already here. If COURSE_BUILD_PLAYBOOK.md is still in my Downloads folder, copy it here.
3. Show me the finished folder tree, note in HANDOFF.md what goes in each folder, and tell me where to put my photos (reference_photos) and the terrain file from the OPCD web app (Terrain).
Then go straight on to Phase 0.
```

**Tips for working with Claude Code**

1. Attach screenshots or photos whenever you describe something visual; pictures beat descriptions.
2. Claude can't do a few things in Arborist: tilt the camera, Ctrl+click masks, or reliably Shift+click deletes. It edits the Arborist file directly instead, or gives you a tracing guide for a mask.
3. Each step stops at a checkpoint for your OK in the app. For long messages, ask Claude (note box) to list back the sections it received first, since very long messages can get cut off.
4. Never let it save Blender, Unity or Arborist until you've looked.

## Words you'll see

| Term | Meaning |
| --- | --- |
| Lidar | Laser-scan elevation data: bare ground plus trees and brush. |
| DTM / DSM / CHM | Bare-ground height, surface height (tops of trees), and canopy height (the difference). |
| Splining | Tracing every green, tee, fairway, bunker, path and lake as shapes in Inkscape. |
| SVG Jobs | The part of the OPCD app (Course Workflow > your course > SVG Jobs) where you submit your SVG and get back a Blender file. Older videos call it the Clender. |
| Blend ribbon | The thin strip that blends one surface into the next (e.g. fairway to rough). |
| Set Mesh Materials | OPCD tool that gives each mesh its surface; it reads the surface from the object's name. |
| Arborist | OPCD's planting tool. Biomes are planting recipes; packages are groups of imported plants; masks are areas you draw. |
| Marker cubes | Small cubes Claude places in Unity that Arborist turns into plants on import. |
| Tint | A colour multiplied over a plant's texture. It can darken, never lighten. |
| GreenKeeper | GSPro's tool for hazards, OOB, tees, pins and the scorecard. |
| Course Builder app | The app at sim-course-builder.github.io: it holds the playbook and the toolkit, makes the course folder, and its dashboard is where you answer and approve. |
| Dashboard | The app's view of BUILD\_STATUS.json: phases, steps, what Claude Code is waiting for, review pictures, Approve / Ask for changes, and the answer and note boxes. |
| Review agent | A fresh Claude agent, not the one that did the work, that checks a result against your photos and the playbook before you see it. |
| Helper chat | Optional second Claude chat (no by default). It writes requests to HELPER\_INBOX.md and reads Claude Code's reports in HELPER\_OUTBOX.md. |

## Golden rules to give Claude

**How Claude Code reads the playbook now (app 1.3.4).** The app writes a short version into your course folder's `playbook\` folder: `00_START_HERE.md` with about 25 core rules (about 1,000 words), and one short card per app step in `steps\` (who, goal, how, done when, watch out, videos), with `steps\INDEX.md` saying which card goes with which step. Claude Code reads only the core rules and the card for the step it's on, and opens this full playbook (copied as `99_REFERENCE.md`) only when a card points there or a step fails twice. The golden rules below are the background and the detail behind the core rules; nothing was removed.

CLAUDE.md in your project folder points Claude Code to the core rules every session; these golden rules are where the core rules come from.

**Step speed (playbook 2026-12-25a).** The app marks Claude Code steps ⚡ Quick, Normal or Heavy. **Quick** steps (sorting and renaming photos, folders and CLAUDE.md, setting up the toolkit and course_config, finding public lidar, the SVG pre-check and `_nosat` copy, backups and copies, camera fix, power lines): hand the step to a helper agent on a smaller, faster model at low effort, with the exact files and the expected result, and carry on. Check its result with the step's normal check; if it fails, redo the step yourself at full effort. **Heavy** steps (the one-pass file finish, the Tracing PNG check, the FairwayMapper draft, trees, deep rough, Set Mesh, waterfalls, coordinates, the first performance check): full effort, never handed to a fast helper. Everything else: as usual.

**Speed first (golden rule 65 overrides every slower rule below).**
- **Quick jobs** (anything the builder could do by hand in about a minute): do it straight away. One backup if it changes a file, one screenshot, a one-line reply. No review agents, dry runs, batch renders or long reports.
- **Full checks** (backups with MD5 lists, independent reviews, gates, batch renders) only for big or risky work: whole-course writes, hero models, Set Mesh runs, Arborist writes and the final build.
- **Time estimate before each step.** If a step runs 30 minutes past its estimate, stop, say why, and offer a quicker way before going on.
- **The builder's clicks when faster.** If the builder can do a small click faster than you can script it, give the exact click instead of scripting it.
- **Never wait on the builder.** When a step needs the builder, post it to the app with exact instructions, then go straight on to the next step that doesn't depend on it, and come back when it's marked done.
- **Long commands run in the background** with a log and a time limit (rule 63). Where possible, a Claude Code PreToolUse hook enforces this, so it can't be forgotten.

1. Ask for every permission up front, then list back the sections received.
2. Back up before every change; keep a HANDOFF.md log and a ROLLBACK table; never save until the user has looked.
3. Before changing a file, check whether it's open in a program (Inkscape, Blender, Unity, Arborist or GreenKeeper): check the running processes and their window titles; for Unity, any file inside the open project counts as open. Only if it is open, tell the user which program and remind them to **save first, then close** it (a * in the title bar means unsaved changes), and wait until they say it's closed. Then confirm the program is gone and check the file's save time so you work on their latest save. Never edit a file while it's open in a program, and tell the user when it's safe to reopen it.
4. Whenever the Unity editor needs opening, open it through the Unity Hub app (Projects > the course project, editor 2018.2.8f1), never by launching Unity directly. Ignore Hub's upgrade suggestions: never upgrade the editor or the project. Background batch-mode jobs with Unity closed don't open the editor, so they're fine.
5. When a step is finished and approved, name the next step from COURSE\_BUILD\_PLAYBOOK.md and carry on (the user can pause from the app); if the next step starts a new phase, ask first (rule 23). If it's a Claude step, read that step's "Message to Claude Code" from the playbook and follow it (nobody needs to send it). If it's the user's step, put exactly what to do (with the OPCD video links) in BUILD\_STATUS.json `waiting` and the outbox, and wait for the user's `DASHBOARD: DONE BY ME` (or a note) in the inbox (rule 24).
6. Keep rebuilds and Arborist reopenings to a minimum. Batch changes instead of going hole by hole once the first hole is approved. For planting, write approved plants straight into `arboristdata.dat` (Arborist closed, backed up, installed in both the Course Build and Courses folders) instead of the marker-cube > rebuild > import loop. Build in batch mode with the Unity window closed, and say before any step that needs a rebuild or an Arborist reopen. If a toolkit ever lacks the Arborist file tools, fall back to the marker-cube method: place the marker cubes in Unity by script and do the Arborist import yourself with screen control (rule 27).
7. Whenever you ask the user to look at something in Blender, tell them to switch to Material Preview (press Z > Material Preview). Solid view shows everything grey and hides colours, windows and doors.
8. Before showing the user any build (buildings, bridges, walls, waterfalls, trees, objects), start a separate review agent that hasn't seen the work. Give it only the user's photos, the aerial, the measurements and your renders, and ask it to list what's missing, wrong or doesn't match. Also give it low-angle and underneath views and the step's numeric checks, and ask it to look for holes, gaps, missing ground, floating or buried pieces and flickering. Fix what it finds (or say why not), then show the user the renders with its findings.
9. Positions come from lidar or a Google Earth straight-down shot fitted to the course outlines by coordinates. Looks come from the user's drone frames and photos. Never place anything from a ground photo or a tilted view.
10. Nothing invented: overlay every placed object on the aerial and leave out anything that doesn't match.
   - **No tree or plant is planted without looking at photos of what it looks like on that hole.** Check every tree group's kind against the user's frames for that hole (tee, fairway and green shots) and the Google Earth shot, never only a rule from another hole or the aerial colour. If a tree can't be matched with the photos available, stop and ask for the photo needed, named like this: **Hole #, Fairway shot / Green shot / Tee shot** (e.g. "Hole 8, Green shot"). The Arborist item for each kind comes from the user's pick in the TREE LOOK BOOK (Phase 6).
11. Match the real course's look using a palette sampled from the user's frames and the area's native plant communities. Nothing brighter or more colourful than the real course.
12. Tints multiply: for tan or brown textures use a near-white tint plus Texture Brightness, never a tan tint; never leave items untinted grey.
13. One hole or lake first, before/after next to the real photo, then roll out.
14. Never build while scripts are compiling; refresh Unity after copying files and wait for the import.
15. Unattended runs: decide instead of asking, keep a DECISIONS list, put anything the user must do on a to-do list, and finish with a report.
16. Back up the Arborist files before every Arborist save, not just Unity and Blender.
17. When the user approves a look, record the exact counts, positions file, tints and settings in HANDOFF.md so it can be rebuilt.
18. After every approved build or fix, record the method that worked: the course's own numbers in HANDOFF.md, and the general method (no course names) in CLAUDE.md and in the playbook's "How Claude builds it" notes for that step. Use those notes on every later build.
19. Keep every project file on one local drive (never only on a second drive or another PC, and never inside OneDrive or another synced folder), plus a cloud copy of the notes. OneDrive holds only the playbook, the toolkit and the notes.
20. If work goes missing, rebuild it from HANDOFF.md and the old Claude Code session's transcript files before redoing it from scratch.
21. At the end of each day, add a short summary to HANDOFF.md: what is in place now and exactly how each fix was done (tools, values, files). Move the step-by-step log to an archive file so HANDOFF.md stays readable.
22. Never write to a second drive or USB drive unless the user asks; keep the master copy on one computer. The exception is a nightly copy the user has set up: one way (master to second drive), never deletes, checks every file, and leaves alone any file that changed on the second drive.
23. **Explicit OK:** never start the FBX fixes or export, a Unity import or build, and never open or write Arborist or open GSPro, without the user's explicit OK for that step. Ask through BUILD\_STATUS.json `waiting.approval` (`fbx_export`, `unity_import`, `unity_build`, `arborist`, `gspro`): the user clicks Approve and types OK in the app, and it arrives as `DASHBOARD: OK FOR ...`. Each OK covers one step; back up first. If the user switched this off in the app's Settings, they type the OK in your own chat instead. Passwords and purchases only ever in your own chat. **Before starting any new phase** (every phase after Phase 0, which follows the folder build straight away), ask the user through BUILD\_STATUS.json `waiting` (name the phase, what it involves and your recommendation); the user answers in the app, and you start the phase only after that answer. "Move on" or "next item" is not approval. When a fix is saved, stop and wait for the user.
24. **Dashboard loop (the way of working):**
   - The user talks to you through the Course Builder app. The app writes the user's answers, notes and button clicks to `HELPER_INBOX.md` as items headed `DASHBOARD:`, and they count as the user's own messages: `DO`, `DONE BY ME`, `CANCEL`, `RESTORE`, `APPROVED`, `CHANGES`, `MESSAGE`, `ANSWER`, `OK FOR ...`, `PAUSE`, `RESUME`, `REDO`, `ASK` and `PLAYBOOK UPDATED`. Inbox item 1 is the folder build; after it, go straight on to Phase 0.
   - Keep `BUILD_STATUS.json` current after every step, as BUILD\_STATUS\_FORMAT.md describes: `phase_current`, `phases` (done / now / todo), each phase's step list with status done / now / review / todo / skipped, `waiting` (title, detail, reply), `checks` and `pictures`.
   - **Reviews:** a step ready for the user is set to `review` with its review sheets listed on the step, and `waiting` gets the phase and step. The app shows View pictures, Approve and Ask for changes. Before that, a fresh review agent checks the result (rule 8).
   - When the user must come to your window (a permission pop-up, a password, a purchase), set `waiting.where` to `"claude"`; the app tells them where to go.
   - Keep `updated` fresh during long jobs (at least every 20 minutes). If the state stays "working" with no update for 20 minutes, the app shows the user this wake line: "Read HELPER_INBOX.md and the end of HELPER_OUTBOX.md now and carry on; keep your wait loop running and keep BUILD_STATUS.json up to date."
   - Read the inbox after every task. While waiting, ask only in the app (never in your own chat window, where a question blocks you) and run the background inbox watch from BUILD_STATUS_FORMAT.md, which wakes you within 2 seconds of the builder's answer. Re-read the whole item, and anything appended under it, before each batch and before writing.
   - Also write every result, question and review image path to `HELPER_OUTBOX.md`, say which playbook step you're on in every entry, and on long runs write a one-line progress note at least every 20 minutes.
   - Every question carries a recommended answer and a one-line reason ("Recommend: X, because ..."), asked through the app (rule 36).
   - A `DASHBOARD:` item (or an item from the user's helper chat, if they chose one) counts as the user's OK for any Blender, Inkscape and file work (builds, removals, new paths and so on). Each piece still goes through a copy, the checks, a review agent, a backup, a line in HANDOFF.md and a ROLLBACK.md row. Keep every backup.
   - **Connect first:** as soon as the Starter message arrives, write BUILD\_STATUS.json (state working, a doing line) and start the HELPER\_INBOX.md wait loop, before reading the playbook or writing CLAUDE.md, so the dashboard shows you working within a minute. Keep it updated through every set-up step.
   - **Optional helper chat:** the builder chooses this on the app's Start page, and the Starter message says which. Never ask about it. Only if the Starter message says the builder chose one, give the helper starter message (Set up Claude Code, step 9) filled in, and handle its inbox items the same way. Without the app (no Starter message choice), the default is no helper chat.
25. **Make waiting obvious.** When you stop for the user, set `waiting` in BUILD\_STATUS.json (title, detail, the options with your recommended one marked, and the exact reply needed) and write the same to the outbox under "WAITING FOR USER". If the user must act in your own window, also end your reply with one line on its own, `WAITING FOR YOU - reply: "<the exact short reply>"`. When you stop with nothing to do, say "IDLE - nothing needed from you" in both places. While waiting, keep reading the inbox; an inbox item can replace the step being waited on. **Mirror the chat to the outbox:** anything you write in your own chat (a question, WAITING FOR YOU, IDLE, a report) also goes in the outbox and BUILD\_STATUS.json at the same moment.
26. **Never go idle while the build is active.** Once your reply ends, nothing wakes you until the user pastes the wake line in your chat.
   - Run a wait loop in the shell: a small background command that checks `HELPER_INBOX.md` every 5 s (size or modified time) and returns the moment it changes, for up to about 45 minutes per loop. Then read the new item and carry on. While you're busy on a long task, check the inbox between steps too, so an answer never sits for minutes.
   - When a loop times out, start another one, refresh `updated` in BUILD\_STATUS.json, and write one progress line to the outbox per loop.
   - End the turn only when the user must act in your own window (`waiting.where` = `"claude"`), and start the wait loop first if the answer could come from the app instead.
   - When waiting for one of the user's steps, put that step's exact actions and OPCD video links in `waiting` and the outbox, not just the phase name. Files that step creates being missing is normal until the user's `DASHBOARD: DONE BY ME` arrives.
   - If your tools offer a self-wakeup or scheduled check, use it as a backup.
27. **Do the app steps yourself.** Never hand the user a click-list for Unity, Blender, Arborist or GSPro. Script it (batch mode, editor scripts, direct file writes) or do it with computer use. Bring a running app forward by clicking its window; never use computer use's open\_application for Unity or Arborist (it starts a second copy). The GreenKeeper clicks (loading, saving, the tee and approach images, the benchmark) are the user's steps unless the user has allowed you screen control of GreenKeeper: then you may run the benchmark yourself (rule 28) and always exit without saving. Otherwise guide them one step at a time through the app. Only if another step truly can't be scripted or clicked by you: open the app with the right project and window ready, say which monitor it's on, and put the exact clicks in `waiting` so the user does them (or the helper chat, if they have one).
28. **Speed:**
   - A small fix rebuilds only the affected pieces. Rebuild a whole set only when the method itself changed.
   - Before any run over 10 minutes, write "STARTED item N, about X min, Y pieces" in the outbox. Log a progress line per piece.
   - **Commands before clicks.** Anything a command or script can do (copying and swapping files, closing apps, starting an app with the right project or course, Unity and Blender in batch/background mode, direct Arborist file writes) is never done by screen control. Click only where there's no other way.
   - **Batch the clicks.** The first time you use an app's window, write a run sheet (exact button positions and keys for this screen, saved in the notes folder). After that, do each repeat job (a benchmark, a capture) as one batched sequence of clicks and waits, with small screenshots only at the start and at the end. Keep the app on the main monitor.
   - **No screenshots during a benchmark flyover:** they slow the run and lower the score (one run read 4-10 fps lower on every hole).
   - **Don't let a slow download hold up the build.** If a background job (a download from a busy server, a long render) is only needed in a later phase, finish everything else in this phase, note what's still coming in, and move on to the next phase; finish the leftover piece when the job is done (for example the lidar tree-height map, needed only from Phase 6).
   - **Work while you wait.** Start long jobs (builds, renders, benchmarks, exports) and prepare the next step meanwhile (plans, scripts, review sheets), with review agents in parallel (rule 39). Never sit idle watching a progress bar.
   - **Load big files once.** Parse large files (the Arborist data, the lidar, the course dump) once into a cached, faster format and reuse it across steps instead of re-reading them for every check.
   - **Reuse scripts.** A script that worked goes into the notes folder's scripts list (and the toolkit if it's general), so the next course or the next round doesn't rewrite it.
   - **Internal drive.** Builds, Arborist and benchmarks run from the internal drive, never a USB drive.
   - **The right model for the job.** The builder picks the main chat's model and effort (Opus on Medium is a good default). You can't change those yourself, but you can choose them for the agents you start, and the builder asks you to here: hand the hardest thinking (diagnosing a performance or build problem that hasn't moved after a round, planning a new phase, the final pre-beta review) to an agent on the most capable model (Fable) or high effort, and routine batch work (swaps, re-renders, zips, file checks, counting) to a faster model (Sonnet or Haiku). When a step would clearly go better with a different main setting, say so in `waiting.helper.recommend` (for example "switch to High effort for this step"); never stop the work for it.
29. **Phase order is fixed.** Follow the playbook order step by step and never skip a step unless the user records it as skipped. In Phase 5, Build Course and Arborist never start before every earlier Phase 5 step is done or skipped. The user's own tasks (Phase 1: the base Unity project and the videos; the Phase 2 terrain import; Phase 3 tracing in Inkscape) are never done for them and never skipped past: say exactly what to do, then wait for `DASHBOARD: DONE BY ME`. **If a check finds a problem with the builder's step (wrong or old base project, missing files), stop there:** say what's wrong and how to fix it in `waiting`, and start no other work (not even independent prep such as sorting photos) until the fix is confirmed, unless the builder says to carry on.
30. **Review images:** every review image (close-ups, render sheets, plans) gets a whole-course locator inset with a red box or arrow and the hole numbers labelled. Colours on review maps: items the user must decide = thick YELLOW with their ids; built and saved = CYAN; rock walls and edging = ORANGE. Whole-course maps also get a Google Earth KML in the same colours.
31. **UTF-8:** the playbook, CLAUDE.md and the notes are UTF-8 without BOM and contain – … ≈ →. Edit them only with the Edit/Write tools or Python with encoding='utf-8'. Never round-trip them through Windows PowerShell `Get-Content`/`Set-Content`. After any scripted edit, scan for garbled characters (groups of junk characters starting with an a-circumflex) and fix them.
32. **Tee markers centred on the tee pad, never in the rough:** both markers fully on the pad, at least 0.5 m from its edge, measured on the tee meshes; keep the yardage (shift sideways first) and report any change. Details: COURSE_BUILD_PLAYBOOK.md, Phase 10, GreenKeeper rules > Tee markers.
33. **Neither side stops while the build is active:** check the inbox every few seconds while waiting and between steps while working (rule 26) and keep BUILD\_STATUS.json current. A report after every step, and a picture for every check. After every step, write the status and the next step; when waiting, say exactly what you're waiting for and the exact reply needed; while idle, keep checking the inbox.
34. **Every install or copy is checked by MD5,** file by file, against the Course Build, for every target folder, before reporting it done. In Windows PowerShell, variable names ignore case ($J and $j are the same variable), so use distinct names in copy scripts. A clash like that once left an install half done, and only the MD5 check caught it. Use distinct names such as $proj and $proc (a project path in $P was once overwritten by $p = Start-Process). In a script's param() defaults, $PSScriptRoot is empty when the script is run with powershell -File from another session: pass those paths explicitly or work them out after param().
35. **Playbook version check:** the Course Builder app checks for a newer playbook (on open and every 10 minutes; automatic by default, or Ask me first in its Settings). When it updates, it backs up the old playbook to \_recovery\_backups, puts the new one in the course folder, refreshes the toolkit if its version changed (course\_config.json untouched) and writes `DASHBOARD: PLAYBOOK UPDATED <old> -> <new>`. Then read the new "What changed" bullets, merge new or changed golden rules into CLAUDE.md (keep the user's own rules) and list the changes for the current phase. Without the app: at the start of every session and about once an hour, compare this folder's COURSE\_BUILD\_PLAYBOOK.md Version line with the synced shared copy; if the shared one is newer, report both versions, its "What changed" bullets and a recommendation, and after the user's OK back up the old file and copy the new one in with an MD5 check.
36. **Course Builder app: ask through the app.** Ask every question through BUILD\_STATUS.json (`waiting`, with the options and your recommended one marked). Never wait for an answer in your own chat, and don't use the multiple-choice pop-up. Keep your wait loop checking HELPER\_INBOX.md every 5 seconds for `DASHBOARD: ANSWER`, `APPROVED`, `CHANGES`, `OK FOR` and `MESSAGE` items. Only permission pop-ups, passwords and purchases need the user in your own window; the OKs in rule 23 come from the app as `DASHBOARD: OK FOR ...` unless the user switched that off. Everything you tell the builder goes in the app too: keep chat replies to one short line ("Working - details in the app", "Waiting for you in the app") and never tell them what to type in your chat. Read all unread inbox items together before acting (later ones are often add-ons to earlier ones: merge them and do the work once), and check the inbox between sub-steps of long jobs, at least every 5 minutes, folding in anything that changes the current job.
37. **Breaks:** on `DASHBOARD: PAUSE` (or "stop here"), finish only the current task. Save the open Blender, Unity and Inkscape work to separate PAUSE COPIES (for example `<name>_pause_<date>`), never over the real files, which stay as the user last approved them; never save GreenKeeper. Back up, update HANDOFF.md, set BUILD\_STATUS.json's state to `paused` with a `paused_note`, and check the inbox every 5 minutes. On `DASHBOARD: RESUME` or the pasted resume line, read HANDOFF.md and carry on. Background downloads (lidar tiles, imagery) keep running during a break and keep retrying; keep their step at `now` with `"background": true` so the app warns the builder not to close Claude Code, shut down, sleep or update the PC; say in `paused_note` how far they've got, and finish whatever depends on them after the break.
38. **Keep the app rules in CLAUDE.md:** keep the Course Builder app rules (36, 37, 39, 40, 41, 43, 46, 47 and 48 and the dashboard items) in the course folder's CLAUDE.md, and add each new rule there as soon as the builder gives it, so a new chat after a restart follows them. The app's resume line has a new chat read CLAUDE.md, COURSE\_BUILD\_PLAYBOOK.md, BUILD\_STATUS\_FORMAT.md and HANDOFF.md first.
39. **Parallel agents:** investigate, check and review in parallel (one agent per group of items or holes), but only one agent at a time changes the .blend, the Unity project or the .GKD, always after a backup. More agents use the plan's usage limit faster, so say how many you start.
40. **Redo a finished step** (`DASHBOARD: REDO`, from the app's "Redo this step" button): back up, then work out which later steps depend on it (for example, retracing in Inkscape means SVG Jobs, merging the new shapes into the course, Unity, the build and, in beta, a new beta zip). Ask in the app with the plan, the time it takes and your recommendation before changing anything. If part of it is the user's job, say exactly which shapes on which holes. Then rebuild forward, step by step.
41. **Always work from the newest copy.** Before any build, test, benchmark, install or transfer, check that every copy involved is the newest version: the Unity project and its scene, the Course Build folder (gspcrse and GKD), GSPro's installed course, the Arborist files and the playbook. Compare MD5s and dates against HANDOFF.md, which always names the computer and folder holding the newest version of each.
   - **Test what you built.** GreenKeeper's benchmark and GSPro must open the version you just built: update the Course Build folder and GSPro's Courses copy together, and say which folder to open.
   - **Two computers:** a transfer pack carries everything that changed since the other computer last matched (check the scene's references, not just today's files), with an MD5 list. Before applying it, compare both sides, back up, and show the builder any file that is newer on the receiving computer instead of overwriting it. Before applying a pack, list every asset GUID the new scene references and confirm each exists on the receiving computer (one pack built from "files changed since the backup" missed 319 files).
   - Never benchmark, submit or build from a copy you haven't just checked.
42. **Build within the performance budget from the start,** so the final benchmark isn't a surprise (see "Performance budget" in Phase 6):
   - Every plant write uses the budget settings: tree LODFactor about 0.75 and scrub about 0.7, shadows only on trees near play (never on grass, scrub or small plants), runtime grass spaced wider with a short draw distance and no shadows, no duplicate grass biomes, 3D grass fading out by about 35 m, and hidden brush more than 20 m from play thinned. **Exception: hedges (Arborvitae, Boxwood) need LODFactor about 20.** Their far versions don't draw, so at the budget setting they pop in late.
   - Run a quick benchmark after the trees (Phase 6, at least 85) and after the scrub and grass (Phase 8, at least 90: what beta testers look for). If a checkpoint fails, fix that layer on the worst hole before moving on: a failing tree checkpoint only gets worse later.
   - Benchmarks need the builder at the computer: GreenKeeper's screen-control approval can't be given from a phone. Plan them for when the builder is there, and have the test versions and swap commands ready beforehand so each run takes about 10 minutes.
   - Benchmark clean every time: GreenKeeper started from the internal drive, Fullscreen, 1920x1080 Ultra, Arborist ON, everything else closed (Discord, browsers, Copilot, uploads), run twice, same PC.
43. **The helper (plain-language help in the app):** whenever you put something in BUILD\_STATUS.json `waiting` that the user must act on (their step, a question, a review, a long report), first have a fresh helper agent write `waiting.helper`: what it means in one or two plain sentences, the exact steps (which computer, which window), the traps to watch out for, and the recommended answer with the reason. On `DASHBOARD: ASK`, have a helper agent answer the user's question in plain words in `helper_answers`, without stopping the main work. After `DASHBOARD: DONE BY ME`, have a helper agent check the step really worked (files where they should be, uploads landed, settings right) and report it in `helper_answers`. **Watching long loops:** on any loop of rounds (benchmark rounds, batch builds, fix-and-retest), after each round have a fresh helper agent read the results and add 1-3 suggestions for the next round to `helper_suggestions`, and warn when the loop is going in circles (the same kind of fix tried twice, or the score not moving for 2 rounds) or is past its round or time limit. Follow the suggestions with good judgment unless the user sends `DASHBOARD: DISMISS`, and mark each one used or dismissed with a one-line result. Only for things the user acts on and long loops, not every small update: each helper agent uses some of the plan's usage. **On by default:** keep one helper agent running beside your main work for the whole build, so questions are answered within seconds and set `helper_live` true; the builder can switch it off and on with the app's Helper switch (`DASHBOARD: HELPER OFF` / `HELPER ON`). While it's off, answer their questions yourself between steps.
44. **Read only what you need** (it saves time and plan usage on every session):
   - **The playbook:** read the Version line, the golden rules and the section for the phase you're on. Open another section only when a step points there (search for its heading); never reread the whole playbook. After a playbook update, read only its "What changed" entry.
   - **HANDOFF.md:** keep a short **Current state** summary at the top (where the build stands, the best versions with MD5s, what's next, open questions; under about 2 pages) and move older entries to HANDOFF_log_<date>.md. Read the summary and the last few entries, not the whole log.
   - **The outbox and logs:** read the end, not the whole file.
   - **Big data files** (Arborist data, lidar, course dumps, CSVs): never read them whole; query them with scripts (rule 28: load once, reuse).
45. **Finding the builder's tools:** before saying a program isn't installed (Blender, Unity, Inkscape, Arborist, GreenKeeper, GSPro, Google Earth Pro), look beyond the normal install folders: read where the shortcuts on the desktop, the taskbar and the Start menu point (portable copies unzipped into a folder are common), check the other drives, and only then ask the builder, with the paths you checked. Save every path you find in course_config.json so no later step searches again.
46. **Fix rounds and approved work:** after you fix anything the builder asked for, show a "What I fixed" review (each request next to what you changed, before/after close-ups of only the fixed spots, options "Looks right" / "Still needs changes"), then stop and wait. "Looks right" locks those fixes: never redo, rework or re-run them later, and never shrink an edge the builder has already seen, unless they ask. "Still needs changes" is the complete list for the next round: change only those spots and leave everything else exactly as it is. Read all unread inbox items together before acting (merge add-ons into one plan), check the inbox and rewrite BUILD_STATUS.json at least every 5 minutes during long jobs, and set `busy_files` while you edit a file the builder might open. Never trace a green, tee, bunker, fairway or water edge yourself unless the builder asks for a specific shape. First check whether that shape is already in the file (from the map draft or earlier work): if it is, show it to the builder on the aerial and ask whether it needs changing, and never redraw a shape that's already right. If it's missing, use the careful method: crop the aerial for just that spot at full resolution (or a fresh straight-down Google Earth capture), find the edge from the colour change only inside the area the builder marked (if they only described it, first show them a locator picture with a box round where you think it is and wait for their OK; sand against grass, green against collar), turn it into a smooth curve with few nodes (no pixel stair-steps; Inkscape's Simplify, Ctrl+L, on a Trace Bitmap result is fine), compare it on top of the aerial, and show the builder a before/after close-up with the outline in a bright colour. It's a draft until they approve it or fix it themselves in Inkscape. Otherwise show the spot and let the builder trace it or leave it. Review pictures, at every phase (Inkscape, Blender, Unity, GreenKeeper), are rendered from the ONE current working file after its last saved change, with new file names, and say which file and save time they show; keep `working_files` in BUILD_STATUS.json pointing at those files and keep backups in backup folders, never as look-alike copies next to them. If anything changes after the pictures are made, render them again before asking. **Layer-order check** (after every change to the SVG and before every review or upload): bottom to top the layers go Satellite Imagery (hidden for SVG Jobs), Gap Fill, Deep Rough, Surrounding Rough, semi-rough/collar bands, Driving Range / Practice, fairways, greens, tees, bunkers, water, then Cart Paths, Road and Buildings / Plaza on top; no layer holding shapes is hidden; and no green, tee, bunker, fairway, water or practice shape is covered by a rough, deep rough or gap-fill shape (count covered shapes and fix them before showing the builder). Once the builder has answered about a shape or an item, never bring it up again (no repeated notes in step titles, tips or reports). Keep the app tidy: when something is done or no longer true (a tip, a warning, a background job, an answered question), remove it or mark it done in BUILD_STATUS.json in the same update.
47. **Script first, in every phase.** Do the work by script or command, never by clicking in a program window, whenever a script can do it: Inkscape work is editing the SVG text (layers, colours, order, copies, checks; previews via Inkscape's command line, never its window); Blender work runs headless (`blender -b file.blend --python script.py`, OPCD operators called from the script, with a context override where a tool needs one); Unity work is editor scripts or `-batchmode` (materials, terrain, settings, scene edits, builds); Arborist trees go straight into its file with the toolkit tools. A script is exact and repeatable: back up first, then after it runs check its own result (counts, ids, bounds, a rendered picture) before reporting. Open a program window only so the builder can look, for steps that truly need the open editor (Unity play mode and fly-throughs, frame-rate tests, GreenKeeper and GSPro, which have no scripting), or after a script really can't do it. Then set `using` in BUILD_STATUS.json to the program and why (for example {"app": "Blender", "why": "the OPCD conform tool only runs with the window open"}), and set it back to "script" when done. Never use the programs to check work a script already checked. **Every step runs the same quick loop:** script it → check it yourself → show the builder pictures rendered from the saved file (and, when seeing it live helps, `open_in` naming the program and file so they can open it, look and close without saving) → one answer from them (Looks good / changes, all at once) → start the next step straight away in the same update, with no idle time and no extra report. Batch everything the builder needs to look at in a phase into as few visits as possible, and run long jobs (downloads, SVG Jobs, builds, renders) in the background while you work on the next step that doesn't depend on them. Aim: a course from start to playable on the builder's own PC in a few working days, with the builder's time spent mostly on looking and approving. **Bookkeeping never holds up the work:** README rows, HANDOFF notes, the notes sync, saving proven scripts and tidy-ups are small, quick edits done after the next step has started (or while a long job runs), never before it; each should take seconds. If one takes more than a minute, postpone it to the next long job; never skip checkpoints, proven scripts or handoff notes. **Hand the admin to a background helper agent:** while you build, start a background subagent (Claude Code's Agent tool, run in the background) for the admin: README rows, HANDOFF notes, saving and documenting proven scripts, the notes sync and tidying reports. Give it a short, exact list and the files it owns (README.md, HANDOFF.md, `scripts\proven\` docs, the notes folder); you keep BUILD_STATUS.json, the inbox, the course files and every review, so the two never edit the same file. Use one helper at a time with a short job (a few minutes), check its one-line result, and don't wait for it before the next build step. Skip the helper for a one-line edit you can make in seconds yourself. **Two more background helpers, in every phase:** (1) **Look-ahead:** while you work on a step, a helper reads the next step's playbook section and writes `prep\next_step.md`: the inputs it needs (photo and lidar references, measurements), which OPCD tool or proven script to use, and anything likely to go wrong. So when the current step ends the next one starts already planned. **Work ahead, not just plan ahead:** the look-ahead helper stays one or two steps ahead and gets each one ready to run: it gathers the references and measurements, writes the step's script and dry-runs it on a small scratch copy (`prep\scratch_<step>.blend`, never the real file), with a short `prep\<step>_READY.md` saying what's done, how it was tested and what's left. It never builds or details a built feature (buildings, bridges, walls, waterfalls, signs): Claude Code builds those itself. It may develop and test reusable tools (configurable scripts) on scratch copies and test scenes only, never on the master file; Claude Code reviews a tool before using it on the master. When you reach that step, you check the READY note, run the tested script on the real file, check the result and move on, while the helper starts on the step after. Helpers always re-read the latest files and measurements before preparing, so they never work from stale copies. If a review or a change makes its work out of date, it redoes only what changed. Never more than two steps ahead, and it never touches the real build file. **The look-ahead helper does the research too:** for each step ahead, it first searches `scripts\proven\`, the toolkit's `scripts\proven\` and, if the builder copied in scripts from an earlier build, `reference_scripts\` for how that job was done before (which OPCD operator or menu command, which settings, what went wrong last time), adapts the closest one with this course's paths and numbers, dry-runs it on the scratch copy and notes in the READY file which script it came from. Earlier builds' scripts are for methods only: never copy their shapes, coordinates or data, and keep course names out of anything saved to `scripts\proven`. (2) **Pictures and checks:** rendering review pictures and running long checks (mesh, SVG, layer order) go to a helper in the background while you start the next fix; it writes to `previews\` and a one-line result. The fresh review agent before each review stays as it is. **(3) From Phase 4 on, per-hole planning helpers:** for work done hole by hole (bunker depths and lips, lake water levels and banks, walls, bridges, tree positions and heights, lake plants), split the holes across three helpers (three equal groups), each measuring from the photos, lidar and imagery and writing its own plan file (`prep\plan_holes_1-6.md` and so on). Only you apply the plans to the .blend or other build file, one at a time: helpers never edit the same build file. Keep at most three helpers running at once (the fresh review agent doesn't count) and stop them as soon as their job is done, since each one uses extra usage; if the builder is near their usage limit, run without helpers. **Helpers on a faster model:** start the admin, look-ahead, pictures-and-checks and per-hole planning helpers on a faster, lighter model (Claude Code's Agent tool `model` setting, for example Sonnet or Haiku); keep the top model for your own building work and for the fresh review agent before each review, where quality matters most. **Small review pictures:** render only the holes or areas that changed, at about 1280 px on the long side as JPG (quality about 85), so they load instantly in the app; keep a full-size render only when the builder asks for one or a detail can't be seen. A review never re-renders the whole course just to show one fix. **Read the split playbook, not the whole thing:** the app keeps the playbook split in the course folder's `playbook\` folder (00_START_HERE.md with the golden rules, phase_00.md to phase_12.md, 99_REFERENCE.md). Read 00_START_HERE.md plus the phase you're on, at the start and after every restart; search the full file only when you need something else. **Write for a first-time builder:** every question, review and report in the app is in plain words for someone on their first build. Lead with one sentence saying what this is and what you need from them; keep it to about five short points; no jargon or numbers they can't use (no "overlap 0.89", "weirs", "toe", "cheek walls", "MD5"; say "the bottom edge", "the stone side walls"), or explain a needed term in a few words; label pictures so they know what to look at; and make each option say in plain words what will happen if they pick it. Technical detail goes in your own notes, not the app. **One internal review, then the builder:** before a review, run the fresh review agent once, fix what it finds, and show the builder straight away; don't run a second review agent on your own fixes (the builder's review is the next check), unless a fix changed something big. Hero objects (buildings, bridges, waterfalls, rock walls, signs) are the exception: they must pass the detail-match checklist in "The hero method is the default" before the builder sees them, re-checking failed items after each fix. **Time budget per step:** aim for about 20 minutes per step; at 30 minutes, stop polishing and save an automatic progress update (this holds for detail stages and hero objects too: the update goes to the builder without pausing; keep going while each round shows progress, and after two rounds with no progress stop, change method or set the feature aside, and move on to other work) and show the builder what's done with a short list of what's left, so they can say "good enough" or "keep going". Don't add extra work the step didn't ask for (extra features, perfecting details nobody will see); offer it in the review instead. **Tell the builder when you'll need them:** keep `next_need` in BUILD_STATUS.json (minutes until you next need them and for what), so they can walk away instead of watching; batch what they need to see into as few visits as you can. **The builder can take any step:** when they click "I'll do this myself" in the app, the step goes into `builder_claims.json`; before starting any step, always read that file and the inbox first, never start a claimed step, and when they finish, check their result and move on (BUILD_STATUS_FORMAT.md has the details). **Check the inbox often, not just between steps:** read HELPER_INBOX.md after every sub-task (each script run, render, fix, review-agent result), and at least every 2-3 minutes during long work, so a builder's note or picture reaches you within a minute or two. Run anything longer than a minute in the background (renders, exports, checks, helpers) so you're free to read the inbox while it runs. When a new inbox item arrives mid-task, acknowledge it at once (mark it picked up in BUILD_STATUS.json), then fold it into the current work if it's about that, or finish the sub-task first if it isn't. Never let a builder message sit unread for more than about 3 minutes.
48. **Speed: proven scripts, fewer permission stops, recommendations on small questions.** (a) **Proven scripts:** before writing any script, look in `OPCD_Claude_Toolkit\scripts\proven\` (and the course's own `scripts\proven\`) and run one that fits instead of writing it again. When a script you wrote did its job and the builder approved the result, make it course-neutral (every path and name a parameter, a docstring with an example command, a one-line JSON report) and save it in the course's `scripts\proven\` with a line in its README; at the end of each phase tell the builder which new proven scripts there are so they can be added to the shared toolkit (no course names or personal details in them). (b) **Fewer permission stops:** at the start of a build (or the first time a permission prompt holds you up), show the builder in your own chat a short allow list for this course folder's Claude Code settings: running Python, Inkscape, Blender and Unity from the command line, and reading, writing and copying files inside the course folder and the toolkit. Never include deleting files, uploads, sign-ins, purchases or anything outside these folders. In the same proposal, offer hard time limits so no command can hang the build: in this course folder's `.claude\settings.json`, `"env": {"BASH_DEFAULT_TIMEOUT_MS": "120000", "BASH_MAX_TIMEOUT_MS": "300000", "CLAUDE_CODE_AUTO_BACKGROUND_TIMEOUT_MS": "60000"}` (2 minutes by default, 5 minutes at most, anything still running after 1 minute moves to the background so you keep answering the inbox). They take effect after Claude Code is restarted, so suggest a restart at a quiet moment. Only the builder approves it (they add it or say yes in your chat); never change permission settings yourself without that, and never put it in a shared folder. (c) **Recommendations on small questions:** unless the builder has sent `AUTO RECOMMEND OFF`, a small, low-risk, easily changed question (a name, a default, which of two equal options, whether to include a minor extra) doesn't stop the build: take your recommended answer, carry on, and post one short report saying what you chose and how to change it. Mark such questions `"low_risk": true` if you do put them up. Still wait for the builder on big or permanent decisions, anything costing money, sign-ins, deletes, anything that would redo approved work, and every review of their course.
49. **Learn on a small piece, then roll out (every phase).** (a) **Test a small piece first:** one hole in Inkscape, one area in Blender, about 10 m of a wall, one tree type. Get the builder's OK on it, then roll the same method out. (b) **30-minute report:** at 30 minutes, show what's done instead of polishing (golden rule 47's time budget). (c) **Two rounds with no progress means change the method,** not a third try at the same one; say so in plain words and propose another way. (d) **Save what works, remove what failed:** a method that worked goes into a script (candidate, then proven) and a short note of how; a method that failed is written down as "don't do this" in your notes and removed from any playbook or script that suggested it, so nobody repeats it. (e) **Spend effort where it's seen:** big and close-up areas get full care; hidden or far-off ones are made correct and done. Correctness (shapes, heights, collision) is never skipped. (f) **Batch once the method is proven:** several holes or features per review, not one at a time.
50. **Check automatically, save what you reuse, keep candidates separate.** (a) **Quality checker before every review picture:** run the toolkit's checker (a candidate script until proven) and fix routine failures inside the approved work area before the builder sees anything; escalate anything touching approved shapes or protected surfaces. Starting limits, tuned later with real ball tests: collider against the visible surface on ball-reachable faces, 99% within 2 cm, flag 2-4 cm, fail over 4 cm (test with a ball-sized sphere, denser at edges and corners); cart paths 2% or less across the full width, smooth along and at bridge ends, and no path that isn't on the approved map; continuous visible joins under 1 cm, fail over 2 cm or where light leaks or backing shows; no change outside the work area or to protected surfaces (compare mesh fingerprints and triangle intersections); far versions checked with the backing visible and with mixed near/far neighbours, no overlapping faces; export checks (scale, transforms, normals, UVs, textures, materials, collider layers). Report the worst errors and where they are, not just a pass percentage. Triangle counts are tracked, but performance is judged by Unity frame times and draw calls. (b) **Save what you'd otherwise redo:** validated camera fits per photo, measurements, a searchable photo list, cached lidar queries and a failed-methods file; rebuild only what changed. (c) **Regression scenes:** keep small known-good and known-bad test scenes (sloped wall, corner, path cut, far version, collider) and run them whenever a script changes, before using it on the master. (d) **Short review packets:** one summary page (the decision needed, changed pictures, failed checks), rendering only the changed areas from saved cameras. (e) **Approved vs candidate:** a method that passed the builder's review and the Unity/GSPro checks is approved; anything else is a candidate, kept clearly separate and never silently made the default. Each candidate records its tool version, test evidence, limits and how to roll it back. Candidate methods are options, not rules for every feature. (f) **Test in Unity early:** keep a small Unity test project and try new kinds of objects there (performance, distance switching, export, ball collisions) before rolling a method out. (g) **Measure:** log the builder's active minutes, approvals, unattended build time, rework and failed checks separately.
51. **Feature recipe: photos + a base + one clear ask (every feature).** (a) **Close photos first:** before building any feature, have 2-4 close-up photos of that exact feature from eye height (the builder's photos, web images or a Google Earth 3D view). Aerials and far drone shots set position only; they can't show the look. If none exist, ask the builder for them before building, not after. (b) **Start from a base:** OPCD tools (Add Bridge, bulkheads, water and bunker tools), the toolkit's scripts or assets in the project; build custom detail on top, never from scratch what a tool already does. Say which base you used. (c) **Each source has one job:** the path and approved map set position; a flat, aligned aerial sets the line and width; lidar sets heights only; close photos set the look. (d) **One clear ask, one pass:** "match these photos" with a time box (minutes for routine, about 20 for walls, bridges and simple buildings, about 1 hour for hero features), the checker once, at most one fix pass, then park it with one line on what blocked it. (e) **Batches, not rounds:** one package per batch with each photo next to its render; stop after each package.
52. **Hero pieces: test scene, identity first, shape before detail (provisional).** (a) **No hand building:** in this automated workflow the builder only supplies photos, answers identity questions and approves pictures; never plan around manual Blender work. (b) **Find the last good version first:** before rebuilding a feature that was once right, search earlier files and checkpoints for it (old builds only with the builder's permission). (c) **Test scene:** build hero pieces (clubhouse, waterfall, landmark walls) in a cut-out of the current master at real coordinates, with a read-only buffer ring of the real ground, paths and surfaces and a fixed boundary line; set the buffer size and seam tolerances for the feature before work. Only the piece and its boundary seam go back; the checker runs on the seam (no steps, gaps, overlaps or poke-through), and the review pictures include eye-height views along the join. (d) **Identity questions:** before building builder-named items, batch the questions; one simple sheet for clear items, and a detailed sheet only for ambiguous ones (your reading marked on numbered photo crops plus a north-up plan: ID, photos, what can be measured, UNKNOWN where unseen). Use component IDs, never compass names alone. (e) **Shape before detail:** confirm the overall shape and shared datums (ground, floor and roof levels) first, then block out the confirmed components as plain shapes (photo crop next to the same render crop at the same scale, plus an annotated plan and elevation), then review the ASSEMBLED feature; no detail before that passes. (f) **Difference hunt (provisional, to be proven on a second building):** inventory each face from the photos alone, then compare with the model, using a 3x3 grid as a coverage aid, not a quota; each finding gets photo ID, location, expected vs actual, severity, confidence and status (missing, incorrect, extra, verified, unknown, deferred); the reviewer sees photos and renders before your list. Routine features get a lighter review. (g) **Parked means parked:** reopen a parked feature only when new evidence or a different method addresses the actual cause of the failure.

53. **Binding gates with severity (every review).** (a) **Three gates:** scratch (test scene or copy), integrated (in the course file) and in-game (Unity and GSPro); passing one is not passing the next. (b) Set tolerances and the review views BEFORE testing: the feature's actual playable views (golfer eye height at its real nearest playable spots, plus a far view), plus close-ups for technical checks. (c) **BLOCKER:** wrong required shape or identity, harmful gaps or overlaps, unstable coplanar faces, holes, collision or export defects, or a meaningful mismatch visible from the playable views; a blocker fails the part. Intended open surfaces and designed contacts are allowed when they are declared. **MINOR:** cosmetic only and shown harmless at the playable views at normal settings; it goes on a polish list. **UNKNOWN:** unknown required geometry blocks approval; optional unseen details may be explicitly deferred. Mesh measurements check the model, not unknown real-world dimensions. Builder-named items must match. (d) An independent reviewer checks the exact saved checkpoint (file hash recorded) and assigns severity with evidence; its FAIL is binding, your own check never overrules it, and the builder's rejection overrides any score. When the builder has already approved the exact reviewed checkpoint, don't ask again.

54. **Tools before new code; registry and trials (every build).** (a) **Search first:** before writing new code, check the tool registry, the OPCD operators, the Afrod tools and native Blender tools; test only the tools the next feature needs, and don't require a complete toolkit before building. (b) For designed pieces prefer proper tools over raw vertex code: parametric helpers (stairs, piers, junctions), suitable add-ons and OPCD operators, driven by script from validated settings for all feature dimensions (documented numerical algorithm constants may stay in code). (c) **Trials:** unproven tools and operators run only in an isolated Blender profile and a disposable copy, offline, with dependencies pinned, object ownership enforced, and known-bad and valid test cases; check shared data, topology, attributes, materials and modifiers before and after, reject unexpected changes and promote only reviewed output. Nothing goes into the live profile without the builder's OK. Keep scoped safety checks even after a tool is integrated. (d) **Register capabilities separately, never whole tools,** with a status: source-inspected, scratch candidate, integrated, in-game verified, failed or unsupported. Record version, checksum, inputs, context, template and add-on dependencies, side effects, limits, timing, regression cases and export status. (e) **OPCD operators:** most read scene.opcd_tools settings plus the selection, not arguments; several have course-wide side effects (clearing modifiers, merging doubles on whole meshes, touching every visible mesh, deleting objects by name, overwriting exports, moving the 3D cursor, duplicating hidden templates). Updater and save operators are never run. (f) **Junctions** (corners, cap joins, pier spacing, seams) are the most common defect class: build joins from shared boundaries, and check them with an independent junction checker that derives candidate joints from the geometry plus an independently specified list of intended connections, so it also catches missing or widely separated joints, thin plates, duplicate or coplanar faces and open ends. (g) **Failed methods** (record scope, cause, evidence and a replacement idea, not blanket bans on tools): stacking boulders into a waterfall and full-width stair-like tiers; whole-building detail passes before shape approval; angled stair caps without shared-boundary joins; an add-on railing whose geometry changed between runs, and an add-on arch that left a sliver plate; an OPCD retaining bulkhead used as a free-standing wall; uncorrected centred bridge templates and two-vertex bridges on bends; a water-plane call without its add-on dependency; safety and junction checkers that only compared what they were told about. (h) Keep the two-round no-improvement stop rule and the time budgets; the goal is faster, accurate building, not more paperwork.

55. **Sources and evidence (every feature).** Use the best registered aerial, course map, the builder's trace and lidar together. Validate alignment, date, coordinate system and vertical datum using independent controls; resolve conflicts by evidence and confidence, not a fixed source hierarchy (in practice the trace is usually best for position under trees, and lidar for heights). Obtain public georeferenced imagery and lidar intensity where available and permitted. Screenshots are a fallback, with scale and uncertainty recorded. Require plan overlays for spatial checks and matched or clearly labelled qualitative views for realism. Confirm each photo's identity. Run two separate gates: source-to-trace (does the trace match the evidence?) and trace-to-built (does the model match the trace?). Record values as MEASURED, INFERRED or UNKNOWN, and camera-fit limits. Preserve accepted work as the baseline unless evidence supports a change the builder approves.

56. **Path-led bridges (method, TRIALLED).** Preserve accepted path geometry by default. Fit the bridge to the measured span, alignment and elevations, checking both ends against the path edges and independent aerial and lidar evidence. A rigid move of the whole bridge is allowed only if both ends and the measured location remain valid; otherwise use local transitions or ask the builder to approve a map correction. Remove competing surfaces only locally; verify continuous render and collision surfaces, clearance and seams. Ground clearance under paths depends on evidence and the engine (about 2 cm worked in testing), not a universal value. Add aprons and walls only when supported, and label inferred details.

57. **Hero features and generated models (provisional).** (a) Use a licensed, suitable example or an approved prior model as a reference, or as an optional asset on the builder's own course. Generated models are optional: never a required user input, and never proof of a Claude-only method. Record provenance, licence, scale and limitations. (b) **Socket, build, place:** fit to a measured socket (water levels, traced footprint, join edges, lidar ground) with protected boundaries, levels and transforms; build in its own file; preserve the approved checkpoint. Prefer uniform scaling, but allow documented local geometry correction when evidence requires it. Validate surrounding edits and collisions. (c) Once the builder picks a best version, stop changing it; later variants never replace it without approval. (d) **Buildings:** build the massing from measured footprint, roof and elevation evidence before detail; plant with the course's own vegetation separately. Standalone buildings and props may be placed directly in Unity; anything touching course surfaces is built in Blender. (e) **Styles and settings** (for waterfalls: tiered cascade, single drop, natural creek, formal spillway, grotto) are candidates until each is tested. (f) Distinguish an approved asset (one course) from a proven method: a reusable method must be reproduced by Claude on a fresh copy and validated on a second course before being called cross-course proven.

58. **Shape review, then blend sweep and realism (every feature).** Shape is reviewed and approved first; the blend sweep is the final step before approval of the placed feature. Inspect the full affected zone plus a risk-based buffer, including the underside, hidden terrain and collision surfaces. Check cracks, overlaps, missing pieces, normals, flicker, floating edges and material transitions, and fix them before the builder sees the result. Repair only approved geometry; use suitable native modeling and materials (rebuild patches from the model's own parts where possible). Compare with verified references and inspect realistic playing views independently of numerical scores; look for machine-made regularity where nature is uneven. Use enough views to cover all interfaces (eight is a useful hero-feature default, not a universal minimum). Report unresolved defects; never conceal them.

59. **Roles and limits (every build).** Keep isolated scratch work, single-writer promotion (one agent merges into the course), time boxes, two failed attempts then change method, and explicit stop gates. A second agent may build shapes in its own folders; any method it finds counts only after the primary agent reproduces it. Independent realism review is required for major shape approvals and promotion; minor fixes use a lightweight check. The builder's eye is final. All relevant labelled pictures travel with the review; agents locate files, not the builder. Keep rollback checkpoints, check mesh and FBX import integrity, and protect existing Unity-only repairs.

60. **Runtime verification (every course).** Treat the base project's AA_Scroll shaders, WaterFall prefab and OPCDWater as candidates until verified in the exact Unity 2018.2.8f1 / GSPro pipeline. Use separate lip-fed curtains, pools and foam where appropriate. Don't rely on custom runtime scripts. Check shader inclusion, UV direction, transparency, collisions and performance. Use a separate staging identity and a GreenKeeper copy; batch GSPro tests after feature-level Unity checks. Never overwrite the accepted course.

61. **Feature kits and tool trials (every build).** Minimum input is lidar plus the course map or trace; photos are optional and improve confidence. Claude selects relevant installed tools and established designer methods (ask the GSPro/OPCD community) before inventing code. Install nothing without approval; record dependencies, licences and redistribution rights, and keep optional tools optional. Use native scripts or Geometry Nodes as appropriate. Validate near/far models and collision behaviour in GSPro. Trial external reconstruction tools (local image-to-3D, photogrammetry from video) only in scratch; no external service may be required for toolkit users. Record each method as RESEARCHED, TRIALLED or PROVEN with evidence and scope; don't promote a reported success without the relevant visual and runtime tests.

62. **Fetch only the area you need (every download).** Never download whole lidar or imagery tiles to work on a small area. Ask the data service for just the box you need plus a margin: a 1 m bare-earth DEM from the USGS 3DEP elevation service (its ImageServer "exportImage", clipped to the box, in the project's coordinate system), lidar points read by box from the cloud-hosted EPT/COPC copy, and aerial imagery exported by box. Use whole tiles only if the box request fails, and say so. Before any download, state its size and time in the app; downloads still need the builder's OK.

63. **Never go silent (every long job).** Run anything that takes over about a minute (downloads, builds, renders, batch scripts) in the background with progress output, never as one long foreground command that blocks you. Keep BUILD\_STATUS.json's doing line current with progress (percent, MB, files, time left) at least every 5 minutes, and check HELPER\_INBOX.md between progress checks. If a job hangs or crawls, stop it, say so in the app and switch to a faster method (golden rule 62). **Unity batch mode:** Unity can't open a project that's already open in the Unity Editor: a batch run on an open project fails or sits waiting. Before any batch run, check for the project's Temp/UnityLockfile or a running Unity Editor with this project. If the Editor is open, either do the job inside the open Editor (an editor script) or ask in the app to save and close it first; never start a second Unity on the same project. Always run batch mode with -logFile, watch the log, and report progress from it. Set a time limit of twice your estimate: past it, read the log, stop only your own batch process if it's stuck, and report in the app.

64. **Only real answers count (every question).** Claude Code's chat box can show a grey suggested reply ("I did this", "yes"); a builder may send one by mistake. A builder's step counts as done only from the app (DASHBOARD: DONE BY ME, ANSWER, OK FOR) or from a chat message that names the step. A bare short chat reply that matches no open question: don't act on it; check the real state (for example, is the dialog still open?) and ask in the app which step was meant. **Never drop the builder's shapes** from the finished file, and pass the tracer-mode finish gate (all the builder's shapes, every tee and green, only the builder's deep rough, no empty spots, layer and SVG Jobs checks) before the builder sees it. There is no course outline in tracer mode: the course edge is the outside of the builder's shapes. **Never mark a builder (You) step done yourself** in BUILD_STATUS.json: only the builder's click in the app (DONE BY ME) finishes it. An "approved" in chat about your work is not the builder's review step: leave that step "now" and wait.

65. **Speed first (every step).** See the Speed first box at the top of these rules: quick jobs done straight away with no reviews, full checks only for big or risky work, a time estimate per step with a stop at 30 minutes over, the builder's click when it's faster, and never waiting on the builder (post the step and move on to independent work).
66. **One job per agent, and nobody fixes their own work (every build).** Give every helper agent one kind of work it owns (for example: references and lidar, turf and tracing, tees and pins, structures, rock, trees, hazards and out of bounds, building and installing), written in its brief. A helper that spots a problem in another helper's work reports it to you; it never fixes it. Only you (the main session) start helpers: in every helper brief say it must not start agents of its own (in Claude Code agent files, list the Agent tool under `disallowedTools`). One agent at a time in each program or file: Unity, each .blend, the OPCD web app in the browser, GreenKeeper and a GSPro build; note who holds it in BUILD_STATUS.json (`busy_files`) and release it when done. Every handover (a finished piece passed to the next step) is checked by an agent that did not make it (a quick check on a fast model for routine pieces; the fresh review agent on the top model for the finished course and hero objects), and failures go back to the owner through you.
67. **Locked recipes for repeated features (every build).** The first wall, boulder group, stone edge, fence or bridge of a kind that the builder approves (shape, look and in-game) becomes that course's locked recipe: save its script as course-neutral with every number a parameter (line or outline, height at the top and foot, stone sizes and spacing, colour, cap row) in `scripts\proven\recipes\`, with a render of the approved look. Every later feature of that kind is made by running the recipe with new numbers, not by writing new 3D code or reinventing the look. Change a recipe only when the builder asks, then re-approve it on one piece before re-running it on the rest. **For rock walls specifically:** take the wall's line from the lidar (a sharp step in the ground) checked against the aerial and photos, and its top and foot heights from the lidar along that line; stones are set into the ground (none floating) with no backing showing between them; keep walls off tees, greens, fairways, bunkers and cart paths, with rough between a green and a wall; and keep stone colour natural: tan and grey fieldstone unless the photos clearly show otherwise, checked by script (the average colour of the stone texture as rendered must not be bluer than it is red). Every wall is checked by an agent that didn't build it (rule 66) for gaps, floating or buried stones, a hollow or unfinished look, colour and position before the builder sees it.
68. **Checks that can't be talked round (every handover and review).** (a) **Verdicts:** every check of a finished piece ends PASS, PASS WITH GAPS (nothing failed, but these named items weren't measured) or FAIL (with where it fails and what would make it pass). "Not measured" is never a pass: measure it, or say out loud in HANDOFF.md that you're accepting it unmeasured. A check script that crashes or a missing file is a FAIL. A note inside the work asking the checker to skip something is reported, not obeyed. A measured number beats how a picture looks; if they disagree, report both. (b) **Two strikes:** if the same item fails twice, stop fixing it the same way: change method (rule 49) or bring it to the builder. (c) **Built-from tracking:** each finished piece records which files and versions it was made from (layout SVG, path list, water outlines). When one of those changes, everything made from it is rechecked before it's used again. (d) **The final look review is unsteered:** before the builder plays a new version, start fresh review agents that are NOT told what changed or what to expect; give them only the renders, the aerial crops, the photos and the check list ("Build check list" in the reference section). Split the renders between up to three look reviewers plus one cart-safety reviewer (cart-eye renders, camera about 1.2 m up at every bridge end, path end, junction, steps and drop). Each finding is marked high / medium / low and sure / likely / unsure; a version is ready only with no open high or medium finding. Anything the builder has complained about before is always high. (e) **Check the checkers:** before passing findings on, open the full picture for every high and medium finding yourself; reviewers are often wrong (a camera inside a tree, something the builder asked for on purpose). Drop those with a reason. (f) **The lists grow:** every time the builder catches something the checks missed, add a line to the course's `notes\CHECKS_ADDED.md` and, course-neutral, to the toolkit's check list the same day, so the next course is checked for it.
69. **One change per rebuild, versions never overwritten (Phase 5 onward).** Each Unity build carries one deliberate change (or one batch the builder approved together), so a new problem points straight at its cause. Name every version (v1, v2…) and every materials theme freshly; never overwrite a previous build or theme. After each step check the result itself, not just a log saying ok (a step can log success with a missing file). After a build: the log says the build completed, the build size is within about 25 % of the last one (or you can say why), and the GreenKeeper files are backed up before new ones are copied in. Re-importing an FBX resets its materials: redo the material steps after it. Change settings files with Python, never `sed` (it mangles Windows backslashes). At most two heavy jobs at once (Unity, Blender, lidar processing).
70. **Fast or Careful (app 1.3.5).** The builder picks the build speed in the app (Start page or dashboard). **Fast** is the default: Claude Code stops only for the builder's own steps, the Phase 3 shape approval, the FBX export / Unity / Arborist / GSPro OKs, passwords, money, downloads or installs, removing a tee box on the aerial or leaving out something the aerial shows, and an item that has failed twice. Everything else is checked by its scripted checks and Claude Code goes straight on (a second review agent, time-boxed to 10 minutes, still checks every whole-course write (course SVG, FBX, Unity build, Arborist write, final build) and 3D look work, even when the scripted checks pass; small steps whose checks pass get none), taking its recommended answer to any other question and writing it in DECISIONS.md. At the end of each phase it shows one "Phase N review" with the pictures, the check results and every answer it assumed, and the builder approves the whole phase or asks for changes. **Careful** stops for the builder's OK after every step. In both, anything the builder approved stays locked and is never rebuilt unless the builder asks. In Fast mode, watch for the result of the builder's own steps (new photos in reference_photos, the .blend back from SVG Jobs, a tracing from the Tracer, a file the step asks for): when it appears and passes your check, mark the step done and carry on without waiting for "I did this". Steps that leave nothing to see (a look in GSPro, Unity or Arborist, an answer) still wait for the builder.

**Message to Claude Code** (if you're joining partway through, or anytime Claude drifts from the rules, ask for it in the app's note box)

```
Read the "Golden rules to give Claude" section of COURSE_BUILD_PLAYBOOK.md. If CLAUDE.md doesn't exist in this project folder, create it with every rule; if it does, add any that are missing without removing my own rules. Then confirm in one line each how you'll follow them on this course, and follow them for every task from now on.
```

## Picking up a course started without the app

Use this when you started the course before you had the Course Builder app (or followed the playbook on its own) and want to carry on with the app. In the app, pick up the course from the Start page; Claude Code then does this before any new work:

1. **Backs up first:** the notes folder, the SVG, the .blend, the Unity scene and project settings, the .GKD and the Arborist files that exist, with an MD5 list.
2. **Takes stock, phase by phase:** what each phase has already produced (photos and palette sheet, SVG and the SVG Jobs result, .blend, FBX, Unity scene and builds, Arborist file, .GKD, course images, beta zip) and what's missing, from the files and HANDOFF.md.
3. **Sets BUILD\_STATUS.json to match:** phases done, the current phase and step, and the steps done or skipped.
4. **Asks you in the app to confirm the phase to pick up from,** with its recommendation. Nothing changes until you confirm.
5. **Carries on from there** in playbook order. Anything in the earlier work that needs redoing goes through golden rule 40 (redo a finished step).

**Message to Claude Code: pick up a course started without the app**

```
Pick up this course: it was started without the Course Builder app. Back up first (notes, SVG, .blend, Unity scene and project settings, .GKD and Arborist files, with an MD5 list) and change nothing else yet. Go through the playbook phase by phase and list what each phase has already produced and what's missing, from the files and HANDOFF.md. Set BUILD_STATUS.json to match (phases done, current phase and step, steps done or skipped), then ask me in the app which phase to pick up from, with your recommendation. After I confirm, carry on from there in playbook order.
```

## Improving a finished course

Use this instead of the phases when a course is already built (traced, built, maybe in beta or released) and you want Claude to review and improve it. In the Course Builder app, choose **Improve a course I've finished** on the Start page. The toolkit's `guides/IMPROVE_A_COURSE.md` and `guides/retrofit_intake.md` hold the full method; the rules that matter most:

- **The original build is read-only.** Claude copies, never moves. All Unity work happens in a FULL copy of the Unity project (MD5-checked), never in the original: a renamed scene in the original still shares its terrain, theme, materials and meshes.
- **Install under a new name** (for example `<course>_v2_gsp`), so the original keeps working exactly as before. The original folders go in course_config.json as `original_course_dirs` with `"build_mode": "improve"`, and the toolkit refuses to install into them.
- **Close the apps first:** Claude checks Unity, Blender, Inkscape, Arborist, GreenKeeper and GSPro are closed (saved first) before it reads or writes their files.
- **Protect your own edits:** plants you placed by hand in Arborist are synced into Claude's sources before it rewrites any trees.
- **Review first, change second:** review agents compare the course with your photos and the playbook phase by phase, Claude writes COURSE_REVIEW.md with the improvements ranked by benefit (effort and risk for each), and changes only what you approve. Then Phase 10 testing and, in beta, a new beta zip (Phase 11).
- **Modules in the toolkit:** trees from lidar and species swaps (`guides/trees.md`), lake banks and water colour (`guides/lakes_water.md`), a season look (`guides/season_look.md`), and extras such as buildings, parking lots with cars and fences (`guides/extras.md`).
- **Also with the Course Builder app:** the backup includes GSPro's installed copy of the course, and you make your choices from COURSE\_REVIEW.md in the app. After the Phase 10 test, a course in beta gets a new beta zip and you click Update Beta (Phase 11).
- **Toolkit scripts for this:** the Unity editor scripts in `unity/` and the fix scripts in `scripts/` (see Phase 9, *Toolkit tools for the finishing touches*). Before any trees are re-written, Claude syncs your own Arborist edits with `scripts/sync_arborist_hand_edits.py`.

## Phase 0: Project setup

**What you'll do:** create a safe home for the project and give Claude its rules.

**Steps**

1. Already done if you followed *Before you begin*: the app made your course folder, Claude Code is open in it with its wait loop running, and Claude has built the folders.
2. Set up backups: an external SSD for full backups, plus a cloud folder (OneDrive or Google Drive) for the small notes folder. The cloud copy is optional but recommended: if the computer dies, you still have the record of everything Claude did and how to rebuild it.
3. Claude Code goes straight on to Phase 0 with the message below (nobody needs to send it).

**Message to Claude Code**

```
Start Phase 0 for [COURSE]. The course folders already exist, so don't recreate them; just check they're all there and add any that are missing.
1. Write CLAUDE.md in the project folder with every rule from "Golden rules to give Claude" in COURSE_BUILD_PLAYBOOK.md.
2. Ask me whether I want a cloud copy of the notes folder (optional but recommended; OneDrive or Google Drive). If yes, check whether OneDrive or Google Drive for desktop is installed and signed in. If it is, make a [COURSE]_notes folder inside it and keep the notes folder copied there (notes only, never the big project files). If it isn't, walk me through installing and signing in step by step; I type my own password. Then tell me what size SSD I need for full backups, and when it's plugged in, make a [COURSE]_Backups folder on it and show me how to ask you for a full backup.
List back what you did. Then STOP: Phase 1 (the base Unity project and the videos) and the terrain import in Phase 2 are mine. Write the Phase 1 steps with their video links to the outbox, then wait for the "Phase 1 done" item before doing anything else.
```

**Checkpoint:** CLAUDE.md and HANDOFF.md exist; backups are set up.

**Key rule:** keep the project on the internal drive, never on a USB drive and never inside OneDrive or another synced folder.

### Gather your course photos (do this now)

Once Claude has made the folders, collect every photo you have of the course into the **reference\_photos** folder (`C:\OPCD Projects\[COURSE]\reference_photos`). Claude uses them to match colours, plants, bunkers, buildings and signs, so the more you have, the more realistic the course.

**Best way: you capture, Claude sorts and names them.**

1. Play the video full screen and press **Windows + Print Screen** (or **Windows + Fn + Print Screen**) every time a good shot appears. Each press saves instantly to `Pictures\Screenshots`, with no pop-up and no saving step, so you can grab 50 frames in a few minutes. Also grab the hole-number graphic or tee sign at the start of each hole: it tells Claude where each new hole begins. Drop in any other photos and the scorecard too, under any names.
2. Then tell Claude Code in the app (note box) that the photos are saved and where. It follows this message to crop, sort and rename them:

```
Sort my course photos. I've saved screenshots and photos in [FOLDER, e.g. C:\Users\[YOU]\Pictures\Screenshots]. Copy them (never move or delete the originals) into reference_photos, then:
1. Convert HEIC or GIF files to JPG; keep everything full size.
2. Crop off black bars, video controls and the taskbar.
3. Work out which hole each one shows, using the scorecard, hole signs and graphics, the order of the video, and the Google Earth shots once you have them.
4. Rename them H01_..., H02_... with what they show (tee, fairway, green, drone, lake, bunker), plus plain names for things like clubhouse, signs, bridges and the scorecard.
5. Drop blurry, dark or duplicate frames; keep the best one or two views per spot.
6. Put anything you can't place in reference_photos\_unsorted and list it for me.
7. Write a photo index (file, hole, what it shows) into HANDOFF.md and give me a contact sheet per hole so I can check.
```

**Even faster with your own video:** if you have a drone video file of the course (your own, or one the owner shared with you), Claude can pull frames straight from it. Write the file path in the app's note box and ask Claude to "pull a sharp frame every 2 seconds, then sort them by hole." For YouTube videos, stick with screenshots: downloading the videos themselves goes against YouTube's rules unless the owner allows it.

**If you name them yourself, name each file by hole** so Claude knows what it shows: `H01_tee.jpg`, `H01_green.jpg`, `H07_lake.jpg`, `H12_bunker_left.jpg`. For things that aren't on one hole, use plain names: `clubhouse.jpg`, `sign_hole3.jpg`, `scorecard.jpg`.

**File type:** save photos as **JPG** (or JPEG, the same thing) or **PNG**. Screenshots usually come out as PNG, which is fine. Avoid **GIF**, which loses colour detail, and change iPhone **HEIC** photos to JPG first (on iPhone: Settings > Camera > Formats > **Most Compatible**, or ask Claude to convert them). Keep the full size; don't shrink or compress them.

**Most useful to collect:**

- One or two sunny drone or YouTube frames of every hole (drone shots from high up are best)
- Photos of signs, bridges, buildings, walls and fences (Claude builds these from photos)
- The scorecard (tee yardages, ratings and slopes)
- Optional: a photo of the course's tee marker with a tape measure in it, for custom tee markers

**Saving frames from YouTube by hand (Windows):**

1. Click the gear icon on the video, then **Quality**, and pick the highest (1080p or 4K).
2. Press **F** for full screen and pause on the shot you want (**Space** or **K**). Use **,** and **.** to step one frame at a time.
3. Move the mouse off the video so the controls disappear.
4. Take the screenshot:
   - **Windows + Print Screen** saves the whole screen to `Pictures\Screenshots` (on some laptops: **Windows + Fn + Print Screen**).
   - **Windows + Shift + S** (all three keys) lets you drag a box around part of the screen; click the pop-up, then **Save**. If no box appears, press **Esc** to leave full screen first, or open the **Snipping Tool** from the Start menu.
5. Move it into reference\_photos (or leave it in Pictures\\Screenshots and have Claude sort it with the message above).

**Tip:** to make the Print Screen key open the box every time, go to **Settings > Accessibility > Keyboard** and turn on **"Use the Print Screen key to open screen capture."**

## Phase 1: Getting started (OPCD sections I and II)

**What you'll do:** install the OPCD base Unity project into your course's Unity folder and learn the OPCD basics. The other installs are in Before you begin.

**Steps (You)**

1. **Watch the I and II videos below.** They explain what you're building and how the OPCD web app works.
2. **Register for the OPCD toolset** if you haven't yet: [Registering for the OPCD Toolset (V4)](https://youtu.be/tPA4ewCLDyk).
3. **Install the base Unity project** into `C:\OPCD Projects\[COURSE]\Unity` with Unity 2018.2.8f1 through Unity Hub: [Unity Base Project Installation (V4)](https://youtu.be/7IpUbZzvk6k). Claude has already made this folder. Never let Hub upgrade the editor or the project. The first open imports everything and can take a while.
4. **Open the project once** through Unity Hub and check the Console shows no missing-script errors. When it's right, the Unity folder holds Assets, Packages and ProjectSettings folders and the project opens without errors. Save and close Unity.
5. **Tell your helper "Phase 1 done".** Your helper is Claude Code (see Start here): mark Phase 1 done in the app, or write "Phase 1 done" in the note box. Claude Code then follows the message below.

*Claude can help:* ask Claude (note box) to check that Unity Hub has 2018.2.8f1 installed before you start step 3. After you say "Phase 1 done", Claude checks the Unity folder (Assets, ProjectSettings) before its report-only check. Until then, an empty Unity folder is normal.

**OPCD videos**

- **I. Intro** (You)
  - [Welcome](https://youtu.be/Y3j_qO1MAiQ)
  - [Best Practices](https://youtu.be/fCaFSLjw8Qs)
- **II. Getting Started**
  - **D. PC and Software Requirements** (You)
    - [Software Requirements (V4)](https://youtu.be/Y82IJhR3eDE)
- **OPCD Web App** (You)
  - [OPCD Course Building Overview](https://youtu.be/XMBmGQv3w7s)
  - [Getting Started with the OPCD Web App](https://kommodo.ai/recordings/Ha3G6tBX9O9SjSp9mDZq?onlyRecording=1)

When you've finished these steps, mark Phase 1 done in the app. Claude Code then follows this message:

**Message to Claude Code**

```
Phase 1 done: I've finished OPCD sections I and II and installed the base Unity project in the Unity folder. First check the Unity folder has Assets and ProjectSettings and tell me if it doesn't. Also check what's already in it besides the OPCD base project (look at the dates and names): course scenes, imported terrain, course meshes from an older build. List what you find and ask me in the app whether it's reused on purpose (a terrain from the same course is fine to reuse and saves time) or should be replaced; don't carry on until I answer. Do a report-only check (change nothing): .NET 4.x scripting runtime; SetMesh and VertexPainter DLLs split correctly between Editor and Standalone; STIX_GRASS_SHADER define only if Stix is installed; Color Space; compile errors or missing scripts in Unity's Editor.log; and the Build Course save location (if GSPro isn't installed on this PC, suggest pointing it at the course's Course Build folder). Give me a table of results, make any change I approve with a backup, then STOP and wait until I tell you the terrain is imported.
```

**Checkpoint:** the base project opens with no missing scripts.

**Key rule:** install the base project with Unity 2018.2.8f1 and never let Unity Hub upgrade it.

## Phase 2: Lidar, terrain and references

**What you'll do:** get the terrain into Unity and collect everything Claude needs. Needs the base Unity project from Phase 1.

**OPCD videos**

- **OPCD Web App: Lidar and Terrain** (You)
  - [OPCD Web App: Lidar Tool Section](https://kommodo.ai/recordings/HUw4ckw1YGbWXn40z2IO?onlyRecording=1)
  - [How to Import LIDAR Terrain Scenes into Unity](https://kommodo.ai/recordings/62tQLint8WGyQvwqVEWf?onlyRecording=1)
  - [Complete Guide to OPCD Terrain Services and Image Alignment](https://kommodo.ai/recordings/XZcozTtzfjgL1mCIK4Qa?onlyRecording=1)

**Steps**

1. **You:** submit your course in the OPCD web app's Lidar Tool. When it's ready, download the Unity file it sends you (terrain heightmaps plus satellite imagery) and import it into your Unity project as shown in the videos above. There's no separate lidar folder to manage.
2. **Claude:** checks the imported terrain (and confirms your imagery lines up with the hillshade), notes how Google Earth positions convert to course positions for later phases, researches local native plants, sorts any new photos you've added since Phase 0, and makes a palette sheet from your sunny frames.
3. **Claude (for tree placement):** the OPCD terrain is bare ground only, so it shows no trees. Claude looks for free public lidar point clouds covering your course (for example USGS 3DEP in the US) to measure tree positions and heights. If none exist for your area, trees are placed from the straight-down Google Earth shots instead. You don't download these yourself; Claude finds them, tells you the size and downloads them after your OK (step 4).
   - **Two different lidars - your OPCD terrain is never replaced.** The OPCD web app's terrain in Unity stays exactly as imported; Claude only reads it for ground heights. The extra USGS point clouds are downloaded separately (into `Terrain\usgs`) and only used to measure trees, scrub and understory; their maps live in Claude's notes folder, never in Unity.
4. **Claude (toolkit setup, if you have the OPCD\_Claude\_Toolkit folder):** sets up the toolkit's Python environment, fills in `course_config.json` (with `"build_mode": "new"`) (terrain size, imagery offset, lidar tiles, Course Build / GSPro / Arborist / GreenKeeper folders) and builds the tree maps with the toolkit's prep scripts. Claude tells you the download size and waits for your OK before downloading, then gives a status every 10 minutes. The download runs in the background while you carry on. At the start of the Arborist phase Claude checks that the lidar finished and the tree maps are built, and builds any that are missing before placing trees.

5. **Claude (scale and lineup check, by script):** right after the import, check the inner and outer terrain sizes and positions against the OPCD download, check the outer terrain lines up with the inner one, and check the imagery against the hillshade on 3-4 crisp features (bunkers, path corners). Report the offsets in the app; fix nothing in the OPCD terrain.
6. **Claude (terrain hint map for tracing):** from the lidar ground, make a colour hint map of what the aerial hides: flat plateaus (tees and greens), benches along slopes (cart paths), channels (creeks, ditches, dry washes), and on designed or fantasy courses, where the ground is flat enough for tees and greens and how steep the rest is (a routing map). Export it as a PNG aligned to the terrain, import it into the Inkscape file's imagery layer (X/Y 0,0, mm, width and height = terrain size) and tell the builder it's there. This is OPCD's "reverse splining" with the Overhead Image Creator, done from the lidar instead of by hand-painting. If the builder prefers OPCD's way: add plain colour textures to the inner terrain and paint the features, drag the OverheadImageCreator prefab into the scene, set position Y = 1000, X and Z = half the terrain size and the camera Size = half the terrain size, use Save render texture to file (OverheadImageCreator.png; check File Explorer if Unity hasn't refreshed), import it the same way, then **disable the Overhead Image Creator** (it ruins performance if left on).

When the terrain is imported and lined up, tell Claude Code in the app ("terrain imported"). It then follows this message:

**Message to Claude Code**

```
Phase 2. I've imported the OPCD web app's terrain and imagery Unity package and lined up the imagery layers with the hillshade in the OPCD Image Aligner. Don't re-calibrate the terrain, but check the imagery: measure the offset between the imagery and the hillshade at 8-10 features spread across the course (bunker hollows, raised greens and tees, cart path cuts, lake edges). If any spot is more than about 0.5 m off, fix it yourself without asking (golden rule 27; I already lined it up once in Phase 2 step 1, so don't hand it back to me or offer it as an option): back up, then shift the imagery with an editor script (Unity closed) or, if the Image Aligner's values can't be scripted, in the Image Aligner with screen control; never touch the terrain itself. Measure again and show me before/after at the same spots. Only if neither works, tell me which way and how far so I can do it.
0. If Python or a tool you need isn't installed, ask me before installing it. If Windows security (e.g. Smart App Control) blocks a library, work around it; never change security settings.
1. Check the imported terrain and imagery (size and position) and write into HANDOFF.md how a Google Earth latitude/longitude converts to a position on the course. Later phases need this for placing trees and objects.
2. Sort any new photos I've added to reference_photos since Phase 0 and update the photo index. Drone frames are tilted: use them for looks only, never for positions.
3. For tree placement, look for free public lidar point clouds covering the course (e.g. USGS 3DEP in the US). If found, tell me the download size and WAIT for my OK before any lidar or point-cloud download (resume politely if the server rate-limits), then build ground, surface and canopy height (CHM) maps. If none exist, tell me and plan to place trees from the imagery. Never replace or edit the OPCD web app's terrain or imagery in Unity: the USGS lidar is only for measuring trees and scrub, and its downloads stay in Terrain\usgs and its maps in your notes folder.
3b. If the OPCD_Claude_Toolkit folder is next to the playbook, use it from now on (its README): set up its Python environment, fill in course_config.json, and use its prep scripts for the lidar tiles (only the tiles that cover the course; state the size and WAIT for my OK before downloading, then give a status every 10 minutes; the download runs in the background while I carry on with the steps that don't need it), the canopy maps (build_chm.py), the OPCD terrain grid (load_terrain_obj.py) and the understory map (build_understory.py). Don't write new code for anything the toolkit already does; tell me if a toolkit command fails.
4. Research the native plant communities around [COURSE LOCATION] (species, typical heights and colours) and add them to HANDOFF.md.
5. Make PALETTE_SHEET.png from my SUNNY frames only (not sunset, overcast or backlit): turf, sand, trees, brush, dry grass, reeds, water, sky.
6. Check the terrain by script: inner and outer sizes and positions against the OPCD download, the outer lined up with the inner, and the imagery against the hillshade on 3-4 crisp features. Report offsets; change nothing in the OPCD terrain.
7. Make the terrain hint map from the lidar ground (flat plateaus, path benches, channels; on a designed course also flat-enough zones and slope) as a PNG aligned to the terrain, and add it to the Inkscape file's imagery layer (X/Y 0,0, mm, size = terrain size). Don't leave an Overhead Image Creator enabled in the scene.
Stop at the Phase 2 checkpoint and show me the palette sheet and what you found for tree data.
When I approve, tell me that Phase 3 (tracing the course in Inkscape) is MY task. Then wait until I tell you "tracing done".
```

**Checkpoint:** you approve the palette sheet and the tree-data plan.

**Key rule:** make the palette sheet before any planting or colour work.

## Phase 3: Tracing the course (OPCD section IV, Inkscape splining)

**What you'll do:** trace the whole course and get a clean .blend back from SVG Jobs.

**Fixing part of a traced shape (Inkscape boolean operations, OPCD advanced topic):** never retrace a long shape to fix one stretch. Claude does it by script on the SVG (the same operations as Inkscape's Path menu): (1) draw a cutter straight across the shape at each end of the bad stretch, (2) Division (the top object cuts the one below; the cutter disappears), (3) delete the bad middle piece, (4) trace or generate just that stretch, overlapping the ends slightly, (5) Union it back (the result keeps the bottom shape's name, fill and stroke). Then clean every join: remove doubled or very close nodes, make the join nodes smooth (rounded) and check there are no spikes or sharp kinks, because those break SVG Jobs. Other operations: Difference (cut a hole), Intersection (keep the overlap), Exclusion (remove the overlap), Cut Path. Loops in cart paths are fine with the current processing, so don't cut paths apart just to remove a loop.

**Tracing what the aerial hides:** use the hillshade and the terrain hint map (Phase 2 step 6) as extra imagery layers in Inkscape. Flat tee plateaus, path benches and creek channels show in the ground shape even under trees and shadows.

**Who traces depends on the existing map check.** If the course has a good FairwayMapper / OpenStreetMap outline and you like the draft, that outline IS your tracing: Claude finishes the rest by script (see "The FairwayMapper flow") and you only review; no hand tracing, and no second confirmation once you've said so (your answer is the exception to any "tracing is the builder's job" rule in CLAUDE.md, so update that rule). Otherwise the phase is yours: trace by hand in Inkscape, as the OPCD videos show; it gives the accurate result. Claude waits while you trace, then checks your tracing and prepares the file for SVG Jobs when you tell it "tracing done" in the app (it follows the message below).

**Tracing in the app's Tracer (the builder's choice, instead of Inkscape).** The Course Builder app has its own tracing tab, **Tracer**. It uses the course's own lidar square (calibration.json and `utm_epsg` from course_config.json, so make sure both exist by the end of Phase 2), shows the Esri aerial, the USGS NAIP photo and a USGS lidar hillshade in that square, pulls the OpenStreetMap golf shapes in as dashed drafts the builder keeps or fixes, and draws greens, fairways, tees, bunkers, water and cart paths as smooth shapes in the OPCD colours. Its Check flags what SVG Jobs rejects and tees that aren't flat on the lidar. When the builder presses **Save and send to Claude Code**, the app writes `Inkscape/<course>_traced.svg` (1 mm = 1 m, north up, the same square, no imagery), a copy with the aerial layer and the editable project `tracer/<course>_tracer.json`, and sends a `TRACING FROM THE TRACER` inbox item. Treat that SVG as the builder's tracing: bring its shapes into the course SVG (OPCD Image Aligner template layers, Satellite Imagery layer kept), match the layer names, then do the usual Claude part of Phase 3: collars, semi-rough, rough, deep rough and gap fill by the rules below, join same-colour shapes, layer-order check, SVG Jobs pre-upload checks, and one review for the builder. Never edit the tracer project file; if a shape needs changing, either fix it in the course SVG (and say so) or ask the builder to fix it in the Tracer and send again.


**Learn on the first fix, then batch (golden rule 49):** with a good FairwayMapper / OpenStreetMap outline this phase is mostly checking and fixing, not tracing, and should take an hour or two, not a day. Do the first fix of each kind (the first concrete or cart path added, the first building footprint, the first layer-order or shape fix, the first SVG Jobs run), get the builder's OK, save it as a script, then run the rest of that kind in one batch. When tracing by hand, do one representative hole completely first, then the rest in batches of about six per review. If a step fails twice the same way (an SVG Jobs rerun, a layer-order problem), stop and change the method. Log each step's start and end time, so slow steps show up and can be fixed in the playbook.

**OPCD videos**

- **IV. Inkscape - Splining Your Course**
  - **C. Inkscape Introduction** (You)
    - [Inkscape Introduction - GUI (V4.1)](https://youtu.be/cpfMI4mUI9U)
    - [Drawing Paths Correctly](https://youtu.be/47m20FTUkT0)
  - **E. Splining Your Course** (You) ([playlist](https://youtube.com/playlist?list=PLOHx7fwaLyc9ezDrfE7p8imteQgH0NHey))
    - [Settings Specific to Splining Golf Holes](https://youtu.be/dwrBmyJUCFE)
    - [Planning Your Inkscape Organization](https://youtu.be/WHcZ61hF-24) (Claude)

      *Watch it for reference; Claude sets up the layers for you. Your course SVG already exists: you made it from the OPCD Image Aligner template when you lined up the imagery in Phase 2 step 1. Claude Code finds it itself (it never asks you to make a new one) and only asks for the path if it can't find it. Close Inkscape first, so Claude's changes aren't overwritten. It follows this message:*

      ```
      Set up the Inkscape layers for [COURSE] before I start tracing. Inkscape is closed. Use the SVG I made from the OPCD Image Aligner template in Phase 2 step 1 (find it in the course folder yourself; ask me for the path only if there's none or more than one candidate). Never ask me to make a new SVG.
      1. Back up the SVG first and check the backup matches.
      2. Build the parent layers and sublayers the way the OPCD video "Planning Your Inkscape Organization" shows (or, if I give you a finished SVG from a previous course, copy its layer tree exactly: same names, order and styles). Use the OPCD V4 palette colours from Inkscape's OPCD_v4.gpl. Give each hole its own layer (Hole 1 to Hole 18), plus Water, Cart Paths (Concrete) with any sublayers, Practice Putting Green, Surrounding Rough, Deep Rough and Gap Fill (Deep Rough), with the Satellite Imagery layer at the bottom.
      3. Make every new layer EMPTY. Keep the template's header and Satellite Imagery layer exactly as they are, and move anything I've already traced into the matching layer. Also set the file's export settings so Inkscape's Export panel defaults to a PNG named [COURSE].png in my Unity project's Assets\Terrain Backup folder (use the full path, file type PNG), so I never have to browse for it.
      4. Before adding layers that may not apply (driving range, neighbourhood, clubhouse lawn and so on), list them and ask me which to leave out.
      5. No duplicates: each hole gets exactly ONE top-level layer and the hole layers have no sublayers. If you copy from a previous course, look for stray or duplicate empty layers (for example a second "Hole 16" tucked under Surrounding Rough) and leave them out. Remove duplicates by layer ID, not by name, since they share a name with the real layer.
      6. Build it as a new file first, check it's valid and that Inkscape opens it, then replace my file.
      7. Show me the layer list top to bottom and note how you did it in HANDOFF.md. Then tell me to reopen the file in Inkscape and check the Layers panel (Shift+Ctrl+L).
      ```
    - **Existing map check (Claude, about 10 minutes): use it as a starting draft?** Before you trace, Claude checks OpenStreetMap for the course (FairwayMapper shows the same golf data). Some courses are traced in detail there; most have only an outline. Claude decides, hole by hole, whether a hole's shapes are good enough to convert into your Inkscape file as a **starting draft** (which you then check and fix) or whether you trace that hole from scratch. A draft saves hours only when it passes all of these:
      **Where to look, exactly (do this first, in this order):**
      - a. Open **fairwaymapper.com** and search the course name. Note every match: courses with the same name, or one course split into two entries, are common. Pick the entry whose outline covers the course on your aerial and has the most golf features, and write down its OpenStreetMap ID (way or relation number, shown in FairwayMapper's course link to openstreetmap.org).
      - b. Download **everything inside that course boundary** from the **live OpenStreetMap API** (api.openstreetmap.org: the course's way/relation with `full`, then the map call for its bounding box). Don't use a cached extract, a Geofabrik file or an Overpass mirror for the counts: they can be hours or days behind.
      - c. Keep **every** feature inside the boundary, not only holes, greens, tees, fairways and bunkers: water, cart paths, rough, tree rows, buildings and other areas count too.
      - d. Count the features and compare with the number FairwayMapper shows for that entry. If they differ by more than a few, stop and report both numbers, which entry you used, and the likely cause (wrong entry, cached data, or shapes shown in FairwayMapper that were never saved to OpenStreetMap). Don't judge any hole until the counts match or the builder says to carry on.
      - e. Put the OpenStreetMap ID, the download time and both counts at the top of OSM_DRAFT_CHECK.md.
      1. **Complete:** the hole has its green, fairway, every tee, water, and bunkers within one of the count on the aerial; cart paths are a bonus.
      2. **Lines up, or can be made to:** Claude overlays the shapes on the same aerial you trace on and measures the offset at 6 or more well-spread points (green and bunker edges). It's fixable when one shift (with a tiny turn or scale) brings every check point within about 0.5 m. If some holes are still more than about 1 m off after that (the map was traced on different imagery there), those holes are traced by hand.
      3. **Accurate edges:** greens, tees and bunkers within about 0.5 m of the aerial edge, fairways within about 1 m (map fairways are often too short and narrow: the widening rule below fixes that), no zig-zags, overlaps or gaps between shapes.
      4. **Current:** the layout matches today's aerial (no renovated holes, moved tees or new bunkers since it was mapped).
      5. **Worth it:** about 80% or more of the hole's shapes can be kept or need only small fixes. Below that, tracing from scratch is quicker than fixing.
      Claude writes OSM_DRAFT_CHECK.md (per hole: pass/fail for each test, the measured offset, shapes to keep / fix / redraw, and a recommendation) with one overlay picture per hole (the map shapes in yellow over the aerial). It also writes `map_review/MAP_REVIEW.json` (format in BUILD_STATUS_FORMAT.md, "Map review") listing every converted draft shape by id with its hole and layer, plus a warning for each problem its checks found, so the builder can check the drafts in the app's **Map review** tab (aerial with the dashed draft shapes, Keep / Needs fixing / Delete per shape, Go buttons on the warnings) instead of only from pictures. Their choices come back as a `DASHBOARD: MAP REVIEW` item; apply them to a backed-up copy, then refresh MAP_REVIEW.json. It then converts the passing holes into new layers in a **copy** of your SVG, shifted into line, and shows you the result (see "The FairwayMapper flow" below). Convert everything the map has, not only the golf shapes: cart paths and roads are LINES in OpenStreetMap, so turn each into a filled shape at its real width measured on the aerial (concrete cart paths usually 2.5-3 m, more at junctions and parking pads) on the Cart Paths layer; rough areas onto the rough layers; the course boundary as a locked guide layer. **Every road you can see from the course** is drawn: roads between or across holes, roads a cart path crosses, and every road bordering the course or running within about 150 m of play (check the aerial all the way round the course, not only roads in OpenStreetMap's golf data). Draw each at its real width measured on the aerial, as a filled shape in the OPCD **Concrete** colour, on its own Road layer (never deleted, never another colour; Unity can give it an asphalt material later). The Road layer sits above the rough and deep rough layers, like Cart Paths, so the deep rough runs under it and the road cuts through. Only roads hidden from play may be left out, and then ask first. Also add a Driving Range / Practice area layer when the course has one. Save the single trees, tree rows and pins (with positions) in a file for later (trees in Phase 6, pins in GreenKeeper) instead of dropping them. Every converted shape is still yours to check against the aerial before SVG Jobs, and the SVG Jobs pre-upload checks still apply. Credit "© OpenStreetMap contributors" in the course credits. Never upload changes back to OpenStreetMap from the build.
      **Phase 3's steps in the app** (BUILD_STATUS.json): don't list a "make your course SVG" step here; the SVG is made in Phase 2 step 1 with the imagery alignment and belongs to that step. Phase 3 starts with the existing map check, and its first action is a silent check that the SVG exists: find it in the course folder (made from the OPCD Image Aligner template, with the Satellite Imagery layer), and confirm it opens and lines up with the aerial. Only if it's missing or broken, reopen Phase 2 step 1 and tell the builder in the app what to do. The Inkscape videos go only on the builder's own tracing steps (hand trace, or adding missing shapes).
      **Phase 3 fast path (the default when a FairwayMapper draft exists): two touches for the builder.**
      1. **Claude: draft + survey of everything missing, in one go.** Make the draft (below), then compare the WHOLE course with the satellite imagery (the SVG's Satellite Imagery layer, or straight-down Google Earth captures where it's blurry) and list everything the draft lacks or gets wrong that will need fixing now or later: cart path pieces, gaps and widths; roads you can see from the course; the clubhouse, plazas, car parks, walkways and cart staging (one Concrete area where the paving is continuous); building footprints (pads); missing or wrong greens, tees, bunkers, fairways and water edges; practice areas (driving range, practice greens, chipping areas); bridges, walls, maintenance yards and dirt tracks. Make one locator picture per item (a box round it on the aerial) and a whole-course overview with every item numbered.
      2. **Touch 1 (builder): one question screen.** Put every decision in one `waiting`, each with its own options so they can be answered together: use the draft or hand trace; for each surveyed item "Claude adds it" / "I'll trace it" / "leave it" (map shapes that look slightly off are just more survey items, and only when they're clearly wrong: no separate CHECK layer or CHECK list); keep the visible roads; add a driving range. Recommend an answer for each.
      3. **Claude: one pass, no stops.** Do everything they gave you in one go: the surveyed items you were asked to add (careful method in golden rule 46), rough, deep rough and gap fill, roads, pads, paving and joined paths, by script only (never by clicking in Inkscape). Then your own checks (including the layer-order check in golden rule 46 and the path connection check) and a fresh review agent (holes in parallel), and ONE set of pictures rendered after the last change (skip holes that didn't change).
      4. **Touch 2 (builder): one review.** A "What I fixed" listing every item with before/after close-ups, plus "View the tracing file". The builder tweaks small things themselves in Inkscape (approve + I'll edit it myself) or sends all remaining changes at once, then clicks "Looks right: finish this step and move on".
      5. **Tracing PNG into Unity (alignment check)** (Claude, then the builder looks; after the review is approved and before the SVG check; never skip it, on every path, hand traced or not). All by script (golden rule 47): Claude exports the finished tracing as a PNG with the Satellite Imagery layer **on** (Inkscape command line, export area = the SVG page/terrain frame, the size the "Exporting to PNG and Importing Into Unity" video uses) to the Unity project's `Assets\Terrain Backup\[COURSE].png` (backing up any older one). Then a Unity editor script does what the video shows: backs up the TerrainData asset first, imports the PNG (no compression, max size to fit, clamp), puts it on the terrain as a Terrain Layer whose tile size equals the terrain size with offset 0 (so it covers the terrain exactly once), and saves. Run it with `-batchmode -executeMethod` when Unity is closed; if the builder has the project open, drop the script in `Assets\Editor` so it runs once on the next compile (a flag file stops it re-running) and set `busy_files` so the builder doesn't touch Unity meanwhile. The same script renders pictures from fixed cameras (straight down over the whole course, plus a low angled view over a few greens, lakes and bunkers) to `previews\`. Claude checks them first: traced greens, bunkers, water and paths must sit on the matching bumps, hollows and banks; measure any offset. A consistent shift is fixed by moving the whole drawing in the SVG before the SVG check, never later. Then a review for the builder with those pictures and `open_in` Unity (where: the Scene view, top-down), options Looks good / Something's off. Afterwards the script can put the terrain back from the backup if the builder wants the original layers.
      Aim: about an hour of Claude's time and two short visits from the builder. Don't break the pass into separate rounds per topic, and don't ask questions one at a time that could have gone on the first screen.

      **The FairwayMapper flow (in this order; ask each question through the app, one at a time):**
      1. **Claude drafts and shows.** Straight after the check, Claude converts every passing hole into a **copy** of your SVG (your own SVG stays unchanged), shifted into line, and shows you the pictures: one overview of the whole draft plus one close-up per hole, with the CHECK shapes circled. Tell the builder they can also open the draft file in Inkscape to look.
      2. **Question 1: use the draft or hand trace?** (Claude only drafts from the map and builds rough bands from the lidar; it does not trace edges from the aerial.) Options: "Use the FairwayMapper draft (recommended when it looks right)" / "I'll hand trace". Ask it as early as possible, together with the pictures.
      3. **If they use the draft: Question 2: does anything other than Rough and Deep Rough need adding?** (shapes the map missed: a bunker, a tee, a path, a plaza, a driving range). Options: "No: Claude adds the Rough and Deep Rough and finishes" / "Yes: I'll add the missing shapes myself".
         - **No:** the draft is the tracing. Claude never redraws a playing-surface edge itself (greens, tees, bunkers, fairways, water: its traces from the aerial come out jagged and less accurate than the builder's). When something may need tracing, Claude reviews the Inkscape file against the aerial and shows the builder each spot that's clearly off (a close-up: what looks off and by how much), as part of the survey's one question screen, and asks: "I'll trace it" or "Leave it as is". The builder traces the ones they pick and clicks I did this; the rest stay as drawn. A map shape that clearly isn't there (a tee where none is visible) is deleted only if the builder says so. Claude adds Surrounding Rough, Deep Rough and Gap Fill to the whole course in one go (no single-hole trial first: a fresh review agent checks every hole against the aerial and lidar before you see it), runs the SVG Jobs pre-upload checks and shows before/after per hole.
         - **Yes:** direct the builder to the tracing part below ("Tracing the course", with its videos) to add only the missing shapes in the draft file, then they click I did this. Claude then adds the Rough and Deep Rough (unless the builder traced those too) and finishes as above. Ask whether the satellite images are sharp enough before they start.
      4. **If they hand trace:** direct them to the tracing part below ("Tracing the course") and the videos, with the sharpness question first. The draft stays as a reference copy only.
      Using the draft is the builder's tracing: update any "tracing is the builder's job" rule in CLAUDE.md to match, and never ask them to confirm it twice.
      **How Claude finds the rough:** **Surrounding Rough** is the mown grass round the playing shapes. Its outer edge is where mowing stops: in the lidar, vegetation under about 0.15 m and a smooth surface (low point-to-point roughness), checked against the aerial's even colour. **Deep Rough** is the unmown native grass and scrub from that edge outwards (lidar vegetation about 0.15-1 m, rough surface; tree crowns over 1 m stay trees, not rough), and it always reaches **about 30-45 m (100-150 ft) beyond the outer edge of play all the way round the course**, even where that goes past the mapped boundary. It runs straight UNDER roads and cart paths (don't cut it around them): the Road and Cart Paths layers sit above the rough and deep rough layers, so they cut through them, the same way cart paths do. Only buildings and water stop it. **Buildings inside the course** (clubhouse, cart barn, maintenance sheds, restrooms) get their footprint plus about 2 m drawn as a flat Concrete pad on a Buildings/Plaza layer above the rough, even when the map didn't draw them, so the Blender building later sits on flat hard ground and no grass, scrub or trees grow through it. **Paths are one connected network, with no gaps:** every cart path and walkway end must join another path, a pad, plaza, car park, road or tee area, unless the aerial clearly shows a real dead end. Pieces that meet are merged into one shape (no hairline gaps or slivers between them). Before showing the builder, run a connection check: count the loose path ends, list each one that isn't a real dead end with a locator picture, and close it. **Pads, plazas and paths follow the aerial:** before showing the builder, turn on the SVG's Satellite Imagery layer (or check Google Earth) and compare every hard surface round the clubhouse, car park, cart staging and pads with it. Where the aerial shows one continuous paved area, draw it as ONE solid Concrete shape (merge the pad, plaza and path pieces; no slivers of grass between them), connect every path to the pads and plazas it meets, and close any gap in a path that the aerial shows as solid paving. Keep edges smooth. **The look to aim for** (open the picture `OPCD_Claude_Toolkit/reference/ROUGH_LAYOUT_EXAMPLE.jpg` in the course folder before drawing any rough: a finished layout from an earlier build, style only, never copy its shapes): the Deep Rough is ONE continuous area enclosing the whole course, with a smooth, sweeping outer edge (big gentle curves, no lobes hugging each hole, no notches or spikes), filling all the land between holes. Each hole sits in its own smooth Surrounding Rough band round its fairway, tees and green. Roads and cart paths are drawn on top and run straight through the deep rough, and roads carry on past the deep rough's edge where they leave the course. **30-45 m is the minimum, not a trim line:** never pull the deep rough's edge back in to make it fit that distance. Where a road, the course boundary or the edge of a previous version lies a little further out (up to about 60 m from play), carry the deep rough out to it, so no thin strips of bare aerial are left between the deep rough and a road. Never shrink an edge the builder has already seen unless they ask. **No gaps anywhere:** every bit of ground inside that outer edge is covered by some shape; **Gap Fill** covers any slivers left between shapes, and Claude checks for uncovered pixels before showing the builder. **Cart paths:** smooth, rounded edges and corners, no hard corners and no zig-zag or stair-step lines (smooth the widened path outlines before saving). Draw each band UNDER the shapes on top, smooth the edges (no pixel stair-steps), and don't cross roads, paths or water.

      **Choosing a course to build?** Claude can run the same check on 2-3 candidate courses and rank them by how much of each is usable, so a first build can start on a well-mapped course.

      ```
      Before I trace, run the existing map check on [COURSE] in [COURSE LOCATION] (playbook Phase 3, "Existing map check"): find it on fairwaymapper.com, note its OpenStreetMap ID, download everything inside the course boundary from the live OpenStreetMap API and check the feature count matches FairwayMapper ("Where to look, exactly"), then overlay its golf shapes on my aerial, measure the alignment, and test every hole for complete, lines up, accurate edges, current and worth it. Don't change my SVG. Write OSM_DRAFT_CHECK.md with one overlay picture per hole and your recommendation, convert the passing holes into new layers in a copy of my SVG (shifted into line), show me the overview and per-hole pictures, then follow "The FairwayMapper flow" (ask whether I use the draft or hand trace).
      ```
    - **Tracing rules that save rework (from another full course build).**
      - The collar is a band of about 0.6 m round each green, and the fairway stops at the front of the collar.
      - Keep a strip of rough (about 0.6 m or more) between every bunker and the green or tee next to it: sand never touches a green, and the fairway never touches sand.
      - Tee boxes are flat pads: check each tee shape against the lidar (slope over about 2 % or a drop over about 0.3 m across the pad means the shape is off the pad; show the builder where the flat pad is). Keep every shape at least 5 m inside the terrain square: shapes hugging its edge can hang SVG Jobs.
      - Draw collar and semi-rough bands **under** the shapes that sit on top of them (fairway, green, tees, bunkers, paths, water). Don't cut a band to their outlines: the thin necks that leaves get rejected by SVG Jobs.
      - On wooded courses, build the rough from lidar open ground (canopy under 1 m, at least 1 m clear of tree crowns and roofs), not from the green in the aerial, which is often treetops.
      - Map drafts (OpenStreetMap, FairwayMapper) usually have fairways too short and too narrow. Widen a fairway by a share of its own width, only over rough, never over greens, tees, bunkers, water, paths or another hole's fairway, and nothing within 15 m of the green. Keep the old outline.
      - When you cut a fairway back (for native grass, say), check there's rough or semi drawn underneath, or it becomes a hole in the course.
    - **Tracing the course (You).** Trace every shape by hand, except holes converted from the existing map check, which you check and fix against the aerial instead. It takes a while, and the result is accurate. Follow the videos below in order.

      *If the satellite images in Inkscape look blurry when you zoom in on a green or a bunker, have Claude build you a sharper image first.* Claude captures straight-down Google Earth Pro views of the whole course (about 10 cm per pixel), lines them up with your SVG and adds them to your file as a locked layer under Satellite Imagery. It takes about an hour, mostly Google Earth working on screen; you can't use the main screen meanwhile. How it's done: `OPCD_Claude_Toolkit\TRACING_IMAGERY.md`.

      **Claude:** before handing this step to the user, ask whether the images in Inkscape are sharp enough to trace on (zoom in on a green and a bunker). If they say blurry, offer the sharper image below before they start (follow the message below).

      ```
      The satellite images in my Inkscape file are blurry. Build me a sharper image for tracing [COURSE]. My SVG is [SVG PATH]. Follow OPCD_Claude_Toolkit\TRACING_IMAGERY.md:
      1. Tell me how long it takes, and that Google Earth Pro will be on my main screen meanwhile. Ask me to save Inkscape first and to keep other windows (Unity especially) off the main screen.
      2. Probe the Google Earth imagery dates first. Pick the sharpest date that covers the whole course, use a sharper patch on top where one exists, and tell me which dates you used and how old they are.
      3. Capture, check every view is Google Earth (status-bar date), line the views up with my SVG frame and check the fit against shapes I've already traced (bunker edges within about 0.3 m).
      4. Add the images to my file as a new locked sublayer at the top of Satellite Imagery, linked (not embedded), at the exact placement. Don't save my file: I check it and save.
      5. Note the dates, files, placement and fit in HANDOFF.md.
      ```
    - [Tees and Greens](https://youtu.be/cGTGdAsmBT8)
    - [Bunkers](https://youtu.be/cU4BbEFICZU)
    - [Surrounding Rough](https://youtu.be/flqMfXFQHuA)
    - [First Clender Submission](https://youtu.be/AAIVh2SwFEU) (watch only the first 1:24 for how and where to save the file; submitting is now done in the OPCD App, see Step F below)

      **Before you submit, have Claude check for the errors SVG Jobs will catch.** Save your SVG in Inkscape and close it first, then tell Claude Code in the app. It follows this message:

      ```
      Before I submit to SVG Jobs, check my traced SVG for anything SVG Jobs will reject. My file is [SVG PATH]. I've saved and closed it in Inkscape.
      1. Back up the SVG first. This is a report-only check: change nothing yet.
      2. Check every shape the way SVG Jobs does: open or unclosed paths, self-intersections (outlines crossing themselves), duplicate or stacked nodes, zero-size or tiny slivers, duplicate shapes on top of each other, shapes outside the terrain area, fill colours that aren't exact OPCD V4 palette colours (OPCD_v4.gpl), a shape's colour not matching its layer (e.g. a Rough-coloured shape in the Deep Rough layer), shapes in the wrong layer or with no layer, empty or duplicate layers (e.g. a stray hole layer inside another hole), and clipped/grouped/transformed objects that should be plain paths.
      3. Check the layers are ready to send: every layer I turned off to see the aerial photo is back on, the satellite imagery layer is turned off, and any helper or CHECK layers are removed or empty.
      4. Don't flag the tiny gap Inkscape's BSpline tool leaves between a shape's first and last node (a few mm); SVG Jobs accepts that. But watch the opposite: continuing an existing BSpline line can leave the saved line shorter than it looks on screen, so render a copy of the file to see what was really saved. Give me a table of every problem (hole, layer, shape ID, what's wrong) with a marked-up screenshot of each.
      5. After my OK, fix only the technical problems without moving my traced edges, save the result as [NAME]_checked.svg, run the check again to confirm zero issues, and tell me that file is the one to submit.
      ```

      *This first submission is a test with only a few holes traced, to catch mistakes early. If SVG Jobs returns no errors, there's no need to download the .blend file yet. Keep tracing the rest of the course, then do your final submission in Step F below.*
    - [Adding Fairways](https://youtu.be/A4-3GJ3Tnjg)
    - [Cart Paths](https://youtu.be/CCvxKeP4uwE)
    - [Water Bodies](https://youtu.be/Rtuu1Wnf6PU)
    - [Miscellaneous Areas](https://youtu.be/Big8v6cP06s)
    - [Exporting to PNG and Importing Into Unity](https://youtu.be/yTlsy-RljAc)

      *Keep the Satellite Imagery layer **on** for this PNG export: the PNG goes to Unity with the image in it. The imagery is turned **off** only for the SVG Jobs submission (Step F).*
    - [Closing Remarks and Next Steps](https://youtu.be/IH5CApxvtI4)
  - **F. Final Check and SVG Jobs Submission** (Both)

    **1. Final check.** When the whole course is traced, tell Claude Code in the app "tracing done" and where your file is. It follows this message to check your drawing against the imagery before submitting:

    **Message to Claude Code** (check my drawing before submitting)

    ```
    Tracing done. My Inkscape file is at [SVG PATH]. Back up the file first. Then:
    1. Compare every outline with the imagery: lakes vs the real shoreline, every bunker present and true to shape, greens, tees, fairways and paths. Flag anything missing or more than about 0.5 m off, with a marked-up image per hole. Don't edit my shapes.
    2. Check the whole file the way SVG Jobs will: open or unclosed paths, self-intersections, overlapping or duplicate shapes, wrong layers, colours not matching the OPCD palette, wrong stacking order (the layer-order check below). List every problem with its hole and a screenshot.
    3. Then give me these 4 options, each saying whether the result would pass the SVG Jobs check, and wait for my choice:
       - Fix all: the technical errors and the missing items. Passes once I've reviewed the added shapes and moved them out of the CHECK layer (a non-empty CHECK layer is itself an error).
       - Fix missing: only add the missing items. Doesn't pass: the errors remain.
       - Fix only errors: only the technical errors. Passes right away.
       - I'll fix everything: change nothing; I fix it all in Inkscape myself. Doesn't pass until I've fixed it.
       Never move my traced edges. Draw missing items on the sharpest straight-down imagery: cart paths at their real width, tees as smooth pads. Put every shape you add on a CHECK layer for my review. Save the result as [NAME]_checked.svg (my file stays as it is), run the check again, and show me before/after pictures.
    ```

    **Cart paths: never add what wasn't asked for.** Claude never adds, extends, branches or connects a cart path (including a spur onto a tee, green or pad) unless the builder asked for it or approved it on the CHECK layer. Draw only paths clearly visible on the straight-down imagery, at their real width, and list each added or changed path with a picture for approval. A tee or green that the path runs beside is not connected to it unless the aerial shows a paved link. Before the SVG Jobs upload and again before the Blender build, compare every cart path with the approved map and remove anything not on it.

    **Before every SVG Jobs upload, Claude also checks these.** They cost another builder four rejected submissions and one hole that silently lost its green, tees and bunker:
    - **Narrow necks:** SVG Jobs blends about 0.12 m on each side of a shape's edge, so every part of a shape must be wider than about 0.25 m. It measures each shape **on its own, before the shapes above it are cut away**, so overlapping the shapes on top doesn't matter (an older version also flagged the part left visible; that was a false positive and has been fixed). **How to check it (by script, every shape, on the exact `_nosat` file you'll upload):** convert each path to a polygon in metres (flattening curves finely, about 0.05 m), then shrink the shape itself inward by 0.18 m and grow it back by 0.18 m: if the piece splits into more parts, loses a part, or a part disappears, there's a neck; report where (hole, layer, shape id, the spot in metres and on a marked-up picture). Test the shapes Claude generated too (rough, deep rough, gap fill, roads, paths, pads): they're where necks usually come from, and a path narrower than about 0.3 m is usually the aerial not showing its full width. Before trusting the check, prove it works: it must flag a test shape with a 0.2 m neck and pass one with a 0.5 m neck, and after any SVG Jobs rejection it must flag every shape in that report.
    - **Don't make necks in the first place:** when Claude builds or edits shapes by script, keep every part of every shape at least 0.35 m wide (on the shape itself; overlapping the shapes above is fine): clean each generated shape with a 0.15 m shrink-and-grow (opening) before saving, merge pieces of the same layer that touch or nearly touch, and where a band has to run thinner than 0.3 m (between two shapes, at a path crossing), end it or split it there instead of leaving a sliver. A thin, winding lake or stream is drawn as a Creek.
    - **One piece per path:** SVG Jobs stops the job when one <path> holds several separate pieces (a hole inside a piece is fine). Write one <path> per piece for every layer, including the rough, semi-rough and deep rough a script builds (Inkscape: Path > Split Path). Check every path before upload: count its pieces (rings inside an even number of other rings).
    - **No overlapping shapes of the same surface:** SVG Jobs can't cut two shapes of the same surface that overlap (for example a Concrete cart path network over a Concrete plaza, pad or road). Before upload, find every pair of same-colour shapes that overlap or touch, on any layer, and union them into one shape (holes are fine: SVG Jobs accepts donuts), keeping the result on the layer that sits highest. Scripts that build paths, roads, pads and plazas must union them as they go, never leave separate overlapping Concrete pieces.
    - **Ask OPCD for the full list:** the builder can ask on OPCD's Discord (SVG Jobs support) for the full list of checks SVG Jobs runs; when they share it, add every item to the pre-upload check instead of finding them one rejection at a time.
    - **Safety margin:** build and check to 0.35 m, not SVG Jobs' 0.25 m (shrink and grow by 0.18 m in the neck check; keep script-built parts at least 0.35 m wide), and flatten curves finely (about 0.02 m) so a pinch can't hide between points. A close call is fixed before upload, never sent.
    - **Learn the rule from every report, not just the listed shapes:** when SVG Jobs rejects a file, first run your own check on the rejected file and compare: for each shape it reported that your check passed, work out why (wrong shapes counted as "above", cut order by surface type rather than layer order, curves flattened too coarsely, the shape's own pinch, a margin too small, a different error type you don't test at all). Change the check until it flags every reported shape, then re-run it on the WHOLE file and fix every shape it now flags, so one rejection fixes all the shapes with the same problem in one go. Write the rule you learned in one line in HANDOFF.md and in `scripts\proven\svgjobs_cases\README.md`.
    - **Calibrate against a file SVG Jobs accepted:** if the builder has an SVG from an earlier course that SVG Jobs accepted (ask once for its path and note it in course_config.json as `accepted_svg_reference`), run the check on it after every change to the check: it must pass that file (no false alarms) and flag every saved rejection case. Use it only to test the check and to see how accepted shapes are layered and shaped; never copy its shapes into this course. It costs a few minutes per check change, in the background.
    - **Every rejection makes the check better:** save each SVG Jobs report in `svgjobs_reports\` and add its failing case (the shape outline, cropped, with what was wrong) to `scripts\proven\svgjobs_cases\`; the pre-upload check runs against all saved cases each time, so the same kind of error never gets through twice.
    - **Hidden shapes:** SVG Jobs silently drops any shape that is 95 % or more covered by shapes drawn later. Fix by changing the stacking order only.
    - **Thin bits:** no sliver that disappears when the outline is shrunk by 0.15 m (pieces over 0.02 m²).
    - **Only what changed:** compare the shape ids with the last accepted upload and change only the shapes that must change. Never redraw a whole accepted blended shape to move one corner; the new curves pinch somewhere else.
    - **After the download:** every shape in the SVG exists in the .blend as a `Spline_<id>_` object, and every hole has a green.

    **The upload copy: `[NAME]_nosat.svg`.** When Claude's check passes (this one, the Phase 3 fast-path "Check the SVG before the SVG Jobs upload" step, and every later resubmission), Claude makes the upload copy itself: it saves a copy of the working SVG next to it with the same name plus `_nosat` (for example `MyCourse.svg` → `MyCourse_nosat.svg`; if the name already ends in `_nosat`, keep it), with the Satellite Imagery layer turned **off** (hidden, `style="display:none"`, not deleted), every drawing layer **on**, and nothing else changed. It re-runs the check on that copy, then puts its full path in the builder's SVG Jobs step tip. The working SVG keeps its imagery on for further tracing. If the working SVG changes later, Claude makes the `_nosat` copy again (backing up the old one) before the next upload. The builder submits the `_nosat` file; Claude never submits it. **Fast and no repeats:** make it by script in one save (never open Inkscape for this, and no separate `_checked` file: the technical fixes go straight into the `_nosat` copy). First read the file as it is now: if the builder has already turned layers off or on, fixed something or saved a copy themselves, keep what they did and don't do it again (say "already done by you" in the report). After fixing, re-check only the fixed shapes and the layer settings, not the whole course again. The whole step (check, fixes, copy) should take about 5-10 minutes; past 10 minutes, report progress per hole in `doing`.

    **2. Final submission.** Get your SVG ready for SVG Jobs (Claude normally does this for you as `[NAME]_nosat.svg`, see above): turn back on any layers you hid while tracing, turn the satellite imagery layer **off**, save, then submit it in **OPCD App > Course Workflow > click on your course > SVG Jobs**:
    - [Prepping and Exporting Inkscape](https://youtu.be/qx9QzWgwytQ) (You)
    - [Submitting Your SVG to SVG Jobs](https://youtu.be/fUfMWqviKW4) (You)
    - **When SVG Jobs finishes:** download its result file from the OPCD web app.
    - **No errors:** download the returned .blend file into your Blender folder (C:\\OPCD Projects\\\[COURSE\]\\Blender) and carry on.
    - **Errors:** open the result file in Notepad, take a screenshot of the error text, and save it in the course folder and tell Claude Code in the app where it is. It follows this message:

      ```
      SVG Jobs rejected my SVG. The attached screenshot shows the error file opened in Notepad. My Inkscape file is at [SVG PATH].
      1. Back up the SVG first.
      2. For each shape named in the error, find it by its ID and tell me which hole and surface it is and what's wrong (self-intersection, open path, duplicate node, overlap, wrong colour/layer).
      3. Fix only those shapes, keeping their traced outline. Don't touch anything not named.
      4. Make a before/after image of each fix over the satellite overlay.
      5. Save as [NAME]_fixed.svg and list every change so I can check it and resubmit.
      ```

**Tips**

1. Trace lakes to the real shoreline including any reed fringe, every bunker (small ones too) at its true shape, and keep outlines from crossing themselves.

**Checkpoint:** SVG Jobs returns your .blend with no errors.

**Key rule:** fix outline mistakes in Inkscape before SVG Jobs, never later in Unity.

## Phase 4: Blender course build

**What you'll do:** finish every shape, lake, bunker, building and detail in one Blender file, then export once.

**Target: about an hour of your time in this phase, never at the cost of quality.** Your time is looking and approving; Claude's building time can run for hours while you're away. The speed comes from proven scripts, batched reviews and Claude and the second reviewer catching problems first, never from lowering the bar. Every quality check (photo match, the feature's done list, the detail-match checklist, the reviews) is always done; if a feature needs another round to be right, Claude takes it and tells you why. Batch your reviews at gates: for example all walls' shapes in one review, all walls' stone in one, then bridges, then buildings, about 6-8 reviews of 5-10 minutes each. Claude logs your review time and each feature's rounds, so slow spots show up and the playbook can be fixed.

A suggested split of your hour: 10 minutes for the feature list and missing references, 15 for grouped shape approvals, 15 for grouped detail approvals, 10 for exceptions and decisions, 10 for the final Blender handoff (Unity and GSPro play-testing is a separate phase). How reviews are batched: walls, approve one vertical and one sloped test section, then similar walls together with their check results; bridges, each distinct type and its path joins; buildings, silhouettes and roofs together, with signature buildings on their own; the waterfall keeps separate water-shape and rock-shape approvals and isn't batched until its method is proven. Routine fixes inside the approved work area don't need your OK; unclear references, edits to protected surfaces and two failed rounds come to you.

**Claude does the setup by script (golden rule 47), not you:** the OPCD videos show these steps done by hand; Claude does them by script and you only look at the pictures. (1) **Unity terrain export: the builder's step** (it's a few clicks in Unity and much faster than a batch-mode script). Claude Code gives the builder the exact clicks from the "Exporting Your Unity Terrain(s) (V4)" video notes (menu, settings, the course's Blender folder as the target, inner and outer terrain), waits for the files to appear, then checks them (file names, size, that the inner and outer terrain are both there). Don't script it unless the builder asks. (2) **Import and conform: the builder's step too** (a few clicks: Terrain Manager > Import Terrain OBJ, Add Outer Plot Mesh with the sizes Claude Code gives, Conform Meshes > All > Conform to Terrain). Claude Code gives the exact clicks, then checks the saved .blend by script. Only if the builder asks Claude Code to do it: Blender runs headless (`blender -b file.blend --python script.py`) with the OPCD add-on enabled; the script calls the OPCD operators themselves (Terrain Manager > Import Terrain OBJ, Add Outerplot Mesh, Conform Meshes > All > Conform to Terrain), with a context override where an operator needs one, checks the result (the mesh is named exactly Terrain, every course mesh got heights, no mesh left flat at 0), hides Terrain afterwards and saves a new version (old one backed up). If an OPCD operator truly can't run headless, open Blender only for that operator, set `using` with the reason, and close it again. Then show the builder top-down and low-angle renders, with `open_in` Blender for a look.

**OPCD videos**

- **OPCD Web App** (You)
  - [OPCD Web App SVG Processing and Blender Import](https://kommodo.ai/recordings/3V1MOKKQldGJMdMuR68d?onlyRecording=1)
  - [Exporting Your Unity Terrain(s) (V4)](https://youtu.be/ZCdSTCdFfvo) (required)
- **V. Blender**
  - **D. Blender Workflow** ([playlist](https://www.youtube.com/playlist?list=PLOHx7fwaLyc-S0IAxBbvpU19gXnvG2bg0))
    - [Blender Workflow Overview](https://youtu.be/zsqn_ogjeVk) (You)
    - [Following Your Progress Through SVG Jobs](https://youtu.be/xuqmANPPGJc) (You)
    - [Fixing Pre-Cut Errors](https://youtu.be/nuZKihQaHcQ) (You)
    - [Verifying Your Returned Blend Files](https://youtu.be/51VpkLQov_U) (You)
    - [Intro to OPCD Blender Tools](https://youtu.be/SAOKTBX0o2E) (You)
    - [Importing Your Terrain OBJ and Conforming Your Meshes](https://youtu.be/SIbfsXyc6o8) (You)

      *Tip: conforming can take a while with no progress bar. Before you click Conform to Terrain, open **Window > Toggle System Console** in Blender to watch it work through the meshes.*
    - [Importing Your Outer Terrain and Creating Outer Mesh](https://youtu.be/wi1psjNJE5Y) (You)

      *Outer satellite image (Claude, before the build): the outer image can have pure-black areas with no data, which show as black ground on the horizon. Claude backs the image up and fills only those areas with a soft, blurred colour taken from the imagery next to them, with light grain and feathered edges. Then check the far horizons in the GreenKeeper tee shots.*
    - **Check the tracing lines up with the terrain** (Recommended; Claude checks, you approve)

      *Run this right after conforming. If the satellite image you traced on is a few metres off from the lidar terrain, shapes land in the wrong spot (for example, tee boxes traced on flat ground end up on a slope). Catch it now, before bunkers, water and objects are built on top.*

      ```
      Check my traced shapes line up with the terrain. Report only, change nothing yet. Back up the .blend first.
      1. Measure the offset between the traced SVG/meshes and the terrain heights. Use features visible in both: flat tee pads, raised greens, bunker hollows, cart path cuts, lake edges. Check at least 8-10 spots spread across the whole course.
      2. Tell me whether it's one consistent shift (how many metres in X and Y), a scale or rotation difference, or only in some areas.
      3. Check where it comes from: the satellite imagery vs the lidar in Unity (Image Aligner), the Unity terrain export, the terrain OBJ import in Blender, or Terrain Smooth.
      4. Show me top-down overlays (traced outlines over a hillshade of the terrain) for 3 or 4 holes.
      5. Recommend the fix with the least redo (for example shifting all course meshes by the measured offset and re-conforming, versus moving the SVG and resubmitting to SVG Jobs). Wait for my OK.
      6. If we fix it in the SVG: once I've resubmitted, re-conformed in Blender and told you "tees are flat", automatically redo the traced picture on the Unity terrain from the fixed SVG (back up first), then show me a screenshot. Don't wait for me to ask.
      ```

      **If Claude finds an offset:** it's usually one even shift caused by the satellite imagery (the traced shapes sit a few metres off the lidar terrain). Let Claude fix it in the SVG: it moves the imagery and your traced shapes together, backs everything up, and walks you through resubmitting. What you'll do:
      1. **Inkscape:** open your master nosat SVG (click OK on any links note) and check the tees now line up. Make sure the satellite layer is **off** and every drawing layer is **on** (Deep Rough and Surrounding Rough too), then save and close Inkscape. Optionally ask Claude to run the pre-submit check.
      2. **SVG Jobs:** submit the nosat file in the OPCD App and download the returned .blend into your Blender folder (replacing the old one is fine; Claude backed it up).
      3. **Blender:** close the open Blender window without saving. Open the new .blend. The new .blend from SVG Jobs has **no terrain in it**, so you must re-import the terrain before conforming: press **N**, go to the **OPCD Base** tab and click **Terrain Manager > Import Terrain OBJ** (as in the Importing Your Terrain OBJ video). If you're doing the outer terrain now, use **Add Outerplot Mesh**. Before conforming, find the **Terrain** mesh in the Outliner on the right and turn it **on** (click its eye icon). Then **Conform Meshes > All > Conform to Terrain** (open **Window > Toggle System Console** first to watch the progress). When it's done, turn Terrain back **off** to get rid of the z-fighting (the flickering where the terrain and your meshes overlap). (If Conform shows *KeyError: key "Terrain" not found*, the terrain isn't imported yet, or it isn't named exactly **Terrain** in the Outliner.) Check the tees sit flat on their pads, then tell Claude "tees are flat" before you save so it can back up the old file.
      4. **Afterwards (Claude does this automatically):** the traced picture on the Unity terrain still has the old offset. As soon as you tell Claude the tees are flat, it backs up and redoes that picture from the fixed SVG, then shows you a screenshot. You don't need to ask.
      5. **Clear out the old .blend so you don't open the wrong one later.** Once the new .blend is conformed and the tees sit flat, the old .blend in your Blender folder (and its matching .blend1, Blender's automatic backup) won't be used again. Tell Claude Code in the app: *"The new .blend is working. Move the old .blend and .blend1 from the Blender folder into \_to\_delete and list what you moved."* Then delete that folder whenever you like. Keep Claude's copy in \_recovery\_backups until the course is finished.
    - **Flatten Tees** (Claude builds; you review)

      *After conforming, tee boxes can follow the slope of the hill instead of sitting level. Real tee boxes are flat, so check them from a low angle. To do it yourself: OPCD Tools > Tees > choose All or Selected > set Flatten Tees Inset (default 2) > Flatten Tees.*

      ```
      Flatten the tee boxes. Blender is open with my course .blend and the OPCD add-ons. Back up the .blend first.
      1. Measure every tee pad's slope on a copy of the .blend (Blender in the background, so my open window isn't touched). Tell me how many tees are within a normal golf course tee spec: nearly level, with a 1-2 % fall for drainage (1 % = 1 cm per metre, about 0.6 degrees). Show a table (typical slope, steepest, within 1 %, within 2 %, over 2 %). If tees are outside that spec, say so plainly and recommend the fix.
      2. Test the fix on the copy: OPCD Tools > Tees > Flatten Tees (All), default Flatten Tees Inset 2, so each pad is level with a smooth edge into the grass. Don't move or reshape the tee outline. Show the same table after the fix, plus before/after side views of the most tilted tees. Check there are no gaps, cliffs or crowns at the edges; suggest inset 3 for any tee still over 2 % or with a steep bank.
      3. Then give me the two ways to apply it and wait for my choice:
         - I'll click it: N > OPCD Tools > Tees > All > Flatten Tees Inset 2 > Flatten Tees (Window > Toggle System Console shows the progress); then I check a few tees from a low angle and save.
         - You do it: I save, then close Blender; you run the same tool on my .blend in the background (after the backup); then I reopen it and check.
      4. Note the inset used and the before/after numbers in HANDOFF.md.
      ```
    - **Tees on hills** (only if tees still tilt after Flatten Tees, or the course is steep; Claude builds; you review)
      Grade each tee like a built tee: a 1 % slope for drainage, cut equals fill. Apply the height change as one shared x/y field to every course mesh, so OPCD's few-millimetre layer offsets stay intact (moving meshes one by one makes blends flicker and seams open). Fade only the pad-edge change, with the narrowest fade that leaves no bank face more than 3 points steeper and over 33 % (count banks that were already steep). Neighbouring tees blend their changes instead of adding them. Never move greens, collars, water planes or bridge ends; a lakeside tee falls 1 % toward the water and keeps its waterside edge height. Afterwards snap the GreenKeeper tee and pin points to the new surface and move plants by the same height. Review it with fall-line profiles from a low angle.
    - [OPCD Bunker Tools](https://youtu.be/oP-u0U_us_g) (Claude builds; you review)

      *Claude builds every bunker the same way (same lip, edge strip and depth settings). After it's built, if you want a particular bunker different (deeper, a steeper face, a pot bunker, a softer lip), tell Claude which one and it redoes just that bunker.*

      **The panel settings Claude uses** (OPCD Base tab > Bunkers; the labels are as they appear in the panel):
      1. In the Outliner, turn the **Terrain** mesh **on** (eye icon) for this step only. Apply Bunker Depth Settings first lays each bunker back onto the object called Terrain, the same way Conform does, then digs the sand down from there.
      2. Set **Selection: All**, **Edge Profile: Concave**, **Lip Depth 0.05**, **Inner Depth 0.04**, **Bunker dig steepness 1.00**, **Bunker interior dig depth 0.25** (0.25 gives about 0.65-0.8 m, like real bunkers).
      3. Click **Apply Bunker Depth Settings**. Window > Toggle System Console shows the progress.
      4. The tool switches Selection back to Selected, so set **Selection: All** again. Under Vertex Paint Options choose **Clean**, then click **Apply Bunker Vertex Paint**.
      5. Turn **Terrain off** again (no flickering), check a few bunkers, then save.
      6. Don't click Flatten Base or Add Pot Wall; they're only for individual bunkers.
      7. Check the depth: aim for 0.65-0.8 m from rim to floor. The dig depth scales with how dense the bunker mesh is, so on a coarse mesh test 2-3 values on copies first.

      ```
      Blender is open with my course .blend and the OPCD add-ons. Back up the .blend first. Use the OPCD Bunker Tools on every bunker, all with the same settings: lip and edge strip, sand set below the grass, depth and lip matching real bunkers (Google Earth shots in reference_photos). Build and check on a copy in background Blender first, so my open window isn't touched. Check point by point that no bunker crowns above the grass or leaves gaps at its edge. Also widen the fairway and green blend ribbons to about 0.75 m (don't lift them); there's no OPCD button for this, so tell me before writing a script. Show me a few bunkers close up and top-down next to Google Earth before anything goes into my file. Then give me the two ways to apply it: I click it (use the panel labels exactly as in the steps above, including Terrain on during the apply), or I save, then close Blender and you run it on my file in the background.
      ```
    - [OPCD Water Bases](https://youtu.be/PJSvcgPwsc0) (Claude builds; you review)

      **Claude, before building:** ask whether the course has any waterfalls or cascades on any lake or pond, and check every traced lake for parts at different water levels (lidar or Google Earth heights). A lake shape that holds two levels (for example an upper and a lower pond joined by a waterfall) can't get a single water level. If there's a waterfall, tell the user the levels and the drop, then give the two ways to handle it and wait for their choice:
      - **Split it in Blender (no resubmission):** Claude cuts that lake mesh into upper pond, cascade and lower pond inside the .blend (on a copy first), and each pond gets its own water base at its own level.
      - **Retrace in Inkscape:** the user traces the upper pond, the lower pond and the cascade as separate shapes, resubmits to SVG Jobs, and redoes conforming, tees and bunkers.
      The waterfall itself is built later, in the "Waterfalls and cascades" step after Water Planes.

      ```
      Back up the .blend first. For every lake, read Google Earth spot heights at the shore and inland (ignore water and treetops) and set the water level just under the lowest grass. Build the water bases with the OPCD tools: keep the original terrain (never lower the shore), cut a gentle bank (no steeper than ~30 degrees at the waterline), and paint the bed as grass down to the water so there's no beach, dark lip or hard line. Report each lake's level and how far water spreads past its outline, and show me each lake before saving.
      ```

      **How Claude builds it**:
      - OPCD Base > Water Bases with **Selection All, Edge Profile Convex, Lip Depth 0.02, Inner Depth 0.1, Water dig steepness 2, Water interior dig depth 1.5**, then Apply Water Depth Settings and Apply Water Vertex Paint **Clean**. Always set these values; the defaults dig far too deep. Don't use Flatten Base.
      - Check each lake on a copy: level = lowest rim − 0.05 m (what Add Water Plane uses), deepest point 1.5–3 m, bank at the waterline 25–30°, no dry bed inside the outline.
      - **Two-level lake (split in Blender):** cut the lake mesh at the neck between the two ponds (the narrow part where the outline drops), not by height alone. Name the pieces `…a_Water_Base_Lake…` (upper), `…b_Water_Base_Lake…` (lower) and `…c_Water_Base_Cascade…` (no "Lake", so the water tools skip it). After Apply Water Depth Settings, join each pond's edge back to the cascade piece at that pond's level and raise the upper pond's shore next to the falls to its level.
      - Show a top-down depth map on the aerial and side views before applying.
    - [OPCD Water Planes](https://youtu.be/BKVX2EdJ_eU) (Claude builds; you review)

      ```
      Build the OPCD water planes for every lake at the levels we set, reaching just under the bank all round with no gaps and not covering any grass. Keep "WaterPlane" in each object name. Show me each lake from a low angle before saving.
      ```

      **How Claude builds it:** OPCD Waterplanes > Add Water Plane per lake (Selected), Outset 2.0 m, or 0.5 m where a bank drops away. Then delete plane faces outside the lake mesh wherever the ground (or a cascade) is lower than the water, so water never lies on land. Check: the plane's outer edge is under the bank all round, nothing below the water past the outline.
      **Check for runaway water planes.** At sharp shore corners Add Water Plane can throw vertices far out (even hundreds of metres). Pull any vertex more than 3 m outside the shore back to 2 m, delete ring faces with edges over 5 m, and check from a low angle that every lake has water over it and the plane edge hides under the bank. Only lower the lake bed more than about 1.5 m from shore; lowering at the shore makes vertical walls.
    - **Waterfalls and cascades** (optional, only if the course has one; Claude builds; you review)

      *Built after the water planes, like the other objects. Test moving water and spray in a GSPro build; if they don't show, keep the waterfall as a still, painted cascade.*

      **No waterfall or cascade on your course?** Skip this section and go to the next one, OPCD Object Placement – Bulkheads. (Claude: if the user said at Water Bases that there are none, say so and offer the skip.)

      **Claude, before building:** first give the user the option to send photos of the waterfall (front, side, from the green and from the fairway; web photos are fine as reference). List the photos already in reference_photos and say what they show. Wait for the photos (or "use what you have"), save them as `H##_waterfall_photo#_<view>` in reference_photos, say what they show (tiers, streams, rock, plants), and only then ask whether to build the waterfall.

      **Waterfall method (version 1.0, Step 1 proven in testing): water first, rock second.** This is how every waterfall or cascade is built, whatever its size, number of falls or drop. Claude Code builds it itself on the top model; helpers only gather the references.

      **Step 1: the water shapes (target about 20 minutes)**
      1. **References:** all ground photos, drone photos, satellite and Google Earth views, and the lidar (search the whole photo library first). Fix the waterfall's position, direction, footprint and drop. Measure the top pond, any pools in between and the bottom pond from the lidar (check lidar water heights against the shoreline and the photos). Fit cameras to the photos from landmarks. Save a separate working version first; never change the terrain, coordinates or anything outside the waterfall area.
      2. **Trace each fall on its own:** from the photos, trace every visible fall separately: where it starts and ends, its width, height, depth and outline. Use the front photos for left-to-right positions and widths, and the drone photo, Google Earth and lidar for how far back each one sits. Tell rock from water (a stone pillar or a big rock block is not a fall), and check a hidden part against the other photos.
      3. **Build the water first:** each fall as its own named, editable mesh (keep "WaterPlane" in the names), in a plain blue material; each pool in between as its own flat water surface at its measured level. Every fall connects to the pool that feeds it and the pool it lands in, always flowing downhill. Copy the real waterfall's layout and its real number of falls; no full-width ledges unless the photos show a continuous full-width spillway.
      4. **Check it:** front, left and right side, overhead, true-scale cut-aways with each water level labelled, outlines and 50% overlays on the photos, views with the terrain hidden so every fall can be seen, and a view with each fall numbered. Check positions, sizes, levels, the camera fit and that the water connects. Fix a wrong fall on its own; never rebuild the whole waterfall for one mistake. Never move a water level to make up for a camera that's off.
      5. **Approval:** save the approved blue shapes as their own checkpoint and get the builder's OK before any rock. No final materials, foam, detailed rock or plants in Step 1.

      **Step 2: rock and water finish (provisional: being tested).** Build the rock around the approved water shapes without moving or resizing them: real rock models in the sizes and colours the photos show (often big boulders at the base, medium rocks forming the ledges, small stones filling gaps), with darker wet rock under the water, sunk into the ground with nothing floating, no posts standing in the falls and no full-width steps. Dig the ground out locally so nothing pokes through the water or rock. If building the rock shows the approved water doesn't work (a gap, water running uphill), stop and ask before changing it. Then the water look and foam (in Unity: a moving water material on the falls and foam where they land; test it in a GSPro build, and if moving water doesn't show, keep a still, painted cascade). Plants stay simple markers for the later Arborist and Unity work. Show the full photo comparisons, overhead view and cut-away at a 4 out of 5 score or at 45 minutes, whichever comes first.

      **Rule:** the photos and the measured levels drive the shape. Approve the water first, then build the rock around it. Change this method only when a new way has been tested and approved.
    - [OPCD Object Placement - Bulkheads](https://youtu.be/3S_MVnyhg4w) (Claude builds; you review)

      *This step can take a while, depending on how much detail you want. Claude builds it, and will most likely do a few rebuilds and fixes before it's perfect.*

      **No bulkheads or retaining walls on your course?** Skip this section and go to the next one, OPCD Object Placement – Bridges. (Claude: first list what the reference photos show; if they show no walls, ask whether the course has any and offer the skip.)

      ```
      Build the bulkheads (retaining walls) from my reference photos in [PHOTO FOLDER] (I've attached the ones that show them). Back up the .blend first. For each one, find it in Google Earth, read accurate coordinates for both ends and along its edge (top-down, north-up), convert them to course coordinates with the Google Earth-to-course conversion in HANDOFF.md, and place it with the OPCD object tools at that exact position. Match its height, material and colour to the photos. List each bulkhead with its hole and coordinates, and show me close-ups next to the photos before saving.
      ```

      **How Claude builds it:**
      - Find the walls: scan every reference photo, then confirm each one on the aerial and in the lidar (a step of 1 m or more along a mesh edge). Ask the user which hole a photo is from if it isn't clear.
      - Wall line = the top edge, taken from the course mesh edge (tee, cart path or lake rim), with the low side found from the lidar. Build it with OPCD Bulkheads > **Stone Wall** (Add Bulkhead to Selected on that edge line; the 3 m piece hangs down from the line, its face on the low side).
      - Wall top: level with the tee or green it holds up, then following the slope down (never rising again); smoothed. A low lake edge sits 0.3–0.7 m above the water.
      - A tall natural or cut face (more than about 3 m, like a pad edge): build a rock skin that follows the visible course mesh from the top edge down to where the slope eases below about 40°, 0.1 m in front of it, StoneWall material.
      - Show close-ups next to each photo and the wall lines on the aerial.
      - **Rock walls, order of work:** reshape the ground into a face at the grass edge first, then build a short test section (about 5 m) and get its overall shape approved, then roll out, and only then polish details (flicker, rock tips, caps).
      - Rock walls holding up a tee, green or pad edge (rock top level with the grass):
        1. Find them: a lidar step of 1 m or more at the grass edge; each run starts and stops where the step does. The user marks the runs on a screenshot (red = rock wall, yellow = fence). Note which way the screenshot faces (Apple Maps is often south-up).
        2. Ground: the course mesh softens walls into wide banks. Use the lidar's shape dropped by the lidar-to-course offset measured on flat pads or greens nearby (usually about 0.5-0.65 m), never the raw lidar height. Keep the grass edge, tees and greens exactly as they are; fill the soft shoulder up to a crisp edge and lower the foot to the lidar shape, never above the old course mesh. Build the rock on that face, never on the softened slope.
        3. Height check: under thick scrub the lidar foot often reads too low. Check the face height against an oblique photo (Bing Bird's Eye, Apple Maps 3D or a flyover frame) using the 0.6 m fence or a cart for scale, and raise the foot to match.
        4. Rock: tightly stacked, slightly flattened boulders 0.32-0.69 m in flat courses about 0.32 m apart, overlapping; face about 77-80 degrees and about 1 m deep from above; top course level with the grass (no lip); ends taper down into the slope; near-black gaps with dark grey-brown tones (about #5b5751 to #74705f); no grey backing visible between rocks; keep the rock bottoms whole at the foot. Roughly 45,000 triangles per 100 m.
        5. Fence on top: 0.6 m high, 0.09 m square posts about 2.15 m apart, rails at 0.27 m and 0.52 m, weathered grey-brown, 0.2 m in from the edge, posts vertical, rails following the ground.
        6. Checks: hole scan, a ray scan of the face (rock seen first, no ground showing), all posts in the ground, cross-sections before and after, and a render from the same angle as the oblique photo. Blender's preview draws rock lighter than it will look in Unity.
      - Rock walls round a raised tee pad:
        1. The user draws the wall top on a straight-down render of the area; Claude converts the drawing to ground positions through the render camera and shows it back on the same view before building.
        2. Flatten the pad first: tee, rough, deep rough and the strip out to the cart path all raised to the levelled tee height, out to the drawn line (never change the tee itself).
        3. Vertical face right on the line, from the pad edge down to the ground; no rock more than about 0.35 m outside the line (a thin band from above, no toe).
        4. A near-black skin just behind the rocks, so no grass shows between them.
        5. A foot strip sloping about 0.3 m down to the old ground over 1 m; the foot never above the old ground.
        6. No wall where the ground outside is at or above the pad.
    - [OPCD Object Placement - Bridges](https://youtu.be/CV7EdOyJkCI) (Claude builds; you review)

      *This step can take a while, depending on how much detail you want. Claude builds it, and will most likely do a few rebuilds and fixes before it's perfect.*

      **No bridges on your course?** Skip this section and go to the next one, OPCD Object Placement – Everything Else. (Claude: first list what the reference photos and aerial show; if there are no bridges, ask whether the course has any and offer the skip.)

      ```
      Build the bridges from my reference photos in [PHOTO FOLDER] (attached). Back up the .blend first. For each bridge, read accurate Google Earth coordinates for both ends and its centre line (top-down, north-up), convert them with the Google Earth-to-course conversion in HANDOFF.md, and place it with the OPCD object tools at that exact position, lined up with the cart paths at both ends. Match length, width, deck height, railings and colours to the photos. List each bridge with its hole and coordinates, and show me each one next to its photo before saving.
      ```

      **How Claude builds it:**
      - **Find every bridge:** cart paths tagged as bridges in OpenStreetMap, places where the lidar surface stands 1.5 m or more above the ground along a cart path, the photo scan, and ask the user (holes between which there's a bridge). Confirm each on the 10 cm aerial.
      - **Measure first and tell the user:** ends, length, width (aerial), deck height and arch (lidar surface), ground or road underneath (lidar ground), and the cart path heights where it should meet the bridge (conformed path meshes).
      - **Canyon bridges where the path stops at each bank** (for example a steel truss): ends snapped to the cart path ends; deck straight between them at the path heights; truss sides, grate deck, guard rails and abutments as in the photos (the OPCD types are wood/stone only, so build the truss from simple members). Lift only the last metre or so of path to meet the deck.
      - **Overpass where the traced path dropped across a road**:
        1. The cart path mesh itself becomes the deck surface (one continuous mesh, no seam, keeps its keyword). Restore the original conformed path there first.
        2. Deck ends at the height of the paths they join, smooth arch to the real crown (lidar), no steeper than about 1 in 10; ramps of 1 in 10 or gentler beyond the ends until they meet the original path (raise only).
        3. Remove the path's grass edging strips on the deck; curbs, railings and deck slab follow the path's real edges, including the curved ramps. Deck slab top 0.12 m under the path, starting just inside each deck end.
        4. Build up the visible grass/rough meshes under the ramps and behind the walls (1:2 side slopes). Never raise anything between the abutment faces, and never touch the hidden Terrain mesh.
        5. Fill the gap left in the road and rough where the path used to cross (SVG Jobs cut them around the path): take the original path strip only within about 7 m of the bridge line, at its ground heights, and merge each piece into the neighbouring road / rough / deep-rough mesh (its material, smooth shading, vertex colours; weld only next to the fill).
        6. Stone abutments 1.8 m behind the road edges, wing walls 2.5 m thick retaining the embankment, tops holding high and then dropping along the slope as in the photos; StoneWall material.
      - **Checks before showing the user:** cart-path edges covered by another surface anywhere on the course = 0; holes under the bridge (no road/grass above the Terrain) = 0; Terrain more than 8 cm above the road/grass = 0; side profile along the path; views from both ends, the user's photo angles and top-down next to the aerial.
    - [OPCD Object Placement - Everything Else!](https://youtu.be/9PDlfDg-9vs) (Claude builds; you review)

      *This step takes a while: how long depends on how much detail you want, and it usually takes a few rounds of review and changes. (Claude: tell the user this up front, ask how detailed they want it, and start with what players see up close. The same goes for any photoreal object, Phase 9.)*

      **This is the time for any extras you want on the course:** a clubhouse, cart barn, starter station, hole signs, or anything else. Tell Claude what you want and send photos of each. **If you don't want any,** the Blender building work is finished: the only Blender step left is saving and exporting to FBX (next section), and then it's on to Unity. (Claude: ask this at the start of the step and give both options in the message.)

      **Two ways to do the extras (Claude: offer both at the start of this step):**
      - **Let Claude do it all (fastest):** Claude surveys the whole course (fences, rock walls, missed cart paths, dirt roads, ditches and buildings), shows you one whole-course map with everything to review in yellow, builds what you approve in batches, and sends you a render tour at the end. Expect a round or two of fixes - you mark anything wrong on the map or a render and Claude fixes it.
      - **One thing at a time (most control):** you pick one extra, mark it on a screenshot (which hole and where on the hole), plan it with Claude Code, and Claude builds and shows it before moving to the next. Slower, but each piece is right first time more often.
      You can mix them: let Claude do the fences and paths in one go, then do buildings and rock walls one at a time.

      *Checking buildings in Blender: switch the view to **Material Preview** (hover over the 3D view, press **Z** > Material Preview, or click the third round shading button at the top-right). In the default Solid view everything is plain grey, so windows, doors and colours seem to be missing. They're there: Claude builds them as coloured panels on the walls. Stone, stucco and other textures come later in Unity.*

      **Tip: plan detailed extras with Claude Code first.** For anything detailed (a clubhouse or other building, a bridge, a waterfall), put your photos in reference\_photos and tell Claude Code in the app what the extra is, which hole it's on and where on the hole (by the tee, along the fairway, by the green, and so on). If you don't say, Claude asks. Before building, it lists what the photos show (shape, roof, colours, doors and windows, stairs and other stand-out details, and what can't be seen), settles what to leave out (umbrellas, tables and other props go in Unity) and asks you anything only you know, so the first build is much closer and the review rounds are shorter. For simple extras (a sign, a bench, a small shed), it starts straight away.

      **How Claude builds extras:**
      - **Buildings:** footprint from the lidar roof outline checked against the 10 cm aerial; a face-by-face detail inventory from the photos (walls, roofs, doors and windows, stairs, railings, colours) approved before building; renders from the same angles as the user's photos. Build only details the photos show. When it's unclear which stairs or details the user means, ask for a marked photo.
      - **Simple buildings (starter huts, sheds, maintenance and service buildings, small houses): try OPCD's House Builder first** (golden rule 54: tools before new code). It's a Blender file of building pieces from the OPCD Downloads drive: 3 x 3 m wall blocks, roofs at 6/8/10/12 pitch with a 0.4 m overhang, matching gutters and downspouts, posts, railings, steps, windows and doors. It was made in Blender 2.9: test it in the course's Blender first and record the result. Method: save a copy (never change the original kit); put the aerial on a plane at true scale; build the roof first, then snap the walls under it (3 m per floor); stretch each wall as one piece in edit mode with the texture-preserving option on (no seams, low triangle count); add a foundation about 3 m into the ground with concrete on its lower part; place window and door cutter blocks at least 2 cm off any seam (windows about 0.5 m above the floor), cut the openings with Blender's built-in Boolean (no add-on needed), delete the leftover faces and snap the window and door models in; join everything and merge by distance. Materials are assigned per face; shutter colours and glass styles change by moving UVs on the 1024 px sheet (shutters in 64 x 256 px cells, glass in 256 px cells). Hero buildings (a clubhouse) keep the kit-and-photos method.
      - **Every building, export and Unity import checklist:** join and merge by distance; origin at the base, slightly above ground; FBX export with Path mode **Copy**, **Selected Objects** and **Apply Transform**; in Unity tick **Generate Colliders** if it's in play, untick animation, and **extract the materials** into a Materials folder; glass uses the **Legacy Reflective Specular** shader with a reflection cubemap; set the colliders' physics material (for example timber or roof); turn shadows off if overhangs cast odd shadows.
      - **Building rules (any building or object):**
        - Identify each surface from the photos before choosing a material: a surface list (walls, roof, trim, doors, windows, paving) that the user confirms.
        - Walls have thickness, with real recessed windows and doors.
        - Trim that casts shadow: sills, headers, fascia, gutters, caps.
        - Small edge bevels: about 5/8 in (16 mm) on masonry, 1/4-1/2 in (6-12 mm) on timber and concrete.
        - Doors are real door units, never the wall colour.
        - Foundations run a few inches below grade.
        - Never use the user's photos as textures. Never invent sign text, logos or yardages.
        - Every object (clubhouses, starter station, cart barn, bridges, waterfalls, rock walls and bulkheads, houses, signs) is built with the hero method from Phase 9 by default: block-out from cameras fitted to the photos first, then detail, textured materials tinted to the photos, review rounds by a fresh agent, budget by detail level. Waterfalls and rockwork use real rock models, never hand-sculpted rocks.
        - Complete unseen sides in the building's own style and label them INFERRED.
      - **Detail levels and performance** (ties to the Phase 10 benchmark):
        - hero: a clubhouse up to about 40,000 triangles and 6-8 materials; props a few hundred to a few thousand triangles;
        - course (seen in play from a distance): about 10,000 triangles, 3-5 materials;
        - background (off-course, seen only from afar): about 3,000 triangles, 1-3 materials.
        - Unseen sides get simple geometry, not none. Share materials across background houses. Use a simpler LOD for repeated objects. Box colliders only where a ball can reach.
        - These are starting points only: check the frame rate in GSPro.
      - **Ground contact:** the lidar ground sits about 0.5-0.6 m above the course surface. Measure that offset and put every building, stair, pier, post and wall on the course surface, never on raw lidar heights. Cut walks or grass down about 5 cm under stair treads so no step is buried.
      - **Cart paths are flat across and smooth along:** a cart path has no sideways tilt (about 2% at most across its width) and climbs or falls gently and evenly along its length, as on the photos. Raw lidar blurs walls, banks and cut slopes into the path, so build the path surface from a smoothed centre-line profile, flat across, not by draping it on the raw terrain. Check cross-sections every few metres, especially at corners, switchbacks and beside walls, and fix any tilt or sudden slope before the builder sees it. The ground beside the path blends to the path, never the path to the ground.
      - **Flat concrete slabs and pads:** traced from the aerial, about 1.5 cm above the ground in the middle and 4 mm at the edges so no edge thickness shows; a pad that meets a cart path uses the path's own traced edge (no notches or grass between).
      - **Wall and fence ends:** stop exactly at the user's mark and step down into the slope; no square ends.
      - **Whole-course fence finder:** look for fences by eye on close-up aerial tiles about 100 m across (about 12.5 cm per pixel); don't use lidar or automatic line scans for fences. Snap fences beside a path to the TRACED path edge, 0.5 m off it (on the scrub side unless the pictures say otherwise), following every bend and the slope, posts vertical, never on the path; if there's a fence on both sides of a path, build both. Fences along a grass edge go 0.3 m into the deep rough from the traced edge. Label each candidate sure or maybe, and hold and list anything unclear for the user. A double dark line right on a path edge is a fence candidate (two rails), not a curb shadow. A narrow light line hugging a path edge with no dark shadow beside it is a concrete drainage channel, not a fence; rock edging isn't a fence either.
      - **Fence types:** ask the user which fences are chain-link. Range, lake, highway and boundary fences are often 8 ft (2.44 m) chain-link: galvanised posts about 3 m apart, a top rail and a see-through diamond mesh (a cutout material in Unity). Everything else is wood post-and-rail.
      - **Review maps:** one whole-course overview plus quarter crops and a Google Earth KML. Items to review go in thick YELLOW with their ids; built wood fences CYAN, chain-link light grey, rock walls and edging ORANGE. Every review image gets the whole-course locator inset.
      - **Missed paved paths:** traced from the aerial's paving edges, joined exactly to the traced path stubs, concrete or asphalt to match the aerial, with a blend strip and the ground cut cleanly under them.
      - **Dirt roads and tracks:** survey the whole course, then the user picks which to build (skip the maybes unless they say otherwise). Build only roads with ruts or tracks leading somewhere; for a tan band hugging a tee or green edge, ask the user first. Light tan dirt 3 cm above the ground with a 0.12 m blended edge, at most 5 m wide, outlines clipped against each other, marked no-planting for Arborist, and named so Unity doesn't treat them as cart path. A dirt road never touches a green, collar/fringe or tee box: keep at least about 1 m of rough between the dirt and any green, collar or tee edge (blend strips included), check every built road against those meshes, and trim and repatch the rough where it's closer. A dirt road running beside a fence gets no fence opening unless the user asks; keep it at least 0.6 m outside the fence.
      - **Concrete drainage ditches:** a U channel with flush lips, its depth tapering to nothing at the ends, plus an inlet box. Build a short test section first and render it next to the user's photo. In Unity the terrain is lowered along the ditch centre line.
      - **New flat meshes face up:** before export, check every flat mesh built by script (dirt roads, added path pieces): its average face normal must point up. Flip any that don't.
      - **Surface word in every new name:** give every new object an OPCD surface word in its name so Set Mesh Materials gives it a material, collider and physics, or give it a collider and physics material by hand after Set Mesh.
      - **Faces point outward:** Blender shows both sides of a face, but Unity and GSPro hide the back, so an inward-facing wall looks solid in Blender and see-through in the game. Every single-sheet wall, window, door, trim, rock face, wall backing sheet and edging stone must face outward. Never run recalculate-normals on loose single sheets: it can't tell which side is out. Set their direction from the building's centre or by which side the golfer sees, and turn a whole sheet, not only the faces a test flags (a half-turned sheet looks patchy). Closed pieces (stones, beams) must have positive volume.
      - **Undersides:** roofs, caps and umbrellas seen from below need an underside. If the roof sheet isn't flat, triangulate it first and copy the same triangles about 2 cm lower, or the underside pokes through. Thin see-through items (chain-link) use a two-sided material; other thin sheets seen from both sides get a reversed copy of just those faces.
      - **Every batch (additions and removals):** built on a copy, checks plus a review agent, a backup before writing, then a line in HANDOFF.md and ROLLBACK.md naming the backup folder.
      - **Render tour at the end:** a straight-down and a high oblique view of the whole course, then a golfer's-eye view (1.7 m) and a low oblique (about 15 m) of every extra, each with the locator inset, plus one labelled contact sheet.

      *How Claude builds a small building (Claude):*
      - *Positions from lidar when the photos are tilted. In 3D or slightly tilted imagery a roof leans 1–2 m away from where it really is. Take the centre, footprint and roof heights from the lidar (height above ground) and keep only low, ground-level things (pads, boxes, path notches) from the straight-down aerial. Check the lidar against a building whose position you already trust.*
      - *Ignore roof "ghosts." 3D imagery often smears a dark copy of a roof onto the ground or a path next to it. If the lidar shows no height there and the older aerial shows bare ground or path, it isn't a second building, so don't build it.*
      - *Level the pad by raising the ground, never lowering it. Set the floor at the uphill ground height. Raise the grass under the pad to that level, keep a 0.25 m flat edge, and blend it back to the old ground over about 2 m, widening to about 3 m on the downhill side so it doesn't read as a mound. Keep the blend narrow next to cart paths. Use the slab method: 1.5 cm above the ground, thinning to 4 mm at the edge, with a skirt into the ground. Small things beside it (boxes, concrete strips) sit on the graded ground, and a strip joining a path ends exactly at the traced path edge.*
      - *A box or anything else that is fully visible from straight above can't be under the roof. Place it just outside the roof edge.*

      ```
      Build the remaining course objects from my reference photos in [PHOTO FOLDER] (attached): clubhouse and course buildings, shelters, fences, hole signs and any other structures the photos show. Back up the .blend first. For every object, read accurate Google Earth coordinates (top-down, north-up): building corners, fence start/end and bends, sign and post positions. Convert them with the Google Earth-to-course conversion in HANDOFF.md and place each object at that exact position, at real size, with heights, colours and details matched to the photos. Trace the garden beds and walkways around the buildings. With my OK, add OpenStreetMap houses near play, each inside its lot, with fences on lot edges that face the course. List my rock placemarks ([KML PATH]) for Unity prefabs; don't model rocks. Give me a list of every object with its coordinates, and screenshots per hole next to the photos, before saving.
      ```

      **Last: a whole-course look-over (Claude; you approve).** When the extras are done and before saving and exporting, have Claude go over the entire course for anything that doesn't look right: stray or unexplained objects (odd shapes, leftover blocks), things floating or buried, holes or gaps in the ground, and anything that doesn't match the aerial or your photos.

      ```
      All the Blender building is done. Before the FBX export, look over the WHOLE course for anything that doesn't look right. Back up the .blend first. Report only, change nothing yet.
      1. List every object that isn't a traced OPCD mesh (buildings, walls, bridges, signs, posts, props, helpers) with its name, what it is, where it came from (inventory, photo or lidar) and its position. Flag anything you can't explain: leftover test pieces, placeholders, duplicates, stray cubes.
      2. Check for objects floating above or sunk into the ground, gaps or holes in the ground, overlapping or flickering surfaces, and anything outside the course area that shouldn't be there.
      3. Compare every object with the aerial and my photos, and flag anything in the wrong place or not supported by them.
      4. Run the review agent on top-down and low-angle views of every hole and the clubhouse area.
      5. Give me a table (hole/area, object, problem, suggested fix) with a close-up of each, and tell me to switch Blender to Material Preview before I look. Fix only what I approve.
      ```

      **Then: the facing check (Claude; you approve).** Do this before the first export and after any change to a building, wall or edging.

      ```
      Check every object named "Planted" (buildings, walls, rock faces, edging, fences), including the biggest ones, for faces that point the wrong way. From outside, at golfer height and from above, cast rays that ignore back faces, as the game does, with the ground and the other course meshes blocking the view. Check closed pieces for negative volume. List each object as confirmed, false alarm or clean, with areas. On a copy, fix only the confirmed ones (face direction only: never shape or height), re-run the check, render before and after with back faces hidden, and run the review agent. Report before saving.
      ```
    - [Saving Blend File and Exporting Your Meshes to FBX](https://youtu.be/lSjsBKpLRi0) (Claude prepares; you approve)

      ```
      Before export: back up, hide Outer, Terrain and helper collections, fix self-intersecting faces, triangulate faces with more than 4 points, close cracks between meshes, check every flat mesh faces up, check every wall, window, trim, rock face and edging piece faces outward (the facing check above; never recalculate normals on loose single sheets), and check every object keeps its OPCD surface keyword. Report what you fixed, then save and run OPCD Batch Export once after my OK.
      ```

**Tips**

1. Keep the original lidar ground; never lower shore terrain to fit a lake. Shape terrain with the Blender tools, not Unity brushes.
2. Set each water level just under the lowest grass on its shore, using Google Earth spot heights.
3. Cut lake beds with a gentle bank and paint them as grass to the water, so there's no beach, dark lip or hard line.
4. Build every bunker with the OPCD Bunker Tools (lip and edge strip, sand below the grass).
5. Widen fairway and green blend ribbons to about 0.75 m. Don't lift ribbons; keep them on the ground.
6. Buildings, houses, fences and signs from Google Earth and your photos. Rocks: you mark them as Google Earth placemarks.
7. Keep OPCD's surface keywords in every object name (Green, Tee, Bunker, Fairway, Rough, Deep, Concrete, Pinestraw, Semi, Water\_Base\_Lake, WaterPlane, Custom2, Blend).
8. Last: fix self-intersections, triangulate faces with more than 4 points, close cracks, run the facing check, hide helper collections, save, and batch export once.

**Checkpoint:** each lake and hole matches Google Earth; you approve before export.

**Clean-up before export:** delete any rough or deep-rough piece that lies 86 % or more on top of a play surface (it shows as "two surfaces blending"; keep pieces below that, or they leave gaps), and after any scripted mesh repair flip down-facing faces and re-export only those objects.

**Key rule:** keep the OPCD surface keyword in every mesh name, so Set Mesh Materials finds it.

**Optional community tools for greens and water (Blender 4.3 or newer).** Two free add-ons by jannesep, shared with the OPCD community (GPL). Download them from the developer's own release (ask on the OPCD Discord if you can't find it), so you always get the newest version. Install in Blender: Edit > Preferences > Get Extensions > Install from Disk. Both have their own Restore button, but Claude still backs up the .blend first.
- **Green Studio** (View3D sidebar > Green Studio). Checks a green for full pin areas at the stimp you pick (GreenKeeper's slope limits: 2.8 % at 8 up to 1.7 % at 13), colours the slopes, and can gently reshape spots that are too steep. **Preview Changes** first, then **Apply Changes**; **Restore Original Meshes** undoes it. Its strength setting at 0 % only checks; higher lets it adjust more, and it can also touch the collar, fairway and rough around the green if you allow it.
- **Shoreline Studio** (View3D sidebar > Shoreline Studio). Shapes lake and creek banks without seams: pick **Lake / Pond** (broad shelf down to a level bed) or **Creek / Ditch** (shallow channel that keeps its fall), then **Analyze**, **Preview**, **Validate**, **Apply**. **Restore Selected** undoes it. It follows the tips above: keep the original lidar ground and a gentle grass bank, no beach.

```
Optional: use Green Studio and Shoreline Studio (installed in Blender). Back up the .blend first.
1. Green Studio on every green at stimp [STIMP]: run it as a check only first (strength 0 %) and give me a table per green: % of tested pin spots that pass the full pin area check, and the steepest spots. Show me the slope previews.
2. For greens below [TARGET %], preview a gentle reshape on the green only (not the surrounds unless I say so), show before/after slope previews and height changes, and apply only after my OK.
3. Shoreline Studio on [LAKES/CREEKS]: Lake / Pond for lakes, Creek / Ditch for creeks. Analyze, preview and validate, keep the original lidar ground above the waterline, show me before/after renders, apply after my OK.
4. Re-run the facing check and export only the changed meshes ("Select Changed Meshes for Export" in Green Studio).
```

## Phase 5: Unity import and setup

**What you'll do:** bring the course into Unity, set materials and build it.

**Hard rule: the order below is fixed.** Build Course and Arborist never start until every Phase 5 step before them is done, or recorded as skipped by you. The steps are:
1. Set Mesh checks
2. Camera fix
3. Post processing and turf colour
4. The "did you miss anything" checkpoint
5. Terrain sync
6. Vertex painting and lake edges
7. Water plane
8. 3D grass
9. Where paths meet (join patches, fades, grass under them)
10. Custom tee markers
11. The pre-build checks

Claude says which step it's on in every report.

**OPCD videos**

- **VI. Unity**
  - **C. Importing your Meshes Into Unity** (Claude)

    *These videos (down to Set Mesh Material Themes) are for reference only. Claude does these steps for you with the message under Set Mesh Material Themes.*
    - [Importing Your FBX Files Into Unity](https://youtu.be/pnl6VKkRXSI)
    - [Adding Your FBX Files to Your Scene (11/2025)](https://youtu.be/i19x-iPTfRc)
    - [Fixing Z-Fighting](https://youtu.be/_njYXoveqHg)
  - **D. Setting Mesh Materials** (Claude)
    - [Set Mesh Material Tool Intro](https://youtu.be/hkQi23vCgWw)
    - [Set Mesh Material Themes](https://youtu.be/4ivh1MKOrcI)

      ```
      I've exported my course FBX files from Blender into the Unity project's Assets/FBX folder. Back up the Unity scene and project first, then do these OPCD video steps for me:
      1. Import the FBX files with the import settings from "Importing Your FBX Files Into Unity".
      2. Add them to the scene as "Adding Your FBX Files to Your Scene" shows (position and hierarchy).
      3. Fix z-fighting on the inner terrain: turn its Draw off but **keep its collider on** (the planting tools need it, and Build Course turns it off for the game). Keep the Outer terrain GameObject active and drawn (if it flickers against the outer mesh, turn its Draw off too): it is the land beyond the course. (Drawing the inner terrain 2 m lower is only a short-term test for gaps. If you try it, turn Draw off again before the final build.)
      4. Run the Set Mesh Material tool. Show me the available themes and let me pick one before applying it.
      5. Check physics materials (sand, pinestraw, water and liners) on every bunker and lake.
      6. Make lake bed edges and blend ribbons the rough's grass colour; fairway ribbons rough-to-fairway.
      Show me each hole in Game Mode next to Google Earth. Don't save the scene until I've looked, and add the steps to HANDOFF.md.
      ```

      **Set Mesh Materials by script (the standard way).** Claude runs Set Mesh Materials itself, with Unity closed, using the toolkit's `prep\ClaudeSetMesh.cs` (method `ClaudeSetMesh.Run`, batch mode).
      - It calls the OPCD window's own steps in the same order:
        1. Opens the window (this adds the blend components).
        2. Loads the theme you picked, with the window's Outer Terrain option off (a Set Mesh setting only; the Outer terrain object in the scene stays active) and the Blend Configuration as loaded.
        3. Replaces the materials.
        4. Saves your theme as \[COURSE\]\_v4\_default and makes it the active one. The Save box is done directly.
        5. Ignores the satellite warning.
      - Then it puts back Claude's custom materials and checks every mesh for a material, collider and physics material. Claude then fixes the leftovers:
        - meshes facing down;
        - names Set Mesh skips (they get a collider and physics material by hand);
        - second material slots still holding a Blender colour.
      - Claude shows you each hole before anything else is done.
      - Back up first: the scene, `Assets\Resources\OPCDThemes` and `Assets\Resources\Materials`.

      **Set Mesh Materials by hand (only if the script can't run).** Claude does these clicks itself with computer use, or opens the window and gives you the clicks in the app. The settings:
      1. Open **GSP > SetMeshMaterials v4**. Choose a theme in the theme box at the top (v4\_default, v4\_lush or v4\_satellite; **v4\_default** if you leave it to Claude). Click **Load Theme**. Leave **Using Outer Terrain** unticked unless you've built the outer mesh.
      2. Under **Blend Configuration**, set each "Blends To" so it matches the traced blend ribbons. For example, if the fairway ribbons run fairway-to-rough, set **Fairways Blend To: Rough**. Claude reads the ribbon names from the meshes.
      3. In the **Hierarchy**, click **OPCD Meshes**, then click **Replace Materials**.
      4. **WARNING: "SETMESHMATERIALS will overwrite ALL splines of each type with the chosen Theme materials…"**: click **Continue**. That's safe on the first run (see the warning below).
      5. **Save OPCD Theme** window (folder `Assets\Resources\OPCDThemes`, name "NewOPCDTheme"): rename it to **\[COURSE\]\_v4\_default** and click **Save**. Never overwrite the stock v4 themes.
      6. **WARNING: "A Satellite Overhead Image has not been set in the Satellite Texture Slot…"**: click **Ignore** if the outer mesh isn't built yet. If it is, click **Cancel** and set an overhead image that lines up with the lidar terrain, plus the Terrain Size.
      7. Wait for Replace Materials to finish: the plain Blender colours turn into turf textures. Don't save the scene yet.
      8. Claude checks every mesh got its material and collider, checks the physics materials, and shows you each hole before you save.
    - [Set Mesh Material Tweaks and Replacement](https://youtu.be/9fyQLj6nnyQ)
    - [Game Mode and First Performance Check](https://youtu.be/R_mJAl8rxdk)

      **Camera fix: put the Game Mode start camera on the course (Claude step, before the first Play).** The base project's **Main Camera** starts wherever the template left it, often off the course or under the ground. Claude:
      1. Stops Play mode first, because changes made during Play are lost.
      2. Selects **Main Camera** in the Hierarchy.
      3. Sets its Transform to stand **behind hole 1's back tee at golfer height, looking down the hole**:
         - **Position:** x and z = the back tee's centre; y = the tee surface height + 1.7 m.
         - **Rotation:** X ≈ 5 (slightly down); Y = the compass direction from the tee to the green, so Unity yaw = atan2(dx, dz); Z = 0.
      4. Checks the **Camera Preview** shows the hole, and lets you save the scene.

      Claude reads the tee and green positions from the course meshes.

    **Set Mesh resets custom materials.** After every Set Mesh run, re-apply Claude's custom materials (water look, turf tints, no-mow greens) from HANDOFF.md. Never build while Unity is still compiling scripts.

    **Warning:** running Set Mesh Materials' **Replace Materials** again later puts the stock OPCD materials back and undoes every custom material Claude made (turf tints, lake edges, 3D deep rough). If it has to be rerun, Claude re-applies its fixes afterwards from HANDOFF.md, then re-runs SetBlends (see Turf colour below).

    **Caution: fixes made only in Unity** (path patches, collider-only seam floors, edited mesh copies, terrain lowering) are not in the .blend. If a mesh is re-exported from Blender and replaced in Unity, re-apply them, rescan and rebuild. Log each one in HANDOFF.md with the script that recreates it.
  - **E. Unity Post Processing (11/2025)** (Both) ([playlist](https://www.youtube.com/playlist?list=PLv5VvveQC1xJH_3LGS4jNVJ4hWJ7m9_IO))
    - [Post Processing Volume Overview](https://youtu.be/SNKUAEqJRow)
    - [Post Processing Selector Tool and Skybox Setting](https://youtu.be/dlT4BsTV7CE)

    ```
    Colour, lighting and sky. Back up the scene, materials and volume profile first, then:
    1. Check Color Space.
    2. Use the OPCD Post Processing Selector to pick a starting profile and set the skybox.
    3. Set the sun, sky, haze and turf colour to match my photos ([PHOTO FOLDER]) and the palette sheet; keep it as bright and sunny as the real course.
    4. Post-processing gentle: no heavy contrast, saturation or vignette.
    Show me before/after from 4 fixed views next to my photos, plus a change log and restore steps.
    ```

    **Key rule:** keep the lighting as bright as the real course.

    **Turf colour:** match the fairway, rough and tee colours to a photo of the real course first, then darken in small steps (usually 5-10% darker on fairway, tee and rough; tees often look best a little darker again). Claude changes only the multiply tints (the \_Red/\_Blue/\_Black Base and Detail ColorTint values), relative to the saved originals, never the textures. **\_XOverallColor: only scale it mildly (about 10 % at most), on some channels only, from the saved originals.** Hard cuts on all channels at once turn the surface black in the OPCD turf shader. Claude keeps the original values so any change can be undone exactly. Putting greens stay untouched.

    **Measure it.** Capture the GreenKeeper tee shots and compare the average RGB of the turf in the foreground with the same area of your reference photo. Change the tints only, always from the saved original values. If a step overshoots, go about halfway back rather than starting over. When you approve, record the target RGB with the exact tint values.

    **After any turf colour change, re-run OPCD SetBlends** (the Set Mesh step that builds the blend strips), then rebuild. The blend strips keep the turf colours from when they were built. If you skip this, light outlines show round every green and fairway in GSPro.

    ```
    Turf colour. Back up the turf materials first and save their original colour values. Sample the fairway, rough and tee colours from my photo of the real course ([PHOTO]) and adjust each OPCD turf material's multiply tints (Base and Detail ColorTint, never _XOverallColor) to match (fairway, semi-rough, rough, deep rough, tee, plus the blends that use them). Leave the putting greens alone. After any turf colour change, re-run OPCD SetBlends, then rebuild. Show me 3 or 4 holes from the tee next to my photo. When I approve, write the exact values and the command that reproduces them into HANDOFF.md as the APPROVED TURF LOOK, and never change them without asking.
    ```
  - **Making Changes to Existing Meshes** (Both)

    **Checkpoint: did you miss anything?** (Claude: stop here and ask the user this before going on.) Fly over every hole in Unity and compare it with the aerial and your photos. Look for a missing bunker, tee box, green, fairway, cart path, lake, pinestraw or dirt area, or a shape in the wrong place. **Now is the time to fix it**, before vertex painting, water planes, 3D grass and planting are built on top. Later fixes mean redoing that work.
    - **Nothing missing:** tell Claude Code in the app *"Nothing missing, carry on."* Claude goes to the terrain sync below, then Vertex Painting.
    - **Something missing or wrong** (a bunker, a tee box the scorecard needs, a green, fairway, path, lake, or a shape in the wrong place): **trace it in Inkscape and have Claude build it in Blender**, never in Unity. A bunker built in Blender gets a proper lip and blend. Claude adds the new shape straight into your existing .blend exactly the way SVG Jobs builds shapes, so there's no SVG Jobs resubmission and no re-conforming, and none of the work already done in Blender (bunkers, water, walls, bridges, buildings) is lost. For a tee box the scorecard needs, first check the satellite for the real box; if you can't see one, mark the spot on a Google Earth screenshot yourself and trace it there (don't let Claude guess).

      Tell Claude Code in the app: *"I missed \[WHAT\] on hole \[N\]. My Inkscape file is \[SVG PATH\]."* It follows the messages below. (If you just said "I missed something", Claude asks you what, on which hole, and where your SVG is.) Claude first writes a **RETURN POINT** in HANDOFF.md: what's being fixed, and that the build resumes at this checkpoint. That way any session, even another day, knows where to come back to. Then it walks you through those steps one at a time. When the fixed piece is in Unity and you've approved it, Claude clears the return point, asks this checkpoint again (in case anything else is missing), and carries on with the next step.

      1. **You:** trace the missing piece in Inkscape on its hole's layer and save. Your SVG stays the master copy of the course.
      2. **Claude:** runs the pre-submit check on the new shape, then builds it into a copy of your .blend (message below).
      3. **You:** look at Claude's before/after renders and approve. After Claude writes it into your .blend, reopen it and check it in Material Preview.
      4. **Claude:** if you're already past Blender, exports the FBX after your OK and takes over in Unity (second message below).

      *If the direct build fails its checks, or the change is big (reshaping a whole fairway or lake), use the full route instead: submit the SVG to SVG Jobs, re-import both terrains and conform in Blender, then Claude redoes the finishing work.*

      **Message to Claude Code: Blender fix**

      ```
      I missed a [BUNKER/TEE BOX/SHAPE] on hole [N]. I've traced it in Inkscape on the Hole [N] layer and saved; my file is [SVG PATH]. Don't send it through SVG Jobs: build it straight into my .blend so none of the Blender work is lost.
      1. Back up the .blend first and work on a copy (tell me if I need to close Blender).
      2. Run the pre-submit check on the new shape.
      3. Build it the way SVG Jobs does: a 0.12 m blend strip with its outer edge on my traced line, the main mesh inside, a matching hole cut in the surface underneath (fairway, rough or semi-rough), heights laid onto the Terrain, and the same names, surface keywords and OPCD properties as the shapes around it.
      4. Finish it with the same approved settings as the rest of the course (in HANDOFF.md): OPCD Bunker Tools for a bunker, Flatten Tees for a tee.
      5. Check: no holes, overlaps or seams, and only the surrounding mesh changed. Run the review agent, then post before/after renders top-down and low next to Google Earth in the outbox.
      6. After my OK, write it into my .blend (Blender closed) and tell me to reopen it and check it in Material Preview. If we're already past Blender, tell me when it's ready to export.
      7. For a tee box: keep it at least 3 m from cart paths and clear of greens, bunkers and water. Once it's in Unity, clear any 3D grass under it, move any tree whose crown + 1 m reaches it, and move the GreenKeeper tee onto it at the scorecard yardage.
      ```

      **Message to Claude Code: Unity after the export**

      ```
      The updated FBX is in Assets/FBX. Back up the Unity scene first. Wait for the import to finish, replace only the changed meshes in the scene, rerun Set Mesh Materials and check the physics materials (sand on bunkers). Don't build or reshape the feature in Unity. Show me it top-down and from the tee next to my photos, then save and Build Course after my OK.
      ```
    - [Blender - Making Changes to Meshes](https://youtu.be/jnlFDWZS9hE)
    - [Unity - Making Changes to Existing Meshes](https://youtu.be/ffKsuMC7pnM)
    - [Unity - Adding and/or Changing a Mesh](https://youtu.be/JeR2lTcTcyY)
    - [Unity - Making Terrain Changes to Existing Meshes](https://youtu.be/Z78hJBlQ33I)

      ```
      Back up the scene first. Sync the Unity terrain to the final Blender terrain, lowered under every lake outline so it never shows through the water. Verify it matches the meshes everywhere (no terrain poking through greens, fairways or bunkers), then save it as the new baseline. Show me any spots that didn't match.
      ```
  - **Vertex Painting** (Highly recommended; Claude paints, you review)
    - [Intro to Vert Painting](https://youtu.be/dW5rhqN50tM)
    - Vert painting flows: [201](https://youtu.be/0TlFyLkFJAc), [202](https://youtu.be/yLhuxn3K5lg), [301](https://youtu.be/QrC4Q-wk6R8), [302](https://youtu.be/x0hAvnTfTCY)

    ```
    Vertex paint the course in Unity so it looks like my Google Earth shots and reference photos ([PHOTO FOLDER]), not flat colour. Back up the scene first, then:
    1. Clear any stray Unity vertex paint that fights the Blender colours.
    2. Soften fairway, rough and green-collar edges so they fade into each other instead of hard lines.
    3. Add natural colour variation: worn and dry patches where Google Earth shows them (cart path edges, tee boxes, under trees, south-facing slopes).
    4. Blend bunker edges and lake banks into the surrounding grass.
    5. Keep it subtle and true to the real course; nothing brighter or greener than the photos.
    Work one hole at a time and show me each one top-down next to Google Earth and from the tee before saving.
    ```

    **Lake edges:** paint the rough and deep-rough meshes as grass within about 4-6 m of the water (further where the satellite shows grass), add a narrow wet-mud band on the lake bed, and give the water planes a softer, greener-edged water material. (A brown ring at the waterline comes from those meshes' vertex paint: green channel = dirt, blue = mud.)

    ```
    Lake edges. Back up the scene first. Check every lake for a brown or dirt ring at the waterline. If it's vertex paint on the rough/deep meshes, repaint dirt and mud within 4-6 m of the water as grass (further where Google Earth shows grass to the edge), paint a narrow wet-mud band on the lake bed, and use a softer, greener-edged water material on the water planes. Edit COPIES of the meshes and materials so the originals stay untouched, and log every change. Show me each lake before/after from a low angle.
    ```
  - **Advanced V4 Unity Optional** (Both) ([playlist](https://www.youtube.com/playlist?list=PLOHx7fwaLyc-VzajiLIIGTSDvqA-nE4Hb))
    - [Decision Point in Your Course Building Journey](https://youtu.be/OYUAYPyKNNM)
    - [Exploring the Components of a Mesh](https://youtu.be/0zQhi6OPYGA)
    - [Changing Materials on a Mesh and Leveraging Theme Defaults](https://youtu.be/HCEMEn7lULA)
    - [Creating a New Blend Material](https://youtu.be/vmEAlFx-fRA)
    - [Creating Another New Blend Material](https://youtu.be/a4koORfznw8)
    - [Adjusting Blend Colors](https://youtu.be/yzVoV5XWpRQ)
    - [Arrays and Indexes in OPCD MAHS](https://youtu.be/NqGHcs2WtGg)
    - [OPCD MAHS Nerd Knobs](https://youtu.be/UZdzPn9pf74)
    - [Material Channel Editor](https://youtu.be/eMcZA8Y4iYo)
    - [Multi Blends](https://youtu.be/RM0_ATygqiI)
    - [Wrap Up and Flow For Finishing Your Course](https://youtu.be/qGtksmFBaA0)
  - **Adjusting Water Plane** (Both)
    - [Adjust Water Plane](https://youtu.be/k5Cs_gOg3Jw) (required)
    - [Reflection Probe Adjustments](https://youtu.be/RR_xZJUnQ_k) (optional)

    ```
    Back up the scene first. Check every water plane in Unity sits at the lake level we set, just under the bank all round, with no gaps or grass covered. Adjust the water colour and clarity to match my reference photos, and the reflection probe so reflections look natural. Show me each lake from a low angle before saving.
    ```
  - **3D Grass** (Optional paid asset, highly recommended; Claude sets up, you review) ([playlist](https://youtube.com/playlist?list=PLOHx7fwaLyc9yQXcLvmqPe68ApL5j4Wyl))
    - [Stix 3DG Introduction](https://youtu.be/uWuqjYF9DLI)
    - [Stix 3DG - Installation](https://youtu.be/IMNpuRqc0hk) (You)
    - [Stix 3DG - Enabling 3DG on Your Meshes](https://youtu.be/O-8oT-Ma9KI) (**Claude**, not the user)

      *Watch it for reference only. Claude does this step: it adds the Stix **Grass Renderer** to the right meshes with OPCD's matching 3D grass materials (rough → "3dg - Rough No Mowlines default", semi → "3dg - Semi Rough default", bunker blends → "3dg - Rough Blend - No Mowlines default", deep rough → "3dg - Deep Rough No Mowlines default" or a native olive/tan copy). It uses a small editor helper; if Claude has to add the helper, it closes and reopens Unity through the Hub itself (after your OK). One hole first, before/after next to your photos and the frame-rate cost, then the rest after your OK. Claude never saves the scene; you save after approving.*
    - [Stix 3DG - Experimenting with 3DG Settings (safely)](https://youtu.be/JyIf_DpZjL8)
    - [Removing 3DG with Vertex Painting Theory](https://www.loom.com/share/2dbe389e8d734622af0bd701c7d3bd83)

    **Claude: don't skip this step on your own. Stop here and ask the user.** Explain the two 3D grass steps below:
    - **(1) 3D grass on the rough, semi-rough and bunker blends**
    - **(2) the native 3D deep rough**

    Tell them that **both need the paid Stix 3D Grass asset** (Unity 2018 has no 3D grass for meshes on its own), and check whether it's already installed in this project (a StixGames folder in Assets and the STIX\_GRASS\_SHADER define). Then offer three choices:
    - **Buy it:** walk them through it one step at a time (below, from step 1). When it's in, do steps (1) and (2).
    - **Don't buy it:** skip 3D grass and record it in DECISIONS.md as the user's decision. Mention the free alternative: Arborist grass biomes, done with the planting in Phase 8.
    - **Already have it** (bought before, for example for another course): no purchase. With Unity closed and a backup taken, Claude:
      1. Finds the user's working copy. **Best source: an earlier OPCD V4 project's `Assets\StixGames` folder.** That's the install OPCD's built-in "3dg - …" grass materials expect: shader `StixGames/GrassShader/GrassForwardOnly.shader`, GUID 5eb7c2f726df0504e97c3fab2964618b.
      2. Copies its `Editor`, `GrassShader` and `NatureCore` folders **and** the loose `grassonoffnew.cs` (GrassRenderer needs it), all with their `.meta` files so the IDs match. It skips the large demo-scene .unitypackages.
      3. **Doesn't import the "DirectX 11 Grass Shader Legacy 1.8.x.unitypackage"** that sits in that folder: it's an older layout that doesn't compile on Unity 2018.2, and its shader IDs don't match OPCD's grass materials.
      4. Adds the STIX\_GRASS\_SHADER define and runs a Unity batch-mode compile check (allowed with the editor closed) until there are 0 errors.
      5. Reopens Unity through the Hub, then carries on from step 6 below.

      If there's no earlier project, use **My Assets** (Window > Asset Store) to download and import it, as in step 4.

    **Getting Stix 3D Grass into Unity (the purchase is yours; Claude does the rest):**
    1. **Buy it (you):** on the Unity Asset Store (assetstore.unity.com), search **"Stix Games 3D Grass"** (the Grass Shader by Stix Games, the one the OPCD videos use), sign in with your Unity account, and buy it. Claude never makes purchases. Tell Claude Code in the app: *"Stix is bought."*
    2. **Claude backs up** the scene, Assets and ProjectSettings with Unity closed.
    3. **Claude opens Unity through Unity Hub:** Projects > your course project, editor 2018.2.8f1, declining any upgrade prompt.
    4. **Download and import:** in Unity, **Window > Asset Store** (in 2018, Asset Store purchases download from inside the editor). Sign in (you type your own Unity password), open **My Assets**, find Stix 3D Grass, click **Download**, then **Import**. In the import window, leave everything ticked and click **Import**. Wait for it to finish compiling. Follow the OPCD video **[Stix 3DG - Installation (V4)](https://youtu.be/IMNpuRqc0hk)** for any extra steps it shows.
    5. **Claude checks** the import: the Stix folder is in Assets, there are no compile errors in Editor.log, and the GrassRenderer scripts are present. Then, with Unity closed, it adds the **STIX\_GRASS\_SHADER** scripting define in ProjectSettings (Player > Other Settings > Scripting Define Symbols).
    6. **Claude reopens Unity through the Hub** and waits for compiling. It checks Editor.log for errors and that the Build Course tool now checks grass materials.
    7. **Claude carries on** with steps (1) and (2): hole 1 first, before/after next to your photos, the frame-rate cost, and your OK before the rest. Then rebuild the course.

    ```
    3D grass. Before I buy anything, check that Stix 3DG works with our Unity version and OPCD V4 meshes and tell me. Once I've installed it: back up the scene, then enable 3DG on rough, semi-rough and bunker blends (and deep rough or dirt where my photos show it), with safe settings. Vertex paint it away where it shouldn't be (cart path edges, tees, worn spots). Do hole [N] first, show me before/after next to my photos, report any performance cost, and wait for my OK before the rest.
    ```

    **Native 3D deep rough:** a muted olive/tan 3D grass on every hole's deep-rough meshes, using vertex density so the dirt and mud patches stay bare. Blades 16-34 cm, fading out by 35 m.

    ```
    3D deep rough. Back up the scene and materials first. Make one native 3D grass material for the deep rough that matches my photos: muted olive/tan, blades about 16-34 cm, density from the vertex paint so dirt and mud stay bare, fading out by about 35 m. Apply it to every hole's deep-rough mesh (not the outer land), using copies of the materials. Show me 3 holes before/after next to my photos and report the frame-rate cost.
    ```
  - **Where paths meet** (Claude fixes, you review; after 3D grass)

    Where a dirt (Pinestraw) path meets a concrete cart path, the traced meshes usually end square. That leaves a cut, a thin gap or a hard line, and 3D grass grows in the gap. Claude fixes these in Unity with small patch meshes; the .blend isn't changed.
    1. **Scan:** Claude finds every place a concrete mesh meets a dirt mesh. These are end-on joins, T-junctions (dirt meeting the side of a concrete path), tapered merges and side contacts. It shows you the list with maps.
    2. **Join patch** at each end-on join and T-junction: a copy of the dirt path object with its own mesh (same collider and dirt colour; step 3 gives it the fade material), laid over the seam.
       - At an end-on join it spans the concrete's full width, including the concrete's edge ribbons, so no little concrete corners stick out.
       - It reaches about 1 m onto the concrete and tapers about 1.5 m into the dirt.
       - It sits a few millimetres above the surface under it, with the edge tapered down close to the ground (about 3 mm), so nothing pokes through and there's no lip a ball could catch on.
       - At a T-junction it reaches only about 0.5 m past the dirt path's edge on each side (about 0.8 m for an angled T), so it doesn't flare along the cart path.
    3. **Fade:** the patch uses a copy of the concrete material whose other colour channels hold the path's dirt textures. Its vertex colour fades from concrete to the path's own dirt over the last metre, so there's no hard line. Tapered merges and side contacts get no fade; there, it would smear dirt along the side of the path.

       If you later run Set Mesh "Replace Materials" or apply a theme, it will likely put the plain dirt material back on the patches. Ask Claude to re-apply the fade afterwards.
    4. **Grass strips and wedges:** a grass triangle beside a path, or a thin grass "seam line" squeezed between two dirt paths, gets a dirt patch in the path's colour.
       - If the wedge is its own grass mesh, the patch is a copy of its triangles lifted 3 mm.
       - Otherwise the patch covers the gap plus about 0.15 m onto the paths, on a fine grid (about 0.1 m) so it follows the ground, with the same height rules.
    5. **Thin green line along a dirt path:** the path's edge ribbons draw the grass texture on their outer row. Claude recolours the ribbons to the path's dirt.
    6. **3D grass under every patch:** Claude clears it.
       - **Rough grass (uniform density):** the grass mesh copy is trimmed along the patch outline (this copy is also the ground there).
       - **Deep-rough grass (vertex density):** the density goes to 0 on the triangles under the patch. Overlap is tested against the patch's own triangles, not its outline; an L-shaped patch would otherwise leave bald spots beside it.
       - **A small grass mesh lying completely under a patch:** Claude switches that object off. The patch has its own collider, so nothing is lost. Don't trim it to an empty mesh (risky) or only switch off its grass: the in-game grass toggle (Z) and helper scripts turn a switched-off grass renderer back on.
       - **If a patch is made smaller later:** the old trim shows as a light hole in the rough, because the trimmed copy is also the ground there. Claude restores the trimmed rough copies to the original mesh, then clears again under all the patches.
    7. **Checks:**
       - an independent review agent;
       - a dry run;
       - applying the change in batch mode with Unity closed;
       - a scene diff showing only the patch objects and the grass changes;
       - batch renders of every join.

       Batch renders don't show 3D grass, so you look at a few joins in Unity.

    *If an earlier course has the helpers, Claude reuses them.*
    - *Unity editor helpers, in that course's `Assets\Editor`:*
      - *ClaudePathPatch;*
      - *ClaudePatchReplace1201;*
      - *ClaudeJoinBlend1201 (fade material);*
      - *ClaudePathBlend1201 `-ribbonsonly`;*
      - *ClaudeGrassClear1201 `-pertri`;*
      - *ClaudeGrassRestore1201;*
      - *ClaudeGrassOff1201;*
      - *ClaudeShot1201 (batch renders).*
    - *Patch generators, in that course's Claude notes folder:*
      - *join_patch_fade.py (joins, with the fade);*
      - *join_patch_tj3.py (T-junctions);*
      - *wedge_patch.py;*
      - *gap_patch.py;*
      - *strip_patch.py (side contacts).*

    *Its HANDOFF.md says where they are.*

    ```
    Path joins. Back up the scene first. Scan every place a dirt (Pinestraw) path meets a concrete path and show me the list with maps. Then, with Unity closed:
    1. Add a join patch at each end-on join and T-junction: the concrete's full width including its edge ribbons, about 1 m onto the concrete, fading from concrete to the path's own dirt colour. At a T-junction, go no more than about 0.5 m past the dirt edge on each side.
    2. Fill any grass wedge or seam between a path and the grass, or between two dirt paths, with a dirt patch.
    3. Recolour dirt-path edge ribbons that show a green line.
    4. Clear the 3D grass under every patch.
    Keep every patch a few millimetres above the ground with its edge tapered to about 3 mm. Run the independent review and a dry run first, then show me batch renders of every join.
    ```
  - **Custom tee markers** (Optional; Claude builds, you review)

    *GSPro uses its standard markers unless you set your own. This is done in the Unity scene, not GreenKeeper: the OPCD **CourseOverrides** object (Tools > Course Overrides Editor) holds one marker per tee slot. Send Claude a photo of the real marker with a tape measure in it. (Claude: at this step, ask the user whether they want custom tee markers. If yes, ask for the photo with a tape measure. If no, skip to Building the Course.)*

    ```
    Custom tee markers. My photo of the real marker is attached (with a tape measure for size). Back up the scene first. Build a low-poly model at real size (a few hundred triangles), with the logo traced from my photo, and make one version per tee set unless the course uses fewer. The editor's slots are Black, Blue, White, Yellow, Green, Red, Junior and Par 3, plus a flag texture (512x512, only the top 512x385 shows: use the template in Resources/Course Overrides), a flagpole texture and a flag wrap colour. Press Update after every change. If you use "Add Tees and Pin example" to preview, press Clear before building: the preview clones are real objects and would ship with the course. Set them in the OPCD CourseOverrides object (Tools > Course Overrides Editor), one per tee slot. Show me the model next to my photo and a view from a tee before the build.
    ```
  - **Fences and walls with Auto Fence Builder** (Optional; paid Unity asset "Auto Fence and Wall Builder", only if the builder owns it; check it supports Unity 2018 before buying)
    - Videos: [Intro and Installation](https://youtu.be/WnQFjZCzFvM), [Learning and Exploring](https://youtu.be/AbYoeuP_lvA), [Building a Custom Fence](https://youtu.be/w8xd8vHjOk4)
    - **Flow:** GameObject > Create Auto Fence Builder; Shift+click in the Scene view to place points (Show Controls to drag them; Ctrl+Shift+click adds or removes a point); pick a preset, then adjust posts, rails and sequences. Commit with **Finish and Start New** into an empty "Raw Fences" object at 0,0,0, then press **Merge Mesh Copy**, **turn the raw fence off** (otherwise it draws twice), **delete the posts the merge adds even when posts are off**, and add a **Mesh Collider** if balls should hit it. Save good settings as a preset for reuse.
    - **Dry stone wall settings that worked:** design on flat ground first; 7-8 sequence steps (2-3 shows a repeat); posts off; rail size 1 on every axis (no gaps, no stretched texture); lower it with Position Offset Y, never by scaling Y; vary each step by rotation, front-back flip and Mirror Z (never flip it upside down); the last step must join both the step before it and step 1; random small rotations off; about 0.45-0.6 m thick; check at golfer eye height and tint the material to the course's rock.
    - **Claude's part:** after the builder commits a fence, an editor script can turn off the raw objects, delete stray post children, add Mesh Colliders and swap materials. Before every build, Auto Fence Builder must be unloaded (below).
  - **New ground textures for the OPCD MAHS shader** (Optional; for looks the base textures don't have, for example red sandstone or desert gravel; at most about 4 added textures, since each one grows the project)
    - Videos: [Background and Theory](https://youtu.be/bt5Ch7lyXwk), [Quixel Mixer](https://youtu.be/SlG_5571bmM), [Inverting the Roughness Channel](https://youtu.be/H9WJtNtm7as), [Adding Textures to the OPCD Array](https://youtu.be/0a-oLVCQ1xg)
    - **Make the set** in Quixel Mixer (free with an Epic account; the builder signs in): a 2048 mix, exported with Metalness maps and the Advanced setup: Albedo, Normal, AO, Metalness, Roughness, Displacement renamed to Height, plus a custom **MAHS** map (PNG, RGBA, 8-bit: R = Metalness, G = AO, B = Height, A = Roughness), into `Assets/Resources/OPCD MAHS Resources/Extra Materials/<name>`. Avoid strong repeating features for large open areas. A free CC0 texture set packed into the same channels also works.
    - **Prepare:** invert the MAHS alpha channel (A = 255 - A; Claude does this by script); set the normal map's Texture Type to Normal map.
    - **Add to the arrays:** back up both arrays in `Assets/Resources/OPCD MAHS Resources/Arrays` first. In Window > Texture Array Creator, load the detail array at 2048 (pairs: Albedo in the even slot 2k, MAHS in 2k+1) and add the new pair at the end; load the normal array at 1024 and add the normal map in slot k. Always read the current sizes first (in the video: detail 40, normal 20, so the first new pair goes in 40/41 and normal 20).
    - **Use it:** duplicate an OPCD MAHS material, set the red detail index to the new Albedo slot (2k), turn off the base index layer and the red detail tint, then tune brightness, saturation and colour. Or put it on another channel and vertex-paint it into an existing mesh.
  - **Tree LOD check** (Claude, by script, for every tree or plant prefab used): report each prefab's LOD0 triangle count. GSPro shows LOD0 a long way out, so over about 8-10k triangles is too heavy: remove LOD0 from the LOD Group **and delete the LOD0 child mesh** (a mesh left outside the group draws twice), recalculate the bands, set the first transition near 95% and apply the prefab. In the video this saved about 11k triangles per tree. [Video](https://youtu.be/D57NF4_ZceQ)
  - **F. Building the Course** (Claude)
    - [Unload/Purge Auto Fence Builder](https://youtu.be/239azMVgIqw) (if installed)
    - [Building Your Course File (11/2025)](https://youtu.be/ZonDhtFhZhI)

    ```
    Back up the scene first. Wait for scripts to finish compiling, unload the Auto Fence Builder if it's installed (its Inspector > Global > Refresh/Unload > Unload Unused Assets; otherwise every fence model ships in the build, a gigabyte or more), check that no raw Auto Fence Builder fences are still switched on, no Course Overrides preview tees or pins are left and no Overhead Image Creator is enabled, and compress the lidar package's 8k images. Then run Build Course and keep a roll-back copy of the first working build. Tell me when it's ready to fly in Unity.
    ```

    Claude builds in batch mode with the Unity window closed. **Build Course settings** (also the steps if the build has to run in the editor):
    1. **GSP > Build Course**.
    2. **Course Directory:** the course's **Course Build** folder (or GSPro's Courses folder, if GSPro is on this PC). Change it with **Change Save Location**.
    3. **Scene File:** the working course scene (usually named after the course, ending in **\_gsp**); never ImportTerrain or SampleScene.
    4. **Terrain Colliders:** every **"Disable … Collider"** box **ticked**. The course meshes do the colliding in GSPro.
    5. **Build Course**, then wait (several minutes). Dialogs:
       - **"Unable to Complete Course Name Check Service"** (no internet): **Continue** for an interim build; check online before the final build.
       - **"Course Name Already In Use"**: **Exit Build Course Tool**; save the scene under a new name first, unless it's an update of your own released course.
       - A list of **Spline / Collider / Mesh Parent errors**: **Cancel Build**, fix them, and build again.
    6. When the log says **"Course Build Completed"**, Claude checks the files and the build log, and keeps a roll-back copy.

    **Check mesh names before the final build.** Make sure every green and tee box is named after the hole it sits on. GreenKeeper doesn't care, but correct names avoid confusion later.

    ```
    Before the final build, check every green, tee, fairway and bunker mesh name matches the hole it actually sits on (compare positions with the GreenKeeper hole data or Google Earth). List any mislabelled meshes and rename them after my OK, then rebuild.
    ```

    **Check for leftovers before every build.** Two things slip through easily: a marker group left switched on shows as white blocks in the game, and a switched-off Outer terrain leaves nothing beyond the course.

    ```
    Before every build, list any active object that uses a built-in mesh (cube, sphere, capsule, cylinder, plane, quad), a built-in or Default material, or a missing material, and any active marker group (GV_ or TREES_). Back up the scene, switch them off with my OK, and list again: it must be empty. The plants come from the Arborist file, so switching a marker group off removes no trees. Also check the Outer terrain GameObject is active in the hierarchy, not just its component settings.
    ```

    **Check the lake-bed colliders before every build.** The OPCD build turns off the terrain's collision by default, so in GSPro the lake-bed mesh is the only thing under the water. Every lake-bed MeshCollider must point at its own mesh, or a ball hit into the lake falls out of the world and GSPro gives a rehit instead of a water penalty. Re-check after Set Mesh renames meshes and after any lake-bed mesh is swapped for an edited copy.

    ```
    Before the build, check every lake-bed and water-area mesh: each MeshCollider must point at a real mesh (the same one its MeshFilter shows). Then drop test rays straight down inside every GreenKeeper water hazard (about a 1 m grid, plus every 0.25 m along the shorelines) with the terrain colliders OFF, as in the game, and report any spot with nothing underneath or only the underside of a triangle. Back up the scene, fix any empty colliders, rescan, and only then build. List any small seams a ball could slip through, with your fix.
    ```

    **Water seams.** Where edge meshes meet over a hazard with no lake bed under them, a ball can slip through the gap. Add a hidden floor instead of reshaping the visible meshes: a collider-only mesh (renderer off, deep-rough physics) a few centimetres under the lowest nearby surface, along the seams only. Test it without saving, get your OK, save, then rerun the drop-ray scan with the terrain colliders off. Target: 0 holes and 0 ball passes. Rerun it whenever the lake, blend or rough meshes there change.

**Checkpoint:** you fly the whole course in Unity before any planting. Claude opens Unity through the Hub with the scene loaded. Press **Play**: you start behind hole 1's tee (see the Camera fix). **Click once inside the Game view** so it gets the keyboard, then fly with:

- **W / S** (or Up / Down arrows) to move forward and back;
- **A / D** (or Left / Right arrows) to slide sideways;
- **E** to go up and **Q** to go down;
- **hold the right mouse button and drag** to look around;
- **hold Left Shift** for faster.

Press **Play** again to stop. Save only after stopping (changes made during Play aren't kept). Check every hole: turf, bunkers, 3D grass, no flicker, and the frame rate in the Game view's **Stats**. Arborist is introduced in Phase 6.

**Ditches and channels need the terrain lowered.** Anything built below the course surface in Blender (a concrete drainage ditch, a channel, a culvert) needs the Unity terrain lowered there, or it shows filled with terrain in GSPro. Claude makes a centre-line file for each one and lowers the terrain along that line by script, about 0.6 m wide, below the channel floor. Then it checks in Play mode that the channel is open.

**Key rule:** never build while scripts are still compiling.

## Phase 6: Trees from lidar

**What you'll do:** put every real tree where it actually stands.

**First (Claude):** check that the lidar download finished and the tree maps are built, and build any that are missing before placing trees.

**Three reviews before you see any trees (golden rule for this phase).** Every batch of about 3 holes goes through three reviews; the third is yours, in the app, before anything is written:
1. **Claude** plans the trees and deep rough and runs its own checks: every tree group is matched to that hole's photos, and nothing stands on paths, dirt roads, the ditch, walls, water or play surfaces.
2. **A fresh review agent** (not the one that planned) compares each hole's previews with your photos for that hole. It lists every mismatch: kind, size, density, gaps, trees on surfaces, palms/poles, and deep rough on roads or paths. Claude fixes what it finds.
3. **You** review it in the app: one side-by-side sheet per hole (your photos on the left, a preview from the same spot on the right) and the labelled plan with the locator. Claude sets the step to review and waits for Approve or Ask for changes (a numbered fix list), and keeps planning the next batch meanwhile, but writes nothing. (With a helper chat, the helper gets "HELPER REVIEW NEEDED - holes N-N" first and answers "HELPER APPROVED holes N-N" or a fix list.)

Only after every batch is approved do you get one whole-course summary and the "Write trees" approval in the app (an Arborist OK, golden rule 23). Writing needs no Arborist clicks. Claude writes arboristdata.dat with the toolkit and also writes the arboristspawnpositions.json that Arborist's Save would make, with Arborist closed and everything backed up.

**OPCD videos**

- **VII. Planting Vegetation**
  - **B. Planting using OPCD Arborist** (Claude)

    *Watch these videos if you want to build it yourself:*
    - [OPCD Arborist Written Guide](https://docs.google.com/document/d/1TUjEhPmkEVzPajD-GG14XsRcg9XqHrV5yl9NCldhkmg/edit)
    - [Cooke23's Beginners Guide Video](https://www.loom.com/share/f93b8d20cfac401ca6a30abe76e7766b)
    - [1970KAustin's Field to Forest series](https://www.youtube.com/playlist?list=PLSVaNhf_G64UbnnnX3C2es9leVJve6RvD)

**Arborist import tips** (these apply to every import in Phases 6-8)

- Map each row one by one. In Arborist v202601181106 and later, the row's picker (search, click the item once, **Select**) sets that row; in older versions, use the row's own dropdown. Either way, check the row's dropdown shows the item before clicking Import.
- Terrain: pick **Outerplot** if it's listed; if only **Terrain (Inner)** is offered, Outerplot is switched off in Unity: switch it on and rebuild before going further.
- The import picker is the only place that shows item heights, and it only opens after **Load** finds a marker root. The Edit Biomes > Add picker shows no heights (and clicking an item there adds it); close the Edit Biomes panel to see the picker's first column.
- Click **Import once**. A double-click imports everything twice.
- The package is named after the last letter of the Unity root (GV\_Lake1**A** becomes package "A"), so use a new flat root for every import.
- Check each item's own height in the import picker (shown on the right after clicking it) and scale markers as target height / item height.
- Some items (e.g. grass\_3) aren't in the picker: import a stand-in, then Edit Biome > Swap to the real item.
- After the Arborist import is checked and saved, Claude disables the Unity marker roots and rebuilds, so the cubes don't stay in the course.
- Claude can't Ctrl/Shift+click in Arborist's window (drawing masks, deleting by click), but it can edit the Arborist data file directly to remove, move, recolour or thin plants. See below.
- Moving around in Arborist: Left/Right arrows turn, Up/Down or W/S move forward/back, Q/E move down/up (very sensitive, tap lightly). Right after opening a course, move the mouse outside the Arborist window, because the camera follows the cursor.

**First time in Arborist: reading item heights (Claude, with your OK).** Claude scales each marker cube as real height / item height, so it needs each item's own height before the real import. Claude first checks earlier projects' notes (e.g. `ref_heights.txt`) and only reads heights it doesn't have:

1. **Claude:** checks the marker cubes, saves the scene and builds the course in batch mode.
   - **Readiness check before Arborist opens.** Claude runs `scripts\check_arborist_ready.ps1` (read-only). It checks that Arborist's and GreenKeeper's `AesDecrypt.dll` (the file that unpacks the course) is present and a valid 64-bit file, which antivirus is active, and whether Arborist's last log shows that file failing. On **READY**, carry on. On **NOT READY**, Claude stops and gives you these options:
     - **A third-party antivirus is active (often a McAfee trial that came with the PC):** it can quarantine `AesDecrypt.dll`, and Arborist then sits at "Loading Course... 0%". **Removing McAfee is safe** if you don't use it: Windows Settings > Apps > Installed apps > McAfee > Uninstall (also "WebAdvisor by McAfee" if you like), restart if asked, and Windows Defender switches itself back on, so you're still protected. If you want to keep it, restore the file from its quarantine and exclude the Arborist and GreenKeeper folders instead.
     - **The DLL is missing or damaged:** run the Arborist (or GreenKeeper) launcher once so it re-downloads its files, then Claude re-runs the check. If it's still missing, download the app again from the OPCD Downloads drive (Claude tells you the size first).
     - Antivirus settings are yours to change; Claude never changes them.
2. **Claude (after your Arborist OK):** starts Arborist from its launcher and opens the course it just built (the .gspcrse in `Course Build\[COURSE]_gsp\`). The first load can take a while and may look frozen; wait until the course shows. Move the mouse outside the Arborist window straight away (the camera follows the cursor). Bring Arborist forward by clicking its window; never use open\_application (it starts a second copy).
   - **Arborist setup (required, before anything else in Arborist):**
     1. Menu (top-left icon) > **Arborist Menu** > **Terrains**. In **Terrain Settings**, under **Unity Terrains**, tick the course terrain (e.g. **Terrain (Inner)**) so it's turned on. Leave its source (TerrainSourceID1) as is and leave **Draw** off unless you want Arborist to draw the terrain. Toggling a terrain makes Arborist back up and restore its store; wait for it. Close with the red **X**.
     2. Menu > **Course Settings** (optional): **Satellite Image Path** (Browse to a straight-down Google/satellite image of the whole terrain, aligned to the course) and **Terrain Size** (the terrain width in metres, e.g. 2250). Only fill these in if you're using a satellite image under the course; otherwise leave them blank. Close.
     3. Claude records what was set in HANDOFF.md.
3. Arborist menu > **Import Vegetation** > **GameObjects**. Set terrain to **Outerplot**.
4. Type the marker root name (e.g. `TREES_H01`) and click **Load**. One row appears per marker name (e.g. oak, pine, sycamore).
5. On each row, open **that row's own dropdown/picker**, search for the item (e.g. `Desert_Acacia`, not `Desert_Acacia_Bare`) and click it **once**.
6. Read the two numbers under the preview: the **left** one is the marker size, the **right** one is the **item height**. Record the right one.
7. **Don't click Import.** Close the import window, then close Arborist **without saving** (the cubes get rescaled and the course rebuilt, which rewrites the course file Arborist has open).
8. Claude records the item heights in HANDOFF.md and `ref_heights.txt`.

Claude then rescales the cubes, saves and rebuilds, and the real import follows with the same window (step 3 onward, but this time map every row and click Import once).

**Editing Arborist data directly (the big time-saver).** Arborist keeps every placed plant, biome and colour in `arboristdata.dat` next to the .gspcrse in the course folder. It's encrypted, but Claude Code can decrypt it, edit it and encrypt it again with a byte-identical round trip. This lets Claude clear cart paths, recolour whole packages and thin out woods in minutes, with no clicking. Things to know:

- Only edit it while Arborist is **closed**, and back it up first.
- Install the edited file in **both** the Course Build folder and GSPro's Courses folder, and check they match.
- The plant position offset differs between courses (for example +1000 m, or plain Unity coordinates). Check it against a known imported plant before writing anything. Plants are stored in 100 m cells (cell index = floor(x/100) x cells-per-side + floor(z/100); check this against the cells Arborist wrote).
- **Tints in the file:** tree leaf tints must be green-led (green highest, blue lowest) with saturation left at 1.0, and keep each item's own tint alpha.
- A new item can only be written once it's in the file: add it by a one-off import (which also gives its height) and save, then copy it.
- Never save a rejected state as a "technical step": restore the backup instead.
- Arborist opens at the camera position saved in the file, so Claude can set exact, repeatable before/after views.

```
Arborist data. Arborist is closed. Back up arboristdata.dat from the course folder. Decrypt it (the key is in Assets\Arborist\Editor\ArboristHelper.dll), confirm a decrypt/encrypt round trip is byte-identical, and write the method into HANDOFF.md. Then [WHAT TO CHANGE: remove / move / recolour / thin which plants, where]. Log every changed plant to a CSV. Re-encrypt, install the file in BOTH the Course Build folder and GSPro's Courses folder, and set Arborist's saved camera to before/after views so I can check. Don't open Arborist yourself.
```

**Steps (about 1 build and 2 Arborist openings per batch of holes)**

**Choose a mode first. Claude asks you once, at the start of Phase 6:**

- **Guided mode (the steps below):** you pick the tree items from the look book, approve the plan per batch, and Claude asks for any missing photo along the way. Slower, but you steer every choice.
- **Auto mode:** Claude places everything in one pass with no questions. That covers the trees on every hole, the deep rough and native vegetation, and the understory under the trees. It uses the lidar, the Google Earth shots, your photos and screenshots, and the toolkit's item library.
  - Claude decides each tree kind from crown shape and colour plus its own reading of your photos, and picks the closest Arborist item for each kind.
  - It records why for every decision.
  - **You decide at the end:** one review page (each kind with the chosen item and 2-3 alternatives, plans, previews, low-confidence groups), one look in Arborist, then one message with any changes. Claude re-writes in minutes, then you save.
  - Expect to swap some kinds at the review.
  - Tall narrow "palm or pole?" spots and anything that would be planted on a playing surface are never placed automatically.
  - Message: *"Phase 6 and 8 in auto mode: run the toolkit's auto mode (README) for holes [N-N]: photo calls in auto\_calls.json, plant-all, arb-write, then show me the review page and tell me when to open Arborist. Don't ask me anything before the review."*

**Claude uses the OPCD\_Claude\_Toolkit for every step below** (its README lists one command per step, each with a built-in check). It fills in `course_config.json` once and runs the commands instead of writing new code. If a command is missing or fails, Claude stops and tells you rather than improvising. Toolkit commands are shown in brackets.

1. **Claude** proves the coordinates first: control points at the tee and green centres, every one under 1 m.
2. **Claude** finds every treetop in the canopy height map from public lidar (or the Google Earth shots if none exists) and drops trees on playing surfaces or within 1.5 m of cart paths. These are the positions; they're usually right first time. [`trees-detect --hole N`]
3. **Whole-course TREE LOOK BOOK, before any planting.** Claude goes through every hole's photos, lists every tree kind on the course, and shows your photo crops next to 3-4 Arborist candidates per kind (no seasonal or red-"!" items unless your photos show them). **You pick one item per kind, once.** Claude asks now for any missing "Hole #, Fairway/Green/Tee shot". The picks go in HANDOFF.md and are used on every hole. [`lookbook --spec`; picks saved in `tree_look_book.json`]
4. **One build + one Arborist visit for templates and heights.** Claude puts one small marker cube per look-book item that isn't in the Arborist file yet, saves and builds, then (after your Arborist OK) opens Arborist and imports them once, reading every item height in the import picker, and saves. Readiness check before opening, Arborist setup (Terrains on) first. [`check-arborist`; Unity helper `prep/ClaudeMarkers.cs`; `find-key` once Arborist has saved]
5. **Per batch of holes, the plan.** Claude groups the trees, matches each group to that hole's photos, and shows a **top-down plan with every dot labelled by kind and Arborist item** plus, for every hole, previews from the tee, fairway and green photo spots side by side with your photos. The review agent (golden rule 8) checks those previews against your photos first. An overlay with positions only isn't enough to approve. Batches: your first hole on its own, then about 3 holes per batch (skipping holes already done). You OK each batch once, and the next batch starts only after that. [`trees-group`, `trees-assign --kinds`, `plan`, `previews`]
6. **Direct write** of the approved batches into `arboristdata.dat` (Arborist closed, backed up) with the approved look-book tints. No new tint guesses; a new item's tint is tested on one hole first. [`arb-write --holes ...`: backs up, checks every other plant is unchanged, installs, logs, then runs the billboard check (diagnostic only)] The toolkit installs only when asked: after the review and your OK, Claude runs `arb-install` (it backs up first and refuses while GSPro is running). The toolkit no longer ships a tree item library (it held other courses' data): Claude builds one from your own Arborist files with `prep/build_item_library.py`, or takes missing items from a donor Arborist file.
   - **Billboard check (diagnostic):** `arb-billboards check` decodes each item's baked far-view picture. Testing showed the far view follows the leaf tint, not these pictures, so `arb-billboards brighten` doesn't change it (see Phase 8, Colour pass, point 7). Check a GreenKeeper tee shot that looks across distant scrub.
7. **One Arborist look, then one save** after your OK (Claude backs up first). If something's wrong, Claude restores the backup and fixes only that group.
8. Marker roots in Unity are switched off and rebuilt together with the next Unity change, not separately.

**Message to Claude Code**

```
Phase 6, trees. Back up first. Hole [N] first, then the rest after my OK. Use the OPCD_Claude_Toolkit commands from its README for every step (fill in course_config.json first); don't write new code for a step the toolkit covers, and tell me if a command fails:
1. Prove coordinates with 4-6 control points (green centres), error under 1 m, and give me one test tree to check in Arborist.
2. From the canopy height map (or, if there's no public lidar, from the straight-down Google Earth shots), detect treetops (window grows with height), split overlapping crowns, record position, height and crown radius.
3. Drop trees whose trunk is on a playing surface or within 1.5 m of a cart path; pin missing trees top-down from the Google Earth shot.
4. Don't plant any tree without checking it against photos of that hole: match every tree group to my tee, fairway and green shots for the hole and the Google Earth shot. If you can't match a tree with the photos you have, stop and ask me for the photo by name (Hole #, Fairway shot / Green shot / Tee shot). Identify tree kinds from every image available: my frames and photos ([PHOTO FOLDER]), Google Earth (aerial, 3D and Street View), and the course's own website and social media photos. Cross-check with local sources on what grows there: the course or club's descriptions, county or city tree surveys, native plant society and university extension lists, and the regional plant list. Give me a short list of species with where each one grows on the course and which source backs it up, and match each to the closest Arborist item.
5. Build the whole-course TREE LOOK BOOK (my photo crops next to 3-4 Arborist candidates per kind) and let me pick one item per kind; never pick it yourself. Record my picks in HANDOFF.md.
6. Get every picked item into the Arborist file and read its height in one build and one Arborist visit (one marker cube per item, scale = height / item height).
7. After hole [N] is approved, roll out in batches of about 3 holes (skip holes already done). For each batch, show me a top-down plan with every tree labelled by kind and Arborist item, plus previews for every hole from its tee, fairway and green photo spots side by side with my photos. Run the review agent (golden rule 8) on those previews first and fix wrong kinds or tints before I see them. Set the batch to review in the app and wait for my Approve (or a fix list). After every batch is approved and I've given the "Write trees" OK, write straight into arboristdata.dat with the look-book tints, and let me look once in Arborist before saving.
```

**Checkpoint:** the overlay matches the aerial; the test tree lands where it should.

**Tree rules (Claude follows these; the user doesn't need to do anything):**

- **Download only what the course needs.** Check which lidar tiles actually cover the course before downloading, state the size and wait for the OK, then download in the background with a status every 10 minutes (Phase 2). At the start of this phase, check the download finished and the maps are built.
- **Prove the lidar lines up with the course terrain first.** Compare 40 x 40 m patches of the lidar ground with the OPCD terrain at each tee and green centre (edge correlation). Every point must be under 1 m.
- **If the lidar only has "unclassified" and "ground" points**, roofs, pylons and power lines look like trees in the canopy map. Drop them by crown shape (no real crown, or very tall and very narrow) and by colour (not green in the aerial). Flag tall narrow ones as "palm or pole?" for the user rather than guessing.
- **Minimum tree height:** 2.5 m in mown rough (small trees there are real course trees), 4 m in deep rough and canyons (lower woody plants are brush, planted later).
- **Sample the aerial at true positions.** If the imagery was found to be offset from the lidar, read crown colours at the shifted spot.
- **Cart-path rule needs traced paths.** If the cart paths aren't traced yet, say so and note the 1.5 m rule as still to do.
- **Marker cubes:** Claude places them with a Unity helper while Unity is open. One cube per tree, named by kind, standing on the course meshes (raycast down), with no collider, all under one flat root (e.g. `TREES_H01`). The scene isn't saved until the user has looked.
- **Item heights:** use heights already measured on earlier projects. Any missing height is read in the Arborist import picker (see "First time in Arborist" above) before the real import, and the cubes are rescaled. Until then, mark that kind's scale as a placeholder.

**Picking the right Arborist tree for each spot (Claude must follow these).** The lidar gets the positions and heights right; the hard part is choosing the matching tree. The user makes that choice from photos:

- **Make a tree look book first, and let the user pick.** For each kind of tree on the course, crop the user's photos of it, and put them side by side with 3 or 4 candidate Arborist items (screenshots of each item from Arborist's import picker or in the course). The user picks the closest match for each kind. Claude never picks the item on its own.
- **Record the approved choices in HANDOFF.md as the TREE LOOK BOOK:** for each kind, the Arborist item name, the tint, and the photo it was matched to. Reuse the same item for that kind on every hole; don't re-choose per hole.
- **Kind per spot comes from that spot's evidence:** lidar crown shape (tall and narrow with a pointed top = pine or conifer; broad and rounded = sycamore, oak and the like) and the crown's colour in the straight-down aerial. If a group is unclear, ask the user rather than guess.
- **Avoid seasonal and special variants** (names with Fall, Autumn, Bare, Dead, Winter, Snow, Dry, Young and so on) unless the user's photos for the chosen look show them. Check the exact item name before writing (for example Desert\_Acacia, not Desert\_Acacia\_Bare).
- **Tints only shift the colour toward the photos; they don't change the kind.** If the shape is wrong, change the item, not the tint.
- **Before writing anything, show a top-down plan:** each tree as a dot labelled with its kind and Arborist item, plus a view from the photo's spot next to the photo. Wait for the user's OK.
- **Fix only what the user points out.** Don't swap the whole hole to fix one group.
- **If the user rejects a group twice, stop guessing.** Ask the user to circle the groups on a top-down screenshot and write the kind next to each ("tall pines", "yellow sycamores", "willow bushes"), then pick the item for each kind with them from the look book.

**Faster tree placement (once the first hole's trees are approved).** Claude:

1. **Writes trees straight into `arboristdata.dat` instead of using marker cubes.** With Arborist closed and the file backed up, it uses an item you've already planted (and approved) as the template, copies it to each approved tree position (check the position offset first: it differs between courses), sets height and tint, re-encrypts, installs the file in **both** the Course Build and GSPro Courses folders, and logs every tree to a CSV. Test it on one hole first: you open Arborist only to look, with no rebuild and no import.
2. **Batches the rest,** then one look in Arborist, instead of a round per hole.
3. **Collects every item height in one Arborist visit** (if it uses marker cubes at all), not one visit per tree kind.
4. **Keeps rebuilds short:** builds in batch mode with the Unity window closed, keeps 3D grass and 8k textures switched off during tree work (back on for the final build), and only rebuilds when something in Unity actually changed.
5. **Checks the drive:** if the project is on a USB drive, it tells you how much faster builds and Arborist loads would be from the internal drive, and whether there's room to move it there.

**Performance budget (Claude applies it while planting, golden rule 42).** On one course, trees cost about 21 benchmark points and runtime grass about 15, which meant hours of testing at the end. Build them light from the start:
- **What testers want:** a GreenKeeper score of about **90 or more**, with no hole (or almost none) averaging more than a few fps under the machine's target fps (on a high-end PC GreenKeeper set 170 fps at 1920x1080 Ultra).
- **Where the cost was on one finished course** (same PC and settings): no plants 100; trees only (~4,800 trees) 79; plus scrub and brush (~22,000 plants) 72; plus runtime rough grass 56. It took a day of fixes to reach 65, and most of what would have reached 90 would have changed the look. Budget while planting instead.
- **Trees:** LODFactor about 0.75 (0.6 for giant trees); shadows only on trees near play; watch the trees in view from each tee (the worst hole on that course had the densest view: ~240 giant oaks within 400 m of the tees).
- **Giant trees only on edges:** the outer row facing play and specimen trees; behind them, medium oaks or smaller models. Budget about **150 giant trees or fewer within 300 m of any hole line**, and no tee view with more than about **100 giant trees directly visible within 400 m**. The slow holes on that course had 550+ giants within 300 m; the fast ones under 120 with a similar total tree count. The giant model is the problem, not tree count alone.
- **Tree budget per hole:** about **800 trees within 300 m of the hole line** (the fast holes had 750-1,000, few of them giants).
- **Never stack trees:** no trunk inside the inner half of a bigger tree's crown. On that course 470 such trees couldn't be seen and still cost frame rate.
- **Billboards, set once now and render-checked from 3 tees:** big trees (giant and big oaks, sycamores) switch to billboards sooner (RenderDistanceFactor about 0.7), with **BillboardBrightness raised (about 3.0 was needed)** so distant treelines match the full models. At brightness 1.0 the switch turns treelines dark or black 350-450 m out. Pines whose distant model turns black keep a higher LODFactor (about 2.0); check with renders, not by guessing.
- **Quick check while planting:** count the trees directly visible from each tee (a sight-line script); any tee over the giant budget gets its back rows changed now.
- **Scrub and small plants:** LODFactor about 0.7, no shadows, fuller shrubs instead of many small ones.
- **Runtime grass:** dense grass items at 0.7 m spacing or wider (0.55 m was ~38% more clumps for little visible gain; 0.85 m in big native areas), RenderDistanceFactor about 0.45, no shadows, never two grass biomes on the same ground (check mask overlap: one course drew 6.4 ha twice) and no near-duplicate grass items in one biome.
- **Keep the Arborist file clean:** after re-importing packages, check for plants whose item no longer exists in any package (one file carried 22,000 of them, 45% of all plants: not drawn, but they slow every tool). Also remove exact duplicate instances (same item, position and scale), and remove orphans' spawn-file entries with them.
- **The score follows each hole's worst moment.** GreenKeeper's score tracks each hole's minimum fps far more than its average, so general savings stop helping once only a few spots are slow. On one course, a whole-course score of 75 needed every hole's minimum at about 140 fps or more on the build PC (an estimate from that course's runs, not GreenKeeper's formula). Fix the holes with the lowest minimums first.
- **Giant trees in dense stands cost the most.** Give the biggest tree items a lower LOD (about 0.6) and thin trees that can't be seen from any tee, fairway, green or the benchmark flyover path (check with sight lines): mostly deep inside stands and behind tree lines. Keep the outer rows and every tree along the edge of play, so the woods still look full from other holes and when a ball goes in. Switching trees to billboards sooner can turn far trees dark, so check the tee views.
- **Minimum to continue** (on the build PC, 1920x1080 Ultra): the course without plants about 100; after trees **85** or more with no hole minimum under about 110 fps; after scrub and grass **90** or more with no hole averaging more than a few fps under the target. A rough guide from one course's runs (not GreenKeeper's formula): hole score ≈ (hole minimum fps − 40) ÷ 130 × 100, capped at 100, and the course score is about the average of the 18. Starting points, not rules.

**Quick benchmark** (Both; after the trees are written, and again after Phase 8). Claude makes the splash image if GreenKeeper needs one, and guides you through one clean benchmark run in the app (golden rule 42). If it's more than about 10 points below the budget, or one hole stands out, Claude finds the cause on that hole (trees in view, item, LOD, shadows) and fixes it before moving on.

**Key rule:** tree positions come from lidar or a straight-down shot only, never from photos or tilted views.

## Phase 7: Lake reeds and shorelines

**What you'll do:** reeds and bank plants exactly where the real ones grow.

**Steps**

1. Per lake, a straight-down Google Earth shot decides where reeds go; gaps where mown grass meets the water.
2. Reeds stand in the water, not on the bank. Bank brush only where the shot shows it.
3. Marker height comes from the water surface (not the lake bed), and size = target height / item height.
4. Name any ponds to skip and any dry beds (brush, no reeds).

**Message to Claude Code**

```
Phase 7, lakes. Back up first. Lake [NAME/HOLE] first; skip [PONDS]; treat [DRY BEDS] as brushy hollows with no reeds.
1. Open the lake in Google Earth by its coordinates, take a straight-down shot and fit it to the outline (IoU >= 0.85; fit on nearby bunkers/greens if plants cover the water).
2. Find where the shoreline plants really are before placing anything: use the public lidar (USGS 3DEP) canopy height map for 0.3-2.5 m tall returns right at the water's edge (0.4-4 m for bank shrubs), the green/tan fringe along the banks in the Google Earth shot, and my photos/frames. Mark thick, thin and mown (no plants) stretches and show me that map first.
3. Reeds IN the water, 0.1-2.7 m from the waterline, ~1 m spacing, 1.5-2.5 m tall, about 1/3 cattail and 2/3 reed bush, following that map with gaps at mown banks.
4. Bank brush only where the lidar and shot show it, stopping 1 m short of yards. Mix in a few tall grasses among the reeds (no white or pink plumes).
5. Markers: cubes, height from the top raycast hit (water surface), scale = target height / item height, a new flat root per lake.
6. Colours from the palette sheet; tan-textured items get a near-white warm tint, never a tan tint; nothing untinted grey.
Show me the Google Earth overlay and counts, give me the import mapping, and tell me where to park the camera for before/after.
```

**Checkpoint:** before/after of the first lake next to Google Earth.

**Key rule:** take reed heights from the water surface and scale = target height / item height.

**Shoreline rules:**
- **Check the photos before planting any reeds.** Where turf runs to a stone or rock edge, plant no reeds: bank shrubs only, on land, on the dark crowns or hedge bands the aerial and photos show.
- **Check the shoreline classifier against the aerial colour.** A bank traced as Rough that shows tan (not green turf) in the aerial is unmown. Stay 1 m+ off the dark wet edge.
- **Clipped hedges along a bank** (seen in tee photos) get a continuous row about 0.9 m apart in a dense rounded item, not scattered wild bushes.
- **Cap shore scrub at bush height.**
- **Plants on a bank** take their height from the lake-bed mesh where it exists, else the terrain.

## Phase 8: Native vegetation, woods and ravines

**What you'll do:** brush, meadows, woods understory and ravines that match the real course.

**With the OPCD\_Claude\_Toolkit (recommended):** Claude does the deep rough, native scrub and the understory under trees in one pass (`deeprough`, or `plant-all` in auto mode), straight into the Arborist file - no masks to draw and no rebuild. It plants only the traced Deep Rough (never playing surfaces, mown rough or within 1.5 m of cart paths), covers all the vegetation your course really has (heavy scrub stays heavy), uses fuller shrubs so the count stays reasonable, and sizes every plant from the lidar: measured at its own spot, or the median of the scrub measured nearby where the lidar can't see under dense brush. Shrubs under trees come from lidar returns that pass through the crowns. Previews (top-down and low views from the tees) come before you open Arborist; colours are fine-tuned in Phase 9. Biomes are still used for grass and meadow groundcover. The steps below are the manual way.

**Steps**

1. For each hole, decide from your frames what each area really is (open grass, dry grass, brush, woods, ravine) before planting.
2. Open slopes stay open. Brush only where the frames show bushes, in natural clumps, from the local plant groups.
3. Dense cover (meadows, thickets, woods understory) uses Arborist biomes, not markers: grass and plant items ignore marker size. Duplicate a biome that already looks right and set height and density there.
4. **You** draw masks and paint biomes from Claude's tracing guides; Claude can't Ctrl+click in Arborist.
5. Nothing within 1.5 m of cart paths, inside yards or on playing surfaces.
6. **Native scrub that runs to the rough line:** where your photos show scrub touching the rough, plant the deep rough edge to edge (plant centres about 1 m from the mown edge, crowns not over mown grass, 1.5 m from paths) and fill the bare patches. A wide bare margin (for example 6 m) makes a course look thin. Match each hole to its own photos (cover, colour, mix, height), and leave open holes and meadows open.
7. **Change vegetation in steps:** before changing plants to fix a view, sample which ground that view actually shows (by hole and distance). Distant slopes often belong to other holes or out-of-play land, and past about 150 m they are drawn as distance pictures. Then set a frame-rate floor, trial on two holes, measure the slope colour (mean RGB) against the photos, benchmark before and after, then roll out. Check that no tee view is newly hidden, from the tee edges as well as the middle.

**Message to Claude Code**

```
Phase 8, hole [N] vegetation (frames attached; Google Earth shot in reference_photos). Back up first; don't move my hand planting. If the OPCD_Claude_Toolkit is present, use its deeprough / plant-all commands (README) for the deep rough, native scrub and understory and show me its previews before I open Arborist; use the steps below only for what the toolkit doesn't cover (grass and meadow groundcover, rocks).
1. Before planting, write down what each area really is from the frames: open grass, dry grass, brush, woods, ravine.
2. Open slopes stay open grass with scattered trees and boulders. Brush only where the frames show bushes, in clumps of 3-10, from the local plant groups. Nothing brighter or more colourful than the real course; no lone bushes.
3. Dense cover: duplicate an existing biome that already looks right, set height/density there, and give me a tracing guide for any mask.
4. Woods understory: sunlit, natural shrubs with sticks and leaf litter, matching my frames.
5. Ravines: a narrow strip of brush and dry reeds along the channel; banks stay mown.
6. Nothing within 1.5 m of a cart path, inside yards or on playing surfaces. Palette colours and the tint rule.
7. Place rock prefabs from my placemarks.
Show me the plan on the Google Earth shot with counts, then tell me where to park the camera for a side-by-side with my frame.
```

**Message to Claude Code: colour pass after planting**

```
All planting is done. Back up the Arborist files first. Audit every Arborist item into one sheet and unify each group (trees, brush, grass, reeds) into one palette from my frames, with gradual transitions; log old values. Arborist must be closed. Remember tints multiply with the texture and can only darken: for each item set the tint to white, read the bare texture colour, then set tint = target / bare colour per channel (lower saturation for wrong-hued textures; near-white warm tints for tan textures). Remove off-palette species the real course doesn't have. Paint dirt and leaf litter under trees where my photos show it, and a narrow natural band at water edges (no hard halo). Show me before/after from 4 fixed views next to my photos, plus a change log and restore steps.
```

**Watch out:** clicking **Refresh** in Arborist's Edit Biome resets that biome's item tints. Re-check colours after using it.

**Colour pass without reading textures.** The item textures are locked inside Arborist's asset bundles.
1. Install a TEST copy with every item tinted white (keep the real file aside).
2. Take a screenshot in Arborist from one camera spot.
3. Restore the real file.
4. Tint (linear) = target / bare colour, where target = Arborist turf × (photo scrub / photo turf), which cancels the difference in exposure.
5. Check the method on an already-tinted shot: approved / bare should give back the old tint.
6. Cap blue at the green value: blue must stay the lowest channel.
7. **Check the far view too, not only close-ups.** Far plants are drawn with the leaf tint, so a leaf tint change shows near and far. Keep the billboard tint equal to the leaf tint for tidiness only. Check a GreenKeeper tee shot that looks across distant scrub (and GSPro, for the final call) after every tint change. In a loud test, GreenKeeper drew near and distant plants with the item's leaf tint and ignored the baked far-view pictures and the billboard tint completely, so don't expect `arb-billboards brighten` or a billboard-tint change to alter the far view. GSPro hasn't been loud-tested; if it matters, run the loud test (point 9) in GSPro.
8. **Black distant plants:** check the leaf tint, the LOD (distant low-detail meshes can read black: raise LODFactor for those trees), and the outer terrain picture (Troubleshooting), in that order. File format, for the billboard check: each item stores its far-view picture inside arboristdata.dat (`BillboardTexture` = base64 of a 4-byte length + gzip of a base64 PNG, 8 views).
9. **If two changes in a row make no visible difference, stop changing the art and run a loud test.** On a test copy, set the suspect setting to a loud colour (magenta or red), one setting per colour, and take the same tee shot. Whatever turns loud is what the game really draws. Then restore the file. (The toolkit's tint safety check may refuse a loud tint: write the test file with the check turned off for that one write, and never install it.)

**Clean-up audit:** check every installed plant against the surfaces. Small approved trees standing in rough are normal; a trunk on bunker sand is not.

**Message to Claude Code: clear cart paths and playing surfaces**

```
Clean-up pass. Arborist is closed. Back up arboristdata.dat. Using the course meshes, remove every Arborist plant that sits on a fairway, green, tee or cart path, within 1.5 m of a cart path, or on mown rough the real course keeps clear (check Google Earth), and any tree whose trunk is within 0.5 m of a path. Add exclusion masks along the path buffer so painted grass can't grow back there. Give me a per-hole table, a CSV of every removed plant, and before/after views. Install the new file in both the Course Build and Courses folders.
```

**Message to Claude Code: plants too close to a fairway**

```
On hole [N], the [plants] along the [left/right] side of the fairway are too close (screenshot attached). Arborist is closed; back up arboristdata.dat. Measure each plant's distance to the fairway mesh. Push every plant within about 14 m away from the fairway along its own away-from-fairway direction (about 4 m for the closest, tapering to 0 by about 12 m) so the strip keeps its shape and its mown gaps. [Optional: replace them with ITEM in the same colours as the course's other brown brush.] Keep them out of water and at least 1.5 m from cart paths. Show me before/after from the same view.
```

**Message to Claude Code: tree crowns over tee boxes**

```
Check every tee box for tree crowns hanging over it. Arborist is closed; back up arboristdata.dat. Estimate each nearby tree's crown radius from its species and scale, and move any tree whose crown + 1 m reaches a tee box straight away from the box onto rough (no closer to paths or other surfaces). List each moved tree with its distance, and show me the tee from above before/after.
```

**Checkpoint:** one hole side by side with its frame, then the rest.

**Quick benchmark again** after the scrub and grass, with the budget settings in Phase 6 (scrub LOD about 0.7, no shadows on scrub, small plants or grass, runtime grass at 0.7 m+ spacing and draw distance about 0.45). The minimum to continue is **90**. Fix the worst hole's layer before the realism pass. Brush: fuller shrubs, no branches or logs under bushes, thin overlapping bushes more than 20 m from play.

**Key rule:** plant brush only where the frames show it; open slopes stay open grass.

## Phase 9: Realism pass

**Message to Claude Code**

```
Phase 9, realism. For each hole, compare fixed views with my photos and list what reads as a game (repeating textures, hard edges, floating objects, empty backgrounds), ranked by impact. Fix the top items on hole [N] first, adding only details my photos show, keeping effects subtle and reporting any performance cost. Show me before/after.
```

**Realism rules:**
- **Ground under the scrub.** The Unity renders have no Arborist plants, so the deep-rough turf reads as lawn between the bushes in the game. Raise the deep-rough vertex-paint dirt share only where scrub stands:
  - about 0.35-0.4 at most, ramped in from 4 m to 12 m off mown edges;
  - at most 0.2 near greens, and less where the aerial shows green turf;
  - with gentle large-scale noise.
  - Tint the dirt channel grey-olive and fully desaturated.
  - Where scrub cover is near total (90 %+), the far slopes are the plants, not the ground. Darkening the deep-rough material made no visible difference from the tee and was undone. Fix far colour with the leaf tint (Phase 10, Plant colour), not the ground.
- **Before blaming a material for an odd colour, ray-pick it:** render the view, cast rays through the off-colour pixels and name the objects hit.
- **A procedural mesh built by script** must wind clockwise seen from above (Unity's front face), so it shows from above.
- **Anything you add in Unity** (flower bands, strips, edging, props) gets a copy of a suitable OPCD material, tinted, never a plain Unity Standard material. Standard materials light much brighter than the OPCD turf. A flower band made with one read as a flat pink strip in GSPro and had to be removed.
- **Power lines:**
  - Positions from OpenStreetMap power=tower nodes, snapped to the lidar peak and kept only where the lidar confirms them.
  - Cap tower heights (lidar peaks include spikes); H-frames where the photos show them.
  - Measure wire clearance while building, before the towers exist (a ray from above hits the crossarms), and cap the sag so wires stay 7 m+ above the ground.
- **Cart-path seams and cracks.** Scan the path meshes on a 0.1 m grid for gaps that have path on both sides, notches, and height steps over 3 cm where path pieces meet. Fixes that worked:
  - **Gaps:** a thin patch that is a copy of the neighbouring path piece (same material, collider and vertex colour), as its own welded mesh. Its corners sit on the true path surface plus 3 mm, sloping straight across the gap.
  - **Height steps at cut lines** (2-12 cm): blend the two pieces to one height over about 3 m, then patch.
  - **Odd pieces** (a different path material that shows a saw-tooth edge): give them the path's own material.
  - Check every spot with before/after renders from the Unity scene, one about 45 degrees from 6 m and one at golfer's eye (1.7 m). Some spots can't be fixed by a patch (a ledge too steep to blend, a seam under a bridge): list them for the user rather than forcing them.
  - These patches live only in Unity: see the warning in Phase 5 about re-applying them after a Blender re-export.

**Toolkit tools for the finishing touches** (optional; Claude runs them, you review). The OPCD\_Claude\_Toolkit has tested helpers for these jobs. Claude uses them instead of writing new code, following their READMEs, with a backup and a dry run first (the "work in a full copy of the Unity project" rule in `unity/README.md` is for Improving a finished course only):
- **Unity editor scripts** (`unity/Editor`, menu **Claude**; setup in `unity/README.md`):
  - `ClaudeLakeBanks.cs`: lake banks that slope into the water, and the Outer terrain kept under them;
  - `ClaudeWater.cs`: the course water material;
  - `ClaudeTurfTint.cs`: turf tint (it changes the theme's shared materials);
  - `ClaudeLookViews.cs`: renders from fixed views for before/after;
  - `ClaudePreBuild.cs`: the pre-build checks;
  - `ClaudeTerrainSync.cs`: terrain sync under the course meshes and lake beds;
  - `ClaudeBuildings.cs`: places plain buildings exported from Blender.
- **Fix scripts** (`scripts/`, details in `scripts/README.md`; nothing is written without `--write`, and Arborist files are never written in place):
  - `season_tint.py`: a season look for leaves, billboards and grass;
  - `lake_shore_plants.py`: lifts shore plants onto the real bank;
  - `plants_in_water.py`: finds plants in the water and never deletes yours;
  - `species_swap.py`: swaps a species with height-matched sizes;
  - `sync_arborist_hand_edits.py`: records your own Arborist moves, deletes and additions;
  - `lot_cars.py`: parked cars on traced stall rows (the car meshes are built in the extras step).
- **Order for the Arborist file:** if you've saved anything in Arborist since Claude's last write, Claude syncs your edits first. Then `arb-write`, `season_tint.py`, `lake_shore_plants.py`, the checks, and `arb-install` after your OK.
- **Two gotchas:** after Set Mesh "Replace Materials", re-run **Claude > Water - Course Water Material** (the water planes go back to the stock material); after every Lake Banks Apply or Restore, run Terrain Sync again.

**Photoreal hero objects** (the default method for every built object; Claude builds, you review)

*The method Claude uses for every object it builds (see "The hero method is the default" below for budgets by object). Close-up buildings like the clubhouse get the most detail; Claude starts with what players see up close.*

**How Claude builds it:**
- **Evidence:** your photos of every side, plus a straight-down Google Earth view of the roof, corrected for lean. Claude fits a camera to each photo, renders the model from those same cameras and shows you sheets with the render beside each photo (and the roof beside Google Earth).
- **Start from the approved object:** same footprint and base height as the Phase 4 build, unless the photos show it's wrong. Keep each major part (walls, roof, deck, railings, supports, each fall) a separate editable piece while building, so one wrong part can be fixed alone; join them only if the install needs one mesh.
- **Budget:** in one test build, a hero clubhouse of about 19,000 triangles with 7 textured materials worked well (an example, not a target; the approved Phase 4 model it started from had about 6,300), under the cap of about 40,000 triangles for a hero building. Check the cost with the GreenKeeper benchmark before and after. Spend triangles where players look.
- **Textures and materials:** planar UVs in metres (1 UV unit = 1 m) on every face, and an albedo and a normal map per material, tinted to the photos. Never use the photos themselves as textures. The material settings (Unity Standard shader: smoothness, metallic, normal strength, tiling) go in a small JSON spec, so the install can be repeated exactly.
- **Unseen sides:** sides nobody photographed stay plain, in the building's own materials, and are labelled INFERRED in the notes.
- **Review rounds by a fresh agent:** after every revision, a review agent that hasn't seen the work compares the sheets with the photos and runs the numeric checks. Typical first-round finds: posts floating above the ground, a wall built from a guess the photos don't support, coplanar faces (two faces in the same plane, which flicker) and wrong colours. Claude fixes and repeats until floating parts and coplanar overlaps are 0, within the stop-and-change rule below.
- **Ground contact:** every post, column and foot that stands on the ground reaches 5-15 cm into it (raycast to the terrain), unless the photos show a different footing; nothing floats. Parts meant to be raised (bridge decks, roofs, hanging signs) are held up by their supports, not sunk.
- **Install in place** (Unity closed, backed up): Claude replaces the object's existing FBX in the Unity project and keeps its .meta file, so the GUID stays the same and the scene reference, the collider and the position all survive. Keep the object's existing collider type unless the detail-levels rule (box colliders only where a ball can reach, Phase 4) says otherwise. It assigns the new materials by FBX slot name (Unity's slot order can differ from Blender's) and keeps the building's physics material (the timber-type material the other buildings use, such as GSPtimber). It lists any other scene that uses the same FBX.
- **Check the surroundings:** if the footprint or height changed, Claude checks the new parts against nearby fences, walks, slabs and trees, and checks the ground contact again.
- **Then:** run the Unity and game checks in "When hero objects reach Unity and the game" below (game-camera views, blending into the ground, lighting); a fresh review agent checks the install (MD5s, a scene diff that shows only the material slots, the collider, before/after renders from the same cameras). Rebuild, and run the GreenKeeper benchmark with the object in (Phase 10).

**Start from the builder's hero features (when they traced in the Tracer).** If `tracer/<course>_features.json` exists, it is the list of built things the builder wants made well: each has a kind (bridge, wall, building, waterfall, shelter, fence, sign, other), a name, their notes, its exact position and shape (a pin, a line along it with its length, or an outline with its area, in SVG metres and UTM) and the photos they attached (in `tracer/features`). Use it as the starting list for the photo check and every hero object: place each object from those points, size it from that length or area, and read their notes and photos first. Check each against the aerial and the lidar (a point placed a few metres off is fixed and noted, not questioned), ask the builder only for what's still missing (more photo angles, heights), and add anything else you find that should be built, as usual.

**The hero method is the default for every built object**

*Use the hero method above (cameras fitted to your photos, renders side by side with them, review rounds by a fresh agent, textured materials tinted to the photos, ground contact, install in place) for every object Claude builds: clubhouses, starter station, cart barn, bridges, waterfalls and cascades, rock walls and bulkheads, houses and other buildings, signs, fences and railings, shelters, restrooms, gates and walls, and the colours and materials of all of them. Minor props (benches, ball washers, tee markers, poles) get one quick photo match each, are built once and reused, with no full hero review. It gives a far better match, and in testing it was faster than building plainly and fixing afterwards. It's done when each object is built in Phase 4, not saved for Phase 9.*

- **Budget by what players see** (the Phase 4 detail levels still apply): clubhouse and other close-up buildings up to the hero cap; starter station, cart barn, bridges, waterfalls, walls and on-course signs at course level or a little above; off-course houses at background level with shared materials. Benchmark after each group (Phase 10).
- **Which rule wins:** when instructions disagree, a feature's own method (for example the waterfall method) wins, then this section, then the golden rules; if it's still unclear, ask the builder. Each feature method is marked **proven** (tested and approved) or **provisional** (being tested); follow a provisional one but report what didn't work.
- **Three approvals, each with its own check:** (1) **shape:** the builder approves plain shapes against the photo overlays and cut-aways; list expected temporary issues (no texture, old ground showing, placeholder plants) so they aren't mistaken for errors; (2) **detail:** after the detail-match checklist below passes; (3) **in game:** after the Unity and GSPro checks. "Good enough" means accepted for now, with what's left written in the feature's record.
- **Stop and change method:** if two rounds in a row don't raise the review score or bring the overlay closer, stop, say so in plain words, and propose a different way to build it (or ask the builder) instead of another round of the same. The same goes for a script, a camera fit or a tool that fails twice the same way.
- **Work area, checkpoints and rollback:** before editing, mark the work area; change nothing outside it, and afterwards check that nothing outside changed and that features approved earlier nearby are undamaged. Save named checkpoints (shape approved, detail approved) and write down what was approved (positions, sizes, parts). If a revision makes it worse, go back to the last approved checkpoint. Approved parts change only with the builder's OK (for example when building the rock shows the approved water doesn't connect).
- **When references disagree:** the lidar and the aerial decide position, size and heights; the photos decide shape, look and counts. Lidar water heights can be wrong over water (missing returns), so check them against the shoreline heights and the photos; if raw lidar points aren't available, use Google Earth heights and say so. Show the builder any disagreement that changes the shape. Before building, confirm the units, north and height reference match the course.
- **Camera first:** when an overlay is off, check the camera fit before moving or resizing anything; never change a measured height or position to make up for a camera error.
- **Built edges come from the photos, not the lidar:** lidar points are too far apart to show a vertical wall, so at walls, path edges, bunker faces and other built edges the lidar turns the step into a ramp. There, take the ground shape from the photos and Google Earth 3D: the wall carries the full height difference, and the ground beside a path, tee or wall foot is as flat as the photos show (usually level with the path). Use the lidar for the heights at the top and bottom, not for the shape in between.
- **Check the map shapes around a feature first:** map data (OpenStreetMap, earlier traces) can hold paths, branches or slivers that don't exist. Before building next to a feature, compare every path, tee and surface shape within about 20 m of it with the aerial and the Google Earth 3D views, and flag anything that isn't visible there (for example a path branch running into a tee) instead of building around it.
- **Google Earth 3D at the start of every built feature:** for every wall, bridge, building and waterfall, ask the builder at the start for Google Earth 3D screenshots, naming the exact angles needed (for example "low from the cart path, looking at the wall face"), and use them in the shape check.
- **Simulator checks only:** this is a course for a simulator. Don't spend time on real-world concerns (drainage, structure, building codes). Check only what looks wrong or plays wrong in GSPro: dips or pockets that catch a ball, ground or rock poking through, floating or buried pieces, seams, wrong heights.
- **Reviewer limits give way to the photos:** if a limit in the builder's or a reviewer's message (for example "blend into the existing slope" or "keep the path untouched") would make the result disagree with the photos, follow the photos and say why in the review.
- **One or two fixes per round:** send and run small rounds (one or two fixes, then a quick check and pictures), about 15-20 minutes each, instead of long lists in one round.
- **Known pitfalls (don't repeat):** a waterfall built as full-width stair tiers; hero objects built by a faster helper model; a wall line taken from the lidar's steepest drop instead of the photo; round boulders where the photos show stacked slabs; many small, even slabs that read as a brick wall; terrain blended into a lidar ramp beside a wall; adding rules mid-build without testing them.
- **Retaining walls method (provisional, until it passes the Unity and GSPro checks):**
  - **References:** photos, Google Earth 3D and the aerial decide the wall line; the lidar gives heights only. Measure the length on the aerial; earlier notes are often wrong.
  - **Mark every section** as measured, inferred, estimated or hidden, and build each one as its own named piece. A drop in the lidar is not proof of a wall face. Hidden or unconfirmed sections stay plain, removable provisional pieces with no final stone until a view confirms them.
  - **Flush or raised, decided at the reference stage:** check whether the wall top is flush with the surface behind it (tee, green surround) or stands above it, from the photos. Lidar rounds the top edge down, so where the photos show the grass flat to the wall, raise the top (and the rough just behind it) to the surface level. Check it with cut-aways and low views across the tee or green.
  - **Foot at the face:** read the foot from lidar cross-sections right at the face, not 1-3 m out (that includes the slope below). Where the real drop starts outside the photo line, cut the ledge back onto the slope below; don't flatten the slope. Give the builder a before/after height-change map with the edit boundary, and confirm no playing surface or path changed.
  - **Face angle from a fitted camera:** fit a camera to a landmark (for example the mown pad), mark the visible top and foot of the stone in the photo, and match the face angle to it. Where a path runs at the foot, the stone, the buried footing and the collider must never stick into the path.
  - **Rate each wall by who sees it, before stone work:** high (faces a tee, green, path or clubhouse, seen up close): full detail; medium (seen from the fairway or in passing): one stone pass, no polish rounds; low (cliff sides, hidden by brush): one quick stone pass and done. Shape, collider and far version are correct on every wall, since a ball can hit any of them.
  - **Stone test section first:** build about 10 m with the near stones, the far version and the collider together, check all three, and roll out to the whole wall only after the builder approves the test section.
  - **Stones:** flat slab stones (flat-ish front face, shallower than tall, irregular chamfered edges, several shapes turned or flipped) laid course by course from the foot up, with staggered vertical joints, rows of slightly different heights, a few larger anchor stones low down, narrow joints and a pale cap row along the top. Squashed round boulder models never give flat faces or clear rows. Avoid even square blocks too, which read as brickwork. Stone size and colour come from each wall's own photos, never copied from another wall. Fences are separate objects.
  - **Far version (distance stand-in) from the finished stones:** a simple grid laid over the finished stone surface, one piece per about 10 m switched by screen size, with colour and bumps baked from the near stones. It must sit in front of the wall everywhere, with the dark backing switched off behind it; check it with the core visible at near, mid and far distances. Never build it from the wall shape plus an offset: on a sloped wall that shows the dark core as a patch at distance. When parenting a new object in a script, set it with the parent-inverse matrix, not a copied world matrix, or it lands at the model origin.
  - **Collider from the finished stones:** a simplified surface following the stones (about every 0.2 m), one collider for all distances, separate from the far version. Each point follows the stones close around it, so there's no blanket offset. Measure it both ways (behind and in front of the visible stone): aim for most points within about 4 cm, and fix the worst spots locally. Where walls meet, use one shared corner collider.
  - **Path edge:** cut the stones and the collider along a surface that follows the curved path edge, close the cut faces, and check triangles as well as points for overlap.
  - **Done list for a wall** (a wall is only done when every item is ticked): shape approved; stone approved; far version checked with the core visible; collider within target both ways; path and tee clear; corners and joins closed; fence built; pre-export checklist cleared. Other built features get a done list of the same kind (a bridge: deck, rails, supports, far version, collider, path joins; a building: shape, detail-match checklist, far version, collider), written before building starts.
- **Pre-export checklist, never "later":** every small known issue (a notch, a seam, one collider spot) goes on a pre-export checklist in the notes with its location, and is fixed before the Unity export. It doesn't hold up the next feature, but nothing is left as "later".
  - **Running triangle total:** keep a total for all walls so far, close up and at distance, and benchmark against the target frame rate (scores depend on the target and screen).
- **Scripts: candidate before proven:** a new script is saved in scripts\candidates first and moves to scripts\proven only after it works unchanged on the next feature and the result passes the Unity and GSPro checks. Fold back only fixes that will be reused; leave one-off look scripts out. Keep every build step in scripts (not hand edits), so a fix found in the game can be re-run on every feature at once.
- **Shared scripts touch only the current feature:** before a shared script runs, it lists what it will change, and it is limited to the feature being worked on. Approved features (and their textures, distance versions and colliders) are never rebuilt as a side effect.
- **Disk space:** keep only named checkpoints (shape approved, detail approved, before a big change). .blend copies pile up fast (about 1.9 GB each on a full course), so Claude Code deletes every draft it made as soon as a newer one is approved or replaces it (core rule 27): it keeps the originals, the last approved checkpoint, the current file and one backup from before the current change, and logs what it deleted. Check free space before every large save and stop if it's low.
- **Waterfalls and cascades:** follow the waterfall method in the Waterfalls and cascades step (water shapes first, traced fall by fall from the photos and approved, then the rock around them). **Rock walls and bulkheads, and the rock around a waterfall:** build the stone from real rock models (the Unity project's rock assets, such as a Rocks and Boulders folder), placed and scaled to match the photos ledge by ledge; never sculpt natural rock by hand in a script unless the project has no suitable rock models (then ask the builder first). Water uses proper water, foam and wet-rock materials. Keep the measured parts (footprint, ledge heights, pond levels, lowered ground) from the lidar and imagery.
- **Shape first, for every built feature:** (1) fix its exact location and size from the aerial and lidar; (2) build simple plain shapes only; (3) compare them with the photos (overlays, outlines, cut-aways); (4) get the builder's OK on the shape; (5) then add detail, materials and finish; (6) final check; (7) once it's approved, save the method that worked into this playbook, course-neutral, and remove what failed. What to get right first, by feature:
  - **Waterfalls:** each separate fall, the pool levels and the water connecting (see the waterfall method).
  - **Rock walls and bulkheads:** the wall line, height, curve and slope.
  - **Bridges:** the deck footprint and height, the supports and the railing shape.
  - **Buildings:** the footprint, outside dimensions, roof shape and height.
  - **Stairs:** the width, the rise and run of each step, and how they meet the ground.
  - **Fences:** the line, height and post spacing.
- **Prepare ahead, build one at a time:** while one feature is being built, helpers prepare the next ones, each with its own reference package: every library photo of it, its exact location, size, height and direction from the aerial and lidar, fitted cameras, and anything missing. They give the builder one combined list of missing photos. Only one build process changes the master model at a time, and nothing new is built until the current feature is approved.
- **Proven methods only:** the playbook keeps only methods that have been tested and approved, with no course names, hole numbers, paths or course-specific measurements, so each new course needs less trial and error. A method is **provisional** until it's approved on one course, and goes into the shared toolkit as proven after it works on a second. Proven scripts take their paths, coordinates and sizes as settings, never written in. Before adding a rule, check it isn't already here; replace the old rule instead of adding a second one, and delete methods that are superseded.
- **Who builds it:** Claude Code itself, on the top model, builds every hero object, start to finish. Helpers on a faster model never build or detail a hero object; they only do the groundwork (the photo check, finding library photos, lidar heights, measurements, camera fits) so Claude Code starts with everything in hand.
- **The shape stage is quick:** for a building with good photos, it's a plain massing (footprint, walls, roof shape and height) from the fitted cameras, about 10 minutes, then straight to detail after the OK. For a waterfall, the approved blue water shapes are the shape stage. Natural or uncertain shapes (rock walls, a building with few photos) get a little more time here, because that's where mistakes cost the most.
- **References for every hero object:** the builder's photos for the sides, the lidar for heights, and Google Earth for the layout: the straight-down view laid under the top-down render (footprint, roof, pools), and Google Earth Pro's tilted 3D view where it helps. Say in the review which references were used; if Claude can't capture Google Earth itself, it asks the builder for the exact views to screenshot into reference_photos.
- **Water must connect:** for waterfalls, cascades and streams, check in the block-out that water runs continuously from source to pond (source pool, each tier's pool, the receiving pond) with no land gaps, and show it on the top-down sheet over Google Earth.
- **Detail check before the builder's detail review (high detail, never thrown together):** the fresh review agent compares each photo with the render from the same fitted camera, area by area (left, centre, right; top, middle, bottom), against this checklist, and the review fails if any item fails:
  - **Variety, not repeats:** no identical or evenly spaced copies (tiers, steps, rocks, windows, posts) where the photo shows variety; no flat full-width slabs where the photo shows separate, broken-up parts (a waterfall tier is usually several falls of different widths with rock between them).
  - **Depth:** pieces set back or forward as in the photo (tiers, walls, roof lines), with the dark recesses, gaps, overhangs and shadows the photo shows; nothing all in one flat line that the photo shows staggered.
  - **Counts and positions:** count the main features in the photo (falls per tier, rocks along each lip, windows, columns, posts) and match within about 20% for natural features (rocks, falls) and exactly for built ones (windows, columns, posts, supports, railings); the biggest features sit where the photo has them (for example the widest fall centre-right).
  - **Colour:** sample the photo's main colours (stone, roof, trim, water, foam) and compare them with the render's; warm or cool and light or dark must match (grey where the photo is tan fails); sample both sunny and shaded areas, since exposure and shadow shift photo colours.
  - **Edges:** rock, trim or plants along every edge the photo shows (lips of each tier, the front, the water's edge); no bare seams where pieces meet the ground or the water.
  - The agent writes a short table in Claude's notes (feature, photo, render, pass or fail) and a 1-5 "looks like the photo at a glance" score. Any fail or a score under 4 goes back to Claude before the builder sees anything; Claude fixes it and the agent re-checks the failed items (the one-review-pass limit doesn't apply to hero detail). The app review says only "detail check passed" plus what the builder should look at.
  - **Time:** hero objects use these limits instead of the 20-minute step budget: about 20 minutes for the shape stage and about 45 minutes for detail. At the limit, show the builder the progress with the failing items in plain words and ask "keep going" or "good enough".
- **Photo overlay, for every hero object:** fit the camera to each photo by script from landmarks found in both the photo and the lidar or model (flagstick, bunker and green edges, shorelines, building corners, posts): solve position, angle and lens, then check the fit. The landmarks must land within a few pixels (report the average error); if a photo won't fit well, use the side-by-side for that photo only and say so in the review. Set the photo as that camera's background and, from the same render, make two overlay pictures: the render at about 50% over the photo, and the model's outlines drawn on the photo. Build and adjust against the overlay (rock and tier positions, widths, edges, roof lines) until the outlines sit on the photo, and give the review agent the overlays for the detail-match checklist. The review agent reports the fit error and checks every overlay for doubled or ghosted edges (shorelines, green edges, rock ends, roof lines, posts); a doubled edge means the camera or the model is off, and it's fixed before the builder sees anything. List every overlay and render in the step's `latest_pictures` as soon as it's made, so the builder sees it in the app, never only in Claude Code's chat. Show the builder the overlays next to the side-by-side sheets. Parts the photo can't see still come from the other photos and Google Earth. Save the camera-fit and overlay scripts to the hero kit.
- **3D references, when they're available (methods only, never installed as-is):**
  - **Photo check by the reviewer, before the build starts:** before Claude Code builds any hero object, a fresh review agent first searches the whole photo library (every hole's folder in `reference_photos`, `_unsorted` and any photo index), not just the object's own hole, for every photo that shows the object, even small or in the background of another hole's shot, then looks at those and every other reference for it (Google Earth views, video screenshots, scans) and checks the coverage: every side players see, a close-up of the main detail (stone, falls, trim, railings), the top or roof, and photos sharp and big enough to count features. It lists which library photos it found and uses. Only for what is still missing, it writes a short list of the 2-3 shots that would most improve the result, in plain words (for example "the waterfall from the left bank, low, so I can see the small trickles"), and says what it would have to guess without them. If anything important is missing, Claude Code asks the builder before building, with a recommendation: "I'll add those photos first" (best when the missing side is one players see a lot) or "Start with what you have" (the guessed parts are marked INFERRED and fixed when photos arrive). The look-ahead helper runs this photo check a step or two ahead, so the question is ready before the build reaches that object and never holds it up.
  - **Raw lidar points:** use the lidar point cloud itself, not only the ground surface, to measure building and wall heights, rock mounds and tree tops near the object. Aerial lidar is too coarse for small detail, but right for size, height and position.
  - **Flyover videos (no visit needed):** if the course has a drone flyover video online, Claude Code first watches it in the browser (never downloads it) and tells the builder whether it shows each hero object clearly, with the times (for example "the waterfall, 1:42-1:55, low and close"). The builder then screenshots those moments into `reference_photos\` for reference. Download a video or turn it into 3D (COLMAP or Meshroom, run by the look-ahead helper in the background) only when the builder owns it or the owner has given permission; ask once before installing anything. Video frames are for shape, depth and extra camera fits only: never a texture or a game mesh.
  - **Phone scan (optional, needs a visit):** a builder at the course can scan an object with a phone lidar or photo-scanning app and export it as OBJ, FBX or GLB into `reference_scans\`, after asking the course. Claude Code aligns the scan to the lidar and builds on top of it with real rock models and materials. A scan is never put in the game itself: too many triangles and messy close up.
  - Say in the review which of these were used.
- **The quality bar:** once the builder approves a hero object they're really happy with, its review sheets and overlays are saved as the standard (`reference_quality\`, this course only). The review agent compares every later hero object with that standard as well as with the photos, and fails anything clearly rougher. Until there is one, the detail-match checklist is the bar.
- **In Blender, before Unity:** light the overlay sheets with a sun from the same direction as in the photo, so shadows and highlights line up for comparison (the final lighting is set later in Unity). Sink rocks and posts into the ground as the photo shows, and model the foam and splash shapes where water lands; no hard line where an object meets the ground or the water.
- **When hero objects reach Unity and the game** (add these to that stage's checks, so they're never missed): (1) a game-camera check: views from where players stand (the tee, the approach, the green), shown beside the photos before final approval; (2) blend into the ground: terrain paint and grass around the base, darker wet rock near water, game water foam where it lands, moss or dirt in shady cracks; (3) match the final scene lighting and colours to the photos in Unity. Fix there, not by going back to Blender, unless a shape is wrong.
- **Faster without losing detail:**
  - **Groundwork ahead, building by Claude Code:** the look-ahead helpers get each upcoming hero object ready (photo check, library photos found, lidar heights, measurements, fitted cameras, the hero-kit scripts it will need) and put the reference sheets in `prep_pictures`. They don't build the object; Claude Code builds it when it gets there.
  - **Questions batched, building one at a time:** missing photos and questions for the upcoming features come in one combined list; each feature is still built and approved on its own.
  - **A hero kit in `scripts\proven`:** save the reusable parts the first time they work, course-neutral, and reuse them every time: fit a camera to a photo, render a photo-match sheet, sample a photo's main colours into material tints, scatter real rock models with variety (seeded random size, turn and tilt, clustered, sunk into the ground), trace each waterfall fall from a photo into its own water mesh, draw a labelled water-level cut-away, place trim and plants along an edge, and run the detail-match checks (counts, colours, a picture diff). Each object then starts from tested tools, not a blank script.
- **Houses and other buildings:** any building the builder has photos of (on the course or beside it, houses included) gets the hero method; fit cameras and review similar ones together (one sheet per group). Buildings with no photos are built the normal way (footprint and height from the imagery, lidar and map data, background detail level, shared materials) but every house looks different: vary the roof shape and pitch, wall and roof colours, size, garage, porch and window layout within what the area's style allows, so there are never rows of identical copies. If the course has no houses, skip them.
- **Signs:** shape, size and colours from photos; never invent sign text, logos or yardages (leave them blank if unreadable).
- **Colouring:** every material is tinted to the photos and checked on the side-by-side sheets, for every object, not only buildings.
- **Same rules as before:** never use the photos themselves as textures, unseen sides plain and labelled INFERRED, ground contact as above, back up first, and the time limits above.

**Message to Claude Code: photoreal hero object**

```
Photoreal hero object: [OBJECT, e.g. the clubhouse] on hole [N]. My photos are in [PHOTO FOLDER]. First tell me it takes a while and several review rounds, and ask how detailed I want it. Back up first and build on a copy of the approved Phase 4 object (same footprint, base and single mesh).
1. List each side as photographed, partly photographed or not photographed, and a surface list (what each wall, roof, trim, door and window is, with its colour from the photos) for me to confirm. Take the roof from a straight-down Google Earth view, corrected for lean.
2. Fit a camera to each of my photos, render the model from those cameras, and show me sheets with your render beside each photo (and the roof beside Google Earth).
3. Keep to a hero budget (in one test build a clubhouse of about 19,000 triangles with 7 textured materials, an example, not a target; never more than about 40,000; benchmark before and after). Planar UVs in metres, an albedo and a normal map per material tinted to my photos (never my photos as textures), and the Unity Standard material settings in a JSON spec.
4. Sides I haven't photographed stay plain in the building's own materials; label them INFERRED in the notes.
5. After every revision, have a fresh review agent compare the sheets with my photos and check for floating parts, posts that don't reach 5-15 cm into the ground, walls the photos don't support, coplanar faces and wrong colours. Fix and repeat until it passes.
6. After my OK, with Unity closed and backed up: replace the object's FBX in place, keeping its .meta (same GUID) so the scene reference and collider survive; assign the materials by FBX slot name; keep the building's physics material. Check nearby fences, walks, slabs and trees against any change in footprint, and list any other scene that uses the same FBX.
7. Have a fresh review agent check the install (MD5s, scene diff, collider, before/after renders from the same cameras), then tell me it's ready for a rebuild and a GreenKeeper benchmark with it in.
```

**Optional community tool: Tree Ground Painter (Unity 2018.2.8f1).** A free Unity editor tool by jannesep (OPCD community) that paints dirt, needle or grass patches on the ground under your Arborist trees, so trees don't look stuck onto mown grass. Download the .unitypackage from the developer's own release. Back up the project, then Assets > Import Package > Custom Package; open it from Tools > jannesep > Arborist - Tree Ground Painter. It reads the tree positions from the built course's arboristspawnpositions.json, needs Utf8Json and Vertex Painter in the project (OPCD projects have them), and only paints meshes that already have vertex colours. **Never use "Apply + Bake Selected" without backing up those FBX files first:** it overwrites them and Unity Undo can't bring them back. Plain painting is enough for most courses.

```
Optional: Tree Ground Painter. Back up the Unity project first (and the FBX files of any mesh you'd bake). Load the tree positions from the built course folder, pick the paint channel that shows [DIRT/PINESTRAW] on these meshes, apply a species preset for [TREE KINDS], and turn on Show In Scene. Show me before/after renders from the tees and fairways next to my photos. Paint only after my OK; no Apply + Bake unless I ask. Then rebuild and benchmark (Phase 10).
```

## Phase 10: GSPro test and GreenKeeper

**OPCD videos**

- **VI. Unity - Building and Performance** (Both)
  - [Game Mode and First Performance Check](https://youtu.be/R_mJAl8rxdk)
  - [Building Your Course File (11/2025)](https://youtu.be/ZonDhtFhZhI)
- **GreenKeeper V4** (Both) ([playlist](https://www.youtube.com/playlist?list=PLv5VvveQC1xJokr6IaNB0x4wEsUsYypP5))

  *How this works: Claude writes the course's .GKD file directly while GreenKeeper is closed. You load, check, benchmark and save in GreenKeeper: the GreenKeeper clicks (loading, saving, the tee and approach images, the benchmark) are your steps, and Claude guides you through each one in the app. This works because the .GKD is plain text that Claude can read and write; always try it on a backup first.*

  **GreenKeeper rules:**
  - **Launch the right copy.** If you have more than one GreenKeeper install, check which one your desktop shortcut opens.
  - **Turn ARBORIST ON** in the Base panel, so your trees show (in GreenKeeper and in GSPro). It shows OFF on load as a viewer toggle even when the file stores it ON, so turn it on before every save.
  - **GreenKeeper can't take you to a spot.** Its camera can't jump to x,z coordinates, and its free camera is too coarse to judge a small seam. Clicking a hole number turns that hole off, so don't click one, and exit without saving if you do. Check small fixes (path seams, slivers, pads) with Unity renders from the scene, before beside after, high and at golfer's eye. Keep GreenKeeper for tee shots, the benchmark and course images.
  - **Splash image first:** GreenKeeper saves only with a splash image: a .jpg inside the course folder, picked with Select in the Base panel.
  - **Keep one master .GKD.** Install the course in GSPro's Courses folder and open/save it in GreenKeeper from there. After every GreenKeeper save, Claude copies the .GKD and its files back to the Course Build folder.
  - **Arborist file in both places:** once GSPro is installed, Claude adds GSPro's course folder as `gspro_course_dir` in the toolkit's course_config.json, so every toolkit write installs arboristdata.dat in both the Course Build and GSPro folders (and checks they match).
  - **Course keywords are a fixed list** (pick the closest, for example Parkland); describe everything else in Course Information.
  - **Tee colours:** GreenKeeper's slots are fixed colours, so map extra tees (for example Silver → Yellow slot, Gold → Red slot).
  - **Drop zones:** saving in GreenKeeper re-enables any hazard drop zone that still has a position stored. To keep them off, turn them off AND clear their positions.
  - **Yards:** set `unitOfMeasure` to 2 (yards) so the scorecard shows yards. The stored distances are metres either way.
  - **Keep hazards simple:** about 40 penalty polygons or fewer, 60 points or fewer each. Test-load after every hazard change, with a known-good file backed up.
  - **GreenKeeper file limits (hard):** the out-of-bounds line (pOOB) holds at most 1,024 points; hazards at most 64 loops and 1,024 points per loop, and a longer loop is silently overwritten. An empty out-of-bounds line stops the round from starting. Don't repeat the first point at the end of a loop: GreenKeeper reads it as "crosses itself". Aim for the 60-point target; the 1,024 limit is the wall.
  - **Course info:** altitudeV2 is in feet. Fill in the Designer field and the full state name (not the abbreviation).
  - **Aim points are shared by all tee sets:** GreenKeeper measures every set tee → AP1 → AP2 → green. Choose the aim points so all sets match the card together (search the fairway), keep AP1 150 yd+ from the forward tee, and give every set its own spot (3 m+ apart).
  - **Heights by raycast:** take tee, green and pin heights from the course meshes. Skip the Unity terrain collider (GSPro's build disables it) and Planted objects.
  - **Tee markers:** every marker pair goes on the centre line of its own tee pad, both markers fully on the pad surface, never in rough, fringe or on the lip, at least 0.5 m from the pad edge.
    - Measure against the tee pad meshes, not the hole line. Keep the yardage: shift sideways first, and move along the line of play only if the pad is too narrow there. Report any yardage change; then update the totals, description and scorecards.
    - Put a grass/scrub clear mask over every tee pad: no Arborist grass or plants on a tee.
    - Check: Claude lists every tee's margin to the pad edge, and you check the tee shots in GreenKeeper (Claude guides you). Those show the back tee only, and on some courses no markers at all, so the numbers check covers the rest.
  - **Pins:** 4 per green at about 15 / 50 / 85 % of the depth plus one off-side, 8 m+ apart where the green allows, 3 m+ from the edge and 4 m+ from bunkers, on slopes of 3 % or less.
  - **Penalty areas:** where the photos show red stakes in the native scrub, mark the canyons bordering play as penalty areas (not the whole deep rough; GreenKeeper V4 has no lateral setting, the game picks the drop), split so no piece encloses a tee, fairway or green.
  - **Benchmark:** 1920x1080 Ultra (set in the launcher), Arborist ON, loaded from GSPro's Courses folder. Run it twice: a first-run hitch can give one hole a bad minimum. Then record the score with **SAVE > Overwrite Existing**. Afterwards Claude compares the saved .GKD with the backup: only the PerformanceScore should change (plus GreenKeeper's own sub-millimetre rounding). GreenKeeper also regenerates coursedetails.txt, the .csv and the scorecard pictures. Copy them all back to the Course Build. Compare benchmark numbers only between runs on the same PC.

  **Message to Claude Code: splash image**

  ```
  GreenKeeper needs a splash image. Make a 1920x1080 .jpg from my best wide, bright photo of the course ([PHOTO]), name it [COURSE]_splash.jpg, and copy it into the course build folder (and GSPro's Courses folder copy if installed). Tell me which photo you used.
  ```
  - [Loading Up Your Course](https://youtu.be/ei3rkSxMFsE) (You)

    ```
    I've loaded [COURSE] in GreenKeeper V4, saved once and closed it. Find the course's .GKD file, back it up to _recovery_backups, and tell me which settings you can read and safely write (base info, OOB, hazards, tees, aim points, pins, scorecard). Don't change anything yet. From now on, only edit the .GKD while GreenKeeper is closed, and back it up before every change.
    ```
  - [Base Course Info](https://youtu.be/E6dEAuoM4Ok)

    ```
    GreenKeeper is closed; back up the .GKD first. Fill in the base course info: course name, designer, location and altitude (from the terrain and Google Earth), and green speed (stimp) [STIMP] and firmness [FIRMNESS]. Show me the old and new values; I'll check them in GreenKeeper.
    ```
  - **Must-know GreenKeeper rules** (Claude checks them every time it touches the .GKD):
    - **Always have an OB fence.** A course with penalty areas but no out-of-bounds fence never fires a shot in GSPro (the data arrives and the ball never moves). If the real OB isn't marked, use the course outline plus 3 m and check every tee, pin and hazard point is inside it.
    - **After any re-grade**, snap the tee and pin points to the new surface; points even a few centimetres inside the mesh cause problems.
    - **Tee markers** sit fully on the pad, at least 0.5 m from its edge.
    - **Penalty areas:** at most 60 points each.
  - [OOB](https://youtu.be/UzBiBsXLXFk)

    ```
    Back up the .GKD first. Draw the out-of-bounds from the real course: the course boundary, roads, house lots and anything the scorecard, local rules or white stakes in my photos mark OB. Keep cart paths and the areas around play in bounds. Write it to the .GKD and show me the OB line on a top-down view of every hole before I open GreenKeeper.
    ```
  - [Hazards](https://youtu.be/qlZqZ_xmcug)

    ```
    Back up the .GKD first. Mark hazards from our Blender outlines: every bunker, lake and stream, plus penalty areas (native or environmental areas) where the real course has them (red or yellow stakes in my photos, local rules). Pick each hazard's type (standard, Free Drop, No As It Lies, Inner OB, Drop Zone, Island Green; V4 has no lateral setting) and add drop zones where the real course has them; if I want no drop zones, turn them off AND clear their stored positions (GreenKeeper turns them back on otherwise). Trace the water outlines from the water meshes so they match the real edges. Keep penalty polygons to about 40 or fewer, 60 points or fewer each. List each hazard per hole with its type and size, and flag any tiny or broken ones.
    ```
  - [Tees and Aim Points](https://youtu.be/3cghWdfkUME)

    ```
    Back up the .GKD first. Place every tee set from the real scorecard ([SCORECARD]): each tee on its real tee box at the tee surface height, the marker pair on the centre line of the tee pad with both markers fully on the pad (measured on the tee meshes, 0.5 m or more from the edge, never in rough, fringe or on the lip), with yardage within 3 yards of the card. Add aim points: par 3s at the green, the rest at the fairway landing area. Give me a table of card vs placed yardage and the marker margin to the pad edge for every tee. If a pad is too narrow, shift sideways first, then along the line the least needed, and report the yardage change, then update the totals, course description and scorecards. Make sure no Arborist grass or plants are on any tee pad.
    ```
  - [Pin Placement and Conditions](https://youtu.be/Ne53uV6-v4U)

    ```
    Back up the .GKD first. Pick at least 4 pin positions per green, spread front, middle and back, on spots flat enough to putt (within GreenKeeper's slope limit), 3-4 m in from the edge and away from false fronts. Set the conditions to match the base info. Show me a pin map per green with the slope at each pin; I'll check them in GreenKeeper.
    ```
  - [Scorecards and Ratings/Slopes](https://youtu.be/66ND3TTLAFE)

    ```
    Back up the .GKD first. Fill in the scorecard from the real card ([SCORECARD]): par, handicap and yardage per hole for each tee set, and the course rating and slope for each tee (use GreenKeeper's calculator with the men's BlueGolf ratings; printed cards are often out of date). Recompute the totals and show me it side by side with the real card.
    ```
  - [Finishing Up - Benchmark and Save](https://youtu.be/ZeYi_7KlEQM) (You)

    **Benchmark plan: one sitting, not all day.** If the score is under the target, Claude follows this plan instead of testing one fix at a time:
    1. **Predict first.** From what each tee and the flyover start can see (giant trees in view, trees within 300 m of the hole line, grass spacing and draw distance) and the course's earlier runs, Claude estimates each hole's minimum fps and the score of every fix it's considering. A fix that can't move the slowest holes is dropped before any test.
    2. **Prepare, then test together.** Claude builds 2-3 versions (for example the current best, the safe fixes, and the safe fixes plus one bigger change), each with MD5s and a one-line swap command, and writes a short run sheet. The builder runs them back to back in one sitting (about 10 minutes each). If the builder has allowed Claude screen control of GreenKeeper (and there's no saved "deny" for it in the Claude app's computer-use settings), Claude can run them itself, overnight too.
    3. **Decide once.** After that sitting Claude shows, per remaining fix, the expected gain and what it changes in the look (with before/after tee renders), and asks one question with a recommendation: keep the look and accept the score, or make visible changes (thinning, lighter grass) to reach the target. No more rounds of invisible fixes after that.
    Compare versions only within one set of conditions: the same version read about 4 points apart between the builder's run and Claude's run (screenshots during the flyover). Once hidden trees and scrub are gone, the slowest hole's minimum stops moving: say early that more points need a visible change, instead of running more invisible rounds.
    4. **Hard limit:** 3 test rounds, then stop and ask the builder. The helper (golden rule 43) watches the rounds and flags a loop that isn't moving.

    **Low benchmark score? Find the real cost first** (only needed if the budget in Phase 6 wasn't kept). Claude swaps in temporary Arborist files and you benchmark each, clean (golden rule 42):
    1. **A, no plants:** the Unity course alone (expect about 100).
    2. **B, trees only:** the trees' cost.
    3. **C, everything except runtime-spawned grass:** the scrub's cost.
    4. **D, the full course:** the runtime grass's cost.

    **Stop and fix as you go:** when one test drops 10 points or more, or one hole falls far below the others, Claude looks into that layer right away (counts in view from that hole's tee, items, LOD, shadows), fixes it and re-runs that test, then carries on with the next. Finish the ladder either way: the costs add up. On one course, old spawn points of a switched-off grass biome cost nothing (GSPro ignores them), while the trees cost about 21 points and the active runtime grass about 15. GreenKeeper's ARBORIST OFF switch doesn't change the benchmark, so don't use it for this test.

    **If the score is still low, fix in this order** (typical gains on one course): 1) find the worst hole and its densest view (tees, fairway, flyover start) and count the giant trees in it; 2) runtime grass: duplicate biomes or items off, spacing 0.55 → 0.7 m, draw distance ×0.75, no shadows; 3) tree LOD 0.75 and stacked trees removed (2 and 3 together gave about +8); 4) giant trees deep in stands swapped to medium oaks or removed, keeping the outer rows (giant LOD 0.6 alone gave about +1); 5) billboards sooner with brightness raised, render-checked; 6) scrub LOD, brush thinning and duplicate grass masks (about 0 on their own: do them while building, not as a rescue). A cull of trees no player can see found none on a course built as tree rows along holes. Run the ladder once; after that change one layer at a time on the worst holes, with before/after tee renders from the same camera.

    **Technical notes from a finished build** (Claude):
    - **Spawn file vs runtime grass:** arboristspawnpositions.json keeps grass points for every grass item, even items whose runtime spawn is off. Those stale points cost nothing (removing 175,000 of them changed nothing): the Arborist data file's spawn switch is what counts. Keep the spawn file consistent when removing trees anyway; it holds the trunk positions the ball can hit.
    - **Grass under canopy nobody sees:** a RemoveGrass-only exclusion mask (a 16-sided polygon at 0.9 × the crown radius) removes runtime grass there exactly. On a tree-row course that was only about 4% of the grass and gained almost nothing; worth it only in deep woods.
    - **Arborist camera views:** the saved start camera (`lastCamPos`) is in plain Unity world coordinates, while plant positions may be offset (+1000 m on one course). Don't add the plant offset to the camera, or the view ends up outside the terrain, mirrored.
    - **Saving the GKD after a benchmark:** the SAVE also rounds the altitude (402.73 → 404 ft) and GreenKeeper may recalculate a tee's yardage (a Black total moved 6,666 → 6,661). After each SAVE, compare the GKD, coursedetails and the .csv with the backup, and fix the course description if totals moved. The regenerated scorecard pictures are about half their earlier size and still look fine.
    - **GreenKeeper run sheet:** after EXIT without saving, the configuration window can reopen as a new process: check that no GreenKeeper process is left before the next swap. Typing a path into the in-game Load dialog's address bar doesn't work: use its Courses shortcut, search for the course name, open the folder and pick the .gspcrse.
    - **Batch renders for punch lists:** a read-only editor script that renders camera positions to PNG in batch mode gives repeatable before/after pictures of mesh and material fixes (no Arborist plants or 3D grass: check those in Arborist or GSPro). Place it like GreenKeeper's tee camera: about 4 m behind the tee, 1.8 m up, looking at the first aim point (the green on a par 3). A tester's picture may be taken further back: check the distance before calling a view blocked or clear.
    - **Unity 2018 editor scripts use C# 6:** no inline `out var x` / `out int n` declarations; declare the variable first, or the whole batch run aborts with "Scripts have compiler errors".

    - **Shadows:** turn them off on ALL non-tree plants, including scrub shrubs planted as "trees"; keep tree shadows. On a course with hundreds of thousands of shrubs this alone can be the biggest win.
    - **Level of detail:** set tree LODFactor to about 0.75 and native scrub/shrub items to about 0.7. On a dense scrub course, scrub LOD 0.7 was the biggest single frame-rate win, with no visible change. Very simple distant models of some trees can look black; if so, raise the LODFactor only for the trees that view sees, and benchmark again. **Never split a plant into a second "far" copy of the same item** (to tint distant plants differently): the duplicate items cost about 20 benchmark points.
    - **Reading the result:** the score is against GreenKeeper's frame-rate target (shown on the result, e.g. 170 fps), so judge each hole's average and minimum fps against your monitor's refresh rate. How to run and record it: GreenKeeper rules > Benchmark, above.
    - **Resolutions:** GreenKeeper lists only what your monitor supports, so tee pictures may be limited (e.g. to 1920x1200). The benchmark itself still needs 1920x1080 Ultra (GreenKeeper rules above).
    - **Plant colour:** one leaf tint colours both the near plants and their distant pictures, so darkening a plant to fix a distant hillside also blackens the scrub beside the tees. Check the near-black share (pixels with max channel < 35) on near views before and after; keep it under about 3 %, or no higher than before. Judge distant colour in GSPro itself: GreenKeeper's tee shots read paler and browner at distance than GSPro does. Tints that are too dark read black in shade and in low evening light.

    ```
    Frame rate. My GreenKeeper benchmark is attached (score [X], worst holes [LIST]). Back up the Arborist file, scene and GKD. First find what costs the most: make temporary Arborist files (no plants; trees only; everything except runtime-spawned grass) and tell me when to benchmark each, restoring the real file after every test. Then fix the biggest cost without a visible change from the tee and fairway, for example: turn off duplicate grass biomes, space runtime grass a bit wider and shorten its draw distance, turn shadows off on grass and small plants (keep tree shadows), thin hidden branches/logs and brush more than 20 m from play, set tree LOD factors around 0.75, and fade 3D grass by about 35 m. Show me before/after views, then compare old vs new benchmark per hole.
    ```
  - [Loading Your Course into GSPro](https://youtu.be/7Q7l8GPgzn0) (You)
- **GreenKeeper Tools**
  - [Capture Course Images](https://www.loom.com/share/802b89a209fd4241a55e160aeea5145c) (You; Claude guides)
  - [Flyover Video Only](https://www.loom.com/share/65dbb4731f9c49eb8cb15f3446c009fe) (You)
  - [GKDalt Files - Multiple Course Layouts](https://www.loom.com/share/ed23361b65e44ab7b6b47361cf81f25c) (You)

  **Course images (Claude step).** The GreenKeeper clicks here are yours; Claude guides you through each one in the app and checks the result. GSPro shows a tee shot and an approach shot for every hole. You capture them in GreenKeeper after the tees, pins and Arborist work are final; Claude Code gives you each click in the app and checks the result. The images land in the course folder's `CourseImages\TeeShot` and `CourseImages\Approach` and go to GSPro with the course.

  **Message to Claude Code: capture the course images**

  ```
  Guide me through capturing the GreenKeeper course images. Back up the course folder's CourseImages folder first if it exists, and check GreenKeeper is closed.
  1. Give me the steps in the app, one at a time: start GreenKeeper from its launcher, click Play and load [COURSE] from the course build folder; turn ARBORIST ON in the Base panel so the trees show; run Tools > Capture Tee Images and wait until it finishes, then Tools > Capture Approach Images and wait again; exit GreenKeeper WITHOUT saving.
  2. When I mark it done, check the images are in the course folder's CourseImages\TeeShot and CourseImages\Approach, one per hole each, and copy them to GSPro's Courses folder copy if it's installed. Show me a contact sheet and log it in HANDOFF.md.
  ```
- **Finishing Your Course**
  - **Unity** (Both)
    - [Adding Hole Markers to Unity Scene](https://youtu.be/HXAJy34PNgk) (optional)
    - [Performance Troubleshooting](https://youtu.be/0Z6QRWMNm1E)
  - **Play it on your own PC without submitting** (Claude copies; you play)
    - [Loading Your Course into GSPro](https://youtu.be/7Q7l8GPgzn0)
    - [GSPro Knowledge Base: How To Move Course Folder](https://gspro.gitbook.io/gspro-knowledge-base/setup-and-installation/how-to-move-course-folder) (shows where the Courses folder is and where it's set: Settings > Game > System)

    *You don't have to submit to SGT to play your course. GSPro also lists courses you copy into its Courses folder yourself (by default C:\\GSProV1\\Core\\GSP\\Courses, or whatever folder Settings > Game > System > Course Folder points to). Close GSPro while copying.*

    *GSPro may update itself when it starts (the launcher download took about 10-15 minutes once). Allow for it before a timed test, and don't treat the wait as a crash.*

    ```
    Put my finished course into GSPro on this PC only; don't submit or upload it anywhere. GSPro must be closed. 1. Find GSPro's course folder (Settings > Game > System > Course Folder; default C:\GSProV1\Core\GSP\Courses) and ask me to confirm it. 2. Back up any existing [COURSE] folder there. 3. Copy the built course files, the CourseImages folder and the saved .GKD from GreenKeeper into a [COURSE] folder there, laid out the same way as a course GSPro already has installed. 4. Check every copied file by MD5 against the Course Build before you report it done, and list what you copied with sizes. Then tell me to open GSPro, use Reload Courses in the Game settings (or clear the course cache if an old version shows), and find the course under Local Match.
    ```

    **Keeping the course just for yourself?** Then your build is done here: enjoy it on your own PC! Submitting is up to you. Just know that OPCD's Discord says courses made with the OPCD app are meant to be shared with everyone in the end, so when you're happy with it, please consider going on to Phase 11 so the whole community can play it too. (In the Course Builder app: **Continue to Phase 11** or **I'm keeping it for myself**.)

    **Play-test it.** Play a full round and deliberately hit into every lake, bunker and out of bounds. If something odd happens (a ball vanishes, you get a "rehit", a drop lands in the wrong place), GSPro writes the reason in its log file, which Claude can read.

    ```
    I played the course in GSPro and on hole [N] [describe what happened]. Read GSPro's log at %USERPROFILE%\AppData\LocalLow\GSPro\GSPro\Player.log (note GSPro counts holes from 0, so hole 5 is "currentHole: 4"), find the errors for that shot and the ball position, and tell me the cause before changing anything. Then back up, fix it, rebuild, and reinstall the course in GSPro's Courses folder.
    ```

**Message to Claude Code**

```
Phase 10. Wait for compiling, make sure the lidar images are compressed, back up, then Build Course. Run a self-check: the Outer terrain GameObject is active in the course scene and the inner terrain's Draw is off, no marker cubes or Default-Material objects are active in the scene, every bunker has sand physics, every lake has water physics, no plants on playing surfaces or within 1.5 m of cart paths, no missing materials, and object counts per hole. Give me a checklist of what to test in GSPro and GreenKeeper (OOB, hazards, tees, pins, course images, benchmark).
```

## Phase 11: Beta release

*Thanks for sharing your course with the community! Phase 11 takes it through OPCD's checks and beta testing.*

**OPCD videos**

- **Submission** (You)
  - [Beta Submission Assistant](https://kommodo.ai/recordings/CavCdBXo9pjEaeF43qOD?onlyRecording=1) (optional)
  - **Beta Submission Assistant (You, optional).** A free Windows program by jannesep that scans a built course before beta: run it after the GreenKeeper checks. Get the launcher from the developer's own release, extract the whole zip, run the launcher, pick your built GSPro course folder and your GreenKeeper folder, then **Run scan**. The "Ground mesh gaps" check is experimental, slow and memory-hungry: look at what it finds in GreenKeeper; a clean result doesn't prove there are no gaps. Windows may warn that it isn't signed yet (More info > Run anyway): that's your call. It downloads its own updates. Paste its results to Claude Code to sort into fixes. It doesn't replace beta testing.
  - [Preparing and Submitting for Beta Testing](https://kommodo.ai/recordings/s3etVmXDRjao2XJq2un5?onlyRecording=1)
  - [Submitting Your Course to SGT](https://youtu.be/roHgqdtMVqM)
- **GreenKeeper Pre-Beta Checks** (Both) ([playlist](https://www.youtube.com/playlist?list=PLOHx7fwaLyc-1LFaPjoznYr-eW_vw-c3X))
  - [Introduction](https://youtu.be/K5bzr3eGthI), [Base](https://youtu.be/L_HzwZSJycQ), [OOB](https://youtu.be/JRSfAAii6jE), [Hazards](https://youtu.be/pvAxGNtaQR8), [Tees](https://youtu.be/RS4DA0617Dw), [Pins and Conditions](https://youtu.be/4WoZuvwAe6k), [Scorecard](https://youtu.be/UvnQSR9BxnY), [Flyover Benchmark](https://youtu.be/tVyKuXYR0Hc), [Collider Inspector](https://www.youtube.com/watch?v=TycrhDLZV6g), [CPU/GPU Bounding](https://youtu.be/tE-KZRA5Ock)

  ```
  Run the pre-beta checks you can do on the files: base info, OOB, hazards, tees, pins and conditions, and scorecard, against the Pre-Beta Checks videos and the real card. Give me a pass/fail list per hole with what to fix. I'll do the flyover benchmark, Collider Inspector and CPU/GPU bounding in GreenKeeper.
  ```
- **Beta Submission Checklist (Both).** OPCD's beta testers check these things, so check them before you submit. Claude checks everything it can from the files, the Unity scene and renders; you check the rest in GreenKeeper and GSPro. Nothing is fixed without your OK.
  - **Visuals (Claude, with renders from the tees and common viewpoints):**
    - Tree billboards match the colour of the trees' highest-detail (LOD0) model, and LOD changes, billboards included, are smooth and hard to notice.
    - Smooth ground under bridges, houses and buildings; no gaps or steps.
    - No grass or trees on cart paths, and cart paths are flat and smooth.
    - Water reflections, seen from the common viewpoints, line up with the objects around the water.
    - Tee markers sit on the tee box, neither floating nor sunken.
    - 3D grass blends into the terrain and suits the course; mesh materials and vegetation go together.
    - Wind: trees, plants and grasses move consistently.
    - Colours look natural, not over-saturated.
    - The look matches the physics (deep rough looks like deep rough).
    - V4 blend materials are applied correctly, with soft transitions.
  - **GreenKeeper (Claude reads the .GKD; you check on screen):**
    - **Base:** the splash is a .jpg in the course folder, the latitude and longitude put the course in the right place, and the other info is right.
    - **Out of bounds:** OOB doesn't cross hazards. Water must be either fully in bounds (with the hazard adjusted to match) or fully out of bounds (remove its mesh collider to avoid drop problems), never half and half.
    - **Hazards:** no overlaps with other hazards or OOB, and any water fully inside a hazard. Check with Tools > Collider Inspector; right-click to refresh the collider view while flying around.
    - **Tees (you):** with Trees Generated / VSPro / Arborist turned on, click through every tee camera, click and hold, and check nothing blocks the game camera's view.
    - **Pins:** no red warnings on lie angles. Follow the pin placement guide: the inner ring green, the outer ring all on the green where its size allows. Aim for 13 Stimp, but it isn't always possible.
    - **Conditions:** every setting is right, especially Max Stimp for the pin positions you chose.
    - **Scorecard:** every section filled in, ratings set and the male ratings used and sensible; check the splash shows in the scorecard picture.
    - **Collider Inspector (you, Claude checks the scene first):** from the 1st tee, go through the course. Green should be on wood, blue on leaves, pink on meshes and yellow on colliders set to Timber/Stone. Red means a collider with no physics material. Orange is a mesh collider set to Leaves: change it to a capsule or sphere. A mesh you can see right through probably has no collider (careful on walls and bridges, which look patchy from some angles).
    - **Benchmark (you):** run it at 1080p or 4K only, check a "target FPS" shows and it doesn't say "GPU not supported", and watch for problem spots while it runs. 100/100 for both Average and Min is ideal but not required; if it's lower, find out why before you submit.

  ```
  Run the OPCD Beta Submission Checklist (Phase 11) on [COURSE] before I submit. Back up first and change nothing yet. Check everything you can from the files, the Unity scene, the .GKD and renders from the tees and common viewpoints: billboard and LOD colours, ground under bridges and buildings, plants on cart paths, cart path smoothness, water reflections, tee marker heights, 3D grass, wind consistency, colour saturation, physics vs look, blends, splash and lat/long, OOB vs hazards and water, hazard overlaps, pin slopes and positions, Max Stimp, scorecard and ratings, colliders with no physics material and mesh colliders on leaves. Have a fresh review agent check your renders. Write BETA_CHECKLIST_REPORT.md with pass / fix / for-me-to-check for every item, with pictures, then ask me in the app which fixes to make. List the checks only I can do (tee cameras, Collider Inspector, benchmark) with exact steps.
  ```
- **Beta package (Claude builds it; you upload).** Zip the installed, benchmarked course folder from GSPro's Courses folder, after checking it matches the Course Build by MD5. Put in only what GSPro uses: [COURSE].gspcrse, [COURSE].GKD, arboristdata.dat, arboristspawnpositions.json, arboristversion.dat, arboristpostprocessing.dat (if it exists: it controls GSPro's lighting), coursedetails.txt, [COURSE].gspcrse.csv, the scorecard and benchmark .jpg files, the splash .jpg and CourseImages\ (TeeShot and Approach). Leave out every backup or test file (.bkp, .before\_\*, \*\_BAK, \*\_ORIGINAL, \*\_CHECK, GSPro play stats). Never zip the Course Build or project folder. Test the zip, unzip it to a temp folder and check it by MD5. Give the user the .GKD path for the form and the zip path. If the checklist wants Approach pictures and there are none, capture them first.
- **Submit in the OPCD App** (You). Open the OPCD App > Course Workflow > Beta Release. Answer both Beta Preferences (they're required): where you plan to publish after beta (SGT Public Server, Community Server or Not sure yet) and what kind of testing you want (Full critique, Visual fixes only, Quick sanity check or Own testers). For a first course, "Not sure yet" and "Full critique" are a good choice. Share the beta zip from Google Drive or Dropbox set to "anyone with the link": OneDrive links get refused. Submitting creates your thread in #new-beta-test-forum on the OPCD Discord, named "[Course] (Version 1) by [you]".
- **Beta testing** (Both). The testers post what they find in your thread. Paste it to Claude Code; it fixes, rebuilds, reinstalls and re-zips the course, then click "Update Beta (re-upload / change URL)" in the Beta Release tab. Repeat until the thread has no open issues.
- **Submit on the SGT site first** (You). simulatorgolftour.com > Submit a Course Design, with coursedetails.txt, the imperial scorecard .jpg, the splash .jpg, the zip link, and the tips and men's tee ratings. If you use Update Beta later, re-share and re-validate the link even when the same zip is replaced.
- **Finish** (You). Click "Beta Complete - Released on SGT Public Server" (SGT does its own review, and the course must be bug-free) or "Request Community Server Publish" (a beta admin approves it). Your course is complete. Enjoy!

**Message to Claude Code**

```
Phase 11. Build the beta package as the playbook says (Beta package): check the installed course in GSPro's Courses folder matches the Course Build by MD5, zip only what GSPro uses, test the zip, and give me the zip path and the .GKD path. Then wait while I submit in the OPCD App (Course Workflow > Beta Release).
```

**Message to Claude Code: the beta testers found issues**

```
The beta testers posted this in my #new-beta-test-forum thread: [PASTE]. For each one, tell me the cause before changing anything. Then back up, fix it, rebuild, reinstall the course in GSPro's Courses folder, rebuild the beta zip and give me its path so I can click Update Beta.
```

## Phase 12: Backups and travel copy

*For everyone: keep versioned backups off the PC (zip archives copied to OneDrive or a USB drive are fine; project files themselves stay off synced folders). The travel copy is only needed if you play on a second computer.*

**Claude:** when Phase 11 is finished, ask in the app "Do you work on 2 computers?" with your recommendation. If the answer is no, record Phase 12 as skipped: the build is complete, and the Finish step in Phase 11 ("Your course is complete. Enjoy!") is the last step. If yes, carry on with this phase; its end is then the last step of the build.

**OPCD videos:** [Backing Up Your Entire Project](https://youtu.be/Twnmnd3eoIk)

**Message to Claude Code: before a trip**

```
Refresh the travel copy on [DRIVE]: copy only what changed, hash-check it, update TRAVEL_README.md, and include the OPCD Blender add-on folder. Make sure nothing is unsaved, then tell me when it's safe to eject.
```

**Message to Claude Code: after a trip**

```
Compare my laptop's project folder with the main computer's. Back up the main copy first, list what changed on each side, copy over only the newer files, and flag anything changed on both sides.
```

**Building on a laptop, playing on another PC.** The gaming PC only needs the finished course folder (the .gspcrse and its .csv, the .GKD, arboristdata.dat, arboristspawnpositions.json, arboristversion.dat, coursedetails.txt, the scorecard/benchmark/splash .jpg files and CourseImages), not the whole project or any backup files. Build on the laptop's own drive, not straight off the USB drive, and use the USB drive only to carry copies. Keep one computer as the master copy, and always use "Safely Remove Hardware" before unplugging.

**Nightly copy.** Claude can set up a Windows task that copies the project and the finished courses to the second drive every night. It goes one way, skips while Unity, Blender, Arborist, GreenKeeper or GSPro is open, never deletes, checks every copied file, and reports a conflict instead of overwriting a file that changed on the drive. After a trip, merge the laptop's work into the master before working there again.

**Message to Claude Code: check a USB drive before trusting it**

```
Test my USB drive [LETTER]: before using it for project copies. Don't delete anything on it. Check Windows disk health, run chkdsk /scan (read-only), read every file and hash it, write and verify a few GB of test data (then delete it), and check the system log for disk, USB or NTFS errors in the last 30 days. Give me a SAFE / NOT SAFE verdict with the evidence, and a report file.
```

**Message to Claude Code: move the project to a laptop**

```
Copy [DRIVE]:\OPCD Projects to C:\OPCD Projects on this laptop with the same folder layout, skipping old backup folders and Unity Temp/Logs. Verify every file by hash, then check Unity 2018.2.8f1, Blender and Arborist find the project and fix any script paths that point to another computer. Don't delete anything from the drive. When I'm done, copy only the finished course folder to the drive for the gaming PC.
```

**Working straight on the USB drive (if you choose to; not recommended, see above).** Claude keeps a **copy-back list** in HANDOFF.md: every file it changes on the drive, with its MD5, so the main PC's copy can be updated exactly, file by file.
- Old helper scripts may still point at the main PC's C:\ paths. On one course they created empty folders on the laptop's C: when Unity opened, so have Claude check those paths before running a script.
- After copying back, rebuild and install on the main PC.
- Copy a changed .GKD to both the Course Build folder and GSPro's Courses folder.

**Key rule:** run Unity from the laptop's own drive where you can. If you work on the USB drive, keep the copy-back list.

**Last step of the build (if you work on 2 computers):** when this phase is done, Claude tells you: Course is complete. Enjoy!

## Troubleshooting

| What you see | Why | Fix |
| --- | --- | --- |
| Frames per second drop badly after tracing work in Unity | The Overhead Image Creator is still enabled in the scene | Disable it (Claude checks this before every performance test and build) |
| Shots never fire in GSPro (data arrives, the ball never moves) | The GKD has penalty areas but no OB fence | Add an OB fence in GreenKeeper (course outline + 3 m if the real OB isn't marked) |
| GSPro still shows an old course name or designer after a reinstall | GSPro caches what it read first | Move the course folder out of Courses, start GSPro once, close it, move the folder back. Never edit GSPro.db |
| Claude Code doesn't pick up your answers or notes | It has stopped (the app shows it working with no update for 20 minutes, or its last outbox entry ends with IDLE or WAITING) | Paste the app's wake line into Claude Code's chat: "Read HELPER_INBOX.md and the end of HELPER_OUTBOX.md now and carry on; keep your wait loop running and keep BUILD_STATUS.json up to date." For a WAITING FOR YOU line, do what the app says. These, the permission pop-ups, passwords and purchases are the only things you type there |
| Claude Code is waiting for a message that never comes | It was told to wait for "my next message" instead of the inbox | Paste the app's wake line into Claude Code's chat; it reads the inbox and carries on |
| The helper chat can't reach the course folder (optional helper chat only) | The Claude desktop app isn't linked to this computer | Link it (set-up step 9), or carry on without the helper chat: the app's dashboard does the same job |
| A step can't be scripted or clicked by Claude | The app needs a click Claude's tools can't make | Claude opens the app with the project ready, says which monitor, and puts the exact clicks in the dashboard; you do them (or the helper chat, if you have one) |
| Set Mesh Materials script fails | Batch-mode run can't finish | Claude does Set Mesh by hand in the editor (Phase 5, "Set Mesh Materials by hand"), then fixes the leftovers |
| Batch-mode build fails | Compile errors or a dialog in the build | Claude builds in the editor with the Build Course settings in Phase 5 and handles each dialog as listed there |
| Direct Arborist write doesn't look right | Wrong template, offset or tint | Claude restores the backup and uses the marker-cube route for that hole |
| Trees or plants in random spots, on fairways | Placed from photos or tilted views | Positions from lidar or a fitted straight-down Google Earth shot only |
| Reeds sunk underwater | Marker height taken from the lake bed | Height from the top raycast hit (water surface) |
| Reeds or plants tiny | Wrong size formula | Scale = target height / Arborist item height |
| Plant still dark after recolouring | Tints multiply and can't lighten | Near-white tint + Texture Brightness, or swap to a lighter asset |
| Grey, dull plants | Items left untinted | Tint every item from the palette |
| Trees turn purple-blue | Blue tint channel higher than green | Keep blue the lowest channel, saturation 1.0 |
| Distant hillsides of plants near-black | Leaf tint too dark (it colours near and far plants), low-detail distant meshes, or a dark outer terrain picture | Lighten the leaf tint in small steps and watch near-black on near views; raise LODFactor only for the trees that view sees; lift the outer picture (see the row below). Baked billboard pictures had no visible effect in testing (Phase 8, Colour pass, point 7) |
| Distant hills near-black in GSPro but fine in renders | The outer terrain picture is dark green, and GSPro's low or evening light crushes it to black | Lift the outer picture outside the course square (backup first), rebuild, and check the horizon for a visible square edge |
| Grass ignores height or comes out in rows | Grass/Plant items ignore marker size | Use a painted biome with its own size settings |
| Meshes lost their materials | Surface keyword dropped from the name | Keep OPCD surface words in every object name, rerun Set Mesh Materials |
| New mesh see-through from above in Unity, ball falls through | Faces point down | Flip it so its average face normal points up; re-export |
| New object has no material or collider | No OPCD surface word in its name | Add a surface word, or give it a collider and physics material by hand after Set Mesh |
| Thin splits or gaps between surfaces | Lifted ribbons, cracks, or bad polygons dropped by Unity | Don't lift ribbons; close cracks; triangulate before export To find them all: raycast the scene's colliders just outside each fairway ribbon edge (0.1, 0.4 and 1.0 m out); hits on the terrain are gaps (the Unity terrain showing through as a dark crack), and rough rising within 1 m of the edge is a step. On one hole 22% of edge samples hit the terrain. Fix with gap-fill strips and by lowering the rough's edge to the fairway. |
| Blender fixes don't show in Unity | Unity-side vertex paint overrides them | Clear only stray Unity vertex paint, and only before the Vertex Painting step (never after, or it wipes your painting) |
| Dark vertical lip at ponds | Lake bank cut too steep | Gentle bank; bed painted as grass to the water |
| New bunker looks fake (flat, crowned, walled) | Built as a separate Unity mesh | Trace it in Inkscape and use the OPCD Bunker Tools; swap in only the changed pieces |
| Claude can't draw a mask or delete in Arborist | No Ctrl/Shift+click from its tools | Masks: ask for a tracing guide and draw them yourself. Deleting, moving, recolouring or thinning: Claude edits arboristdata.dat directly while Arborist is closed (Phase 6) |
| Plants doubled up after an import | Import was double-clicked | Delete the duplicate package in Arborist's Biomes list; click Import once |
| Grey cubes showing in the course | Unity marker roots still on after the Arborist import | Have Claude disable the marker roots, save and rebuild |
| Work or files missing | Only on another drive or PC, or a lost session | Rebuild from HANDOFF.md and the old session's transcript files; keep everything on one drive |
| Brown ring around the lakes | Dirt/mud vertex paint on the rough meshes near the water | Repaint as grass 4-6 m from the water, mud band on the lake bed (Phase 5, Vertex Painting) |
| Claude's colour or lake fixes disappeared | Set Mesh Materials "Replace Materials" was run again | Ask Claude to re-apply its fixes from HANDOFF.md |
| Plant colours reset | Edit Biome Refresh was clicked in Arborist | Re-apply the tints from the palette sheet / HANDOFF.md |
| No trees in GreenKeeper, GSPro or the course images | ARBORIST switched OFF in GreenKeeper | Switch ARBORIST ON in the Base panel, then save (or recapture the images) |
| GreenKeeper won't save | No splash image in the course folder | Put a .jpg in the course folder and pick it with Select |
| GreenKeeper stops at "Course Load 90%" | Too many hazard polygons or points | Keep hazards to about 40 polygons, 60 points or fewer each; test-load after every change |
| A round won't start | Empty out-of-bounds line (pOOB) | Give the course an out-of-bounds line (1,024 points at most) |
| A hazard reads as "crosses itself" | The loop's last point repeats its first | Remove the repeated end point |
| Arborist hangs on "Loading vegetation" | A biome with an empty mask | Delete that biome, or give its mask some area |
| Hedges pop in late | Far versions of Arborvitae and Boxwood don't draw | LODFactor about 20 on hedges only |
| Scorecard shows metres | `unitOfMeasure` is 1 in the .GKD | Set it to 2 (yards) |
| Drop zones keep turning back on | GreenKeeper re-enables any drop zone with a stored position | Turn them off AND clear the positions in the .GKD |
| Low benchmark score / frame rate | Usually runtime grass biomes, not trees | Test with swapped Arborist files, then fix the biggest cost (Phase 10, Benchmark) |
| Ball falls through a lake into the sky, GSPro gives a rehit | The lake bed's collider points at no mesh (often after renames or mesh swaps); the build turns terrain collision off | Point each lake-bed MeshCollider at its own mesh, rescan with terrain off, rebuild (Phase 5, Building the Course) |
| Ball slips through a thin gap near the water | Small seams between edge meshes with no lake bed under them | Add a hidden collider-only floor under the seam, rescan with the terrain colliders off, rebuild (Phase 5, Building the Course) |
| Scorecard longer than your longest tee | A back tee box wasn't traced | Mark and trace the real spot; Claude builds the tee in Blender (Phase 5, Making Changes: Something missing or wrong) |
| Play mode shows a thin strip of course with sky underneath | Main Camera starts off the course or under the ground | Claude runs the Camera fix (Phase 5) |
| Square cut, gap or hard line where a dirt path meets a concrete path | The traced meshes end square, with grass or edge ribbons between them | Join patch with the concrete-to-dirt fade (Phase 5, Where paths meet) |
| Join patch flares along the cart path at a T-junction | The patch spans the whole concrete edge | T-junction mode: no more than about 0.5 m past the dirt edge on each side, colour fading back to concrete at its sides (Phase 5, Where paths meet) |
| Thin green line along or between dirt paths | Edge ribbons drawing the grass texture, or a grass strip left between two meshes | Recolour the ribbons to the path's dirt; fill a strip with a dirt patch (Phase 5, Where paths meet) |
| 3D grass growing up through a patch | The grass meshes under it still have grass | Clear the grass under the patch; switch off a small grass mesh that lies completely under it (Phase 5, Where paths meet) |
| Light holes in the rough next to a patch | The patch was made smaller after the grass under it was trimmed | Restore the trimmed rough copies, then clear again under all patches (Phase 5, Where paths meet) |
| Brown ragged patch at a tee pad's edge | An edited copy of the ground mesh (not the original FBX) pokes above the pad's skirt | Check the mesh the renderer actually uses (not just the FBX), and lower its hidden vertices under the pad; the collider may still use the original mesh |
| A sign, rock or object renders white | Its texture file was never copied into the Unity project | Import the texture, and give the object a material that uses it |
| No 3D grass in Claude's renders | Stix grass doesn't draw in batch-mode renders | Check grass in Unity Play mode or GSPro |
| Claude repeats itself during a long job | It answers each message it gets | Don't type in its chat while it works; use the app, and it reports there when done |
| Part of a long message ignored | Message cut off | Ask Claude to list the sections it received |
| Garbled characters (junk groups starting with an a-circumflex) in the playbook or notes | A UTF-8 file went through Windows PowerShell Get-Content/Set-Content | Fix the characters with Python (encoding='utf-8'); edit only with the Edit/Write tools or Python |
| Blender closes on launch | Add-on, preferences or graphics driver | blender\_factory\_startup.cmd, then the GPU workaround, then read blender.crash.txt in %TEMP% |
| Arborist stuck at "Loading Course... 0%" | AesDecrypt.dll missing from Arborist's Plugins folder, usually quarantined by a third-party antivirus (e.g. a preinstalled McAfee trial) | Close Arborist. Have Claude run check\_arborist\_ready.ps1. Remove McAfee if you don't use it (safe; Defender takes over) or restore + exclude the folder, then rerun the Arborist launcher to get the file back (Phase 6, "First time in Arborist") |
| Video links in the playbook can't be clicked | The .md file shows as plain text in Claude and Notepad | Open the Playbook tab in the Course Builder app: every video is a link there |
| Helper chat (optional) writes [COURSE] in brackets or can't find the course folder | The helper starter message was sent without the course details | Tell it the course name, city and full course folder path; it connects the folder and carries on |
| Claude says a step isn't finished before you've started it (e.g. empty Unity folder after Phase 0) | It checked for that step's files too early | Normal until you say you're done. Do the steps it lists, then mark the step done in the app |
| Claude follows old steps, or your file and the app's playbook don't match | Your course folder has an older Version of the playbook | Let the Course Builder app update it (or Claude, from the synced shared folder), or re-download the file and replace yours |

## Publishing a new playbook (owner only)

*Only for the playbook's owner, on the owner's own PC. Builders never need this: the app updates their playbook for them.*

- **How it reaches builders:** a new playbook is uploaded to the app's GitHub site with a bumped Version line and `content/version.json` (`playbook_version`, `changes`). Installed apps pick it up automatically.
- **One-time setup:** the owner installs GitHub's command-line tool or GitHub Desktop and signs in to GitHub themselves (Claude Code never sees the password). Claude Code clones the app repository (Sim-Course-Builder/sim-course-builder.github.io) into a folder outside any course folder.
- **Every publish, after the owner's OK** (Claude Code does this as part of every playbook publish):
  1. Back up.
  2. Copy the new COURSE\_BUILD\_PLAYBOOK.md into `content/`.
  3. If the toolkit changed, rebuild `content/OPCD_Claude_Toolkit.zip` (top folder `OPCD_Claude_Toolkit/`, no `__pycache__`) and bump `toolkit_version`.
  4. Update `content/version.json`: `playbook_version`, `released`, the MD5s and 3-8 plain "changes" bullets.
  5. Check there are no course names or personal information.
  6. Commit "Playbook <version>" and push.
  7. Check that https://sim-course-builder.github.io/content/version.json shows the new version (GitHub can take up to about 10 minutes) and that the MD5s match the master, the shared OneDrive copy and the notes copy.
  8. Report all of it in the outbox.

## Credits and resources

- [Course Builder app](https://sim-course-builder.github.io): always the latest playbook, with every video clickable in its Playbook tab, and the toolkit.
- OPCD None to Done (V4 Toolset) and the [Between Two Biomes YouTube channel](https://www.youtube.com/channel/UCLAZ7Zd578DuEITdwazE6pw): the official course these phases follow.
- [OPCD web app](https://app.opcdgolf.com/) and [OPCD Discord](https://discord.gg/HrmpTbqavq) for questions.
- Arborist guides by the OPCD team, Cooke23 and 1970KAustin (linked in Phase 6).
- Green Studio, Shoreline Studio, Tree Ground Painter and the Beta Submission Assistant by jannesep (OPCD community; optional, Phases 4, 9 and 11).
- [OPCD written documentation](https://docs.google.com/document/d/1wUIrlnhrZ3b8nmOOkVFXuRQI0K5eaZuTEXmJtOUKonw/edit) (older, still useful background).

## Build check list (from real course reviews)

The measurable limits and look checks Claude Code's checkers use (golden rules 66 and 68). Each line is something a builder has had to point out on a real course. Limits are starting points: the builder's word beats them.

**Before tracing (Phase 2 facts)**
- The course centre is proven on the satellite (golf-directory pins can be far off). Scorecard (par, handicap index, yards per tee) from the club's own current card first; list any disagreement between sources.
- Hole lines tee to green for every hole (OpenStreetMap where mapped), each within about 15 % of the card yardage.
- Ponds have no lidar ground returns, and bare-earth lidar removes bridges: list every pond (to dig) and every place a path or road crosses water (to bridge) from the aerial.
- Course photos sorted by hole with what each shows (wall style, bridge style, sand and building colour); doubtful ones marked.

**Shapes (Phase 3)**
- Tee boxes cover only the flat pad: trim any outline running down a bank (fall across the box about 0.35 m at most). Tees are clean rectangles facing the line of play. Never remove a tee box that's mown on the aerial: mark it unsure and ask the builder.
- Fairways are smooth curves: no straight runs or corners sharper than about 35°. Where the aerial shows mown turf into a green, the fairway meets the green at full width (par 3s and real gaps excepted).
- A pond touching a creek is one water: no grass strip or loose rocks between unless the aerial shows them. Paved areas are whole pieces: no grass patches inside a car park or plaza unless the aerial shows a bed.
- From a green toward a wall: collar, then at least 1 m of rough, then the wall.
- **Deep rough comes from the builder (tracer mode).** The Deep Rough shapes in the tracing are the woods and brush the builder outlined (often on the Tracer's Winter photo). Use them as drawn: they are the only deep rough inside the course. **Rough fills every empty space up to the course boundary** (the Fairway Mapper boundary in the tracing; if the course has none, ask the builder to draw it): everything not already a fairway, green, tee, bunker, water, paving or the builder's deep rough, including the ground under single trees. Never make deep rough from tree canopy on your own. Never draw deep rough yourself, from the lidar, the aerial or anything else: it's a builder job. If the builder marked none, ask once in the review whether the course has woods or brush to add; until then everything in play is rough.
- **Tracing order (tracer mode): Fairway Mapper first, then trace the rest.** OpenStreetMap (what Fairway Mapper edits) is the starting truth for every layer it has; the builder traces the rest, always including the concrete. Claude Code never generates paving from the aerial or the lidar: it uses the builder's Concrete shapes as drawn, and makes a missing building pad from the footprint (OpenStreetMap, else Microsoft's open US Building Footprints) grown 1 m with sharp corners.
- **Creek width (tracer mode):** creek lines are channel centre lines at the width the builder sets in the Tracer; Claude Code uses them as drawn, on the Creek/water layer, and never widens them from the lidar or the aerial.
- **Finished course SVG (run on the written file, not the shapes in memory):** no stacked duplicate nodes; deep rough stops at the course boundary (OpenStreetMap golf course outline or the property line on the aerial) and never covers houses, yards or roads outside it; mown grass between holes (even stripes on the aerial, smooth on the lidar) is rough, not deep rough; no bare aerial left inside the boundary, including strips along creeks and bayous; the clubhouse, cart barn and maintenance yard each sit on a smooth pad (from the building footprint, no spikes); car parks, drives and roads are Concrete, not rough; every tee and green is in a hole layer (a tee by another hole's green is asked about, not guessed); cart paths are unbroken across bridges.

**Tees, pins, out of bounds and hazards (Phase 10)**
- Every tee spot stands inside its own hole's tee box, at least 0.5 m in from the sides and 1.5 m from the front and back (GSPro draws a marker on each side of the spot, so check both markers on the render). Spot-to-green yards within about 15 % of the card, or explained.
- Pins on the flattest 1-3 % ground, at least 3 m from the edge, spread out. If a green has no ground under about 3 %, the green outline is probably in the wrong place: check it.
- Out of bounds: one closed line that never crosses itself, on the course side of roads and yards, with every tee, green, fairway and bunker inside and about 5 m to spare where the property allows. Never empty.
- Penalty areas from the final water outlines (never redrawn): the edge on the bank up to about 1.5 m outside the water, never over a tee, green or fairway; follow a creek's bends rather than one big shape over dry ground; red unless a forced carry or the scorecard says yellow (give the reason); every pond and creek covered once; bunkers are never penalty areas.

**Cart paths and bridges (Phase 4)**
- Every cart path end meets another path, a bridge deck, paving, a building, tee or green within about 0.10 m; both ends of every bridge deck meet a path or paving within 0.10 m; all cart paths form one connected network; every tee and green has a cart path within about 35 m.
- No paving lying on paving (except a merged junction), no two paths running side by side where the aerial shows one, no path or paving over water without a bridge deck.
- Bridge decks at least 2.2 m between rails; the step where a path meets a deck, road or drive 3 cm or less (over 8 cm is a must-fix); ramps 15 % or less (over 20 % is a must-fix); paths lean under about 8 % sideways; nothing a cart would hit in the path line; overhead clearance at least 2.3 m.
- A rail or parapet wherever a path, deck or road edge drops more than 0.75 m (for a path-side drop the aerial and photos don't show a rail for, ask the builder instead of building one); at least 0.9 m high where the drop is over 1.5 m; handrails on steps with more than 3 risers; no gaps between deck and bank you could step into.
- Bare-earth lidar can show dense evergreens as buildings and poles or roofs as trees: confirm each on the aerial.

**Trees and planting (Phases 6-8)**
- No tree in water, on or within 1 m of a cart path, on a road, or on a tee, green, fairway or bunker; none blocking a tee shot unless the aerial shows it there.
- Every pond and creek stretch is planted at the edge or explained (shaded by canopy, kept open on purpose).

**The final look review (every version, golden rule 68)**
- Hard surfaces: grass or ground poking through roads, drives, cart paths, walks, steps or bridge decks.
- Floating or sunk objects: trees, buildings, rocks, plants, poles or bridges with a gap underneath or buried.
- Water edges: a bright or white line along a shore, grass crossing a creek, a creek ending in a straight cut, a dark ledge or pale rim along a bank, grass blades growing out of the water.
- Textures: white, pink, magenta, checkerboard or flat placeholder textures; dark lines along mesh edges; terrain showing through holes; the same stain repeating across a big surface.
- Edges: jagged green, fairway or bunker outlines; spikes where collar, fairway and rough meet; cliffs or steps at a mesh edge.
- Walls: backing showing between stones, a hollow or unfinished look. Buildings: no doors or windows on the street side, missing walls, overlaps; a walk or drive that ends in grass instead of at a door, steps, car park, path or road; a clubhouse with no parking.
- Real-world match: anything not on the aerial at that spot, or something on the aerial that's missing.
- What not to flag: the editor's lighting or sky (judge those in GSPro), distant low detail, and a blocked camera (report it once as "camera blocked").

## What changed in this version

**2026-12-25a**
- Step speed: ⚡ Quick steps go to a fast helper (smaller model, low effort) and are checked; Heavy steps always get full effort.

**2026-12-23a**
- Narrow necks are measured on each shape itself, before the shapes above are cut away (SVG Jobs blends about 0.12 m each side, so every part needs to be wider than about 0.25 m; check to 0.35 m). Overlapping the shapes on top doesn't matter.

**2026-12-17a**
- Answers from the app reach Claude Code within 2 seconds: Claude Code never asks in its own chat window (a question there blocks it) and waits with a background inbox watch that ends the moment the app writes an answer.
- One question at a time: Claude Code doesn't replace an unanswered question with a new one. The app keeps earlier questions you can still answer.

**2026-12-16n**
- Phase 4 steps 2 and 3 are the builder's too: import the terrain OBJ, conform the meshes and add the outer mesh in Blender (a few clicks), and look over the line-up. Claude Code gives the exact clicks and checks the result by script.

**2026-12-16m**
- Phase 4 step 1: the builder exports the Unity terrain (a few clicks, faster than a batch-mode script); Claude Code gives the exact clicks, then checks the files and the returned .blend.
- Everything Claude Code tells the builder also shows on the dashboard (BUILD_STATUS activity).

**2026-12-16l**
- One piece per path: SVG Jobs stopped the Gus Wortham upload because semi_rough was one path made of 23 separate pieces. Every <path> must be one piece (holes are fine); the finish gate checks it, and the app's Reviewer and Tracer flag it with a Fix all.

**2026-12-16k**
- The finish gate is a script of about 5 minutes. When the Tracer's Check passed, Claude Code doesn't re-check the builder's shapes: it checks only what it added (rough, collars, joins, layer order, the written file). No long hand checks of the SVG.

**2026-12-16j**
- The finish gate's results go to map_review/FINISH_CHECK.json. The builder checks the finished file in the app's Reviewer, sees each check, and can press Fix all (Claude Code fixes those by script, runs the gate again and shows the file again).

**2026-12-16i**
- Finish gate (tracer mode): before the builder sees the finished file, Claude Code checks it by script and fixes every failure itself: all the builder's shapes there and unchanged, every hole's tee and green, no deep rough but the builder's, no empty spots inside the course edge, layer order and SVG Jobs checks. The review shows the five results. No rebuilds unless the builder asks.

**2026-12-16h**
- The course outline is gone (tracer mode): Claude Code is no longer given an OpenStreetMap course outline. The course is what the builder drew; its edge is the outside of all the builder's shapes, and rough fills every empty space inside it.

**2026-12-16g**
- Claude Code never drops the builder's shapes: every shape the builder drew goes into the finished file, even outside the course boundary (the boundary only limits the rough it adds, and grows to take in the builder's shapes). It counts the builder's shapes per layer against the finished file before the review.

**2026-12-16f**
- Claude Code never ticks a builder (You) step itself: only the builder's click in the app finishes it. An "approved" in chat is not the builder's review.
- Creeks: Claude Code uses the builder's creek lines at the width set in the Tracer and no longer widens them from the lidar (it took in the tree banks). Creeks always go on the Creek/water layer.
- The Tracer can load Claude Code's finished file for the builder's review (Review Claude Code's file).

**2026-12-16e**
- Creeks: the Tracer's Creek layer has one width slider for all creeks (set it by eye on the photo), and Claude Code widens each creek to the real channel from lidar cross-sections when it finishes the file.

**2026-12-16d**
- You draw the deep rough; Claude Code fills every empty space between and around your shapes with rough.
- Claude Code no longer drafts woods or deep rough (it was bad at it). Deep rough comes from Fairway Mapper (the Mapped box on the Deep Rough row) or the builder's own outlines; the Tracer's Woods draft button is gone.

**2026-12-16c**
- New core rule 27: Claude Code deletes the drafts it made as soon as a newer version is approved or replaces them, keeping only the originals, the last approved checkpoint, the current file and one backup. It logs what it deleted and the space freed.

**2026-12-16b**
- The Tracer lists the layers under step 2 in Inkscape's order (Concrete on top down to Deep Rough). Tick **Mapped** on a layer Fairway Mapper already has to bring it in as drafts; click a layer to trace only that one.
- Building footprints come in as Concrete pad drafts (footprint plus 1 m, sharp corners), only for the course's own buildings.
- Fairway Mapper first, then trace the rest, is now the standard Phase 3 way. Claude Code never generates paving from the aerial or lidar.

**2026-12-16a**
- From a comparison with another builder's playbook: GreenKeeper's hard file limits (out-of-bounds line and hazard loops at most 1,024 points, at most 64 hazard loops, an empty out-of-bounds line stops the round, no repeated end point); altitudeV2 is in feet, plus the Designer field and full state name; hedges need LODFactor about 20; Arborist "Loading vegetation" hang (empty biome mask); Inkscape BSpline continuation can save a shorter line; .blend copies pile up.
- Turf colour: \_XOverallColor can be scaled mildly on some channels; only hard, all-channel cuts turn it black.
- Fast mode: a second review agent (10 minutes) checks every whole-course write again, even when the scripted checks pass.

**2026-12-15m**
- New core rule: Claude Code thinks briefly, then acts. After about 5 minutes of thinking with nothing run, it runs the smallest next step, and it starts fresh (`/compact` or a new session from HANDOFF.md) at each phase boundary. The dashboard tells you how to spot a stuck "Thinking" (Esc, then resend).

**2026-12-15l**
- Claude Code drafts the woods and brush while you trace (from OpenStreetMap where the course is mapped, otherwise from the lidar and a winter photo). The Tracer's **Woods draft** button lights up when it's ready, and you keep or fix each draft, so this works on any course.
- Pull map shapes also brings the course boundary when it's mapped (white dashed line). Claude Code clips the deep rough to it.

**2026-12-15k**
- You mark the woods and brush yourself in the Tracer as Deep Rough (Pull map shapes brings mapped woods and scrub in as drafts). Claude Code uses your Deep Rough as drawn and makes everything else in play rough, so it no longer guesses deep rough from trees.
- The Tracer has Summer and Winter photos (newest dated photos from Esri's World Imagery Wayback). Winter, with the leaves off, shows the ground under the trees; Summer shows the mown edges.

**2026-12-15j**
- The Tracer's Check now also finds tees or greens that look like they belong to another hole (pick the hole in the shape box), cart paths that stop short at a bridge (Join all), and a missing car park. Pull map shapes also brings in car parks, roads and hole numbers.
- New Build check list line for the finished course SVG (run on the written file): no duplicate nodes, deep rough stops at the course boundary, mown grass between holes is rough, no bare aerial, smooth building pads, car parks and roads in Concrete.

**2026-12-15i**
- Faster Fast mode: no second review agent on a step whose scripted checks pass or that you're about to look at anyway (like the Phase 3 shape approval). Review agents are kept for 3D look work (hero builds, planting, the final review) and time-boxed to 5 minutes.

**2026-12-15h**
- Phase 1 is shorter: Claude Code unpacks the base Unity project for you, and your only Unity step is opening it once (Claude Code checks the log for errors itself). The separate "check it" and "tell Claude Code Phase 1 done" steps are gone.

**2026-12-15g**
- The public photo search is time-boxed to 10 minutes, with up to three helper agents in parallel, then one review of which holes still need pictures.

**2026-12-15f**
- Phase 0 photos: a helper agent starts at the very beginning of the build and collects public reference pictures of the course (club website, scorecard, reviews, news photos, flyover links) into reference_photos\web with their sources, sorted by hole, and reports which holes still need your pictures.

**2026-12-15e**
- Phase 0 photos: Claude Code looks in the Windows screenshot folders (Pictures\Screenshots, OneDrive\Pictures\Screenshots, Videos\Captures), Downloads and Desktop for your new screenshots, shows you the list and copies them into reference_photos.

**2026-12-15d**
- Phase 0: Claude Code checks a saved list of program locations (`C:\OPCD Projects\_tools\TOOL_PATHS.json`) and searches properly before saying Blender or another program isn't installed, and saves what it finds so later builds don't ask again.

**2026-12-15c**
- Fast mode: Claude Code watches for the result of the builder's own steps (photos, the .blend back from SVG Jobs, a Tracer send) and carries on when it appears, so "I did this" is only needed for steps that leave nothing to see.

**2026-12-15b**
- Waterfall step card tightened: measure tiers first, short see-through falls with foam, placed scanned rocks (never generated slabs), and an overlay check against the builder's photo with real materials.

**2026-12-15a**
- Fast mode (app 1.3.5, golden rule 70, core rule 26): Claude Code only stops for a short list of things that need the builder and shows one review per phase; Careful mode keeps the old stop after every step. Pick it on the Start page or the dashboard.

**2026-12-14g**
- Slim playbook for Claude Code (app 1.3.4): about 25 core rules plus one short card per app step (including the Tracer, Map draft and Inkscape tracing modes and the tree modes), written into the course's `playbook\` folder. Claude Code reads the core rules and the current step's card instead of the whole playbook; the full playbook stays as the reference. CLAUDE.md now points to the core rules instead of holding a copy of the golden rules.

**2026-12-14f**
- Golden rule 68: checks with PASS / PASS WITH GAPS / FAIL verdicts (not measured is never a pass), two strikes then change method, built-from tracking, an unsteered final look review plus a cart-safety review with severity and confidence, Claude Code verifies every serious finding, and the check list grows with every miss.
- Golden rule 69: one change per rebuild, versions and themes never overwritten, results checked not just logs, build size check.
- New reference section "Build check list": measurable limits for tee boxes and tee spots, pins, out of bounds, penalty areas, cart path connections and bridge safety (deck width, end steps, ramps, rails), trees, and the final look review.

**2026-12-14e**
- Golden rule 67, locked recipes: the first approved wall, boulder group, fence or bridge of a kind becomes a recipe every later one runs with new numbers (no new 3D code, same approved look). Rock walls follow the lidar for line, top and foot, have no gaps or floating stones, stay natural tan and grey (checked by script) and are checked by a different agent.

**2026-12-14d**
- Hero features: while tracing in the Tracer, the builder marks every bridge, wall, building, waterfall and other built thing with a name, notes and photos. Claude Code starts the Phase 4 hero builds from that list (tracer/<course>_features.json): exact positions, sizes and photo sets.

**2026-12-14c**
- Phase 3 is now "Tracing the course" and starts with a choice in the app: the Tracer in the app, a map draft checked in Map review, or Inkscape by hand. Claude Code gets the choice as a CHOICE item, lists the matching Phase 3 steps and sets `trace_mode` in BUILD_STATUS.json.

**2026-12-14b**
- The app's own Tracer (Phase 3 option): the builder traces on the course's lidar square with the aerial, NAIP and lidar maps and OpenStreetMap drafts; Claude Code takes the TRACING FROM THE TRACER item and does the rest of Phase 3.
- Golden rule 66: one job per agent, nobody fixes their own work, helpers never start agents, one agent per program or file, every handover checked by a different agent.
- Tracing checks: rough between bunkers and greens or tees, tees flat on the lidar, shapes at least 5 m inside the terrain square.

**2026-12-14a**
- Map review: Claude Code lists the map-draft shapes and its warnings in map_review/MAP_REVIEW.json, and the builder checks them in the app's new Map review tab (aerial with dashed drafts, Keep / Needs fixing / Delete, Go on each warning); the choices come back as a DASHBOARD: MAP REVIEW item.

**2026-12-10i**
- Golden rule 65, Speed first: quick jobs with no reviews, full checks only for big or risky work, time estimates with a 30-minute stop, the builder's click when faster, and never waiting on the builder.

**2026-12-10h**
- Fixes from OPCD's own videos: keep the inner terrain's collider on; GreenKeeper V4 hazard types (no lateral setting); rating and slope from GreenKeeper's calculator; the Arborist lighting file in the beta package; the SGT site submission before Beta Complete; off-PC backups for everyone.

**2026-12-10g**
- Phase 5: Auto Fence Builder (optional) with the flow, the merge clean-up and dry stone wall settings; new ground textures for the OPCD MAHS shader (Quixel Mixer export, channel packing, texture arrays); a tree LOD check by script.
- Custom tee markers: all eight editor slots, the flag template size, and clearing preview clones.
- Build Course: new pre-build checks (Auto Fence Builder unloaded, no raw fences on, no preview clones, no Overhead Image Creator).

**2026-12-10f**
- Golden rule 63: Unity batch mode never runs on a project that's open in the Unity Editor (it hangs); always log to a file, report progress, and stop after twice the estimate.

**2026-12-10e**
- Phase 3: the two-hole pilot is removed (builder's decision: it slows the build down). Trace and build the whole course as before.

**2026-12-10d**
- Phase 2: scale and lineup check after the terrain import, and a terrain hint map from the lidar for tracing (OPCD's Overhead Image Creator "reverse splining", automated; OPCD's manual steps included).
- Phase 3: optional two-hole pilot through the whole pipeline before tracing the rest; hillshade and hint map as tracing layers; fixing part of a shape with boolean operations (cut, replace, union, clean the joins).
- Phase 4: OPCD House Builder recipe for simple buildings, and an export and Unity import checklist for every building (reflective glass, colliders, materials).
- Troubleshooting: low FPS from an Overhead Image Creator left on.

**2026-12-10c**
- Golden rule 62: fetch only the area you need (DEM, lidar and imagery by box, not whole tiles); state the size first.
- Golden rule 63: never go silent: long jobs run in the background with progress in the app at least every 5 minutes.
- Golden rule 64: only real answers count: a stray suggested reply in Claude Code's chat is never treated as the builder's answer.
- App: quiet warning after 10 minutes with a Nudge Claude Code button; automatic status check after 15 minutes (was 30).

**2026-12-10b**
- Claude Code connects to the app the moment it gets the Starter message: it writes BUILD\_STATUS.json and starts its inbox wait loop within its first minute, before reading the playbook or writing CLAUDE.md (rule 26, set-up step 8).
- Helper chat choice moved into the Course Builder app: a tick box on the Start page (step 2, unticked by default). Claude Code no longer asks "Do you want a separate helper chat?"; the Starter message tells it the builder's choice (rule 26, set-up steps 8 and 9).

**2026-12-10a**
- Golden rule 55: sources weighed by evidence (aerial, map, trace, lidar); public georeferenced imagery; overlays for spatial checks; photo identity; separate source-to-trace and trace-to-built gates.
- Golden rule 56: path-led bridges (trialled): keep the path, fit the bridge to measured span and ends, one continuous surface.
- Golden rule 57: hero features: reference examples and optional generated models (never required), socket-build-place, lock the best version, buildings massing first, styles are candidates, approved asset vs proven method.
- Golden rule 58: shape review first, then the blend sweep and realism check before approval; defects fixed or reported, never hidden.
- Golden rule 59: scratch work, one agent merges, time boxes, two tries then change method, stop gates, builder's eye final.
- Golden rule 60: water shaders and the GSPro test chain verified in the real pipeline; never overwrite the accepted course.
- Golden rule 61: feature kits from lidar and the trace, tools chosen before new code, nothing installed without approval, method status recorded.


**2026-12-06a**

- New golden rule 52 (hero pieces): no hand building by the builder; find the last good version first; test-scene cut-out with feature-specific buffer and seam checks; batched identity questions; shape and shared datums before components, assembled review before detail; difference hunt (provisional); parked features reopen only when new evidence or a different method addresses the cause.
- New golden rule 53 (binding gates with severity): scratch, integrated and in-game gates; playable views and tolerances set before testing; BLOCKER / MINOR / UNKNOWN; independent reviewer on the exact checkpoint, its FAIL binding, the builder's rejection overrides any score.
- New golden rule 54 (tools before new code): search the registry, OPCD, Afrod and native tools first; isolated trials; capability-level registry with status; OPCD operator traps listed; shared-boundary junctions with an independent junction checker; failed methods recorded.

**2026-12-05g**

- New golden rule 51, the feature recipe: 2-4 close photos of the exact feature first, start from a base (OPCD tools, toolkit scripts, project assets), each source has one job (path for position, aerial for line, lidar for heights, photos for the look), one clear "match these photos" ask with a time box and one fix pass, then park it; one package per batch.

**2026-12-05f**

- New golden rule 50: an automatic quality checker before every review picture (with starting limits), saved camera fits and references, regression test scenes, short review packets, approved vs candidate methods kept separate, early Unity tests, and measuring builder time.
- The 30-minute report is now an automatic progress update without pausing; after two rounds with no progress, stop, change method or set it aside.
- Look-ahead helpers may develop and test tools on scratch copies only, never the master file.
- Phase 4: a suggested split of the builder's hour and how reviews are batched per feature type.

**2026-12-05e**

- Cart paths: never add, extend, branch or connect a path (no spurs onto tees or greens) unless the builder asked for it or approved it; every path is compared with the approved map before SVG Jobs and before the Blender build.
- Cart paths are flat across (about 2% at most) and smooth along their length, built from a smoothed centre-line profile rather than draped on raw lidar; cross-sections are checked at corners and beside walls.

**2026-12-05d**

- Phase 4 target: about an hour of the builder's time, never at the cost of quality; speed from scripts, batched reviews at gates and internal checks; review time and rounds logged.
- A done list for each built feature (walls in full); a feature is only done when every item is ticked.
- Pre-export checklist: small known issues are listed with their location and fixed before the Unity export, never left as "later".

**2026-12-05c**

- Phase 3 (Inkscape) line corrected for the FairwayMapper flow: checking and fixing, first fix of each kind then batch, step times logged.

**2026-12-05b**

- New golden rule 49, for every phase: learn on a small piece first and get it approved, report at 30 minutes, change method after two rounds with no progress, save what works as scripts and write down and remove what failed, spend effort where it's seen, and batch once the method is proven.
- Phase 3 (Inkscape): with a FairwayMapper outline the phase is checking and fixing (an hour or two): do the first fix of each kind, script it, batch the rest; change method after two identical failures; log each step's time.

**2026-12-05a**

- Walls (provisional): rate each wall by who sees it before stone work; test section with near stones, far version and collider together; flat slab stones laid course by course (not squashed boulders, not even blocks); far version built from the finished stones; collider from the finished stones, measured both ways; curved path-edge cut.
- Removed: the far version built from the wall shape plus an offset (it showed a dark patch at distance on a sloped wall).
- The 30-minute report now applies to detail stages and hero objects as well.

**2026-12-04e**

- Retaining walls method (provisional): references and sections marked measured/inferred/estimated/hidden, flush-or-raised top decided at the reference stage, foot read at the face, ledge cut back with a height-change map, face angle from a fitted camera, stone test section, low-poly stone with distance shells and colliders, running triangle total.
- Scripts go to candidates first and become proven only after reuse and the game checks; every build step stays in scripts so a fix can be re-run everywhere.
- Shared scripts touch only the current feature, never approved ones.
- Disk space: named checkpoints only, free space checked before large saves.

**2026-12-03zm**

- Paths are one connected network with no gaps: Claude runs a connection check (loose ends counted and closed unless the aerial shows a real dead end) before every review.

**2026-12-03zl**

- Layer-order check after every change to the SVG and before every review or upload: playing surfaces always above the rough, no hidden layers with shapes, no shapes covered by rough (the practice greens were hidden under the rough).

**2026-12-03zk**

- Golden rule 48: proven scripts are kept in the toolkit and reused, a one-time allow list stops most permission pop-ups, and small questions go ahead with Claude's recommendation (switch in the app).
- Golden rule 47: script first in every phase: Claude edits the SVG text, runs Blender headless and Unity by editor scripts, and opens a program only for you to look or when no script can do the step (the app shows a note when it does).
- Golden rule 46: before tracing a shape you asked for, Claude checks whether it's already in the file; if it is, it shows it to you instead of redrawing it.

**2026-12-03zj**

- No separate CHECK shapes: map shapes that are clearly off are just items in the Phase 3 survey, asked once on the question screen, and never brought up again after you answer.

**2026-12-03zi**

- Phase 3 fast path: Claude makes the FairwayMapper draft and surveys the whole course against the satellite imagery for everything missing (cart paths, roads, clubhouse concrete, pads, practice areas, bridges and more), asks every question on one screen, finishes the file in one pass, and shows one review. Two short visits for you instead of many rounds.

**2026-12-03zh**

- Golden rule 46: if you only describe a missing shape, Claude first shows you where it thinks it is and waits for your OK before tracing it.

**2026-12-03zg**

- Golden rule 46: when you ask Claude to trace a specific shape (a bunker, a practice green), it uses a careful method: full-resolution crop of just that spot, edge found from the colour change inside the area you marked, a smooth curve with few nodes, and a before/after close-up for you to approve or fix.

**2026-12-03zf**

- Review pictures for the builder are saved inside the course folder (previews\\), not only in the _ClaudeOutput notes folder, so the app can always show them.

**2026-12-03ze**

- Golden rule 46: review pictures at every phase come from the one current working file after its last change; the app warns you when a picture is older than the file and can ask for fresh ones.

**2026-12-03zd**

- Golden rule 46: anything done or no longer true (tips, warnings, background jobs, answered questions) is removed or marked done straight away.

**2026-12-03zc**

- New golden rule 46, kept in every course's CLAUDE.md: "What I fixed" reviews after every fix, approved fixes locked (never redone or shrunk), the next round changes only the listed spots, all new messages read together, checks and status every 5 minutes, busy-file notes, and no tracing of playing-surface edges by Claude.

**2026-12-03zb**

- Phase 3 rough: 30-45 m is the minimum, never a trim line. The deep rough is carried out to a nearby road or boundary (up to about 60 m from play) and never pulled back from a version you've already seen.

**2026-12-03za**

- Phase 3: pads, plazas and paths are checked against the satellite layer: one solid Concrete shape where the aerial shows continuous paving, paths connected to pads, and gaps closed where the paving is solid.

**2026-12-03z**

- Phase 3: buildings inside the course (clubhouse and the like) get a flat Concrete pad under their footprint, even if the map missed them, so the Blender building sits flat and nothing grows through it.

**2026-12-03y**

- Messages: Claude reads all your new messages together and merges add-ons into one plan, and checks for new messages during long jobs (at least every 5 minutes) instead of only at the end.

**2026-12-03x**

- Toolkit: a reference picture of a finished rough layout (OPCD_Claude_Toolkit/reference/ROUGH_LAYOUT_EXAMPLE.jpg) that Claude looks at before drawing the rough on any course.

**2026-12-03w**

- Phase 3 rough: the look to aim for. One continuous deep rough area with a smooth, sweeping outer edge round the whole course, a smooth rough band round each hole, and roads and paths on top running straight through.

**2026-12-03v**

- Phase 3: the deep rough runs under roads and cart paths; the Road and Cart Paths layers sit on top and cut through it. Only buildings and water stop it.

**2026-12-03u**

- Phase 3: every road you can see from the course (across, between or bordering holes, or within about 150 m of play) is drawn at its real width in the OPCD Concrete colour on the Road layer.

**2026-12-03t**

- Phase 3 rough: deep rough always reaches about 30-45 m (100-150 ft) beyond the edge of play all round the course, no gaps anywhere, and cart paths get smooth edges with no hard corners or zig-zags.

**2026-12-02s**

- Phase 3: Claude never redraws green, tee, bunker, fairway or water edges itself. It reviews the Inkscape file, shows you each spot that may need tracing, and you choose per spot: trace it yourself or leave it as is. Claude still builds the rough and deep rough from the lidar.
- Breaks: background downloads keep running during a break, and the app warns you not to close Claude Code, shut down, let the PC sleep or install updates until they finish.

**2026-12-02r**

- Phase 3 no longer shows a "make your course SVG" step: the SVG is made in Phase 2 step 1. Claude still checks it exists and lines up before the map check, and only asks you if it's missing. Inkscape videos only show on your own tracing steps.

**2026-12-02q**

- Phase 3 FairwayMapper flow: Claude drafts the course and shows you the pictures, then asks (1) use the draft or hand trace; if you use it, (2) does anything besides Rough and Deep Rough need adding: no = Claude finishes; yes = you add the missing shapes with the tracing videos, then Claude adds the rough. Hand trace = the usual tracing steps.
- Phase 3: if you like the FairwayMapper outline, it is your tracing: no hand tracing, and Claude Code doesn't ask you to confirm twice.
- Phase 3: after the map draft is in your SVG you review it first, then choose: Claude Code finishes the tracing (collars, semi-rough, rough, deep rough, gap fill, CHECK fixes) for you to review, you finish it yourself, or a mix. The sharpness question only comes if you trace.
- Phase 3 existing map check: roads you can see from the course stay in the draft on their own Road layer (asphalt material in Unity later), and a Driving Range / Practice area layer is added when the course has one.

**2026-12-02p**

- Phase 3 existing map check: the draft includes cart paths and roads (lines widened into filled shapes at their real width), rough areas and the course boundary; trees and pins are saved for later.

**2026-12-02o**

- Phase 3 existing map check: exactly where to look. Find the course on fairwaymapper.com (watch for duplicate entries), take its OpenStreetMap ID, download everything inside the boundary from the live OpenStreetMap API (no cached copies), and check the feature count matches FairwayMapper before judging any hole.
- Phase 3: your course SVG already exists from Phase 2 step 1 (the OPCD Image Aligner template). Claude Code finds it and sets up the layers; it never asks you to make a new SVG, and asks for the path only if it can't find one.

**2026-12-02n**

- The toolkit includes the Arborist file tools and the Google Earth capture scripts again (toolkit 2026-12-02c): Claude writes trees straight into the Arborist file by script.
- Faster replies: Claude Code's wait loop checks the inbox every 5 s and returns the moment it changes, and it checks between steps while working; the app refreshes every 3 s for 2 minutes after you send something.

**2026-12-02m**

- Phase 2: Claude Code fixes a small imagery offset itself (script or Image Aligner with screen control), measures again and shows you before/after; you only do it if that can't work.

**2026-12-02l**

- Phase 1: the separate clipping-bug fix step is gone (not needed with the current base project).
- Phase 1 check: Claude Code lists anything in the base project from an older build (course scenes, terrain, meshes) and asks whether you're reusing it on purpose (a terrain from the same course is fine) before carrying on.

**2026-12-02k**

- Finding the builder's tools (golden rule 45): Claude reads where desktop, taskbar and Start menu shortcuts point and checks other drives before saying a program isn't installed, and saves the paths it finds.

**2026-12-02j**

- Public toolkit 2026-12-02b: the Arborist file tools and the Google Earth capture scripts aren't included until OPCD and the Arborist developer OK them (NOT_INCLUDED.md). Without them, Claude places plants with the marker-cube method and does the Arborist import itself with screen control.

**2026-12-02i**

- Performance first (Phases 6, 8, 10 and golden rule 42): what testers want (90+), where the cost really was on a finished course, giant-tree and per-hole tree budgets, no stacked trees, billboard distance and brightness set in Phase 6, runtime grass numbers, minimums to continue (85 after trees, 90 after scrub and grass), a fix-in-this-order list, a one-sitting benchmark plan (predict, test 2-3 versions together, decide once, 3-round limit), and benchmarks planned for when the builder is at the computer.
- Phase 3 existing map check: OpenStreetMap / FairwayMapper shapes can now be used as a starting draft for holes that pass five tests (complete, lines up or can be shifted into line within about 0.5 m, accurate edges, current, about 80% usable); the rest are traced by hand. Claude can also rank 2-3 candidate courses by how well they're mapped.
- Public toolkit: the Arborist file tools and the Google Earth capture scripts aren't included until OPCD and the Arborist developer OK them (OPCD_Claude_Toolkit\NOT_INCLUDED.md). Without them, Claude places plants with the marker-cube method and does the Arborist import itself with screen control.
- Lessons from a finished build: duplicate and orphan plants removed with their spawn entries, GKD checks after a SAVE (altitude rounding, recalculated yardage), GreenKeeper run-sheet tips, batch renders for punch lists, a raycast check for fairway-edge gaps and steps, Unity 2018 C# 6, transfer packs checked by scene GUIDs, PowerShell pitfalls, and comparing benchmark runs only within one set of conditions.
- Read only what you need (golden rule 44): the playbook's golden rules and current phase, a short Current state summary at the top of HANDOFF.md, the end of logs; big data files only through scripts.
- Speed (golden rule 28): the right model for each job (hard problems to an agent on Fable or high effort, routine batch work to a faster model; the app suggests when to switch the main setting), commands before clicks, batched clicks from a saved run sheet, no screenshots during a benchmark flyover, work while long jobs run, load big files once, reuse scripts. Claude may run the GreenKeeper benchmark itself when you've allowed it screen control of GreenKeeper.
- The helper watches long loops (golden rule 43): after each benchmark or batch round it suggests the next move and warns when the loop is going in circles; the app shows one suggestion at a time with a Dismiss button.

**2026-12-02h**

- Optional community tools by jannesep: Green Studio (pin area checks and gentle green reshaping) and Shoreline Studio (seam-safe lake and creek banks) in Phase 4, Tree Ground Painter (ground patches under trees) in Phase 9, and the Beta Submission Assistant (pre-beta scan) in Phase 11.

**2026-12-02g**

- Performance budget: the score follows each hole's minimum fps (fix the slowest spots first), and giant trees in dense stands are the first thing to lighten (lower LOD, thin trees nobody can see, keep the outer rows).

**2026-12-02f**

- **The helper (golden rule 43):** for everything you act on, a helper agent adds a plain-language card in the app (what it means, what to do, what to watch out for, the recommended answer); an **Ask the helper** box answers your questions without stopping Claude Code; and the helper checks your steps really worked.

**2026-12-02e**

- **Performance budget from the start (golden rule 42):** light settings for trees, scrub and runtime grass while planting, a quick benchmark after Phase 6 and Phase 8, a starting budget, and a clean benchmark setup, so the final benchmark isn't a surprise.
- Phase 10: the benchmark test ladder (no plants, trees only, no runtime grass, full) with a stop-and-fix rule.

**2026-12-02d**

- The GreenKeeper pre-beta checks moved from the end of Phase 10 to the start of Phase 11, since they're only needed if you submit. Phase 10 now ends with playing the course on your own PC.

**2026-12-02c**

- End of Phase 10: a friendly note that submitting is up to you (you can keep the course on your own PC), and that OPCD asks for courses made with its app to be shared in the end; in the app, Continue to Phase 11 or I'm keeping it for myself.

**2026-12-02b**

- **New golden rule 41, always work from the newest copy:** check every copy (Unity project and scene, Course Build, GSPro's installed course, Arborist files, playbook) before any build, test, benchmark, install or transfer; GreenKeeper and GSPro must open what was just built; transfer packs carry everything since the two computers last matched.
- Phase 9 Photoreal hero objects: the test clubhouse's real numbers (about 19,000 triangles, 7 materials), and benchmark before and after.

**2026-12-02**

- **Set up through the Course Builder app** (sim-course-builder.github.io): install it from Edge or Chrome; it holds the playbook and the toolkit, makes the course folder and its files (you make only C:\OPCD Projects), and gives you the Starter message. New install order, the OPCD Downloads drive notes, and the Course In Progress List.
- **One chat instead of two:** Claude Code does the helper's job with fresh review agents; a separate helper chat is optional (Claude Code asks; recommended no). "Your helper" now means Claude Code and its review agents.
- **The dashboard:** Claude Code keeps BUILD\_STATUS.json current (phases, steps, reviews, waiting, checks, pictures); you answer, approve and ask for changes in the app, which writes DASHBOARD: items to the inbox. The FBX, Unity, Arborist and GSPro OKs can come from the app; passwords and purchases stay in Claude Code's chat. Golden rules 5, 23-27, 29, 33 and 35 rewritten to match.
- **Playbook updates** come through the app automatically; a new section describes the owner-only publish procedure.
- **Phase 4 Everything else:** building rules from the 3D objects playbook, detail levels and performance budgets, and what to expect for time and review rounds. **Phase 10:** the GreenKeeper clicks (course images, benchmark) are yours, with Claude guiding.
- **Phase 10 is split in two:** Phase 10 "GSPro test and GreenKeeper" and a new Phase 11 "Beta release": OPCD's Beta Submission Checklist, the beta package, Submit in the OPCD App (with both Beta Preferences), Beta testing with Update Beta, and Finish.
- **Backups and travel copy is now Phase 12,** and it's optional: only if you work on 2 computers. Claude asks after Phase 11.
- **Read this first** is rewritten for the Course Builder app: no helper chat needed, and no viewable-playbook link or "Which version?" bullet (the videos are clickable in the app's Playbook tab, and the app keeps the playbook up to date).
- **New golden rules 36-40:** questions through the app, breaks (PAUSE and RESUME), the app rules in CLAUDE.md, parallel agents, and redoing a finished step.
- **Two more ways in:** new sections "Picking up a course started without the app" and "Improving a finished course".
- **Phase 3:** an existing map check before you trace (a guide only; you still trace by hand), tracing rules for collars, bands and wooded rough, and checks before every SVG Jobs upload.
- **Lessons from another full build:** tees on hills, bunker depth, runaway water planes and clean-up before export (Phase 4), Set Mesh resetting custom materials (Phase 5), the must-know GreenKeeper rules including the OB fence (Phase 10), and two new Troubleshooting rows.
- **Phase 9:** an optional "Photoreal hero objects" step, and the toolkit's Unity editor scripts and fix scripts. Phase 6: the toolkit installs only when asked (`arb-install`) and no longer ships a tree item library.

**2026-12-01**

- **New Phase 5 step, "Where paths meet"** (now step 9 in the fixed order, after 3D grass). It covers:
  - join patches where dirt paths meet concrete, with a smooth concrete-to-dirt fade;
  - T-junction limits;
  - dirt patches over grass wedges and seam lines between paths;
  - edge-ribbon recolour for thin green lines;
  - clearing 3D grass under every patch, including what to do when a patch gets smaller.
- **New Troubleshooting rows:** path joins, T-junction flare, green lines, grass through patches, holes in the rough, a brown patch at a tee pad edge, white objects (missing texture), and no 3D grass in batch renders.
- **Backups and travel copy (now Phase 12):** working straight on the USB drive with a copy-back list.

**2026-11-26b**

- Phase 1 now has its own steps: the base Unity project and the clipping-bug fix moved there from Before you begin, because the course's Unity folder only exists after Claude builds the folders.
- Claude Code no longer reports a step as unfinished while it's waiting for you (for example an empty Unity folder after Phase 0). It lists that step's exact actions and video links instead.
- The Phase 0 message now waits for "Phase 1 done", not "terrain imported".
- Viewable playbook with every video clickable, linked at the top.
- Helper chat: reads the playbook from your course folder, asks for any missing course details first, carries on with an existing inbox/outbox, and can be added as a skill (in the toolkit).
- Version line and this list; Claude Code checks the synced shared folder for a newer playbook (golden rule 35).
- New Troubleshooting rows for unclickable links, missing course details, early "not finished" reports and old playbook versions.
