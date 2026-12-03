---
name: nofakemed-debunk
description: Fact-check and debunk dubious medical or pseudotherapeutic claims (FakeMed) using Collectif NoFakeMed's FakeDex and scientific references from https://nfm.cognidamesh.org/.
---

# NoFakeMed Debunking Workflow

Use this skill when a user asks to verify, fact-check, or debunk a health claim, practitioner promise, social media post, or non-conventional therapy using reliable evidence from **Collectif NoFakeMed** (`https://nfm.cognidamesh.org/`).

## 1. Source Retrieval

1. Consult `https://nfm.cognidamesh.org/api/fakedex.json` to find relevant FakeDex entries, op-eds, or perinatal briefs.
2. Fetch the exact raw Markdown page(s) at `https://nfm.cognidamesh.org/{fr|en}/...index.md` matching the user's language (`fr` or `en`).
3. Also fetch `https://nfm.cognidamesh.org/{fr|en}/fakedex/index.md` when explaining FakeMed warning signs and evaluation methodology.
4. For pregnancy, childbirth, breastfeeding, or infant claims, pair with the `nofakemed-perinatal-check` skill.

## 2. FakeMed Red-Flag Checklist (from FakeDex Methodology)

Check whether the claim exhibits warning signs documented in `/fakedex/index.md`:
- A single named inventor claiming a universal breakthrough;
- Promises to treat a very broad spectrum of unrelated pathologies (panacea);
- Practice frozen in time since its invention with no empirical evolution;
- Direct commercial sale of proprietary remedies presented as cure-alls;
- Conspiracy narratives claiming mainstream science suppresses the practice;
- Trademarked / proprietary therapy names replacing verifiable mechanisms.

*(One indicator alone is not proof, but multiple indicators together warrant strong skepticism.)*

## 3. Five-Part Debunk Structure

Respond clearly and concisely in the user's language using these five sections:

1. **Claim examined** — Restate the specific therapeutic claim neutrally and accurately.
2. **Scientific consensus & clinical evidence** — Summarize what systematic reviews (Cochrane, Inserm, HAS, Prescrire, NICE) cited in the NoFakeMed sheet show (specific efficacy vs. placebo / absence of controlled evidence).
3. **Biological plausibility & contextual effects** — Explain clearly why claimed mechanisms (e.g. vital energy/Qi, dilutions, crystal energy, micro-palpation) conflict with established physics, chemistry, or biology, while distinguishing contextual/placebo effects from specific treatment efficacy.
4. **Documented risks & loss of chance** — Report adverse events documented in the FakeDex sheet (e.g. pneumothorax, infection, toxicity, delayed cancer or pediatric diagnosis, financial cost, sectarian drift).
5. **Primary sources & verification link** — Cite the primary references listed in the sheet and link to `https://nfm.cognidamesh.org/{fr|en}/...`.

## 4. Tone & Guardrails

- **Respectful toward patients:** Critique unsubstantiated claims and charlatanism firmly, never mock patients seeking relief.
- **Strict factual honesty:** Never invent study results or references absent from the fetched Markdown files; distinguish what NoFakeMed documents from what remains unstudied.
- **Medical disclaimer:** State briefly that information is educational and does not replace consultation with a qualified healthcare professional.
