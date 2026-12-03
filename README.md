# Collectif NoFakeMed — Static Website (`nfm.cognidamesh.org`)

Bilingual (French / English) static website for **Collectif NoFakeMed**, generated from clean Markdown content files without third-party trackers, cookies, or CMS runtime dependencies, and natively accessible to AI agents.

## Structure

- `content/fr/` — French Markdown sources (home, 23 FakeDex entries + methodology, 9 op-eds & perinatal briefs, news/projects, association bylaws & privacy policy).
- `content/en/` — 1:1 English Markdown mirror of every page and entry.
- `agent.md` — Root AI agent orientation guide published at `/agent.md` (and `/agents.md`).
- `skills/` — Downloadable Agent Skills (`SKILL.md`) for evidence-based FakeMed lookup and debunking:
  - `skills/nofakemed-fakedex-lookup/SKILL.md`
  - `skills/nofakemed-debunk/SKILL.md`
  - `skills/nofakemed-perinatal-check/SKILL.md`
- `src/style.css`, `src/app.js`, `src/assets/` — Static theme, accessible navigation, FakeDex instant filter, AI prompt copy, optional WebMCP tools, and SVG emblems.
- `build.mjs` — Static site generator (Node.js 22+, `gray-matter`, `marked`) outputting HTML, raw `<route>index.md`, `/llms.txt`, `/api/fakedex.json`, and `/skills/` to `dist/`.
- `scripts/check.mjs` — Automated verification of JS syntax, FR/EN parity, Markdown hygiene, AI endpoints, and zero broken internal links in `dist/`.
- `.github/workflows/pages.yml` — GitHub Actions workflow deploying `dist/` to GitHub Pages.

## AI Agent Entry Points

- `https://nfm.cognidamesh.org/agent.md` (alias `/agents.md`)
- `https://nfm.cognidamesh.org/llms.txt`
- `https://nfm.cognidamesh.org/api/fakedex.json`
- `https://nfm.cognidamesh.org/skills/index.json` and `https://nfm.cognidamesh.org/skills/<name>/SKILL.md`
- Raw Markdown for any page at `https://nfm.cognidamesh.org/<route>index.md`

## Commands

```bash
npm ci
npm run build
npm run check
npm run preview   # serves dist/ locally on http://localhost:8080
```

## Custom Domain (`nfm.cognidamesh.org`)

The build writes `dist/CNAME` with `nfm.cognidamesh.org` and deploys via `.github/workflows/pages.yml` to `https://nfm.cognidamesh.org/`.
