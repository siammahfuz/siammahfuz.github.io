# SIAM — Portfolio of Md. Mahfuzur Rahman Siam

A fast, accessible, fully static personal portfolio for **Md. Mahfuzur Rahman Siam** — researcher, software engineer, entrepreneur and creative professional.

> Engineering Ideas. Building Technology. Creating Impact.

**Live:** <https://siammahfuz.github.io/>

---

## What this site is

A multi-page editorial portfolio built with plain HTML5, CSS3 and JavaScript on top of Bootstrap 5 (vendored locally). Content lives in JSON files and a small Node build script assembles every page, so there is no PHP, database or runtime framework in production.

The site is designed to work in three places at once:

| Environment | How it runs |
| --- | --- |
| WAMP / Apache | Serves the generated HTML at the project root |
| Local Node preview | `npm run dev` or `npm run preview` |
| GitHub Pages | GitHub Actions builds and deploys the `dist/` artifact |

## Pages

`index`, `about`, `ventures`, `projects`, `research`, `education`, `experience`, `awards`, `certificates`, `skills`, `portfolio`, `photography`, `blog` (Field Notes), `contact`, `privacy-policy` and a custom `404`.

## Features

- Responsive primary navigation with a “More” dropdown and a full-screen mobile menu
- Dark / light theme, remembered in `localStorage`
- Project filtering by category plus live text search
- Portfolio and photography filtering with a keyboard-accessible lightbox
- Project “case notes”, certificate detail panels and field-note reading dialogs
- Scroll-reveal animations that respect `prefers-reduced-motion`
- Back-to-top control, copy-to-clipboard citations and BibTeX
- Contact form that composes a `mailto:` draft — no server, no stored data
- Per-page titles, descriptions, canonical URLs, Open Graph/Twitter metadata and JSON-LD
- Generated `sitemap.xml`, `robots.txt` and `.nojekyll`
- Semantic landmarks, skip link, visible focus, alt text and lazy-loaded images

## Stack

- HTML5, CSS3, vanilla JavaScript (ES2019+)
- Bootstrap 5.3.3, vendored in `assets/vendor/` (layout utilities only; custom design system in `assets/css/main.css`)
- Node.js 20+ for the build, art generation and local preview
- Google Fonts: Instrument Serif, Manrope, JetBrains Mono
- GitHub Actions + GitHub Pages for deployment

There are no runtime npm dependencies. Playwright is a development-only dependency used by `npm test`.

## Project structure

```text
.
├── index.html … 404.html      Generated pages (root, used by WAMP)
├── assets/
│   ├── css/main.css           Complete design system
│   ├── js/main.js             Theme, navigation, filters, dialogs, lightbox
│   ├── img/
│   │   ├── brand/             Favicon and Open Graph cover
│   │   ├── profile/           Three real portrait images
│   │   ├── projects/          18 generated abstract project covers
│   │   └── portfolio/         14 generated visual/venture covers
│   └── vendor/                Bootstrap 5.3.3 CSS + JS
├── data/                      15 JSON content files
├── src/
│   ├── layouts/base.html      Shared document shell
│   └── pages/*.html           Page bodies with front matter
├── scripts/
│   ├── build.mjs              Page assembly, sitemap, dist artifact
│   ├── check.mjs              Static integrity checks
│   ├── generate-art.mjs       Deterministic SVG cover artwork
│   └── serve.mjs              Local static preview server
├── tests/qa.mjs               Browser QA (starts its own preview server)
├── dist/                      Clean production build (generated)
├── legacy/                    Archived pre-rebuild site, including old assets
├── LICENSE                    Proprietary notice
└── .github/
    ├── workflows/deploy.yml   Build + deploy to GitHub Pages
    ├── workflows/ci.yml       Build + check on pull requests
    └── dependabot.yml         Dependency update schedule
```

## Local development

Requirements: Node.js 20 or newer.

```bash
npm ci             # install the Playwright dev dependency (tests only)
npm run build      # build all pages into the root and dist/
npm run check      # verify JSON, links, assets and metadata
npm run verify     # build + check
npm run dev        # build, then serve the root at http://localhost:4173
npm run preview    # build, then serve dist/ at http://localhost:4173
npm run art        # regenerate the abstract SVG artwork
npm test           # build, start a preview server, run the browser QA suite
```

The normal build uses only Node.js built-ins, so `npm ci` is optional unless you want to run `npm test`. The test suite needs a Chromium browser: run `npx playwright install chromium` once, or set `PW_CHANNEL=chrome` to use an installed Google Chrome.

The pull-request workflow runs `npm run build && npm run check`; the browser suite is run locally because it needs a browser binary.

### WAMP

Because every page is written to the project root with relative asset paths, opening `http://localhost/siam-portfolio/` in WAMP serves the rebuilt site directly. No Apache rewrite rules are required.

## Editing content

All copy, projects, roles, awards and links are data-driven:

| File | Controls |
| --- | --- |
| `data/profile.json` | Identity, bio, stats, principles, SEO defaults |
| `data/navigation.json` | Header, footer and mobile navigation |
| `data/projects.json` | 18 project entries and dialog content |
| `data/ventures.json` | Six venture cards |
| `data/research.json` | Publication, citation, BibTeX, interests, notes |
| `data/experience.json` | Professional and leadership timelines |
| `data/education.json` | Education and scholarships |
| `data/awards.json` | Awards and recognition |
| `data/certificates.json` | Training certificates |
| `data/skills.json` | Skill groups and signature strengths |
| `data/portfolio.json` | Visual portfolio items |
| `data/photography.json` | Photography gallery items |
| `data/insights.json` | Field-note essays |
| `data/testimonials.json` | Published testimonial(s) |
| `data/social-links.json` | Social profiles and email |

Run `npm run build && npm run check` after any content edit. See [`CONTENT_UPDATE_GUIDE.md`](CONTENT_UPDATE_GUIDE.md) for a step-by-step workflow.

## Accuracy and media notes

- Every project cover and visual study is **original abstract SVG artwork generated for this site**. None is presented as a product screenshot or client deliverable.
- The photography page reuses the three real portrait images already published in the source portfolio and applies visible tonal treatments. No stock photography is used.
- No résumé/CV file was present in the repository, so no download button is offered.
- Awards, certificates, education, roles and the single testimonial are transcribed from the existing public portfolio and linked to their credential source where one exists.
- Field Notes are clearly labelled personal essays, not peer-reviewed publications.

Full traceability: [`CONTENT_INVENTORY.md`](CONTENT_INVENTORY.md) and [`SOURCE_LINKS.md`](SOURCE_LINKS.md).

## Deployment

The workflow in `.github/workflows/deploy.yml` builds the site on every push to `main`, runs the integrity checks and publishes `dist/` through GitHub Pages.

1. In **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Push to `main` (or run the workflow manually).
3. The site publishes at <https://siammahfuz.github.io/>.

Detailed instructions and troubleshooting: [`GITHUB_PAGES_DEPLOYMENT.md`](GITHUB_PAGES_DEPLOYMENT.md).

## Status

Build, content, local verification and the GitHub Pages deployment are complete. See [`PROJECT_STATUS.md`](PROJECT_STATUS.md) for the verified checklist and known limitations.

## License

Copyright © Md. Mahfuzur Rahman Siam. All rights reserved. The content, portraits, artwork and code may not be reused without permission. See [`LICENSE`](LICENSE) for the full notice and third-party attributions.
