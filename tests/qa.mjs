/**
 * End-to-end browser checks for the built site.
 *
 *   npm test                 # starts the preview server if needed, then runs
 *   PORT=5000 npm test       # use a different port
 *   PW_CHANNEL=chrome npm test
 *
 * Requires Playwright with a Chromium browser installed
 * (`npx playwright install chromium`) or Google Chrome on the machine.
 */
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const port = process.env.PORT || '4173';
const base = `http://localhost:${port}/`;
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

const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

async function reachable() {
  try {
    const response = await fetch(base, { signal: AbortSignal.timeout(1500) });
    return response.ok;
  } catch {
    return false;
  }
}

let server = null;
if (!(await reachable())) {
  server = spawn(process.execPath, ['scripts/serve.mjs', '--port', String(port)], {
    cwd: process.cwd(),
    stdio: 'ignore',
  });
  for (let attempt = 0; attempt < 50; attempt += 1) {
    await delay(200);
    if (await reachable()) break;
  }
  if (!(await reachable())) {
    console.error(`Could not start the preview server on port ${port}.`);
    server.kill();
    process.exit(1);
  }
}
process.on('exit', () => {
  if (server) server.kill();
});

async function launchBrowser() {
  const channels = process.env.PW_CHANNEL ? [process.env.PW_CHANNEL] : ['chrome', null];
  let lastError;
  for (const channel of channels) {
    try {
      return await chromium.launch({
        ...(channel ? { channel } : {}),
        headless: true,
        timeout: 30000,
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const browser = await launchBrowser();

async function newContext(options) {
  const context = await browser.newContext(options);
  context.setDefaultTimeout(15000);
  // Keep the suite offline-safe and fast: local CSS already defines the fallback stack.
  await context.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  return context;
}

async function newPage(context) {
  const page = await context.newPage();
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    if (/some\/deep\/missing-page/.test(page.url())) return;
    failures.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => failures.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(base)) failures.push(`request failed: ${request.url()}`);
  });
  return page;
}

async function settle(page) {
  // IntersectionObserver notifications are delivered during rendering steps;
  // requestAnimationFrame keeps those frames coming in headless Chrome.
  await page.evaluate(async () => {
    const items = [...document.querySelectorAll('[data-reveal]')];
    for (const item of items) {
      item.scrollIntoView({ block: 'center', behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await page.waitForTimeout(250);
}

/* Desktop pass */
const desktop = await newContext({ viewport: { width: 1440, height: 900 } });
for (const file of pages) {
  const page = await newPage(desktop);
  const response = await page.goto(base + file, { waitUntil: 'networkidle' });
  check(response && response.status() === 200, `${file}: HTTP ${response ? response.status() : 'none'}`);
  await settle(page);

  const h1 = await page.locator('h1').count();
  check(h1 === 1, `${file}: expected one h1, found ${h1}`);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 2, `${file}: horizontal overflow ${overflow}px`);

  const broken = await page.evaluate(() =>
    [...document.images]
      .filter((image) => image.getAttribute('src'))
      .filter((image) => image.complete && image.naturalWidth === 0)
      .map((image) => image.getAttribute('src'))
  );
  check(broken.length === 0, `${file}: broken images — ${broken.join(', ')}`);

  const visibleReveals = await page.evaluate(() => {
    const items = [...document.querySelectorAll('[data-reveal]')];
    return items.length - items.filter((item) => !item.classList.contains('is-revealed')).length;
  });
  const revealTotal = await page.locator('[data-reveal]').count();
  check(visibleReveals === revealTotal, `${file}: ${revealTotal - visibleReveals}/${revealTotal} reveal items not shown`);

  const title = await page.title();
  check(/SIAM/.test(title), `${file}: title does not mention SIAM — ${title}`);

  await page.close();
}

/* Navigation interactions */
{
  const page = await newPage(desktop);
  await page.goto(base + 'index.html', { waitUntil: 'networkidle' });

  const initialTheme = await page.getAttribute('html', 'data-theme');
  await page.locator('[data-theme-toggle]').click();
  check((await page.getAttribute('html', 'data-theme')) === (initialTheme === 'dark' ? 'light' : 'dark'), 'theme toggle did not switch theme');
  await page.locator('[data-theme-toggle]').click();
  check((await page.getAttribute('html', 'data-theme')) === initialTheme, 'theme toggle did not switch back');

  await page.locator('[data-dropdown-toggle]').click();
  await page.waitForTimeout(400);
  check(await page.locator('[data-dropdown-menu] a').first().isVisible(), 'More dropdown did not open');
  await page.keyboard.press('Escape');

  const navLinks = await page.locator('.primary-nav a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  for (const href of navLinks) {
    const response = await page.request.get(base + href);
    check(response.status() === 200, `nav link ${href}: HTTP ${response.status()}`);
  }

  await page.close();
}

/* Home dialogs */
{
  const page = await newPage(desktop);
  await page.goto(base + 'index.html', { waitUntil: 'networkidle' });

  await page.locator('[data-project-open]').first().click();
  const projectDialog = page.locator('#project-modal');
  check(await projectDialog.evaluate((element) => element.open), 'home: project dialog did not open');
  check((await page.locator('#project-modal [data-project-title]').textContent()).length > 2, 'home: project dialog title empty');
  await page.keyboard.press('Escape');

  await page.locator('[data-insight-open]').first().click();
  const insightDialog = page.locator('#insight-modal');
  check(await insightDialog.evaluate((element) => element.open), 'home: insight dialog did not open');
  const paragraphs = await page.locator('#insight-modal [data-insight-body] p').count();
  check(paragraphs >= 3, `home: only ${paragraphs} insight paragraphs`);
  await page.keyboard.press('Escape');

  await page.close();
}

/* Projects filter, search and dialog */
{
  const page = await newPage(desktop);
  await page.goto(base + 'projects.html', { waitUntil: 'networkidle' });
  await settle(page);

  const total = await page.locator('.project-card').count();
  check(total >= 15, `projects: only ${total} cards`);

  await page.locator('[data-filter="E-commerce"]').click();
  const visible = await page.locator('.project-card:not(.is-hidden)').count();
  const categories = await page.locator('.project-card:not(.is-hidden)').evaluateAll((cards) =>
    cards.map((card) => card.getAttribute('data-category'))
  );
  check(visible > 0, 'projects: category filter produced no results');
  check(categories.every((category) => category === 'E-commerce'), 'projects: category filter leaked other categories');

  await page.locator('[data-filter-search]').fill('knockbee');
  const searched = await page.locator('.project-card:not(.is-hidden)').count();
  check(searched > 0 && searched <= visible, 'projects: search did not narrow results');

  await page.locator('[data-filter-search]').fill('zzzz-no-match');
  check(await page.locator('[data-filter-empty]').isVisible(), 'projects: empty state not shown');

  await page.locator('[data-filter="all"]').click();
  await page.locator('[data-filter-search]').fill('');
  await page.locator('[data-project-open]').first().click();
  const dialog = page.locator('#project-modal');
  check(await dialog.evaluate((element) => element.open), 'projects: dialog did not open');
  check((await page.locator('[data-project-title]').textContent()).length > 2, 'projects: dialog title empty');
  await page.locator('#project-modal [data-modal-close]').first().click();
  check(!(await dialog.evaluate((element) => element.open)), 'projects: dialog did not close');
  await page.close();
}

/* Certificates dialog */
{
  const page = await newPage(desktop);
  await page.goto(base + 'certificates.html', { waitUntil: 'networkidle' });
  await page.locator('[data-certificate-open]').first().click();
  const dialog = page.locator('#certificate-modal');
  check(await dialog.evaluate((element) => element.open), 'certificates: dialog did not open');
  check((await page.locator('#certificate-modal [data-cert-title]').textContent()).length > 2, 'certificates: title empty');
  const href = await page.locator('#certificate-modal [data-cert-link]').getAttribute('href');
  check(/^https:\/\/www\.linkedin\.com\//.test(href), 'certificates: credential link missing');
  await page.keyboard.press('Escape');
  await page.close();
}

/* Field notes dialog */
{
  const page = await newPage(desktop);
  await page.goto(base + 'blog.html', { waitUntil: 'networkidle' });
  await page.locator('[data-insight-open]').first().click();
  const dialog = page.locator('#insight-modal');
  check(await dialog.evaluate((element) => element.open), 'blog: dialog did not open');
  const paragraphs = await page.locator('[data-insight-body] p').count();
  check(paragraphs >= 3, `blog: only ${paragraphs} body paragraphs`);
  await page.keyboard.press('Escape');
  await page.close();
}

/* Lightbox */
{
  const page = await newPage(desktop);
  await page.goto(base + 'portfolio.html', { waitUntil: 'networkidle' });
  await settle(page);
  await page.locator('[data-lightbox-src]').first().click();
  const lightbox = page.locator('#lightbox');
  check(await lightbox.evaluate((element) => element.open), 'portfolio: lightbox did not open');
  const firstSrc = await page.locator('[data-lightbox-image]').getAttribute('src');
  await page.locator('[data-lightbox-next]').click();
  const nextSrc = await page.locator('[data-lightbox-image]').getAttribute('src');
  check(firstSrc && nextSrc && firstSrc !== nextSrc, 'portfolio: lightbox next did not change image');
  await page.keyboard.press('Escape');
  await page.close();
}

/* 404 served for a deep path */
{
  const page = await newPage(desktop);
  const response = await page.goto(base + 'some/deep/missing-page', { waitUntil: 'networkidle' });
  check(response && response.status() === 404, `deep 404: expected 404, got ${response ? response.status() : 'none'}`);
  const cssApplied = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  check(/Manrope/.test(cssApplied), 'deep 404: stylesheet did not load');
  const sheets = await page.evaluate(() =>
    [...document.styleSheets].map((sheet) => sheet.href).filter(Boolean)
  );
  check(sheets.every((href) => !/\/some\/deep\//.test(href)), 'deep 404: assets resolved into the wrong path');
  const home = await page.getAttribute('.brand', 'href');
  check(home === '/', `deep 404: home link is ${home}`);
  await page.close();
}

/* Mobile pass */
const mobile = await newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
for (const file of pages) {
  const page = await newPage(mobile);
  await page.goto(base + file, { waitUntil: 'networkidle' });
  await settle(page);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 2, `mobile ${file}: horizontal overflow ${overflow}px`);

  const toggleVisible = await page.locator('[data-nav-toggle]').isVisible();
  check(toggleVisible, `mobile ${file}: nav toggle not visible`);

  await page.close();
}

{
  const page = await newPage(mobile);
  await page.goto(base + 'index.html', { waitUntil: 'networkidle' });
  await page.locator('[data-nav-toggle]').click();
  check(await page.locator('[data-mobile-nav]').evaluate((element) => element.classList.contains('is-open')), 'mobile: menu did not open');
  check((await page.getAttribute('[data-nav-toggle]', 'aria-expanded')) === 'true', 'mobile: aria-expanded not set');
  await page.locator('[data-mobile-nav] a[href="about.html"]').click();
  await page.waitForLoadState('networkidle');
  check(page.url().endsWith('/about.html'), `mobile: menu link did not navigate — ${page.url()}`);
  await page.close();
}

await browser.close();

if (server) {
  server.kill();
  server = null;
}

if (failures.length) {
  console.log(`\n${failures.length} failure(s):`);
  failures.forEach((failure) => console.log(`  ✗ ${failure}`));
  process.exit(1);
}

console.log(`✓ ${pages.length} desktop pages, ${pages.length} mobile pages and interactive features verified.`);
