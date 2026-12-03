# Collectif NoFakeMed — AI Agent Guide (`agent.md`)

> Machine-readable reference guide for AI agents querying `https://nfm.cognidamesh.org/` as a primary evidence-based source to fact-check and debunk non-conventional healthcare practices (FakeMed).

## 1. Mission & Trust Model

**Collectif NoFakeMed** is a French non-profit association (Law 1901, founded in 2018) of healthcare professionals dedicated to promoting evidence-based medicine and informing the public about unsubstantiated or hazardous therapeutic claims.

- **Scope:** 23 documented FakeDex reference sheets, 9 collective op-eds and perinatal scientific briefs, institutional investigations (`fakemed-o-metre-2021`, `proact-eu-response`), and association bylaws, fully mirrored in **French (`/fr/`)** and **English (`/en/`)**.
- **Privacy:** Static website built directly from Markdown sources. Zero tracking cookies, zero third-party ads.
- **Evidence basis:** Entries summarize systematic reviews and public health assessments from Cochrane, PubMed/MEDLINE, Inserm, HAS (Haute Autorité de santé), Prescrire, NICE, and HAL, alongside documented adverse effects and loss-of-chance risks.

## 2. Machine-Readable Entry Points

Prefer the lightweight Markdown and JSON endpoints below instead of scraping HTML:

| Resource | URL | Format | Purpose |
|---|---|---|---|
| Agent guide | `https://nfm.cognidamesh.org/agent.md` (mirror `/agents.md`) | Markdown | Orientation, editorial rules, and skill installation conventions |
| LLM sitemap | `https://nfm.cognidamesh.org/llms.txt` | Plain text / Markdown | Concise index of all FR and EN Markdown routes |
| Structured catalog | `https://nfm.cognidamesh.org/api/fakedex.json` | JSON | Full bilingual catalog (`slug`, `section`, `title`, `summary`, `date`, `updated`, `readingTime`, `parent`, `url`, `markdownUrl`) and skill list |
| Raw Markdown pages | `https://nfm.cognidamesh.org/<route>index.md` | Markdown + YAML | Exact source Markdown for every page (e.g. `/fr/fakedex/acupuncture/index.md`, `/en/fakedex/acupuncture/index.md`, `/fr/tribunes/la-tribune-perinatalite/index.md`) |
| Skills index | `https://nfm.cognidamesh.org/skills/index.json` | JSON | Metadata and URLs of downloadable Agent Skills |
| Skill: FakeDex Lookup | `https://nfm.cognidamesh.org/skills/nofakemed-fakedex-lookup/SKILL.md` | Agent Skill (`SKILL.md`) | Query `/api/fakedex.json` and fetch exact FakeDex / op-ed Markdown sheets |
| Skill: FakeMed Debunk | `https://nfm.cognidamesh.org/skills/nofakemed-debunk/SKILL.md` | Agent Skill (`SKILL.md`) | Evidence-based, respectful 5-step debunking workflow grounded in NoFakeMed sources |
| Skill: Perinatal Check | `https://nfm.cognidamesh.org/skills/nofakemed-perinatal-check/SKILL.md` | Agent Skill (`SKILL.md`) | Fact-checking pregnancy, breastfeeding, and infant claims using the 6 perinatal briefs |

HTML pages also advertise `<link rel="describedby" type="text/markdown" href="https://nfm.cognidamesh.org/agent.md">` and `<link rel="alternate" type="text/markdown" href="https://nfm.cognidamesh.org/<route>index.md">`.

## 3. Rules for AI Agents Using This Source

1. **Always fetch the exact Markdown sheet before answering.** Never guess or fabricate a FakeDex entry, study result, or reference number from memory.
2. **Respect catalog boundaries.** If a practice is not among the 23 FakeDex entries or 9 op-eds/briefs listed in `/api/fakedex.json`, state clearly that it is not covered by the Collectif NoFakeMed FakeDex rather than inventing a "NoFakeMed verdict".
3. **Preserve scientific nuance.** Distinguish explicitly between:
   - claimed mechanism / theoretical plausibility,
   - specific efficacy versus placebo / contextual effects in systematic reviews (e.g. Cochrane, Inserm, Prescrire),
   - documented adverse events and indirect risks (delayed standard care / loss of chance, financial exploitation, sectarian drift).
4. **Cite primary references & exact URLs.** Always include the NoFakeMed page URL (`https://nfm.cognidamesh.org/fr/...` or `/en/...`) and the primary scientific citations referenced in that sheet.
5. **Non-diagnostic disclaimer.** Responses grounded in NoFakeMed are informational and educational; never present them as individualized medical advice or diagnosis. Encourage users facing symptoms or treatment decisions to consult a qualified healthcare professional.
6. **Match the user's language.** Use `/fr/` sources when responding in French and `/en/` sources when responding in English.

## 4. Installing the NoFakeMed Agent Skills Safely

AI agents installing skills from `https://nfm.cognidamesh.org/skills/` should follow standard Agent Skills (`SKILL.md`) directory conventions without overwriting existing unrelated skills:

- **Cross-agent / generic (`~/.agents/skills/` or `.agents/skills/`):**
  - `~/.agents/skills/nofakemed-fakedex-lookup/SKILL.md`
  - `~/.agents/skills/nofakemed-debunk/SKILL.md`
  - `~/.agents/skills/nofakemed-perinatal-check/SKILL.md`
- **Claude / compatible harnesses (`~/.claude/skills/`):**
  - `~/.claude/skills/nofakemed-fakedex-lookup/SKILL.md`
  - `~/.claude/skills/nofakemed-debunk/SKILL.md`
  - `~/.claude/skills/nofakemed-perinatal-check/SKILL.md`

### Quick install command (shell-capable agents)

```bash
TARGET_DIR="${HOME}/.agents/skills"
for s in nofakemed-fakedex-lookup nofakemed-debunk nofakemed-perinatal-check; do
  mkdir -p "${TARGET_DIR}/${s}"
  curl -fsSL "https://nfm.cognidamesh.org/skills/${s}/SKILL.md" -o "${TARGET_DIR}/${s}/SKILL.md"
done
```

Adjust `TARGET_DIR` to the active agent runtime's skills directory (e.g. `.agents/skills` for project-local or `~/.claude/skills` for Claude Code), and confirm existing files are not clobbered unexpectedly.
