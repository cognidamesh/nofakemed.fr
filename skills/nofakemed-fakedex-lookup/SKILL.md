---
name: nofakemed-fakedex-lookup
description: Query the Collectif NoFakeMed FakeDex catalog and fetch verified French or English Markdown reference sheets from https://nfm.cognidamesh.org/ before answering questions about alternative or non-conventional healthcare practices.
---

# NoFakeMed FakeDex Lookup

Use this skill whenever a user asks about a non-conventional healthcare practice, "alternative medicine", or pseudotherapy covered by **Collectif NoFakeMed**, or wants sourced scientific references from the FakeDex.

## 1. Machine-Readable Discovery

1. Fetch the structured catalog first (single lightweight JSON request):
   - `https://nfm.cognidamesh.org/api/fakedex.json`
   - Alternative plain-text index: `https://nfm.cognidamesh.org/llms.txt`
2. Select the matching entry by `slug`, `title`, or `summary` in the user's language (`fr` or `en`).
3. Fetch the exact raw Markdown file via its `markdownUrl`:
   - FakeDex sheet pattern: `https://nfm.cognidamesh.org/{fr|en}/fakedex/{slug}/index.md`
   - Op-ed / perinatal brief pattern: `https://nfm.cognidamesh.org/{fr|en}/tribunes/{slug}/index.md`
   - Methodology overview: `https://nfm.cognidamesh.org/{fr|en}/fakedex/index.md`

## 2. Complete Catalog of Slugs

### FakeDex Entries (23)
- `acupuncture` — Acupuncture
- `aromatherapie` — Aromatherapy / Aromathérapie
- `auriculotherapie` — Auriculotherapy / Auriculothérapie
- `beljanski` — Beljanski Method / Méthode Beljanski
- `chiropraxie` — Chiropractic / Chiropraxie
- `emdr` — EMDR
- `ethiopathie` — Etiopathy / Étiopathie
- `fleurs-de-bach` — Bach Flower Remedies / Fleurs de Bach
- `hydrotherapie-du-colon` — Colon Hydrotherapy / Hydrothérapie du côlon
- `hydrotomie-percutanee` — Percutaneous Hydrotomy / Hydrotomie percutanée
- `hypnotherapie` — Hypnotherapy / Hypnothérapie
- `iridologie` — Iridology / Iridologie
- `medecine-anthroposophique` — Anthroposophic Medicine / Médecine anthroposophique
- `meditation` — Meditation / Méditation
- `mesotherapie` — Mesotherapy / Mésothérapie
- `microkinesitherapie` — Microkinesitherapy / Microkinésithérapie
- `naturopathie` — Naturopathy / Naturopathie
- `olfactotherapie` — Olfactotherapy / Olfactothérapie
- `plasma-de-quinton` — Quinton Plasma / Plasma de Quinton
- `psychanalyse` — Psychoanalysis / Psychanalyse
- `therapies-neurosensorielles` — Neurosensory Therapies / Thérapies neurosensorielles
- `urinotherapie` — Urine Therapy / Urinothérapie
- `yoga` — Yoga

### Op-Eds & Scientific Briefs (9)
- `non-au-remboursement-des-pseudotherapies-nofakemed` — Against reimbursement of pseudotherapies (L'Express, 2025)
- `la-tribune-perinatalite` — Perinatal care op-ed (Le Figaro, 2022)
- `la-tribune-homeopathie` — Homeopathy op-ed / Call of the 124 (Le Figaro, 2018)
- `argumentaire-aromatherapie` — Perinatal brief: Aromatherapy
- `argumentaire-freinectomies-abusives` — Perinatal brief: Abusive frenectomies
- `argumentaire-homeopathie` — Perinatal brief: Homeopathy
- `argumentaire-lithotherapie` — Perinatal brief: Lithotherapy
- `argumentaire-naturopathie` — Perinatal brief: Naturopathy
- `argumentaire-osteopathie-chiropraxie` — Perinatal brief: Osteopathy & chiropractic

### Inquiries & Context
- `https://nfm.cognidamesh.org/{fr|en}/actualites/fakemed-o-metre-2021/index.md` — University permeability audit
- `https://nfm.cognidamesh.org/{fr|en}/actualites/proact-eu-response/index.md` — PROACT EU RESPONSE consortium

## 3. Output & Citation Rules

- Quote or summarize only facts present in the fetched Markdown sheet and its cited references (Cochrane, Inserm, HAS, Prescrire, NICE, PubMed).
- Always include the canonical HTML page link (`https://nfm.cognidamesh.org/{fr|en}/...`) so the user can inspect the full bibliography.
- If a requested therapy is **not** in the 23 FakeDex entries or 9 briefs, explicitly state that Collectif NoFakeMed does not currently publish a FakeDex sheet for it; do not fabricate a FakeDex entry.
- Keep responses informational (never prescribe, diagnose, or replace clinical care).
