// Regression test for the approved interactive homepage savings calculator.
// Check its pre-rendered default totals using live CMS values and vendor data.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { loadCatalog } from '../src/lib/catalog.js';

const home=fs.readFileSync('dist/index.html','utf8');
const data=JSON.parse(fs.readFileSync('content/official-price-comparison.json','utf8'));
const catalog=loadCatalog();
const match=home.match(/<section\b[^>]*id="savings-calculator"[^>]*>[\s\S]*?<\/section>/i);
assert.ok(match,'Approved Savings Calculator missing from homepage');
const html=match[0];
assert.equal((home.match(/id="savings-calculator"/g)||[]).length,1,'Calculator duplicated');
assert.ok(home.indexOf('id="which-tool-for-which-job"') < home.indexOf('id="savings-calculator"'),'Calculator must follow the task picker');
assert.ok(home.indexOf('id="savings-calculator"') < home.indexOf('id="guide"'),'Calculator must precede existing guide');
assert.equal((html.match(/class="sgbt-savings__tool"/g)||[]).length,data.items.length,'Tool count mismatch');
assert.equal((html.match(/type="checkbox"/g)||[]).length,data.items.length,'Expected accessible selection controls');
assert.equal((html.match(/data-savings-months="/g)||[]).length,4,'Expected 1, 3, 6 and 12-month controls');
const money=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
let officialCents=0,sharedCents=0;
for(const [i,item] of data.items.entries()){
  const tool=catalog.find(x=>x.route===item.catalogRoute);
  assert.ok(tool,'Missing CMS product: '+item.catalogRoute);
  const official=Math.round(Number(item.officialMonthly)*100);
  const shared=Math.round(Number(tool.priceNum)*100);
  assert.ok(official>0 && shared>0,'Bad price data for '+item.tool);
  assert.ok(html.includes('data-official="'+item.officialMonthly+'"'),'Vendor price not embedded: '+item.tool);
  assert.ok(html.includes('data-shared="'+tool.priceNum+'"'),'CMS shared price not embedded: '+item.tool);
  assert.ok(html.includes('value="'+tool.route+'"'),'Missing canonical tool route '+tool.route);
  if(i<3){officialCents+=official;sharedCents+=shared;}
}
const display=(key,val)=>assert.ok(html.includes('data-savings-'+key+'>'+val+'<'),key+' initial display mismatch');
display('official',money(officialCents/100));
display('shared',money(sharedCents/100));
display('amount',money((officialCents-sharedCents)/100));
display('percent',Math.round((officialCents-sharedCents)/officialCents*100)+'%');
assert.ok(html.includes('no multi-tool bundle, annual discount'),'Missing truthful comparison methodology');
assert.ok(html.includes('href="/tools/"') && html.includes('href="/pricing/"'),'Missing destinations');
const css=fs.readFileSync('dist/assets/style.css','utf8');
const js=fs.readFileSync('dist/assets/main.js','utf8');
assert.ok(css.includes('.sgbt-savings__grid')&&css.includes('@media(max-width:760px)'),'Missing responsive styles');
assert.ok(js.includes("document.getElementById('savings-calculator')"),'Missing calculator JavaScript');
for(const feature of ['moneyCents','dataset.savingsMonths','data-savings-reset','aria-pressed','prefers-reduced-motion']){
  assert.ok(js.includes(feature),'Missing calculator behavior: '+feature);
}
console.log('Savings calculator verified against CMS prices, dated vendor prices, initial totals, interactions and markup.');
