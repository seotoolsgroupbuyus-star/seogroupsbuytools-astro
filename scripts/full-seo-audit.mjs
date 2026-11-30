// Generated-output SEO quality audit. Read-only: never changes CMS content.
import fs from 'node:fs';
import path from 'node:path';
import { cleanRoute } from '../src/lib/clean-routes.js';

const ROOT='dist', SITE='https://seogroupsbuytools.com';
const errors=[],warnings=[],pages=[], seenTitle=new Map(),seenDesc=new Map(),seenCanon=new Map();
const flag=(list,rule,route,detail='')=>list.push({rule,route,detail});
const decode=s=>String(s??'').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/\s+/g,' ').trim();
const textOf=s=>decode(String(s??'').replace(/<[^>]*>/g,' '));
function matches(s,re){return [...s.matchAll(re)];}
function attrs(tag){
 const o={};for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))o[m[1].toLowerCase()]=decode(m[2]??m[3]);
 return o;
}
function headTags(html,tag){return matches(html,new RegExp('<'+tag+'\\b[^>]*>','gi')).map(x=>attrs(x[0]));}
function meta(html,key,isProperty=false){return headTags(html,'meta').filter(x=>x[isProperty?'property':'name']===key);}
function walk(dir){
 if(!fs.existsSync(dir))return [];
 return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.name==='index.html'?[path.join(dir,e.name)]:[]);
}
const sitemap=fs.existsSync(path.join(ROOT,'sitemap.xml'))?fs.readFileSync(path.join(ROOT,'sitemap.xml'),'utf8'):'';
const locs=matches(sitemap,/<loc>([^<]+)<\/loc>/g).map(m=>decode(m[1]));
const sitemapSet=new Set(locs);
if(!locs.length)flag(errors,'sitemap-empty','/');if(sitemapSet.size!==locs.length)flag(errors,'sitemap-duplicate','/');
// Only indexable sitemap pages: redirect HTML and utility output are not content pages.
const productRoutes=new Set(fs.readdirSync('content/products').filter(f=>f.endsWith('.json')).map(f=>{
 const product=JSON.parse(fs.readFileSync(path.join('content/products',f),'utf8'));
 return cleanRoute(product.route,true);
}));
const files=walk(ROOT).filter(file=>{
 const r='/'+path.relative(ROOT,path.dirname(file)).split(path.sep).filter(Boolean).join('/')+'/';
 return sitemapSet.has(SITE+(r==='//'?'/':r));
});
for(const loc of locs){
 if(!loc.startsWith(SITE+'/')){flag(errors,'sitemap-off-domain',loc);continue}
 const route=new URL(loc).pathname;
 const target=path.join(ROOT,route==='/'?'index.html':route.slice(1)+'index.html');
 if(!fs.existsSync(target))flag(errors,'sitemap-page-missing',route);
}
for(const file of files){
 const route='/'+path.relative(ROOT,path.dirname(file)).split(path.sep).filter(Boolean).join('/')+'/';
 const cleanRoute=route==='//'?'/':route, html=fs.readFileSync(file,'utf8');
 const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]||html;
 const titles=matches(head,/<title\b[^>]*>([\s\S]*?)<\/title>/gi).map(m=>textOf(m[1]));
 const descs=meta(head,'description').map(x=>x.content||'');
 const canon=headTags(head,'link').filter(x=>(x.rel||'').toLowerCase()==='canonical').map(x=>x.href||'');
 const robots=meta(head,'robots').map(x=>x.content||'');
 const ogTitle=meta(head,'og:title',true),ogDesc=meta(head,'og:description',true),ogUrl=meta(head,'og:url',true);
 const twTitle=meta(head,'twitter:title'),twDesc=meta(head,'twitter:description');
 const h=matches(html,/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi).map(x=>({level:Number(x[1]),text:textOf(x[2])}));
 const title=titles[0]||'',desc=descs[0]||'',canonical=canon[0]||'';
 const is404=cleanRoute==='/404/';
 const report={route:cleanRoute,title,titleLength:title.length,descriptionLength:desc.length,canonical,h1Count:h.filter(x=>x.level===1).length,headings:h.length,images:0,missingAlt:0,schemas:[],issues:[]};
 const bad=(rule,detail='',fatal=true)=>{flag(fatal?errors:warnings,rule,cleanRoute,detail);report.issues.push(rule)};
 if(is404){pages.push(report);continue}
 if(titles.length!==1)bad('title-count',String(titles.length));
 if(descs.length!==1)bad('description-count',String(descs.length));
 if(canon.length!==1)bad('canonical-count',String(canon.length));
 if(robots.length!==1)bad('robots-count',String(robots.length));
 if(!h.some(x=>x.level===1)||h.filter(x=>x.level===1).length!==1)bad('h1-count',String(report.h1Count));
 if(h.filter(x=>x.level===1).some(x=>!x.text))bad('h1-empty');
 if(title.length>70||title.length<20)bad('title-length',String(title.length),false);
 if(desc.length>165||desc.length<55)bad('description-length',String(desc.length),false);
 if(!canonical.startsWith(SITE+'/') || canonical!==SITE+cleanRoute)bad('canonical-not-self',canonical);
 if(robots.some(x=>/noindex|nofollow/i.test(x)))bad('published-noindex',robots.join(','));
 if(!sitemapSet.has(SITE+cleanRoute))bad('sitemap-missing-route');
 if(ogTitle.length!==1||ogDesc.length!==1||ogUrl.length!==1)bad('open-graph-required-tags',[ogTitle.length,ogDesc.length,ogUrl.length].join(','),false);
 if(twTitle.length!==1||twDesc.length!==1)bad('twitter-metadata-missing',[twTitle.length,twDesc.length].join(','),false);
 if(ogTitle[0]?.content && decode(ogTitle[0].content)!==title)bad('og-title-mismatch','',false);
 if(ogDesc[0]?.content && decode(ogDesc[0].content)!==desc)bad('og-description-mismatch','',false);
 if(twTitle[0]?.content && decode(twTitle[0].content)!==title)bad('twitter-title-mismatch','',false);
 if(twDesc[0]?.content && decode(twDesc[0].content)!==desc)bad('twitter-description-mismatch','',false);
 if(ogUrl[0]?.content && ogUrl[0].content!==canonical)bad('og-url-mismatch',ogUrl[0].content,false);
 let last=0;for(const x of h){if(last && x.level>last+1)bad('heading-level-jump','H'+last+' to H'+x.level,false);last=x.level}
 const imgs=matches(html,/<img\b[^>]*>/gi).map(x=>attrs(x[0]));
 report.images=imgs.length;report.missingAlt=imgs.filter(x=>!Object.hasOwn(x,'alt')).length;
 if(report.missingAlt)bad('images-without-alt',String(report.missingAlt),false);
 for(const img of imgs){const src=img.src||'';if(src.startsWith('/assets/')&&!fs.existsSync(path.join(ROOT,src.slice(1))))bad('missing-image-asset',src,false)}
 const schemas=matches(html,/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
 const types=[],productNodes=[];
 for(const s of schemas){try{const obj=JSON.parse(s[1]);const data=Array.isArray(obj)?obj:[obj];for(const item of data){for(const node of (Array.isArray(item['@graph'])?item['@graph']:[item])){const t=node['@type'];types.push(...(Array.isArray(t)?t:t?[t]:[]));if(t==='Product'){productNodes.push(node);if(!node.name||!node.url)bad('product-schema-core-missing')}}}}catch(e){bad('invalid-jsonld',e.message)}}
 report.schemas=types;
 if(productRoutes.has(cleanRoute)&&productNodes.length){
   const product=productNodes[0];
   const norm=s=>decode(s).toLowerCase().replace(/\\b(group buy|shared access)\\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();
   const visible=h.find(x=>x.level===1)?.text||'';
   if(norm(product.name)!==norm(visible) && !norm(visible).startsWith(norm(product.name)+' '))bad('product-h1-schema-name-mismatch',String(product.name)+' vs '+visible,false);
   if(!product.image?.length)bad('product-schema-image-missing','',false);
   if(!product.offers?.price)bad('product-schema-offer-price-missing','',false);
   if(product.url!==canonical)bad('product-schema-url-mismatch',String(product.url),false);
 }
 if(!schemas.length)bad('no-jsonld','',false);
 if(productRoutes.has(cleanRoute)&&!types.includes('Product'))bad('product-schema-missing','',false);
 if(types.includes('Product')&&!types.includes('BreadcrumbList'))bad('product-breadcrumb-missing','',false);
 if(title){const key=title.toLowerCase();seenTitle.set(key,[...(seenTitle.get(key)||[]),cleanRoute])}
 if(desc){const key=desc.toLowerCase();seenDesc.set(key,[...(seenDesc.get(key)||[]),cleanRoute])}
 if(canonical){seenCanon.set(canonical,[...(seenCanon.get(canonical)||[]),cleanRoute])}
 pages.push(report);
}
for(const [kind,map] of [['duplicate-title',seenTitle],['duplicate-description',seenDesc],['duplicate-canonical',seenCanon]]){
 for(const [value,routes] of map)if(routes.length>1)flag(errors,kind,routes[0],routes.join(', '));
}
const summary={pages:pages.length, sitemapUrls:locs.length, errors:errors.length,warnings:warnings.length,oneH1Pages:pages.filter(p=>p.h1Count===1).length, pagesWithHeadingIssues:pages.filter(p=>p.issues.some(i=>i.startsWith('h1-')||i==='heading-level-jump')).length,duplicateTitleGroups:errors.filter(x=>x.rule==='duplicate-title').length,duplicateDescriptionGroups:errors.filter(x=>x.rule==='duplicate-description').length};
fs.mkdirSync('audit-results',{recursive:true});
fs.writeFileSync('audit-results/full-seo-audit.json',JSON.stringify({summary,errors,warnings,pages},null,2)+'\n');
console.log(JSON.stringify({summary,errors:errors.slice(0,35),warnings:warnings.slice(0,35)},null,2));
if(errors.length)process.exitCode=1;
