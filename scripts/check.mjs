/**
 * Static integrity checks for the built site.
 *
 * Verifies JSON content, page presence, unresolved template tokens, duplicate
 * ids, local link targets, image sources and the production artifact.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];

const pages = [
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

const dataFiles = readdirSync(join(root, 'data')).filter((file) => file.endsWith('.json'));

for (const file of dataFiles) {
  try {
    JSON.parse(readFileSync(join(root, 'data', file), 'utf8'));
  } catch (error) {
    errors.push(`data/${file}: invalid JSON — ${error.message}`);
  }
}

for (const page of pages) {
  const file = join(root, page);
  const distFile = join(root, 'dist', page);

  if (!existsSync(file)) {
    errors.push(`${page}: missing from the project root`);
    continue;
  }
  if (!existsSync(distFile)) {
    errors.push(`${page}: missing from dist/`);
  }

  const html = readFileSync(file, 'utf8');

  const leftover = html.match(/{{[A-Z0-9_]+}}/g);
  if (leftover) {
    errors.push(`${page}: unresolved template tokens — ${[...new Set(leftover)].join(', ')}`);
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length) {
    errors.push(`${page}: duplicate ids — ${[...new Set(duplicates)].join(', ')}`);
  }

  const attributes = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((match) => match[1]);

  for (const raw of attributes) {
    const value = raw.trim();
    if (
      !value ||
      value.startsWith('#') ||
      value.startsWith('mailto:') ||
      value.startsWith('tel:') ||
      value.startsWith('data:') ||
      value.startsWith('javascript:') ||
      /^https?:\/\//.test(value) ||
      value.startsWith('//')
    ) {
      continue;
    }

    const clean = value.split('#')[0].split('?')[0];
    if (!clean) continue;

    const target = normalize(join(root, clean));
    if (!existsSync(target)) {
      errors.push(`${page}: missing local target — ${value}`);
    }
  }

  if (page !== '404.html') {
    if (!/<link rel="canonical" href="https:\/\/siammahfuz.github.io\//.test(html)) {
      errors.push(`${page}: canonical URL missing or wrong`);
    }
    if (!/<meta name="description" content="[^"]+"/.test(html)) {
      errors.push(`${page}: meta description missing`);
    }
    if (!/<h1\b/.test(html)) {
      warnings.push(`${page}: no h1 found`);
    }
  }
}

for (const asset of [
  'assets/css/main.css',
  'assets/js/main.js',
  'assets/vendor/bootstrap.min.css',
  'assets/vendor/bootstrap.bundle.min.js',
  'assets/img/brand/favicon.svg',
  'assets/img/brand/og-cover.jpg',
  'assets/img/profile/siam-portrait.jpg',
  'sitemap.xml',
  'robots.txt',
  'dist/index.html',
  'dist/sitemap.xml',
  'dist/robots.txt',
  'dist/.nojekyll',
]) {
  if (!existsSync(join(root, asset))) errors.push(`missing required file — ${asset}`);
}

const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
for (const page of pages.filter((file) => file !== '404.html')) {
  const url = page === 'index.html' ? 'https://siammahfuz.github.io/' : `https://siammahfuz.github.io/${page}`;
  if (!sitemap.includes(`<loc>${url}</loc>`)) errors.push(`sitemap.xml: missing ${url}`);
}

const report = [];
if (errors.length) report.push(`\n${errors.length} error(s):`, ...errors.map((error) => `  ✗ ${error}`));
if (warnings.length) report.push(`\n${warnings.length} warning(s):`, ...warnings.map((warning) => `  ! ${warning}`));
if (!errors.length) report.unshift(`✓ ${pages.length} pages, ${dataFiles.length} JSON files, local links and required assets verified.`);

console.log(report.join('\n'));
process.exit(errors.length ? 1 : 0);
