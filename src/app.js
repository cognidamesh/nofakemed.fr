// Progressive enhancement for navigation drawer, FakeDex filter, and active TOC item.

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
