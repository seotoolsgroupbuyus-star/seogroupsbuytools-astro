// Post-build regression for the approved homepage How It Works section.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const home = fs.readFileSync('dist/index.html', 'utf8');
const section = home.match(/<section\b[^>]*class="sgbt-hiw"[^>]*>[\s\S]*?<\/section>/i)?.[0];
assert.ok(section, 'Homepage how-it-works section missing');
assert.equal((home.match(/id="how-group-buy-works"/g) || []).length, 1, 'Section must appear exactly once');
for (const value of [
  'GET STARTED IN 3 STEPS',
  'How Group Buy',
  'Choose Your Tool',
  'Complete Payment',
  'Access Your Tools',
  'Explore All Tools',
  'See How It Works',
  'href="/tools/"',
  'href="/how-it-works/"',
]) {
  assert.ok(section.includes(value), 'Missing required approved section content: ' + value);
}
assert.equal((section.match(/class="sgbt-hiw__step"/g) || []).length, 3, 'Expected three workflow steps');
assert.ok(section.indexOf('Choose Your Tool') < section.indexOf('Complete Payment'));
assert.ok(section.indexOf('Complete Payment') < section.indexOf('Access Your Tools'));
assert.ok(home.indexOf('id="pricing"') >= 0 || home.includes('class="pricing-section"'), 'Existing pricing removed');
assert.ok(home.includes('id="guide"'), 'Existing guide removed');
assert.ok(home.indexOf('id="how-group-buy-works"') < home.indexOf('id="guide"'), 'Visual guide should precede long guide');
const css = fs.readFileSync('dist/assets/style.css', 'utf8');
const js = fs.readFileSync('dist/assets/main.js', 'utf8');
assert.ok(css.includes('sgbt-hiw__grid'), 'Responsive section CSS missing');
assert.ok(css.includes('prefers-reduced-motion'), 'Reduced-motion CSS missing');
assert.ok(js.includes('how-group-buy-works'), 'Section scroll behavior missing');
for (const href of ['/tools/', '/how-it-works/']) {
  const dest = 'dist/' + href.slice(1) + 'index.html';
  assert.ok(fs.existsSync(dest), 'Section link destination missing: ' + href);
}
console.log('Approved homepage three-step section, CTAs, CSS and scroll behavior verified.');
