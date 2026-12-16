# Song Today

A small web app to check the last shared song. Two people work on it (Pablo and Jossua), each with Claude Code.

## Project structure

- `index.html` — page structure only. No inline `<style>` or `<script>`.
- `style.css` — all styling.
- `script.js` — all behavior. Loaded at the end of `<body>`.

Plain HTML/CSS/JS, no framework or build step. Open `index.html` in a browser to run it.

The app is two full-screen pages you swipe between, like the iOS home screen:
- `.last` (page 1) and `.archive` (page 2), inside `.pages` (horizontal CSS scroll-snap).
- `.dots` at the bottom shows the active page and lets you tap to switch.

## Git workflow

Two people push to this repo, so follow this routine:

1. **Start from fresh `main`:** `git checkout main && git pull` before starting anything.
2. **One branch per task:** never commit directly to `main`. Use short descriptive names, e.g. `archive-page`, `fix-dots`.
3. **Small commits** with clear messages that say what changed.
4. **Push the branch and open a Pull Request.** The other person reviews it, then it's merged into `main`.
5. **Keep branches short-lived** (hours to a day). Pull `main` into your branch often if it lives longer.

## Avoiding conflicts

- Divide work by area (e.g. one person on `.last`, the other on `.archive`) and say what you're working on before starting.
- Make focused changes: don't reformat, rename or reorganize code outside the task, since that touches lines the other person may be editing.
- If a merge conflict happens, keep both people's intent: read both sides and combine them rather than picking one blindly.

## Instructions for Claude

- Before making changes, check the current branch. If on `main`, pull and create a task branch first.
- Keep the HTML/CSS/JS split described above.
- Before committing, summarize what changed so the human can review it.
