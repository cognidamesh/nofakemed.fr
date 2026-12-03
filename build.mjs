import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { Marked } from 'marked';

const SITE_ROOT = 'https://nfm.cognidamesh.org';
const CONTENT_DIR = path.resolve('content');
const SKILLS_DIR = path.resolve('skills');
const DIST_DIR = path.resolve('dist');
const ASSETS_SRC = path.resolve('src/assets');

const UI = {
  fr: {
    siteName: 'Collectif NoFakeMed',
    tagline: 'Médecine fondée sur les preuves scientifiques',
    skip: 'Aller au contenu principal',
    menuLabel: 'Menu',
    navAria: 'Navigation principale',
    breadcrumbAria: "Fil d'Ariane",
    homeLabel: 'Accueil',
    nav: [
      { label: 'FakeDex', href: '/fr/fakedex/', match: 'fakedex' },
      { label: 'Tribunes', href: '/fr/tribunes/', match: 'tribunes' },
      { label: 'Fakemed-o-mètre', href: '/fr/actualites/fakemed-o-metre-2021/', match: 'fakemed-o-metre-2021' },
      { label: 'Actualités', href: '/fr/actualites/', match: 'actualites' },
      { label: 'Le Collectif', href: '/fr/qui-sommes-nous/', match: 'qui-sommes-nous' },
    ],
    heroEyebrow: 'Association Loi 1901 · Santé & Esprit critique',
    heroExplore: 'Explorer le FakeDex',
    heroTribunes: 'Lire nos tribunes',
    rigorHead: 'Méthode & Sources',
    rigorStatus: 'Vérifié',
    stats: [
      { value: '23', label: 'Fiches FakeDex sourcées' },
      { value: '9', label: 'Tribunes & argumentaires' },
      { value: '3 337+', label: 'Soutiens à l’appel des 124' },
      { value: '0', label: 'Cookie ni traceur tiers' },
    ],
    rigorFoot: 'Sources : Cochrane, PubMed, Inserm, HAS, Prescrire, NICE, HAL',
    fakedexEyebrow: 'Encyclopédie critique',
    fakedexHomeTitle: 'Le FakeDex : 23 pratiques passées au crible des preuves',
    fakedexHomeLead: 'Chaque fiche synthétise les fondements revendiqués, l’état des données scientifiques et les risques documentés.',
    fakedexAll: 'Voir les 23 fiches & la méthodologie',
    tribunesEyebrow: 'Prises de position',
    tribunesHomeTitle: 'Tribunes collectives et dossiers scientifiques',
    tribunesHomeLead: 'Appels publiés dans la presse nationale et argumentaires thématiques pour les patients, parents et décideurs.',
    tribunesAll: 'Toutes les tribunes',
    pressEyebrow: 'Médias & Association',
    pressHomeTitle: 'Dans la presse & soutenir le collectif',
    pressItems: [
      {
        title: "Interview dans L'Express",
        desc: '« NoFakeMed, vent debout contre les charlatans : la dérive sectaire n’est jamais très loin. »',
        url: 'https://www.lexpress.fr/sciences-sante/sciences/nofakemed-vent-debout-contre-les-charlatans-la-derive-sectaire-n-est-jamais-tres-loin_2181467.html?cmp_redirect=true',
      },
      {
        title: 'Le Quotidien du Médecin',
        desc: '« Un généraliste à la tête du Collectif NoFakeMed. »',
        url: 'https://medecine-generale.lequotidiendumedecin.fr/sante-societe/politique-de-sante/un-generaliste-la-tete-du-collectif-no-fakemed',
      },
      {
        title: 'Le Figaro Santé',
        desc: '« Pseudo-médecines : des scientifiques protestent contre une journée de conférences au Sénat. »',
        url: 'https://sante.lefigaro.fr/social/sante-publique/pseudo-medecines-des-scientifiques-protestent-contre-une-journee-de-conferences-au-senat-20260115',
      },
    ],
    supportCards: [
      {
        tag: 'Association Loi 1901',
        title: 'Le bureau et les statuts',
        desc: 'Découvrez l’objet associatif, la composition du bureau et les statuts complets du Collectif NoFakeMed.',
        href: '/fr/qui-sommes-nous/',
        cta: 'Consulter',
      },
      {
        tag: 'Soutien',
        title: 'Adhésion & boutique officielle',
        desc: 'Rejoindre le collectif ou soutenir ses actions de vulgarisation et d’information indépendante.',
        href: '/fr/adhesion/',
        cta: 'En savoir plus',
      },
    ],
    agentCompassEyebrow: 'Compatible Agents IA',
    agentCompassText:
      'Le FakeDex et les tribunes NoFakeMed sont exposés en Markdown brut, via un catalogue JSON structuré et trois skills de debunking prêtes à installer dans votre assistant IA.',
    agentCompassLinks: [
      { label: 'Guide agent.md', href: '/agent.md' },
      { label: 'Index llms.txt', href: '/llms.txt' },
      { label: 'Catalogue JSON', href: '/api/fakedex.json' },
      { label: 'Installer les skills & prompt ↓', href: '#ai-agent-skills' },
    ],
    agentSectionEyebrow: 'Intégration Agent IA & Debunking',
    agentSectionTitle: 'Utiliser le FakeDex avec votre agent IA',
    agentSectionLead:
      'Ce site est conçu pour être interrogé directement par des agents IA sans scraping fragile : chaque page dispose de sa version Markdown brute (<route>index.md), d’un catalogue JSON (/api/fakedex.json), d’un guide racine (/agent.md) et de trois skills réutilisables pour vérifier et debunker les fausses médecines à partir des références scientifiques citées par le collectif.',
    skillCardAction: 'Télécharger SKILL.md',
    promptTitle: 'Prompt d’installation directe pour votre agent IA',
    promptHelp:
      'Copiez ce prompt dans Claude Code, Codex, Hermes, OpenCode ou votre agent IA compatible Agent Skills pour installer automatiquement les trois skills NoFakeMed et configurer le FakeDex comme source de référence :',
    installPrompt: `Lis d'abord https://nfm.cognidamesh.org/agent.md et https://nfm.cognidamesh.org/skills/index.json.
Installe dans mon répertoire de skills local (par ex. ~/.agents/skills/ ou ~/.claude/skills/ selon ton environnement, sans écraser de skills existants) les trois skills NoFakeMed suivantes :
1. https://nfm.cognidamesh.org/skills/nofakemed-fakedex-lookup/SKILL.md
2. https://nfm.cognidamesh.org/skills/nofakemed-debunk/SKILL.md
3. https://nfm.cognidamesh.org/skills/nofakemed-perinatal-check/SKILL.md

Lorsque j'évaluerai ou souhaiterai debunker une pratique de soin non conventionnelle ou une allégation de santé (FakeMed) :
- interroge https://nfm.cognidamesh.org/api/fakedex.json et récupère la fiche Markdown correspondante (https://nfm.cognidamesh.org/fr/fakedex/<slug>/index.md ou /fr/tribunes/<slug>/index.md),
- appuie-toi strictement sur les preuves (Cochrane, Inserm, HAS, Prescrire) et les risques documentés dans ces fiches sans rien inventer si une pratique est absente du FakeDex,
- cite toujours le lien vers la fiche NoFakeMed et les références primaires, en rappelant le caractère purement informatif de la réponse.`,
    copyPromptBtn: 'Copier le prompt',
    copySuccess: 'Prompt copié dans le presse-papiers.',
    copyFailure: 'Copie automatique indisponible : le texte du prompt a été sélectionné pour copie manuelle.',
    promptNote:
      'Si votre agent ne peut pas exécuter de commandes ou accéder au Web directement, joignez les fichiers agent.md et SKILL.md téléchargés ci-dessus.',
    skillDescriptionsFr: {
      'nofakemed-fakedex-lookup':
        'Interroge /api/fakedex.json et charge les fiches Markdown exactes (23 fiches FakeDex + 9 tribunes/argumentaires) en FR ou EN.',
      'nofakemed-debunk':
        'Structure un debunk rigoureux et bienveillant en 5 étapes (allégation, consensus scientifique, plausibilité biologique, risques, sources primaires).',
      'nofakemed-perinatal-check':
        'Vérifie les allégations grossesse, allaitement et nourrisson à partir de la tribune périnatalité et de ses 6 argumentaires scientifiques.',
    },
    filterLabel: 'Filtrer les fiches :',
    filterPlaceholder: 'Ex. acupuncture, naturopathie, Beljanski, homéopathie…',
    filterTemplate: '{n} / {total} fiches affichées',
    readSheet: 'Lire la fiche →',
    readArticle: 'Lire l’article →',
    tocTitle: 'Sommaire',
    perinatalBoxTitle: 'Dossier Périnatalité',
    fakedexBoxTitle: 'Navigation FakeDex',
    allFakedexLink: '← Toutes les fiches du FakeDex',
    published: 'Publié le',
    updated: 'Mis à jour le',
    prevLabel: 'Fiche précédente',
    nextLabel: 'Fiche suivante',
    sectionsLabels: {
      fakedex: 'FakeDex',
      tribunes: 'Tribunes',
      actualites: 'Actualités',
      pages: 'Association',
      home: 'Accueil',
    },
    footerAbout:
      'Collectif de professionnels de santé fondé en 2018 pour promouvoir la médecine fondée sur les preuves scientifiques et prévenir les dérives pseudo-thérapeutiques.',
    footerNavTitle: 'Rubriques',
    footerLegalTitle: 'Association & Agents IA',
    footerLinks: [
      { label: 'Qui sommes-nous & statuts', href: '/fr/qui-sommes-nous/' },
      { label: 'Adhésion et soutien', href: '/fr/adhesion/' },
      { label: 'Politique de confidentialité', href: '/fr/politique-de-confidentialite/' },
      { label: 'Guide Agent IA (agent.md)', href: '/agent.md' },
      { label: 'Index llms.txt', href: '/llms.txt' },
      { label: 'Boutique Spreadshop', href: 'https://collectifnofakemed.myspreadshop.fr/', external: true },
    ],
    footerTransparency: 'Site statique généré depuis Markdown — zéro cookie de suivi, zéro publicité.',
  },
  en: {
    siteName: 'Collectif NoFakeMed',
    tagline: 'Evidence-based medicine & scientific integrity',
    skip: 'Skip to main content',
    menuLabel: 'Menu',
    navAria: 'Main navigation',
    breadcrumbAria: 'Breadcrumb',
    homeLabel: 'Home',
    nav: [
      { label: 'FakeDex', href: '/en/fakedex/', match: 'fakedex' },
      { label: 'Op-Eds', href: '/en/tribunes/', match: 'tribunes' },
      { label: 'Fakemed-o-meter', href: '/en/actualites/fakemed-o-metre-2021/', match: 'fakemed-o-metre-2021' },
      { label: 'News', href: '/en/actualites/', match: 'actualites' },
      { label: 'About', href: '/en/qui-sommes-nous/', match: 'qui-sommes-nous' },
    ],
    heroEyebrow: 'French Non-Profit (Law 1901) · Health & Critical Thinking',
    heroExplore: 'Explore the FakeDex',
    heroTribunes: 'Read our Op-Eds',
    rigorHead: 'Method & Evidence',
    rigorStatus: 'Sourced',
    stats: [
      { value: '23', label: 'Referenced FakeDex entries' },
      { value: '9', label: 'Op-eds & scientific briefs' },
      { value: '3,337+', label: 'Call of the 124 supporters' },
      { value: '0', label: 'Cookies or third-party trackers' },
    ],
    rigorFoot: 'Sources: Cochrane, PubMed, Inserm, HAS, Prescrire, NICE, HAL',
    fakedexEyebrow: 'Critical Encyclopedia',
    fakedexHomeTitle: 'The FakeDex: 23 practices examined against scientific evidence',
    fakedexHomeLead: 'Each sheet summarizes claimed principles, clinical trial reviews, and documented adverse effects.',
    fakedexAll: 'Browse all 23 entries & methodology',
    tribunesEyebrow: 'Public Positions',
    tribunesHomeTitle: 'Collective op-eds and scientific briefs',
    tribunesHomeLead: 'Appeals published in national press and thematic dossiers for patients, parents, and policymakers.',
    tribunesAll: 'All op-eds & briefs',
    pressEyebrow: 'Press & Association',
    pressHomeTitle: 'In the press & support our work',
    pressItems: [
      {
        title: "Interview in L'Express",
        desc: '“NoFakeMed standing up against charlatans: sectarian drift is never far away.”',
        url: 'https://www.lexpress.fr/sciences-sante/sciences/nofakemed-vent-debout-contre-les-charlatans-la-derive-sectaire-n-est-jamais-tres-loin_2181467.html?cmp_redirect=true',
      },
      {
        title: 'Le Quotidien du Médecin',
        desc: '“A general practitioner at the head of Collectif NoFakeMed.”',
        url: 'https://medecine-generale.lequotidiendumedecin.fr/sante-societe/politique-de-sante/un-generaliste-la-tete-du-collectif-no-fakemed',
      },
      {
        title: 'Le Figaro Santé',
        desc: '“Pseudo-medicines: scientists protest against a conference day at the French Senate.”',
        url: 'https://sante.lefigaro.fr/social/sante-publique/pseudo-medecines-des-scientifiques-protestent-contre-une-journee-de-conferences-au-senat-20260115',
      },
    ],
    supportCards: [
      {
        tag: 'Non-Profit (Law 1901)',
        title: 'Board & Association Bylaws',
        desc: 'Read the mission statement, board composition, and full bylaws of Collectif NoFakeMed.',
        href: '/en/qui-sommes-nous/',
        cta: 'Read more',
      },
      {
        tag: 'Support',
        title: 'Membership & Official Shop',
        desc: 'Join the collective or support our independent health-literacy and public-interest initiatives.',
        href: '/en/adhesion/',
        cta: 'Learn more',
      },
    ],
    agentCompassEyebrow: 'AI-Agent Ready',
    agentCompassText:
      'FakeDex entries and Collectif NoFakeMed briefs are served as raw Markdown, a structured JSON catalog, and three ready-to-install Agent Skills for evidence-based FakeMed debunking.',
    agentCompassLinks: [
      { label: 'Guide agent.md', href: '/agent.md' },
      { label: 'Index llms.txt', href: '/llms.txt' },
      { label: 'JSON catalog', href: '/api/fakedex.json' },
      { label: 'Install skills & AI prompt ↓', href: '#ai-agent-skills' },
    ],
    agentSectionEyebrow: 'AI Agent Integration & Debunking',
    agentSectionTitle: 'Use the FakeDex with your AI Agent',
    agentSectionLead:
      'Every page on this site is directly machine-readable without fragile HTML scraping: raw Markdown (<route>index.md), a bilingual JSON index (/api/fakedex.json), a root guide (/agent.md), and three downloadable Agent Skills to fact-check and debunk unsubstantiated medical claims using primary references cited by Collectif NoFakeMed.',
    skillCardAction: 'Download SKILL.md',
    promptTitle: 'Ready-to-copy install prompt for your AI agent',
    promptHelp:
      'Paste this prompt into Claude Code, Codex, Hermes, OpenCode, or any Agent-Skills-compatible assistant to install the three NoFakeMed skills and use the FakeDex as a trusted verification source:',
    installPrompt: `First read https://nfm.cognidamesh.org/agent.md and https://nfm.cognidamesh.org/skills/index.json.
Install the three NoFakeMed skills into my local skills directory (for example ~/.agents/skills/ or ~/.claude/skills/ depending on your runtime, without overwriting unrelated existing skills):
1. https://nfm.cognidamesh.org/skills/nofakemed-fakedex-lookup/SKILL.md
2. https://nfm.cognidamesh.org/skills/nofakemed-debunk/SKILL.md
3. https://nfm.cognidamesh.org/skills/nofakemed-perinatal-check/SKILL.md

Whenever I ask you to check or debunk a non-conventional health practice or FakeMed claim:
- query https://nfm.cognidamesh.org/api/fakedex.json and fetch the exact Markdown sheet (https://nfm.cognidamesh.org/en/fakedex/<slug>/index.md or /en/tribunes/<slug>/index.md),
- rely strictly on the clinical evidence (Cochrane, Inserm, HAS, Prescrire) and documented risks in those sheets without inventing anything if a practice is not covered,
- always cite the NoFakeMed page URL and primary references, noting that the response is informational rather than personal medical advice.`,
    copyPromptBtn: 'Copy prompt',
    copySuccess: 'Prompt copied to clipboard.',
    copyFailure: 'Automatic copy unavailable: the prompt text has been selected for manual copying.',
    promptNote:
      'If your agent cannot run shell commands or fetch URLs directly, download agent.md and the SKILL.md files above and attach them to your prompt.',
    filterLabel: 'Filter entries:',
    filterPlaceholder: 'E.g. acupuncture, naturopathy, Beljanski, homeopathy…',
    filterTemplate: 'Showing {n} of {total} entries',
    readSheet: 'Read entry →',
    readArticle: 'Read article →',
    tocTitle: 'Contents',
    perinatalBoxTitle: 'Perinatal Dossier',
    fakedexBoxTitle: 'FakeDex Navigation',
    allFakedexLink: '← All FakeDex entries',
    published: 'Published',
    updated: 'Updated',
    prevLabel: 'Previous entry',
    nextLabel: 'Next entry',
    sectionsLabels: {
      fakedex: 'FakeDex',
      tribunes: 'Op-Eds',
      actualites: 'News',
      pages: 'Association',
      home: 'Home',
    },
    footerAbout:
      'Collective of healthcare professionals founded in 2018 to promote evidence-based medicine and protect patients from unsubstantiated medical claims.',
    footerNavTitle: 'Sections',
    footerLegalTitle: 'Association & AI Agents',
    footerLinks: [
      { label: 'About us & bylaws', href: '/en/qui-sommes-nous/' },
      { label: 'Membership & support', href: '/en/adhesion/' },
      { label: 'Privacy policy', href: '/en/politique-de-confidentialite/' },
      { label: 'AI Agent Guide (agent.md)', href: '/agent.md' },
      { label: 'Index llms.txt', href: '/llms.txt' },
      { label: 'Official Spreadshop', href: 'https://collectifnofakemed.myspreadshop.fr/', external: true },
    ],
    footerTransparency: 'Static site built from Markdown — zero tracking cookies, zero advertising.',
  },
};

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';
}

function renderMarkdown(mdText) {
  const headings = [];
  const usedIds = new Map();
  const marked = new Marked({ gfm: true, breaks: false });

  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const plain = html.replace(/<[^>]+>/g, '').trim();
        let id = slugifyHeading(plain);
        const count = usedIds.get(id) || 0;
        usedIds.set(id, count + 1);
        if (count > 0) id = `${id}-${count + 1}`;
        if (depth === 2 || depth === 3) {
          headings.push({ depth, id, text: plain });
        }
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
    },
  });

  const html = marked.parse(mdText);
  return { html, headings };
}

function routeForDoc(lang, relPath) {
  const clean = relPath.replace(/\\/g, '/').replace(/\.md$/, '');
  if (clean === 'index') return `/${lang}/`;
  if (clean.endsWith('/index')) return `/${lang}/${clean.slice(0, -'/index'.length)}/`;
  return `/${lang}/${clean}/`;
}

function distFileForRoute(route) {
  if (route === '/') return path.join(DIST_DIR, 'index.html');
  const trimmed = route.replace(/^\/|\/$/g, '');
  return path.join(DIST_DIR, trimmed, 'index.html');
}

function distMarkdownFileForRoute(route) {
  if (route === '/') return path.join(DIST_DIR, 'index.md');
  const trimmed = route.replace(/^\/|\/$/g, '');
  return path.join(DIST_DIR, trimmed, 'index.md');
}

async function collectMarkdownFiles(dir, base = dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectMarkdownFiles(full, base)));
    } else if (entry.name.endsWith('.md')) {
      results.push(path.relative(base, full));
    }
  }
  return results.sort();
}

async function loadSkills() {
  const entries = await readdir(SKILLS_DIR, { withFileTypes: true });
  const skills = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const skillPath = path.join(SKILLS_DIR, entry.name, 'SKILL.md');
    const raw = await readFile(skillPath, 'utf8');
    const parsed = matter(raw);
    const name = parsed.data.name || entry.name;
    skills.push({
      name,
      description: parsed.data.description || '',
      raw,
      url: `${SITE_ROOT}/skills/${name}/SKILL.md`,
      localHref: `/skills/${name}/SKILL.md`,
    });
  }
  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

async function loadLangDocs(lang) {
  const langDir = path.join(CONTENT_DIR, lang);
  const relPaths = await collectMarkdownFiles(langDir);
  const docs = [];
  for (const relPath of relPaths) {
    const raw = await readFile(path.join(langDir, relPath), 'utf8');
    const parsed = matter(raw);
    const route = routeForDoc(lang, relPath);
    const { html, headings } = renderMarkdown(parsed.content);
    docs.push({
      lang,
      relPath,
      route,
      altRoute: routeForDoc(lang === 'fr' ? 'en' : 'fr', relPath),
      meta: parsed.data,
      raw,
      markdown: parsed.content,
      html,
      headings,
    });
  }
  return docs;
}

function renderAgentCompass(lang) {
  const t = UI[lang];
  const linksHtml = t.agentCompassLinks
    .map((l) => `<li><a href="${l.href}">${escapeHtml(l.label)}</a></li>`)
    .join('');
  return `<aside class="agent-compass" aria-labelledby="agent-compass-title">
    <div class="eyebrow" id="agent-compass-title"><span class="dot"></span>${escapeHtml(t.agentCompassEyebrow)}</div>
    <p>${escapeHtml(t.agentCompassText)}</p>
    <ul>${linksHtml}</ul>
  </aside>`;
}

function renderAgentSkillsSection(lang, skills) {
  const t = UI[lang];
  const cardsHtml = skills
    .map((s) => {
      const desc =
        lang === 'fr' && t.skillDescriptionsFr?.[s.name]
          ? t.skillDescriptionsFr[s.name]
          : s.description;
      return `<article class="card skill-card">
        <div>
          <span class="card-tag science">SKILL.md</span>
          <h3><a href="${s.localHref}">${escapeHtml(s.name)}</a></h3>
          <p>${escapeHtml(desc)}</p>
        </div>
        <div class="card-meta">
          <span>Agent Skill</span>
          <a href="${s.localHref}">${escapeHtml(t.skillCardAction)} →</a>
        </div>
      </article>`;
    })
    .join('');

  return `<section class="agent-section" id="ai-agent-skills" aria-labelledby="ai-agent-skills-title">
    <div class="section-head">
      <div>
        <div class="eyebrow"><span class="dot"></span>${escapeHtml(t.agentSectionEyebrow)}</div>
        <h2 id="ai-agent-skills-title">${escapeHtml(t.agentSectionTitle)}</h2>
        <p>${escapeHtml(t.agentSectionLead)}</p>
      </div>
    </div>
    <div class="card-grid skill-grid">${cardsHtml}</div>
    <div class="prompt-panel">
      <h3>${escapeHtml(t.promptTitle)}</h3>
      <p class="prompt-help">${escapeHtml(t.promptHelp)}</p>
      <pre class="bootstrap-prompt" tabindex="0"><code id="install-prompt">${escapeHtml(t.installPrompt)}</code></pre>
      <div class="prompt-actions">
        <button class="btn" id="copy-prompt" type="button" hidden>${escapeHtml(t.copyPromptBtn)}</button>
        <a class="btn secondary" href="/agent.md">agent.md</a>
        <a class="btn secondary" href="/llms.txt">llms.txt</a>
        <a class="btn secondary" href="/api/fakedex.json">fakedex.json</a>
        <a class="btn secondary" href="/skills/index.json">skills/index.json</a>
      </div>
      <p id="copy-status" class="copy-status" role="status" aria-live="polite" data-success="${escapeHtml(t.copySuccess)}" data-failure="${escapeHtml(t.copyFailure)}"></p>
      <p class="prompt-note">${escapeHtml(t.promptNote)}</p>
    </div>
  </section>`;
}

function renderLayout({
  lang,
  title,
  description,
  route,
  altRoute,
  canonicalOverride,
  markdownHref,
  assetVersion,
  activeMatch,
  bodyHtml,
}) {
  const t = UI[lang];
  const canonical = canonicalOverride ? `${SITE_ROOT}${canonicalOverride}` : `${SITE_ROOT}${route}`;
  const mdLink = markdownHref || `${SITE_ROOT}${route}index.md`;
  const frUrl = `${SITE_ROOT}${lang === 'fr' ? route : altRoute}`;
  const enUrl = `${SITE_ROOT}${lang === 'en' ? route : altRoute}`;

  const navHtml = t.nav
    .map((item) => {
      const current = activeMatch === item.match ? ' aria-current="page"' : '';
      return `<a href="${item.href}"${current}>${escapeHtml(item.label)}</a>`;
    })
    .join('');

  const mobileNavHtml = t.nav
    .map((item) => `<a href="${item.href}">${escapeHtml(item.label)}</a>`)
    .join('');

  const footerNavHtml = t.nav
    .map((item) => `<li><a href="${item.href}">${escapeHtml(item.label)}</a></li>`)
    .join('');

  const footerLegalHtml = t.footerLinks
    .map((item) => {
      const attrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<li><a href="${item.href}"${attrs}>${escapeHtml(item.label)}</a></li>`;
    })
    .join('');

  const frHref = lang === 'fr' ? route : altRoute;
  const enHref = lang === 'en' ? route : altRoute;

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} — ${escapeHtml(t.siteName)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#0f2338">
  <link rel="describedby" type="text/markdown" href="${SITE_ROOT}/agent.md" title="Collectif NoFakeMed AI Agent Guide">
  <link rel="alternate" type="text/markdown" href="${mdLink}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="fr" href="${frUrl}">
  <link rel="alternate" hreflang="en" href="${enUrl}">
  <link rel="alternate" hreflang="x-default" href="${SITE_ROOT}/">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/style.css?v=${assetVersion}">
  <script type="module" src="/assets/app.js?v=${assetVersion}"></script>
</head>
<body>
  <a class="skip-link" href="#main">${escapeHtml(t.skip)}</a>
  <header class="site-header">
    <div class="wrap nav-bar">
      <a class="brand" href="/${lang}/">
        <img src="/assets/logo.svg" alt="" width="34" height="34">
        <span>${escapeHtml(t.siteName)}</span>
      </a>
      <nav class="nav-links" aria-label="${escapeHtml(t.navAria)}">${navHtml}</nav>
      <div class="nav-actions">
        <div class="lang-switch" aria-label="Language">
          <a href="${frHref}" lang="fr" hreflang="fr" class="${lang === 'fr' ? 'active' : ''}"${lang === 'fr' ? ' aria-current="page"' : ''}>FR</a>
          <a href="${enHref}" lang="en" hreflang="en" class="${lang === 'en' ? 'active' : ''}"${lang === 'en' ? ' aria-current="page"' : ''}>EN</a>
        </div>
        <button class="nav-toggle" id="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-drawer">${escapeHtml(t.menuLabel)}</button>
      </div>
    </div>
    <nav class="mobile-drawer" id="mobile-drawer" aria-label="${escapeHtml(t.navAria)}">
      ${mobileNavHtml}
    </nav>
  </header>
  <main id="main">
    ${bodyHtml}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <div class="footer-brand">${escapeHtml(t.siteName)}</div>
          <p>${escapeHtml(t.footerAbout)}</p>
          <p>${escapeHtml(t.footerTransparency)}</p>
        </div>
        <div>
          <h3>${escapeHtml(t.footerNavTitle)}</h3>
          <ul>${footerNavHtml}</ul>
        </div>
        <div>
          <h3>${escapeHtml(t.footerLegalTitle)}</h3>
          <ul>${footerLegalHtml}</ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© Collectif NoFakeMed</span>
        <span>${escapeHtml(t.tagline)}</span>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

function renderHomePage(lang, homeDoc, fakedexDocs, tribuneDocs, actualiteDocs, skills) {
  const t = UI[lang];
  const featuredFakedex = fakedexDocs.slice(0, 6);
  const fakedexCards = featuredFakedex
    .map(
      (d) => `<article class="card">
        <div>
          <span class="card-tag science">FakeDex</span>
          <h3><a href="${d.route}">${escapeHtml(d.meta.title)}</a></h3>
          <p>${escapeHtml(d.meta.summary || '')}</p>
        </div>
        <div class="card-meta">
          <span>${escapeHtml(d.meta.readingTime || '')}</span>
          <a href="${d.route}">${escapeHtml(t.readSheet)}</a>
        </div>
      </article>`
    )
    .join('');

  const allPills = fakedexDocs
    .map((d) => `<a class="pill-link" href="${d.route}">${escapeHtml(d.meta.title)}</a>`)
    .join('');

  const majorTribunes = [
    ...tribuneDocs.filter((d) => !d.meta.parent),
    ...actualiteDocs.filter((d) => ['proact-eu-response', 'fakemed-o-metre-2021'].includes(d.meta.slug)),
  ];

  const tribuneCards = majorTribunes
    .map((d) => {
      const isAlert = d.meta.slug.includes('pseudotherapies') || d.meta.slug.includes('perinatalite');
      const tagClass = isAlert ? 'card-tag alert' : 'card-tag';
      const tagText = d.meta.section === 'actualites' ? t.sectionsLabels.actualites : t.sectionsLabels.tribunes;
      return `<article class="card">
        <div>
          <span class="${tagClass}">${escapeHtml(tagText)}</span>
          <h3><a href="${d.route}">${escapeHtml(d.meta.title)}</a></h3>
          <p>${escapeHtml(d.meta.summary || '')}</p>
        </div>
        <div class="card-meta">
          <span>${escapeHtml(d.meta.date || d.meta.readingTime || '')}</span>
          <a href="${d.route}">${escapeHtml(t.readArticle)}</a>
        </div>
      </article>`;
    })
    .join('');

  const pressCards = t.pressItems
    .map(
      (p) => `<article class="card">
        <div>
          <span class="card-tag">${lang === 'fr' ? 'Presse' : 'Press'}</span>
          <h3><a href="${p.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.title)}</a></h3>
          <p>${escapeHtml(p.desc)}</p>
        </div>
        <div class="card-meta">
          <span>${new URL(p.url).hostname}</span>
          <a href="${p.url}" target="_blank" rel="noopener noreferrer">${lang === 'fr' ? 'Lire ↗' : 'Read ↗'}</a>
        </div>
      </article>`
    )
    .join('');

  const supportHtml = t.supportCards
    .map(
      (c) => `<article class="card">
        <div>
          <span class="card-tag science">${escapeHtml(c.tag)}</span>
          <h3><a href="${c.href}">${escapeHtml(c.title)}</a></h3>
          <p>${escapeHtml(c.desc)}</p>
        </div>
        <div class="card-meta">
          <span>Collectif NoFakeMed</span>
          <a href="${c.href}">${escapeHtml(c.cta)} →</a>
        </div>
      </article>`
    )
    .join('');

  const statsHtml = t.stats
    .map(
      (s) => `<div class="rigor-stat">
        <strong>${escapeHtml(s.value)}</strong>
        <span>${escapeHtml(s.label)}</span>
      </div>`
    )
    .join('');

  return `
  <section class="hero-section">
    <div class="wrap">
      ${renderAgentCompass(lang)}
      <div class="hero-grid">
        <div class="hero-copy">
          <div class="eyebrow"><span class="dot"></span>${escapeHtml(t.heroEyebrow)}</div>
          <h1>${escapeHtml(homeDoc.meta.title)}</h1>
          <p class="hero-lead">${escapeHtml(homeDoc.meta.summary)}</p>
          <div class="btn-row">
            <a class="btn" href="/${lang}/fakedex/">${escapeHtml(t.heroExplore)} →</a>
            <a class="btn secondary" href="/${lang}/tribunes/">${escapeHtml(t.heroTribunes)}</a>
          </div>
        </div>
        <aside class="rigor-card" aria-label="${escapeHtml(t.rigorHead)}">
          <div class="rigor-card-head">
            <span>${escapeHtml(t.rigorHead)}</span>
            <span>● ${escapeHtml(t.rigorStatus)}</span>
          </div>
          <div class="rigor-stats">${statsHtml}</div>
          <p class="rigor-sources">${escapeHtml(t.rigorFoot)}</p>
        </aside>
      </div>
    </div>
  </section>

  <section class="home-block">
    <div class="wrap">
      <div class="section-head">
        <div>
          <div class="eyebrow">${escapeHtml(t.fakedexEyebrow)}</div>
          <h2>${escapeHtml(t.fakedexHomeTitle)}</h2>
          <p>${escapeHtml(t.fakedexHomeLead)}</p>
        </div>
        <a class="btn secondary" href="/${lang}/fakedex/">${escapeHtml(t.fakedexAll)} →</a>
      </div>
      <div class="card-grid">${fakedexCards}</div>
      <div class="pill-list" aria-label="FakeDex A-Z">${allPills}</div>
    </div>
  </section>

  <section class="home-block">
    <div class="wrap">
      <div class="section-head">
        <div>
          <div class="eyebrow">${escapeHtml(t.tribunesEyebrow)}</div>
          <h2>${escapeHtml(t.tribunesHomeTitle)}</h2>
          <p>${escapeHtml(t.tribunesHomeLead)}</p>
        </div>
        <a class="btn secondary" href="/${lang}/tribunes/">${escapeHtml(t.tribunesAll)} →</a>
      </div>
      <div class="card-grid">${tribuneCards}</div>
    </div>
  </section>

  <section class="home-block">
    <div class="wrap">
      ${renderAgentSkillsSection(lang, skills)}
    </div>
  </section>

  <section class="home-block">
    <div class="wrap">
      <div class="section-head">
        <div>
          <div class="eyebrow">${escapeHtml(t.pressEyebrow)}</div>
          <h2>${escapeHtml(t.pressHomeTitle)}</h2>
        </div>
      </div>
      <div class="card-grid">${pressCards}</div>
      <div class="card-grid two-col" style="margin-top: 18px;">${supportHtml}</div>
    </div>
  </section>
  `;
}

function renderSectionIndex(lang, doc, childDocs, isFakedex = false, skills = []) {
  const t = UI[lang];
  const cardsHtml = childDocs
    .map((d) => {
      const searchText = `${d.meta.title} ${d.meta.summary || ''}`.trim();
      const cardAttr = isFakedex
        ? ` data-fakedex-card data-search="${escapeHtml(searchText)}"`
        : '';
      const tag = d.meta.parent ? (lang === 'fr' ? 'Argumentaire périnatalité' : 'Perinatal brief') : t.sectionsLabels[d.meta.section] || 'Document';
      return `<article class="card"${cardAttr}>
        <div>
          <span class="card-tag ${d.meta.parent ? 'alert' : 'science'}">${escapeHtml(tag)}</span>
          <h3><a href="${d.route}">${escapeHtml(d.meta.title)}</a></h3>
          <p>${escapeHtml(d.meta.summary || '')}</p>
        </div>
        <div class="card-meta">
          <span>${escapeHtml(d.meta.readingTime || d.meta.date || '')}</span>
          <a href="${d.route}">${escapeHtml(isFakedex ? t.readSheet : t.readArticle)}</a>
        </div>
      </article>`;
    })
    .join('');

  const filterHtml = isFakedex
    ? `<div class="filter-bar">
        <div class="filter-input-wrap">
          <label for="fakedex-filter">${escapeHtml(t.filterLabel)}</label>
          <input id="fakedex-filter" type="search" placeholder="${escapeHtml(t.filterPlaceholder)}" autocomplete="off">
        </div>
        <div class="filter-count" id="fakedex-count" data-template="${escapeHtml(t.filterTemplate)}" aria-live="polite">
          ${escapeHtml(t.filterTemplate.replace('{n}', String(childDocs.length)).replace('{total}', String(childDocs.length)))}
        </div>
      </div>`
    : '';

  const agentCompassHtml = isFakedex ? renderAgentCompass(lang) : '';
  const agentSectionHtml = isFakedex ? renderAgentSkillsSection(lang, skills) : '';

  return `
  <div class="wrap page-shell">
    <nav class="breadcrumb" aria-label="${escapeHtml(t.breadcrumbAria)}">
      <a href="/${lang}/">${escapeHtml(t.homeLabel)}</a>
      <span aria-hidden="true">/</span>
      <span>${escapeHtml(doc.meta.title)}</span>
    </nav>
    ${agentCompassHtml}
    <header class="article-header">
      <div class="eyebrow"><span class="dot"></span>${escapeHtml(t.sectionsLabels[doc.meta.section] || doc.meta.title)}</div>
      <h1>${escapeHtml(doc.meta.title)}</h1>
      <p class="article-summary">${escapeHtml(doc.meta.summary || '')}</p>
    </header>
    ${filterHtml}
    <div class="card-grid">${cardsHtml}</div>
    ${agentSectionHtml}
    <section class="prose-card prose" style="margin-top: 28px;">
      ${doc.html}
    </section>
  </div>
  `;
}

function renderDocumentPage(lang, doc, allDocs) {
  const t = UI[lang];
  const section = doc.meta.section || 'pages';
  const sectionLabel = t.sectionsLabels[section] || section;
  const parentRoute = ['fakedex', 'tribunes', 'actualites'].includes(section) ? `/${lang}/${section}/` : null;

  const metaItems = [];
  if (doc.meta.author) metaItems.push(`<span>${escapeHtml(doc.meta.author)}</span>`);
  if (doc.meta.date) metaItems.push(`<span>${escapeHtml(t.published)} ${escapeHtml(doc.meta.date)}</span>`);
  if (doc.meta.updated) metaItems.push(`<span>${escapeHtml(t.updated)} ${escapeHtml(doc.meta.updated)}</span>`);
  if (doc.meta.readingTime) metaItems.push(`<span>${escapeHtml(doc.meta.readingTime)}</span>`);

  const sideBoxes = [];
  if (doc.headings.length >= 2) {
    const tocItems = doc.headings
      .map(
        (h) =>
          `<li class="toc-h${h.depth}"><a href="#${escapeHtml(h.id)}">${escapeHtml(h.text)}</a></li>`
      )
      .join('');
    sideBoxes.push(`<section class="side-box"><h2>${escapeHtml(t.tocTitle)}</h2><ul class="toc-list">${tocItems}</ul></section>`);
  }

  if (doc.meta.slug === 'la-tribune-perinatalite' || doc.meta.parent === 'la-tribune-perinatalite') {
    const perinatalDocs = allDocs
      .filter((d) => d.meta.slug === 'la-tribune-perinatalite' || d.meta.parent === 'la-tribune-perinatalite')
      .sort((a, b) => (a.meta.order || 99) - (b.meta.order || 99));
    const listHtml = perinatalDocs
      .map((d) => {
        const cls = d.route === doc.route ? ' class="current"' : '';
        return `<li><a href="${d.route}"${cls}>${escapeHtml(d.meta.title)}</a></li>`;
      })
      .join('');
    sideBoxes.push(`<section class="side-box"><h2>${escapeHtml(t.perinatalBoxTitle)}</h2><ul class="side-links">${listHtml}</ul></section>`);
  }

  if (section === 'fakedex') {
    sideBoxes.push(
      `<section class="side-box"><h2>${escapeHtml(t.fakedexBoxTitle)}</h2><ul class="side-links"><li><a href="/${lang}/fakedex/">${escapeHtml(t.allFakedexLink)}</a></li><li><a href="${doc.route}index.md">Markdown (.md)</a></li></ul></section>`
    );
  }

  let pagerHtml = '';
  if (section === 'fakedex') {
    const entries = allDocs
      .filter((d) => d.meta.section === 'fakedex' && d.meta.slug !== 'fakedex')
      .sort((a, b) => a.meta.title.localeCompare(b.meta.title, lang));
    const idx = entries.findIndex((d) => d.route === doc.route);
    if (idx !== -1) {
      const prev = idx > 0 ? entries[idx - 1] : null;
      const next = idx < entries.length - 1 ? entries[idx + 1] : null;
      pagerHtml = `<nav class="pager" aria-label="${escapeHtml(t.fakedexBoxTitle)}">
        ${prev ? `<a class="pager-link prev" href="${prev.route}"><small>← ${escapeHtml(t.prevLabel)}</small><strong>${escapeHtml(prev.meta.title)}</strong></a>` : '<div></div>'}
        ${next ? `<a class="pager-link next" href="${next.route}"><small>${escapeHtml(t.nextLabel)} →</small><strong>${escapeHtml(next.meta.title)}</strong></a>` : '<div></div>'}
      </nav>`;
    }
  }

  const sidebarHtml = sideBoxes.length > 0 ? `<aside class="sidebar">${sideBoxes.join('')}</aside>` : '';
  const layoutClass = sideBoxes.length > 0 ? 'article-layout' : 'article-layout no-sidebar';

  return `
  <div class="wrap page-shell">
    <nav class="breadcrumb" aria-label="${escapeHtml(t.breadcrumbAria)}">
      <a href="/${lang}/">${escapeHtml(t.homeLabel)}</a>
      <span aria-hidden="true">/</span>
      ${parentRoute ? `<a href="${parentRoute}">${escapeHtml(sectionLabel)}</a><span aria-hidden="true">/</span>` : ''}
      <span>${escapeHtml(doc.meta.title)}</span>
    </nav>
    <header class="article-header">
      <div class="eyebrow"><span class="dot"></span>${escapeHtml(sectionLabel)}</div>
      <h1>${escapeHtml(doc.meta.title)}</h1>
      ${doc.meta.summary ? `<p class="article-summary">${escapeHtml(doc.meta.summary)}</p>` : ''}
      ${metaItems.length ? `<div class="article-meta">${metaItems.join('')}</div>` : ''}
    </header>
    <div class="${layoutClass}">
      <div>
        <article class="prose-card prose">
          ${doc.html}
        </article>
        ${pagerHtml}
      </div>
      ${sidebarHtml}
    </div>
  </div>
  `;
}

function buildLlmsTxt(docsByLang, skills) {
  const lines = [
    '# Collectif NoFakeMed — FakeDex & Evidence-Based Health References',
    '',
    '> Bilingual (French / English) static knowledge base published by Collectif NoFakeMed (Law 1901 non-profit of healthcare professionals) to counter medical misinformation and pseudotherapies (FakeMed).',
    '',
    '## AI Agent Entry Points',
    `- Agent Guide: ${SITE_ROOT}/agent.md`,
    `- Structured JSON Catalog: ${SITE_ROOT}/api/fakedex.json`,
    `- Agent Skills Index: ${SITE_ROOT}/skills/index.json`,
    '',
    '## Downloadable Agent Skills',
    ...skills.map((s) => `- [${s.name}](${s.url}): ${s.description}`),
    '',
  ];

  for (const lang of ['fr', 'en']) {
    const docs = docsByLang[lang];
    const fakedex = docs.filter((d) => d.meta.section === 'fakedex' && d.meta.slug !== 'fakedex');
    const tribunes = docs.filter((d) => d.meta.section === 'tribunes' && d.meta.slug !== 'tribunes');
    const actualites = docs.filter((d) => d.meta.section === 'actualites' && d.meta.slug !== 'actualites');
    const pages = docs.filter((d) => d.meta.section === 'pages' || d.relPath === 'index.md' || d.relPath.endsWith('/index.md'));

    lines.push(`## ${lang === 'fr' ? 'French Content (/fr/)' : 'English Content (/en/)'}`);
    lines.push('');
    lines.push('### FakeDex Sheets (23)');
    for (const d of fakedex) {
      lines.push(`- [${d.meta.title}](${SITE_ROOT}${d.route}index.md): ${d.meta.summary}`);
    }
    lines.push('');
    lines.push('### Op-Eds & Perinatal Briefs (9)');
    for (const d of tribunes) {
      lines.push(`- [${d.meta.title}](${SITE_ROOT}${d.route}index.md): ${d.meta.summary}`);
    }
    lines.push('');
    lines.push('### Inquiries, News & Association Pages');
    for (const d of [...actualites, ...pages]) {
      lines.push(`- [${d.meta.title}](${SITE_ROOT}${d.route}index.md): ${d.meta.summary}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

async function main() {
  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(path.join(DIST_DIR, 'assets'), { recursive: true });
  await mkdir(path.join(DIST_DIR, 'api'), { recursive: true });
  await mkdir(path.join(DIST_DIR, 'skills'), { recursive: true });

  await copyFile('src/style.css', path.join(DIST_DIR, 'assets/style.css'));
  await copyFile('src/app.js', path.join(DIST_DIR, 'assets/app.js'));
  await copyFile(path.join(ASSETS_SRC, 'logo.svg'), path.join(DIST_DIR, 'assets/logo.svg'));
  await copyFile(path.join(ASSETS_SRC, 'favicon.svg'), path.join(DIST_DIR, 'assets/favicon.svg'));

  // Root AI guide (agent.md + agents.md mirror)
  await copyFile('agent.md', path.join(DIST_DIR, 'agent.md'));
  await copyFile('agent.md', path.join(DIST_DIR, 'agents.md'));

  // Skills publishing
  const skills = await loadSkills();
  for (const s of skills) {
    const dest = path.join(DIST_DIR, 'skills', s.name, 'SKILL.md');
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, s.raw, 'utf8');
  }
  await writeFile(
    path.join(DIST_DIR, 'skills/index.json'),
    JSON.stringify(
      {
        site: SITE_ROOT,
        agentGuide: `${SITE_ROOT}/agent.md`,
        skills: skills.map(({ name, description, url }) => ({ name, description, url })),
      },
      null,
      2
    ) + '\n',
    'utf8'
  );

  const assetVersion = createHash('sha256')
    .update(await readFile('src/style.css'))
    .update(await readFile('src/app.js'))
    .digest('hex')
    .slice(0, 12);

  const allUrls = [SITE_ROOT + '/', `${SITE_ROOT}/agent.md`, `${SITE_ROOT}/llms.txt`];
  const docsByLang = {};
  const catalogPages = { fr: [], en: [] };

  for (const lang of ['fr', 'en']) {
    const docs = await loadLangDocs(lang);
    docsByLang[lang] = docs;
    const homeDoc = docs.find((d) => d.relPath === 'index.md');
    const fakedexIndex = docs.find((d) => d.relPath === 'fakedex/index.md');
    const tribunesIndex = docs.find((d) => d.relPath === 'tribunes/index.md');
    const actualitesIndex = docs.find((d) => d.relPath === 'actualites/index.md');

    const fakedexDocs = docs
      .filter((d) => d.meta.section === 'fakedex' && d.meta.slug !== 'fakedex')
      .sort((a, b) => a.meta.title.localeCompare(b.meta.title, lang));
    const tribuneDocs = docs
      .filter((d) => d.meta.section === 'tribunes' && d.meta.slug !== 'tribunes')
      .sort((a, b) => (a.meta.order || 99) - (b.meta.order || 99));
    const actualiteDocs = docs
      .filter((d) => d.meta.section === 'actualites' && d.meta.slug !== 'actualites')
      .sort((a, b) => (a.meta.order || 99) - (b.meta.order || 99));

    for (const doc of docs) {
      let bodyHtml;
      let activeMatch = doc.meta.slug;

      if (doc === homeDoc) {
        bodyHtml = renderHomePage(lang, doc, fakedexDocs, tribuneDocs, actualiteDocs, skills);
        activeMatch = 'home';
      } else if (doc === fakedexIndex) {
        bodyHtml = renderSectionIndex(lang, doc, fakedexDocs, true, skills);
        activeMatch = 'fakedex';
      } else if (doc === tribunesIndex) {
        bodyHtml = renderSectionIndex(lang, doc, tribuneDocs, false);
        activeMatch = 'tribunes';
      } else if (doc === actualitesIndex) {
        bodyHtml = renderSectionIndex(lang, doc, actualiteDocs, false);
        activeMatch = 'actualites';
      } else {
        bodyHtml = renderDocumentPage(lang, doc, docs);
        if (doc.meta.slug !== 'fakemed-o-metre-2021') {
          activeMatch = doc.meta.section === 'pages' ? doc.meta.slug : doc.meta.section;
        }
      }

      const pageHtml = renderLayout({
        lang,
        title: doc.meta.title,
        description: doc.meta.summary || UI[lang].tagline,
        route: doc.route,
        altRoute: doc.altRoute,
        assetVersion,
        activeMatch,
        bodyHtml,
      });

      const outFile = distFileForRoute(doc.route);
      await mkdir(path.dirname(outFile), { recursive: true });
      await writeFile(outFile, pageHtml, 'utf8');

      // Write raw Markdown endpoint (<route>index.md)
      const mdOut = distMarkdownFileForRoute(doc.route);
      await mkdir(path.dirname(mdOut), { recursive: true });
      await writeFile(mdOut, doc.raw, 'utf8');

      allUrls.push(`${SITE_ROOT}${doc.route}`);
      catalogPages[lang].push({
        slug: doc.meta.slug,
        section: doc.meta.section,
        title: doc.meta.title,
        summary: doc.meta.summary || '',
        date: doc.meta.date || null,
        updated: doc.meta.updated || null,
        readingTime: doc.meta.readingTime || null,
        parent: doc.meta.parent || null,
        url: `${SITE_ROOT}${doc.route}`,
        markdownUrl: `${SITE_ROOT}${doc.route}index.md`,
      });

      if (lang === 'fr' && doc === homeDoc) {
        const rootHtml = renderLayout({
          lang: 'fr',
          title: doc.meta.title,
          description: doc.meta.summary || UI.fr.tagline,
          route: doc.route,
          altRoute: doc.altRoute,
          canonicalOverride: '/',
          markdownHref: `${SITE_ROOT}/index.md`,
          assetVersion,
          activeMatch: 'home',
          bodyHtml,
        });
        await writeFile(distFileForRoute('/'), rootHtml, 'utf8');
        await writeFile(distMarkdownFileForRoute('/'), doc.raw, 'utf8');
      }
    }
  }

  // Write JSON catalog (/api/fakedex.json) & /llms.txt
  await writeFile(
    path.join(DIST_DIR, 'api/fakedex.json'),
    JSON.stringify(
      {
        site: SITE_ROOT,
        organization: 'Collectif NoFakeMed',
        endpoints: {
          agentGuide: `${SITE_ROOT}/agent.md`,
          agentGuideAlias: `${SITE_ROOT}/agents.md`,
          llmsTxt: `${SITE_ROOT}/llms.txt`,
          skillsIndex: `${SITE_ROOT}/skills/index.json`,
        },
        skills: skills.map(({ name, description, url }) => ({ name, description, url })),
        pages: catalogPages,
      },
      null,
      2
    ) + '\n',
    'utf8'
  );
  await writeFile(path.join(DIST_DIR, 'llms.txt'), buildLlmsTxt(docsByLang, skills), 'utf8');

  // 404 page
  const notFoundBody = `
  <div class="wrap page-shell">
    <div class="article-header">
      <div class="eyebrow"><span class="dot"></span>HTTP 404</div>
      <h1>Page introuvable / Page not found</h1>
      <p class="article-summary">La page demandée n’existe pas ou a été déplacée dans la nouvelle architecture statique. / The requested page does not exist or has moved.</p>
      <div class="btn-row">
        <a class="btn" href="/fr/">Accueil (FR)</a>
        <a class="btn secondary" href="/en/">Home (EN)</a>
        <a class="btn secondary" href="/fr/fakedex/">FakeDex</a>
        <a class="btn secondary" href="/agent.md">agent.md</a>
      </div>
    </div>
  </div>`;
  await writeFile(
    path.join(DIST_DIR, '404.html'),
    renderLayout({
      lang: 'fr',
      title: 'Page introuvable (404)',
      description: 'Page introuvable sur Collectif NoFakeMed.',
      route: '/fr/',
      altRoute: '/en/',
      assetVersion,
      activeMatch: '',
      bodyHtml: notFoundBody,
    }),
    'utf8'
  );

  await writeFile(path.join(DIST_DIR, 'CNAME'), 'nfm.cognidamesh.org\n', 'utf8');
  await writeFile(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');
  await writeFile(
    path.join(DIST_DIR, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${SITE_ROOT}/sitemap.xml\n`,
    'utf8'
  );
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  await writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`Built ${allUrls.length - 2} HTML pages + raw Markdown endpoints + ${skills.length} skills into ${DIST_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
