// Validate approved homepage pricing visual and CMS prices after build.
// The standalone /pricing/ detailed page must remain intact.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const settings=JSON.parse(fs.readFileSync('content/settings.json','utf8'));
const home=fs.readFileSync('dist/index.html','utf8');
const pricing=fs.readFileSync('dist/pricing/index.html','utf8');
const section=home.match(/<section\b[^>]*class="pricing-section sgbt-pricing"[^>]*>[\s\S]*?<\/section>/i)?.[0];
assert.ok(section,'Approved redesigned homepage pricing section missing');
assert.equal((home.match(/id="pricing"/g)||[]).length,1,'Duplicate pricing section');
assert.ok(section.includes('Simple,') && section.includes('Transparent Pricing'),'Approved original heading missing');
assert.equal((section.match(/class="sgbt-pricing__card sgbt-pricing__card--/g)||[]).length,3,'Expected three plan cards');
assert.equal((section.match(/class="sgbt-pricing__popular-badge"/g)||[]).length,1,'Expected one highlighted popular plan');
for(const id of ['basic','pro','agency']){
 const plan=settings.plans.find(x=>x.id===id);
 assert.ok(plan,'CMS plan absent: '+id);
 const card=section.match(new RegExp('<article class="sgbt-pricing__card sgbt-pricing__card--'+id+'[^"]*"[^>]*>[\\s\\S]*?<\\/article>','i'))?.[0];
 assert.ok(card,'CMS pricing card missing: '+id);
 assert.ok(card.includes('>'+plan.price+'</strong>'),'CMS plan price mismatch: '+id);
 assert.ok(card.includes('Choose '+plan.name),'Choose plan CTA missing '+id);
 assert.ok(card.includes('href="'+plan.checkoutUrl+'"'),'Checkout URL differs from CMS: '+id);
}
assert.ok(section.includes('class="plan-comparison-wrap" id="pricing-comparison"'),'Original comparison table must remain visible');
assert.ok(section.includes('href="/tools/"'),'Explore tools CTA missing');
assert.ok(section.includes('href="#pricing-comparison"'),'Compare features scroll CTA missing');
assert.ok(section.includes('Features and tool availability depend on plan'),'Plan caveat missing');
assert.ok(pricing.includes('Plan &amp; Tier Comparison'),'Separate pricing detail page changed');
assert.ok(!pricing.includes('sgbt-pricing__grid'),'Homepage-only redesign leaked onto separate pricing page');
const css=fs.readFileSync('dist/assets/style.css','utf8');
const js=fs.readFileSync('dist/assets/main.js','utf8');
assert.ok(css.includes('sgbt-pricing__grid') && css.includes('sgbt-pricing__card--popular'),'Pricing design CSS missing');
assert.ok(js.includes('sgbt-pricing--motion'),'Scroll entrance behavior missing');
console.log('Approved homepage pricing verified from CMS plans, three cards, checkout links and comparison table.');
