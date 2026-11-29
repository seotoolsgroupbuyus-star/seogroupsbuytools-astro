// Ensure every commercial product logo is bundled and served from our own domain.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=process.cwd();
const dir=path.join(root,'content/products');
const productFiles=fs.readdirSync(dir).filter(n=>n.endsWith('.json'));
const seen=new Set();
const errors=[];
for(const file of productFiles){
 const product=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
 const image=String(product.productHero?.image||'').trim();
 if(!image.startsWith('/assets/images/')){errors.push(file+' => missing/non-local image: '+image);continue;}
 if(image.startsWith('http://')||image.startsWith('https://')||image.startsWith('//')){errors.push(file+' => external image URL: '+image);continue;}
 if(image.includes('..')||image.includes('?')){errors.push(file+' => unsafe path: '+image);continue;}
 const local=path.join(root,'public',image.slice(1));
 if(!fs.existsSync(local)||!fs.statSync(local).isFile()){errors.push(file+' => file missing: '+local);continue;}
 if(fs.statSync(local).size<=32){errors.push(file+' => image file empty/small: '+local);continue;}
 seen.add(image);
}
const lib=fs.readFileSync(path.join(root,'src/lib/catalog.js'),'utf8');
assert.ok(lib.includes('const image = isLocalPng ? rawImage : fallbackSvg'),'Catalog no longer prioritizes local tool logos');
const icons=fs.readFileSync(path.join(root,'src/lib/home-ui-icons.js'),'utf8');
assert.ok(icons.includes('const shapes = {')&&icons.includes('export const uiIcon'),'Homepage non-product icon library not embedded');
assert.ok(!icons.includes('http://')&&!icons.includes('https://'),'External SVG icon dependency introduced');
const cta=fs.readFileSync(path.join(root,'src/lib/home-final-cta.js'),'utf8');
assert.ok(cta.includes('sgbt-final__brand-logo')&&cta.includes('tool.image'),'CTA not using locally sourced CMS brand logos');
if(errors.length){
 console.error('PRODUCT LOGO AUDIT: '+errors.length+' failures across '+productFiles.length+' product records\\n'+errors.map((e,i)=>(i+1)+'. '+e).join('\\n'));
 process.exitCode=1;
}else{
 console.log('Local asset audit passed: '+productFiles.length+' product pages, '+seen.size+' unique repository-owned logo files. No external tool-logo dependency.');
}