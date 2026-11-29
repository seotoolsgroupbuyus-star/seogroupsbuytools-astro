// Homepage policy & access trust section, injected only after approved sections.
// Copy is editable at content/home-access-trust.json and contains no fabricated metrics.
import fs from 'node:fs';
import path from 'node:path';

const esc = x => String(x ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const paths = {
  shield:'<path d="M12 2 4 5v6c0 5.7 3.6 9.4 8 11 4.4-1.6 8-5.3 8-11V5Z"/><path d="m8.5 12 2.2 2.2L15.8 9"/>',
  bolt:'<path d="m13.3 2-9 11h7L10.7 22l9-11h-7Z"/>',
  devices:'<rect x="2" y="4" width="15" height="12" rx="2"/><path d="M6 20h10m-5-4v4"/><rect x="17" y="8" width="5" height="11" rx="1.5"/>',
  refund:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a8 8 0 0 1 13-2l1.5 5M4 12l1.5 5a8 8 0 0 0 13 0"/><path d="M12 7v10m3-7a3 3 0 0 0-6 0c0 3 6 1 6 4a3 3 0 0 1-6 0"/>',
  headset:'<path d="M4 13V11a8 8 0 0 1 16 0v2M4 13h3v7H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 1-2Zm16 0h-3v7h2a2 2 0 0 0 2-2v-3a2 2 0 0 0-1-2ZM19 20c0 1-2 2-5 2h-2"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9 2 2-2 2 1 1-3 3-2-2-3 3"/>',
  sliders:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="16" cy="17" r="3"/>',
  refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9A8 8 0 0 1 19 8m-1 7A8 8 0 0 1 5 16"/>',
  chat:'<path d="M20 11a8 8 0 0 1-8 8 9 9 0 0 1-4-.9L3 20l1.9-5A8 8 0 1 1 20 11Z"/><path d="M8 11h8"/>'
};
const icon=(name)=> {
  const body = paths[name];
  if(!body) throw new Error('Unknown trust section icon: '+name);
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
};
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
        <h2 id="sgbt-trust-title">Security, Access &amp; <em>Refund Transparency</em></h2>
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
