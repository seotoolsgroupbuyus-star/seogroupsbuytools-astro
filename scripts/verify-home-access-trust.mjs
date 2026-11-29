// Build-output checks for approved access / security / refund transparency.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const home=fs.readFileSync('dist/index.html','utf8');
const data=JSON.parse(fs.readFileSync('content/home-access-trust.json','utf8'));
const sec=home.match(/<section\b[^>]*id="access-security-and-refunds"[^>]*>[\s\S]*?<\/section>/i)?.[0];
assert.ok(sec,'Homepage access transparency section missing');
assert.equal((home.match(/id="access-security-and-refunds"/g)||[]).length,1,'Trust section should appear only once');
assert.equal((sec.match(/class="sgbt-trust__card sgbt-trust__card--/g)||[]).length,5,'Expected five approved feature cards');
assert.equal((sec.match(/class="sgbt-trust__fact"/g)||[]).length,4,'Expected four factual trust bar items');
assert.ok(home.indexOf('id="savings-calculator"') < home.indexOf('id="access-security-and-refunds"'),'Place trust after savings calculator');
assert.ok(home.indexOf('id="access-security-and-refunds"') < home.indexOf('id="guide"'),'Place trust before long guide');
for(const card of data.cards){
 assert.ok(sec.includes(card.title),'Missing card heading '+card.title);
 assert.ok(sec.includes(card.description),'Missing card copy '+card.title);
 assert.ok(sec.includes('href="'+card.url+'"'),'Missing card link '+card.url);
 assert.ok(fs.existsSync('dist'+card.url+'index.html'),'Missing linked destination '+card.url);
}
for(const fact of data.bar){
 assert.ok(sec.includes(fact.label) && sec.includes(fact.detail),'Missing factual trust item '+fact.label);
}
for(const prohibited of [/10,000\+/,/4\.9\/5/,/99\.9%/,/24-hour refund/i,/100% uptime/i,/risk-free/i,/guaranteed refund/i,/24\/7 support/i]){
 assert.ok(!prohibited.test(sec),'Unsubstantiated marketing claim found: '+prohibited);
}
assert.ok(sec.includes('href="/refund-policy/"') && sec.includes('href="/usage-limits/"'),'Policy and access caveats missing');
assert.ok(sec.includes('href="/tools/"') && sec.includes('href="/pricing/"'),'Main CTAs missing');
const css=fs.readFileSync('dist/assets/style.css','utf8');
const js=fs.readFileSync('dist/assets/main.js','utf8');
assert.ok(css.includes('.sgbt-trust__cards') && css.includes('.sgbt-trust__bar'),'Section styles missing');
assert.ok(js.includes('access-security-and-refunds'),'Scroll animation missing');
console.log('Trust section verified: 5 cards, 4 factual items, policy links and no unsupported claims.');
