import { cleanToolName, formatDailyCost, parseNumericPrice } from './catalog.js';
import { readFileSync } from 'node:fs';

const esc = s =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escAttr = s => esc(s).replace(/"/g, '&quot;');

export function stripHtmlTags(html) {
  return String(html || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// Core product pages point to the most relevant existing informational guides.
// Keep these URLs grounded in the current site's guide routes; no generic off-topic links.
const categoryGuides = {
  'seo-tools': [
    ['/guides/keyword-research/', 'Keyword research guide'],
    ['/guides/backlink-analysis/', 'Backlink analysis guide'],
    ['/guides/technical-seo-audit/', 'Technical SEO audit guide'],
  ],
  'design-tools': [['/guides/content-optimization/', 'Content optimization guide']],
  'ai-writing-tools': [['/guides/content-optimization/', 'Content optimization guide']],
  'spy-tools': [['/guides/ppc-ad-spy-research/', 'PPC and ad spy research guide']],
  'ecommerce-tools': [['/guides/ecommerce-product-research/', 'E-commerce product research guide']],
};

export function buildProductMainHtml(page, settings, catalog) {
  const data = page.productData;
  if (!data) return null;

  const hero = page.productHero || {};
  const itemName = cleanToolName(hero.name || data.itemName || page.title);
  const offerType = String(data.offerType || 'Group Buy').trim();
  const brandName = String(settings.siteName || 'SEO Group Buy Tools').trim();
  const payUrl = escAttr(String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, ''));
  const rawPrice = String(hero.price || '$5').trim();
  const priceNum = parseNumericPrice(rawPrice);
  const dailyCost = formatDailyCost(priceNum);

  const itemMeta = catalog.find(c => c.route === page.route);
  const categoryLabel = itemMeta?.categoryLabel || 'Marketing Tools';
  const categoryHub = itemMeta?.categoryHub || '/tools/';

  const overviewHtml = (data.overview || []).map(p => `<p>${esc(p)}</p>`).join('');

  const workflowsHtml = (data.workflows || [])
    .map(
      wf => `<article class="pdp-workflow-card">
        <h4>${esc(wf.title)}</h4>
        <p>${esc(wf.summary)}</p>
      </article>`
    )
    .join('');

  // Three original, locally hosted Ahrefs feature illustrations (sample data).
  // These are conceptual diagrams, never presented as real account screenshots.
  const ahrefsVisuals = page.route === '/ahrefs-group-buy/' ? `
    <div class="pdp-ahrefs-visuals" aria-label="Ahrefs feature illustrations">
      <figure class="pdp-feature-illustration">
        <img src="/assets/images/products/ahrefs-backlinks-illustration.svg" alt="Illustrative backlink research dashboard showing referring domains and backlink growth using sample data" width="1200" height="675" loading="lazy" decoding="async">
        <figcaption><strong>Site Explorer and Backlink Analysis</strong> — Conceptual example of referring-domain research with sample metrics.</figcaption>
      </figure>
      <figure class="pdp-feature-illustration">
        <img src="/assets/images/products/ahrefs-keywords-illustration.svg" alt="Illustrative Keywords Explorer dashboard with keyword difficulty, search volume and sample keyword ideas" width="1200" height="675" loading="lazy" decoding="async">
        <figcaption><strong>Keywords Explorer and Keyword Research</strong> — Example keyword metrics and research workflow.</figcaption>
      </figure>
      <figure class="pdp-feature-illustration">
        <img src="/assets/images/products/ahrefs-audit-illustration.svg" alt="Illustrative Site Audit interface displaying health score, crawl coverage and technical issues with sample data" width="1200" height="675" loading="lazy" decoding="async">
        <figcaption><strong>Site Audit and Technical SEO</strong> — Example crawl-health checks and issue prioritization.</figcaption>
      </figure>
    </div>
    <style>
      .pdp-ahrefs-visuals{display:grid;grid-template-columns:1fr;gap:2.3rem;margin:2rem 0}
      .pdp-feature-illustration{margin:0;background:#fff;border:1px solid #e2e8f0;border-radius:17px;overflow:hidden;box-shadow:0 13px 32px rgba(24,35,70,.09)}
      .pdp-feature-illustration img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#f5f8fc}
      .pdp-feature-illustration figcaption{padding:13px 18px;color:#41516c;font-size:.93rem;line-height:1.55;background:#fffaf7}
      .pdp-feature-illustration figcaption strong{color:#24395e}
      @media(max-width:640px){.pdp-ahrefs-visuals{gap:1.2rem;margin:1.2rem 0}.pdp-feature-illustration{border-radius:11px}.pdp-feature-illustration figcaption{padding:10px 12px;font-size:.85rem}}
    </style>` : '';

  // Adjust heading inside workflow cards: H2 -> H3 (Overview subsections) -> cards inside, so keep card headings H4 under H3!
  const flagshipHtml = data.flagshipLimits
    ? `<div class="pdp-subblock">
        <h3>Included vs. Not Included with ${esc(itemName)}</h3>
        <div class="pdp-limits-grid">
          <div class="pdp-limits-col pdp-limits-col--included">
            <h4>Included in Shared Access</h4>
            <ul>${(data.flagshipLimits.included || []).map(li => `<li>${esc(li)}</li>`).join('')}</ul>
          </div>
          <div class="pdp-limits-col pdp-limits-col--excluded">
            <h4>Not Included</h4>
            <ul>${(data.flagshipLimits.notIncluded || []).map(li => `<li>${esc(li)}</li>`).join('')}</ul>
          </div>
        </div>
      </div>`
    : '';

  const bestFitList = (data.bestFit || []).map(li => `<li>${esc(li)}</li>`).join('');
  const skipList = (data.whenToSkip || []).map(li => `<li>${esc(li)}</li>`).join('');
  const buyingCheckList = (data.buyingCheck || []).map(li => `<li>${esc(li)}</li>`).join('');
  const whyHighlights = (data.whyBuyHighlights || [])
    .map(
      (txt, idx) => `<div class="pdp-why-card">
        <span class="pdp-why-num">0${idx + 1}</span>
        <p>${esc(txt)}</p>
      </div>`
    )
    .join('');

  const comparisonRows = (data.comparisonRows || [])
    .map(
      row => `<tr>
        <td><strong>${esc(row.criterion)}</strong></td>
        <td>${esc(row.direct)}</td>
        <td>${esc(row.shared)}</td>
      </tr>`
    )
    .join('');

  const faqsHtml = (data.faqs || [])
    .map(
      faq => `<article class="pdp-faq-item">
        <h3>${esc(faq.question)}</h3>
        <p>${faq.answerHtml}</p>
      </article>`
    )
    .join('');

  const guides = categoryGuides[itemMeta?.category] || [];
  const relatedGuidesHtml = guides.length
    ? `<p class="pdp-related-links">Learn the workflows: ${guides.map(([url, label]) =>
        `<a href="${escAttr(url)}">${esc(label)}</a>`).join(' · ')}</p>`
    : '';

  const related = catalog.filter(c => c.category === itemMeta?.category && c.route !== page.route).slice(0, 4);
  const relatedHtml = related.length
    ? `<section class="content-section pdp-related-section">
        <div class="pdp-subblock">
          <h3>Related ${esc(categoryLabel)}</h3>
          <div class="tools-grid">${related
            .map(
              r => `<a href="${escAttr(r.route)}" class="tool-card">
                <div class="tool-card-header">
                  <img src="${escAttr(r.image)}" alt="${escAttr(r.name)} logo" class="tool-card-logo" width="48" height="48" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${escAttr(r.fallbackImage)}'">
                  <h4>${esc(r.name)} ${esc(r.offerType || 'Group Buy')}</h4>
                </div>
                <div class="tool-card-body">
                  <p>${esc(r.description.slice(0, 110))}${r.description.length > 110 ? '…' : ''}</p>
                  <span class="price-tag">${esc(r.price)}/mo</span>
                </div>
              </a>`
            )
            .join('')}</div>
          <p class="pdp-related-links"><a href="${escAttr(categoryHub)}">Browse all ${esc(categoryLabel)} →</a> · <a href="/tools/">View all ${catalog.length} tools →</a></p>
        </div>
      </section>`
    : '';

  // Embed the three verified local SVG assets at build time. This keeps images
  // visible even when the CDN serves an older static-assets deployment.
  const embeddedAhrefsImage = file => {
    const valid = new Set([
      'ahrefs-backlinks-illustration.svg',
      'ahrefs-keywords-illustration.svg',
      'ahrefs-audit-illustration.svg',
    ]);
    if (!valid.has(file)) throw new Error('Unknown Ahrefs illustration: ' + file);
    const svg = readFileSync('public/assets/images/products/' + file, 'utf8');
    if (!svg.includes('<svg') || !svg.includes('</svg>')) throw new Error('Invalid Ahrefs SVG file: ' + file);
    return 'data:image/svg+xml;base64,' + Buffer.from(svg, 'utf8').toString('base64');
  };

  // Custom CMS articles must also receive the generated Related Tools cards.
  // Keep the article body unchanged; append only the shared related-tools section.
  if (typeof data.articleHtml === 'string' && data.articleHtml.trim()) {
    let article = data.articleHtml;
    if (page.route === '/ahrefs-group-buy/') {
      // Spread illustrations throughout the complete article, not three adjacent feature blocks.
      // Choose section headings in the early, middle and late portions, favouring matching subjects.
      const headings = [...article.matchAll(/<h[23][^>]*>([\\s\\S]*?)<\\/h[23]>/gi)]
        .map(m => ({ index: m.index, end: m.index + m[0].length,
          text: stripHtmlTags(m[1]) }));
      const pick = (ratio, min, max, preferred) => {
        const candidates = headings.filter(h => h.index / article.length >= min && h.index / article.length <= max);
        const filtered = candidates.filter(h => preferred.test(h.text));
        const pool = filtered.length ? filtered : candidates;
        if (!pool.length) return null;
        return pool.reduce((best, h) =>
          Math.abs(h.index / article.length - ratio) < Math.abs(best.index / article.length - ratio) ? h : best);
      };
      const examples = [
        [pick(.15, 0, .32, /site explorer|backlink|referring/i),
          'ahrefs-backlinks-illustration.svg',
          'Conceptual Ahrefs backlink research illustration',
          'Backlink research and referring domains'],
        [pick(.48, .34, .63, /keyword|research|content|search/i),
          'ahrefs-keywords-illustration.svg',
          'Conceptual Ahrefs keyword and research workflow illustration',
          'Keyword research and practical analysis'],
        [pick(.74, .64, .87, /audit|technical|limit|comparison|how|use/i),
          'ahrefs-audit-illustration.svg',
          'Conceptual Ahrefs technical research and review illustration',
          'Technical review and using Ahrefs results'],
      ];
      if (examples.some(([section]) => !section)) {
        throw new Error('Unable to find spread-out Ahrefs article sections for images');
      }
      const insertions = [];
      for (const [section, file, alt, caption] of examples) {
        const afterHeading = article.slice(section.end);
        const followingBlock = afterHeading.match(/^\\s*(?:<p>[\\s\\S]*?<\\/p>|<ol[\\s\\S]*?<\\/ol>|<ul[\\s\\S]*?<\\/ul>)/i);
        const index = section.end + (followingBlock ? followingBlock[0].length : 0);
        const figure = '<figure class="pdp-feature-illustration">'
          + '<img src="' + embeddedAhrefsImage(file) + '" alt="' + escAttr(alt) + '"'
          + ' width="1200" height="675" loading="lazy" decoding="async">'
          + '<figcaption>' + esc(caption) + ' <small>Conceptual illustration, not a real account screenshot.</small></figcaption>'
          + '</figure>';
        insertions.push({ index, figure });
      }
      insertions.sort((a, b) => b.index - a.index);
      for (const item of insertions) {
        article = article.slice(0, item.index) + item.figure + article.slice(item.index);
      }
      article += '<style>.pdp-feature-illustration{max-width:100%;margin:1.6rem 0 2.2rem;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 12px 28px rgba(19,34,68,.10)}'
        + '.pdp-feature-illustration img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain}'
        + '.pdp-feature-illustration figcaption{background:#f7fbfe;padding:12px 17px;color:#253a5e;font-size:.94rem;line-height:1.5}'
        + '.pdp-feature-illustration small{display:block;color:#64748b;font-size:.78rem;margin-top:3px}'
        + '@media(max-width:640px){.pdp-feature-illustration{border-radius:10px;margin:1rem 0 1.4rem}}'
        + '</style>';
    }
    return '<main class="main-content content-article pdp-article pdp-article--custom" role="main">' +
      article + relatedHtml + '</main>';
  }

  return `<main class="main-content content-article pdp-article" role="main">
    <section class="content-section" id="what-is">
      <h2>What Is the ${esc(itemName)} ${esc(offerType)} and How Does It Work?</h2>
      ${overviewHtml}
      <div class="pdp-subblock">
        <h3>Core ${esc(itemName)} Workflows</h3>
        <div class="pdp-workflow-grid">${workflowsHtml}</div>
        ${ahrefsVisuals}
      </div>
      ${flagshipHtml}
      <div class="pdp-subblock pdp-limits-callout">
        <h3>Category Fair-Use Limits</h3>
        <p>${esc(data.fairUseLimits)} Review full quota rules on our <a href="/usage-limits/">Usage &amp; Tool Limits</a> page.</p>
      </div>
    </section>

    <section class="content-section" id="how-to-buy">
      <h2>How to Buy the ${esc(itemName)} ${esc(offerType)}</h2>
      <ol class="pdp-steps-list">
        <li><strong>Choose single-tool or bundle access:</strong> Pick Single-Tool ${esc(itemName)} (${esc(rawPrice)}/mo, ${esc(dailyCost)}) or select an eligible bundle from the plan options above. Compare the exact included-tools lists before ordering.</li>
        <li><strong>Complete order checkout:</strong> Click Buy Now to visit <a href="${payUrl}" target="_blank" rel="noopener">our billing portal</a> and complete payment using an accepted card or online method.</li>
        <li><strong>Open your access setup:</strong> Follow the cloud portal or browser extension steps described in <a href="/how-it-works/">How It Works</a> to launch ${esc(itemName)}.</li>
        <li><strong>Save your deliverables locally:</strong> Download exports, briefs, or creative files to your own device after every session.</li>
      </ol>
      <div class="pdp-subblock">
        <h3>Best Fit vs. When to Skip ${esc(itemName)}</h3>
        <div class="pdp-fit-grid">
          <div class="pdp-fit-col pdp-fit-col--best">
            <h4>Best Fit For</h4>
            <ul>${bestFitList}</ul>
          </div>
          <div class="pdp-fit-col pdp-fit-col--skip">
            <h4>When to Skip</h4>
            <ul>${skipList}</ul>
          </div>
        </div>
      </div>
      <div class="pdp-subblock pdp-buying-check">
        <h3>Practical Buying Check (Before Checkout)</h3>
        <ul>${buyingCheckList}</ul>
        <p class="pdp-check-links">Confirm terms in our <a href="/refund-policy/">7-Day Refund Policy</a>, <a href="/usage-limits/">Usage Limits</a>, and <a href="/pricing/">Pricing Comparison</a> before completing checkout.</p>
      </div>
    </section>

    <section class="content-section" id="why-buy">
      <h2>Why Buy Your ${esc(itemName)} ${esc(offerType)} From Us?</h2>
      <div class="pdp-why-grid">${whyHighlights}</div>
    </section>

    <section class="content-section" id="direct-vs-brand">
      <h2>${esc(itemName)} direct vs with ${esc(brandName)}</h2>
      <p>Use this factual comparison to weigh a direct vendor subscription against shared access through ${esc(brandName)}.</p>
      <div class="table-wrap pdp-comparison-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Comparison Point</th>
              <th>Direct ${esc(itemName)} Plan</th>
              <th>With ${esc(brandName)}</th>
            </tr>
          </thead>
          <tbody>${comparisonRows}</tbody>
        </table>
      </div>
    </section>

    <section class="content-section" id="questions">
      <h2>${esc(itemName)} ${esc(offerType)} questions</h2>
      <div class="pdp-faq-list">${faqsHtml}</div>
    </section>

    ${relatedHtml}
    ${relatedGuidesHtml ? `<section class="content-section pdp-workflow-guides" aria-label="Related workflow guides">${relatedGuidesHtml}</section>` : ''}
  </main>`;
}

export function buildProductSidebarHtml(page, settings, catalog) {
  const counts = {
    'seo-tools': catalog.filter(i => i.category === 'seo-tools').length,
    'design-tools': catalog.filter(i => i.category === 'design-tools').length,
    'spy-tools': catalog.filter(i => i.category === 'spy-tools').length,
    'ai-writing-tools': catalog.filter(i => i.category === 'ai-writing-tools').length,
    'ecommerce-tools': catalog.filter(i => i.category === 'ecommerce-tools').length,
    tools: catalog.filter(i => i.category === 'tools').length,
  };
  const payUrl = escAttr(String(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com').replace(/\/$/, ''));
  const waUrl = escAttr(settings.whatsappUrl || 'https://wa.me/447845432224');

  return `<aside class="sidebar">
    <div class="widget widget-cta">
      <h3>Compare Bundles</h3>
      <p>Compare six monthly bundles starting at ${esc(settings.plans?.[0]?.price || '$5.50')}. Each bundle shows its complete included-tools list.</p>
      <a href="${payUrl}" class="btn btn-primary btn-block" target="_blank" rel="noopener">Get Started</a>
      <a href="/pricing/" class="btn btn-outline btn-block">View All Plans</a>
    </div>
    <div class="widget">
      <h3>Catalog Categories (${catalog.length})</h3>
      <ul class="cat-list">
        <li><a href="/seo-tools/">SEO Tools</a> <span class="count">${counts['seo-tools']}</span></li>
        <li><a href="/design-tools/">Design Tools</a> <span class="count">${counts['design-tools']}</span></li>
        <li><a href="/spy-tools/">Spy &amp; Ad Tools</a> <span class="count">${counts['spy-tools']}</span></li>
        <li><a href="/ai-writing-tools/">AI Writing Tools</a> <span class="count">${counts['ai-writing-tools']}</span></li>
        <li><a href="/ecommerce-tools/">E-commerce Tools</a> <span class="count">${counts['ecommerce-tools']}</span></li>
        <li><a href="/tools/">Marketing Directory</a> <span class="count">${counts.tools}</span></li>
      </ul>
    </div>
    <div class="widget">
      <h3>Popular Flagships</h3>
      <ul class="tool-list">
        <li><a href="/seo-tools/semrush/">SEMrush Group Buy</a></li>
        <li><a href="/seo-tools/ahrefs/">Ahrefs Group Buy</a></li>
        <li><a href="/seo-tools/surfer-seo/">Surfer SEO Group Buy</a></li>
        <li><a href="/design-tools/canva-pro/">Canva Pro Group Buy</a></li>
        <li><a href="/ecommerce-tools/helium-10/">Helium 10 Group Buy</a></li>
        <li><a href="/spy-tools/pipiads/">PipiAds Group Buy</a></li>
      </ul>
    </div>
    <div class="widget widget-trust">
      <h3>Policies &amp; Support</h3>
      <ul class="check-list">
        <li><a href="/how-it-works/">How Access Works</a></li>
        <li><a href="/usage-limits/">Usage &amp; Quota Limits</a></li>
        <li><a href="/refund-policy/">7-Day Refund Policy</a></li>
        <li><a href="${waUrl}" target="_blank" rel="noopener">WhatsApp Support Desk</a></li>
        <li><a href="/contact/">Email Support Contact</a></li>
      </ul>
    </div>
  </aside>`;
}

export function buildProductFaqSchema(page) {
  const faqs = page.productData?.faqs;
  if (!Array.isArray(faqs) || !faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: String(faq.question || '').trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: stripHtmlTags(faq.answerHtml),
      },
    })),
  };
}
