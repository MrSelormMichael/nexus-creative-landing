# Nexus Creative Agency — Concept Landings

Four standalone, responsive landing-page concepts plus an internal Concept Selector, built from the supplied creative brief and client copy. Everything is static HTML, CSS and vanilla JavaScript: no framework, no build step at runtime, no backend.

The same client copy, section order and placeholders are used in all four builds. What changes is the creative direction: hero, layout, colour, type, motion and the way sections are experienced.

## What is in the box

| File | Direction | Default loader | Feel |
| --- | --- | --- | --- |
| `index.html` | **Review homepage** | None | Redirects to the Concept Selector; replace this with the chosen build for production |
| `index-a.html` | **A — Accordion Gallery** | 1 · Counter & Image Reveal | Ivory magazine canvas, ember orange, Instrument Serif italic, five-panel image accordion |
| `index-b.html` | **B — Cinematic Slider** | 2 · Aperture Iris | Full-bleed dark film frames, amber glow, glass message layer, drag-ready dock, pinned cases and timeline |
| `index-c.html` | **C — Aurora Coverflow** | 2 · Aperture Iris | Pastel aurora, violet, 3D coverflow, glass service rail, curved process path, confetti |
| `index-d.html` | **D — Editorial Reel** | 1 · Counter & Image Reveal | Bone/black, cobalt punctuation, huge Anton headlines, twin vertical reels, typographic service index |
| `concept-selector.html` | Internal review page | None | Preview cards, colour palettes, mood notes and a loader toggle |

The selector is marked `noindex` and is for review only. It opens each build in a new tab so the chosen loader plays with a fresh session.

## Quick start

```bash
# from this folder
node scripts/serve.mjs          # http://127.0.0.1:4173
```

Open <http://127.0.0.1:4173/> (the review homepage redirects to the selector) or go directly to <http://127.0.0.1:4173/concept-selector.html>.

`pnpm install` is only needed for the optional browser-QA scripts (`playwright-core`). It is not required to view or deploy the site. The QA scripts use the system Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe`; change `CHROME` at the top of a script if your path differs.

## Loaders and query parameters

On each build the loader is fixed to the top of the document, waits for key hero images and fonts, and only then hands over to the page. It shows once per browser session. The chosen key is stored in `sessionStorage` as `nexus-loader-seen-v1`.

| URL | Result |
| --- | --- |
| `index-a.html` | Plays Build A's default loader (1) once |
| `index-a.html?loader=1` | Forces Loader 1 · Counter & Image Reveal |
| `index-a.html?loader=2` | Forces Loader 2 · Aperture Iris |
| `index-a.html?loader=0` | Skips the loader |
| `index-a.html?replay=1` | Replays the loader on that visit, even if seen before |

- **Loader 1** — slot-reel percentage counter, cycling contact-sheet frame, handoff where the frame expands into the page while the site is revealed beneath.
- **Loader 2** — glass aperture with six iris blades, progress ring, cycling discipline word and a lens-open handoff.
- Both loaders use the active build's colour tokens, so they feel native to A/B/C/D rather than bolted on.
- `prefers-reduced-motion: reduce` shortens both loaders and removes all non-essential movement.

Loader behaviour lives in `assets/js/loader.js`; the session key and defaults live in `assets/js/config.js` and each page's `data-loader-default` attribute.

## The review switcher

A floating glass **Switch concept** pill is injected on every build. It is review scaffolding, not part of the final client website, and is controlled by one flag in `assets/js/config.js`:

```js
showConceptSwitcher: true
```

Set it to `false` to remove the pill from every build. The selector file is also configurable as `selectorFile`. While the pill is active, anchors from the builds open the selector and the other builds; it preserves the current loader query when switching.

## Design system and source of truth

- `assets/css/tokens.css` — shared design tokens plus per-build colour, type, glass and radius overrides.
- `assets/css/base.css` — reset, type, containers, buttons, glass, reveal primitives, nav, mobile menu, cursor, forms, detail dialog and switcher.
- `assets/css/loader.css` — both loaders and their four theme variants (light, dark, bone, aurora).
- `assets/css/page-a.css` … `page-d.css` — direction-specific layout and motion.
- `assets/js/config.js` — the only client-facing config (switcher flag, builds, loader session key, optional form endpoint).
- `assets/js/shared.js` — nav, smooth anchors, scroll reveals, magnetic buttons, spotlights, custom cursor, form handling, detail overlay, switcher.
- `assets/js/page-a.js` … `page-d.js` — the unique behaviours per direction.
- `assets/js/loader.js` — loader creation, preloading, timing, accessibility and handoff.
- `scripts/content.mjs` — **the single source of truth for all client copy**. All four pages and the shared overlay read from it.

To change copy, edit `scripts/content.mjs`, then:

```bash
node scripts/build-pages.mjs
python scripts/verify-copy.py
```

That regenerates `assets/js/content.js` and the four HTML pages. Do not hand-edit the generated `index-*.html` files for copy changes, as the next build will overwrite them. `assets/_raw/client-copy.json` holds the extracted source copy for verification and reference.

## Imagery and media

- Every photograph is local and served as WebP with a JPEG fallback through `<picture>`. The production set is 47 art-directed variants in `assets/img/{hero,work,services,why,loader}/`.
- `scripts/download-images.mjs` fetches the master stock photographs into `assets/_raw/`; `scripts/process-images.py` creates the responsive production crops and writes `assets/_raw/image-manifest.json`.
- Loader 1 uses eight contact-sheet stills from `assets/img/loader/`; it expands a cycle frame at handoff.
- Client logos are SVG and PNG light/dark placeholders in `assets/img/clients/`. They are typographic stand-ins, not official client artwork. Replace before launch.
- The 3D-style discipline icons in `assets/img/icons/` are generated by `scripts/build-icons.mjs`.
- The film grain is generated locally and sits at `assets/img/grain.png`.
- Social share image: `assets/img/og/og-image.jpg` (1200 × 630), generated by `scripts/build-og.mjs`.

To swap artwork, either replace the matching `.webp` and `.jpg` pair in `assets/img/`, or replace the master in `assets/_raw/`, update the variant in `scripts/process-images.py`, and rerun it. Keep both formats; captions and alt text are in `scripts/content.mjs`.

## Contact forms

Each build has the same progressive form contract, with direction-specific styling. The default build is deliberately honest: no backend means no fake "sent" claim. Valid submissions move to a success state offering a prefilled email draft to `hello@nexuscreative.africa`, with name, email, service interest and message included.

To connect a real endpoint:

1. Set `window.NEXUS_CONFIG.formEndpoint = 'https://your-endpoint.example'` in `assets/js/config.js`.
2. The endpoint receives a `POST` with `FormData` fields `name`, `email`, `message` and `services` (repeated for multiple choices), with `Accept: application/json`.
3. Any 2xx response switches the success state to a delivered message and hides the email fallback.

Validation is client-side, keeps focus on the first invalid field, and labels errors for assistive technology. There is no spam protection; add this at the endpoint or form provider level before production use.

## Accessibility and motion

- Semantic landmarks, a skip link, visible `:focus-visible` styles, accessible names for all controls and `alt` text for every image.
- Keyboard support: sliders and coverflow respond to arrow keys and buttons; accordions are real buttons with `aria-expanded`; the detail overlay traps focus and closes on Escape; the mobile menu moves and traps focus and restores scroll on close.
- `prefers-reduced-motion` is honoured in CSS and JavaScript. Auto-advance sliders, pinned scroll stages and continuous reels stop; D's reel becomes a static 2 × 5 grid; loaders become near-instant.
- Touch: hover-dependent reveals have tap/click equivalents (A panels, B dock, C coverflow/chips, D client tiles and service previews); 44 px minimum interactive targets are used on touch layouts.
- The custom cursor and magnetic/spotlight effects only run for fine pointers, with the native cursor retained.
- All non-essential motion can be removed for a client build by keeping `prefers-reduced-motion` support and disabling page scripts.

## QA and build scripts

With the local server running:

```bash
pnpm run verify:copy       # every substantive client paragraph in every build
pnpm run verify:links      # all 415 local references, with exact filename casing
pnpm run qa                # 128 checks: loaders, routes, interactions, forms, responsive overflow
pnpm run qa:extra          # 48 checks: loader defaults/replay, B/D forms, focus, duplicate IDs
pnpm run qa:reduced        # reduced-motion behaviour for all builds/loaders
pnpm run qa:loaders        # screenshots of loader variants for visual check
pnpm run measure           # initial page weight and eager/lazy image check
pnpm run audit:a11y        # WCAG A/AA audit (downloads axe-core from jsDelivr)
```

Other useful scripts:

```bash
node scripts/build-pages.mjs       # rebuild content.js + all pages + selector
node scripts/build-previews.mjs    # refresh selector preview screenshots (needs a page server)
node scripts/build-og.mjs          # refresh the social card
node scripts/capture-mobile.mjs    # capture mobile section screenshots for review
node scripts/shot.mjs <url> <out>  # ad-hoc screenshot helper
```

The QA runs were made at desktop and mobile widths (360, 390, 768, 1024, 1440, 1920) with no horizontal overflow, console errors or failed resources. The accessibility audit reports zero WCAG A/AA violations at 1440px and 390px for all builds and the selector; image-backed contrast is completed manually where automated checks are inconclusive. Initial page weights are under the 2.5MB budget (A 0.72MB, B 1.41MB, C 1.24MB, D 1.14MB at 1440px after the grain and lazy-loading optimisations).

## Deployment

The site is static. Deploy only what the browser needs:

```text
index.html, index-a.html, index-b.html, index-c.html, index-d.html, concept-selector.html
.nojekyll
assets/
```

Do not deploy `node_modules/`, `.pnpm-store/`, `scripts/`, or `assets/_raw/` unless you want the source masters and build tooling on the server. `assets/_raw/` is kept in the project for reproducibility and is not part of the browser payload; `.gitignore` excludes `node_modules/` and `.pnpm-store/` automatically. The review repository keeps the source and build tooling alongside the site for later review; for a clean production deployment, publish only the runtime list above (or use a separate publish branch/folder).

### Publish to GitHub Pages

GitHub Pages can serve this repository directly; no build step is required.

1. Create a **public** repository on GitHub (for example `nexus-creative-landing`).
2. Upload the files listed above. With GitHub Desktop, add this folder as a repository and publish it; the existing `.gitignore` keeps `node_modules/` and `.pnpm-store/` out. If you prefer the GitHub website, upload the HTML files, `.nojekyll`, and the `assets/css`, `assets/fonts`, `assets/img` and `assets/js` folders (not `assets/_raw`).
3. In the repository, open **Settings → Pages → Build and deployment**. Set **Source** to **Deploy from a branch**, **Branch** to `main`, and **Folder** to `/ (root)`. Save.
4. For this repository the review site is at `https://mrselormmichael.github.io/nexus-creative-landing/`. The repository root `index.html` opens the concept selector; the individual concepts are at `/index-a.html` … `/index-d.html`.

GitHub Pages from a **public** repository is free. This exposes all four concepts and the internal selector to anyone with the URL; `noindex` only discourages search engines. Use a paid GitHub plan with private Pages, or a service with access control, if the review needs to be confidential.

If a single direction is chosen:

1. Open the chosen build with the loader variant you want.
2. Set `showConceptSwitcher: false` in `assets/js/config.js`.
3. Remove the other builds, selector and switcher CSS/JS, or leave them for the review archive.
4. Replace the root `index.html` redirect with the chosen page, or rewrite its `meta refresh` target to point at that build.
5. Update the canonical/OG URLs and metadata (the build currently uses `https://nexuscreative.africa/` as the placeholder domain), then add the real form endpoint and production contact details.

## Before launch — replace

- [ ] Placeholder stock photography with Nexus's own work (credits in [CREDITS.md](CREDITS.md)).
- [ ] Typographic client logo placeholders and the Nexus mark with official artwork.
- [ ] `hello@nexuscreative.africa`, TikTok handle and any other contact/social details.
- [ ] LinkedIn — intentionally hidden in all builds until a real URL is supplied.
- [ ] Placeholder canonical/OG URL (`nexuscreative.africa`).
- [ ] Add the real form endpoint (and spam protection).
- [ ] Decide on the final loader (or disable it), then turn off `showConceptSwitcher`.
- [ ] Remove the internal selector and unused concept pages from the chosen production deployment.
- [ ] Replace the root `index.html` redirect with the chosen concept.

## Credits and licensing

See [CREDITS.md](CREDITS.md) for photography sources and licences, font attribution, and the note on placeholder logos and marks.
