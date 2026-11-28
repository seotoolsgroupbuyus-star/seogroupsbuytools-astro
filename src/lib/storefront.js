import offers from './storefront-offers.json';
import { business } from './siteConfig.ts';

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const flagship = new Set(['ahrefs', 'semrush', 'canva-pro', 'moz-pro', 'surfer-seo', 'helium-10']);
const section = (title, body) => `<section class="section"><h2>${escape(title)}</h2>${body}</section>`;
const link = (url, label, className = '') => `<a class="${className}" href="${escape(url)}">${escape(label)}</a>`;
const paragraphs = (...items) => items.map(item => `<p>${escape(item)}</p>`).join('');
const checkout = (settings, variant) => {
  const url = new URL(offers.signupPath, settings.paymentBaseUrl);
  url.searchParams.append('product_id_page-0[]', variant.id);
  return url.href;
};
const period = ({ period, unit }) => `${period} ${unit}${period === 1 ? '' : 's'}`;
const renewal = variant => `${money(variant.renewal)} every ${period(variant)}`;
const perDay = variant => {
  const days = ({ day: 1, month: 30, year: 365 })[variant.unit] * variant.period;
  return `About ${money(variant.amount / days)}/day during the first term`;
};
const perItem = variant => variant.itemCount
  ? money(variant.amount / variant.itemCount) + ' per tool for the first term'
  : '';
const support = settings => settings.siteChrome.footerLinks.find(item => item.url.startsWith('https://wa.me/'))?.url || '/contact/';
const detail = (title, body) => `<details><summary>${escape(title)}</summary>${body}</details>`;

const guidance = {
  ahrefs: ['Backlink research', 'Start with a domain or URL you want to investigate. If your workflow depends on repeated Site Explorer queries or CSV exports, confirm credit and export access before choosing this listing.'],
  semrush: ['Keyword and competitor research', 'Bring a target keyword and a competitor domain. If you need ongoing Position Tracking, a saved Site Audit project or bulk exports, ask support to confirm those features for the option you choose.'],
  'canva-pro': ['Design and templates', 'Check whether you can keep designs in your own workspace and whether the assets you need can be used in deliverables. Export important work before access ends.'],
  'moz-pro': ['Link and keyword research', 'If you need recurring campaigns or multiple sites, confirm project and export allowances for the listing.'],
  'surfer-seo': ['Content optimization', 'Confirm how many content editor documents you can create and whether you can reopen existing drafts.'],
  'copy-ai': ['Marketing copy', 'Check the workflow and credit allowances for recurring campaigns before moving client drafts into the tool.'],
  quillbot: ['Editing and paraphrasing', 'Check word limits, language support and which editing modes are available for the text you work with.'],
  wordai: ['Article rewriting', 'Confirm rewrite credits and input length if you expect to process full articles in batches.'],
  writecream: ['Copy and outreach', 'Ask which writing or voice features are included if you need more than basic copy generation.'],
  'adobe-creative-cloud': ['Creative production', 'Confirm the specific desktop app, operating system and account type you need before choosing access.'],
  crello: ['Social graphics', 'If you work from reusable templates, ask whether your saved designs will remain accessible across sessions.'],
  picmonkey: ['Image editing', 'Confirm download formats and project retention for multi-layer designs.'],
  stencil: ['Social images', 'Check export formats and stock-image permissions for the channels where you publish.'],
  'jungle-scout': ['Amazon product discovery', 'Confirm your marketplace and whether extension-based product research is included.'],
  'merch-informer': ['Merchandise research', 'Check which marketplaces, trend views and keyword features the current access option covers.'],
  zonguru: ['Amazon listing research', 'Ask about the marketplace and whether you can save keyword lists for a later session.'],
  buzzsumo: ['Content discovery', 'Confirm the date range, search limits and export options if you plan to build reports.'],
  'crazy-egg': ['Heatmaps and testing', 'Ask whether project setup and script installation are available for a site you control.'],
  kwfinder: ['Long-tail keyword research', 'Confirm lookup limits, location filters and whether keyword lists can be saved or exported.'],
  'majestic-seo': ['Backlink profiling', 'Check index access and report allowances before planning a backlink audit.'],
  serpstat: ['Keyword and site research', 'Check that your target database and the audit or reporting feature you need are available.'],
  similarweb: ['Market and traffic research', 'Confirm country coverage, historical data and report exports for the sites you plan to study.'],
  spyfu: ['Paid and organic competitor research', 'Check country coverage and export allowances for your competitor lists.'],
  ubersuggest: ['Keyword discovery', 'Ask about country filters, daily searches and whether tracked projects persist.'],
  adspy: ['Social ad research', 'Check the networks, country filters and saved-search access you need before paying.'],
  anstrex: ['Ad intelligence', 'Confirm the ad format and networks covered by the current listing before planning research.'],
  dropispy: ['Product and ad discovery', 'Ask how far back the ad archive goes and which store filters are available.'],
  pipiads: ['Short-form ad research', 'Check the regions and date ranges you need, plus any limits on saving ad examples.'],
  poweradspy: ['Social advertising research', 'Confirm which network databases and creative filters are available.'],
  'ad-ecommerce-group-buy': ['Ecommerce ad research', 'Tell support which stores and ad networks you need to research so they can identify the matching listing.'],
  'adheart-me-group-buy': ['Creative discovery', 'Ask about date ranges, platform coverage and language filters for the campaigns you want to find.'],
  'adobe-stock-group-buy-accounts-shared-private': ['Stock assets', 'Confirm the exact account type and asset license before using downloads in a client deliverable.'],
  'advertsuite-group-buy': ['Ad research', 'Ask about the current ad library, supported networks and available filtering.'],
  'ai-content-labs-group-buy': ['Content generation', 'Confirm the available models and workflow credits before uploading reference material.'],
  'aiseo-ai-group-buy': ['Writing and editing', 'Ask which writing modes and word allowances apply to the current option.'],
  'alexa-group-buy': ['Traffic research enquiry', 'Ask support which current traffic research product provides the metrics you are looking for.'],
  amztrackers: ['Marketplace tracking', 'Confirm the supported store, tracked keyword cap and whether historical reports persist.'],
  'animoto-group-buy': ['Video production', 'Check export resolution, watermark conditions and commercial-use permissions before starting a client project.'],
  'helium-10': ['Amazon product research', 'Check the marketplace, extension access, and research modules you need before buying.'],
};

const refundSummary = business => `New subscriptions qualify for a ${business.refundDays}-day money-back guarantee under the terms. Requests after this period are reviewed individually.`;

export const trustPages = {
  '/faq/': ['SEO Group Buy Tools FAQ', []],
  '/refund-policy/': ['Refund Policy', [

    ['How to request a refund', 'Contact support with your purchase email, order reference, and a short description of the issue. Keep payment card details and passwords out of the message.'],

  ]],
  '/how-it-works/': ['How It Works', [
    ['Choose an option', 'Open the tool you need, confirm any workflow requirements and select a billing term. The purchase link opens the signup portal with the matching option selected.'],
    ['Confirm access requirements', 'Access can depend on the tool and subscription. Ask support whether the option needs an extension, a remote session, or an invitation, and which devices work with it.'],
    ['After payment', 'Use the access instructions attached to the subscription. If a tool is missing or the login fails, send support the tool name, order reference, and the error you see.'],
  ]],
  '/tool-limits/': ['Usage & Tool Limits', [
    ['What to check before paying', 'Confirm credits, query limits, reset schedules, and whether the allowance is shared. Check project persistence, export formats, API eligibility, and concurrent sessions if your work depends on them.'],
    ['Working with client data', 'Ask where saved projects and files are stored and who can access them. Keep your own export when work needs to survive a session or plan change.'],
    ['Changes and interruptions', 'Contact support with your tool and plan when you encounter a limit or interruption. The refund policy explains the request process.'],
  ]],
  '/about/': ['About SEO Group Buy Tools', [
    ['What we offer', 'SEO Group Buy Tools publishes a catalogue of subscriptions for research, content, design, and ecommerce workflows. Product pages show the options we can match to the signup portal.'],
    ['How we verify offers', 'We match the portal product and billing option before publishing a checkout link. Ask support about feature access when the portal listing leaves it unspecified.'],
  ]],
  '/contact/': ['Contact SEO Group Buy Tools', [
    ['Contact support', 'Use the published WhatsApp support channel for plan questions, access problems, or payment queries.'],
    ['What to include', 'For an existing purchase, include your order reference and tool name. For a plan question, list the tools, features and devices you need.'],
  ]],
  '/dmca/': ['Copyright & DMCA Notices', [
    ['Submit a copyright notice', 'Use the contact page to request the operator’s current copyright-notice email and submission instructions. Include the URLs at issue, the copyrighted work, and a way to reach you.'],
    ['Follow up on a notice', 'Reference your original submission when contacting support about a notice or a counter-notice.'],
  ]],
};

function variantBox(title, variants, settings) {
  const first = variants[0];
  if (!first) return `<aside class="buy"><h2>Access options</h2><p>Ask support for the current price and availability.</p>${link(support(settings), 'Ask about access', 'button primary')}</aside>`;
  const option = (variant, index) => `<option value="${index}" data-price="${money(variant.amount)}" data-renewal="${renewal(variant)}" data-day="${perDay(variant)}" data-item="${perItem(variant)}" data-url="${escape(checkout(settings, variant))}">${variant.plan ? escape(variant.plan) + ' · ' : ''}${period(variant)} · ${money(variant.amount)}</option>`;
  return `<aside class="buy" data-buy><h2>${escape(title)}</h2>
    <p class="price" data-price-output aria-live="polite">${money(first.amount)}</p><p>Due today in USD</p>
    ${variants.length > 1 ? `<label>Billing term<select data-variant disabled>${variants.map(option).join('')}</select></label>` : `<p>Billing term · ${period(first)}</p>`}
    <p>Renews at <strong data-renewal-output>${renewal(first)}</strong></p><p data-day-output>${perDay(first)}</p><p data-item-output ${perItem(first) ? '' : 'hidden'}>${perItem(first)}</p>
    ${link(checkout(settings, first), 'Continue to checkout', 'button primary checkout')}
    ${variants.length > 1 ? `<noscript>${variants.map(variant => `<p>${link(checkout(settings, variant), `${period(variant)} · ${money(variant.amount)} · renews at ${renewal(variant)}`)}</p>`).join('')}</noscript>` : ''}
    <p>${link('/refund-policy/', 'Read the refund policy')}</p></aside>`;
}

function toolCard(tool, settings) {
  const { name, slug, route, image, category, variants } = tool;
  return `<article class="tool" data-tool="${escape(name.toLowerCase())}" data-category="${escape(category)}" data-plan="${variants.length ? 'single' : 'ask'} ${offers.plans.filter(plan => plan.tools.includes(slug)).map(plan => plan.variants[0].id).join(' ')}" data-featured="${flagship.has(slug)}">
    ${link(route, name, 'card-link')}${logo(image, name)}
    <p>${escape(guidance[slug]?.[0] || category)}</p>
    <strong>${variants.length ? `${money(variants[0].amount)} / ${period(variants[0])}` : 'Check availability'}</strong>
    ${variants.length ? link(checkout(settings, variants[0]), 'Checkout', 'card-checkout') : ''}
  </article>`;
}

function logo(image, name) {
  return `<span class="logo" aria-hidden="true"><span>${escape(name.slice(0, 2).toUpperCase())}</span>${image ? `<img width="52" height="52" loading="lazy" alt="" src="${escape(image)}">` : ''}</span>`;
}

function catalog(tools, settings, category) {
  const list = tools.filter(tool => !category || tool.category === category);
  const categories = [...new Set(list.map(tool => tool.category))].sort();
  return `<div data-catalog><div class="filters" data-controls hidden>
    <label>Search tools<input type="search" placeholder="Search by tool name" data-filter-search></label>
    <label>Category<select data-filter-category><option value="">All categories</option>${categories.map(item => `<option>${escape(item)}</option>`).join('')}</select></label>
    <label>Plan<select data-filter-plan><option value="">All options</option><option value="single">Single-tool checkout</option><option value="ask">Ask about access</option>${offers.plans.filter(plan => plan.tools.length).map(plan => `<option value="${plan.variants[0].id}">${escape(plan.name)}</option>`).join('')}</select></label>
    <label>View<select data-filter-view><option value="">All tools</option><option value="featured"${category ? '' : ' selected'}>Flagship tools</option></select></label>
    </div><p role="status" data-count></p><div class="tools">${list.map(tool => toolCard(tool, settings)).join('')}</div></div>`;
}

function finder(tools, settings) {
  return `<div class="finder" data-finder><h2>Find your tool</h2><p>Choose a tool to see the lowest listed first payment we can match to checkout.</p>
    <div data-controls hidden><label>Search by tool name<input type="search" placeholder="e.g. Semrush" data-find-search></label><label>Tool<select data-find><option value="">Select a tool</option>${tools.map(tool => {
      const matching = offers.plans.filter(plan => plan.tools.includes(tool.slug)).flatMap(plan => plan.variants.map(variant => ({ ...variant, name: plan.name })));
      const variant = [...tool.variants.map(item => ({ ...item, name: tool.name })), ...matching].sort((a, b) => a.amount - b.amount)[0];
      return `<option value="${escape(tool.route)}" data-url="${escape(variant ? checkout(settings, variant) : '')}" data-summary="${escape(variant ? `${variant.name} · ${money(variant.amount)} for ${period(variant)} · renews at ${renewal(variant)}` : 'Ask support about current access for this tool.')}">${escape(tool.name)}</option>`;
    }).join('')}</select></label><p role="status" data-find-result></p><div class="actions"><a data-find-details hidden>Tool details</a><a class="button primary" data-find-checkout hidden>Continue to checkout</a></div></div>
    ${link('/tools/', 'Browse all tools')}</div>`;
}

function pricing(settings) {
  return section('Compare plans', `<div class="table-scroll" tabindex="0" role="region" aria-label="Plan comparison"><table><thead><tr><th scope="col">Plan</th><th scope="col">Due today</th><th scope="col">Renewal</th><th scope="col">Plan details</th></tr></thead><tbody>${offers.plans.map(plan => {
    const first = plan.variants[0];
    return `<tr><th scope="row"><a href="#plan-${first.id}">${escape(plan.name)}</a></th><td>${money(first.amount)} for ${period(first)}</td><td>${renewal(first)}</td><td>${escape(plan.description)}</td></tr>`;
  }).join('')}</tbody></table></div><p>Prices in USD. Billing periods in the portal control your renewal dates. Per-day estimates use 30 days per month and 365 per year. Per-tool bundle costs depend on the full inclusion list.</p>`)
    + section('Choose a billing term', `<div class="plans">${offers.plans.map(plan => `<div id="plan-${plan.variants[0].id}">${variantBox(plan.name, plan.variants.map(variant => ({ ...variant, itemCount: plan.verifiedItemCount })), settings)}</div>`).join('')}</div>`)
    + section('Billing, renewals and refunds', `<p>Review your selected term and total in the payment portal before submitting payment. ${link('/refund-policy/', 'See refund eligibility and processing')}</p>`);
}

export function renderStorefront(page, settings, products) {
  const route = page.route;
  const payments = business.paymentMethods.length
    ? 'Accepted payment methods: ' + business.paymentMethods.join(', ') + '.'
    : 'Check the payment portal for the methods available for your selected plan.';
  const supportInfo = 'Contact support on ' + business.supportChannel
    + (business.supportHours ? ' during ' + business.supportHours + '.' : '.');
  const billing = business.billing + ' ' + business.cancellation;
  const tools = products.map(product => {
    const [, folder] = product.route.split('/');
    const slug = product.route.split('/').filter(Boolean).at(-1);
    const category = ({ 'seo-tools': 'SEO', 'design-tools': 'Design', 'ai-writing-tools': 'AI writing', 'spy-tools': 'Ad research', 'ecommerce-tools': 'Ecommerce' })[folder] || 'Other tools';
    return { slug, category, route: product.route, name: product.productHero.name.replace(/\s+Group Buy$/i, ''), image: product.productHero.image?.startsWith('/assets/') ? product.productHero.image : '', variants: (offers.tools[slug] || []).map(variant => ({ ...variant, itemCount: offers.standaloneItemCount })) };
  }).sort((a, b) => a.name.localeCompare(b.name));
  const tool = tools.find(item => item.route === route);
  let title, intro, body, bar = '';
  if (tool) {
    const spec = guidance[tool.slug];
    title = `${tool.name} Group Buy`;
    intro = spec?.[1] || `Review current access options for ${tool.name}. If a specific feature is essential, confirm it with support before paying.`;
    const bundle = offers.plans.find(plan => plan.tools.includes(tool.slug));
    const variants = bundle ? [
      ...tool.variants.map(variant => ({ ...variant, plan: tool.name })),
      ...bundle.variants.map(variant => ({ ...variant, plan: bundle.name, itemCount: bundle.verifiedItemCount })),
    ] : tool.variants;
    const related = tools.filter(item => item.category === tool.category && item.route !== route).slice(0, 4);
    body = `<div class="product-layout"><div>${logo(tool.image, tool.name)}<h1>${escape(title)}</h1><p class="lead">${escape(intro)}</p>
      ${section('Access and limits', detail('What is included?', paragraphs(bundle ? `The portal lists standalone ${tool.name} and a separate ${bundle.name} listing. Check each listing for the specific features you need.` : tool.variants.length ? `${tool.name} is listed as a standalone option in the payment portal.` : 'Ask support to confirm the current listing and availability.')) +
      detail('Can I save projects or export?', `<p>Confirm persistence, exports and any usage caps for your subscription. See ${link('/tool-limits/', 'Usage & Tool Limits')} for the questions to ask.</p>`) +
      detail('How do billing and refunds work?', `<p>${escape(billing)} See ${link('/refund-policy/', 'Refund Policy')} for how to request a refund.</p>`))}
      ${section('Related tools', `<ul>${related.map(item => `<li>${link(item.route, item.name)}</li>`).join('')}</ul>${link(route.split('/').slice(0, 2).join('/') + '/', 'Browse this category')}`)}
      ${bundle ? section('Bundle option', `<p>${escape(bundle.description)}</p>${link('/pricing/#plan-' + bundle.variants[0].id, 'Compare the bundle and billing terms')}`) : ''}
      </div><div class="spec">${variantBox('Choose access', variants, settings)}</div></div>`;
    const first = variants[0];
    if (first) bar = `<div class="mobile-buy"><strong data-mobile-price>${money(first.amount)}</strong>${link(checkout(settings, first), 'Continue to checkout', 'button primary checkout')}</div>`;
  } else if (route === '/') {
    title = 'SEO group buy tools for the work you do';
    intro = 'Find a tool for keyword research, backlink analysis, content or design. Compare billing terms and check access requirements before you pay.';
    body = `<div class="hero"><div><h1>${title}</h1><p class="lead">${intro}</p>
      <div class="actions">${link('/pricing/', 'Compare plans', 'button primary')}${link('/tools/', `Browse ${tools.length} tools`, 'button secondary')}</div>
      <ul class="proof"><li>Upfront billing and renewal terms</li><li>Published refund policy</li><li>${escape(supportInfo)}</li></ul></div>${finder(tools, settings)}</div>`
      + section('Flagship tools', `<div class="tools">${tools.filter(item => flagship.has(item.slug)).map(item => toolCard(item, settings)).join('')}</div>`)
      + section('Before you choose a plan', `<p>Check device compatibility, exports, project storage and the features your workflow depends on.</p><div class="actions">${link('/how-it-works/', 'How access works')}${link('/tool-limits/', 'Usage and tool limits')}${link('/refund-policy/', 'Refund policy')}</div>`);
  } else if (route === '/pricing/' || route === '/pricing/combo-plans/') {
    title = route === '/pricing/' ? 'SEO Group Buy Tools pricing' : 'Group buy combo plans';
    intro = 'Compare the first payment, renewal, and billing term for options listed in the payment portal.';
    body = `<h1>${title}</h1><p class="lead">${intro}</p>${pricing(settings)}`;
  } else if (route === '/tools/' || route === '/seo-tools/') {
    title = route === '/tools/' ? 'Browse group buy tools' : 'SEO group buy tools';
    intro = 'Search by tool name or filter by category and checkout option.';
    body = `<h1>${title}</h1><p class="lead">${intro}</p>${section('Tool catalogue', catalog(tools, settings, route === '/seo-tools/' ? 'SEO' : ''))}`;
  } else if (trustPages[route]) {
    const [heading, defaultSections] = trustPages[route];
    let sections = defaultSections;
    if (route === '/faq/') sections = [
      ['How do I find my tool and plan?', 'Use the homepage finder or catalogue, then choose a billing term on the tool page.'],
      ['Which payment methods can I use?', payments],
      ['How do renewals and cancellations work?', billing],
      ['Can I request a refund?', refundSummary(business)],
      ['How do I contact support?', supportInfo],
      ...(business.trial ? [['How does the trial work?', business.trial]] : []),
    ];
    if (route === '/refund-policy/') sections = [
      ['When you qualify', refundSummary(business)],
      ['Exclusions', 'The guarantee excludes accounts terminated for violations such as credential sharing, abuse, or fraud.'],
      ...defaultSections,
      ['Processing time', `Approved refunds return to the original payment method within ${business.refundProcessing}.`],
    ];
    if (route === '/contact/') sections = [...defaultSections, ['Support availability', supportInfo]];
    title = heading;
    intro = sections[0][1];
    body = `<div class="policy"><h1>${escape(title)}</h1>${sections.map(([label, copy]) => section(label, paragraphs(copy))).join('')}
    <div class="actions">${link(support(settings), 'Contact support', 'button primary')}${link('/terms/', 'Read the terms')}${link('/privacy-policy/', 'Privacy policy')}</div></div>`;
  } else return null;

  const schema = tool && tool.variants.length ? {
    '@context': 'https://schema.org', '@type': 'Product', name: title,
    description: intro, url: new URL(route, settings.siteUrl).href,
    ...(tool.image ? { image: new URL(tool.image, settings.siteUrl).href } : {}),
  } : null;
  const footer = [['/about/', 'About'], ['/contact/', 'Contact'], ['/how-it-works/', 'How It Works'], ['/tool-limits/', 'Tool Limits'], ['/refund-policy/', 'Refund Policy'], ['/privacy-policy/', 'Privacy Policy'], ['/terms/', 'Terms'], ['/dmca/', 'DMCA']];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)} | ${escape(settings.siteName)}</title><meta name="description" content="${escape(intro)}">
    <link rel="canonical" href="${escape(new URL(route, settings.siteUrl).href)}"><link rel="icon" href="/assets/favicon.svg">
    ${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>` : ''}
    <link rel="stylesheet" href="/assets/storefront.css"><script defer src="/assets/storefront.js"></script></head><body>
    <a class="skip" href="#main">Skip to content</a><header><div class="wrap header">${link('/', settings.siteName, 'brand')}
    <nav aria-label="Main navigation">${link('/tools/', `Tools (${tools.length})`)}${link('/pricing/', 'Pricing')}${link('/how-it-works/', 'How It Works')}${link('/contact/', 'Support')}</nav></div></header>
    <main class="wrap" id="main">${body}</main><footer><div class="wrap"><strong>${escape(settings.siteName)}</strong><nav aria-label="Policies">${footer.map(([url, label]) => link(url, label)).join('')}${link('/tools/', `Browse all ${tools.length} tools`)}${link('/faq/', 'FAQ')}</nav></div></footer>${bar}</body></html>`;
}
