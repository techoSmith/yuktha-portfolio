# Architecture

## Runtime model

Five static HTML documents, local CSS/fonts, and classic deferred scripts.
There is no bundler, router, template engine, dependency graph at runtime, or
fetch-based content loader. This keeps ordinary links and `file://` usable.
Project prose and navigation are authored in HTML; JS enhances existing DOM.

Use 2-space indentation, one CSS declaration per line, readable nested HTML,
and feature-local functions. Long prose paragraphs can remain one source line.

## File responsibilities and load order

```text
index.html                         Homepage content and enhancement hooks
work.html                          Full project shelf
samples/learning-to-code.html       Writing sample and article navigation
projects/freelance-agent.html       Python case study
projects/little-ledger.html         Demo shell and app form/regions
projects/ledger.css                 Expense-app UI and embedded layout
projects/ledger.js                  Expense state, validation, render and CSV
assets/favicon.svg                 Standalone palette-matched vector
assets/fonts/                      Local faces plus their licenses

css/tokens.css                     Palette, type, spacing, motion and layers
css/fonts.css                      Local @font-face declarations only
css/base.css                       Reset, shared .wrap, focus/skip/hidden rules
css/header.css                     Homepage header and navigation
css/hero.css                       Hero and its three playground panels
css/sections.css                   Ticker, work, services, process, scope, FAQ, about
css/contact.css                    Contact and brief builder
css/footer.css                     Homepage sign-off
css/dialog.css                     Native project preview dialog
css/motion.css                     Keyframes, reveal states, pause contract
css/responsive.css                 Homepage layout breakpoints and print
css/reading.css                    Light article/page shell and project rails
css/work.css                       Project-shelf cards
```

Every page starts with **tokens → fonts → base**.

- Homepage continues with **header → hero → sections → contact → footer →
  dialog → motion → responsive**.
- Shelf continues with **reading → work**.
- Article and case study continue with **reading**.
- Ledger continues with **reading → ledger**.

Homepage script order (all `defer`, never `async`):

```text
core → theme → motion → reveal → nav → playground
     → filters → dialog → brief → clock → site
```

Reading pages and shelf load only `js/site.js`. Ledger loads `js/site.js`, then
`projects/ledger.js`. The app does not depend on the homepage namespace.
There are no ES-module imports, which would require a server in many browsers.

## CSS cascade and design system

CSS uses ordinary source order rather than `@layer`. Component files own their
base rules; homepage responsive rules come last. Reading/work/ledger responsive
rules stay with those page families. `base.css` is the only shared reset:
do not copy its `body`, `[hidden]`, `.wrap`, or skip-link rules into a component.

`tokens.css` groups:

- `--brand-*`: theme-independent colour blocks. Main palette: ink `#16102a`,
  lime `#c9f24d`, pink `#ff8fc4`, pale violet `#c8b4ff`.
- `--canvas`, `--surface`, `--surface-raised`, `--text`, `--soft`, `--edge`,
  `--accent`: homepage semantic roles, scoped to `.studio-home`. The light
  variant is `.studio-home[data-theme="light"]`.
- `--paper`, `--ink`, `--muted`, `--line`, `--accent-ink`: reading-page roles,
  intentionally light. Theme state belongs to the homepage.
- `--on-color` and fixed paper/terminal roles: contrast pairs for art and
  playground panels that retain their colours in both themes.
- `--font-*`, `--text-*`, `--space-*`, `--section-space`, `--width-*`,
  `--radius-*`, `--shadow-*`, `--z-*`: shared design decisions.
- `--duration-*` and `--ease-*`: CSS animation/transition timing.
  `--time-*` values are milliseconds read by JS through `Yuktha.timing(name)`.

Illustration dimensions, rotations, optical offsets, and one-off display sizes
stay beside their component. Use shared tokens for repeated layout/type decisions.
`--text-h1` and `--section-space` are overridden at homepage breakpoints.
Swatches use semantic `data-colour` names; their `--swatch` values reference the
palette. JS reads the selected computed colour rather than duplicating hex codes.

### Breakpoints

CSS custom properties cannot be used in media-query conditions. Use these
literal widths consistently:

| Literal | Purpose |
| --- | --- |
| `min-width: 1600px` | Expanded desktop hero |
| `max-width: 1200px` | Compact desktop homepage |
| `max-width: 980px` | Tablet density / reading columns / shelf cards |
| `max-width: 740px` | Stacked homepage sections and mobile menu |
| `max-width: 480px` | Narrow-phone artwork, forms and article layout |

Not every page needs every breakpoint. Rules are desktop-first and ordered
wide to narrow. `base.css` handles OS reduced motion globally; `motion.css`
handles the manual pause state; `responsive.css` makes reveal content visible
under reduced motion and printing.

## JavaScript contract

Feature scripts use IIFEs. **`window.Yuktha` is the only application global.**
`core.js` creates it; homepage feature modules read `const Y = window.Yuktha`.
Those modules require the homepage DOM and ordered script list. `site.js` and
`ledger.js` are independent IIFEs and can run without `Yuktha`.

### Namespace, state and events

| Member | Contract / owner |
| --- | --- |
| `body`, `studio` | Body reference and homepage guard, created by core |
| `$(id)`, `all(selector)` | ID lookup and array of document matches |
| `preferences.get/set(key)` | `yuktha-studio-*` storage with per-visit memory fallback |
| `reducedMotion`, `finePointer` | MediaQueryLists owned by core |
| `motionAllowed()` | True only when manual motion is on, OS allows it, tab is visible |
| `timing(name)` | Reads `--time-${name}` from CSS, returning milliseconds |
| `heroVisible` | Written by reveal's observer; read by playground |
| `scheduleScroll()` | Added by reveal; filters/brief call after layout changes |
| `onMotionChange(fn)` | Registers a callback for the internal `motion` event |
| `onPageHide(fn)` / `onPageShow(fn)` | Registers visibility callbacks |
| `emit(name)` | Internal bus dispatch; emitted by motion/core only |

The bus is an in-memory callback list, **not DOM `CustomEvent`s**. Its three
event names are `motion`, `hide`, `show`; callbacks take no arguments and read
current state. Core translates native `visibilitychange` into hide/show.
Motion listens to native media-query `change` and emits after updating the DOM.
Features initialise their own state before subscribing; they do not depend on
receiving an earlier module's initial event.

DOM state:

- `body.js-enabled`: core ran; reveals `[data-js][hidden]` controls.
- `body.reveal-enabled`: IntersectionObserver exists and reveal is initialised.
- `body[data-theme="dark|light"]`: theme.js; CSS + browser colour scheme.
- `body[data-motion="on|off"]`: motion.js; OS reduced motion always wins.
- `body[data-page-visible="true|false"]`: core; pauses decorative CSS in background.
- `.is-visible`, `.filter-enter`, `.word-enter`, `.popped`: local presentation states.
- `.is-open` + `aria-expanded`: nav; `dialog.open` + `.dialog-open`: dialog.

Preferences persist only `theme` and `motion`. The in-memory cache is updated
before optional localStorage writes, so blocked storage still allows toggling.
Brief fields/drafts are never persisted.

### Features and required hooks

| File | Main DOM / behaviour |
| --- | --- |
| `theme.js` | `#theme-toggle`; updates body state, label, `meta[name=theme-color]` from CSS |
| `motion.js` | `#motion-toggle`, `.motion-label`, `.motion-icon`; respects OS setting |
| `reveal.js` | `[data-reveal]`, `.reading-progress`, `[data-nav]`; observes reveals, schedules one rAF per scroll |
| `nav.js` | `#menu-toggle`, `#main-nav`; link/outside/Escape close, Escape focus return |
| `playground.js` | `[data-studio]` → `#studio-{key}`; `#hero-word`; `[data-colour]`; `[data-tone]`; `#make-pop`; `#run-demo` |
| `filters.js` | `[data-filter]` matches `#project-grid [data-kind]`; badges `[data-filter-count]`; `#filter-status` live result |
| `dialog.js` | `[data-preview]` matches `projects` metadata + `[data-project-panel]`; `#project-dialog`, `#dialog-title`, `#dialog-kind`, `#dialog-link`, `#close-dialog` |
| `brief.js` | `#brief-form`, named fields `service/name/timing/description/budget`; `[data-service]` matches radio value |
| `clock.js` | `#india-clock`; Asia/Kolkata via Intl, refreshes each minute while visible |
| `site.js` | `[data-year]`, optional `[data-copy-email]` + `.copy-status` |

The native dialog provides modal focus containment and Escape handling.
`dialog.js` returns focus to the opener and lazily assigns `#ledger-frame`'s
`data-src`. `?embed=1` changes only the demo's presentation; it is the actual
Ledger application, with the same local state model.

### Little Ledger

`projects/ledger.js` keeps `entries`, `shown`, and `canSave` inside its closure.
Storage key: `yuktha-portfolio-little-ledger-v1`. Entries have
`id`, `description`, integer `paise`, `category`, ISO `date`, boolean `sample`.
Saved data is validated before use; unreadable originals are left untouched.
Blocked storage keeps a temporary session and explains the state in
`#storage-status`. All user strings are rendered with `textContent`.
CSV export uses the current filtered view, quotes fields, and neutralises
spreadsheet-formula prefixes.

## Extending content

### Add a project

1. Create a real document under `projects/` or `samples/`; use the reading load
   order, one h1, context/AI-assistance note, direct navigation and project rail.
2. Add a card to `index.html #project-grid`, with `data-kind="writing"` or `"web"`
   and an ordinary linked heading. See the concrete pattern in
   [HOW-TO-EDIT.md](HOW-TO-EDIT.md). Counts derive from the cards.
3. Add a `.shelf-card` in `work.html`, update its intro count, and add appropriate
   cross-links in `.project-rail`.
4. A preview is optional. To add one, use the same key in `[data-preview]`,
   `js/dialog.js`'s `projects` object, and `[data-project-panel]` in index.html.
   Keep the direct heading link even when a preview exists.
5. A new filter category needs a matching `[data-filter]` button. The filter
   logic is generic; do not add a parallel project database to JS.

### Add a section

Use `<section class="studio-section wrap" id="..." aria-labelledby="...">`,
an indexed `.studio-section-head`, and an h2 with the referenced ID.
Add its component rules to `sections.css` and layout overrides to
`responsive.css`. Apply `data-reveal` to a meaningful block, not every word.
If it belongs in the header, add an anchor with matching `href="#id"` and
`data-nav="id"`; update the visible index labels together.

## Accessibility and verification

Base HTML contains navigation, project content, FAQ details, and direct email.
JS-only affordances start `hidden`; Ledger supplies a `<noscript>` explanation.
Every page has a skip link, meaningful headings, visible keyboard focus and
ordinary links. Paused/reduced motion leaves content visible.

After edits: run `node --check` for JS changes, use the local
`studio-check.py` runner described in README, then inspect its desktop/mobile
screenshots. Its real no-JS test uses Chrome's JavaScript content setting;
blocked storage is a separate test. Screenshots scroll actual sections and
wait for reveal completion before capture.
