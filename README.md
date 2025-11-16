# DSA Master — Responsive LeetCode‑style Tracker

A modern, responsive, and polished DSA practice tracker with a LeetCode‑style question viewer. Keep the original layout, enjoy a premium UX: smooth theming, filters, progress tracking, and mobile‑first behavior.

Live anywhere via static hosting (GitHub Pages recommended). No build step required.


## Features
- **Topic‑wise catalog** with search, status filter, difficulty filter.
- **LeetCode‑style viewer** with header meta (difficulty, ID, tags), examples, constraints, and keyboard navigation.
- **Progress tracking** saved in browser (`localStorage`).
- **Import/Export** full data + progress as JSON (merges by ID on import).
- **Daily practice set** (4 non‑done questions) and **Random question**.
- **Responsive & mobile‑friendly**: sidebar collapses; FAB for daily set; full‑screen viewer.
- **Dark/Light theme** with smooth transitions + persisted preference.
- **External questions.json** with flexible schema (supports topic‑mapping or flattened format).


## Tech Stack
- HTML, CSS (CSS variables, media queries)
- Vanilla JavaScript (ES6+), modularized (`app.js`, `viewer.js`)
- JSON for data (`questions.json`)
- LocalStorage for state


## Quick Start (Local)
Because `questions.json` is loaded via `fetch`, you must use a local server (not file://).

- VS Code + Live Server extension
  1. Open this folder in VS Code
  2. Right‑click `index.html` → “Open with Live Server”
  3. Visit the shown localhost URL

- Node (no install to repo required)
  - Using http‑server: `npx http-server . -p 5173`
  - Using serve: `npx serve -p 5173 .`

- Python (optional)
  - `python -m http.server 8000`

Open: `http://localhost:5173` (or the port you used).


## Project Structure
```
DSA/
├─ index.html        # App entry (static)
├─ styles.css        # Global styles, themes, breakpoints, viewer styles
├─ app.js            # App state, data loading, filters, rendering
├─ viewer.js         # LeetCode‑style viewer (open, nav, status controls)
├─ questions.json    # External questions data
└─ README.md         # You are here
```


## Data Format (questions.json)
The loader accepts EITHER of the following:

- Topic → Array mapping (current default)
```json
{
  "Arrays": [
    { "id": "arr-1", "title": "Two Sum", "statement": "...", "difficulty": "easy" }
  ]
}
```

- Flattened array with `topic` field
```json
[
  {
    "id": "arr-1",
    "title": "Two Sum",
    "topic": "Arrays",
    "difficulty": "easy",
    "statement": "...",
    "examples": ["Input: ...\nOutput: ..."],
    "constraints": ["1 <= n <= 1e5"]
  }
]
```
Fields used per question:
- `id` (string, unique per question)
- `title` (string)
- `topic` (string, only for flattened format)
- `difficulty` ("easy" | "medium" | "hard")
- `statement` (string)
- `examples` (array<string>, optional)
- `constraints` (array<string>, optional)


## Usage
- **Pick a topic** from the left (or from the mobile dropdown).
- **Search** across title/statement. **Filter** by status and difficulty.
- **Open** a question to view details. Use Prev/Next or keyboard (← →). Press Esc to close.
- **Mark status**: Pending / In Progress / Done (updates progress badge and list).
- **Daily set**: picks up to 4 not‑done questions in the current topic.
- **Random**: opens a random question from a random topic.
- **Export**: saves `{ questions, progress }` to `dsa_master_export.json`.
- **Import**: merges questions by ID and replaces progress (by key). 


## State & Theming
- Progress key: `dsa_master_progress_v1`
- Theme key: `dsa_theme`
- Theme toggle button persists your choice across sessions.


## Accessibility & Responsiveness
- Breakpoints: 1440, 1366, 1024, 768, 480 px.
- Mobile: sidebar collapses; viewer becomes full‑screen; Daily Practice FAB appears.
- Accessibility improvements (focus trap, ARIA, tab order) are planned.


## GitHub — Repository Setup
You can push this project exactly as‑is (static site).

1) Create a new GitHub repository (without README/License to avoid merge pains).
2) Initialize and push from your local folder (PowerShell):
```powershell
git init
git add .
git commit -m "Initial commit: DSA Master"
git branch -M main
# Replace <YOUR_USERNAME> and <REPO_NAME>
git remote add origin https://github.com/<YOUR_USERNAME>/<REPO_NAME>.git
git push -u origin main
```

3) Add a License (MIT recommended) and choose a License badge (optional).


## GitHub Pages — Deploy (No Build)
Option A — Repo Settings (fastest):
1) GitHub → Settings → Pages
2) Source: “Deploy from a branch”
3) Branch: `main` / Folder: `/ (root)`
4) Save → Your site will be available at `https://<YOUR_USERNAME>.github.io/<REPO_NAME>/`

Option B — GitHub Actions (optional): the site is static, so Pages from root is enough. If you still want Actions, add a workflow that uploads the root as an artifact and deploys to Pages.


## Badges (optional)
Add these to the top of README after you set repo/user:
```
![Status](https://img.shields.io/badge/status-active-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![GitHub Pages](https://img.shields.io/badge/pages-live-brightgreen)
```


## Contributing (optional)
- Fork → create feature branch → commit with conventional messages → PR.
- Keep PRs focused; include before/after screenshots for UI changes.


## Maintenance
- To add or edit questions, update `questions.json` using one of the supported formats.
- IDs must be unique. Import merges by ID, skipping duplicates.
- If opening via file://, data fetch may fail (browser security). Use a local server (see Quick Start) or GitHub Pages.


## Roadmap
- Polish: icons, micro‑interactions, subtle animations.
- Accessibility: focus trap inside viewer, ARIA roles/labels, tab order, reduce motion option.
- CI (optional): linting and HTML validation.


## License
Choose a license (MIT recommended). If you want, I can add a LICENSE file and badges.
