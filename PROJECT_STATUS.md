# Project Status

**Rebuild of the SIAM portfolio — verified state as of 7 December 2026.**

| Field | Value |
| --- | --- |
| Site | <https://siammahfuz.github.io/> |
| Branch | `main` |
| Production artifact | `dist/` (built by GitHub Actions) |
| Local preview | `http://localhost:4173` (`npm run dev` / `npm run preview`) |
| WAMP preview | `http://localhost/siam-portfolio/` |
| Pre-rebuild backup | branch `backup/pre-premium-rebuild`, plus `legacy/` |

---

## 1. Completion summary

| Area | Status |
| --- | --- |
| Page build (16 pages) | ✅ Complete |
| Design system (dark + light) | ✅ Complete |
| Responsive navigation + mobile menu | ✅ Complete |
| Data layer (15 JSON files) | ✅ Complete |
| Project / portfolio / photo filtering | ✅ Complete |
| Dialogs, lightbox, copy buttons | ✅ Complete |
| SEO metadata, sitemap, robots, 404 | ✅ Complete |
| GitHub Actions deployment | ✅ Complete |
| Documentation set | ✅ Complete |
| Generated artwork | ✅ Complete (32 SVGs) |
| Static integrity checks | ✅ Passing |
| Browser QA (desktop + mobile) | ✅ Passing (`npm test`) |
| Deployed to production | ✅ Live at <https://siammahfuz.github.io/> |

---

## 2. Build verification

```text
$ npm run art
Generated 32 original SVG artwork files.

$ npm run build
Built 16 pages (root + dist). Assets: 51 files.
Sitemap: 15 URLs. Base: https://siammahfuz.github.io/

$ npm run check
✓ 16 pages, 15 JSON files, local links and required assets verified.
```

### What `scripts/check.mjs` validates

- Every `data/*.json` file parses.
- All 16 pages exist at the repository root **and** in `dist/`.
- No unresolved `{{TOKEN}}` placeholders.
- No duplicate `id` attributes.
- Every local `href`/`src` resolves to a real file.
- Canonical URL and meta description on every indexable page.
- Required assets exist: CSS, JS, both Bootstrap files, favicon, portrait, `sitemap.xml`, `robots.txt`, `dist/.nojekyll`.
- Every public page appears in `sitemap.xml`.

### Browser QA

`npm test` builds the site, starts the preview server on port 4173 (or reuses a running one), and runs `tests/qa.mjs` with Playwright. External font requests are stubbed so the suite is fast and offline-safe.

| Check | Desktop 1440×900 | Mobile 390×844 |
| --- | --- | --- |
| All 16 pages return HTTP 200 | ✅ | ✅ |
| Exactly one `<h1>` per page | ✅ | — |
| No horizontal overflow | ✅ | ✅ |
| No broken images | ✅ | — |
| All reveal items become visible | ✅ | — |
| Page title mentions SIAM | ✅ | — |
| Mobile nav toggle visible | — | ✅ |

Interaction checks:

- ✅ Theme toggle switches both directions and persists across reload (`siam-theme`)
- ✅ “More” dropdown opens, closes on Escape and on outside click
- ✅ Every primary navigation link returns 200
- ✅ Project category filter shows only matching categories
- ✅ Project text search narrows results
- ✅ Search with no match reveals the empty state
- ✅ Project case-note dialog opens with populated fields and closes (from Home and Projects)
- ✅ Field-note dialog opens from both Home and Field Notes
- ✅ Live deployment reachable at <https://siammahfuz.github.io/> with the custom 404 page, sitemap and robots file
- ✅ Certificate dialog opens with a valid LinkedIn credential link
- ✅ Field-note dialog opens with multiple body paragraphs
- ✅ Portfolio lightbox opens, advances, and closes on Escape
- ✅ Mobile menu opens, sets `aria-expanded`, and navigates

---

## 3. Page inventory

| Page | Route | Status |
| --- | --- | --- |
| Home | `/` | ✅ |
| About | `/about.html` | ✅ |
| Ventures | `/ventures.html` | ✅ |
| Projects | `/projects.html` | ✅ |
| Research | `/research.html` | ✅ |
| Education | `/education.html` | ✅ |
| Experience | `/experience.html` | ✅ |
| Awards | `/awards.html` | ✅ |
| Certificates | `/certificates.html` | ✅ |
| Skills | `/skills.html` | ✅ |
| Portfolio | `/portfolio.html` | ✅ |
| Photography | `/photography.html` | ✅ |
| Field Notes (blog) | `/blog.html` | ✅ |
| Contact | `/contact.html` | ✅ |
| Privacy policy | `/privacy-policy.html` | ✅ |
| Not found | `/404.html` | ✅ (noindex) |

---

## 4. Accessibility and performance baseline

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page
- “Skip to content” link as the first focusable element
- Visible focus rings on interactive elements
- `aria-expanded` / `aria-hidden` / `aria-pressed` kept in sync by script
- Dialogs use native `<dialog>` with Escape and backdrop dismissal
- `prefers-reduced-motion` disables reveal animations and smooth scroll
- All content images have descriptive `alt` text; decorative art has descriptive labels rather than empty alt
- Below-the-fold images use `loading="lazy"` and `decoding="async"`; hero portrait is eager
- No web fonts block first paint beyond Google Fonts' display=swap
- Total custom CSS ≈ 73 KB uncompressed, JS ≈ 18 KB, artwork is SVG

---

## 5. Known limitations

These are deliberate omissions, not unfinished work:

1. **No project screenshots.** None exist in the source repository. All 18 project covers are original abstract SVG artwork, labelled as such on the Projects and Portfolio pages.
2. **No photography beyond three portraits.** The Photography page reuses the real portraits with CSS tonal treatments; it does not pretend to be a larger body of work.
3. **No certificate scans.** Certificate “previews” are typographic detail panels that link to the real LinkedIn credential.
4. **No CV download.** No résumé file exists in the repository, so no download control is offered.
5. **One testimonial only.** That is all the source material contains.
6. **Field Notes are essays.** They are labelled as personal writing, not peer-reviewed publications.
7. **Live project URLs are not uptime-monitored.** The two linked sites worked at build time. The Knockbee course subdomain (`course.knockbee.com`) did not resolve during final verification, so that project is presented as a case study with no outbound link.
8. **LinkedIn/ResearchGate automation.** Those platforms block bot requests; links are retained but not machine-verified.
9. **Fonts are third-party.** Google Fonts is the only external runtime dependency.

---

## 6. Next actions

1. Review the live site: <https://siammahfuz.github.io/>.
2. Keep `backup/pre-premium-rebuild` and `legacy/` until the live site has been reviewed.
3. Edit content through `data/*.json`, then run `npm run verify` and push.

---

## 7. Change log

| Date | Change |
| --- | --- |
| 8 Dec 2026 | Standardized the repository: archived the old site assets under `legacy/`, added `tests/qa.mjs` with `npm test`, Playwright dev dependency + lockfile, `.editorconfig`, `.gitattributes`, `.nvmrc`, `LICENSE`, PR CI workflow and Dependabot; aligned the research wording. |
| 8 Dec 2026 | Replaced the primary portrait with Siam's current LinkedIn profile photo (stored locally, 800×800 JPEG), updated image dimensions, and regenerated the Open Graph cover from the new portrait. |
| 7 Dec 2026 | Full premium static rebuild: 16 pages, data layer, design system, generated artwork, QA, docs, CI deployment. |
| 7 Dec 2026 | Final QA fixes: Home case-note and field-note dialogs wired to their data, 1200×630 Open Graph cover, offline Knockbee course link removed, whitespace cleaned. |
| 18 Oct 2026 | Previous single-page portfolio (archived to `legacy/`). |
