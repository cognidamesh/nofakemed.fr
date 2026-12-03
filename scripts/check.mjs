import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const CONTENT_DIR = path.resolve('content');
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

// 3. Built dist checks
assert(existsSync(DIST_DIR), 'dist/ does not exist — run npm run build first');
for (const required of ['CNAME', '.nojekyll', 'robots.txt', 'sitemap.xml', '404.html', 'index.html', 'assets/style.css', 'assets/app.js', 'assets/logo.svg', 'assets/favicon.svg']) {
  assert(existsSync(path.join(DIST_DIR, required)), `Missing dist/${required}`);
}
const cname = readFileSync(path.join(DIST_DIR, 'CNAME'), 'utf8').trim();
assert(cname === 'nfm.cognidamesh.org', `Unexpected CNAME: "${cname}"`);

const htmlFiles = walk(DIST_DIR, '.html');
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
