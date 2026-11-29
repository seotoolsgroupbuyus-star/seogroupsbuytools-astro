// After build, ensure every published monthly comparison price comes from
// its actual CMS product while official plan prices match the dated source file.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cleanRoute } from '../src/lib/clean-routes.js';

const home = fs.readFileSync('dist/index.html','utf8');
const data = JSON.parse(fs.readFileSync('content/official-price-comparison.json','utf8'));
const block = home.match(/<section\b[^>]*id="official-subscription-comparison"[^>]*>[\s\S]*?<\/section>/i)?.[0];
assert.ok(block,'Homepage official comparison section missing');
assert.equal((home.match(/id="official-subscription-comparison"/g)||[]).length,1,'Comparison must be unique');
assert.ok(home.indexOf('id="how-group-buy-works"') < home.indexOf('id="official-subscription-comparison"'),'Comparison should follow visual how-it-works section');
assert.ok(home.indexOf('id="official-subscription-comparison"') < home.indexOf('id="guide"'),'Comparison should precede long-form guide');
assert.equal((block.match(/class="sgbt-pricecmp__row"/g)||[]).length,data.items.length);
const format = value=>'$'+Number(value).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(Number(value))?0:2,maximumFractionDigits:2});
for(const item of data.items){
  const legacyPath = JSON.parse(fs.readFileSync('migration/clean-route-map.json','utf8')).find(x=>x.to===item.catalogRoute)?.from;
  assert.ok(legacyPath,'Missing legacy product route for '+item.tool);
  const source = JSON.parse(fs.readFileSync('migration/url-map.json','utf8')).find(x=>x.route===item.catalogRoute);
  assert.ok(source?.content,'Missing CMS mapped product for '+item.tool);
  const product = JSON.parse(fs.readFileSync(source.content,'utf8'));
  const actualPrice = Number(String(product.productHero.price).replace(/[^\d.]/g,''));
  assert.ok(block.includes('href="'+item.catalogRoute+'"'),'Tool URL missing '+item.tool);
  assert.ok(block.includes(format(item.officialMonthly) + '<span>/mo</span>'),'Vendor price missing '+item.tool);
  assert.ok(block.includes(format(actualPrice) + '<span>/mo</span>'),'CMS price missing '+item.tool);
  assert.ok(block.includes(item.officialPlan),'Plan name missing '+item.tool);
  assert.ok(fs.existsSync('dist'+item.catalogRoute+'index.html'),'Missing tool landing page '+item.catalogRoute);
}
assert.ok(block.includes('Shared access') && block.includes('different features, quotas and terms'),'Shared access limitations notice absent');
assert.ok(!block.includes('Check vendor pricing'),'Official prices should be printed instead of outbound vendor-price buttons');
assert.ok(block.includes('href="/tools/"') && block.includes('href="/pricing/"'),'Comparison CTAs missing');
assert.ok(fs.readFileSync('dist/assets/style.css','utf8').includes('sgbt-pricecmp__table'),'Comparison CSS absent');
assert.ok(fs.readFileSync('dist/assets/main.js','utf8').includes('official-subscription-comparison'),'Comparison JavaScript absent');
console.log('Homepage comparison verified for '+data.items.length+' products with source prices and clean URLs.');
