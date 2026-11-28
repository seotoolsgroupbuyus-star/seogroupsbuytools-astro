// Compute real click depth from generated HTML links. URL folders are not depth.
// No network calls. This audit describes the current Astro build only.
import fs from 'node:fs';
import path from 'node:path';

const base='https://seogroupsbuytools.com';
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const routes=[...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1].replace(/&amp;/g,'&')).pathname))];
const routeSet=new Set(routes);
const pathFor=route=>route==='/'?'dist/index.html':path.join('dist',route.slice(1),'index.html');
const outgoing=new Map(), incoming=new Map(routes.map(r=>[r,new Map()]));
const vague=[], broken=[], missing=[];
const normalize=r=>r==='/'?'/':r.endsWith('/')?r:r+'/';
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&(?:amp|nbsp);/g,' ').replace(/\s+/g,' ').trim();
for(const route of routes){
 const file=pathFor(route);
 if(!fs.existsSync(file)){missing.push(route);continue;}
 const html=fs.readFileSync(file,'utf8');
 const links=new Map();
 for(const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)){
  const href=m[1].match(/\bhref\s*=\s*(["'])(.*?)\1/i)?.[2];
  if(!href||/^(#|mailto:|tel:|javascript:|data:)/i.test(href))continue;
  let url;try{url=new URL(href,base+route)}catch{continue}
  if(url.origin!==base||/\.[a-z0-9]{2,8}$/i.test(url.pathname))continue;
  const target=normalize(url.pathname);
  const label=clean(m[2])||(m[1].match(/aria-label=["']([^"']+)/i)?.[1]||m[2].match(/alt=["']([^"']+)/i)?.[1]||'');
  if(!routeSet.has(target)){broken.push({source:route,target,anchor:label});continue;}
  if(!links.has(target))links.set(target,[]);
  if(label&&!links.get(target).includes(label))links.get(target).push(label);
  if(/^(click here|here|read more|learn more|view more|more|details)$/i.test(label))
   vague.push({source:route,target,anchor:label});
  if(!incoming.get(target).has(route))incoming.get(target).set(route,[]);
  if(label&&!incoming.get(target).get(route).includes(label))incoming.get(target).get(route).push(label);
 }
 outgoing.set(route,links);
}
const depth=new Map([['/',0]]),queue=['/'];
for(let i=0;i<queue.length;i++){
 const parent=queue[i];
 for(const next of outgoing.get(parent)?.keys()||[]){
  if(!depth.has(next)){depth.set(next,depth.get(parent)+1);queue.push(next)}
 }
}
const stats=routes.map(route=>({
 route,
 depth:depth.get(route)??null,
 uniqueInlinks:incoming.get(route)?.size||0,
 uniqueOutlinks:outgoing.get(route)?.size||0,
 inboundSources:[...(incoming.get(route)?.entries()||[])].slice(0,12).map(([source,anchors])=>({source,anchors:anchors.slice(0,3)})),
 type:route==='/'?'homepage':/^(\/seo-tools\/|\/design-tools\/|\/spy-tools\/|\/ai-writing-tools\/|\/ecommerce-tools\/|\/tools\/)[^/]+\/$/.test(route)?'product':route==='/pricing/'||route==='/pricing/combo-plans/'?'pricing':'other'
})).sort((a,b)=>(b.depth??999)-(a.depth??999)||a.uniqueInlinks-b.uniqueInlinks);
const summary={
 pages:routes.length,
 reachable:stats.filter(x=>x.depth!==null).length,
 orphaned:stats.filter(x=>x.route!=='/'&&x.uniqueInlinks===0).length,
 weaklyLinked:stats.filter(x=>x.route!=='/'&&x.uniqueInlinks===1).length,
 deepFourPlus:stats.filter(x=>x.depth!==null&&x.depth>=4).length,
 unreachable:stats.filter(x=>x.depth===null).length,
 productsDeepFourPlus:stats.filter(x=>x.type==='product'&&(x.depth===null||x.depth>=4)).length,
 genericAnchorPairs:vague.length,
 brokenPairs:broken.length,
 maxDepth:Math.max(...stats.filter(x=>x.depth!==null).map(x=>x.depth)),
 missingFiles:missing.length
};
fs.mkdirSync('audit-results',{recursive:true});
fs.writeFileSync('audit-results/internal-architecture-audit.json',JSON.stringify({summary,pages:stats,genericAnchors:vague,brokenLinks:broken,missingFiles:missing},null,2)+'\n');
const escape=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
fs.writeFileSync('audit-results/internal-architecture-pages.csv',
 ['URL,Crawl Depth,Unique Inlinks,Unique Outlinks,Page Type',...stats.map(x=>[x.route,x.depth??'unreachable',x.uniqueInlinks,x.uniqueOutlinks,x.type].map(escape).join(','))].join('\n')+'\n');
console.log('INTERNAL ARCHITECTURE SUMMARY '+JSON.stringify(summary));
console.log('WEAK OR DEEP MONEY PAGES '+JSON.stringify(stats.filter(x=>['product','pricing'].includes(x.type)&&(x.depth===null||x.depth>=3||x.uniqueInlinks<=2)).slice(0,60).map(({route,depth,uniqueInlinks})=>({route,depth,uniqueInlinks}))));
console.log('ORPHAN AND DEEP PAGES '+JSON.stringify(stats.filter(x=>x.depth===null||x.depth>=4||x.uniqueInlinks<=1).slice(0,60).map(({route,depth,uniqueInlinks})=>({route,depth,uniqueInlinks}))));
console.log('GENERIC ANCHORS '+JSON.stringify(vague.slice(0,35)));
console.log('BROKEN LINK EXAMPLES '+JSON.stringify(broken.slice(0,45)));
if(missing.length||broken.length)process.exitCode=1;
