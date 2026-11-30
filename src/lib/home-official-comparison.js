// Dated, vendor-verified official subscription comparison.
// Local group-buy prices and product routes are always read from the catalog.
// Never represent a shared account as an equivalent official subscription.
import fs from 'node:fs';
import path from 'node:path';

const esc = input => String(input ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const usd = value => '$' + Number(value).toLocaleString('en-US', {minimumFractionDigits: Number.isInteger(Number(value)) ? 0 : 2, maximumFractionDigits: 2});

export function buildOfficialPriceComparison(catalog) {
  const data = JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'content/official-price-comparison.json'),'utf8'));
  const rows = data.items.map((item, i) => {
    const local = catalog.find(product => product.route === item.catalogRoute);
    if (!local) throw new Error('Comparison tool missing from catalog: ' + item.catalogRoute);
    if (!Number.isFinite(Number(item.officialMonthly)) || Number(item.officialMonthly) <= 0) throw new Error('Invalid vendor monthly price: ' + item.tool);
    const localPrice = Number(local.priceNum);
    if (!Number.isFinite(localPrice) || localPrice <= 0) throw new Error('Invalid catalog price for comparison: ' + item.tool);
    const icon = local.image || local.fallbackImage;
    return `<tr class="sgbt-pricecmp__row" style="--row-index:${i}">
      <th scope="row"><a class="sgbt-pricecmp__tool" href="${esc(local.route)}">
        <span class="sgbt-pricecmp__tool-icon"><img src="${esc(icon)}" alt="" width="44" height="44" loading="lazy" decoding="async"></span>
        <span>${esc(item.tool)}</span>
      </a></th>
      <td class="sgbt-pricecmp__official"><strong>${usd(item.officialMonthly)}<span>/mo</span></strong><small>${esc(item.officialPlan)}</small></td>
      <td class="sgbt-pricecmp__ours"><strong>${usd(localPrice)}<span>/mo</span></strong></td>
      <td class="sgbt-pricecmp__access"><span class="sgbt-pricecmp__check" aria-hidden="true">✓</span> Shared access</td>
    </tr>`;
  }).join('\n');
  return `<section class="sgbt-pricecmp" id="official-subscription-comparison" aria-labelledby="sgbt-pricecmp-title">
  <div class="sgbt-pricecmp__wash sgbt-pricecmp__wash--top" aria-hidden="true"></div>
  <div class="sgbt-pricecmp__wash sgbt-pricecmp__wash--bottom" aria-hidden="true"></div>
  <div class="sgbt-pricecmp__inner">
    <div class="sgbt-pricecmp__heading">
      <p class="sgbt-pricecmp__eyebrow"><span aria-hidden="true"></span> PRICE COMPARISON</p>
      <h2 id="sgbt-pricecmp-title">Group Buy SEO Tool Prices vs <em>Official Subscriptions</em></h2>
      <p>Compare monthly subscription prices and shared-access terms before choosing a tool.</p>
    </div>
    <div class="sgbt-pricecmp__table-scroll" role="region" aria-label="Tool subscription pricing comparison" tabindex="0">
      <table class="sgbt-pricecmp__table">
        <thead><tr>
          <th scope="col"><span class="sgbt-pricecmp__head-icon" aria-hidden="true">▱</span> SEO Tool</th>
          <th scope="col"><span class="sgbt-pricecmp__head-icon" aria-hidden="true">◇</span> Official subscription</th>
          <th scope="col" class="sgbt-pricecmp__highlight"><span class="sgbt-pricecmp__head-icon" aria-hidden="true">ϟ</span> Our shared access</th>
          <th scope="col"><span class="sgbt-pricecmp__head-icon" aria-hidden="true">ⓘ</span> Access details</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="sgbt-pricecmp__bottom">
      <div class="sgbt-pricecmp__actions">
        <a href="/tools/" class="sgbt-pricecmp__primary">View All Tools <span aria-hidden="true">→</span></a>
        <a href="/pricing/" class="sgbt-pricecmp__secondary">Compare Plans <span aria-hidden="true">→</span></a>
      </div>
      <p class="sgbt-pricecmp__disclaimer"><span aria-hidden="true">ⓘ</span> Official prices are USD monthly list prices checked ${esc(data.updated)}. Direct vendor subscriptions and our shared access have different features, quotas and terms. Taxes, region and promotions may change pricing; check product pages for current access details.</p>
    </div>
  </div>
</section>`;
}
