// Prebuild smoke test for original HTML hooks that must remain compatible
// with the homepage section upgrades. No Astro build required.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=JSON.parse(fs.readFileSync('content/homepage.json','utf8')).html;
const why=/<section\b(?=[^>]*\bid="sgbt-why")([^>]*)>[\s\S]*?<\/section>/i;
const match=source.match(why);
assert.ok(match,'Original Why Choose Us hook missing');
assert.ok(match[0].includes('Everything You Need to'),'Original Why heading changed');
const heading=source.indexOf('Explore Our Tool Categories');
const categoryStart=source.lastIndexOf('<section class="section">',heading);
const categoryStop=source.indexOf('</section>',heading);
assert.ok(heading>=0 && categoryStart>=0 && categoryStop>categoryStart,'Category hook missing');
assert.ok(source.slice(categoryStart,categoryStop).includes('class="cat-grid"'),'Original category grid hook changed');
const guide=source.indexOf('<section class="section section-alt" id="guide">');
assert.ok(guide>=0,'Original guide anchor missing');
assert.ok(source.indexOf('</main> </div> </div>\n</section>',guide)>guide,'Original guide close anchor missing');
console.log('Verified source selectors for Why Choose Us, categories, and guide.');
