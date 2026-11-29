// Validate approved category grid after Astro production build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCatalog } from '../src/lib/catalog.js';

const home=fs.readFileSync('dist/index.html','utf8');
const config=JSON.parse(fs.readFileSync('content/home-tool-categories.json','utf8'));
const catalog=loadCatalog();
const match=home.match(/<section\b[^>]*id="home-tool-categories"[^>]*>[\s\S]*?<\/section>/i);
assert.ok(match,'New homepage category section not generated');
const section=match[0];
assert.equal((home.match(/id="home-tool-categories"/g)||[]).length,1,'Duplicate homepage category section');
assert.equal((section.match(/class="sgbt-categories__card sgbt-categories__card--/g)||[]).length,8,'Expected eight category cards');
assert.ok(home.indexOf('id="sgbt-why"')<home.indexOf('id="home-tool-categories"'),'Category section moved before Why Choose Us');
assert.ok(home.indexOf('id="home-tool-categories"')<home.indexOf('data-curated-catalog'),'Category section moved after tool catalog');
const routes=new Set(catalog.map(tool=>tool.route));
for (const item of config.categories) {
  let count;
  if(item.kind==='all')count=catalog.length;
  else if(item.kind==='category')count=catalog.filter(tool=>tool.category===item.key).length;
  else if(item.kind==='tools') {
    assert.ok(item.keys.every(slug=>routes.has('/'+slug+'/')),'Subcategory includes missing product '+item.id);
    count=item.keys.length;
  } else throw Error('Unknown category count type');
  assert.ok(count>0,'Category must have real products: '+item.id);
  assert.ok(section.includes(item.name),'Category title missing: '+item.name);
  assert.ok(section.includes('href="'+item.url+'"'),'Category URL missing: '+item.url);
  assert.ok(section.includes('aria-label="'+item.name+', '+count+' tools"'),'Incorrect CMS category count: '+item.name);
  assert.ok(fs.existsSync('dist'+item.url+'index.html'),'Broken category landing page: '+item.url);
}
assert.ok(!section.includes('45+ Tools')&&!section.includes('20+ Tools'),'Unverified competitor counts present');
assert.ok(section.includes('href="/tools/"')&&section.includes('href="/pricing/"'),'Bottom CTAs missing');
assert.ok(home.includes('id="how-group-buy-works"')&&home.includes('id="savings-calculator"'),'Other approved sections missing');
const css=fs.readFileSync('dist/assets/style.css','utf8');
const js=fs.readFileSync('dist/assets/main.js','utf8');
assert.ok(css.includes('sgbt-categories__grid'),'Category CSS missing');
assert.ok(js.includes('home-tool-categories'),'Category animation missing');
console.log('Verified eight real catalog category counts and links with approved responsive design.');
