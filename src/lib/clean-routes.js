// Canonical root-slug URL migration. Imported CMS HTML snapshots stay immutable.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const mappings = JSON.parse(fs.readFileSync(path.join(root, 'migration/clean-route-map.json'), 'utf8'));
const routeRecords = JSON.parse(fs.readFileSync(path.join(root, 'migration/url-map.json'), 'utf8'));
export const redirects = new Map(mappings.map(({from,to}) => [from,to]));
// CMS blog entries also move from /blog/post-name/ to /post-name/.
const postDir = path.join(root, 'content/posts');
if (fs.existsSync(postDir)) {
  for (const file of fs.readdirSync(postDir).filter(x => x.endsWith('.json'))) {
    const slug = file.slice(0,-5);
    redirects.set('/blog/' + slug + '/', '/' + slug + '/');
  }
}
const publishedRoutes = new Set(routeRecords.map(x => x.route));
for (const [from,to] of redirects) if (from.startsWith('/blog/')) publishedRoutes.add(to);

function routePath(value) {
  if (!value || value === '/') return '/';
  return '/' + String(value).replace(/^\/+|\/+$/g,'') + '/';
}
export function cleanRoute(route, isProduct = false) {
  if (typeof route !== 'string' || route === '/' || route === '/404/') return route;
  const normalized = routePath(route);
  if (redirects.has(normalized)) return redirects.get(normalized);
  const slug = normalized.split('/').filter(Boolean).at(-1);
  const finalSlug = isProduct && !slug.endsWith('-group-buy') ? slug + '-group-buy' : slug;
  return '/' + finalSlug + '/';
}
function rewriteTarget(url, oldRoute, site) {
  if (!url || /^(?:#|mailto:|tel:|javascript:|data:|\/\/)/i.test(url)) return url;
  const absoluteInput = /^https?:\/\//i.test(url);
  let parsed;
  try { parsed = new URL(url, site + oldRoute); } catch { return url; }
  if (parsed.origin !== site) return url;
  const rawPath = routePath(parsed.pathname);
  let target = redirects.get(rawPath) || (publishedRoutes.has(rawPath) ? rawPath : null);
  if (!target && !url.startsWith('/') && !absoluteInput) {
    // Imported pages often contain root-relative-looking links without the
    // leading slash (e.g. "seo-tools/ahrefs/"). Resolve these from site root.
    const rootUrl = new URL(url.replace(/^\.\//, ''), site + '/');
    const candidate = routePath(rootUrl.pathname);
    target = redirects.get(candidate) || (publishedRoutes.has(candidate) ? candidate : null);
  }
  if (!target) return url;
  return target + parsed.search + parsed.hash;
}
export function rewriteInternalUrls(html, oldRoute, site = 'https://seogroupsbuytools.com', publishedRoute = null) {
  // Only rewrite URL-bearing attributes, never body prose or inline scripts.
  html = html.replace(/\b(href|action)=(["'])(.*?)\2/gi,
    (all,key,quote,value) => key + '=' + quote + rewriteTarget(value,oldRoute,site) + quote);
  html = html.replace(/(<meta\s+[^>]*(?:property|name)=["'](?:og:url|twitter:url)["'][^>]*\bcontent=)(["'])(.*?)\2/gi,
    (all,prefix,quote,value) => prefix + quote + rewriteTarget(value,oldRoute,site) + quote);
  const route = publishedRoute || cleanRoute(oldRoute);
  html = html.replace(/(<link\s+rel=["']canonical["']\s+href=)(["'])(.*?)\2/i,
    (all,prefix,quote) => prefix + quote + site + route + quote);
  html = html.replace(/(<meta\s+property=["']og:url["']\s+content=)(["'])(.*?)\2/i,
    (all,prefix,quote) => prefix + quote + site + route + quote);
  html = html.replace(/(<script\s+type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (all,open,json,close) => {
    try {
      const visit = value => {
        if (typeof value === 'string') {
          if (value.startsWith(site + '/')) {
            const rewritten = rewriteTarget(value, oldRoute, site);
            return rewritten.startsWith('/') ? site + rewritten : rewritten;
          }
          if (value.startsWith('/')) return rewriteTarget(value, oldRoute, site);
          return value;
        }
        if (Array.isArray(value)) return value.map(visit);
        if (value && typeof value === 'object') {
          for (const key of Object.keys(value)) value[key] = visit(value[key]);
        }
        return value;
      };
      return open + JSON.stringify(visit(JSON.parse(json))).replace(/</g,'\\u003c') + close;
    } catch { return all; }
  });
  return html;
}
