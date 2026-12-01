// Read-only audit of generated pages. Does not rewrite HTML, CMS content, layouts or SEO metadata.
// This ratio is a diagnostic metric, NOT a Google ranking factor.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] || 'dist';
if (!fs.existsSync(root)) {
  console.error('Missing build directory: ' + root + '. Run npm run build first.');
  process.exitCode = 1;
} else {
  // Count only indexable route documents. The standalone /404.html file is not a content page.
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.isFile() && entry.name === 'index.html') files.push(file);
    }
  }
  walk(root);
  const rows = [];
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || html;
    const withoutNonVisible = body
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ' ')
      .replace(/<!--([\s\S]*?)-->/g, ' ');
    const visibleText = withoutNonVisible.replace(/<[^>]*>/g, ' ')
      .replace(/&(?:nbsp|amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi, ' ')
      .replace(/\s+/g, ' ').trim();
    const bytes = Buffer.byteLength(html);
    const chars = visibleText.length;
    const route = '/' + path.relative(root, path.dirname(file)).split(path.sep).filter(Boolean).join('/') + '/';
    const scripts = [...html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)]
      .reduce((sum, match) => sum + Buffer.byteLength(match[0]), 0);
    const styles = [...html.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)]
      .reduce((sum, match) => sum + Buffer.byteLength(match[0]), 0);
    rows.push({ route: route === '//' ? '/' : route, htmlBytes: bytes,
      visibleTextChars: chars, textHtmlRatioPercent: +(100 * chars / Math.max(bytes, 1)).toFixed(2),
      inlineScriptBytes: scripts, inlineStyleBytes: styles });
  }
  rows.sort((a, b) => a.textHtmlRatioPercent - b.textHtmlRatioPercent);
  const summary = {
    generatedAt: new Date().toISOString(),
    note: 'Diagnostic only. Text-to-HTML ratio is not a Google ranking factor.',
    pages: rows.length,
    lowRatioUnder10Percent: rows.filter(x => x.textHtmlRatioPercent < 10).length,
    lowRatioUnder15Percent: rows.filter(x => x.textHtmlRatioPercent < 15).length,
    medianRatioPercent: rows.length ? rows[Math.floor(rows.length / 2)].textHtmlRatioPercent : null,
    pagesWithLargestMarkup: [...rows].sort((a, b) => b.htmlBytes - a.htmlBytes).slice(0, 20),
    lowestRatioPages: rows.slice(0, 40),
    allPages: rows
  };
  fs.mkdirSync('reports', { recursive: true });
  fs.writeFileSync('reports/text-html-ratio.json', JSON.stringify(summary, null, 2) + '\n');
  console.log('Text/HTML ratio audit: ' + rows.length + ' HTML pages; under 10%: ' +
    summary.lowRatioUnder10Percent + '; under 15%: ' + summary.lowRatioUnder15Percent);
  console.log('Lowest text/HTML ratios:');
  for (const page of rows.slice(0, 10)) {
    console.log('  ' + page.textHtmlRatioPercent + '% ' + page.route + ' (' + page.htmlBytes + ' HTML bytes)');
  }
  console.log('Read-only report: reports/text-html-ratio.json');
}
