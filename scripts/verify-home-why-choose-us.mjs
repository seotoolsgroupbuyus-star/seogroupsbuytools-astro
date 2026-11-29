// Sitewide regression for the approved redesign of the existing Why Choose Us section.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const home = fs.readFileSync('dist/index.html','utf8');
const config = JSON.parse(fs.readFileSync('content/home-why-choose-us.json','utf8'));
const section = home.match(/<section\b[^>]*id="sgbt-why"[^>]*>[\s\S]*?<\/section>/i)?.[0];
assert.ok(section,'Existing Why Choose Us homepage section missing');
assert.equal((home.match(/id="sgbt-why"/g)||[]).length,1,'Why Choose Us duplicated');
assert.ok(section.includes('class="sgbt-why-new"'),'Old section not replaced with approved layout');
assert.ok(section.includes('Everything You Need to') && section.includes('Grow Online'),'Original homepage title not preserved');
assert.equal((section.match(/class="sgbt-why-new__card sgbt-why-new__card--/g)||[]).length,3,'Expected three approved cards');
for(const item of config.cards) {
  assert.ok(section.includes(item.title),'Missing card title: '+item.title);
  assert.ok(section.includes(item.description),'Missing card description: '+item.title);
  assert.ok(section.includes('href="'+item.url+'"'),'Missing approved CTA destination: '+item.url);
  assert.ok(fs.existsSync('dist'+item.url+'index.html'),'CTA target not built: '+item.url);
}
for(const item of config.actions) {
  assert.ok(section.includes('href="'+item.url+'"'),'Missing section CTA: '+item.url);
}
assert.ok(!/Save Up to 96%|90%\+ Uptime|24\/7 support|\$500\+\/month/i.test(section),'Unverified legacy marketing claim survived redesign');
assert.ok(home.indexOf('id="sgbt-why"') < home.indexOf('id="how-group-buy-works"'),'Why Choose Us unexpectedly moved');
assert.ok(home.includes('id="official-subscription-comparison"') && home.includes('id="savings-calculator"'),'Approved later sections missing');
const css = fs.readFileSync('dist/assets/style.css','utf8');
const js = fs.readFileSync('dist/assets/main.js','utf8');
assert.ok(css.includes('sgbt-why-new__cards') && css.includes('sgbt-why-new__visual'),'Approved responsive card styling missing');
assert.ok(css.includes('prefers-reduced-motion'),'Reduced motion styles missing');
assert.ok(js.includes('sgbt-why-new'),'Why Choose Us scroll animation missing');
console.log('Verified original headline, three updated cards, five links and no unsupported claims.');
