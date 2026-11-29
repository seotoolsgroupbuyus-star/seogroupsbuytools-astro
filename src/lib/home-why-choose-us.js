// Homepage Why Choose Us redesign. The approved headline is retained from
// original site content, while outdated/unverified claims are not reintroduced.
// Copy is editable at content/home-why-choose-us.json.
import fs from 'node:fs';
import path from 'node:path';

const esc = input => String(input ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const svg = name => { if(!['price','access','support'].includes(name)) throw new Error('Unexpected Why Choose Us icon '+name); return `<span class="sgbt-why-new__local-icon" style="-webkit-mask-image:url(/assets/icons/home-${name}.svg);mask-image:url(/assets/icons/home-${name}.svg)" aria-hidden="true"></span>`; };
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
