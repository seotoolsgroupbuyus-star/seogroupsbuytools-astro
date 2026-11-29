// Regression check: all generated pages use the same approved brand art,
// without touching third-party tool icons or CMS source snapshots.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const settings=JSON.parse(fs.readFileSync('content/settings.json','utf8'));
const header=settings.siteChrome.headerLogo;
const footer=settings.siteChrome.footerLogo;
const favicon=settings.faviconUrl;
for(const asset of [header,footer,favicon]){
  assert.ok(asset.startsWith('/assets/'),'Logo asset must be local: '+asset);
  assert.ok(fs.existsSync('dist'+asset),'Missing built logo asset: '+asset);
}
const files=[];
function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,entry.name);
    if(entry.isDirectory())walk(file);
    else if(entry.name==='index.html' && !file.includes('404'))files.push(file);
  }
}
walk('dist');
assert.ok(files.length>=70,'Expected the complete site to be built');
const errors=[];
for(const file of files) {
  const html=fs.readFileSync(file,'utf8');
  const headerRegion=html.match(/<header\b[\s\S]*?<\/header>/i)?.[0]||'';
  const footerRegion=html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0]||'';
  if(headerRegion && !headerRegion.includes('src="'+header+'"')) errors.push('Header logo missing: '+file);
  if(footerRegion && !footerRegion.includes('src="'+footer+'"')) errors.push('Footer logo missing: '+file);
  if(!html.includes('rel="icon" type="image/svg+xml" href="'+favicon+'"'))errors.push('Favicon missing: '+file);
  if(/(?:src|content)=["'](?:\/)?assets\/images\/logo-header\.png["']/i.test(html)) errors.push('Legacy logo still used: '+file);
}
assert.deepEqual(errors,[],'Inconsistent branding after Astro build');
console.log('Verified shared logo and favicon on '+files.length+' rendered pages.');
