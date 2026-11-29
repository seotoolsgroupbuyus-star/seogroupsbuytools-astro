// Homepage intentionally shows concise SEO editorial content now.
// Original full long-form guide remains in content/homepage.json unchanged.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const generated=fs.readFileSync('dist/index.html','utf8');
const original=JSON.parse(fs.readFileSync('content/homepage.json','utf8')).html;
const copy=JSON.parse(fs.readFileSync('content/home-compact-guide.json','utf8'));
const article=original.match(/<section class="section section-alt" id="guide">[\s\S]*?<\/main> <\/div> <\/div>\n<\/section>/)?.[0];
assert.ok(article,'Full long-form original guide must remain in CMS source');
for(const key of ['what-is-seo-group-buy-tools','how-to-get-started-with-seo-group-buy-tools','what-are-the-references-for-this-page']) assert.ok(article.includes('id="'+key+'"'),'Full CMS guide section removed: '+key);
const guide=generated.match(/<section class="sgbt-editorial" id="guide"[\s\S]*?<\/section>/)?.[0];
assert.ok(guide,'Short editorial homepage guide missing');
assert.equal((generated.match(/id="guide"/g)||[]).length,1,'Duplicate guide ID');
assert.ok(guide.includes(copy.headline),'Concise guide heading absent');
assert.ok(guide.includes(copy.intro),'Concise guide intro absent');
for(const p of copy.paragraphs) assert.ok(guide.includes(p.replace(/&/g,'&amp;'))||guide.includes(p),'Guide text missing');
for(const q of copy.questions) assert.ok(guide.includes(q.question),'Guide FAQ absent: '+q.question);
assert.ok(guide.includes('href="/how-it-works/"')&&guide.includes('href="/tools/"'),'Guide CTA destination missing');
assert.ok(!guide.includes('what-are-the-references-for-this-page'),'Old references should not appear on homepage');
assert.ok(!generated.includes('sgbt-guide__intro'),'Old bulky guide overview still rendered');
const css=fs.readFileSync('dist/assets/style.css','utf8');
assert.ok(css.includes('.sgbt-editorial__inner'),'Compact section CSS missing');
console.log('Compact guide verified, complete long-form article retained in source data.');
