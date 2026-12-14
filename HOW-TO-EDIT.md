# Editing map

Use [ARCHITECTURE.md](ARCHITECTURE.md) for load order and module contracts.
No build step: edit, save, reload.

## Common changes

| Task | Exact location |
| --- | --- |
| Hero headline / intro | `index.html`: `#intro-title`, `.intro-description` |
| Rotating headline words / tone copy | `js/playground.js`: `startHeadline`, `studioWords`, `copyTones` |
| Hero swatches | `css/hero.css`: `.colour-swatches [data-colour="…"]`; colours in `css/tokens.css` |
| Hero panel UI | `index.html`: `#studio-build`, `#studio-write`, `#studio-tools`; `css/hero.css` |
| Services and examples | `index.html`: `#services .offer-card`, `.example-link` |
| Process / scope / principles / FAQ | `index.html`: `#process`, `#scope`, `#expect`, `#faq` |
| About text | `index.html`: `.human-copy`, `.human-details` |
| Homepage work | `index.html`: `#project-grid .project-card` |
| All-projects shelf | `work.html`: `.shelf-grid .shelf-card`, `.page-intro` |
| Project preview copy / destination | `index.html`: `[data-project-panel]`; `js/dialog.js`: `projects` |
| Writing sample | `samples/learning-to-code.html`: `.prose`, `.article-aside nav` |
| Python case study | `projects/freelance-agent.html`: `.prose`, `.case-summary` |
| Expense app UI / logic | `projects/little-ledger.html`, `projects/ledger.css`, `projects/ledger.js` |
| Brief fields / generated draft | `index.html`: `#brief-form`; `js/brief.js`: submit handler |
| Colour / type / spacing / timing | `css/tokens.css`; font files declared in `css/fonts.css` |
| Header / footer | `index.html`; `css/header.css`, `css/footer.css` |
| Responsive layout | `css/responsive.css`; reading/shelf/ledger queries stay in their own CSS |
| Page title / search summary | Each HTML `<title>` and `meta[name="description"]` |

The contact address is `cm.yuktha13@gmail.com`. Its ordinary `mailto:` links
live in the HTML pages; copy text is in `js/site.js`, draft links in `js/brief.js`.
No phone contact is included.

## Change the palette or type

- Edit `--brand-ink`, `--brand-lime`, `--brand-pink`, and `--brand-violet-mist`
  in `css/tokens.css` for the main colour blocks.
- Edit `.studio-home` and `.studio-home[data-theme="light"]` in that file for
  semantic page surfaces/text. Reading pages use the final `:root` group.
- Change `--font-display`, `--font-body`, `--font-accent`, `--text-h1`,
  `--text-h2`, or shared spacing tokens there. The responsive file overrides
  the hero size and section spacing at narrower widths.
- `assets/favicon.svg` and HTML theme-color metadata are standalone initial
  values; update them alongside a canvas/brand change. Theme JS reads CSS.
- Motion CSS uses `--duration-*`; JS hero timers read `--time-*` in milliseconds.
  Keep `--time-demo-finish` later than four `--time-demo-step` intervals.

Media conditions use literal `1200px`, `980px`, `740px`, `480px` (plus the
`1600px` expanded hero). Do not substitute `var(...)` into media conditions.

## Add a project card

This is a working, matching card pattern using the existing Ledger destination
and preview key. Adapt the content and path after creating your new page:

```html
<article class="project-card" data-kind="web" data-reveal>
  <div class="project-art app-art">
    <span class="art-topline">LITTLE LEDGER <span>WEB APP</span></span>
    <div class="editorial-title">Small expenses.<br><em>Clearer picture.</em></div>
    <button
      class="preview-trigger"
      type="button"
      data-preview="ledger"
      data-js
      hidden
      aria-label="Try the Little Ledger demo"
    >Try it right here <span aria-hidden="true">↗</span></button>
  </div>
  <div class="project-info">
    <div class="project-topics">
      <span>HTML / CSS / JAVASCRIPT</span>
      <span>SELF-INITIATED / AI-ASSISTED</span>
    </div>
    <h3>
      <a href="projects/little-ledger.html">
        Small expenses. A clearer picture. <span aria-hidden="true">↗</span>
      </a>
    </h3>
    <p>Add, filter, save, and export. A useful little browser app.</p>
  </div>
</article>
```

1. Insert into `index.html #project-grid`. Use `data-kind="writing"` or `"web"`;
   filter counts update from the actual cards.
2. For a direct-link-only project, omit the preview button. For a preview, add
   a matching key to `js/dialog.js`'s `projects` object and a matching
   `[data-project-panel="your-key"]` inside `#project-dialog`.
3. Add a `.shelf-card` to `work.html` with the same real destination and update
   the project count in its intro (currently “Six projects”). Copy an existing card's `.shelf-art`,
   `.shelf-body`, `.shelf-tags`, and `.shelf-links` structure. External cards link
   straight out; add a `.shelf-art-*` colour class in `css/work.css` if none fits.
4. Use the reading-page shell for the full page. Paths from `projects/` and
   `samples/` begin `../` for shared CSS, scripts, shelf, and homepage.
5. Update the relevant `.project-rail` links and retain an accurate project/
   AI-assistance note.

## Add or reorder a homepage section

Copy a section's `.studio-section-head` structure, give it a unique section ID
and h2 ID, and connect `aria-labelledby`. Component CSS belongs in
`css/sections.css`; homepage layout overrides belong in `css/responsive.css`.
Use `data-reveal` on blocks that should enter together.

For header navigation, `href="#your-section"` and `data-nav="your-section"`
must match the section ID. Update the visible numbered labels when reordering.
Ordinary anchors are the no-JS navigation.

## Change a service or the enquiry draft

Keep each `[data-service]` value equal to a `name="service"` radio value in
`#brief-form`; this is how offer/scope links preselect the form.
The budget field accepts the visitor's own optional range.
`js/brief.js` builds text first, then URL-encodes subject/body. Keep that encoding
and the ordinary email link; nothing is sent automatically.

## Quick review after editing

Open the homepage, shelf, and changed project at desktop and 320/390px.
Check keyboard focus, the direct project link, preview close/Escape, both themes,
motion off, and JavaScript disabled. For JS edits run the syntax command in
README and the existing local browser runner. Preview screenshots should include
the edited section after its reveal, not just the top of the page.
