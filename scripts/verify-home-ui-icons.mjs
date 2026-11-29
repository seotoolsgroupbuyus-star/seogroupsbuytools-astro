// Pre-build guard for professional homepage UI icons.
// Product logos are CMS image assets and must not be changed by this pass.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { iconBody, uiIcon } from '../src/lib/home-ui-icons.js';
const dataFiles=[
 'content/home-why-choose-us.json',
 'content/home-tool-categories.json',
 'content/home-browse-tools.json',
 'content/home-tool-finder.json',
 'content/home-access-trust.json'
];
const classes=['src/lib/home-why-choose-us.js','src/lib/home-tool-categories.js','src/lib/home-browse-tools.js','src/lib/home-how-it-works.js','src/lib/home-tool-finder.js','src/lib/home-access-trust.js','src/lib/home-pricing-redesign.js','src/lib/home-final-cta.js','src/lib/home-compact-guide.js','src/lib/toolcookies-hero.js'];
let total=0;
for(const f of dataFiles){
 const text=fs.readFileSync(f,'utf8');
 const keys=[...text.matchAll(/"icon"\s*:\s*"([^"]+)"/g)].map(m=>m[1]);
 for(const key of keys){
   assert.ok(iconBody(key).includes('<'),'Icon body unavailable: '+key+' in '+f);
   assert.ok(uiIcon(key).includes('class="sgbt-ui-icon"'),'SVG rendering missing: '+key);
   total++;
 }
}
for(const p of classes){
 const source=fs.readFileSync(p,'utf8');
 assert.ok(source.includes("home-ui-icons.js"),'Icon pack import missing in '+p);
 await import('../'+p);
}
const hero=fs.readFileSync('src/lib/toolcookies-hero.js','utf8');
assert.ok(!hero.includes('class="float float--l1"')&&!hero.includes('class="float float--r1"'),'Hero floating clutter returned');
const final=fs.readFileSync('src/lib/home-final-cta.js','utf8');
assert.ok(!final.includes('<div class="sgbt-final__tile sgbt-final__tile--ahrefs">a</div>'),'Fake logo character still present');
assert.ok(final.includes('sgbt-final__brand-logo'),'Final CTA real brand logo assets not used');
const browse=fs.readFileSync('src/lib/home-browse-tools.js','utf8');
assert.ok(browse.includes('item.image'),'Existing tool logos no longer CMS driven');
console.log('Verified '+total+' CMS UI icon keys and '+classes.length+' home modules; product logo sources unchanged.');
