// Homepage Why Choose Us redesign. The approved headline is retained from
// original site content, while outdated/unverified claims are not reintroduced.
// Copy is editable at content/home-why-choose-us.json.
import fs from 'node:fs';
import path from 'node:path';

const esc = input => String(input ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const icons = {
  price: '<path d="M10.2 3H5a2 2 0 0 0-2 2v5.3a2 2 0 0 0 .6 1.4l8.7 8.7a2 2 0 0 0 2.8 0l5.2-5.2a2 2 0 0 0 0-2.8l-8.7-8.7a2 2 0 0 0-1.4-.6Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  access: '<rect x="3" y="4" width="18" height="15" rx="3"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01M12 12l-2 4h3l-1 4 4-6h-3l1-2"/>',
  support: '<path d="M3 13v-2a9 9 0 0 1 18 0v2M3 13h4v7H5a2 2 0 0 1-2-2v-5Zm18 0h-4v7h2a2 2 0 0 0 2-2v-5ZM17 20c-1 2-4 2-7 2"/><path d="M10 11.5 12 14l3-4"/>'
};
const svg = key => {
  if(!icons[key]) throw new Error('Unknown Why Choose Us illustration: '+key);
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
};
export function buildWhyChooseUsSection() {
  const data=JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'content/home-why-choose-us.json'),'utf8'));
  if(data.cards?.length!==3 || data.actions?.length!==2)throw new Error('Why Choose Us expects three cards and two CTAs');
  const cards=data.cards.map((card,i)=>`<article class="sgbt-why-new__card sgbt-why-new__card--${esc(card.id)}" style="--why-index:${i}">
    <div class="sgbt-why-new__visual" aria-hidden="true"><div class="sgbt-why-new__visual-glow"></div>${svg(card.icon)}</div>
    <div class="sgbt-why-new__card-content">
      <h3>${esc(card.title)}</h3>
      <p>${esc(card.description)}</p>
      <a href="${esc(card.url)}" class="sgbt-why-new__card-link">${esc(card.cta)} <span aria-hidden="true">→</span></a>
    </div>
  </article>`).join('');
  return `<section id="sgbt-why" class="sgbt-why-new" aria-labelledby="sgbt-why-title">
    <div class="sgbt-why-new__wash sgbt-why-new__wash--top" aria-hidden="true"></div>
    <div class="sgbt-why-new__wash sgbt-why-new__wash--bottom" aria-hidden="true"></div>
    <div class="sgbt-why-new__inner">
      <div class="sgbt-why-new__heading">
        <p class="sgbt-why-new__eyebrow"><span aria-hidden="true"></span> ${esc(data.eyebrow)}</p>
        <h2 id="sgbt-why-title">${esc(data.titleBefore)} <em>${esc(data.titleAccent)}</em></h2>
        <p>${esc(data.subtitle)}</p>
      </div>
      <div class="sgbt-why-new__cards">${cards}</div>
      <div class="sgbt-why-new__actions">
        <a class="sgbt-why-new__primary" href="${esc(data.actions[0].url)}">${esc(data.actions[0].text)} <span aria-hidden="true">→</span></a>
        <a class="sgbt-why-new__secondary" href="${esc(data.actions[1].url)}">${esc(data.actions[1].text)} <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>`;
}
export function replaceWhyChooseUs(html) {
  const old=/<section\b(?=[^>]*\bid="sgbt-why")([^>]*)>[\s\S]*?<\/section>/i;
  if(!old.test(html)) throw new Error('Existing Why Choose Us source section was not found');
  return html.replace(old,buildWhyChooseUsSection());
}
