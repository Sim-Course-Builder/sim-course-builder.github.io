# GSPro Course Builder

A free web app that guides a first-time builder through a GSPro course build with Claude (OPCD V4 toolset).
It holds the build playbook and the Claude toolkit, sets up the course folder, gives the Starter message,
and shows a live dashboard of every phase. Everything stays on the builder's PC: the app only reads and writes
the folder they pick. It needs Microsoft Edge or Google Chrome on Windows.

## For builders

1. Open the app's link in Edge or Chrome.
2. Click **Install app** (top right, or the install icon in the address bar). It becomes a program with its own
   icon on the desktop, Start menu and taskbar, and it works offline.
3. Follow the Start page: install the tools, choose a new course, one you've already started, or a finished one to improve,
   press **Start**, then copy the Starter message into Claude Code. From then on the dashboard shows every phase
   and talks to Claude Code for you: answer its questions, approve reviews, ask the helper, take a break or redo a step.
4. Playbook updates are automatic (Settings > Updates can switch to **Ask me first**).

This is a basic guide: always check Claude's work, and if something isn't right, say so. Creative thinking is encouraged.

## Hosting (GitHub Pages, free)

1. Make a free GitHub account (use a neutral name: it shows in the app's address).
2. New repository, e.g. `gspro-course-builder`, **Public**.
3. **Add file > Upload files**, drag in everything in this folder, **Commit**. Files inside `content` and `icons` must be uploaded
   from inside those folders on GitHub (open the folder, then **Add file > Upload files**), or they land at the top level.
   Don't refresh the page while it says "Processing your files".
4. **Settings > Pages > Build and deployment > Source: Deploy from a branch**, branch `main`, folder `/ (root)`, **Save**.
5. After a minute the app is live at `https://<account>.github.io/gspro-course-builder/`. Put that link in the shared folder and your post.

## Publishing a new playbook or toolkit

1. Replace `content/COURSE_BUILD_PLAYBOOK.md` (its `**Version YYYY-MM-DD[letter]**` line must be newer).
2. If the toolkit changed, replace `content/OPCD_Claude_Toolkit.zip` (top folder `OPCD_Claude_Toolkit/`) and bump `toolkit_version`.
3. In `content/version.json` set `playbook_version`, `released`, the MD5s, and 3-8 plain `changes` bullets.
4. Upload the changed files to the repository (files for `content/` from inside the `content` folder; `version.json` last). Installed apps pick the update up the next time they open
   (and once an hour while open): automatic mode updates the course folder and tells Claude Code; ask mode shows a banner.

## Files

- `index.html`, `styles.css`, `app.js`, `lib.js`: the app.
- `sw.js`, `manifest.webmanifest`, `icons/`: installable app and offline use.
- `content/`: the playbook, the toolkit zip, `BUILD_STATUS_FORMAT.md` (what Claude Code writes for the dashboard) and `version.json`.

Testing on your own PC: run `python -m http.server 8000` in this folder and open `http://localhost:8000`.
(Double-clicking `index.html` won't work: browsers block the app's files on `file://`.)

OPCD videos and tools belong to OPCD; the app only links to them.
