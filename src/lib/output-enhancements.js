import { existsSync } from 'node:fs';
import { cleanRoute, redirects as legacyToCanonical } from './clean-routes.js';
import { replaceHomepageHero } from './toolcookies-hero.js';
import { buildHowItWorksSection } from './home-how-it-works.js';
import { buildOfficialPriceComparison } from './home-official-comparison.js';
import { buildHomeToolFinder } from './home-tool-finder.js';
import { buildSavingsCalculator } from './home-savings-calculator.js';
import { buildHomeAccessTrust } from './home-access-trust.js';
import { replaceWhyChooseUs } from './home-why-choose-us.js';
import { replaceHomeCategories } from './home-tool-categories.js';
import { buildBrowseTools } from './home-browse-tools.js';
import { redesignHomepagePricing } from './home-pricing-redesign.js';
import { replaceHomeCompactGuide } from './home-compact-guide.js';
import { replaceHomeFinalCta } from './home-final-cta.js';
import { loadCatalog, loadSettings, monogramDataUri, parseNumericPrice, formatDailyCost } from './catalog.js';
import { buildProductFaqSchema, buildProductMainHtml } from './product-sections.js';

// Enhancements applied only to generated Astro HTML; immutable CMS source is kept intact.

// Use editable global brand assets on every generated page, including the
// standalone trust pages which render their own header/footer HTML shell.
function applyBrandIdentity(html, settings) {
  const chrome = settings.siteChrome || {};
  const primaryLogo = String(chrome.headerLogo || '/assets/images/logo-header.png');
  const footerLogo = String(chrome.footerLogo || primaryLogo);
  const favicon = String(settings.faviconUrl || '').trim();
  const putLogo = (part, url) => part.replace(/<img\b[^>]*>/gi, tag => {
    if (!/\blogo-img\b/i.test(tag)) return tag;
    return tag.replace(/\bsrc=(["'])[^"']*\1/i, 'src="' + escAttr(url) + '"');
  });
  html = html.replace(/<header\b[\s\S]*?<\/header>/gi, part => putLogo(part, primaryLogo));
  html = html.replace(/<footer\b[\s\S]*?<\/footer>/gi, part => putLogo(part, footerLogo));
  // Other uses of the old brand image follow the header brand setting.
  html = html.replace(/\b(src|content)=(["'])(?:\/?assets\/images\/logo-header\.png)\2/gi,
    (_,key,quote) => key + '=' + quote + escAttr(primaryLogo) + quote);
  if (favicon) {
    const iconTag = /<link\b(?=[^>]*\brel=["'](?:shortcut\s+)?icon["'])[^>]*>/i;
    const updatedIcon = '<link rel="icon" type="image/svg+xml" href="' + escAttr(favicon) + '">';
    html = iconTag.test(html) ? html.replace(iconTag, updatedIcon)
      : html.replace('</head>', updatedIcon + '\n</head>');
  }
  return html;
}

const fixedLinks = new Map([
  ['https://seogroupsbuytools.com/amazon', '/ecommerce-tools/'],
  ['https://seogroupsbuytools.com/content', '/ai-writing-tools/'],
  ['https://seogroupsbuytools.com/ppc', '/spy-tools/'],
  ['https://seogroupsbuytools.com/guides', '/guides/keyword-research/'],
  ['https://seogroupsbuytools.com/design', '/design-tools/'],
]);
const linkSources = new Set([
  '/guides/ecommerce-product-research/',
  '/guides/content-optimization/',
  '/guides/ppc-ad-spy-research/',
  '/guides/keyword-research/',
  '/guides/competitor-analysis/',
  '/guides/backlink-analysis/',
  '/compare/seo-vs-design-group-buy/',
]);
export const repairedLinks = Object.fromEntries(fixedLinks);

// The links below connect existing guides and comparison pages that would
// otherwise sit outside the reachable homepage graph. They use specific anchors.
const architectureBridges = {
  '/seo-tools/': {
    intro: 'These comparisons explain how to choose research tools.',
    links: [
      ['/compare/semrush-vs-ahrefs/', 'Compare SEMrush and Ahrefs'],
      ['/guides/competitor-analysis/', 'Competitor analysis guide'],
    ],
  },
  '/pricing/': {
    intro: 'See which package fits your regular work.',
    links: [
      ['/pricing/combo-plans/', 'Compare SEO group buy combo plans'],
      ['/compare/group-buy-vs-alternatives/', 'Compare group buy access with other options'],
    ],
  },
  '/best-providers/': {
    intro: 'Read more about changes in the shared access market.',
    links: [
      ['/trends/price-increases/', 'Why SEO tool prices change'],
      ['/trends/hardest-tools-to-get/', 'Tools that are harder to access'],
    ],
  },
  '/how-it-works/': {
    intro: 'You can also learn how shared tool access is changing.',
    links: [
      ['/trends/whats-new-2026/', 'Recent changes in SEO group buy tools'],
    ],
  },
  '/design-tools/': {
    intro: 'Compare design access with SEO research before choosing a plan.',
    links: [
      ['/compare/seo-vs-design-group-buy/', 'SEO tools compared with design tools'],
    ],
  },
  '/compare/free-vs-group-buy/': {
    intro: 'If free tools do not cover your work you can compare the alternatives.',
    links: [
      ['/compare/group-buy-vs-alternatives/', 'Other ways to access SEO software'],
      ['/compare/semrush-vs-ahrefs/', 'SEMrush versus Ahrefs comparison'],
    ],
  },
  '/guides/keyword-research/': {
    intro: 'Use keyword research alongside competitor research.',
    links: [
      ['/guides/competitor-analysis/', 'Guide to competitor analysis'],
    ],
  },
  '/for-freelancers/': {
    intro: 'Check which bundle is right for your workload.',
    links: [
      ['/pricing/combo-plans/', 'SEO tool combo plans for regular work'],
    ],
  },
  '/for-beginners/': {
    intro: 'Choose a guide that matches the kind of work you do.',
    links: [
      ['/for-freelancers/', 'Using SEO group buy tools for freelance work'],
      ['/for-bloggers/', 'Using SEO group buy tools for blogging'],
    ],
  },
  '/for-bloggers/': {
    intro: 'Research and visual work can be planned together.',
    links: [
      ['/compare/seo-vs-design-group-buy/', 'Choosing SEO and design tools for content'],
    ],
  },
};
function addArchitectureBridges(html, route) {
  const bridge = architectureBridges[route] || Object.entries(architectureBridges).find(([old]) => cleanRoute(old) === route)?.[1];
  if (!bridge || !/<main\b/i.test(html)) return html;
  const list=bridge.links.map(([href,label])=>'<li><a href="'+escAttr(href)+'">'+esc(label)+'</a></li>').join('');
  const section='<section class="content-section architecture-related" aria-label="Related articles">'
    +'<h2>Related reading</h2><p>'+esc(bridge.intro)+'</p><ul>'+list+'</ul></section>';
  return html.replace('</main>',section+'</main>');
}

// Link supporting workflow guides back to their relevant commercial product pages.
// These are existing canonical routes; no title, description, or price changes.
const workflowGuideProducts = {
  '/guides/keyword-research/': [
    ['/seo-tools/semrush/', 'SEMrush group buy'],
    ['/seo-tools/ahrefs/', 'Ahrefs group buy'],
    ['/seo-tools/kwfinder/', 'KWFinder group buy'],
  ],
  '/guides/backlink-analysis/': [
    ['/seo-tools/ahrefs/', 'Ahrefs group buy'],
    ['/seo-tools/semrush/', 'SEMrush group buy'],
    ['/seo-tools/majestic-seo/', 'Majestic SEO group buy'],
  ],
  '/guides/technical-seo-audit/': [
    ['/seo-tools/semrush/', 'SEMrush group buy'],
    ['/seo-tools/ahrefs/', 'Ahrefs group buy'],
    ['/seo-tools/moz-pro/', 'Moz Pro group buy'],
  ],
  '/guides/content-optimization/': [
    ['/seo-tools/surfer-seo/', 'Surfer SEO group buy'],
    ['/seo-tools/semrush/', 'SEMrush group buy'],
    ['/ai-writing-tools/copy-ai/', 'Copy.ai group buy'],
  ],
  '/guides/ppc-ad-spy-research/': [
    ['/spy-tools/adspy/', 'AdSpy group buy'],
    ['/spy-tools/pipiads/', 'PipiAds group buy'],
    ['/seo-tools/spyfu/', 'SpyFu group buy'],
  ],
  '/guides/ecommerce-product-research/': [
    ['/ecommerce-tools/helium-10/', 'Helium 10 group buy'],
    ['/ecommerce-tools/jungle-scout/', 'Jungle Scout group buy'],
    ['/ecommerce-tools/zonguru/', 'ZonGuru group buy'],
  ],
};

function addWorkflowProductLinks(html, route) {
  const destinations = workflowGuideProducts[route] || Object.entries(workflowGuideProducts).find(([old]) => cleanRoute(old) === route)?.[1];
  if (!destinations || !html.includes('</main>')) return html;
  const links = destinations.map(([href, label]) =>
    `<li><a href="${escAttr(href)}">${esc(label)}</a></li>`).join('');
  const block = `<section class="content-section" aria-labelledby="workflow-tool-links">
    <h2 id="workflow-tool-links">Tools for This Workflow</h2>
    <p>Explore the group buy tool pages related to the workflow explained above.</p>
    <ul>${links}</ul>
    <p><a href="/tools/">Browse the complete tool catalog</a></p>
  </section>`;
  return html.replace('</main>', block + '</main>');
}


const esc = s =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
const escAttr = s => esc(s).replace(/"/g, '&quot;');

// All buy/plan/signup/login actions open the payment homepage, without cart or member paths.
function rewritePaymentAnchors(html, settings) {
  const base = String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, '');
  const paymentTarget =
    /^https?:\/\/(?:www\.)?(?:seogroupsbuy\.com|pay\.seogroupsbuytools\.com|seogroupsbuytools\.com)\/users\/(?:login|signup|cart(?:\/|$))/i;
  const currentPayment = /^https?:\/\/pay\.seogroupsbuytools\.com(?:[\/?#]|$)/i;
  const relativeAccount = /^\/?users\/(?:login|signup|cart(?:\/|$))/i;
  const actionLabel =
    /^(?:(?:💬|🛒|🔐)\s*)?(?:buy\s*now(?:\s+on\s+whatsapp)?|sign[\s-]*up|register(?:\s+now)?|log[\s-]*in|login|create\s+(?:an?\s+)?account|checkout|proceed\s+to\s+checkout|get\s+started|get\s+(?:vip\s+)?access|order\s+now|start\s+now|join\s+now|purchase\s+now|subscribe\s+now|choose\s+(?:this\s+)?plan|select\s+(?:this\s+)?plan|buy\s+(?:this\s+)?plan)(?:\s*[!→»])?$/i;
  return String(html).replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, anchor => {
    const href = anchor.match(/\bhref\s*=\s*(["'])(.*?)\1/i);
    if (!href) return anchor;
    const inner = anchor.slice(anchor.indexOf('>') + 1, anchor.lastIndexOf('</a>'));
    const label = inner.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^https?:\/\/(?:wa\.me|(?:api\.)?whatsapp\.com)(?:\/|$)/i.test(href[2])) return anchor;
    if (!(paymentTarget.test(href[2]) || currentPayment.test(href[2]) || relativeAccount.test(href[2]) || actionLabel.test(label)))
      return anchor;
    let updated = anchor.replace(href[0], href[0].replace(href[2], base));
    if (/^(?:💬\s*)?buy\s+now\s+on\s+whatsapp$/i.test(label))
      updated = updated.replace(/>\s*(?:💬\s*)?Buy\s+Now\s+on\s+WhatsApp\s*<\/a>$/i, '>Buy Now</a>');
    return updated;
  });
}

function buildPricingSection(settings) {
  const plans = Array.isArray(settings.plans) && settings.plans.length ? settings.plans : [];
  const payUrl = escAttr(String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, ''));
  if (!plans.length) return '';

  const cards = plans
    .map(plan => {
      const features = (plan.features || []).map(f => `<li>✓ ${esc(f)}</li>`).join('');
      const toolList = (plan.includedTools || []).map(tool => `<li>${esc(tool)}</li>`).join('');
      const included = `<li><details class="plan-included-tools"><summary>View all ${(plan.includedTools||[]).length} included tools</summary><ul>${toolList}</ul></details></li>`;
      const excluded = (plan.excluded || []).map(f => `<li class="excluded">✗ ${esc(f)}</li>`).join('');
      return `
      <div class="pricing-card${plan.popular ? ' pricing-popular' : ''}">
        ${plan.popular ? `<div class="popular-badge">${esc(plan.badge || 'Popular Plan')}</div>` : ''}
        <div class="pricing-header">
          <p class="pricing-tier-kicker">${esc(plan.badge || 'Plan Tier')}</p>
          <h3>${esc(plan.name)}</h3>
          <div class="price"><span class="amount">${esc(plan.price)}</span><span class="period">${esc(plan.period || '/month')}</span></div>
          <p class="price-math">${esc(plan.dailyMath)} <span aria-hidden="true">·</span> ${esc(plan.perToolMath)}</p>
          ${plan.introOffer ? `<p class="pricing-intro-offer">${esc(plan.introOffer)}</p>` : ''}
        </div>
        <p class="pricing-diff">${esc(plan.difference)}</p>
        <ul class="pricing-features">${features}${excluded}${included}</ul>
        <a href="${escAttr(plan.checkoutUrl || payUrl)}" class="btn ${plan.popular ? 'btn-primary' : 'btn-outline'} btn-block" target="_blank" rel="noopener">${esc(plan.ctaLabel || 'Get Started')}</a>
      </div>`;
    })
    .join('');

  const rows = [
    ...plans.map(p => ({
      tier: `${p.name} Plan`,
      price: `${p.price}/mo`,
      daily: p.dailyMath,
      count: p.toolCount,
      perTool: p.perToolMath,
      access: p.accessMethod,
      support: p.support,
      fit: p.difference,
    })),
  ]
    .map(
      r => `<tr>
        <td><strong>${esc(r.tier)}</strong></td>
        <td class="num-col">${esc(r.price)}</td>
        <td class="num-col">${esc(r.daily)}</td>
        <td>${esc(r.count)}</td>
        <td class="num-col">${esc(r.perTool)}</td>
        <td>${esc(r.access)}</td>
        <td>${esc(r.support)}</td>
        <td>${esc(r.fit)}</td>
      </tr>`
    )
    .join('');

  return `<section class="pricing-section" id="pricing">
    <div class="container">
      <div class="section-header">
        <span class="section-label">Pricing &amp; Plans</span>
        <h2>Group Buy SEO Tools Pricing &amp; Plans</h2>
        <p>Clear monthly rates with per-day and per-tool math. Every new plan includes our <a href="/refund-policy/">7-day refund policy</a> and disclosed <a href="/usage-limits/">usage limits</a>.</p>
      </div>
      <div class="pricing-grid">${cards}</div>
      <div class="plan-comparison-wrap">
        <div class="plan-comparison-head">
          <h3>Plan &amp; Tier Comparison</h3>
          <p>Compare the six shared-access plans, monthly prices and full included-tool lists.</p>
        </div>
        <div class="table-wrap">
          <table class="data-table plan-comparison-table">
            <thead>
              <tr>
                <th>Plan</th>
                <th>Monthly Price</th>
                <th>Per-Day Cost</th>
                <th>Tools Included</th>
                <th>Cost / Tool</th>
                <th>Access Method</th>
                <th>Support Target</th>
                <th>Key Tier Difference</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
      <p class="pricing-note">Monthly pricing shown. Confirm billing cycle and payment terms at checkout. Review <a href="/usage-limits/">usage limits</a> and <a href="/refund-policy/">refund eligibility</a> before ordering.</p>
    </div>
  </section>`;
}

function buildCuratedCatalogSection(catalog, settings) {
  const totalCount = catalog.length;
  const counts = {
    all: totalCount,
    'seo-tools': catalog.filter(i => i.category === 'seo-tools').length,
    'design-tools': catalog.filter(i => i.category === 'design-tools').length,
    'spy-tools': catalog.filter(i => i.category === 'spy-tools').length,
    'ai-writing-tools': catalog.filter(i => i.category === 'ai-writing-tools').length,
    'ecommerce-tools': catalog.filter(i => i.category === 'ecommerce-tools').length,
    tools: catalog.filter(i => i.category === 'tools').length,
  };

  const plans=Array.isArray(settings.plans)?settings.plans:[];
  const options=plans.map(plan=>`<option value="${escAttr(plan.id)}">${esc(plan.name)} (${esc(plan.price)}/mo)</option>`).join('');
  const cardsHtml = catalog
    .map(item => {
      const eligible=Array.isArray(item.planEligibility)?item.planEligibility.filter(id=>plans.some(plan=>plan.id===id)):[];
      return `<article class="catalog-card${item.flagship ? '' : ' is-extra-catalog'}" data-catalog-card data-flagship="${item.flagship ? 'true' : 'false'}" data-category="${escAttr(item.category)}" data-plan="${escAttr(eligible.join(' '))}" data-name="${escAttr(item.name.toLowerCase() + ' ' + item.categoryLabel.toLowerCase() + ' ' + item.description.toLowerCase())}">
        <a class="catalog-card__link" href="${escAttr(item.route)}">
          <div class="catalog-card__top">
            <img src="${escAttr(item.image)}" alt="${escAttr(item.name)} logo" class="catalog-card__logo" width="44" height="44" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${escAttr(item.fallbackImage)}'">
            <div class="catalog-card__meta">${esc(item.categoryShort)} <span aria-hidden="true">·</span> ${esc(item.price)}/mo (${esc(item.dailyCost)})</div>
          </div>
          <h3 class="catalog-card__title">${esc(item.name)}</h3>
          <p class="catalog-card__desc">${esc(item.description.slice(0, 125))}${item.description.length > 125 ? '…' : ''}</p>
          <span class="catalog-card__foot">${item.recommendedPlanName && item.recommendedPlanPrice ? `Included in ${esc(item.recommendedPlanName)} (${esc(item.recommendedPlanPrice)}/mo) →` : 'Explore tool details →'}</span>
        </a>
      </article>`;
    })
    .join('');

  return `<section class="section curated-catalog-section" id="tools" data-curated-catalog>
    <div class="container">
      <div class="section-header">
        <span class="section-label">Curated Catalog</span>
        <h2>Browse All ${totalCount} Group Buy Tools</h2>
        <p>Showing our 12 flagship tools by default. Search or switch categories to inspect all ${totalCount} supported tools and matching plans.</p>
      </div>
      <div class="catalog-controls">
        <div class="catalog-search-wrap">
          <label class="sr-only" for="catalog-search-input">Search tools</label>
          <input id="catalog-search-input" type="search" class="catalog-search" placeholder="Filter by tool name or category (e.g., SEMrush, Canva, Helium 10)…" data-catalog-search>
        </div>
        <div class="catalog-plan-wrap">
          <label class="sr-only" for="catalog-plan-filter">Filter by included plan</label>
          <select id="catalog-plan-filter" class="catalog-select" data-catalog-plan>
            <option value="all">All Plans</option>
            ${options}
          </select>
        </div>
      </div>
      <div class="catalog-tabs" role="tablist" aria-label="Filter catalog by category">
        <button type="button" class="catalog-tab is-active" data-catalog-cat="all">Flagship &amp; All (${counts.all})</button>
        <button type="button" class="catalog-tab" data-catalog-cat="seo-tools">SEO (${counts['seo-tools']})</button>
        <button type="button" class="catalog-tab" data-catalog-cat="design-tools">Design (${counts['design-tools']})</button>
        <button type="button" class="catalog-tab" data-catalog-cat="spy-tools">Spy &amp; Ads (${counts['spy-tools']})</button>
        <button type="button" class="catalog-tab" data-catalog-cat="ai-writing-tools">AI Writing (${counts['ai-writing-tools']})</button>
        <button type="button" class="catalog-tab" data-catalog-cat="ecommerce-tools">E-commerce (${counts['ecommerce-tools']})</button>
        <button type="button" class="catalog-tab" data-catalog-cat="tools">Specialty (${counts.tools})</button>
      </div>
      <div class="catalog-grid" data-catalog-grid>${cardsHtml}</div>
      <p class="catalog-empty" data-catalog-empty hidden>No tools match your current filter. <button type="button" class="catalog-reset-link" data-catalog-reset>Reset filters</button></p>
      <div class="catalog-toggle-row">
        <button type="button" class="btn btn-outline" data-catalog-toggle data-expanded="false">Show All ${totalCount} Tools</button>
        <a href="/tools/" class="btn btn-primary">Open Full Directory</a>
      </div>
    </div>
  </section>`;
}

function upgradeProductBuyBox(html, page, settings, catalog) {
  const hero = page.productHero;
  const start = html.match(/<section\b[^>]*class="[^"]*\bproduct-hero\b[^"]*"[^>]*>/i);
  if (!start) return html;
  const from = start.index;
  const stop = html.indexOf('</section>', from);
  if (stop < 0) return html;

  const original = html.slice(from, stop + 10);
  // Rebuild breadcrumbs from current catalog, not copied template HTML (which
  // incorrectly says SEMrush on several imported products).
  const itemForTrail = catalog.find(c => c.route === page.route);
  const breadcrumb = '<nav class="product-hero-breadcrumb" aria-label="Breadcrumb">'
    + '<a href="/">Home</a><span class="sep">/</span>'
    + (itemForTrail?.categoryHub ? '<a href="' + escAttr(itemForTrail.categoryHub) + '">' + esc(itemForTrail.categoryLabel) + '</a><span class="sep">/</span>' : '')
    + '<span>' + esc(hero.name || page.title) + '</span></nav>';
  const sourceH1 = original.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || esc(hero.name || page.title);
  // Keep the visible product H1 focused on the product. The site-brand suffix
  // remains in SEO metadata where it belongs, not as part of the page heading.
  // CMS hero fields are authoritative. Several imported HTML snapshots still
  // contain headings for an entirely different tool (Copy.ai / Stencil).
  const h1Inner = esc(String(hero.name || sourceH1.replace(/<[^>]+>/g, '')).replace(/\s*[|–—-]\s*(?:SEO\s+)?Group\s+Buy\s+Tools\s*$/i, '').trim());
  const tagline = esc(hero.description || original.match(/<p class="product-hero-tagline"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '');
  const ctaHtml = original.match(/<div class="product-hero-cta">([\s\S]*?)<\/div>/i)?.[1] || '';
  const firstBtn = ctaHtml.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i);
  const btnLabel = hero.buttonLabel || firstBtn?.[1]?.replace(/<[^>]+>/g, '').trim() || 'Buy Now';
  const payUrl = escAttr(String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, ''));
  const waUrl = escAttr(settings.whatsappUrl || 'https://wa.me/447845432224');

  const rawPrice = String(hero.price || '$5').trim();
  const priceNum = parseNumericPrice(rawPrice);
  const dailyCost = formatDailyCost(priceNum);
  const itemMeta = catalog.find(c => c.route === page.route);
  const categoryLabel = itemMeta?.categoryLabel || 'SEO Tools';
  const categoryHub = itemMeta?.categoryHub || '/tools/';
  const imgSrc = itemMeta?.image || (String(hero.image || '').startsWith('/assets/') ? hero.image : monogramDataUri(hero.name || page.title));
  const fallbackImg = itemMeta?.fallbackImage || monogramDataUri(hero.name || page.title);

  const plans = Array.isArray(settings.plans) ? settings.plans : [];
  const eligiblePlans=plans.filter(p => (p.includedTools||[]).some(tool => tool.toLowerCase() === String(itemMeta?.name||'').toLowerCase())).sort((a,b)=>a.numericPrice-b.numericPrice);

  const variants = [
    {
      id: 'single',
      label: 'Single-Tool Access',
      price: rawPrice,
      period: '/mo',
      daily: dailyCost,
      note: `Shared single-tool access for ${esc(itemMeta?.name || hero.name)}`,
      cta: btnLabel,
      url: payUrl,
    },
    ...eligiblePlans.map(plan => ({
      id: plan.id,
      label: `${plan.name} (${plan.price}/mo)`,
      price: plan.price,
      period: '/mo',
      daily: plan.dailyMath,
      note: `${plan.toolCount} with ${esc(itemMeta?.name || hero.name)} included`,
      cta: `Choose ${plan.name} (${plan.price}/mo)`,
      url: payUrl,
    })),
  ];

  const variantButtons = variants
    .map(
      (v, idx) =>
        `<button type="button" class="pdp-variant-btn${idx === 0 ? ' is-selected' : ''}" data-pdp-variant="${escAttr(v.id)}" data-price="${escAttr(v.price)}" data-period="${escAttr(v.period)}" data-daily="${escAttr(v.daily)}" data-note="${escAttr(v.note)}" data-cta="${escAttr(v.cta)}" data-url="${escAttr(v.url)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${esc(v.label)}</button>`
    )
    .join('');

  const buyBoxHtml = `<section class="page-header-section page-header-section--tool product-hero product-buybox" data-pdp-buybox>
    <div class="container product-buybox__grid">
      <div class="product-buybox__stage">
        <div class="product-hero-image-card">
          <img src="${escAttr(imgSrc)}" alt="${escAttr(hero.imageAlt || (hero.name || 'Tool') + ' logo')}" class="product-hero-image" width="220" height="220" loading="eager" decoding="async" onerror="this.onerror=null;this.src='${escAttr(fallbackImg)}'">
        </div>
        <dl class="pdp-specs">
          <div class="pdp-specs__row"><dt>Category</dt><dd><a href="${escAttr(categoryHub)}">${esc(categoryLabel)}</a></dd></div>
          <div class="pdp-specs__row"><dt>Access Model</dt><dd>Shared Group Buy Session</dd></div>
          <div class="pdp-specs__row"><dt>Starting Rate</dt><dd class="num-col">${esc(rawPrice)}/mo (${esc(dailyCost)})</dd></div>
          <div class="pdp-specs__row"><dt>Usage Limits</dt><dd><a href="/usage-limits/">Shared Quota Rules</a></dd></div>
          <div class="pdp-specs__row"><dt>Refund Window</dt><dd><a href="/refund-policy/">7-Day Eligibility</a></dd></div>
        </dl>
      </div>
      <div class="product-buybox__panel">
        ${breadcrumb}
        <p class="pdp-kicker">${esc(categoryLabel)} <span aria-hidden="true">·</span> Shared Access</p>
        <h1>${h1Inner}</h1>
        <p class="product-hero-tagline">${tagline}</p>

        <div class="pdp-price-box">
          <div class="pdp-price-main">
            <span class="pdp-price-amount" data-pdp-price>${esc(rawPrice)}</span><span class="pdp-price-period" data-pdp-period>/mo</span>
          </div>
          <div class="pdp-price-sub" data-pdp-daily>${esc(dailyCost)} · <span data-pdp-note>${esc(variants[0].note)}</span></div>
        </div>

        <div class="pdp-variants" role="group" aria-label="Select access plan">
          <span class="pdp-variants__label">Select Plan Option</span>
          <div class="pdp-variants__list">${variantButtons}</div>
        </div>

        <div class="product-hero-cta">
          <a href="${payUrl}" class="btn btn-success btn-lg product-buy-btn" data-pdp-cta target="_blank" rel="noopener">${esc(btnLabel)}</a>
          <a href="/pricing/" class="btn btn-outline btn-lg">Compare Plans</a>
          <a href="${waUrl}" class="pdp-wa-link" target="_blank" rel="noopener">Ask Support on WhatsApp</a>
        </div>

        <div class="pdp-drawers">
          <details class="pdp-drawer" open>
            <summary>How Access Works</summary>
            <p>Sign in via our browser extension or cloud dashboard after checkout. Read the <a href="/how-it-works/">How It Works guide</a> for step-by-step setup.</p>
          </details>
          <details class="pdp-drawer">
            <summary>Daily Limits &amp; Privacy Notice</summary>
            <p>Shared seats enforce fair-use daily export caps. Always export your own reports and avoid saving confidential client credentials inside shared tools. See <a href="/usage-limits/">Usage &amp; Tool Limits</a>.</p>
          </details>
          <details class="pdp-drawer">
            <summary>7-Day Refund Eligibility</summary>
            <p>New orders qualify for a full refund within 7 days if core access cannot be restored by support. Read our <a href="/refund-policy/">Refund Policy</a>.</p>
          </details>
        </div>
      </div>
    </div>
  </section>`;

  let updated = html.slice(0, from) + buyBoxHtml + html.slice(stop + 10);

  // Replace product article body & sidebar with unique buyer-focused content when productData is present
  if (page.productData) {
    const newMain = buildProductMainHtml(page, settings, catalog);
    if (newMain) {
      updated = updated.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i, newMain);
    }
    // Product detail pages use the full article width. Remove the generic
    // site sidebar so product content and related-tool cards have room to breathe.
    updated = updated.replace(/<aside class="sidebar">[\s\S]*?<\/aside>/i, '');
  } else {
    // Fallback related category tools strip if this page doesn't already have tools-grid-section
    const related = catalog.filter(c => c.category === itemMeta?.category && c.route !== page.route).slice(0, 4);
    if (related.length && !updated.includes('tools-grid-section')) {
      const relCards = related
        .map(
          r => `<a href="${escAttr(r.route)}" class="tool-card">
        <div class="tool-card-header">
          <img src="${escAttr(r.image)}" alt="${escAttr(r.name)} logo" class="tool-card-logo" width="48" height="48" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${escAttr(r.fallbackImage)}'">
          <h3>${esc(r.name)} Group Buy</h3>
        </div>
        <div class="tool-card-body">
          <p>${esc(r.description.slice(0, 110))}…</p>
          <span class="price-tag">${esc(r.price)}/mo</span>
        </div>
      </a>`
        )
        .join('');
      const relBlock = `<section class="content-section tools-grid-section"><h2>Related ${esc(categoryLabel)}</h2><div class="tools-grid">${relCards}</div><p style="margin-top:18px"><a href="${escAttr(categoryHub)}">Browse all ${esc(categoryLabel)} →</a> · <a href="/tools/">View all ${catalog.length} tools →</a></p></section>`;
      updated = updated.replace('</main>', relBlock + '</main>');
    }
  }

  // Mobile sticky buy bar (kept <= 62px height, well under 15% of mobile viewport)
  const mobileBar = `<div class="mobile-buy-bar" data-mobile-buy-bar>
    <div class="mobile-buy-bar__info">
      <strong class="mobile-buy-bar__name">${esc(itemMeta?.name || hero.name)}</strong>
      <span class="mobile-buy-bar__price" data-mobile-price>${esc(rawPrice)}/mo</span>
    </div>
    <a href="${payUrl}" class="btn btn-primary mobile-buy-bar__btn" data-mobile-cta target="_blank" rel="noopener">${esc(btnLabel)}</a>
  </div>`;
  updated = updated.replace('</body>', mobileBar + '</body>');

  return updated;
}

function upgradeToolsDirectory(html, catalog, settings) {
  let updated = html
    .replace(/href="\/tools\/"\s+class="logo"/g, 'href="/" class="logo"')
    .replace(/src="\/\/assets\//g, 'src="/assets/')
    .replace(/<li><a href="\/tools\/">Home<\/a><\/li>/g, '<li><a href="/">Home</a></li>')
    .replace(/<li><a href="\/tools\/">Pricing<\/a><\/li>/g, '<li><a href="/pricing/">Pricing</a></li>')
    .replace(/<li><a href="\/tools\/">Providers<\/a><\/li>/g, '<li><a href="/best-providers/">Providers</a></li>')
    .replace(/<li><a href="\/tools\/">FAQ<\/a><\/li>/g, '<li><a href="/faq/">FAQ</a></li>')
    .replace(/href="\/"\s*>Tools ▾/g, 'href="/tools/">Tools ▾')
    .replace(/<li><a href="\/tools\/">Design Tools<\/a><\/li>/g, '<li><a href="/design-tools/">Design Tools</a></li>')
    .replace(/<li><a href="\/tools\/">Spy & Ad Intelligence<\/a><\/li>/g, '<li><a href="/spy-tools/">Spy & Ad Intelligence</a></li>')
    .replace(/<li><a href="\/tools\/">AI Writing Tools<\/a><\/li>/g, '<li><a href="/ai-writing-tools/">AI Writing Tools</a></li>')
    .replace(/<li><a href="\/tools\/">E-commerce Tools<\/a><\/li>/g, '<li><a href="/ecommerce-tools/">E-commerce Tools</a></li>')
    .replace(/<li><a href="\/tools\/">Social Media<\/a><\/li>/g, '<li><a href="/social-media-tools/">Social Media</a></li>')
    .replace(/<li><a href="\/tools\/">Education<\/a><\/li>/g, '<li><a href="/education-tools/">Education</a></li>')
    .replace(/<li><a href="\/">SEO Tools<\/a><\/li>/g, '<li><a href="/seo-tools/">SEO Tools</a></li>');

  const gridStart = updated.indexOf('<section class="all-tools-grid"');
  if (gridStart >= 0) {
    const gridStop = updated.indexOf('</section>', gridStart);
    if (gridStop > gridStart) {
      const catalogSection = buildCuratedCatalogSection(catalog, settings);
      updated = updated.slice(0, gridStart) + catalogSection + updated.slice(gridStop + 10);
    }
  }
  // Protect imported/stale card markup from exposing incomplete plan labels.
  updated = updated.replace(/Included in\s*(?:\(\s*\/mo\s*\)|\(\s*\))/gi, 'Explore tool details');
  return updated;
}

function sanitizePolicyAndCounts(html, settings, catalogCount) {
  let out = String(html);

  // Eliminate any accidental bracketed template placeholders
  out = out.replace(/\[(?:VERIFY|INSERT|YOUR)[^\]]*\]/gi, '');

  // Remove exaggerated uptime guarantees, fake stars, and inflated user counts
  out = out
    .replace(/⭐\s*Most Popular/gi, 'Popular Plan')
    .replace(/99%\s*uptime\s*SLA/gi, 'Monitored multi-seat access')
    .replace(/95%\s*uptime\s*guaranteed/gi, 'Active session monitoring')
    .replace(/90%\+?\s*Uptime\s*Guaranteed/gi, 'Monitored shared access')
    .replace(/90%\+?\s*Uptime/gi, 'Monitored shared access')
    .replace(/Join\s+10,000\+\s+freelancers,\s+agencies,\s+and\s+bloggers/gi, 'Built for freelancers, agencies, and content teams')
    .replace(/10,000\+/g, 'Freelancers &amp; teams')
    .replace(/Instant Access Setup/gi, 'Guided Access Setup')
    .replace(/50\+\s*cloud tools/gi, `${catalogCount} catalog tools`)
    .replace(/50\+\s*Premium Tools/gi, `${catalogCount} Premium Tools`)
    .replace(/50\+\s*premium SEO,\s*design,\s*and marketing tools/gi, `${catalogCount} shared SEO, design, and marketing tools`)
    .replace(/30\s*premium tools across 5 categories/gi, `${catalogCount} tools across 6 categories`)
    .replace(/Save\s+80-96%\s+on individual subscriptions\./gi, 'Shared access plans starting from $5/month.')
    .replace(/money-back guarantee\./gi, '7-day refund policy.');

  // Fix heading level skips inside tools-grid-section (h2 -> h4 => h2 -> h3)
  out = out.replace(/(<div class="tool-card-header">[\s\S]*?)<h4>([\s\S]*?)<\/h4>/gi, '$1<h3>$2</h3>');

  // Ensure all tool card images fall back cleanly to monogram SVG on error
  out = out.replace(/<img\b([^>]*class="[^"]*\btool-card-logo\b[^"]*"[^>]*)>/gi, (full, attrs) => {
    if (attrs.includes('onerror=')) return full;
    const altMatch = attrs.match(/\balt="([^"]*)"/i);
    const name = altMatch ? altMatch[1].replace(/\s+logo$/i, '') : 'Tool';
    return `<img${attrs} onerror="this.onerror=null;this.src='${escAttr(monogramDataUri(name))}'">`;
  });

  // Ensure footer-bottom links include all core trust & policy routes
  const trustLinksHtml =
    '<a href="/how-it-works/">How It Works</a> · <a href="/usage-limits/">Usage Limits</a> · <a href="/refund-policy/">Refund Policy</a> · <a href="/about/">About</a> · <a href="/contact/">Contact</a> · <a href="/privacy-policy/">Privacy Policy</a> · <a href="/terms/">Terms</a> · <a href="/dmca/">DMCA</a>';
  out = out.replace(
    /(<div class="footer-bottom">[\s\S]*?<p>&copy;\s*2026\s+SEO Group Buy Tools\.[^<]*)(?:<a\b[^>]*>Privacy Policy<\/a>[\s\S]*?)(<\/p>)/i,
    `$1${trustLinksHtml}$2`
  );

  return out;
}

// The intent pages have their own editable articles. Original imported markup
// remains in the CMS source for audit history but is not the published body.
// Render pricing editorial using approved CMS prices rather than legacy ranges,
 // unmeasured uptime, invented savings rates or promises of positive ROI.
function renderAccuratePricingGuide(html, settings) {
  const plans=Array.isArray(settings.plans)?settings.plans:[];
  const items=plans.map(plan=>'<tr><th scope="row">'+esc(plan.name)+'</th><td>'+esc(plan.price)+'/month</td><td>'+esc((plan.includedTools||[]).length)+' listed tools</td><td>'+esc(plan.difference||'Review included tools')+'</td></tr>').join('');
  const guide=`<main class="main-content content-article" role="main">
    <section class="content-section" id="how-much-do-seo-group-buy-tools-cost">
      <h2>How Much Do SEO Group Buy Tools Cost?</h2>
      <p>Pricing depends on the selected shared-access plan and its included tools. The six plans below use the current prices and inclusion lists recorded in our catalog. Separate single-tool listings may have their own rates.</p>
      <p>Shared access is different from an individual vendor subscription. Check how login works, available features, account restrictions and support terms before ordering.</p>
    </section>
    <section class="content-section" id="compare-current-group-buy-plans">
      <h2>Compare Our Current Plans</h2>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Plan</th><th>Monthly Price</th><th>Listed Tools</th><th>Best Fit</th></tr></thead><tbody>${items}</tbody></table></div>
      <p>Tool counts describe the names listed in the catalog, not a promise that every provider feature or export is available at all times. Expand each plan card below to check the current list.</p>
    </section>
    <section class="content-section" id="how-to-evaluate-shared-access">
      <h2>How to Compare Shared Access and Official Subscriptions</h2>
      <p>Official subscriptions may include private workspaces, independent logins, team seats, higher quotas or integrations that shared access does not provide. Compare the exact features you need and their current prices on the respective vendor sites before calculating any saving.</p>
      <p>A lower monthly subscription cost alone does not establish a savings percentage or return on investment. Actual value depends on the work completed, time saved, tool availability and which features are accessible.</p>
    </section>
    <section class="content-section" id="access-limits-uptime-and-refunds">
      <h2>Availability, Usage Limits and Refund Terms</h2>
      <p>Shared sessions can experience interruptions, concurrent-user restrictions and usage quotas. We do not publish a verified uptime percentage or guaranteed response time here. Confirm the current service status and access method before ordering.</p>
      <p>Review the <a href="/usage-limits/">usage limits</a> and <a href="/refund-policy/">refund policy</a>. Refund eligibility depends on the published policy terms and is not an unconditional guarantee.</p>
    </section>
    <section class="content-section" id="pricing-questions">
      <h2>Pricing Questions</h2>
      <h3>Are all tools included in every plan?</h3><p>No. Each plan has its own included-tool list. Use the plan's View All option to check the names before choosing.</p>
      <h3>Does shared access include the same features as a direct subscription?</h3><p>Not necessarily. Feature access, quotas and export options can differ. Confirm the functions required for your work.</p>
      <h3>Is uptime or a return on investment guaranteed?</h3><p>No verified percentage or outcome guarantee is stated. Availability and business results depend on several factors.</p>
    </section>
  </main>`;
  return html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,guide)
    .replace(/<aside class="sidebar">[\s\S]*?<\/aside>/i,'')
    .replace(/Join 10,000\+ freelancers, agencies, and bloggers saving 80-96% on premium SEO tools\.[^<]*/gi,
      'Compare our six listed plans and choose by the tools you need. Check available access, usage limits and refund terms before ordering.')
    .replace(/Affordable access to 50\+ premium SEO, design, and marketing tools\. Save 80-96% on individual subscriptions\./gi,
      'Browse current shared-access plans and review their included tools and usage limits.')
    .replace(/All plans include instant access, 24\/7 support, and a money-back guarantee\./gi,
      'Check plan inclusions, current support hours and refund eligibility before choosing.')
    .replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
      tag=>/80.?9[06]%|uptime|ROI|guaranteed|10,000\+/i.test(tag)?'':tag);
}

function renderAlexaRetirementGuide(html, page) {
  if (page.route !== '/alexa-group-buy/') return html;
  const intro=`<section class="page-header-section page-header-section--tool product-hero alexa-retired-guide">
    <div class="container"><nav class="product-hero-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/tools/">All Tools</a><span class="sep">/</span><span>Alexa Internet</span></nav>
      <p class="pdp-kicker">Discontinued service · Informational guide</p>
      <h1>Alexa Internet Shutdown and Alternatives</h1>
      <p>Amazon retired Alexa Internet and the official Alexa Rank service on May 1, 2022. New official Alexa.com subscriptions and live Alexa Rank access are no longer available. This page is informational only and does not sell access to Alexa Internet.</p>
      <div class="product-hero-cta"><a class="btn btn-primary" href="/similarweb-group-buy/">Explore Similarweb</a> <a class="btn btn-outline" href="/semrush-group-buy/">Explore Semrush</a></div>
    </div>
  </section>`;
  const article=`<main class="main-content content-article" role="main">
    <section class="content-section"><h2>What Happened to Alexa Internet?</h2>
      <p>Alexa Internet offered website traffic estimates and the historical Alexa Rank metric. Amazon ended the Alexa.com website ranking service on May 1, 2022. No new official Alexa Rank subscription is available.</p>
      <p>Old Alexa Rank numbers are historical estimates and must not be presented as current website rankings or verified visitor totals.</p>
    </section>
    <section class="content-section"><h2>Current Alternatives to Alexa Rank</h2>
      <h3>Similarweb for traffic research</h3><p><a href="/similarweb-group-buy/">Similarweb</a> provides its own website traffic and audience estimates, including competitor comparisons. Its methodology is different from Alexa Rank, so the numbers are not directly interchangeable.</p>
      <h3>Semrush for SEO competitor research</h3><p><a href="/semrush-group-buy/">Semrush</a> supports keyword and organic visibility research. Confirm the exact reports and access limits needed for your project.</p>
      <p>Availability of these alternatives depends on the separate current catalog listings. This discontinued Alexa page does not sell or activate either service.</p>
    </section>
    <section class="content-section"><h2>Alexa Rank Frequently Asked Questions</h2>
      <h3>Is Alexa Rank still available?</h3><p>No. The official Alexa Internet website ranking service ended in 2022.</p>
      <h3>Can I buy an official Alexa Internet account here?</h3><p>No. This page is retained only to explain the shutdown and suggest current research alternatives.</p>
      <h3>Does Similarweb reproduce Alexa Rank?</h3><p>No. Similarweb uses its own estimates and does not provide a current official Alexa Rank.</p>
    </section>
  </main>`;
  html=html.replace(/<section\b[^>]*class="[^"]*\bproduct-hero\b[^"]*"[^>]*>[\s\S]*?<\/section>/i,intro)
    .replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,article)
    .replace(/<div class="mobile-buy-bar"[^>]*>[\s\S]*?<\/div>\s*<\/div>/i,'')
    .replace(/<a\b[^>]*href="https:\/\/pay\.seogroupsbuytools\.com[^"]*"[^>]*>\s*(?:Buy Now|Get Started|Select Plan|Get Alexa)[\s\S]*?<\/a>/gi,'');
  return html;
}

function renderIntentArticle(html, page) {
  if (!Array.isArray(page.articleSections) || !page.articleSections.length) return html;
  const esc = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const slug = heading => String(heading).toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().replace(/\s+/g, '-');
  const sections = page.articleSections.map(section => {
    const heading = String(section.heading || '').trim();
    if (!heading) return '';
    const paragraphs = (section.paragraphs || []).filter(Boolean).map(p => '<p>' + esc(p) + '</p>').join('');
    const link = section.relatedLink && section.relatedLabel
      ? '<p><a href="' + esc(section.relatedLink) + '">' + esc(section.relatedLabel) + '</a></p>'
      : '';
    return '<section class="content-section" id="' + slug(heading) + '"><h2>' + esc(heading) + '</h2>' + paragraphs + link + '</section>';
  }).join('');
  return html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i, '<main class="main-content content-article" role="main">' + sections + '</main>');
}

export function enhanceOutput(html, page, settingsInput = {}) {
  const settings = settingsInput && settingsInput.plans ? settingsInput : { ...loadSettings(), ...settingsInput };
  const catalog = loadCatalog(settings);

  html = applyBrandIdentity(html, settings);

  // First rewrite payment anchors so verify-payment-links contract holds everywhere
  html = rewritePaymentAnchors(html, settings);
  html = renderIntentArticle(html, page);
  if (page.route === '/pricing/') html = renderAccuratePricingGuide(html, settings);

  // Homepage hero + curated catalog + dynamic pricing section
  if (page.route === '/') {
    html = replaceHomepageHero(html);
    html = replaceWhyChooseUs(html);
    html = replaceHomeCategories(html, catalog);
    const feedStart = html.indexOf('<section class="section tools-catalog-intro">');
    const pricingStart = html.indexOf('<section class="pricing-section"');
    if (feedStart >= 0 && pricingStart > feedStart) {
      html = html.slice(0, feedStart) + buildBrowseTools(catalog, settings) + html.slice(pricingStart);
    }
  }

  // Upgrade /tools/ directory
  if (page.route === '/tools/') {
    html = upgradeToolsDirectory(html, catalog, settings);
  }
  // The catalog filter script must bypass caches on both homepage and /tools/.
  if (page.route === '/tools/') {
    html = html.replace(/((?:src|href)=["']\/assets\/(?:main\.js|style\.css))(?:\?[^"']*)?(["'])/g, '$1?v=catalog-real-plans-20261201$2');
  }

  // Upgrade .pricing-section dynamically on homepage and /pricing/
  if (page.route === '/' || page.route === '/pricing/') {
    const pStart = html.indexOf('<section class="pricing-section"');
    if (pStart >= 0) {
      const pStop = html.indexOf('</section>', pStart);
      if (pStop > pStart) {
        html = html.slice(0, pStart) + buildPricingSection(settings) + html.slice(pStop + 10);
      }
    }
  }

  // Homepage-only approved premium pricing visual; preserve /pricing/ page markup.
  if (page.route === '/') {
    html = redesignHomepagePricing(html,settings);
    // Force fresh styling and behavior after card flip changes on cached browsers.
    html = html.replace(/((?:src|href)=["']\/assets\/(?:main\.js|style\.css))(?:\?[^"']*)?(["'])/g, '$1?v=category-real-logos-20261201$2');
  }

  // Approved homepage-only visual guide, after pricing and before the long guide.
  // Strictly additive: do not edit the imported homepage CMS HTML.
  if (page.route === '/' && !html.includes('id="how-group-buy-works"')) {
    const guideStart = html.indexOf('<section class="section section-alt" id="guide">');
    if (guideStart < 0) throw new Error('Cannot locate homepage guide insertion point');
    html = html.slice(0, guideStart) + buildHowItWorksSection() + html.slice(guideStart);
  }

  // Approved Section 2: compare published vendor monthly prices with current CMS tool prices.
  // It follows the three-step guide and precedes the existing long-form homepage guide.
  if (page.route === '/' && !html.includes('id="official-subscription-comparison"')) {
    const guideStart = html.indexOf('<section class="section section-alt" id="guide">');
    if (guideStart < 0 || !html.includes('id="how-group-buy-works"')) throw new Error('Comparison insertion point unavailable');
    html = html.slice(0, guideStart) + buildOfficialPriceComparison(catalog) + html.slice(guideStart);
  }

  // Approved Section 3: task-driven tool quick picker, after price comparison.
  // Uses existing CMS catalog routes; no unverified plan entitlements.
  if (page.route === '/' && !html.includes('id="which-tool-for-which-job"')) {
    const guideStart = html.indexOf('<section class="section section-alt" id="guide">');
    if (guideStart < 0 || !html.includes('id="official-subscription-comparison"')) {
      throw new Error('Task picker homepage insertion point unavailable');
    }
    html = html.slice(0,guideStart) + buildHomeToolFinder(catalog) + html.slice(guideStart);
  }

  // Approved Section 4: interactive savings estimate following the job picker.
  // Source CMS HTML and other page content remain unchanged.
  if (page.route === '/' && !html.includes('id="savings-calculator"')) {
    const guideStart = html.indexOf('<section class="section section-alt" id="guide">');
    if (guideStart < 0 || !html.includes('id="which-tool-for-which-job"')) {
      throw new Error('Savings calculator homepage insertion point unavailable');
    }
    html = html.slice(0,guideStart) + buildSavingsCalculator(catalog) + html.slice(guideStart);
  }

  // Approved Section 5: five-card access, usage and refund transparency.
  // Additive homepage-only section. Original CMS page text remains untouched.
  if (page.route === '/' && !html.includes('id="access-security-and-refunds"')) {
    const guideStart = html.indexOf('<section class="section section-alt" id="guide">');
    if (guideStart < 0 || !html.includes('id="savings-calculator"')) {
      throw new Error('Access transparency section insertion point unavailable');
    }
    html = html.slice(0,guideStart) + buildHomeAccessTrust(settings) + html.slice(guideStart);
  }

  // Concise editorial homepage guide. Full original article remains in CMS source.
  if (page.route === '/') html = replaceHomeCompactGuide(html);

  // Homepage-only final CTA, with existing WhatsApp destination retained.
  if (page.route === '/') {
    html = replaceHomeFinalCta(html);
    // Keep Why Choose Us as the second-last homepage section, immediately
    // before the final CTA. Move the existing rendered block unchanged.
    const whyMatch = html.match(/<section\b[^>]*\bid="sgbt-why"[^>]*>[\s\S]*?<\/section>/i);
    const finalStart = html.indexOf('<section class="sgbt-final"');
    if (!whyMatch || finalStart < 0) throw new Error('Unable to reorder homepage Why Choose Us and final CTA');
    const whySection = whyMatch[0];
    html = html.replace(whySection, '');
    const insertionPoint = html.indexOf('<section class="sgbt-final"');
    html = html.slice(0, insertionPoint) + whySection + '\n' + html.slice(insertionPoint);
  }

  // Only homepage header/footer visual treatments; other routes are untouched.
  if (page.route === '/') {
    html = html.replace('<header class="site-header">','<header class="site-header sgbt-premium-nav">');
    html = html.replace('<footer class="site-footer">','<footer class="site-footer sgbt-premium-footer">');
    // Remove dated, unverified footer savings claims without changing any links.
    const footerStart = html.indexOf('<footer class="site-footer sgbt-premium-footer">');
    const footerEnd = html.indexOf('</footer>', footerStart);
    if (footerStart >= 0 && footerEnd > footerStart) {
      const originalFooter = html.slice(footerStart, footerEnd + 9);
      const cleanedFooter = originalFooter.replace(
        'Affordable access to 50+ premium SEO, design, and marketing tools. Save 80-96% on individual subscriptions.',
        'Explore ' + catalog.length + ' SEO, design, AI and marketing tool listings. Review current prices and access terms on each tool page.'
      );
      // Reuse the real, inline WhatsApp logo already present in the floating action button.
      // Emoji rendering differs across devices and was displaying a colored chat square.
      const originalWhatsappSvg = html.match(/<div class="whatsapp-float">[\s\S]*?(<svg[^>]*>[\s\S]*?<\/svg>)/)?.[1];
      const footerWithIcon = originalWhatsappSvg
        ? cleanedFooter.replace('💬 Chat on WhatsApp', originalWhatsappSvg.replace('<svg ', '<svg class="sgbt-whatsapp-icon" ') + ' Chat on WhatsApp')
        : cleanedFooter;
      // Dedicated class avoids global .btn and footer-link rules shrinking the control.
      const polishedFooter = footerWithIcon.replace(
        'class="btn btn-primary" target="_blank" rel="noopener"><svg class="sgbt-whatsapp-icon"',
        'class="btn btn-primary sgbt-footer-whatsapp" target="_blank" rel="noopener"><svg class="sgbt-whatsapp-icon"'
      );
      html = html.slice(0, footerStart) + polishedFooter + html.slice(footerEnd + 9);
    }
  }

  // The common legacy sales footer was copied across many product pages and
  // contained unsupported customer counts, uptime/savings promises.
  // Use factual policy links instead; keep the main article and tool descriptions.
  if (page.productHero) {
    html = html.replace(
      /Join 10,000\+ freelancers, agencies, and bloggers saving 80-96% on premium SEO tools\. Instant access, 24\/7 support, money-back guarantee\./gi,
      'Compare the available shared-access tools and plans. Read the usage limits and refund policy before purchase.'
    );
    html = html.replace(/Save 80%\+ vs official price/gi, 'Compare current access prices');
    html = html.replace(/90%\+ Uptime Guaranteed/gi, 'Shared-access availability varies');
  }

  // Upgrade Product / Tool pages into 2-column buy-box layout
  if (page.productHero) {
    html = upgradeProductBuyBox(html, page, settings, catalog);
  }
  if (page.route === '/alexa-group-buy/') html = renderAlexaRetirementGuide(html, page);

  // Repair legacy unresolved links
  if (linkSources.has(page.route) || [...linkSources].some(old => cleanRoute(old) === page.route)) {
    html = html.replace(/(<a\b[^>]*\bhref=")([^"]+)(")/gi, (full, before, url, after) => {
      const target = fixedLinks.get(url);
      return target ? before + target + after : full;
    });
  }

  // Strengthen Outer -> Core internal links without altering imported guide copy.
  html = addWorkflowProductLinks(html, page.route);
  html = addArchitectureBridges(html, page.route);

  // Mobile responsive table fix on /is-it-safe/ and any plan comparison table
  if (page.route === '/is-it-safe/') {
    const responsive =
      '<style>@media(max-width:640px){.content-layout,.content-layout--full,.content-layout:not(:has(.sidebar)){grid-template-columns:minmax(0,1fr);min-width:0;max-width:100%}.content-layout>.main-content,.content-article,.content-article .content-section,.tables-section,.tables-section .table-wrap{box-sizing:border-box;min-width:0;max-width:100%}.tables-section .table-wrap{display:block;width:100%;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch}.tables-section .data-table{width:max-content;min-width:600px;max-width:none}}</style>';
    html = html.replace('</head>', responsive + '\n</head>');
  }

  // Global policy, E-E-A-T, heading hierarchy & count consistency pass
  html = sanitizePolicyAndCounts(html, settings, catalog.length);

  // Final pass to guarantee all newly injected checkout CTAs align with paymentBaseUrl
  html = rewritePaymentAnchors(html, settings);

  // Homepage-only animation layer: no changes to content, approved section
  // structure, payments, or any secondary routes.
  if (page.route === '/') {
    if (!html.includes('/assets/home-motion.css'))
      html = html.replace('</head>', '<link rel="stylesheet" href="/assets/home-motion.css">\n</head>');
    if (!html.includes('/assets/home-motion.js'))
      html = html.replace('</body>', '<script defer src="/assets/home-motion.js"></script>\n</body>');
  }

  // Footer column headings are peers under the footer section, not H4 descendants.
  // Preserve the classes and content; accompanying CSS retains their visual style.
  html = html.replace(/<footer\b[\s\S]*?<\/footer>/gi, footer =>
    footer.replace(/<h4(\b[^>]*)>/gi, '<h3$1>').replace(/<\/h4>/gi, '</h3>'));

  // The public tool directory is a collection page, not a sellable Product.
  if (page.route === '/tools/' && !/<script\b[^>]*type=["']application\/ld\+json["']/i.test(html)) {
    const collection = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'All Premium Tools',
      url: (settings.siteUrl || 'https://seogroupsbuytools.com').replace(/\/$/, '') + '/tools/',
      description: 'Browse SEO, design, AI writing, ecommerce and marketing tools by category.',
    };
    html = html.replace('</head>', '<script type="application/ld+json">' +
      JSON.stringify(collection).replace(/</g, '\\u003c') + '</script></head>');
  }

  // Strict Product + FAQPage JSON-LD matching visible product page fields (strip non-rich-result schema bloat)
  if (page.route === '/alexa-group-buy/') {
    // Reclassify the retired service as a guide; do not emit sellable Product offers.
    html = html.replace(/<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
    const site = (settings.siteUrl || 'https://seogroupsbuytools.com').replace(/\/$/, '');
    const node = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Alexa Internet Shutdown and Alternatives',
      url: site + page.route,
      description: 'Alexa Internet ended in 2022. Compare current website traffic and SEO research alternatives.'
    };
    return html.replace('</head>', '<script type="application/ld+json">' + JSON.stringify(node) + '</script></head>');
  }
  if (!page.productHero) return html;
  html = html.replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, '');

  const hero = page.productHero;
  const site = (settings.siteUrl || 'https://seogroupsbuytools.com').replace(/\/$/, '');
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: String(hero.name || '').trim(),
    url: site + page.route,
    description: String(hero.description || '').trim(),
  };
  if (!product.name) return html;
  // Merchant listings require a crawlable product image URL, not a data URI.
  // The published SVG assets are exact copies of the existing inline image art.
  // Only use the file when it exists; never emit a made-up image URL.
  let schemaImage = String(hero.image || '').trim();
  if (schemaImage.startsWith('data:image/svg+xml,')) {
    const slug = page.route.split('/').filter(Boolean).at(-1);
    const assetPath = '/assets/images/products/' + slug + '.svg';
    if (slug && existsSync('public' + assetPath)) schemaImage = assetPath;
    else {
      // Preserve the matching original image filename when a longer imported
      // slug was shortened during canonical URL cleanup.
      const oldSource = [...(legacyToCanonical.entries())].find(([old, target]) => target === page.route)?.[0];
      const oldSlug = oldSource?.split('/').filter(Boolean).at(-1);
      const originalPath = oldSlug && '/assets/images/products/' + oldSlug + '.svg';
      if (originalPath && existsSync('public' + originalPath)) schemaImage = originalPath;
    }
  }
  if (schemaImage.startsWith('/') || /^https:\/\//i.test(schemaImage)) {
    try { product.image = [new URL(schemaImage, site + page.route).href]; } catch {}
  }
  const price = String(hero.price || '').trim().match(/^\$([\d,]+(?:\.\d{1,2})?)$/);
  if (price) product.offers = { '@type': 'Offer', url: site + page.route, priceCurrency: 'USD', price: price[1].replaceAll(',', '') };

  // Match the visible product breadcrumb with crawlable structured data.
  // Category routes and names come from the existing catalog, not inferred URLs.
  const currentItem = catalog.find(item => item.route === page.route);
  const breadcrumbItems = [{ name: 'Home', item: site + '/' }];
  if (currentItem?.categoryHub && currentItem.categoryHub !== '/') {
    breadcrumbItems.push({ name: currentItem.categoryLabel, item: site + currentItem.categoryHub });
  }
  breadcrumbItems.push({ name: String(hero.name || page.title).trim(), item: site + page.route });
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems.map((entry, index) => ({
      '@type': 'ListItem', position: index + 1, name: entry.name, item: entry.item,
    })),
  };
  const scripts = ['<script type="application/ld+json">' + JSON.stringify(product).replace(/</g, '\\u003c') + '</script>'];
  scripts.push('<script type="application/ld+json">' + JSON.stringify(breadcrumbSchema).replace(/</g, '\\u003c') + '</script>');
  const faqSchema = buildProductFaqSchema(page);
  if (faqSchema) {
    scripts.push('<script type="application/ld+json">' + JSON.stringify(faqSchema).replace(/</g, '\\u003c') + '</script>');
  }
  return html.replace('</head>', scripts.join('\n') + '\n</head>');
}
