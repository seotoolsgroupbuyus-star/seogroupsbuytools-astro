import { uiIcon } from './home-ui-icons.js';
// Homepage policy & access trust section, injected only after approved sections.
// Copy is editable at content/home-access-trust.json and contains no fabricated metrics.
import fs from 'node:fs';
import path from 'node:path';

const esc = x => String(x ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const icon = name => uiIcon(name,62);
export function buildHomeAccessTrust(settings = {}) {
  const data = JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'content/home-access-trust.json'),'utf8'));
  if(data.cards.length !== 5 || data.bar.length !== 4) throw new Error('Trust section expects five cards and four trust-bar facts');
  const cards = data.cards.map((item,i)=>`<article class="sgbt-trust__card sgbt-trust__card--${esc(item.id)}" style="--trust-step:${i}">
    <div class="sgbt-trust__visual">${icon(item.icon)}</div>
    <div class="sgbt-trust__card-copy"><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div>
    <a href="${esc(item.url)}" class="sgbt-trust__card-link">${esc(item.linkText)} <span aria-hidden="true">→</span></a>
  </article>`).join('');
  const facts = data.bar.map(item=>`<div class="sgbt-trust__fact"><span class="sgbt-trust__fact-icon">${icon(item.icon)}</span><div><strong>${esc(item.label)}</strong><small>${esc(item.detail)}</small></div></div>`).join('');
  return `<section class="sgbt-trust" id="access-security-and-refunds" aria-labelledby="sgbt-trust-title">
    <div class="sgbt-trust__wash sgbt-trust__wash--top" aria-hidden="true"></div>
    <div class="sgbt-trust__wash sgbt-trust__wash--bottom" aria-hidden="true"></div>
    <div class="sgbt-trust__inner">
      <header class="sgbt-trust__heading">
        <p class="sgbt-trust__eyebrow"><span aria-hidden="true"></span> ${esc(data.eyebrow)}</p>
        <h2 id="sgbt-trust-title">Group Buy SEO Tools: <em>Access, Support &amp; Refunds</em></h2>
        <p>${esc(data.subtitle)}</p>
      </header>
      <div class="sgbt-trust__cards">${cards}</div>
      <div class="sgbt-trust__bar" aria-label="Important service information">${facts}</div>
      <div class="sgbt-trust__actions">
        <a class="sgbt-trust__primary" href="/tools/">Browse All Tools <span aria-hidden="true">→</span></a>
        <a class="sgbt-trust__secondary" href="/pricing/">View Pricing Plans <span aria-hidden="true">→</span></a>
      </div>
      <p class="sgbt-trust__fineprint">Shared subscriptions are not identical to official individual plans. Read our <a href="/terms/">terms</a> and <a href="/refund-policy/">refund policy</a> for current conditions.</p>
    </div>
  </section>`;
}
