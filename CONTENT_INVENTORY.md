# Content Inventory

A traceable record of every claim, page and media asset in this rebuild.

- **Rebuild completed:** 7 December 2026
- **Source of record:** the existing portfolio repository (`legacy/index.html`), the live IJISRT article record and the public profiles linked below
- **Rule applied:** nothing is invented. Where the source was silent, the site says so rather than filling the gap.

---

## 1. Pages

| Page | Purpose | Primary content source |
| --- | --- | --- |
| `index.html` | Home — identity, selected ventures, featured projects, Creative Brights, research preview, one testimonial, latest field notes | `profile.json`, `ventures.json`, `projects.json`, `research.json`, `testimonials.json`, `insights.json` |
| `about.html` | Biography, current focus, facts, working principles, leadership roles | `profile.json`, `experience.json` |
| `ventures.html` | Six connected practices and company context | `ventures.json`, `profile.json` |
| `projects.html` | Filterable archive of 18 software projects with case-note dialogs | `projects.json` |
| `research.html` | Published IJISRT paper, citation tools, interests, working repositories | `research.json` |
| `education.html` | Five education entries and seven scholarships | `education.json` |
| `experience.html` | Seven professional roles, capabilities and contact route | `experience.json`, `profile.json` |
| `awards.html` | Five awards/recognition entries with credential links | `awards.json` |
| `certificates.html` | Four training/completion certificates with detail dialogs | `certificates.json` |
| `skills.html` | Eight skill groups and four signature strengths | `skills.json` |
| `portfolio.html` | Twelve visual/project-art pieces with lightbox | `portfolio.json` |
| `photography.html` | Six portrait/archive/treatment studies with lightbox | `photography.json` |
| `blog.html` | Five personal field notes with reading dialogs | `insights.json` |
| `contact.html` | Contact details, mailto composer, social routes | `profile.json`, `social-links.json` |
| `privacy-policy.html` | Plain-language privacy explanation | Site behaviour |
| `404.html` | Custom not-found page | Site routes |

All pages are generated from `src/pages/*.html` through `scripts/build.mjs` into the root and `dist/`.

---

## 2. JSON content files

| File | Entries | Notes |
| --- | --- | --- |
| `profile.json` | 1 profile, 4 stats, 4 principles | Name, roles, bio, contact, location, SEO defaults |
| `navigation.json` | 7 primary, 6 secondary, 17 footer links | Header, “More” menu, mobile menu, footer |
| `ventures.json` | 6 ventures | Software, research, Creative Brights, web apps, design, photography |
| `projects.json` | 18 projects | 7 flagged featured; 2 live sites; 15 repository links |
| `research.json` | 1 publication, 6 interests, 2 working notes | DOI, authors, abstract, APA, BibTeX, profile links |
| `experience.json` | 7 professional roles, 7 leadership roles | Three roles marked current |
| `education.json` | 5 education entries, 7 scholarships | Current M.Sc. marked in progress |
| `awards.json` | 5 entries | Each has a LinkedIn credential URL |
| `certificates.json` | 4 entries | Each has a LinkedIn credential URL |
| `skills.json` | 8 groups, 4 signature skills | No percentage scores or “expert” labels |
| `portfolio.json` | 12 items | 8 original visual studies + 4 project-art covers |
| `photography.json` | 6 items from 3 real images | Portrait/archive plus duotone, mono and warm treatments |
| `insights.json` | 5 essays | Clearly labelled personal field notes |
| `testimonials.json` | 1 testimonial | Reproduced verbatim from the source portfolio |
| `social-links.json` | 7 links | LinkedIn, GitHub, Facebook, Instagram, YouTube, X, email |

---

## 3. Verified biographical claims

| Claim | Where it appears | Evidence |
| --- | --- | --- |
| Full name: Md. Mahfuzur Rahman Siam | Every page | Existing portfolio, publication record |
| Currently M.Sc. Software: Science & Technology, University of Florence (2026–present) | Home, About, Education, Research, Experience | Source portfolio education/experience |
| Research Assistant, University of Florence (July 2026–present) | About, Research, Experience | Source portfolio experience |
| B.Sc. Computer Science & Engineering, State University of Bangladesh (2020–2024) | Education | Source portfolio |
| Founder, MD & CEO, Creative Brights Technology (January 2024–present) | Home, About, Ventures, Experience | Source portfolio |
| Software Engineer, Flexbit Solutions (August 2025–present) | Experience | Source portfolio |
| Research & Community Support, Marlee (July–August 2025) | Experience | Source portfolio |
| SQA Engineer, TNS (January–June 2025) | Experience | Source portfolio |
| Computer Programmer, Marlee (July–December 2024) | Experience | Source portfolio |
| Full Stack Developer, Cefalo (January–June 2024) | Experience | Source portfolio |
| SUB Computing Club General Secretary & President (2023) | About | Source portfolio leadership |
| CSE class representative, 53 Batch (2020–2024) | About | Source portfolio leadership |
| MGC Science Club President (2017–2019) | About | Source portfolio leadership |
| Seven scholarships (DSU Toscana, SUB tuition, MGC merit, HSC/SSC/JSC/PEC divisional) | Education | Source portfolio |
| Based in Dhanmondi, Dhaka; also Florence | Contact, footer, metadata | Source portfolio contact details |

### Contact details

- Email: `ksiam3409@gmail.com`
- Phone: `+880 1308-806509`
- Address: Dhanmondi, #1209, Dhaka, Bangladesh
- Current study location: Florence, Italy

---

## 4. Research publication

| Field | Value |
| --- | --- |
| Title | *Fault Tolerance in Real Life Distributed System with Wireless Sensor Network: An Overview* |
| Authors | Md. Mahfuzur Rahman Siam; Tarikat Ullah; Farzana Azad |
| Journal | International Journal of Innovative Science and Research Technology (IJISRT) |
| Volume / issue | 11 / 9 — September 2026 |
| DOI | `10.38124/ijisrt/26sep129` |
| DOI URL | <https://doi.org/10.38124/ijisrt/26sep129> |
| Article page | IJISRT |
| Profiles | ResearchGate, Semantic Scholar, Google Scholar (tiny URL) |

The abstract, author order, journal details, volume, issue and DOI were checked against the IJISRT article record. The page links to the DOI, IJISRT, ResearchGate and Semantic Scholar rather than reproducing the full paper.

**Working notes** are presented as repositories/manuscript notes. The cyber-security repository is explicitly *not* described as a peer-reviewed publication.

---

## 5. Projects

Eighteen projects are listed. Categories used by the filter:

- Web Applications
- E-commerce
- Enterprise Systems
- Research & Tools

Live projects:

- Brand N Stitch — <https://brandnstitch.com/>
- Knockbee E-commerce — <https://knockbee.com/>

The Knockbee course platform is listed as a case study only: its subdomain (`course.knockbee.com`) was not resolving when the rebuild was verified, so no live link is exposed.

Repository-backed projects include Professional CRM, BusinessHub SaaS, Laravel POS, the Creative Brights company site, SUBPCMS, SUB Library, SUB Banking, e-commerce product management, school management, HRM, invoice management, Django e-commerce and three research resources. Full links are in [`SOURCE_LINKS.md`](SOURCE_LINKS.md).

### What is deliberately absent

- No invented client names, revenue, user counts, performance metrics or outcomes.
- No product screenshots. Cover images are generated abstract SVG artwork, labelled as such on the Projects and Portfolio pages.
- Stack lists appear only where published; otherwise the dialog says “Stack not published”.
- `year` values such as “Live” or “Selected work” reproduce how the source described the project.

---

## 6. Awards, certificates and testimonial

| Type | Entries | Credential handling |
| --- | --- | --- |
| Awards | IJISRT Author Certificate; GSJ Certificate; GEN-DEV Hackathon 2024; ACM ICPC Regional 2020–2023; Team Subsequence | Deep links to LinkedIn certification overlays |
| Certificates | Cyber Hygiene Training; Bike & Car Driving; SQA Workshop; AWS Certificate of Completion | Deep links to LinkedIn certification overlays |
| Testimonial | Chowdhury Reza Tanjim, Dhaka, Bangladesh | Reproduced verbatim from the source portfolio |

No prize amounts, rankings, scores or selection statistics are added. Certificate “previews” are typographic detail panels, not scans — the original artwork only exists at the credential source.

---

## 7. Media inventory

| Asset group | Count | Origin |
| --- | --- | --- |
| Portrait images | 3 | Current LinkedIn profile portrait (`siam-portrait.jpg`, 800×800) plus two real images from the source portfolio (`siam-editorial.jpg`, `siam-profile.jpg`) |
| Project covers | 18 SVG | Generated by `scripts/generate-art.mjs` |
| Portfolio/venture covers | 14 SVG | Generated by `scripts/generate-art.mjs` |
| Favicon | 1 SVG | Original monogram |
| Open Graph cover | 1 JPEG (1200×630) | Brand card combining the real portrait, site typography and generated artwork |
| Bootstrap | 2 files | Bootstrap 5.3.3, vendored locally |
| Icons | Inline SVG | Original line/brand icon set in `scripts/build.mjs` |

The photography page combines the three real portraits with **CSS tonal treatments** (duotone, monochrome, warm grade). It does not claim these are separate photo shoots.

### Missing media (not fabricated)

- No project screenshots or UI captures.
- No photography beyond the three portraits.
- No certificate scans.
- No CV/résumé file — therefore no download button.
- No client logos, team photos or office images.

---

## 8. Testimonials and social proof

Only one testimonial exists in the source material, so only one is shown. No additional quotes, ratings, logos or “trusted by” claims were created.

Social links are limited to the accounts published in the source portfolio. Counts and follower numbers are not displayed.

---

## 9. Editorial content

The five Field Notes essays in `insights.json` are original editorial writing for this portfolio. They discuss research, engineering, design, entrepreneurship and the move to Florence. They are:

- labelled as personal essays on the blog page and in the reading dialog;
- not indexed as peer-reviewed publications;
- not attributed to any institution.

---

## 10. SEO and metadata

- Canonical base: `https://siammahfuz.github.io/`
- One canonical URL per page
- Page-specific title and description
- Open Graph and Twitter card metadata
- Open Graph image: a 1200×630 brand card (`assets/img/brand/og-cover.jpg`) combining the real portrait with the site typography and generated abstract artwork
- JSON-LD `Person` + `WebPage` graph on every page
- `sitemap.xml` with 15 public URLs (404 excluded)
- `robots.txt` allows crawling and points to the sitemap
- `404.html` marked `noindex, follow`

---

## 11. Privacy behaviour

- No analytics, advertising pixels or third-party trackers
- One `localStorage` key: `siam-theme`
- Contact form composes a `mailto:` draft locally; nothing is submitted to a server
- Google Fonts is the only third-party runtime request
- External links open in a new tab with `rel="noopener noreferrer"`

---

## 12. Known limitations

1. Live project availability can change; the two live URLs worked when the content was assembled but are not uptime-monitored. The Knockbee course subdomain was offline at build time and is linked as a case study only.
2. LinkedIn credential links may require a LinkedIn session.
3. ResearchGate blocks automated checks, so the profile link is retained but not machine-verified.
4. The M.Sc. is presented as in progress, not completed.
5. The portfolio cannot show project screenshots or certificate scans until real files are supplied.
6. Field Notes are essays, not a publication record.
