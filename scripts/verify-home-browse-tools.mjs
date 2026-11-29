// Approved homepage browse section regression. Checks actual catalog products,
// CMS prices and links; prevents invented tool counts and plan entitlements.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { loadCatalog } from '../src/lib/catalog.js';

const home=fs.readFileSync('dist/index.html','utf8');
const config=JSON.parse(fs.readFileSync('content/home-browse-tools.json','utf8'));
const catalog=loadCatalog();
const section=home.match(/<section\b[^>]*class="sgbt-browse[^"]*"[^>]*>[\s\S]*?<\/section>/i)?.[0];
assert.ok(section,'Approved browse tools section missing');
assert.equal((home.match(/class="sgbt-browse section curated-catalog-section"/g)||[]).length,1,'Browse section duplicated');
assert.equal((section.match(/data-catalog-card/g)||[]).length,catalog.length,'Tool card count must equal actual catalog count');
assert.equal((section.match(/data-flagship="true"/g)||[]).length,8,'Exactly 8 featured cards expected');
assert.ok(section.includes('Browse Our')&&section.includes('Group Buy Tools'),'Homepage section heading lost');
assert.ok(!section.includes('203 Tools')&&!section.includes('45 Tools'),'Preview count mistakenly published');
const found=new Set(catalog.map(x=>x.route));
for(const route of config.featuredRoutes) {
  assert.ok(found.has(route),'Featured tool does not exist: '+route);
  assert.ok(section.includes('href="'+route+'"'),'Featured tool product link absent: '+route);
  assert.ok(fs.existsSync('dist'+route+'index.html'),'Featured product page missing: '+route);
}
const ahrefs=catalog.find(x=>x.route==='/ahrefs-group-buy/');
assert.ok(ahrefs,'Ahrefs product missing');
assert.equal(ahrefs.priceNum,20,'Ahrefs CMS price must be $20');
assert.ok(section.includes('$20<small>/mo</small>'),'Ahrefs updated $20 price missing from cards');
assert.ok(section.includes('Browse All '+catalog.length+' Tools'),'Total count not from catalog');
for(const tab of config.filters) {
  const count=tab.key==='all'?catalog.length:tab.key==='more'?catalog.filter(x=>['tools','ecommerce-tools'].includes(x.category)).length:catalog.filter(x=>x.category===tab.key).length;
  assert.ok(section.includes('data-catalog-cat="'+tab.key+'"'),'Missing category filter: '+tab.key);
  assert.ok(section.includes(tab.label+' ('+count+')'),'Category count incorrect: '+tab.key);
}
assert.ok(section.includes('data-catalog-search')&&section.includes('data-catalog-toggle'),'Search or show all missing');
assert.ok(section.includes('href="/tools/"')&&section.includes('href="/pricing/"'),'Bottom CTA missing');
assert.ok(!section.includes('Included in Pro')&&!section.includes('Included in Agency'),'Unverified plan entitlement displayed');
const css=fs.readFileSync('dist/assets/style.css','utf8');
const js=fs.readFileSync('dist/assets/main.js','utf8');
assert.ok(css.includes('sgbt-browse__grid')&&css.includes('sgbt-browse__get'),'Card layout missing');
assert.ok(js.includes('data-catalog-cat')&&js.includes('sgbt-browse--motion'),'Filters/animations missing');
console.log('Approved Browse Tools verified: '+catalog.length+' real tool cards, eight featured, current CMS prices and category filters.');
