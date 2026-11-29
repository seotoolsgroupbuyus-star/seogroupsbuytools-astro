// Post-build homepage guide redesign check: preserve original long-form
// article structure and all key sections while adding approved overview.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const home=fs.readFileSync('dist/index.html','utf8');
const original=JSON.parse(fs.readFileSync('content/homepage.json','utf8')).html;
const sourceGuide=original.slice(original.indexOf('<section class="section section-alt" id="guide">'));
const contentEnd=sourceGuide.indexOf('</main> </div> </div>');
assert.ok(contentEnd>0,'Original guide article not found');
const sourceArticle=sourceGuide.slice(0,contentEnd);
const start=home.indexOf('<section class="section section-alt sgbt-guide" id="guide">');
const end=home.indexOf('</main> </div> </div>',start);
assert.ok(start>=0 && end>start,'Approved homepage guide missing');
const guide=home.slice(start,end);
assert.equal((home.match(/id="guide"/g)||[]).length,1,'Duplicate guide section');
assert.equal((guide.match(/class="sgbt-guide__step"/g)||[]).length,3,'Expected three illustrated steps');
assert.equal((guide.match(/class="sgbt-guide__nav-item"/g)||[]).length,4,'Expected four guide navigation links');
for(const href of ['/how-it-works/','/pricing/','/usage-limits/','/privacy-policy/','/tools/']){
 assert.ok(guide.includes('href="'+href+'"'),'Missing guide navigation: '+href);
 assert.ok(fs.existsSync('dist'+href+'index.html'),'Missing destination: '+href);
}
assert.ok(guide.includes('href="#what-is-seo-group-buy-tools"'),'Read Full Guide link broken');
const expectedHeadings=[...sourceArticle.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)]
  .map(m=>m[1].replace(/<[^>]*>/g,'').trim());
for(const heading of expectedHeadings) {
 assert.ok(guide.includes(heading),'Original guide H2 missing: '+heading);
}
for(const sectionId of [...sourceArticle.matchAll(/<section class="content-section" id="([^"]+)"/g)].map(x=>x[1])){
 assert.ok(guide.includes('id="'+sectionId+'"'),'Original long-form guide section removed: '+sectionId);
}
assert.ok(guide.includes('How do group buy SEO tools differ from individual subscriptions?'),'Comparison content missing');
assert.ok(guide.includes('<table')&&guide.includes('Individual Subscription'),'Original comparison table missing');
assert.ok(guide.includes('class="answer-snippet"'),'Original SEO introductory answer missing');
assert.ok(guide.includes('role="main"'),'Original article body container missing');
const css=fs.readFileSync('dist/assets/style.css','utf8');
const js=fs.readFileSync('dist/assets/main.js','utf8');
assert.ok(css.includes('sgbt-guide__intro')&&css.includes('sgbt-guide__nav'),'Responsive guide CSS missing');
assert.ok(js.includes('sgbt-guide--motion'),'Guide entrance animation missing');
console.log('Approved guide overview verified: 3 steps, 4 nav links, preserved article H2s and comparison table.');
