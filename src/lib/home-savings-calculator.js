// Interactive homepage savings estimate. Official list prices are from a
// dated editable source; shared access prices come from current CMS catalog.
// Every selected tool is priced independently: no bundle/yearly discounts.
import fs from 'node:fs';
import path from 'node:path';

const html = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const money = n => '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const roundCents = n => Math.round((Number(n)+Number.EPSILON)*100)/100;

export function buildSavingsCalculator(catalog) {
  const data=JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'content/official-price-comparison.json'),'utf8'));
  if (data.currency !== 'USD') throw new Error('Expected USD comparison data');
  const rows=data.items.map((item,i)=>{
    const tool=catalog.find(x=>x.route===item.catalogRoute);
    if(!tool)throw new Error('Savings calculator missing CMS tool: '+item.catalogRoute);
    const official=Number(item.officialMonthly),shared=Number(tool.priceNum);
    if(!(official>0 && shared>0))throw new Error('Invalid savings calculator prices: '+item.tool);
    return {name:item.tool,official,shared,route:tool.route,image:tool.image||tool.fallbackImage,checked:i<3};
  });
  const selected=rows.filter(x=>x.checked);
  const officialTotal=roundCents(selected.reduce((sum,x)=>sum+x.official,0));
  const sharedTotal=roundCents(selected.reduce((sum,x)=>sum+x.shared,0));
  const saved=roundCents(officialTotal-sharedTotal);
  const percentage=officialTotal>0?Math.round(saved/officialTotal*100):0;
  const checkboxes=rows.map((x,i)=>`<label class="sgbt-savings__tool" data-official="${x.official}" data-shared="${x.shared}" data-name="${html(x.name)}">
    <input class="sgbt-savings__check" type="checkbox" value="${html(x.route)}" ${x.checked?'checked':''} aria-label="Include ${html(x.name)} in comparison">
    <img src="${html(x.image)}" alt="" width="38" height="38" loading="lazy" decoding="async">
    <span class="sgbt-savings__name">${html(x.name)}</span>
    <span class="sgbt-savings__price"><small>Official Price</small><strong>${money(x.official)}<span>/mo</span></strong></span>
    <span class="sgbt-savings__our-price"><small>Our Price</small><strong>${money(x.shared)}<span>/mo</span></strong></span>
  </label>`).join('');
  return `<section class="sgbt-savings" id="savings-calculator" aria-labelledby="sgbt-savings-title">
    <div class="sgbt-savings__wash sgbt-savings__wash--top" aria-hidden="true"></div>
    <div class="sgbt-savings__wash sgbt-savings__wash--bottom" aria-hidden="true"></div>
    <div class="sgbt-savings__inner">
      <div class="sgbt-savings__heading">
        <p class="sgbt-savings__eyebrow"><span aria-hidden="true"></span> SAVINGS CALCULATOR</p>
        <h2 id="sgbt-savings-title">How Much Can You Save with <em>Group Buy SEO Tools?</em></h2>
        <p>Compare official monthly list prices with individual shared-access prices and estimate your costs.</p>
      </div>
      <div class="sgbt-savings__grid">
        <div class="sgbt-savings__features" aria-label="Calculator benefits">
          <div class="sgbt-savings__feature"><span class="sgbt-savings__feature-icon" aria-hidden="true">▦</span><div><h3>Real Price Comparison</h3><p>Compare published vendor list prices with our individual tool rates.</p></div></div>
          <div class="sgbt-savings__feature"><span class="sgbt-savings__feature-icon" aria-hidden="true">ϟ</span><div><h3>Instant Calculation</h3><p>Change your selection to update the estimate immediately.</p></div></div>
          <div class="sgbt-savings__feature"><span class="sgbt-savings__feature-icon" aria-hidden="true">◇</span><div><h3>Plan Your Budget</h3><p>Estimate totals over one, three, six or twelve months.</p></div></div>
        </div>
        <div class="sgbt-savings__selector">
          <div class="sgbt-savings__selector-head"><h3><span aria-hidden="true">▱</span> Select Your Tools</h3><button type="button" class="sgbt-savings__reset" data-savings-reset aria-label="Reset calculator to default selection">↻ Reset</button></div>
          <div class="sgbt-savings__tools">${checkboxes}</div>
          <div class="sgbt-savings__duration">
            <h3><span aria-hidden="true">▦</span> Subscription Duration</h3>
            <div class="sgbt-savings__duration-choices" role="group" aria-label="Comparison duration">
              ${[1,3,6,12].map(month=>`<button type="button" data-savings-months="${month}" aria-pressed="${month===1}" class="${month===1?'is-active':''}">${month} Month${month>1?'s':''}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="sgbt-savings__result" aria-label="Estimated savings">
          <span class="sgbt-savings__result-badge">✓ Your Savings</span>
          <div class="sgbt-savings__percentage"><strong data-savings-percent>${percentage}%</strong><span>Estimated<br>difference</span></div>
          <div class="sgbt-savings__totals">
            <div><span>Official Total</span><strong data-savings-official>${money(officialTotal)}</strong></div>
            <div><span>Our Total</span><strong data-savings-shared>${money(sharedTotal)}</strong></div>
          </div>
          <div class="sgbt-savings__saved"><span>Difference</span><strong data-savings-amount>${money(saved)}</strong></div>
          <p class="sgbt-savings__period" data-savings-period>For 1 month · 3 selected tools</p>
          <div class="sgbt-savings__illustration" aria-hidden="true"><span>＄</span><span>↗</span></div>
        </div>
      </div>
      <div class="sgbt-savings__actions"><a href="/tools/" class="sgbt-savings__primary">Browse All Tools <span aria-hidden="true">→</span></a><a href="/pricing/" class="sgbt-savings__secondary">View Pricing Plans <span aria-hidden="true">→</span></a></div>
      <p class="sgbt-savings__disclaimer">Illustrative estimate only. Each selected shared-access tool is priced separately; no multi-tool bundle, annual discount, tax or coupon is assumed. Official USD monthly list prices checked ${html(data.updated)}. Vendor subscriptions and shared access differ in features, usage limits and terms. Check actual availability before ordering.</p>
    </div>
  </section>`;
}
