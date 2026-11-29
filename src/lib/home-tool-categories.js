// Approved category-grid redesign. Labels editable in Pages CMS JSON,
// counts always calculated from actual published products in the CMS catalog.
import fs from 'node:fs';
import path from 'node:path';

const esc = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

const symbols = {
  seo: '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5M7 12l2-3 2 1 2-4"/>',
  writing:'<path d="M3 19h18M6 15l4-4 3 3 6-7M16 7h3v3"/>',
  advertising:'<path d="M3 10v4h4l11 5V5L7 10H3ZM7 14l2 6h4l-3-5M20 9l2-2M20 15l2 2"/>',
  design:'<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 2-2c0-2-2-3-1-4s6 0 6-4a9 9 0 0 0-9-8Z"/><path d="M7 10h.01M10 7h.01M15 7h.01M7 15h.01"/>',
  ecommerce:'<path d="M3 5h2l2 11h11l3-8H6M9 20h.01M18 20h.01"/>',
  keywords:'<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5M7 10h6M10 7v6"/>',
  backlinks:'<path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  more:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/>'
};
const pictogram = key => {
  if (!symbols[key]) throw new Error('Unknown category icon: '+key);
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[key]+'</svg>';
};

export function buildHomeCategories(catalog) {
  const data=JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'content/home-tool-categories.json'),'utf8'));
  if(data.categories?.length!==8) throw new Error('Expected approved eight category cards');
  const allRoutes=new Set(catalog.map(item=>item.route));
  const cards=data.categories.map((item,i)=>{
    let count=0;
    if(item.kind==='all') count=catalog.length;
    else if(item.kind==='category') count=catalog.filter(tool=>tool.category===item.key).length;
    else if(item.kind==='tools') {
      const required=item.keys.map(k=>'/'+k+'/');
      const missing=required.filter(route=>!allRoutes.has(route));
      if(missing.length) throw new Error('Category subfilter contains unpublished tool URLs: '+missing.join(', '));
      count=required.length;
    } else throw new Error('Unexpected category count type: '+item.kind);
    return `<a class="sgbt-categories__card sgbt-categories__card--${esc(item.id)}" href="${esc(item.url)}" style="--category-index:${i}" aria-label="${esc(item.name)}, ${count} ${count===1?'tool':'tools'}">
        <div class="sgbt-categories__card-top">
          <span class="sgbt-categories__icon">${pictogram(item.icon)}</span>
          <span class="sgbt-categories__count">${count} ${count===1?'Tool':'Tools'}</span>
        </div>
        <div class="sgbt-categories__card-info">
          <h3>${esc(item.name)}</h3>
          <p>${esc(item.description)}</p>
        </div>
        <span class="sgbt-categories__arrow" aria-hidden="true">→</span>
      </a>`;
  }).join('');
  return `<section class="sgbt-categories" id="home-tool-categories" aria-labelledby="sgbt-categories-title">
    <div class="sgbt-categories__wash sgbt-categories__wash--top" aria-hidden="true"></div>
    <div class="sgbt-categories__wash sgbt-categories__wash--bottom" aria-hidden="true"></div>
    <div class="sgbt-categories__inner">
      <div class="sgbt-categories__heading">
        <p class="sgbt-categories__eyebrow"><span aria-hidden="true"></span> ${esc(data.eyebrow)}</p>
        <h2 id="sgbt-categories-title">${esc(data.titleBefore)} <em>${esc(data.titleAccent)}</em></h2>
        <p>${esc(data.subtitle)}</p>
      </div>
      <div class="sgbt-categories__grid">${cards}</div>
      <div class="sgbt-categories__actions">
        <a href="${esc(data.actions[0].url)}" class="sgbt-categories__primary">${esc(data.actions[0].title)} <span aria-hidden="true">→</span></a>
        <a href="${esc(data.actions[1].url)}" class="sgbt-categories__secondary">${esc(data.actions[1].title)} <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>`;
}

export function replaceHomeCategories(html,catalog) {
  const headingAt=html.indexOf('Explore Our Tool Categories');
  if(headingAt < 0) throw new Error('Original category heading missing on homepage');
  const start=html.lastIndexOf('<section class="section">',headingAt);
  const end=html.indexOf('</section>',headingAt);
  if(start<0 || end<0 || end-start>13000) throw new Error('Homepage category section boundaries not found');
  const old=html.slice(start,end+10);
  if(!old.includes('class="cat-grid"'))throw new Error('Expected old category card grid is not present');
  if(html.includes('id="home-tool-categories"'))throw new Error('Category grid duplicated');
  return html.slice(0,start)+buildHomeCategories(catalog)+html.slice(end+10);
}
