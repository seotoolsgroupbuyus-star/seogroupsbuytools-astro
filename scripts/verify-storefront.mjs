import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve('dist');
const settings = JSON.parse(fs.readFileSync('content/settings.json', 'utf8'));
const catalogue = JSON.parse(fs.readFileSync('src/lib/storefront-offers.json', 'utf8'));
const files = fs.readdirSync(root, { recursive: true }).filter(file => /(^|[/\\])index\.html$/.test(file));
const pages = new Map(files.map(file => [
  '/' + file.split(path.sep).join('/').replace(/index\.html$/, ''),
  fs.readFileSync(path.join(root, file), 'utf8'),
]));
const redirects = new Set(fs.readFileSync('public/_redirects', 'utf8').split('\n')
  .filter(line => line.trim() && !line.startsWith('#')).map(line => line.split(/\s+/)[0]));
const trust = ['/refund-policy/', '/how-it-works/', '/tool-limits/', '/about/', '/contact/', '/privacy-policy/', '/terms/', '/dmca/'];

const checks = [
  ['Static routes', () => {
    const existing = JSON.parse(fs.readFileSync('migration/url-map.json', 'utf8'));
    for (const { route } of existing) assert.ok(route === '/404/' || pages.has(route), route);
  }],
  ['Canonicals and primary headings', () => {
    for (const [route, html] of pages) {
      assert.equal([...html.matchAll(/<h1(?:\s|>)/gi)].length, 1, route);
      const canonical = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
      assert.equal(canonical.length, 1, route);
      assert.equal(canonical[0][1], new URL(route, settings.siteUrl).href, route);
    }
  }],
  ['Sitewide meta description uniqueness', () => {
    const descriptions = new Map();
    for (const [route, html] of pages) {
      const match = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
      assert.ok(match, `Missing meta description: ${route}`);
      const description = match[1].trim().toLowerCase();
      assert.ok(!descriptions.has(description), `Duplicate description: ${route} and ${descriptions.get(description)}`);
      descriptions.set(description, route);
    }
  }],
  ['Sitemap coverage', () => {
    const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
    const entries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    assert.deepEqual(entries.sort(), [...pages.keys()].map(route => new URL(route, settings.siteUrl).href).sort());
  }],
  ['Static internal anchors', () => {
    for (const [route, html] of pages) {
      for (const [, href] of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
        const url = new URL(href.replaceAll('&amp;', '&'), new URL(route, settings.siteUrl));
        if (url.origin !== settings.siteUrl) continue;
        const target = url.pathname;
        assert.ok(pages.has(target) || pages.has(target + '/') || redirects.has(target) ||
          fs.statSync(path.join(root, target), { throwIfNoEntry: false })?.isFile(), route + ' → ' + target);
      }
    }
  }],
  ['Finder and crawlable catalogue', () => {
    assert.match(pages.get('/'), /data-find-search/);
    const grid = pages.get('/tools/');
    assert.match(grid, /data-filter-category/);
    assert.match(grid, /data-filter-plan/);
    const products = fs.readdirSync('content/products').filter(file => file.endsWith('.json'));
    assert.equal([...grid.matchAll(/class="card-link" href=/g)].length, products.length);
    assert.equal([...grid.matchAll(/data-featured="true"/g)].length, 6);
  }],
  ['Pricing and billing math', () => {
    const variants = [...catalogue.plans.flatMap(plan => plan.variants), ...Object.values(catalogue.tools).flat()];
    assert.ok(variants.length > 0);
    assert.equal(new Set(variants.map(variant => variant.id)).size, variants.length);
    for (const variant of variants) {
      assert.match(variant.id, /^\d+-\d+$/);
      assert.ok(Number.isFinite(variant.amount) && variant.amount > 0);
      assert.ok(Number.isFinite(variant.renewal) && variant.renewal > 0);
      assert.ok(Number.isInteger(variant.period) && variant.period > 0);
      assert.ok(['day', 'month', 'year'].includes(variant.unit));
    }
    const pricing = pages.get('/pricing/');
    assert.match(pricing, /<table>/);
    assert.match(pricing, /\$8\.00 for 1 month/);
    assert.match(pricing, /\$10\.00 every 1 month/);
    assert.match(pricing, /during the first term/);
  }],
  ['Product selectors and mobile buy bar', () => {
    const semrush = pages.get('/seo-tools/semrush/');
    assert.match(semrush, /<details><summary>/);
    assert.match(semrush, /data-variant/);
    assert.match(semrush, /class="mobile-buy"/);
    assert.match(semrush, /104-182/);
    assert.match(semrush, /data-item="\$15\.00 per tool for the first term"/);
    assert.match(semrush, /data-item="" data-url="[^"]+14-14"/);
    assert.match(semrush, /14-14/);
    assert.match(pages.get('/spy-tools/pipiads/'), /Ask about access/);
    assert.doesNotMatch(pages.get('/spy-tools/pipiads/'), /Continue to checkout/);
  }],
  ['Trust pages, visible copy and JSON-LD', () => {
    for (const route of trust) {
      assert.match(pages.get(route), /<main\b/i, route);
      assert.ok(pages.get('/').includes('href="' + route + '"'), route);
    }
    for (const [route, html] of pages) {
      assert.doesNotMatch(html, /90%\+ Uptime Guaranteed|aggregateRating/i, route);
      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) JSON.parse(json);
    }
  }],
  ['Product editorial uniqueness and FAQ parity', () => {
    const products = fs.readdirSync('content/products').filter(file => file.endsWith('.json'));
    const unique = { slug: new Set(), title: new Set(), description: new Set(), question: new Set(), answer: new Set() };
    const record = (key, value, route) => {
      const normalized = value.trim().toLowerCase();
      assert.ok(normalized && !unique[key].has(normalized), `Duplicate or blank ${key}: ${route}`);
      unique[key].add(normalized);
    };
    const escaped = text => text.replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[char]);
    for (const file of products) {
      const { route, productHero } = JSON.parse(fs.readFileSync('content/products/' + file, 'utf8'));
      const slug = route.split('/').filter(Boolean).at(-1);
      record('slug', slug, route);
      const guide = JSON.parse(fs.readFileSync('src/lib/product-editorial/' + slug + '.json', 'utf8'));
      const html = pages.get(route);
      const name = guide.displayName || productHero.name.replace(/\s+Group Buy$/i, '');
      assert.ok(guide.title.length >= 50 && guide.title.length <= 60, route);
      assert.ok(guide.description.length >= 140 && guide.description.length <= 155, route);
      record('title', guide.title, route);
      record('description', guide.description, route);
      assert.ok(html.includes(`<title>${escaped(guide.title)}</title>`), route);
      assert.ok(html.includes(`name="description" content="${escaped(guide.description)}"`), route);
      const headings = [
        `What Is the ${name} Group Buy and How Does It Work?`,
        `How to Buy the ${name} Group Buy`,
        `Why Buy Your ${name} Group Buy From Us?`,
        `${name} direct vs with ${settings.siteName}`,
        `${name} Group Buy questions`,
      ];
      let previous = -1;
      for (const heading of headings) {
        const index = html.indexOf(`<h2>${escaped(heading)}</h2>`);
        assert.ok(index > previous, heading);
        previous = index;
      }
      assert.ok(guide.workflows.length >= 3 && guide.workflows.length <= 4, route);
      for (const workflow of guide.workflows) assert.ok(html.includes(`<li>${escaped(workflow)}</li>`), workflow);
      const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      assert.equal(scripts.length, 1, route);
      const schema = JSON.parse(scripts[0][1]);
      assert.equal(schema['@type'], 'FAQPage', route);
      assert.equal(schema.mainEntity.length, 4, route);
      assert.equal(guide.faqs.length, 4, route);
      assert.equal([...html.matchAll(/<details data-product-faq>/g)].length, 4, route);
      for (const [index, { question, answer }] of guide.faqs.entries()) {
        record('question', question, route);
        record('answer', answer, route);
        assert.equal(schema.mainEntity[index].name, question, route);
        assert.equal(schema.mainEntity[index].acceptedAnswer.text, answer, route);
        assert.ok(html.includes(`<summary>${escaped(question)}</summary><p>${escaped(answer)}</p>`), question);
      }
    }
  }],
  ['Approved payment targets', () => {
    const result = spawnSync(process.execPath, ['scripts/verify-payment-links.mjs'], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
  }],
  ['Protected paths and routing', () => {
    for (const file of ['users', '.htaccess', '.well-known']) assert.ok(!fs.existsSync(path.join(root, file)), file);
    const result = spawnSync(process.execPath, ['scripts/verify-edge.mjs'], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
  }],
];

let passed = 0;
for (const [name, verify] of checks) {
  try {
    verify();
    passed += 1;
    console.log('PASS', name);
  } catch (error) {
    console.error('FAIL', name, error.message);
  }
}
console.log(`Static Phase 1 audit: ${Math.round(100 * passed / checks.length)}/100 across ${pages.size} index routes`);
if (passed !== checks.length) process.exitCode = 1;
