// Post-build regression for approved SEO task picker. Uses CMS source of truth.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCatalog } from '../src/lib/catalog.js';

const home=fs.readFileSync('dist/index.html','utf8');
const config=JSON.parse(fs.readFileSync('content/home-tool-finder.json','utf8'));
const catalog=loadCatalog();
const norm=text=>String(text||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const byName=new Map(catalog.map(tool=>[norm(tool.name),tool]));
const section=home.match(/<section\b[^>]*id="which-tool-for-which-job"[^>]*>[\s\S]*?<\/section>/i)?.[0];
assert.ok(section,'Task picker missing on generated homepage');
assert.equal((home.match(/id="which-tool-for-which-job"/g)||[]).length,1,'Only one task picker expected');
assert.equal((section.match(/class="sgbt-picker__row"/g)||[]).length,config.rows.length,'Task row count differs from CMS');
assert.ok(home.indexOf('id="official-subscription-comparison"') < home.indexOf('id="which-tool-for-which-job"'),'Quick picker must follow comparison');
assert.ok(home.indexOf('id="which-tool-for-which-job"') < home.indexOf('id="guide"'),'Quick picker must precede long guide');
for(const row of config.rows){
  assert.ok(section.includes(row.task),'Missing task '+row.task);
  assert.ok(section.includes(row.description),'Missing description '+row.task);
  for(const name of row.tools){
    const tool=byName.get(norm(name));
    assert.ok(tool,'Tool missing from live catalog: '+name);
    assert.ok(section.includes('href="'+tool.route+'"'),'Missing clean product link '+tool.route);
    assert.ok(fs.existsSync('dist'+tool.route+'index.html'),'Tool landing page not built: '+tool.route);
  }
}
assert.ok(!/\b(?:All Plans|Pro & Agency|Agency Only)\b/.test(section),'Unverified plan availability claims detected');
assert.equal((section.match(/class="sgbt-picker__check-plan"/g)||[]).length,config.rows.length,'Each row needs a plan CTA');
assert.ok(section.includes('href="/pricing/"') && section.includes('href="/tools/"'),'Bottom CTA destinations missing');
assert.ok(section.includes('usage limits vary by plan'),'Access caveat missing');
const css=fs.readFileSync('dist/assets/style.css','utf8');
const js=fs.readFileSync('dist/assets/main.js','utf8');
assert.ok(css.includes('sgbt-picker__table'),'Task picker responsive CSS missing');
assert.ok(css.includes('prefers-reduced-motion'),'Reduced motion support missing');
assert.ok(js.includes("document.getElementById('which-tool-for-which-job')"),'Task picker animation script missing');
console.log('Homepage task picker verified: '+config.rows.length+' tasks with real product URLs, CTAs and responsive behavior.');
