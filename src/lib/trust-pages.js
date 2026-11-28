import fs from 'node:fs';
import path from 'node:path';

const esc = s =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
const escAttr = s => esc(s).replace(/"/g, '&quot;');

function buildPageHtml({
  route,
  title,
  description,
  h1,
  lead,
  bodyHtml,
  settings,
  shellHtml,
}) {
  const siteUrl = String(settings.siteUrl || 'https://seogroupsbuytools.com').replace(/\/$/, '');
  const canonical = siteUrl + route;
  const siteName = settings.siteName || 'SEO Group Buy Tools';

  const headClose = shellHtml.indexOf('</head>');
  let head = headClose > 0 ? shellHtml.slice(0, headClose + 7) : '<head></head>';
  head = head
    .replace(/<style\s+id="section2-toolzbuy-approved"[\s\S]*?<\/style>/gi, '')
    .replace(/<title>[\s\S]*?<\/title>/i, '<title>' + esc(title) + '</title>')
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i, (_, a, b) => a + escAttr(description) + b)
    .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, (_, a, b) => a + escAttr(canonical) + b)
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, (_, a, b) => a + escAttr(title) + b)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, (_, a, b) => a + escAttr(description) + b)
    .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i, (_, a, b) => a + escAttr(canonical) + b)
    .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, (_, a, b) => a + escAttr(title) + b)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i, (_, a, b) => a + escAttr(description) + b)
    .replace(/href="assets\//g, 'href="/assets/')
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: h1,
    description,
    url: canonical,
    isPartOf: {
      '@type': 'WebSite',
      name: siteName,
      url: siteUrl,
    },
  }).replace(/</g, '\\u003c');

  head = head.replace('</head>', '<script type="application/ld+json">' + schema + '</script>\n</head>');

  // Shared header and footer are copied from the homepage where relative links
  // resolve differently. Root them at the site origin for every trust page.
  const normalizeChrome = fragment =>
    fragment.replace(/\b(href|src)=(["'])([^"']+)\2/gi, (full, attribute, quote, value) => {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#|\?)/i.test(value)) return full;
      const rooted = '/' + value.replace(/^(?:(?:\.\.\/)|(?:\.\/))+/g, '');
      return attribute + '=' + quote + rooted + quote;
    });

  const header = normalizeChrome(shellHtml.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)?.[0] || '');
  const footer = normalizeChrome(shellHtml.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0] || '');
  const waFloat = shellHtml.match(/<div class="whatsapp-float">[\s\S]*?<\/div>/i)?.[0] || '';

  const email = esc(settings.brandEmail || 'seotoolsgroupbuy.us@gmail.com');
  const waUrl = escAttr(settings.whatsappUrl || 'https://wa.me/447845432224');
  const payUrl = escAttr(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com');

  const sidebar = `<aside class="sidebar">
    <div class="widget widget-cta">
      <h3>Plans &amp; Checkout</h3>
      <p>Shared SEO &amp; marketing access starting at <strong>$5/month</strong>.</p>
      <a href="${payUrl}" class="btn btn-primary btn-block" target="_blank" rel="noopener">View Checkout Portal</a>
      <a href="/pricing/" class="btn btn-outline btn-block">Compare Plans</a>
    </div>
    <div class="widget">
      <h3>Trust &amp; Policy Pages</h3>
      <ul class="tool-list">
        <li><a href="/how-it-works/">How It Works</a></li>
        <li><a href="/usage-limits/">Usage &amp; Tool Limits</a></li>
        <li><a href="/refund-policy/">Refund Policy</a></li>
        <li><a href="/about/">About Us</a></li>
        <li><a href="/contact/">Contact Support</a></li>
        <li><a href="/privacy-policy/">Privacy Policy</a></li>
        <li><a href="/terms/">Terms of Service</a></li>
        <li><a href="/dmca/">DMCA Policy</a></li>
      </ul>
    </div>
    <div class="widget widget-trust">
      <h3>Support Channels</h3>
      <ul class="check-list">
        <li>Email: ${email}</li>
        <li><a href="${waUrl}" target="_blank" rel="noopener">WhatsApp Support Desk</a></li>
        <li>7-day refund window on new plans</li>
      </ul>
    </div>
  </aside>`;

  const main = `
  <section class="page-header-section">
    <div class="container">
      <nav class="product-hero-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><span>${esc(h1)}</span></nav>
      <h1>${esc(h1)}</h1>
      <p class="page-header-lead">${esc(lead)}</p>
    </div>
  </section>
  <div class="container">
    <div class="content-layout">
      <main class="main-content content-article" role="main">
        ${bodyHtml}
      </main>
      ${sidebar}
    </div>
  </div>`;

  return `${head}<body>${header}${main}${footer}${waFloat}<script src="/assets/main.js" defer></script></body></html>`;
}

export function getTrustPages(settings) {
  const homePath = path.resolve(process.cwd(), 'content/homepage.json');
  const shellHtml = JSON.parse(fs.readFileSync(homePath, 'utf8')).html;
  const email = esc(settings.brandEmail || 'seotoolsgroupbuy.us@gmail.com');
  const waUrl = escAttr(settings.whatsappUrl || 'https://wa.me/447845432224');

  const specs = [
    {
      route: '/refund-policy/',
      title: 'Refund Policy: 7-Day Window & Eligibility | SEO Group Buy Tools',
      description: 'Read our clear 7-day refund policy, eligibility rules, processing timelines and how to submit a refund request.',
      h1: 'Refund Policy',
      lead: 'Clear rules for our 7-day refund window, what qualifies and how requests get reviewed.',
      bodyHtml: `
        <section class="content-section">
          <h2>7-Day Refund Eligibility</h2>
          <p class="answer-snippet">New subscriptions qualify for a full refund within 7 calendar days of purchase if a core included tool stops working and cannot be restored by support.</p>
          <p>We keep our refund rules simple so you know what to expect before buying. If you hit login or session trouble with tools in your plan, message support within 7 days of your first payment so our team can fix access or refund your order.</p>
        </section>
        <section class="content-section tables-section">
          <h2>Refund Summary &amp; Processing Timelines</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Scenario</th><th>Window</th><th>Outcome</th><th>Processing Time</th></tr>
              </thead>
              <tbody>
                <tr><td>Tool unavailable or login unresolved</td><td>Within 7 days</td><td>Full refund to original method</td><td>5 to 7 business days</td></tr>
                <tr><td>Accidental duplicate order</td><td>Within 7 days</td><td>Full refund of duplicate charge</td><td>3 to 5 business days</td></tr>
                <tr><td>Renewal cancellation before next cycle</td><td>Before billing date</td><td>Future renewals stopped</td><td>Immediate</td></tr>
                <tr><td>Account terminated for credential sharing</td><td>Not eligible</td><td>No refund issued</td><td>N/A</td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <section class="content-section">
          <h2>Non-Refundable Situations</h2>
          <ul>
            <li>Requests submitted after the 7-day window on completed monthly periods.</li>
            <li>Accounts suspended due to sharing credentials, automated scraping, or violating <a href="/usage-limits/">Usage &amp; Tool Limits</a>.</li>
            <li>Vendor-wide quota limits clearly disclosed prior to purchase (such as daily export caps).</li>
          </ul>
          <h3>How to Request a Refund</h3>
          <p>Email <a href="mailto:${email}">${email}</a> or message <a href="${waUrl}" target="_blank" rel="noopener">WhatsApp Support</a> with your order email, purchase date, and a brief note on the issue.</p>
        </section>
      `,
    },
    {
      route: '/usage-limits/',
      title: 'Usage & Tool Limits | SEO Group Buy Tools',
      description: 'See how daily report limits, concurrent logins and project data privacy work across shared SEO and marketing tool plans.',
      h1: 'Usage & Tool Limits',
      lead: 'Clear notes on shared quotas, login rules and keeping project data private.',
      bodyHtml: `
        <section class="content-section">
          <h2>Why Shared Plans Have Usage Limits</h2>
          <p class="answer-snippet">Group buy plans split paid tool seats across multiple members, so daily quotas on exports, keyword lookups and concurrent logins keep sessions steady for everyone.</p>
          <p>Knowing these limits upfront helps you pick the right tier. Heavy automated scraping or logging in from multiple devices at once triggers vendor security locks and pauses access for other members.</p>
        </section>
        <section class="content-section tables-section">
          <h2>Typical Plan &amp; Tool Boundaries</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Resource Area</th><th>Basic ($5/mo)</th><th>Pro ($15/mo)</th><th>Agency ($49/mo)</th></tr>
              </thead>
              <tbody>
                <tr><td>Included Tools</td><td>10 to 15 core SEO tools</td><td>20 to 25 SEO + design tools</td><td>40+ all-category tools</td></tr>
                <tr><td>Concurrent Logins</td><td>1 active browser session</td><td>1 active browser session</td><td>Up to 5 team seats</td></tr>
                <tr><td>Daily Report Quotas</td><td>Shared standard pool</td><td>Higher shared allocation</td><td>Semi-dedicated allocation</td></tr>
                <tr><td>API / Bulk Scraping</td><td>Not included</td><td>Not included</td><td>Not included</td></tr>
                <tr><td>Long-Term Project Storage</td><td>Export locally</td><td>Export locally</td><td>Export locally</td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <section class="content-section">
          <h2>Best Practices for Smooth Access</h2>
          <ul>
            <li><strong>Export reports immediately:</strong> Do not leave confidential client audits, billing info, or private domain lists saved inside shared dashboards.</li>
            <li><strong>One device per session:</strong> Close active tool tabs before switching networks or devices.</li>
            <li><strong>Plan heavy exports off-peak:</strong> High-credit actions (like bulk backlink exports) run fastest outside peak hours.</li>
          </ul>
          <p>See our <a href="/how-it-works/">How It Works</a> guide or <a href="/terms/">Terms of Service</a> for full rules.</p>
        </section>
      `,
    },
    {
      route: '/about/',
      title: 'About Us | SEO Group Buy Tools',
      description: 'Learn how SEO Group Buy Tools works, who we serve, our transparency standards and how to contact our support desk.',
      h1: 'About SEO Group Buy Tools',
      lead: 'Shared tool subscriptions and plainspoken guides for freelancers, bloggers and small marketing teams.',
      bodyHtml: `
        <section class="content-section">
          <h2>What We Do</h2>
          <p class="answer-snippet">SEO Group Buy Tools gives solo marketers and small teams shared access to SEO, design, AI writing, e-commerce and ad research tools along with honest notes on limits.</p>
          <p>Buying separate vendor subscriptions quickly adds up to several hundred dollars every month. Our shared plans start at $5/month so freelancers, bloggers and growing teams can check keywords, run audits and inspect competitors without paying full enterprise bills.</p>
        </section>
        <section class="content-section">
          <h2>Editorial &amp; Transparency Standards</h2>
          <p>We spell out both the savings and the trade-offs upfront, including shared daily quotas, occasional account resets and zero affiliation with third-party tool brands.</p>
          <ul>
            <li><strong>Honest availability disclosures:</strong> We do not promise impossible 100% uptime or fabricated guarantees.</li>
            <li><strong>No inflated metrics:</strong> Pricing tables show real plan rates, daily equivalents, and per-tool breakdowns.</li>
            <li><strong>Clear policies:</strong> Every plan is backed by our published <a href="/refund-policy/">Refund Policy</a> and <a href="/usage-limits/">Usage Limits</a>.</li>
          </ul>
        </section>
        <section class="content-section">
          <h2>Independence Disclaimer</h2>
          <p>SEO Group Buy Tools is an independent service provider. All third-party product names, logos, and trademarks belong to their respective owners and are used strictly for identification. For inquiries, visit our <a href="/contact/">Contact page</a>.</p>
        </section>
      `,
    },
    {
      route: '/contact/',
      title: 'Contact Support | SEO Group Buy Tools',
      description: 'Reach SEO Group Buy Tools support by email or WhatsApp for plan questions, access setup help, billing, or refund requests.',
      h1: 'Contact Us',
      lead: 'Direct email and messaging channels for billing questions, tool setup help, and policy requests.',
      bodyHtml: `
        <section class="content-section">
          <h2>Support Channels</h2>
          <p class="answer-snippet">Reach our support team directly via email at ${email} or through our WhatsApp support desk for pre-sales questions, troubleshooting, and account inquiries.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Channel</th><th>Contact Details</th><th>Best For</th><th>Target Response</th></tr>
              </thead>
              <tbody>
                <tr><td>Email Support</td><td><a href="mailto:${email}">${email}</a></td><td>Billing, refunds, DMCA, privacy inquiries</td><td>Within 24 hours</td></tr>
                <tr><td>WhatsApp Desk</td><td><a href="${waUrl}" target="_blank" rel="noopener">Open WhatsApp Chat</a></td><td>Plan selection, setup guidance, session resets</td><td>Priority by active plan tier</td></tr>
                <tr><td>Checkout Portal</td><td><a href="${escAttr(settings.paymentBaseUrl || 'https://pay.seogroupsbuytools.com')}" target="_blank" rel="noopener">pay.seogroupsbuytools.com</a></td><td>Active orders and plan renewals</td><td>Immediate self-service</td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <section class="content-section">
          <h2>What to Include in Your Message</h2>
          <ul>
            <li>Your registered account email (never send passwords).</li>
            <li>The specific tool or plan tier you are asking about.</li>
            <li>Any error screenshot or session message if reporting a tool issue.</li>
          </ul>
        </section>
      `,
    },
    {
      route: '/dmca/',
      title: 'DMCA & Trademark Policy | SEO Group Buy Tools',
      description: 'DMCA copyright notice instructions, trademark attribution policy, and designated agent contact for SEO Group Buy Tools.',
      h1: 'DMCA & Trademark Policy',
      lead: 'Procedures for copyright notifications, trademark attribution, and content removal requests.',
      bodyHtml: `
        <section class="content-section">
          <h2>Copyright &amp; Takedown Requests</h2>
          <p class="answer-snippet">SEO Group Buy Tools respects intellectual property rights and responds promptly to valid Digital Millennium Copyright Act (DMCA) notifications sent to ${email}.</p>
          <p>If you believe material hosted on this website infringes a copyright you own or represent, please send a written notice containing the information below so we can review and act quickly.</p>
        </section>
        <section class="content-section">
          <h2>Required Notice Details</h2>
          <ol>
            <li>Identification of the copyrighted work claimed to have been infringed.</li>
            <li>The exact URL(s) on <code>seogroupsbuytools.com</code> where the material appears.</li>
            <li>Your full name, role/authorization, and valid reply email address.</li>
            <li>A statement of good-faith belief that the disputed use is not authorized by the copyright owner or law.</li>
            <li>A statement under penalty of perjury that the notice is accurate and you are authorized to act on the owner's behalf.</li>
          </ol>
          <h3>Trademark Notice</h3>
          <p>All brand names, product marks, and logos referenced in catalog listings belong to their respective owners and are displayed strictly to identify the software discussed. Send DMCA or brand inquiries to <a href="mailto:${email}">${email}</a>.</p>
        </section>
      `,
    },
  ];

  return specs.map(spec => ({
    route: spec.route,
    title: spec.title,
    description: spec.description,
    html: buildPageHtml({ ...spec, settings, shellHtml }),
  }));
}
