/**
 * SIAM — static site builder.
 *
 * Reads content from /data, page bodies from /src/pages, and writes:
 *   - complete HTML pages at the project root (for WAMP preview)
 *   - a clean production artifact in /dist (for GitHub Pages)
 *   - sitemap.xml, robots.txt and .nojekyll
 *
 * No framework, no runtime dependency.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));

const profile = readJson('data/profile.json');
const navigation = readJson('data/navigation.json');
const socials = readJson('data/social-links.json');
const ventures = readJson('data/ventures.json');
const projects = readJson('data/projects.json');
const research = readJson('data/research.json');
const experience = readJson('data/experience.json');
const education = readJson('data/education.json');
const awards = readJson('data/awards.json');
const certificates = readJson('data/certificates.json');
const skills = readJson('data/skills.json');
const portfolio = readJson('data/portfolio.json');
const photography = readJson('data/photography.json');
const insights = readJson('data/insights.json');
const testimonials = readJson('data/testimonials.json');

const siteUrl = profile.seo.siteUrl.replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const esc = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const abs = (path) => (/^https?:\/\//.test(path) ? path : `${siteUrl}/${String(path).replace(/^\/+/, '')}`);

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

const linePaths = {
  arrowUpRight: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  arrowRight: '<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',
  arrowLeft: '<path d="M20 12H5"/><path d="m11 18-6-6 6-6"/>',
  arrowUp: '<path d="M12 20V5"/><path d="m6 11 6-6 6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  phone: '<path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 6 6L16.5 12l4 1.5v3A2.5 2.5 0 0 1 18 19 15 15 0 0 1 5 6a2.5 2.5 0 0 1 1.5-3Z"/>',
  mapPin: '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  expand: '<path d="M9 3H3v6"/><path d="M15 3h6v6"/><path d="M21 15v6h-6"/><path d="M3 15v6h6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  sparkle: '<path d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10Z"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8.5 13-1.5 8 5-2.5 5 2.5-1.5-8"/>',
  certificate: '<rect x="4" y="3" width="16" height="14" rx="1.5"/><path d="M8 8h8M8 11h5"/><circle cx="16" cy="17" r="3"/><path d="m14.5 19.5-1 2.5 2.5-1 2.5 1-1-2.5"/>',
  graduation: '<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/><path d="M22 9v6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M3 12h18"/>',
  flask: '<path d="M9 3h6M10 3v5.5L5 18a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 8.5V3"/><path d="M7.5 14h9"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.5 1-2 2.5-2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/>',
  camera: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  star: '<path d="m12 3 2.7 5.7 6.3.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.3-.9L12 3Z"/>',
  quote: '<path d="M9 11H5V7h4v4c0 2.5-1.6 4.2-4 5"/><path d="M19 11h-4V7h4v4c0 2.5-1.6 4.2-4 5"/>',
};

const brandPaths = {
  linkedin:
    '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM2.4 9.5h5.2V21H2.4zM9.6 9.5h5v1.6h.1c.7-1.2 2.2-2 3.9-2 4.2 0 5 2.5 5 5.8V21h-5.2v-5.1c0-1.2 0-2.8-1.9-2.8s-2.2 1.3-2.2 2.7V21H9.6z"/>',
  github:
    '<path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.9 1.4 3.6 1 .1-.8.4-1.4.8-1.7-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.3 2.9.2 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3z"/>',
  facebook:
    '<path d="M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.4 1.4-1.4h1.5V5.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2H8v2.8h2.5v7z"/>',
  instagram:
    '<path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.5-3.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>',
  youtube:
    '<path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z"/>',
  x: '<path d="M17.5 3h3.2l-7 8 8.2 10h-6.4l-5-6.1-5.7 6.1H1.6l7.5-8.6L1.2 3h6.6l4.5 5.6L17.5 3zm-1.1 16.1h1.8L6.7 4.8H4.8l11.6 14.3z"/>',
};

function icon(name, size = 16) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${linePaths[name] || ''}</svg>`;
}

function brandIcon(name, size = 16) {
  if (brandPaths[name]) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true" focusable="false">${brandPaths[name]}</svg>`;
  }
  return icon(name, size);
}

/* ------------------------------------------------------------------ */
/* Shared fragments                                                    */
/* ------------------------------------------------------------------ */

function socialLinks({ className = 'hero__social-links', size = 14 } = {}) {
  return socials
    .map((s) => {
      const external = !s.url.startsWith('mailto:');
      return `<a href="${esc(s.url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''} aria-label="${esc(s.label)}${external ? ' (opens in a new tab)' : ''}" title="${esc(s.label)}">${brandIcon(s.icon, size)}</a>`;
    })
    .join('');
}

function navLink(item, active, cls) {
  const isActive = item.page === active;
  const current = isActive ? ' aria-current="page"' : '';
  return `<a class="${cls}${isActive ? ' is-active' : ''}" href="${esc(item.href)}" data-page="${esc(item.page)}"${current}>${esc(item.label)}</a>`;
}

function renderHeader(active) {
  const secondaryActive = navigation.secondary.some((i) => i.page === active);

  const primary = navigation.primary.map((i) => navLink(i, active, 'primary-nav__link')).join('');

  const secondary = navigation.secondary
    .map(
      (i) =>
        `<a href="${esc(i.href)}" data-page="${esc(i.page)}"${i.page === active ? ' class="is-active" aria-current="page"' : ''}>${esc(i.label)} ${icon('arrowRight', 12)}</a>`
    )
    .join('');

  const mobilePrimary = navigation.primary
    .map(
      (i, index) =>
        `<a href="${esc(i.href)}" data-page="${esc(i.page)}"${i.page === active ? ' class="is-active" aria-current="page"' : ''}><span>${String(index + 1).padStart(2, '0')}</span>${esc(i.label)}</a>`
    )
    .join('');

  const mobileSecondary = navigation.secondary
    .map((i) => `<a href="${esc(i.href)}" data-page="${esc(i.page)}">${esc(i.label)}</a>`)
    .join('');

  return `<header class="site-header" data-header>
  <div class="header-inner">
    <a class="brand" href="index.html" aria-label="SIAM — home">
      <span class="brand__mark" aria-hidden="true">S</span>
      <span class="brand__text">
        <span class="brand__name">SIAM</span>
        <span class="brand__sub">Md. Mahfuzur Rahman Siam</span>
      </span>
    </a>

    <nav class="primary-nav" aria-label="Primary">
      ${primary}
      <div class="nav-more" data-dropdown>
        <button class="nav-more__button${secondaryActive ? ' is-active' : ''}" type="button" data-dropdown-toggle aria-expanded="false" aria-controls="more-menu">
          More ${icon('chevronDown', 11)}
        </button>
        <div class="nav-more__menu" id="more-menu" data-dropdown-menu>
          ${secondary}
        </div>
      </div>
    </nav>

    <div class="header-actions">
      <a class="cta cta--small" href="contact.html">Get in touch ${icon('arrowUpRight', 13)}</a>
      <button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch to light theme" aria-pressed="false">
        <span class="icon-sun">${icon('sun', 16)}</span>
        <span class="icon-moon">${icon('moon', 16)}</span>
        <span class="visually-hidden">Toggle colour theme</span>
      </button>
      <button class="icon-button nav-toggle" type="button" data-nav-toggle aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">
        <span class="nav-toggle__open">${icon('menu', 18)}</span>
        <span class="nav-toggle__close">${icon('close', 18)}</span>
      </button>
    </div>
  </div>
</header>

<div class="mobile-nav" id="mobile-nav" data-mobile-nav aria-hidden="true">
  <p class="mobile-nav__label">Menu</p>
  <nav class="mobile-nav__primary" aria-label="Mobile primary">
    ${mobilePrimary}
  </nav>
  <p class="mobile-nav__label">More</p>
  <div class="mobile-nav__secondary">
    ${mobileSecondary}
  </div>
  <div class="mobile-nav__footer">
    <a class="cta cta--small" href="contact.html">Start a conversation ${icon('arrowUpRight', 13)}</a>
    <a class="arrow-link" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
    <div class="mobile-nav__social">${socialLinks({ size: 14 })}</div>
  </div>
</div>`;
}

function footerColumn(title, items) {
  return `<div class="footer-col">
    <h3>${esc(title)}</h3>
    ${items
      .map((i) => {
        const external = /^https?:/.test(i.href);
        return `<a href="${esc(i.href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(i.label)}</a>`;
      })
      .join('')}
  </div>`;
}

function renderFooter() {
  return `<footer class="site-footer">
  <div class="shell shell--wide">
    <div class="footer-cta">
      <div>
        <span class="eyebrow footer-cta__eyebrow">Next chapter</span>
        <h2>Let’s build something <em>useful.</em></h2>
      </div>
      <div class="footer-cta__actions">
        <a class="cta" href="contact.html">Start a conversation ${icon('arrowUpRight', 14)}</a>
        <a class="cta cta--ghost" href="mailto:${esc(profile.email)}">Email directly</a>
      </div>
    </div>

    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand" href="index.html" aria-label="SIAM — home">
          <span class="brand__mark" aria-hidden="true">S</span>
          <span class="brand__text">
            <span class="brand__name">SIAM</span>
            <span class="brand__sub">Md. Mahfuzur Rahman Siam</span>
          </span>
        </a>
        <p>Research, software engineering, entrepreneurship and creative practice — documented honestly as the work develops.</p>
        <div class="footer-social">${socialLinks()}</div>
      </div>

      ${footerColumn('Explore', navigation.footer.explore)}
      ${footerColumn('Credentials', navigation.footer.credentials)}
      ${footerColumn('Creative', navigation.footer.creative)}
    </div>

    <div class="footer-wordmark" aria-hidden="true">SIAM</div>

    <div class="footer-bottom">
      <span>© <span data-year>2026</span> Md. Mahfuzur Rahman Siam. All rights reserved.</span>
      <div class="footer-bottom__links">
        <a href="privacy-policy.html">Privacy</a>
        <a href="sitemap.xml">Sitemap</a>
        <a href="https://github.com/siammahfuz/siammahfuz.github.io" target="_blank" rel="noopener noreferrer">Source</a>
      </div>
    </div>
  </div>
</footer>

<button class="back-to-top" type="button" data-back-to-top aria-label="Back to top">${icon('arrowUp', 16)}</button>`;
}

/* ------------------------------------------------------------------ */
/* Content renderers                                                   */
/* ------------------------------------------------------------------ */

function tags(items = []) {
  return items.map((t) => `<span class="tag">${esc(t)}</span>`).join('');
}

function reveal(index, mod = 3) {
  return ` data-reveal style="--reveal-delay:${(index % mod) * 70}ms"`;
}

function projectCard(p, index) {
  const stack = p.stack && p.stack.length ? tags(p.stack.slice(0, 4)) : '';
  const live = p.live
    ? `<a href="${esc(p.live)}" target="_blank" rel="noopener noreferrer">${icon('external', 12)} Live site</a>`
    : '';
  const repo = p.repo
    ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">${icon('github', 12)} Repository</a>`
    : '';
  const search = [
    p.title,
    p.subtitle,
    p.category,
    p.description,
    p.type,
    ...(p.stack || []),
    ...(p.highlights || []),
  ]
    .join(' ')
    .toLowerCase();

  return `<article class="card project-card card--accent" data-category="${esc(p.category)}" data-search="${esc(search)}"${reveal(index)}>
  <div class="project-card__media">
    <img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" width="800" height="500" loading="lazy" decoding="async">
    <span class="project-card__badge">${esc(p.type || p.category)}</span>
  </div>
  <div class="project-card__body">
    <div class="project-card__meta"><span>${esc(p.category)}</span><span>${esc(p.year)}</span></div>
    <h3 class="project-card__title">${esc(p.title)}</h3>
    <p class="project-card__subtitle">${esc(p.subtitle)}</p>
    <p class="project-card__description">${esc(p.description)}</p>
    <div class="project-card__stack">${stack}</div>
    <div class="project-card__actions">
      <button type="button" data-project-open="${esc(p.id)}">Case notes ${icon('arrowUpRight', 12)}</button>
      ${live}
      ${repo}
    </div>
  </div>
</article>`;
}

function ventureCard(v, index) {
  return `<article class="card venture-card card--accent"${reveal(index)}>
  <div class="venture-card__media">
    <img src="${esc(v.image)}" alt="${esc(v.imageAlt)}" width="800" height="500" loading="lazy" decoding="async">
    <span class="venture-card__number">${esc(v.number)}</span>
  </div>
  <div class="venture-card__body">
    <span class="venture-card__eyebrow">${esc(v.eyebrow)}</span>
    <h3 class="venture-card__title">${esc(v.title)}</h3>
    <p class="venture-card__summary">${esc(v.summary)}</p>
    <div class="venture-card__tags">${tags(v.deliverables.slice(0, 3))}</div>
    <a class="venture-card__link" href="${esc(v.href)}">${esc(v.linkLabel)} ${icon('arrowUpRight', 13)}</a>
  </div>
</article>`;
}

function filterBar(items, id, unit, label) {
  const categories = [...new Set(items.map((i) => i.category))];
  const options = [
    `<button class="chip is-active" type="button" data-filter="all" aria-pressed="true">All <span aria-hidden="true">${items.length}</span></button>`,
    ...categories.map((category) => {
      const count = items.filter((i) => i.category === category).length;
      return `<button class="chip" type="button" data-filter="${esc(category)}" aria-pressed="false">${esc(category)} <span aria-hidden="true">${count}</span></button>`;
    }),
  ].join('');

  return `<div class="filter-bar" data-filter-root data-filter-unit="${esc(unit)}">
  <div class="filter-group" role="group" aria-label="Filter ${esc(label)} by category">${options}</div>
  <div class="filter-bar__right">
    <div class="search-box">
      ${icon('search', 14)}
      <label class="visually-hidden" for="${esc(id)}-search">Search ${esc(label)}</label>
      <input id="${esc(id)}-search" type="search" placeholder="Search ${esc(label)}" data-filter-search autocomplete="off">
    </div>
    <span class="result-count" data-filter-count aria-live="polite">${items.length} ${esc(unit)}</span>
  </div>
</div>
<div class="empty-state" data-filter-empty hidden>
  <h3>Nothing in that frame.</h3>
  <p>Try another category or clear the search.</p>
</div>`;
}

function projectGrid(items, filterAttr = '') {
  return `<div class="project-grid"${filterAttr}>
  ${items.map((p, i) => projectCard(p, i)).join('\n')}
</div>`;
}

function renderPaper() {
  const p = research.featuredPublication;
  return `<article class="paper" data-reveal>
  <div class="paper__meta">
    <span class="paper__type">Journal article</span>
    <h2 class="paper__title">${esc(p.title)}</h2>
    <p class="paper__authors">${p.authors.map((a) => esc(a)).join(' · ')}</p>
    <div class="paper__journal">
      <span><strong>Journal</strong> ${esc(p.journal)}</span>
      <span><strong>Volume</strong> ${esc(p.volume)} · Issue ${esc(p.issue)} · ${esc(p.issueLabel)}</span>
      <span><strong>DOI</strong> <a class="link-underline" href="${esc(p.doiUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.doi)}</a></span>
      <span><strong>Keywords</strong> ${p.keywords.map((k) => esc(k)).join(', ')}</span>
    </div>
  </div>
  <div class="paper__body">
    <p class="paper__abstract">“${esc(p.abstract)}”</p>
    <p class="paper__abstract-note">Published abstract excerpt via IJISRT.</p>
    <div class="paper__keywords">${p.keywords.map((k) => `<span class="tag tag--accent">${esc(k)}</span>`).join('')}</div>
    <div class="paper__links">
      <a class="cta cta--small" href="${esc(p.doiUrl)}" target="_blank" rel="noopener noreferrer">Read via DOI ${icon('external', 12)}</a>
      <a class="cta cta--small cta--ghost" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">IJISRT article ${icon('external', 12)}</a>
      <a class="cta cta--small cta--ghost" href="${esc(p.researchGate)}" target="_blank" rel="noopener noreferrer">ResearchGate ${icon('external', 12)}</a>
      <a class="cta cta--small cta--ghost" href="${esc(p.semanticScholar)}" target="_blank" rel="noopener noreferrer">Semantic Scholar ${icon('external', 12)}</a>
    </div>
    <div class="doi-box">
      <div>
        <span class="doi-box__label">Digital Object Identifier</span>
        <span class="doi-box__value">${esc(p.doi)}</span>
      </div>
      <button class="copy-button" type="button" data-copy-target="#doi-value">Copy DOI</button>
      <span id="doi-value" class="visually-hidden">${esc(p.doi)}</span>
    </div>
    <div class="citation-box">
      <div class="citation-box__head">
        <span>APA citation</span>
        <button class="copy-button" type="button" data-copy-target="#apa-citation">Copy</button>
      </div>
      <p id="apa-citation">${esc(p.citation)}</p>
    </div>
    <div class="citation-box">
      <div class="citation-box__head">
        <span>BibTeX</span>
        <button class="copy-button" type="button" data-copy-target="#bibtex-citation">Copy</button>
      </div>
      <pre id="bibtex-citation">${esc(p.bibtex)}</pre>
    </div>
    <p class="stack-note">Google Scholar listing: <a class="link-underline" href="${esc(p.googleScholar)}" target="_blank" rel="noopener noreferrer">${esc(p.googleScholar)}</a></p>
  </div>
</article>`;
}

function renderInterests() {
  return `<div class="interest-grid">
  ${research.interests
    .map(
      (i, index) => `<article class="interest"${reveal(index, 3)}>
    <h3>${esc(i.title)}</h3>
    <p>${esc(i.body)}</p>
  </article>`
    )
    .join('')}
</div>`;
}

function renderResearchNotes() {
  return `<div class="note-list">
  ${research.workingNotes
    .map(
      (n) => `<a class="note-row" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">
    <div class="note-row__main">
      <span class="note-row__title">${esc(n.title)}</span>
      <span class="note-row__status">${esc(n.status)}</span>
    </div>
    <span class="note-row__arrow">${icon('arrowUpRight', 16)}</span>
  </a>`
    )
    .join('')}
</div>`;
}

function timeline(items, { showHighlights = true } = {}) {
  return `<div class="timeline">
  ${items
    .map(
      (e, index) => `<article class="timeline-item${e.current ? ' is-current' : ''}"${reveal(index, 4)}>
    <div class="timeline-item__date">${esc(e.period)}</div>
    <span class="timeline-item__dot" aria-hidden="true"></span>
    <div class="timeline-item__content">
      <span class="timeline-item__type">${esc(e.type)}</span>
      <h3 class="timeline-item__title">${esc(e.role)}</h3>
      <p class="timeline-item__org">${esc(e.organization)}</p>
      ${e.description ? `<p class="timeline-item__desc">${esc(e.description)}</p>` : ''}
      ${showHighlights && e.highlights ? `<div class="timeline-item__highlights">${tags(e.highlights)}</div>` : ''}
    </div>
  </article>`
    )
    .join('')}
</div>`;
}

function renderEducation() {
  return `<div class="edu-grid">
  ${education.education
    .map(
      (e, index) => `<article class="edu-card${e.current ? ' is-current' : ''}"${reveal(index, 2)}>
    <div class="edu-card__level"><span>${esc(e.level)}</span><span>${esc(e.period)}</span></div>
    <h3>${esc(e.degree)}</h3>
    <p class="edu-card__institution">${esc(e.institution)}</p>
    <p class="edu-card__location">${esc(e.location)}</p>
    <p class="edu-card__desc">${esc(e.description)}</p>
  </article>`
    )
    .join('')}
</div>`;
}

function renderScholarships() {
  return `<div class="scholarship-grid">
  ${education.scholarships
    .map(
      (s, index) => `<article class="scholarship"${reveal(index, 2)}>
    <span class="scholarship__icon" aria-hidden="true">${icon('award', 16)}</span>
    <div>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.issuer)}</p>
    </div>
  </article>`
    )
    .join('')}
</div>`;
}

function renderAwards() {
  return `<div class="award-grid">
  ${awards
    .map(
      (a, index) => `<article class="award-card"${reveal(index, 3)}>
    <div class="award-card__top">
      <span class="award-card__seal" aria-hidden="true">${icon('award', 20)}</span>
      <span class="award-card__category">${esc(a.category)}</span>
    </div>
    <h3>${esc(a.title)}</h3>
    <p class="award-card__issuer">${esc(a.issuer)}</p>
    <p class="award-card__desc">${esc(a.description)}</p>
    <a class="award-card__link" href="${esc(a.credentialUrl)}" target="_blank" rel="noopener noreferrer">View credential ${icon('external', 12)}</a>
  </article>`
    )
    .join('')}
</div>`;
}

function renderCertificates() {
  return `<div class="certificate-grid">
  ${certificates
    .map(
      (c, index) => `<article class="certificate-card"${reveal(index, 3)}>
    <div class="certificate-card__top">
      <span class="certificate-card__seal" aria-hidden="true">${icon('certificate', 20)}</span>
      <span class="certificate-card__category">${esc(c.category)}</span>
    </div>
    <h3>${esc(c.title)}</h3>
    <p class="certificate-card__issuer">${esc(c.issuer)}</p>
    <p class="certificate-card__desc">${esc(c.description)}</p>
    <button class="award-card__link" type="button" data-certificate-open data-cert-title="${esc(c.title)}" data-cert-issuer="${esc(c.issuer)}" data-cert-description="${esc(c.description)}" data-cert-url="${esc(c.credentialUrl)}">Preview details ${icon('expand', 12)}</button>
  </article>`
    )
    .join('')}
</div>`;
}

function renderSkills() {
  return `<div class="skill-group-grid">
  ${skills.groups
    .map(
      (g, index) => `<article class="skill-group"${reveal(index, 2)}>
    <div class="skill-group__head">
      <h3>${esc(g.title)}</h3>
      <span class="skill-group__count">${g.items.length} skills</span>
    </div>
    <p>${esc(g.description)}</p>
    <div class="skill-tags">${tags(g.items)}</div>
  </article>`
    )
    .join('')}
</div>`;
}

function renderSignatureSkills() {
  return `<div class="signature-list">${skills.signature.map((s) => `<span class="tag tag--accent">${esc(s)}</span>`).join('')}</div>`;
}

function portfolioItem(item, index) {
  const span = index % 4 === 0 ? ' gallery-item--wide' : '';
  const search = `${item.title} ${item.category} ${item.type} ${item.note}`.toLowerCase();
  const overlay = `<span class="gallery-item__overlay">
      <span class="gallery-item__title">${esc(item.title)}</span>
      <span class="gallery-item__meta">${esc(item.category)} · ${esc(item.year)}</span>
    </span>`;
  const img = `<img src="${esc(item.image)}" alt="${esc(item.alt)}" width="800" height="500" loading="lazy" decoding="async">`;

  if (item.href) {
    return `<a class="gallery-item${span}" href="${esc(item.href)}" target="_blank" rel="noopener noreferrer" data-category="${esc(item.category)}" data-search="${esc(search)}"${reveal(index, 4)}>
      ${img}${overlay}
      <span class="gallery-item__expand" aria-hidden="true">${icon('external', 13)}</span>
    </a>`;
  }

  return `<button class="gallery-item${span}" type="button" data-category="${esc(item.category)}" data-search="${esc(search)}" data-lightbox-src="${esc(item.image)}" data-lightbox-title="${esc(item.title)}" data-lightbox-caption="${esc(item.note)}" data-lightbox-alt="${esc(item.alt)}"${reveal(index, 4)}>
      ${img}${overlay}
      <span class="gallery-item__expand" aria-hidden="true">${icon('expand', 13)}</span>
    </button>`;
}

function renderPortfolio() {
  return `<div class="gallery-grid">
  ${portfolio.map((item, index) => portfolioItem(item, index)).join('\n')}
</div>`;
}

function photographyItem(item, index) {
  const treatment = item.treatment ? ` treatment-${esc(item.treatment)}` : '';
  const search = `${item.title} ${item.category} ${item.caption}`.toLowerCase();
  return `<button class="gallery-item${treatment}" type="button" data-category="${esc(item.category)}" data-search="${esc(search)}" data-lightbox-src="${esc(item.src)}" data-lightbox-title="${esc(item.title)}" data-lightbox-caption="${esc(item.caption)}" data-lightbox-alt="${esc(item.alt)}"${reveal(index, 3)}>
    <img src="${esc(item.src)}" alt="${esc(item.alt)}" width="${esc(item.width || 464)}" height="${esc(item.height || 529)}" loading="lazy" decoding="async">
    <span class="gallery-item__overlay">
      <span class="gallery-item__title">${esc(item.title)}</span>
      <span class="gallery-item__meta">${esc(item.category)}</span>
    </span>
    <span class="gallery-item__expand" aria-hidden="true">${icon('expand', 13)}</span>
  </button>`;
}

function renderPhotography() {
  return `<div class="photo-grid">
  ${photography.items.map((item, index) => photographyItem(item, index)).join('\n')}
</div>`;
}

function insightCard(item, index) {
  return `<article class="note-card"${reveal(index, 3)}>
  <div class="note-card__meta"><span>${esc(item.category)}</span><span>${esc(item.readTime)}</span></div>
  <h3>${esc(item.title)}</h3>
  <p class="note-card__excerpt">${esc(item.excerpt)}</p>
  <div class="note-card__footer">
    <span class="note-card__read">${esc(item.dateLabel)}</span>
    <button class="note-card__arrow" type="button" data-insight-open="${esc(item.id)}" aria-label="Read note: ${esc(item.title)}">${icon('arrowUpRight', 15)}</button>
  </div>
</article>`;
}

function renderInsights(limit = 3) {
  return `<div class="note-grid">
  ${insights.slice(0, limit).map((item, index) => insightCard(item, index)).join('\n')}
</div>`;
}

function renderInsightFeature() {
  const item = insights[0];
  return `<article class="insight-feature" data-reveal>
  <div>
    <div class="note-card__meta"><span>${esc(item.category)}</span><span>${esc(item.dateLabel)}</span></div>
    <h2>${esc(item.title)}</h2>
    <p>${esc(item.excerpt)}</p>
    <div class="note-card__footer">
      <span class="note-card__read">${esc(item.readTime)}</span>
      <button class="note-card__arrow" type="button" data-insight-open="${esc(item.id)}" aria-label="Read note: ${esc(item.title)}">${icon('arrowUpRight', 16)}</button>
    </div>
  </div>
  <div class="insight-feature__aside">
    <span class="pill"><span class="dot"></span>Field note</span>
    <p class="stack-note">A personal essay on research, engineering and design practice. Not a peer-reviewed publication.</p>
    <button class="arrow-link" type="button" data-insight-open="${esc(item.id)}">Read the note ${icon('arrowUpRight', 14)}</button>
  </div>
</article>`;
}

function renderTestimonial() {
  const t = testimonials[0];
  return `<div class="testimonial" data-reveal>
  <div class="testimonial__mark" aria-hidden="true">“</div>
  <div>
    <blockquote class="testimonial__quote">${esc(t.quote)}</blockquote>
    <div class="testimonial__author">
      <span class="testimonial__avatar" aria-hidden="true">${esc(t.initials)}</span>
      <div>
        <div class="testimonial__name">${esc(t.name)}</div>
        <div class="testimonial__meta">${esc(t.location)} · ${esc(t.context)}</div>
      </div>
    </div>
  </div>
</div>`;
}

function renderHeroStats() {
  return profile.stats
    .map(
      (s) => `<div class="hero-stat">
    <span class="hero-stat__label">${esc(s.label)}</span>
    <span class="hero-stat__value">${esc(s.value)}</span>
    <span class="hero-stat__detail">${esc(s.detail)}</span>
  </div>`
    )
    .join('');
}

function renderProfileFacts() {
  const facts = [
    ['Full name', profile.name],
    ['Based in', profile.location],
    ['Currently', 'M.Sc. Software, University of Florence'],
    ['Email', `<a class="link-underline" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>`],
    ['Phone', `<a class="link-underline" href="tel:${esc(profile.phoneHref)}">${esc(profile.phone)}</a>`],
    ['Focus', 'Research, software engineering, design'],
  ];
  return `<div class="fact-list">
  ${facts
    .map(
      ([label, value]) => `<div class="fact">
    <span class="fact__label">${esc(label)}</span>
    <span class="fact__value">${value}</span>
  </div>`
    )
    .join('')}
</div>`;
}

function renderBio() {
  return profile.bio.map((p) => `<p>${esc(p)}</p>`).join('');
}

function renderPrinciples() {
  return `<div class="principle-grid">
  ${profile.principles
    .map(
      (p, index) => `<article class="principle"${reveal(index, 4)}>
    <span class="principle__number">0${index + 1}</span>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.body)}</p>
  </article>`
    )
    .join('')}
</div>`;
}

function renderCapabilities() {
  const items = [
    {
      icon: 'flask',
      title: 'Research & systems',
      body: 'Fault tolerance, distributed systems, wireless sensor networks, literature review and academic writing.',
    },
    {
      icon: 'code',
      title: 'Product engineering',
      body: 'Laravel, PHP, Vue.js, JavaScript, MySQL, REST APIs, quality assurance and delivery.',
    },
    {
      icon: 'palette',
      title: 'Design & communication',
      body: 'UI/UX, brand identity, editorial layout, photography and digital content.',
    },
  ];
  return `<div class="capability-grid">
  ${items
    .map(
      (item, index) => `<article class="capability"${reveal(index, 3)}>
    <span class="capability__icon" aria-hidden="true">${icon(item.icon, 18)}</span>
    <h3>${esc(item.title)}</h3>
    <p>${esc(item.body)}</p>
  </article>`
    )
    .join('')}
</div>`;
}

function renderResearchPreview() {
  const p = research.featuredPublication;
  return `<div class="spotlight" data-reveal>
  <div class="spotlight__content">
    <span class="eyebrow">Published · ${esc(p.year)}</span>
    <h3 class="spotlight__title">${esc(p.title)}</h3>
    <p>${esc(p.abstract.slice(0, 330))}…</p>
    <div class="hero__actions">
      <a class="cta cta--small" href="${esc(p.doiUrl)}" target="_blank" rel="noopener noreferrer">Read via DOI ${icon('external', 12)}</a>
      <a class="cta cta--small cta--ghost" href="research.html">Research overview</a>
    </div>
  </div>
  <div class="spotlight__services" aria-label="Publication details">
    <div class="spotlight__service"><span>Journal</span><span>IJISRT</span></div>
    <div class="spotlight__service"><span>Volume ${esc(p.volume)} · Issue ${esc(p.issue)}</span><span>${esc(p.issueLabel)}</span></div>
    <div class="spotlight__service"><span>DOI</span><span>${esc(p.doi)}</span></div>
    <div class="spotlight__service"><span>Authors</span><span>${p.authors.length}</span></div>
    <div class="spotlight__service"><span>Keywords</span><span>${p.keywords.map((k) => esc(k)).join(' · ')}</span></div>
  </div>
</div>`;
}

function renderSpotlight() {
  const c = profile.creativeBrights;
  return `<div class="spotlight" id="creative-brights" data-reveal>
  <div class="spotlight__content">
    <span class="eyebrow">The venture</span>
    <h2 class="display">${esc(c.name)}</h2>
    <p>${esc(c.description)}</p>
    <div class="hero__actions">
      <a class="cta" href="${esc(c.website)}" target="_blank" rel="noopener noreferrer">View the company project ${icon('external', 13)}</a>
      <a class="cta cta--ghost" href="${esc(c.facebook)}" target="_blank" rel="noopener noreferrer">Facebook ${icon('external', 13)}</a>
    </div>
  </div>
  <div class="spotlight__services" aria-label="Services">
    ${c.services.map((s, i) => `<div class="spotlight__service"><span>${esc(s)}</span><span>${String(i + 1).padStart(2, '0')}</span></div>`).join('')}
  </div>
</div>`;
}

function renderBioNow() {
  return `<div class="bio-now">
  <div class="bio-now__item">
    <span class="bio-now__label">Researching</span>
    <span class="bio-now__value">Fault tolerance in distributed systems & WSNs</span>
  </div>
  <div class="bio-now__item">
    <span class="bio-now__label">Building</span>
    <span class="bio-now__value">Creative Brights Technology</span>
  </div>
  <div class="bio-now__item">
    <span class="bio-now__label">Studying</span>
    <span class="bio-now__value">M.Sc. Software, University of Florence</span>
  </div>
</div>`;
}

function renderContactDetails() {
  return `<div class="contact-details">
  <div class="contact-detail">
    <span class="contact-detail__icon">${icon('mail', 15)}</span>
    <div><span class="contact-detail__label">Email</span><a class="contact-detail__value" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></div>
  </div>
  <div class="contact-detail">
    <span class="contact-detail__icon">${icon('phone', 15)}</span>
    <div><span class="contact-detail__label">Phone</span><a class="contact-detail__value" href="tel:${esc(profile.phoneHref)}">${esc(profile.phone)}</a></div>
  </div>
  <div class="contact-detail">
    <span class="contact-detail__icon">${icon('mapPin', 15)}</span>
    <div><span class="contact-detail__label">Based in</span><span class="contact-detail__value">${esc(profile.location)}</span></div>
  </div>
  <div class="contact-detail">
    <span class="contact-detail__icon">${icon('globe', 15)}</span>
    <div><span class="contact-detail__label">Elsewhere</span><span class="contact-detail__value">LinkedIn · GitHub · Instagram</span></div>
  </div>
</div>`;
}

function renderContactSide() {
  return `<div class="contact-side">
  <div class="contact-side__card">
    <h3>Open to</h3>
    <p>Research collaboration, software engineering roles, product work, and selected creative projects.</p>
    <ul class="contact-side__list">
      <li>${icon('flask', 13)} Distributed systems & WSN research</li>
      <li>${icon('code', 13)} Full-stack product engineering</li>
      <li>${icon('palette', 13)} UI/UX, brand and editorial work</li>
    </ul>
  </div>
  <div class="contact-side__card">
    <h3>Based in</h3>
    <p>${esc(profile.location)}. Working across time zones; currently between Dhaka and Florence.</p>
  </div>
  <div class="contact-side__card">
    <h3>Response</h3>
    <p>Email is the most reliable route. Messages are usually answered within a few working days.</p>
  </div>
</div>`;
}

function renderProjectModal() {
  return `<dialog class="sheet" id="project-modal" aria-labelledby="project-modal-title">
  <button class="sheet__close" type="button" data-modal-close aria-label="Close case notes">${icon('close', 16)}</button>
  <div class="sheet__media"><img data-project-image alt=""></div>
  <div class="sheet__body">
    <div class="sheet__eyebrow"><span data-project-category></span><span data-project-year></span></div>
    <h2 class="sheet__title" id="project-modal-title" data-project-title></h2>
    <p class="sheet__text" data-project-subtitle></p>
    <div class="sheet__text" data-project-description></div>
    <div class="sheet__stack" data-project-stack></div>
    <p class="stack-note" data-project-stack-note></p>
    <div class="sheet__actions" data-project-actions></div>
    <p class="sheet__note">Project cover artwork is an original abstract composition created for this portfolio; it is not a product screenshot.</p>
  </div>
</dialog>`;
}

function renderInsightModal() {
  return `<dialog class="sheet" id="insight-modal" aria-labelledby="insight-modal-title">
  <button class="sheet__close" type="button" data-modal-close aria-label="Close note">${icon('close', 16)}</button>
  <div class="sheet__body">
    <div class="sheet__eyebrow"><span data-insight-category></span><span data-insight-meta></span></div>
    <h2 class="sheet__title" id="insight-modal-title" data-insight-title></h2>
    <div class="sheet__text" data-insight-body></div>
    <p class="sheet__note">Field notes are personal essays. They are not peer-reviewed publications and do not represent institutional positions.</p>
  </div>
</dialog>`;
}

function renderLightbox() {
  return `<dialog class="lightbox" id="lightbox" aria-label="Image viewer">
  <div class="lightbox__image-wrap"><img class="lightbox__image" data-lightbox-image alt=""></div>
  <div class="lightbox__bar">
    <span class="lightbox__caption" data-lightbox-caption></span>
    <div class="lightbox__actions">
      <button class="lightbox__nav" type="button" data-lightbox-prev aria-label="Previous image">${icon('arrowLeft', 14)}</button>
      <button class="lightbox__nav" type="button" data-lightbox-next aria-label="Next image">${icon('arrowRight', 14)}</button>
      <button class="lightbox__close" type="button" data-lightbox-close aria-label="Close image viewer">${icon('close', 14)}</button>
    </div>
  </div>
</dialog>`;
}

function renderCertificateModal() {
  return `<dialog class="sheet" id="certificate-modal" aria-labelledby="certificate-modal-title">
  <button class="sheet__close" type="button" data-modal-close aria-label="Close certificate details">${icon('close', 16)}</button>
  <div class="sheet__body">
    <div class="certificate-preview">
      <div class="certificate-preview__seal" aria-hidden="true">S</div>
      <p class="certificate-preview__label">Credential details</p>
      <h3 id="certificate-modal-title" data-cert-title></h3>
      <p class="certificate-preview__issuer" data-cert-issuer></p>
      <p class="certificate-preview__name">Md. Mahfuzur Rahman Siam</p>
      <p class="certificate-preview__note" data-cert-description></p>
    </div>
    <div class="sheet__actions">
      <a class="cta cta--small" data-cert-link href="https://www.linkedin.com/in/md-mahfuzur-rahman-siam/" target="_blank" rel="noopener noreferrer">Open credential on LinkedIn ${icon('external', 12)}</a>
      <button class="cta cta--small cta--ghost" type="button" data-modal-close>Close</button>
    </div>
    <p class="sheet__note">The certificate artwork is not stored on this site. This panel shows the certificate details published in the source portfolio; the original credential opens on LinkedIn.</p>
  </div>
</dialog>`;
}

/* ------------------------------------------------------------------ */
/* Page tokens                                                         */
/* ------------------------------------------------------------------ */

const projectsJson = JSON.stringify(projects).replace(/</g, '\\u003c');
const insightsJson = JSON.stringify(insights).replace(/</g, '\\u003c');

const tokens = {
  '{{HEADER}}': '',
  '{{FOOTER}}': '',
  '{{BODY}}': '',
  '{{TITLE}}': '',
  '{{DESCRIPTION}}': '',
  '{{CANONICAL}}': '',
  '{{OGIMAGE}}': '',
  '{{SCHEMA}}': '',
  '{{ROBOTS}}': '',
  '{{YEAR}}': String(new Date().getFullYear()),
  '{{EMAIL}}': esc(profile.email),
  '{{PHONE}}': esc(profile.phone),
  '{{PHONE_HREF}}': esc(profile.phoneHref),
  '{{LOCATION}}': esc(profile.location),
  '{{AVAILABILITY}}': esc(profile.availability),
  '{{PROFILE_IMAGE}}': esc(profile.portraitImage),
  '{{PROFILE_ALT}}': esc(profile.profileAlt),
  '{{HEADLINE}}': esc(profile.headline),
  '{{INTRO}}': esc(profile.intro),
  '{{ICON_ARROW_UP_RIGHT}}': icon('arrowUpRight', 14),
  '{{ICON_INFO}}': icon('info', 15),
  '{{ICON_MAIL}}': icon('mail', 15),
  '{{ICON_MAP}}': icon('mapPin', 15),
  '{{ICON_PHONE}}': icon('phone', 15),
  '{{ICON_FLASK}}': icon('flask', 15),
  '{{ICON_GRADUATION}}': icon('graduation', 15),
  '{{ICON_LINK}}': icon('globe', 15),
  '{{ICON_AWARD}}': icon('award', 15),
  '{{ICON_BRIEFCASE}}': icon('briefcase', 15),
  '{{ICON_CAMERA}}': icon('camera', 15),
  '{{ICON_PALETTE}}': icon('palette', 15),
  '{{ICON_SHIELD}}': icon('shield', 15),
  '{{ICON_CODE}}': icon('code', 15),
  '{{ICON_CLOCK}}': icon('clock', 15),
  '{{ICON_STAR}}': icon('star', 15),
  '{{RESEARCH_PREVIEW}}': renderResearchPreview(),
  '{{BIO}}': renderBio(),
  '{{PROFILE_FACTS}}': renderProfileFacts(),
  '{{PRINCIPLES}}': renderPrinciples(),
  '{{BIO_NOW}}': renderBioNow(),
  '{{HERO_STATS}}': renderHeroStats(),
  '{{SOCIAL_LINKS}}': socialLinks(),
  '{{VENTURES_GRID}}': `<div class="venture-grid">${ventures.map((v, i) => ventureCard(v, i)).join('\n')}</div>`,
  '{{PROJECTS_FILTER}}': filterBar(projects, 'projects', 'projects', 'projects'),
  '{{PROJECTS_GRID}}': projectGrid(projects, ' data-filter-grid'),
  '{{FEATURED_PROJECTS_GRID}}': projectGrid(projects.filter((p) => p.featured).slice(0, 6)),
  '{{PROJECTS_DATA}}': projectsJson,
  '{{PROJECT_MODAL}}': renderProjectModal(),
  '{{PAPER}}': renderPaper(),
  '{{RESEARCH_INTERESTS}}': renderInterests(),
  '{{RESEARCH_NOTES}}': renderResearchNotes(),
  '{{EXPERIENCE_TIMELINE}}': timeline(experience.professional),
  '{{LEADERSHIP_TIMELINE}}': timeline(experience.leadership, { showHighlights: false }),
  '{{EDUCATION_GRID}}': renderEducation(),
  '{{SCHOLARSHIPS}}': renderScholarships(),
  '{{AWARDS_GRID}}': renderAwards(),
  '{{CERTIFICATES_GRID}}': renderCertificates(),
  '{{CERTIFICATE_MODAL}}': renderCertificateModal(),
  '{{SKILLS_GRID}}': renderSkills(),
  '{{SIGNATURE_SKILLS}}': renderSignatureSkills(),
  '{{PORTFOLIO_FILTER}}': filterBar(portfolio, 'portfolio', 'pieces', 'portfolio'),
  '{{PORTFOLIO_GRID}}': renderPortfolio(),
  '{{PHOTOGRAPHY_FILTER}}': filterBar(photography.items, 'photography', 'images', 'photography'),
  '{{PHOTOGRAPHY_GRID}}': renderPhotography(),
  '{{PHOTOGRAPHY_INTRO}}': esc(photography.intro),
  '{{INSTAGRAM}}': esc(photography.instagram),
  '{{INSIGHT_FEATURE}}': renderInsightFeature(),
  '{{INSIGHTS_GRID}}': renderInsights(3),
  '{{INSIGHTS_REST}}': `<div class="note-grid">${insights.slice(1).map((item, index) => insightCard(item, index)).join('\n')}</div>`,
  '{{INSIGHTS_DATA}}': insightsJson,
  '{{INSIGHT_MODAL}}': renderInsightModal(),
  '{{LIGHTBOX}}': renderLightbox(),
  '{{TESTIMONIAL}}': renderTestimonial(),
  '{{CAPABILITIES}}': renderCapabilities(),
  '{{SPOTLIGHT}}': renderSpotlight(),
  '{{CONTACT_DETAILS}}': renderContactDetails(),
  '{{CONTACT_SIDE}}': renderContactSide(),
};

/* ------------------------------------------------------------------ */
/* Page assembly                                                       */
/* ------------------------------------------------------------------ */

const baseLayout = read('src/layouts/base.html');
const pageOrder = [
  'index.html',
  'about.html',
  'ventures.html',
  'projects.html',
  'research.html',
  'education.html',
  'experience.html',
  'awards.html',
  'certificates.html',
  'skills.html',
  'portfolio.html',
  'photography.html',
  'blog.html',
  'contact.html',
  'privacy-policy.html',
  '404.html',
];

function parsePage(file) {
  const raw = read(`src/pages/${file}`);
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`Missing front matter in src/pages/${file}`);
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return { meta, body: match[2] };
}

function schemaFor(meta, canonical) {
  const socialUrls = socials.filter((s) => /^https?:/.test(s.url)).map((s) => s.url);
  const person = {
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: profile.name,
    url: `${siteUrl}/`,
    image: abs(profile.portraitImage),
    jobTitle: 'Researcher, Software Engineer & Entrepreneur',
    email: `mailto:${profile.email}`,
    telephone: profile.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Dhaka',
      addressCountry: 'BD',
    },
    sameAs: socialUrls,
    worksFor: [
      { '@type': 'Organization', name: 'Creative Brights Technology' },
      { '@type': 'Organization', name: 'University of Florence' },
    ],
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'University of Florence' },
      { '@type': 'CollegeOrUniversity', name: 'State University of Bangladesh' },
    ],
    knowsAbout: [
      'Fault tolerance',
      'Distributed systems',
      'Wireless sensor networks',
      'Software engineering',
      'Laravel',
      'Vue.js',
      'UI/UX design',
      'Photography',
    ],
  };

  const webpage = {
    '@type': meta.schema || 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: meta.title,
    description: meta.description,
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: profile.seo.siteName,
    },
    about: { '@id': `${siteUrl}/#person` },
    inLanguage: 'en',
  };

  return `<script type="application/ld+json">${JSON.stringify(
    { '@context': 'https://schema.org', '@graph': [webpage, person] },
    null,
    2
  )}</script>`;
}

function applyTokens(input) {
  let output = input;
  for (const [token, value] of Object.entries(tokens)) {
    if (output.includes(token)) output = output.split(token).join(value);
  }
  return output;
}

function buildPage(file) {
  const { meta, body } = parsePage(file);
  const isHome = file === 'index.html';
  const canonical = isHome ? `${siteUrl}/` : `${siteUrl}/${file}`;
  const ogImage = abs(profile.seo.ogImage);
  const robots = meta.noindex ? 'noindex, follow' : 'index, follow';

  const assembled = baseLayout
    .split('{{HEADER}}')
    .join(renderHeader(meta.active))
    .split('{{FOOTER}}')
    .join(renderFooter())
    .split('{{BODY}}')
    .join(body);

  const withMeta = assembled
    .split('{{TITLE}}').join(esc(meta.title))
    .split('{{DESCRIPTION}}').join(esc(meta.description))
    .split('{{CANONICAL}}').join(esc(canonical))
    .split('{{OGIMAGE}}').join(esc(ogImage))
    .split('{{OGTYPE}}').join(esc(meta.ogType || 'website'))
    .split('{{SCHEMA}}').join(schemaFor(meta, canonical))
    .split('{{ROBOTS}}').join(robots)
    .split('{{BASE_HREF}}').join('')
    .split('{{ACTIVE}}').join(esc(meta.active || ''));

  let html = applyTokens(withMeta);

  if (file === '404.html') {
    html = html
      .replace(/href="index\.html"/g, 'href="/"')
      .replace(/(href|src)="assets\//g, '$1="/assets/')
      .replace(/href="([a-z0-9-]+\.html)"/g, 'href="/$1"');
  }

  html = html.replace(/[ \t]+$/gm, '');

  return { html, meta, canonical };
}

function cleanDist() {
  rmSync(join(root, 'dist'), { recursive: true, force: true });
}

function copyFileIntoDist(relative) {
  const source = join(root, relative);
  if (!existsSync(source)) return;
  cpSync(source, join(root, 'dist', relative), { recursive: true });
}

/* ------------------------------------------------------------------ */
/* Run                                                                 */
/* ------------------------------------------------------------------ */

cleanDist();
mkdirSync(join(root, 'dist'), { recursive: true });

const built = [];

for (const file of pageOrder) {
  const { html, meta, canonical } = buildPage(file);
  writeFileSync(join(root, file), html, 'utf8');
  writeFileSync(join(root, 'dist', file), html, 'utf8');
  built.push({ file, meta, canonical });
}

const sitemapPages = built.filter((p) => p.file !== '404.html');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPages
  .map(({ file, canonical }) => {
    const priority = file === 'index.html' ? '1.0' : file === 'privacy-policy.html' ? '0.3' : '0.8';
    return `  <url>
    <loc>${canonical}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`;
  })
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

writeFileSync(join(root, 'sitemap.xml'), sitemap, 'utf8');
writeFileSync(join(root, 'robots.txt'), robots, 'utf8');
writeFileSync(join(root, '.nojekyll'), '', 'utf8');
writeFileSync(join(root, 'dist', 'sitemap.xml'), sitemap, 'utf8');
writeFileSync(join(root, 'dist', 'robots.txt'), robots, 'utf8');
writeFileSync(join(root, 'dist', '.nojekyll'), '', 'utf8');

for (const relative of ['assets', 'data']) copyFileIntoDist(relative);

const assetFiles = readdirSync(join(root, 'dist', 'assets'), { recursive: true }).length;
console.log(`Built ${built.length} pages (root + dist). Assets: ${assetFiles} files.`);
console.log(`Sitemap: ${sitemapPages.length} URLs. Base: ${siteUrl}/`);
