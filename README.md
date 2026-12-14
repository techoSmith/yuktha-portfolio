# Yuktha C M — Portfolio

A vanilla static portfolio for writing, web development, and useful tools.
Deep violet, lime, pink, and pale violet; local Bricolage Grotesque and DM Sans.
No build, packages, API keys, backend, or external runtime requests.

## Preview

Open [`index.html`](index.html) directly, or serve this directory:

```powershell
cd "C:\Users\C M Yuktha\freelance-agent\portfolio"
python -m http.server 8765 --bind 127.0.0.1
```

Open <http://127.0.0.1:8765/>. Stop the preview with **Ctrl+C**.
The static deployment root is this `portfolio` directory, with `index.html`
at its top level; every asset uses a relative URL.

## Pages

- [`index.html`](index.html) — interactive idea studio, selected work, services,
  process, project-scope examples, collaboration principles, FAQ, about, contact.
- [`work.html`](work.html) — the complete project shelf: six projects, three with
  their own pages and three linking out to a live site or a public repository.
- [`samples/learning-to-code.html`](samples/learning-to-code.html) — long-form
  writing sample with links to official learning resources.
- [`projects/little-ledger.html`](projects/little-ledger.html) — working expense
  tracker: add/remove, search, category/month filters, local persistence, CSV export.
  The homepage also embeds the real app in a project preview.
- [`projects/freelance-agent.html`](projects/freelance-agent.html) — case study
  of the local Python freelance-workflow tool.

All six projects are self-initiated and AI-assisted — three with their own project
pages, three linking to a live site or a public repository. Contact:
**[cm.yuktha13@gmail.com](mailto:cm.yuktha13@gmail.com)**.

## Edit and extend

- **[HOW-TO-EDIT.md](HOW-TO-EDIT.md)** — task-oriented file/selector map and a
  project-card pattern.
- **[ARCHITECTURE.md](ARCHITECTURE.md)** — load order, CSS cascade, DOM contracts,
  shared namespace, state, events, and extension points.

```text
portfolio/
  index.html, work.html
  README.md, HOW-TO-EDIT.md, ARCHITECTURE.md
  css/
    tokens.css, fonts.css, base.css
    header.css, hero.css, sections.css, contact.css, footer.css, dialog.css
    motion.css, responsive.css
    reading.css, work.css
  js/
    core.js, theme.js, motion.js, reveal.js, nav.js, playground.js
    filters.js, dialog.js, brief.js, clock.js, site.js
  projects/
    little-ledger.html, ledger.css, ledger.js, freelance-agent.html
  samples/
    learning-to-code.html
  assets/
    favicon.svg
    fonts/  (local font files and SIL Open Font Licenses)
```

## Interaction and fallback behaviour

The homepage includes three live playground panels, theme/motion preferences,
work filters, native project dialogs, an India clock, and an email-draft builder.
The draft opens a `mailto:` link; it does not send or store an enquiry.
Clipboard failure leaves a selectable address or draft.

With JavaScript disabled, navigation, project links, article content, native FAQ,
and direct email remain usable. JS-only controls are hidden. Little Ledger
explains that its interactive app needs JavaScript while keeping its build notes
and cross-links accessible.

Reduced-motion preferences override the motion switch. Blocked storage leaves
theme/motion controls functional for the current page; Ledger reports that its
entries are temporary. Stored Ledger entries are local to the browser/origin,
not synced between devices or between `file://` and a hosted preview.

Opening pages over `file://` works for layout, links, and scripts, but Chrome
blocks local font files with a CORS error, so system fallback fonts appear.
Serve the folder over HTTP (or use the hosted site) to see the intended type.

## Development checks

JavaScript syntax, from this directory:

```powershell
Get-ChildItem -Recurse -Filter *.js | ForEach-Object {
  node --check $_.FullName
  if ($LASTEXITCODE -ne 0) { throw "Syntax error: $($_.FullName)" }
}
```

The local regression runner is
`C:\Users\C M Yuktha\AppData\Local\Temp\opencode\studio-check.py`.
It uses the existing Selenium/headless-Chrome environment against port 8765;
it is a development tool, not a site dependency. It covers interactions,
all five pages at 320–1440px, real JS-disabled and blocked-storage scenarios,
reduced motion, `file://`, local-only requests, and section screenshots.
