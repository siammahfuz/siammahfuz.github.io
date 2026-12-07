# Content Update Guide

How to change the site without breaking it — and without introducing claims that cannot be verified.

The rule for this portfolio: **if a fact, image or credential cannot be sourced, it does not go on the site.**

---

## 1. Where content lives

| What you want to change | File |
| --- | --- |
| Name, bio, email, phone, location, stats, principles | `data/profile.json` |
| Header, mobile menu, footer links | `data/navigation.json` |
| Projects and their dialogs | `data/projects.json` |
| Venture cards | `data/ventures.json` |
| Publication, citation, interests, research notes | `data/research.json` |
| Jobs and leadership roles | `data/experience.json` |
| Degrees and scholarships | `data/education.json` |
| Awards | `data/awards.json` |
| Certificates | `data/certificates.json` |
| Skills | `data/skills.json` |
| Visual portfolio | `data/portfolio.json` |
| Photography gallery | `data/photography.json` |
| Field notes | `data/insights.json` |
| Testimonials | `data/testimonials.json` |
| Social profiles | `data/social-links.json` |
| Page copy and section structure | `src/pages/*.html` |
| Shared `<head>`, header, footer, scripts | `src/layouts/base.html` and `scripts/build.mjs` |
| Colours, type, spacing, components | `assets/css/main.css` |

Do not edit the generated root HTML files directly. They are overwritten by `npm run build`.

---

## 2. The safe edit loop

```bash
# 1. Edit JSON or src/pages files
# 2. Rebuild
npm run build
# 3. Validate JSON, links, assets and metadata
npm run check
# 4. Preview the production artifact
npm run preview        # http://localhost:4173
```

Commit only after the preview looks correct at desktop and mobile widths.

---

## 3. Editing a project

Projects live in `data/projects.json` as an array. A complete entry:

```json
{
  "id": "unique-slug",
  "title": "Project name",
  "subtitle": "One clear sentence",
  "category": "Enterprise Systems",
  "year": "2026",
  "description": "Short description used on the card.",
  "longDescription": "Longer description used inside the case-notes dialog.",
  "stack": ["Laravel", "PHP", "MySQL"],
  "stackNote": "Optional note explaining how the stack was determined.",
  "image": "assets/img/projects/example.svg",
  "imageAlt": "Abstract cover artwork for Project name",
  "live": "https://example.com/",
  "repo": "https://github.com/siammahfuz/example",
  "featured": true,
  "type": "Live platform",
  "highlights": ["Feature one", "Feature two"]
}
```

Rules:

- `id` must be unique and URL-safe. It connects the card button to the dialog.
- `category` drives the filter chips. Use an existing category unless you intend to add a new one.
- `live` and `repo` may be empty strings. Empty values hide the corresponding button.
- `stack` may be empty. If it is, the dialog shows “Stack not published”.
- `featured: true` can place the project in the home page selection. The home page shows the first six featured projects.
- Cover art must be an original/generated abstract image, **not** a fake screenshot. Use the same dimensions and update `imageAlt`.
- Never add client names, revenue, user counts or outcomes unless they are published and linkable.

### Adding a project category

The filter counts are generated automatically from `category`. If a new category makes the chip row too long on mobile, adjust `.filter-group` in `assets/css/main.css`.

---

## 4. Adding a real screenshot later

When a genuine screenshot becomes available:

1. Save it as WebP or optimised JPEG/PNG, ideally 1600×1000 or similar (16:10), under `assets/img/projects/`.
2. Replace the SVG path in `projects.json`.
3. Update `imageAlt` to describe the actual interface.
4. Update the disclaimer on `src/pages/projects.html` and the notes in `PROJECT_STATUS.md` — the page currently states that all covers are abstract artwork.

Do not mix one real screenshot into a gallery that claims everything is abstract without updating the copy.

---

## 5. Editing the publication

`data/research.json → featuredPublication` holds the verified record:

- `authors` order matters;
- `volume`, `issue`, `issueLabel`, `year` and `doi` are displayed in several places;
- `citation` is APA-style plain text;
- `bibtex` is copied verbatim by the copy button;
- `doiUrl`, `url`, `researchGate`, `semanticScholar` and `googleScholar` power the buttons.

If the paper is updated or a new paper is added, the current page layout supports **one featured publication**. For multiple papers, extend the renderer in `scripts/build.mjs` rather than duplicating HTML.

Never change the DOI or author list without checking the publisher record.

---

## 6. Adding an award or certificate

Both files share a simple shape:

```json
{
  "id": "unique-slug",
  "title": "Credential title",
  "issuer": "Issuing organisation",
  "category": "Training",
  "description": "What the credential certifies.",
  "credentialUrl": "https://…",
  "featured": true
}
```

- `credentialUrl` should point to the real credential page. LinkedIn overlay URLs are acceptable.
- Do not describe a certificate as an award, a ranking or a qualification unless the issuer does.
- The certificate page deliberately does not store certificate scans. If real scans are added later, update the preview copy and the privacy/asset notes.

Awards are rendered as cards with an external link. Certificates are rendered as cards with a typographic detail dialog.

---

## 7. Education and experience

### Education

```json
{
  "id": "msc-example",
  "degree": "M.Sc. in …",
  "institution": "University",
  "location": "City, Country",
  "period": "2026 — Present",
  "current": true,
  "level": "Postgraduate",
  "description": "One factual sentence."
}
```

Set `current: true` only while the programme is actually in progress.

### Professional roles

```json
{
  "id": "role-slug",
  "role": "Job title",
  "organization": "Employer",
  "period": "Month Year — Present",
  "current": true,
  "type": "Software Engineering",
  "description": "What the role is, without invented outcomes.",
  "highlights": ["Responsibility one", "Responsibility two"],
  "featured": true
}
```

Leadership roles use a shorter shape: `role`, `organization`, `period`, `type`. The About page renders these without highlights.

---

## 8. Field notes

Each entry in `data/insights.json`:

```json
{
  "id": "unique-slug",
  "title": "Note title",
  "category": "Research",
  "date": "2026-11-18",
  "dateLabel": "18 November 2026",
  "readTime": "4 min read",
  "excerpt": "One-paragraph summary.",
  "body": ["Paragraph one.", "Paragraph two."],
  "featured": true
}
```

- `body` is an array; each item becomes a paragraph.
- The first entry appears as the feature on the blog page.
- Field notes are essays. Do not describe them as peer-reviewed publications.
- Keep `date` and `dateLabel` consistent.

---

## 9. Images and artwork

| Type | Location | Guidance |
| --- | --- | --- |
| Portraits | `assets/img/profile/` | Real photographs only. Do not replace with AI-generated faces. |
| Project covers | `assets/img/projects/` | Abstract generated SVG artwork, or real screenshots once available |
| Portfolio/venture art | `assets/img/portfolio/` | Original abstract compositions |
| Favicon | `assets/img/brand/favicon.svg` | Simple monogram; keep it legible at 16×16 |

### Alt text

- Describe what the image shows, not the filename.
- For purely decorative abstract art, still describe the composition briefly; the cover communicates the project.
- Do not start alt text with “Image of…” unless it is genuinely ambiguous.
- Keep it under ~125 characters where possible.

### Optimisation

- SVG for generated artwork (already small and sharp).
- JPEG/WebP for photographs.
- Target under ~350 KB per photograph; resize before uploading.
- Keep the `width`/`height` attributes in generated markup so layout does not jump.

---

## 10. Regenerating abstract artwork

The covers are produced deterministically by `scripts/generate-art.mjs`:

```bash
npm run art
```

This rewrites the SVGs in `assets/img/projects/` and `assets/img/portfolio/`. If you add a new project, either:

1. add a matching seed/title in the generator, or
2. create an SVG by hand with the same 800×500 canvas and visual language.

Do not hotlink images from other websites.

---

## 11. Adding a new page

1. Create `src/pages/new-page.html` with front matter:

   ```html
   ---
   title: Page title — SIAM
   description: A specific 140–160 character description.
   active: new-page
   schema: WebPage
   ---
   <section class="page-hero">…</section>
   ```

2. Add `'new-page.html'` to the `pageOrder` array in `scripts/build.mjs`.
3. Add the page to `data/navigation.json` (primary, secondary or footer).
4. If it should appear in the sitemap, it is included automatically because every page except `404.html` is added.
5. Rebuild and run `npm run check`.
6. Add the page to the page tables in `README.md` and `CONTENT_INVENTORY.md`.

Canonical URLs are generated as `https://siammahfuz.github.io/new-page.html`.

### Navigation limits

The desktop primary navigation is designed for seven items. Add new destinations to the “More” dropdown or the footer rather than crowding the primary row. The mobile menu renders every primary and secondary item.

---

## 12. Changing SEO defaults

In `data/profile.json → seo`:

- `siteUrl` — must be the production origin, including trailing slash.
- `siteName` — used in Open Graph site name.
- `defaultTitle` / `defaultDescription` — fallback copy.
- `ogImage` — currently the 1200×630 brand card at `assets/img/brand/og-cover.jpg`.

After changing `siteUrl`, rebuild so canonical tags, JSON-LD and `sitemap.xml` update.

---

## 13. Theme and design tokens

Open `assets/css/main.css` and edit the `:root` / `[data-theme="light"]` custom properties:

- background and surface colours;
- text and muted text;
- accent and accent-contrast;
- borders, radii, shadows, fonts.

The site defaults to dark and stores the user’s choice in `localStorage` under `siam-theme`. Respect `prefers-reduced-motion`; do not remove the reduced-motion block.

---

## 14. Contact form behaviour

The form is intentionally serverless. On submit, `assets/js/main.js` builds a `mailto:` URL and opens the visitor’s email client. Nothing is sent to this site.

If a hosted form is added later:

1. Update the privacy policy first.
2. Add the provider’s disclosure and data-retention terms.
3. Replace the submit handler.
4. Do not silently remove the “no data is stored” claim while the old behaviour is still described elsewhere.

---

## 15. Pre-publish checklist

- [ ] `npm run build` completes without errors
- [ ] `npm run check` passes
- [ ] No unresolved `{{TOKEN}}` text on any page
- [ ] Every new link opens the intended destination
- [ ] Every new image has meaningful alt text and loads
- [ ] Project/certificate/insight dialogs still open and close
- [ ] Filters and search still return results
- [ ] Theme toggle works and survives reload
- [ ] Mobile menu opens at ≤1080px
- [ ] No horizontal scrolling at 390px or 1440px
- [ ] No invented facts, metrics or credentials
- [ ] `CONTENT_INVENTORY.md` and `SOURCE_LINKS.md` updated when claims change
- [ ] `dist/` built locally and previewed with `npm run preview`
