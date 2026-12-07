# GitHub Pages Deployment

This project deploys a **pre-built static artifact** (`dist/`) through GitHub Actions. Raw source files are not served by Pages.

- **Repository:** `siammahfuz/siammahfuz.github.io`
- **Production URL:** <https://siammahfuz.github.io/>
- **Artifact directory:** `dist/`
- **Workflow:** `.github/workflows/deploy.yml`

Because the repository is a **user site** (`<username>.github.io`), the site is served from the domain root. All asset paths are relative, so the same build also works from a WAMP subdirectory such as `http://localhost/siam-portfolio/`.

---

## 1. One-time repository setup

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Confirm the default branch is `main`.
5. If a custom domain is not being used, leave the custom domain field empty and keep **Enforce HTTPS** enabled.

No `gh-pages` branch and no manual artifact upload are required.

---

## 2. How the workflow runs

On every push to `main` (and on manual dispatch), `.github/workflows/deploy.yml`:

1. Checks out the repository.
2. Installs Node.js 20.
3. Runs `npm run build` — generates all 16 pages into the root and `dist/`, plus `sitemap.xml`, `robots.txt` and `.nojekyll`.
4. Runs `node scripts/check.mjs` — validates JSON, page presence, local links, images, metadata, sitemap entries and the `dist/` copy.
5. Configures Pages.
6. Uploads `dist/` as the Pages artifact.
7. Deploys it with `actions/deploy-pages`.

If the check fails, deployment stops before publishing.

### Permissions

The workflow requests:

```yaml
permissions:
  contents: read
  pages: write
  id-token: write
```

These are the minimum permissions required by `actions/deploy-pages@v4`.

### Concurrency

```yaml
concurrency:
  group: pages
  cancel-in-progress: true
```

A newer push cancels an in-progress deployment so the site always reflects the latest `main`.

---

## 3. Deploying a change

```bash
# 1. Edit content or pages
# 2. Build and verify locally
npm run build
npm run check
npm run preview        # http://localhost:4173

# 3. Commit and push
git add .
git commit -m "Update selected work"
git push origin main
```

Then watch **Actions → Deploy static portfolio to GitHub Pages**. The deploy job prints the published URL.

### Manual deploy

Open **Actions → Deploy static portfolio to GitHub Pages → Run workflow → Run workflow**. This uses the current `main` without requiring an empty commit.

---

## 4. What gets published

`dist/` contains:

```text
dist/
├── index.html
├── about.html
├── … all 16 pages …
├── 404.html
├── assets/
│   ├── css/
│   ├── js/
│   ├── img/
│   └── vendor/
├── data/                 (JSON copies, useful for inspection)
├── sitemap.xml
├── robots.txt
└── .nojekyll
```

`dist/` is intentionally listed in `.gitignore`: CI rebuilds it from source on every deploy. The generated HTML at the repository root is committed so WAMP preview and GitHub browsing show the current site.

### Why `.nojekyll`

GitHub Pages otherwise runs Jekyll, which can ignore files or directories beginning with an underscore and adds unnecessary processing. `.nojekyll` disables that behaviour.

---

## 5. Verifying production

After deployment:

1. Open <https://siammahfuz.github.io/>.
2. Hard-refresh (`Ctrl+F5`) to bypass cache.
3. Check:
   - home page hero and portrait load;
   - navigation reaches all pages;
   - a project dialog opens;
   - portfolio/lightbox works;
   - theme toggle survives a reload;
   - `https://siammahfuz.github.io/sitemap.xml` resolves;
   - `https://siammahfuz.github.io/robots.txt` resolves;
   - a deliberately wrong URL shows the custom 404.
4. In browser devtools, confirm no 404s in the Network panel.

---

## 6. Troubleshooting

### The site shows the old page

- Check the latest Actions run completed successfully.
- Hard-refresh; GitHub Pages caches aggressively.
- Confirm the push landed on `main`, not a feature branch.
- Wait a minute: first deployments can take longer while the certificate is issued.

### Deployment fails at “Configure GitHub Pages”

- **Settings → Pages → Source** must be **GitHub Actions**.
- Confirm the repository is public, or that the account’s plan supports Pages for private repositories.
- Re-run the workflow after changing the setting.

### Deployment fails at `node scripts/check.mjs`

Run the same command locally and fix the reported error. Typical causes:

- a JSON file with a trailing comma;
- a link or image path pointing to a file that does not exist;
- a page removed from `src/pages/` but still listed in `scripts/build.mjs`;
- another page added without updating the `pageOrder` array.

### CSS, JS or images missing in production

- All paths must stay relative (`assets/…`), not start with `/`.
- Confirm the file is present in `dist/assets/` after a local build.
- Remember `dist/` is generated; editing `dist/` directly is overwritten on the next build.

### 404 page not used

GitHub Pages serves `404.html` from the artifact root for unknown paths. Confirm `dist/404.html` exists and that the Pages artifact was uploaded from `dist`, not from the repository root.

### Custom domain later

If a domain is added:

1. Add it under **Settings → Pages → Custom domain**.
2. Create the DNS records GitHub specifies.
3. Update `profile.seo.siteUrl` in `data/profile.json`.
4. Rebuild so canonical URLs, Open Graph URLs and `sitemap.xml` use the new domain.
5. Add a `CNAME` file to the artifact root if the domain is managed manually.

---

## 7. Rollback

### Fast rollback

1. Revert the offending commit on `main`.
2. Push the revert; the workflow republishes the previous content.

### Deployment history

GitHub keeps environment deployment history under **Settings → Environments → github-pages**. A previous successful deployment can be inspected there, though re-running the workflow is the most reliable rollback path.

### Source rollback

The pre-rebuild source remains on `backup/pre-premium-rebuild` and in `legacy/`. Do not delete either until the new site has been live and reviewed for a reasonable period.

---

## 8. Local production test

Always test the exact artifact before pushing:

```bash
npm run preview
```

This rebuilds the site and serves `dist/` at <http://localhost:4173/>. If a link works locally from `dist/`, it will normally work on Pages.
