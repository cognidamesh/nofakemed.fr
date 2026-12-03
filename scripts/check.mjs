import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const CONTENT_DIR = path.resolve('content');
const SKILLS_DIR = path.resolve('skills');
const DIST_DIR = path.resolve('dist');

const FORBIDDEN_PATTERNS = [
  /Gérer le consentement/i,
  /mobile-menu-toggle/,
  /Rechercher sur ce site/,
  /Vous devriez également aimer/,
  /Partager ce contenu/,
  /admin5102/,
  /CleanTalk/,
  /\[wpforms/,
  /nofakemed\.fr\/wp-content\/uploads/,
  /COG-33/,
  /src:web:/,
  /PreviousNext/,
  /94\.105\.91\.57/,
];

function walk(dir, ext, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full, ext, base));
    } else if (entry.name.endsWith(ext)) {
      out.push(path.relative(base, full));
    }
  }
  return out.sort();
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`CHECK FAILED: ${msg}`);
  }
}

// 1. JS syntax checks
for (const file of ['build.mjs', 'src/app.js', 'scripts/check.mjs']) {
  execFileSync('node', ['--check', file], { stdio: 'inherit' });
}
console.log('✓ JS syntax check passed');

// 2. Content parity & hygiene checks
const frFiles = walk(path.join(CONTENT_DIR, 'fr'), '.md');
const enFiles = walk(path.join(CONTENT_DIR, 'en'), '.md');
assert(frFiles.length > 0, 'No FR markdown files found');
assert(
  JSON.stringify(frFiles) === JSON.stringify(enFiles),
  `FR/EN file parity mismatch.\nFR only: ${frFiles.filter((f) => !enFiles.includes(f)).join(', ')}\nEN only: ${enFiles.filter((f) => !frFiles.includes(f)).join(', ')}`
);
console.log(`✓ FR/EN 1:1 file parity verified (${frFiles.length} files each)`);

for (const rel of frFiles) {
  for (const lang of ['fr', 'en']) {
    const full = path.join(CONTENT_DIR, lang, rel);
    const raw = readFileSync(full, 'utf8');
    for (const pat of FORBIDDEN_PATTERNS) {
      assert(!pat.test(raw), `Forbidden pattern ${pat} found in ${lang}/${rel}`);
    }
    const parsed = matter(raw);
    for (const key of ['title', 'slug', 'section', 'summary']) {
      assert(typeof parsed.data[key] === 'string' && parsed.data[key].trim().length > 0, `Missing frontmatter "${key}" in ${lang}/${rel}`);
    }
    assert(parsed.content.trim().length > 80, `Body suspiciously short in ${lang}/${rel}`);
  }
  const frLen = statSync(path.join(CONTENT_DIR, 'fr', rel)).size;
  const enLen = statSync(path.join(CONTENT_DIR, 'en', rel)).size;
  const ratio = enLen / frLen;
  assert(ratio >= 0.45 && ratio <= 1.8, `Abnormal EN/FR byte ratio (${ratio.toFixed(2)}) for ${rel}`);
}
console.log('✓ Content hygiene, frontmatter, and EN/FR length ratios passed');

// 3. AI Agent guide & Skills source checks
assert(existsSync('agent.md'), 'Missing root agent.md');
const skillDirs = readdirSync(SKILLS_DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
assert(skillDirs.length === 3, `Expected 3 skills in skills/, found ${skillDirs.length}`);
for (const name of skillDirs) {
  const skillPath = path.join(SKILLS_DIR, name, 'SKILL.md');
  assert(existsSync(skillPath), `Missing ${skillPath}`);
  const raw = readFileSync(skillPath, 'utf8');
  for (const pat of FORBIDDEN_PATTERNS) {
    assert(!pat.test(raw), `Forbidden pattern ${pat} found in ${skillPath}`);
  }
  const parsed = matter(raw);
  assert(parsed.data.name === name, `Skill frontmatter name mismatch in ${skillPath}`);
  assert(typeof parsed.data.description === 'string' && parsed.data.description.trim().length > 20, `Missing description in ${skillPath}`);
}
console.log(`✓ Root agent.md and ${skillDirs.length} skills verified`);

// 4. Built dist checks
assert(existsSync(DIST_DIR), 'dist/ does not exist — run npm run build first');
for (const required of [
  'CNAME',
  '.nojekyll',
  'robots.txt',
  'sitemap.xml',
  '404.html',
  'index.html',
  'index.md',
  'agent.md',
  'agents.md',
  'llms.txt',
  'api/fakedex.json',
  'skills/index.json',
  'assets/style.css',
  'assets/app.js',
  'assets/logo.svg',
  'assets/favicon.svg',
]) {
  assert(existsSync(path.join(DIST_DIR, required)), `Missing dist/${required}`);
}
const cname = readFileSync(path.join(DIST_DIR, 'CNAME'), 'utf8').trim();
assert(cname === 'nfm.cognidamesh.org', `Unexpected CNAME: "${cname}"`);

// Validate JSON endpoints
const skillsJson = JSON.parse(readFileSync(path.join(DIST_DIR, 'skills/index.json'), 'utf8'));
assert(Array.isArray(skillsJson.skills) && skillsJson.skills.length === 3, 'skills/index.json must list 3 skills');
for (const s of skillsJson.skills) {
  assert(existsSync(path.join(DIST_DIR, 'skills', s.name, 'SKILL.md')), `Missing dist/skills/${s.name}/SKILL.md`);
}

const fakedexJson = JSON.parse(readFileSync(path.join(DIST_DIR, 'api/fakedex.json'), 'utf8'));
for (const lang of ['fr', 'en']) {
  const fakedexEntries = (fakedexJson.pages?.[lang] || []).filter((p) => p.section === 'fakedex' && p.slug !== 'fakedex');
  assert(fakedexEntries.length === 23, `Expected 23 FakeDex entries for ${lang} in api/fakedex.json, found ${fakedexEntries.length}`);
}
console.log('✓ JSON endpoints (api/fakedex.json, skills/index.json) and dist/agent.md / llms.txt verified');

// Check every FR/EN HTML page has a companion index.md and key pages embed AI prompt + skill links
const htmlFiles = walk(DIST_DIR, '.html');
for (const lang of ['fr', 'en']) {
  const langHtml = walk(path.join(DIST_DIR, lang), '.html');
  for (const relHtml of langHtml) {
    const relMd = relHtml.replace(/\.html$/, '.md');
    assert(existsSync(path.join(DIST_DIR, lang, relMd)), `Missing raw Markdown endpoint dist/${lang}/${relMd}`);
  }
}

for (const page of ['index.html', 'fr/index.html', 'en/index.html', 'fr/fakedex/index.html', 'en/fakedex/index.html']) {
  const content = readFileSync(path.join(DIST_DIR, page), 'utf8');
  assert(content.includes('id="install-prompt"'), `Missing #install-prompt in dist/${page}`);
  assert(content.includes('id="copy-prompt"'), `Missing #copy-prompt in dist/${page}`);
  assert(content.includes('/agent.md'), `Missing /agent.md link in dist/${page}`);
  for (const name of skillDirs) {
    assert(content.includes(`/skills/${name}/SKILL.md`), `Missing /skills/${name}/SKILL.md link in dist/${page}`);
  }
}
console.log('✓ Companion index.md endpoints and FakeDex/Home AI prompt UI verified');

let checkedLinks = 0;
for (const relHtml of htmlFiles) {
  const html = readFileSync(path.join(DIST_DIR, relHtml), 'utf8');
  assert(!/nofakemed\.fr\/wp-content\/uploads/.test(html), `Broken wp-content hotlink in dist/${relHtml}`);
  const hrefMatches = html.matchAll(/href="(\/[^"#?]*)(?:#[^"]*)?"/g);
  for (const m of hrefMatches) {
    const target = m[1];
    checkedLinks += 1;
    let candidate;
    if (target === '/') {
      candidate = path.join(DIST_DIR, 'index.html');
    } else if (target.endsWith('/')) {
      candidate = path.join(DIST_DIR, target.slice(1), 'index.html');
    } else {
      candidate = path.join(DIST_DIR, target.slice(1));
    }
    assert(existsSync(candidate), `Broken internal link "${target}" in dist/${relHtml} (expected ${candidate})`);
  }
}
console.log(`✓ Verified ${htmlFiles.length} built HTML pages and ${checkedLinks} internal links (0 broken)`);
