# Sangam Yadav — Portfolio

Personal site for Sangam Yadav: quality analyst turned operations executive, moving into software QA.
The home page is a **3D driving game**: drive a neon car around a night-time world where every part of the portfolio is a place you can visit. A plain scrolling version (the **classic site**, designed as an audit report) is one click away for anyone who prefers to read.

Plain HTML, CSS and JavaScript. No build step, no cookies or trackers. The game uses [Three.js](https://threejs.org/) 0.170 from the jsDelivr CDN.

## Drive mode (`index.html`)

- **Controls.** WASD or arrow keys to drive, Shift for nitro, Space to drift, R to reset, T for fast travel, M for sound. Phones get on-screen buttons.
- **Zones.** Glowing rings open an info panel: Player profile, a Career Highway with six level gates (2021 to now, promotions marked), billboards for Windows Assistant and Habbit Strick, knockable Skill Crates, a floating CV, a Contact tower and an arch to the classic site.
- **Bug hunt.** Five bugs are hidden around the map; the HUD counts them.
- **Extras.** Jump ramp, roundabout, minimap, speedometer, nitro gauge, synthesized engine sound (no audio files), bloom on desktop.
- **Fallbacks.** Without WebGL or JavaScript the page points to the classic site. Add `?debug` to the URL to expose a test hook (`window.__drive`).

## Classic site (`classic.html`)


- **Test-runner hero.** The career is shown as a passing test suite that types itself out, with a *Run again* button.
- **A terminal you can type into.** After the test run, visitors get a prompt. `help` lists the commands: `about`, `experience`, `skills`, `projects`, `cv`, `contact`, `email`, `linkedin`, `github`, `ls`, `cd <section>`, `theme`, `test`, `bug`, `history`, `echo`, `date`, `whoami`, `clear`. It has Tab completion, ↑/↓ history and "did you mean" suggestions for typos. `experience` and `skills` read from the page, so they never drift from it.
- **Bug hunt.** One deliberate typo is hidden on the page. Finding it opens a formatted bug report. It's a small demo of the QA mindset.
- **Light and dark themes.** Follows the system setting and remembers the visitor's choice.
- **Motion.** Kinetic name reveal, tools marquee, count-up numbers, and scroll-driven reveals plus a progress bar in browsers that support CSS scroll timelines. All motion is switched off under `prefers-reduced-motion`.
- **Sections.** Record (with the Cerebellum Academy promotion path), Method, Case files (Windows Assistant, Habbit Strick), Toolkit, CV, Contact.
- **ATS-friendly CV.** `cv/` is a readable web version with a download button. The PDF uses one column, standard headings, a real text layer in Calibri, and month-year dates on every role, so automated résumé screeners parse it cleanly.

## Structure

```
.
├── index.html                  # drive mode (3D game home page)
├── classic.html                # the classic one-page site
├── css/game.css, js/game.js    # drive mode styles and game code
├── 404.html                    # GitHub Pages "not found" page
├── cv/index.html               # source of the CV; print it to regenerate the PDF
├── css/styles.css              # design tokens (light + dark) and all styles
├── js/main.js                  # terminal, theme, counters, nav highlight, bug hunt, copy email
└── assets/
    ├── sangam-yadav-resume.pdf # the CV (generated from cv/index.html)
    └── img/                    # favicon, portrait, Windows Assistant screenshots
```

## Run locally

```bash
python -m http.server 8000
```

Open http://localhost:8000. Use a local server: the game loads ES modules, which browsers block on `file://`.

## Update the CV

Edit `cv/index.html`, then print it to PDF (A4, no headers/footers) and save over `assets/sangam-yadav-resume.pdf`. From the repo root on Windows, with the local server running:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf="$PWD\assets\sangam-yadav-resume.pdf" http://localhost:8000/cv/
```

## Deploy (GitHub Pages)

Settings → Pages → *Deploy from a branch* → `main` / root. The site will be at `https://<username>.github.io/Portfolio/`.
`404.html` links back to `/Portfolio/`. Update those paths if you use a custom domain or rename the repo.

## Design tokens

| Token     | Light     | Dark      | Use                     |
|-----------|-----------|-----------|-------------------------|
| `--paper` | `#F4F1EA` | `#121210` | background              |
| `--sheet` | `#FBF9F4` | `#1C1B18` | raised surfaces         |
| `--ink`   | `#1A1A17` | `#F1ECE2` | primary text            |
| `--ink-2` | `#55524A` | `#ABA494` | secondary text          |
| `--red`   | `#B4301A` | `#FF7A5C` | accent / "red pencil"   |

Type: **Fraunces** (display), **IBM Plex Sans** (body), **IBM Plex Mono** (labels). Every text/background pair meets WCAG AA in both themes.

## Still to fill in

Shown on the page as red `[placeholder]` markers. Search `classic.html` for `placeholder`:

1. Cerebellum Academy: the months you moved to the PR team and to Operations Executive.
2. Cerebellum Academy: one line on what you did in the PR team.
3. Case 02, call audit dashboard: tools, a screenshot, and the question it answers.

## License

© Sangam Yadav. All rights reserved.
