# Collectif NoFakeMed — Static Website (`nfm.cognidamesh.org`)

Bilingual (French / English) static website for **Collectif NoFakeMed**, generated from clean Markdown content files without third-party trackers, cookies, or CMS runtime dependencies.

## Structure

- `content/fr/` — French Markdown sources (home, 23 FakeDex entries + methodology, 9 op-eds & perinatal briefs, news/projects, association bylaws & privacy policy).
- `content/en/` — 1:1 English Markdown mirror of every page and entry.
- `src/style.css`, `src/app.js`, `src/assets/` — Static theme, accessible navigation, client-side FakeDex instant filter, and SVG emblems.
- `build.mjs` — Static site generator (Node.js 22+, `gray-matter`, `marked`) outputting to `dist/`.
- `scripts/check.mjs` — Automated verification of JS syntax, FR/EN file parity, Markdown hygiene, and zero broken internal links in `dist/`.
- `.github/workflows/pages.yml` — GitHub Actions workflow deploying `dist/` to GitHub Pages.

## Commands

```bash
npm ci
npm run build
npm run check
npm run preview   # serves dist/ locally on http://localhost:8080
```

## Custom Domain (`nfm.cognidamesh.org`)

The build writes `dist/CNAME` with `nfm.cognidamesh.org`.
To publish live on GitHub Pages:

1. Ensure the GitHub repository Pages settings use **GitHub Actions** (`build_type: workflow`) and custom domain `nfm.cognidamesh.org` (public repository required on GitHub Free plan).
2. Configure OVH DNS for `cognidamesh.org` with:
   - `nfm` `CNAME` → `cognidamesh.github.io.`
3. Once DNS propagates, enforce HTTPS in GitHub Pages settings.
