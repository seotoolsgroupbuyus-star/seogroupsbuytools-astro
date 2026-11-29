// Post-build regression check for the nine imported Merchant listing image errors.
// Validate the generated JSON-LD and the actual public asset, not just CMS source.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { cleanRoute } from '../src/lib/clean-routes.js';

const slugs = [
  'ad-ecommerce-group-buy',
  'adheart-me-group-buy',
  'adobe-stock-group-buy-accounts-shared-private',
  'advertsuite-group-buy',
  'ai-content-labs-group-buy',
  'aiseo-ai-group-buy',
  'alexa-group-buy',
  'amztrackers',
  'animoto-group-buy',
];
for (const slug of slugs) {
  const route = cleanRoute('/tools/' + slug + '/', true);
  const page = JSON.parse(fs.readFileSync('content/products/imported__' + slug + '.json', 'utf8'));
  const output = path.join('dist', route.slice(1), 'index.html');
  assert.ok(fs.existsSync(output), 'Missing generated page: ' + route);
  const html = fs.readFileSync(output, 'utf8');
  const blocks = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(m => JSON.parse(m[1]));
  const product = blocks.find(p => p['@type'] === 'Product');
  assert.ok(product, 'Missing Product schema: ' + route);
  assert.equal(product.name, page.productHero.name);
  assert.equal(product.url, 'https://seogroupsbuytools.com' + route);
  assert.equal(product.offers?.priceCurrency, 'USD');
  assert.equal(Number(product.offers?.price), Number(page.productHero.price.replace('$', '')));
  const expected = 'https://seogroupsbuytools.com/assets/images/products/' + slug + '.svg';
  assert.deepEqual(product.image, [expected], 'Missing crawlable Product.image: ' + route);
  assert.ok(fs.existsSync(path.join('dist', 'assets', 'images', 'products', slug + '.svg')),
    'Product image asset not copied to dist: ' + slug);
}
console.log('Verified Product.image, Offer price, and public image assets for all nine affected URLs.');
