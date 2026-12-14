import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
const production = process.argv.includes('--production');
const robots = readFileSync('dist/robots.txt', 'utf8');
for (const route of ['', 'plans/', 'legal/privacy/', 'legal/terms/', 'legal/mentions/']) {
  const html = readFileSync(`dist/${route}index.html`, 'utf8');
  assert.match(html, /name="description"/);
  assert.match(html, /property="og:image"[^>]+social-preview\.png/);
  assert.equal((html.match(/<title\b/g) ?? []).length, 1);
  assert.match(html, production ? /name="robots" content="index,follow"/ : /name="robots" content="noindex,nofollow"/);
  assert.doesNotMatch(html, /modulepreload[^>]+(?:admin|event|auth)-pages/);
}
assert.match(readFileSync('dist/404.html', 'utf8'), /noindex,nofollow/);
assert.ok(statSync('dist/logo.png').size < 15000);
assert.ok(statSync('dist/favicon.png').size < 2000);
assert.ok(statSync('dist/social-preview.png').size < 50000);
assert.equal(robots.includes('Disallow: /\n'), !production);
assert.equal(readFileSync('dist/sitemap.xml', 'utf8').includes('<loc>'), production);
console.log(`Public metadata, indexing, image sizes and preload boundaries verified (${production ? 'production' : 'staging'}).`);
