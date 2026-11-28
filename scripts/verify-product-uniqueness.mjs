import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const productsDir = path.join(root, 'content/products');
const distDir = path.join(root, 'dist');

const decodeEntities = s =>
  String(s ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

const stripTags = html => decodeEntities(String(html || '').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

const productFiles = fs.readdirSync(productsDir).filter(f => f.endsWith('.json')).sort();
if (productFiles.length !== 39) {
  throw new Error(`Expected 39 product JSON files, found ${productFiles.length}`);
}

const routes = new Set();
const titles = new Set();
const descs = new Set();
const faqQuestions = new Set();
const faqAnswers = new Set();
const errors = [];

for (const file of productFiles) {
  const page = JSON.parse(fs.readFileSync(path.join(productsDir, file), 'utf8'));
  const route = String(page.route || '');
  if (!route.startsWith('/') || !route.endsWith('/')) {
    errors.push(`${file}: invalid route "${route}"`);
  }
  if (routes.has(route)) errors.push(`${file}: duplicate route "${route}"`);
  routes.add(route);

  const distFile = path.join(distDir, route.slice(1), 'index.html');
  if (!fs.existsSync(distFile)) {
    errors.push(`${file}: missing built HTML at ${distFile}`);
    continue;
  }

  const html = fs.readFileSync(distFile, 'utf8');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const title = titleMatch ? decodeEntities(titleMatch[1]).trim() : '';
  const desc = descMatch ? decodeEntities(descMatch[1]).trim() : '';

  if (title.length < 50 || title.length > 60) {
    errors.push(`${file}: <title> length ${title.length} outside [50,60]: "${title}"`);
  }
  if (desc.length < 140 || desc.length > 155) {
    errors.push(`${file}: <meta description> length ${desc.length} outside [140,155]: "${desc}"`);
  }
  if (titles.has(title)) errors.push(`${file}: duplicate <title> "${title}"`);
  if (descs.has(desc)) errors.push(`${file}: duplicate <meta description> "${desc}"`);
  titles.add(title);
  descs.add(desc);

  // Check placeholder leakage or dashes in rendered product body & metadata
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const mainText = mainMatch ? stripTags(mainMatch[1]) : '';
  const heroText = stripTags(html.match(/<section\b[^>]*data-pdp-buybox[\s\S]*?<\/section>/i)?.[0] || '');

  for (const [label, txt] of [
    ['title', title],
    ['description', desc],
    ['hero', heroText],
    ['main', mainText],
  ]) {
    if (/\[(VERIFY|INSERT|YOUR)[^\]]*\]/i.test(txt)) {
      errors.push(`${file}: placeholder token found in ${label}`);
    }
    if (/[—–]|--/.test(txt)) {
      errors.push(`${file}: disallowed dash (—, – or --) found in ${label}`);
    }
  }

  // Verify exact 5 H2 headings using dynamic itemName and offerType
  const data = page.productData || {};
  const itemName = String(data.itemName || '').trim();
  const offerType = String(data.offerType || 'Group Buy').trim();
  const h2s = [...(mainMatch?.[1] || '').matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => stripTags(m[1]));
  const expectedH2s = [
    `What Is the ${itemName} ${offerType} and How Does It Work?`,
    `How to Buy the ${itemName} ${offerType}`,
    `Why Buy Your ${itemName} ${offerType} From Us?`,
    `${itemName} direct vs with SEO Group Buy Tools`,
    `${itemName} ${offerType} questions`,
  ];
  for (const exp of expectedH2s) {
    if (!h2s.includes(exp)) {
      errors.push(`${file}: missing expected H2 "${exp}". Found: ${JSON.stringify(h2s)}`);
    }
  }

  // Verify schemas (Product + FAQPage only, no WebSite bloat)
  const ldScripts = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(m =>
    JSON.parse(m[1])
  );
  const types = ldScripts.map(s => s['@type']);
  if (!types.includes('Product')) errors.push(`${file}: missing Product JSON-LD`);
  if (!types.includes('FAQPage')) errors.push(`${file}: missing FAQPage JSON-LD`);
  if (types.includes('WebSite')) errors.push(`${file}: unexpected WebSite JSON-LD bloat on product page`);

  // Verify word-for-word FAQ sync and cross-page FAQ uniqueness
  const faqSchema = ldScripts.find(s => s['@type'] === 'FAQPage');
  const visibleFaqs = [...(mainMatch?.[1] || '').matchAll(/<article class="pdp-faq-item">\s*<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>\s*<\/article>/gi)].map(
    m => ({ q: stripTags(m[1]), a: stripTags(m[2]) })
  );
  if (visibleFaqs.length !== 4) {
    errors.push(`${file}: expected 4 visible FAQs, found ${visibleFaqs.length}`);
  }
  const schemaFaqs = (faqSchema?.mainEntity || []).map(e => ({
    q: String(e.name || '').trim(),
    a: String(e.acceptedAnswer?.text || '').trim(),
  }));
  if (schemaFaqs.length !== visibleFaqs.length) {
    errors.push(`${file}: FAQ schema count (${schemaFaqs.length}) != visible FAQ count (${visibleFaqs.length})`);
  } else {
    for (let i = 0; i < visibleFaqs.length; i++) {
      if (visibleFaqs[i].q !== schemaFaqs[i].q || visibleFaqs[i].a !== schemaFaqs[i].a) {
        errors.push(`${file}: FAQ #${i + 1} visible vs JSON-LD mismatch`);
      }
      if (faqQuestions.has(visibleFaqs[i].q)) {
        errors.push(`${file}: duplicate FAQ question "${visibleFaqs[i].q}"`);
      }
      if (faqAnswers.has(visibleFaqs[i].a)) {
        errors.push(`${file}: duplicate FAQ answer "${visibleFaqs[i].a.slice(0, 60)}..."`);
      }
      faqQuestions.add(visibleFaqs[i].q);
      faqAnswers.add(visibleFaqs[i].a);
    }
  }
}

// Verify zero broken internal links across all built HTML files
function walkHtml(dir) {
  const list = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) list.push(...walkHtml(p));
    else if (entry.name.endsWith('.html')) list.push(p);
  }
  return list;
}

const builtHtmlFiles = walkHtml(distDir);
const brokenLinks = [];
for (const htmlFile of builtHtmlFiles) {
  const html = fs.readFileSync(htmlFile, 'utf8');
  for (const m of html.matchAll(/\bhref="(\/[^"#?]*)(?:[?#][^"]*)?"/gi)) {
    const target = m[1];
    if (target.startsWith('/assets/') || target.startsWith('/favicon')) {
      const assetPath = path.join(distDir, target.slice(1));
      if (!fs.existsSync(assetPath)) brokenLinks.push(`${path.relative(distDir, htmlFile)} -> ${target}`);
      continue;
    }
    const clean = target === '/' ? '' : target.replace(/^\/|\/$/g, '');
    const candidateA = clean ? path.join(distDir, clean, 'index.html') : path.join(distDir, 'index.html');
    const candidateB = clean ? path.join(distDir, clean) : path.join(distDir, 'index.html');
    if (!fs.existsSync(candidateA) && !fs.existsSync(candidateB)) {
      brokenLinks.push(`${path.relative(distDir, htmlFile)} -> ${target}`);
    }
  }
}

if (brokenLinks.length) {
  errors.push(`Broken internal links (${brokenLinks.length}): ${brokenLinks.slice(0, 15).join('; ')}`);
}

if (errors.length) {
  console.error(`FAILED (${errors.length} issues):\n- ` + errors.join('\n- '));
  process.exit(1);
}

console.log(
  `PASSED: ${productFiles.length} products verified (unique titles 50-60 chars, unique descriptions 140-155 chars, 5 dynamic H2s, ${faqQuestions.size} unique synced FAQs, zero dashes, zero broken internal links across ${builtHtmlFiles.length} built HTML pages).`
);
