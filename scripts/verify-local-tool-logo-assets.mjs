// Ensure every commercial product logo is bundled and served from our own domain.
// Decorative homepage UI icons are inline local SVG markup, never third-party URLs.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=process.cwd();
const dir=path.join(root,'content/products');
const productFiles=fs.readdirSync(dir).filter(n=>n.endsWith('.json'));
const seen=new Set();
for(const file of productFiles){
 const product=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
 const image=String(product.productHero?.image||'').trim();
 assert.ok(image.startsWith('/assets/images/'),'Non-local or missing product logo in '+file+': '+image);
 assert.ok(!/^(?:https?:)?\/\//i.test(image),'External logo URL not allowed: '+file);
 assert.ok(!image.includes('..')&&!image.includes('?'),'Unsafe product logo path: '+file);
 const local=path.join(root,'public',image.slice(1));
 assert.ok(fs.existsSync(local)&&fs.statSync(local).isFile(),'Product logo missing from repository: '+local);
 const size=fs.statSync(local).size;
 assert.ok(size>32,'Product logo file too small or empty: '+file);
 seen.add(image);
}
const lib=fs.readFileSync(path.join(root,'src/lib/catalog.js'),'utf8');
assert.ok(lib.includes('const image = isLocalPng ? rawImage : fallbackSvg'),'Catalog no longer prioritizes local tool logos');
const icons=fs.readFileSync(path.join(root,'src/lib/home-ui-icons.js'),'utf8');
assert.ok(icons.includes('const shapes = {')&&icons.includes('export const uiIcon'),'Homepage non-product icon library not embedded');
assert.ok(!/https?:\/\//.test(icons),'External SVG icon dependency introduced');
const cta=fs.readFileSync(path.join(root,'src/lib/home-final-cta.js'),'utf8');
assert.ok(cta.includes('sgbt-final__brand-logo')&&cta.includes('tool.image'),'CTA not using locally sourced CMS brand logos');
console.log('Local asset audit passed: '+productFiles.length+' product pages, '+seen.size+' unique repository-owned logo files, inline UI SVG icons. No external tool-logo dependency.');
