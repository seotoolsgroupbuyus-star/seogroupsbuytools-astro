// Check only the remaining homepage areas were revised.
// Existing redesigned sections and SEO title retain their original contracts.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { loadCatalog } from '../src/lib/catalog.js';
const home=fs.readFileSync('dist/index.html','utf8');
const original=JSON.parse(fs.readFileSync('content/homepage.json','utf8'));
const catalog=loadCatalog();
const heroCopy=JSON.parse(fs.readFileSync('content/home-premium-hero.json','utf8'));
assert.ok(home.includes('class="tc-hero" id="home-hero"'),'Existing functional hero has been removed');
assert.ok(home.includes('data-hero-finder')&&home.includes('hero-finder-data'),'Tool search functionality lost');
assert.ok(home.includes('sgbt-hero-premium__showcase'),'Premium workspace unavailable');
assert.ok(home.includes(heroCopy.eyebrow),'New hero eyebrow missing');
assert.equal((home.match(/class="sgbt-hero-premium__product"/g)||[]).length,4,'Expected four CMS-priced hero tools');
for(const route of ['/ahrefs-group-buy/','/semrush-group-buy/','/canva-pro-group-buy/','/moz-pro-group-buy/']) {
 const tool=catalog.find(x=>x.route===route);
 assert.ok(tool,'Source CMS tool missing: '+route);
 assert.ok(home.includes('href="'+route+'"'),'Hero tool link missing '+route);
 assert.ok(home.includes(tool.price+'<small>/mo</small>'),'CMS price absent from featured tool: '+route);
}
assert.ok(home.includes('class="site-header sgbt-premium-nav"'),'Homepage header styling hook absent');
assert.ok(home.includes('class="site-footer sgbt-premium-footer"'),'Homepage footer styling hook absent');
assert.ok(home.includes('id="home-tool-categories"'),'Approved category section missing');
assert.ok(home.includes('class="sgbt-browse section curated-catalog-section"'),'Approved browse section missing');
assert.ok(home.includes('class="pricing-section sgbt-pricing"'),'Approved pricing section missing');
assert.ok(home.includes('id="how-group-buy-works"'),'Approved How It Works section missing');
assert.ok(home.includes('id="official-subscription-comparison"'),'Approved comparison missing');
assert.ok(home.includes('id="which-tool-for-which-job"'),'Approved tool finder missing');
assert.ok(home.includes('id="savings-calculator"'),'Approved savings section missing');
assert.ok(home.includes('id="access-security-and-refunds"'),'Approved security section missing');
assert.ok(home.includes('class="sgbt-final" id="get-started"'),'Approved final CTA missing');
assert.ok(original.html.includes('<section class="section section-alt" id="guide">'),'CMS long content source altered');
const css=fs.readFileSync('dist/assets/tc-hero.css','utf8');
assert.ok(css.includes('.sgbt-hero-premium__showcase'),'Premium hero styling missing');

const heroSource=fs.readFileSync('src/lib/toolcookies-hero.js','utf8');
assert.ok(!heroSource.includes('class="float float--l1"')&&!heroSource.includes('class="float float--r1"'),'Heading-obscuring float cards still in hero source');
assert.ok(!home.includes('class="float float--l1"')&&!home.includes('class="float float--r1"'),'Overlapping float cards still render');
assert.ok(home.includes('href="/assets/home-motion.css"')&&home.includes('src="/assets/home-motion.js"'),'Homepage animation assets missing');
const motionStyles=fs.readFileSync('dist/assets/home-motion.css','utf8');
const motionJS=fs.readFileSync('dist/assets/home-motion.js','utf8');
assert.ok(motionStyles.includes('.sgbt-hero-premium__showcase')&&motionStyles.includes('.sgbt-pricing__card:hover'),'Premium workspace and pricing motion CSS missing');
assert.ok(motionJS.includes('IntersectionObserver')&&motionJS.includes('Element.prototype.animate'),'Staggered native animation system missing');
assert.ok(motionJS.includes('prefers-reduced-motion')&&motionStyles.includes('prefers-reduced-motion'),'Reduced motion preference ignored');
assert.ok(!motionJS.includes('gsap')&&!motionJS.includes('jquery'),'Animation must remain dependency-free');

console.log('Remaining homepage hero/navigation/footer verified, all approved sections still present.');
