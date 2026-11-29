import fs from 'node:fs';
import path from 'node:path';
import { getTrustPages } from '../lib/trust-pages.js';
import { cleanRoute } from '../lib/clean-routes.js';

export async function GET() {
  const root = path.resolve(process.cwd(), 'content');
  const settings = JSON.parse(fs.readFileSync(path.join(root, 'settings.json'), 'utf8'));
  const siteUrl = String(settings.siteUrl || 'https://seogroupsbuytools.com').replace(/\/$/, '');

  function collectRoutes(dir: string): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry: fs.Dirent) => {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) return collectRoutes(file);
      if (!entry.name.endsWith('.json') || entry.name === 'settings.json') return [];
      if (file.startsWith(path.join(root, 'posts') + path.sep)) return [];
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      return typeof data.route === 'string' && data.route !== '/404/' ? [cleanRoute(data.route, !!data.productHero)] : [];
    });
  }

  const postsDir = path.join(root, 'posts');
  const postRoutes = fs.existsSync(postsDir)
    ? fs
        .readdirSync(postsDir)
        .filter((name: string) => name.endsWith('.json'))
        .map((name: string) => cleanRoute('/blog/' + encodeURIComponent(name.slice(0, -5)) + '/'))
    : [];

  const trustRoutes = getTrustPages(settings).map(p => cleanRoute(p.route));

  const allRoutes = [...new Set([...collectRoutes(root), ...postRoutes, ...trustRoutes])].sort((a, b) => {
    if (a === '/') return -1;
    if (b === '/') return 1;
    return a.localeCompare(b);
  });

  // No build-time lastmod: only substantive page updates should set modification dates.
  const body = allRoutes
    .map(route => {
      const priority = route === '/' ? '1.0' : route.split('/').filter(Boolean).length === 1 ? '0.8' : '0.7';
      return `  <url>\n    <loc>${siteUrl}${route}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
