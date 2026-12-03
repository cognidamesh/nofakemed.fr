// Progressive enhancement: nav drawer, FakeDex filter, active TOC, prompt copy, and optional WebMCP tools.

const toggle = document.getElementById('nav-toggle');
const drawer = document.getElementById('mobile-drawer');

if (toggle && drawer) {
  const closeDrawer = () => {
    drawer.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const open = drawer.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('open')) {
      closeDrawer();
      toggle.focus();
    }
  });
}

// Instant search/filter on FakeDex directory
const filterInput = document.getElementById('fakedex-filter');
const filterCount = document.getElementById('fakedex-count');
const cards = Array.from(document.querySelectorAll('[data-fakedex-card]'));

if (filterInput && cards.length > 0) {
  const normalize = (str) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const updateFilter = () => {
    const q = normalize(filterInput.value.trim());
    let visible = 0;
    for (const card of cards) {
      const haystack = normalize(card.dataset.search || card.textContent || '');
      const match = !q || haystack.includes(q);
      card.hidden = !match;
      if (match) visible += 1;
    }
    if (filterCount) {
      const template = filterCount.dataset.template || '{n} / {total}';
      filterCount.textContent = template
        .replace('{n}', String(visible))
        .replace('{total}', String(cards.length));
    }
  };

  filterInput.addEventListener('input', updateFilter);
  updateFilter();
}

// Copy-to-clipboard for AI agent skill installation prompt
const copyButton = document.getElementById('copy-prompt');
const promptCode = document.getElementById('install-prompt');
const copyStatus = document.getElementById('copy-status');

if (copyButton && promptCode) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    const text = promptCode.textContent || '';
    const successMsg = copyStatus?.dataset.success || 'Prompt copied.';
    const failureMsg = copyStatus?.dataset.failure || 'Copy unavailable; text selected.';
    try {
      await navigator.clipboard.writeText(text);
      if (copyStatus) copyStatus.textContent = successMsg;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(promptCode);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
      if (copyStatus) copyStatus.textContent = failureMsg;
    }
  });
}

// Subtle active section highlight in sidebar table of contents
const tocLinks = Array.from(document.querySelectorAll('.toc-list a[href^="#"]'));
if (tocLinks.length > 1 && 'IntersectionObserver' in window) {
  const map = new Map();
  for (const link of tocLinks) {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) map.set(target, link);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          for (const link of tocLinks) link.classList.remove('active');
          const active = map.get(entry.target);
          if (active) active.classList.add('active');
        }
      }
    },
    { rootMargin: '-96px 0px -70% 0px', threshold: 0.01 }
  );

  for (const target of map.keys()) observer.observe(target);
}

// Optional WebMCP tool registration when supported by browser agent harness
if (typeof navigator !== 'undefined' && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
  let cachedCatalog = null;
  const getCatalog = async () => {
    if (!cachedCatalog) {
      const res = await fetch('/api/fakedex.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      cachedCatalog = await res.json();
    }
    return cachedCatalog;
  };
  const wrapTool = (data) => ({
    ...data,
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  });

  navigator.modelContext.registerTool({
    name: 'search_fakedex',
    description: 'Search Collectif NoFakeMed FakeDex sheets and op-eds in French or English.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Practice name, keyword, or slug' },
        language: { type: 'string', enum: ['fr', 'en'] },
      },
    },
    async execute({ query = '', language } = {}) {
      const catalog = await getCatalog();
      const lang = language === 'en' || language === 'fr' ? language : (document.documentElement.lang === 'en' ? 'en' : 'fr');
      const q = String(query).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const pages = catalog.pages[lang].filter((p) => {
        if (!q) return p.section === 'fakedex' || p.section === 'tribunes';
        const hay = `${p.slug} ${p.title} ${p.summary}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return hay.includes(q);
      });
      return wrapTool({ language: lang, count: pages.length, results: pages });
    },
  });

  navigator.modelContext.registerTool({
    name: 'list_nofakemed_skills',
    description: 'List downloadable Collectif NoFakeMed Agent Skills and machine-readable entry points.',
    inputSchema: { type: 'object', properties: {} },
    async execute() {
      const catalog = await getCatalog();
      return wrapTool({ endpoints: catalog.endpoints, skills: catalog.skills });
    },
  });

  navigator.modelContext.registerTool({
    name: 'get_install_prompt',
    description: 'Return the ready-to-use AI agent installation prompt for NoFakeMed skills.',
    inputSchema: { type: 'object', properties: {} },
    async execute() {
      return wrapTool({
        language: document.documentElement.lang || 'fr',
        agentGuideUrl: `${location.origin}/agent.md`,
        prompt: promptCode ? promptCode.textContent : '',
      });
    },
  });
}
