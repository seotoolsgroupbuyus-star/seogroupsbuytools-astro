// Canonical root-slug URL migration. Imported HTML snapshots remain unchanged.
import fs from 'node:fs';
import path from 'node:path';

const mappings = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'migration/clean-route-map.json'), 'utf8'));
export const redirects = new Map(mappings.map(({from,to}) => [from,to]));
export function cleanRoute(route, isProduct = false) {
  if (typeof route !== 'string' || route === '/' || route === '/404/') return route;
  const normalized = '/' + route.replace(/^\/+|\/+$/g, '') + '/';
  if (redirects.has(normalized)) return redirects.get(normalized);
  const slug = normalized.split('/').filter(Boolean).at(-1);
  if (!slug) return '/';
  // Unknown CMS products added later use the same root-level naming convention.
  const finalSlug = isProduct && !slug.endsWith('-group-buy') ? slug + '-group-buy' : slug;
  return '/' + finalSlug + '/';
}
function rewriteTarget(url, oldRoute, site) {
  if (!url || /^(?:#|mailto:|tel:|javascript:|data:|\/\/)/i.test(url)) return url;
  let parsed;
  try { parsed = new URL(url, site + oldRoute); } catch { return url; }
  if (parsed.origin !== site) return url;
  const normalized = parsed.pathname === '/' ? '/' : '/' + parsed.pathname.replace(/^\/+|\/+$/g, '') + '/';
  const target = redirects.get(normalized);
  if (!target) return url;
  return target + parsed.search + parsed.hash;
}
export function rewriteInternalUrls(html, oldRoute, site = 'https://seogroupsbuytools.com') {
  // Rewrite only URL-bearing attributes. Never replace body prose or raw JS/CSS.
  html = html.replace(/\b(href|action)=(["'])(.*?)\2/gi,
    (all,key,quote,value) => key + '=' + quote + rewriteTarget(value,oldRoute,site) + quote);
  html = html.replace(/(<meta\s+[^>]*(?:property|name)=["'](?:og:url|twitter:url)["'][^>]*\bcontent=)(["'])(.*?)\2/gi,
    (all,prefix,quote,value) => prefix + quote + rewriteTarget(value,oldRoute,site) + quote);
  // The canonical is based on the new route even when the source has an override.
  const route = cleanRoute(oldRoute);
  html = html.replace(/(<link\s+rel=["']canonical["']\s+href=)(["'])(.*?)\2/i,
    (all,prefix,quote) => prefix + quote + site + route + quote);
  html = html.replace(/(<meta\s+property=["']og:url["']\s+content=)(["'])(.*?)\2/i,
    (all,prefix,quote) => prefix + quote + site + route + quote);
  return html;
}
