import { loadCatalog, loadSettings } from './catalog.js';
import fs from 'node:fs';
import path from 'node:path';

const SOURCE = `
<div aria-hidden="true" class="hero__bg"><span class="blob blob--1"></span><span class="blob blob--2"></span></div>
<div class="hero__stage">
<div aria-hidden="true" class="float float--l1" style="--d:0.0s"><span aria-hidden="true" class="ti" style="--x:2;--y:7"></span><span><b>SEMrush</b><small>SEO research</small></span></div>
<div aria-hidden="true" class="float float--l2" style="--d:-1.1s"><span aria-hidden="true" class="ti" style="--x:1;--y:1"></span><span><b>Canva Pro</b><small>Creative design</small></span></div>
<div aria-hidden="true" class="float float--l3" style="--d:-2.2s"><span aria-hidden="true" class="ti" style="--x:4;--y:1"></span><span><b>Copy.ai</b><small>AI copywriting</small></span></div>
<div aria-hidden="true" class="float float--r1" style="--d:-3.3s"><span aria-hidden="true" class="ti" style="--x:1;--y:0"></span><span><b>Ahrefs</b><small>Backlink analysis</small></span></div>
<div aria-hidden="true" class="float float--r2" style="--d:-4.4s"><span aria-hidden="true" class="ti" style="--x:11;--y:1"></span><span><b>Helium 10</b><small>Amazon research</small></span></div>
<div aria-hidden="true" class="float float--r3" style="--d:-5.5s"><span aria-hidden="true" class="ti" style="--x:9;--y:10"></span><span><b>Surfer SEO</b><small>Content editor</small></span></div>
<div class="wrap hero__in">
<div class="sgbt-hero-premium__intro"><span>✳</span> __PREMIUM_EYEBROW__</div>
<p class="hero__kicker">Shared Tool Access <span aria-hidden="true">·</span> Plans from $5/mo <span aria-hidden="true">·</span> 7-Day Refund Policy</p>
<h1 class="display hero__title">__DYNAMIC_TITLE__</h1>
<p class="hero__for">Built for <span class="rot"><span style="--i:0">freelancers</span><span style="--i:1">bloggers</span><span style="--i:2">designers</span><span style="--i:3">agencies</span><span style="--i:4">marketers</span><span style="--i:5">publishers</span></span></p>
<p class="lead hero__lead">__DYNAMIC_DESC__</p>
<div class="hero__cta">__DYNAMIC_CTAS__</div>
<div class="sgbt-hero-premium__showcase" aria-label="Featured tools from the catalog">
<div class="sgbt-hero-premium__showcase-head"><div><small>THE WORKSPACE</small><strong>__PREMIUM_WORKSPACE_TITLE__</strong></div><span class="sgbt-hero-premium__live">Browse tools</span></div>
<div class="sgbt-hero-premium__showcase-list">__PREMIUM_FEATURED_CARDS__</div>
</div>
<div class="hero-finder" data-hero-finder>
  <form action="/tools/" class="search" data-hero-search method="get" role="search">
    <span aria-hidden="true" class="search-icon">⌕</span>
    <input aria-label="Find a tool and matching plan" autocomplete="off" data-search-input name="q" placeholder="Find your tool (e.g., SEMrush, Ahrefs, Canva Pro, Helium 10)…" type="search"/>
    <button class="search__submit" type="submit">Find Plan →</button>
    <div class="sres sres--drop" data-search-results hidden></div>
  </form>
  <div class="hero-finder__chips" aria-label="Popular tool lookups">
    <span class="hero-finder__label">Quick match:</span>
    <button type="button" class="finder-chip" data-finder-pick="SEMrush">SEMrush</button>
    <button type="button" class="finder-chip" data-finder-pick="Ahrefs">Ahrefs</button>
    <button type="button" class="finder-chip" data-finder-pick="Canva Pro">Canva Pro</button>
    <button type="button" class="finder-chip" data-finder-pick="Helium 10">Helium 10</button>
    <button type="button" class="finder-chip" data-finder-pick="AdSpy">AdSpy</button>
    <button type="button" class="finder-chip" data-finder-pick="Quillbot">Quillbot</button>
  </div>
  <div class="finder-card" data-finder-card hidden aria-live="polite"></div>
</div>
<ul class="hero__trust">
  <li><span aria-hidden="true" class="trust-check">✓</span> Plans from $5/mo ($0.17/day)</li>
  <li><span aria-hidden="true" class="trust-check">✓</span> Clear daily usage limits</li>
  <li><span aria-hidden="true" class="trust-check">✓</span> 7-day refund window</li>
</ul>
</div>
</div>
`;

const attr = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function animatedWords(heading) {
  let index = 0;
  return String(heading).replace(/(<[^>]+>)|([^\s<>]+)|\s+/g, (part, tag, word) => {
    if (tag) return tag;
    if (!word) return part;
    return '<span class="w" style="--i:' + index++ + '">' + word + '</span>';
  });
}

export function replaceHomepageHero(html) {
  const start = html.match(/<section\b[^>]*class="[^"]*\bhero-live\b[^"]*"[^>]*>/i);
  if (!start) return html;
  const from = start.index;
  const stop = html.indexOf('</section>', from);
  if (stop < 0) return html;

  const original = html.slice(from, stop + 10);
  const title = original.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  const desc = original.match(/<p\b[^>]*class="[^"]*\bhero-live-desc\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1];
  const cta = original.match(/<div class="hero-live-cta">([\s\S]*?)<\/div>/i)?.[1];
  if (!title || !desc || !cta) return html;

  const settings = loadSettings();
  const premium = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'content/home-premium-hero.json'), 'utf8'));
  const catalog = loadCatalog(settings).map(item => ({
    name: item.name,
    route: item.route,
    category: item.categoryLabel,
    price: item.price,
    dailyCost: item.dailyCost,
    planName: item.recommendedPlanName,
    planPrice: item.recommendedPlanPrice,
    image: item.image,
    fallback: item.fallbackImage,
    checkoutUrl: item.checkoutUrl,
  }));

  const links = [...cta.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  const makeCta = (m, i) => {
    const href = m[1].match(/\bhref\s*=\s*(["'])(.*?)\1/i)?.[2] || '#';
    const target = m[1].match(/\btarget\s*=\s*(["'])(.*?)\1/i)?.[2];
    const rel = m[1].match(/\brel\s*=\s*(["'])(.*?)\1/i)?.[2];
    const label = i === 1 ? 'Browse All Tools' : m[2];
    const finalHref = i === 1 ? '/tools/' : href;
    return (
      '<a class="btn ' +
      (i === 0 ? 'btn--brand' : 'btn--ghost') +
      ' btn--lg" href="' +
      attr(finalHref) +
      '"' +
      (target ? ' target="' + attr(target) + '"' : '') +
      (rel ? ' rel="' + attr(rel) + '"' : '') +
      '>' +
      label +
      '</a>'
    );
  };
  const buttons = links.slice(0, 2).map(makeCta).join('');
  if (!buttons) return html;

  const transformed = SOURCE.replace(
    '<h1 class="display hero__title">',
    '<h1 class="display hero__title" aria-label="' + attr(plain(title)) + '">'
  )
    .replace('__PREMIUM_EYEBROW__', attr(premium.eyebrow))
    .replace('__PREMIUM_WORKSPACE_TITLE__', attr(premium.workspaceTitle))
    .replace('__PREMIUM_FEATURED_CARDS__', ['/ahrefs-group-buy/', '/semrush-group-buy/', '/canva-pro-group-buy/', '/moz-pro-group-buy/'].map(route => {
      const tool = catalog.find(t => t.route === route);
      if (!tool) return '';
      return '<a class="sgbt-hero-premium__product" href="' + attr(tool.route) + '"><img src="' + attr(tool.image) + '" alt="' + attr(tool.name) + ' logo" width="41" height="41" loading="eager"><span><b>' + attr(tool.name) + '</b><small>' + attr(tool.category) + '</small></span><strong>' + attr(tool.price) + '<small>/mo</small></strong></a>';
    }).join(''))
    .replace('__DYNAMIC_TITLE__', animatedWords(title))
    .replace('__DYNAMIC_DESC__', attr(premium.description))
    .replace('__DYNAMIC_CTAS__', buttons);

  const finderDataScript =
    '<script id="hero-finder-data" type="application/json">' +
    JSON.stringify(catalog).replace(/</g, '\\u003c') +
    '</script>';

  return (
    html.slice(0, from) +
    '<link rel="stylesheet" href="/assets/tc-hero.css">' +
    '<section class="tc-hero" id="home-hero">' +
    transformed +
    finderDataScript +
    '</section>' +
    '<script defer src="/assets/tc-hero.js"></script>' +
    html.slice(stop + 10)
  );
}