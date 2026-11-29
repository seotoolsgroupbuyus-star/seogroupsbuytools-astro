// Checks sitewide root-slug migration outputs after Astro build.
// Fail if legacy category-prefixed URLs leak into sitemap or internal links.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { redirects } from '../src/lib/clean-routes.js';

const base = 'https://seogroupsbuytools.com';
const map = JSON.parse(fs.readFileSync('migration/url-map.json','utf8'));
const routeSet = new Set(map.map(x => x.route));
const locs = [...fs.readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/gi)].map(x => x[1]);
const bad = [];
for (const [old, fresh] of redirects) {
  if (routeSet.has(old) || !(routeSet.has(fresh) || (old.startsWith('/blog/') && locs.includes(base + fresh)))) bad.push('Bad route migration: ' + old + ' -> ' + fresh);
  if (locs.includes(base + old)) bad.push('Legacy URL in sitemap: ' + old);
}
assert.equal(new Set(locs).size,locs.length,'Duplicate sitemap URLs');
for (const item of map.filter(x=>x.route!== '/404/')) {
  const route = item.route;
  const htmlPath = route==='/'?'dist/index.html':path.join('dist',route.slice(1),'index.html');
  if (!fs.existsSync(htmlPath)){bad.push('Missing canonical output: '+route);continue;}
  const html = fs.readFileSync(htmlPath,'utf8');
  const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)/i)?.[1];
  if (canonical !== base+route) bad.push('Canonical mismatch: '+route+' '+canonical);
  if (!locs.includes(base+route)) bad.push('Sitemap missing: '+route);
  const schema=[...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for(const [,json] of schema){try{JSON.parse(json)}catch{bad.push('Broken JSON-LD: '+route)}}
  for(const a of html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)){
    const href=a[1];
    if(/^(#|mailto:|tel:|javascript:|data:)/i.test(href))continue;
    let u;try{u=new URL(href,base+route)}catch{continue}
    if(u.origin!==base)continue;
    const match = u.pathname==='/'?'/':'/'+u.pathname.replace(/^\/+|\/+$/g,'')+'/';
    if(redirects.has(match))bad.push('Legacy internal link: '+route+' -> '+match);
  }
}
assert.deepEqual(bad,[],'Clean URL migration validation failures');
console.log('Clean URL migration validated: '+routeSet.size+' mapped routes and '+redirects.size+' renamed URLs.');
