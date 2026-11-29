// Approved category-grid redesign. Labels editable in Pages CMS JSON,
// counts always calculated from actual published products in the CMS catalog.
import fs from 'node:fs';
import path from 'node:path';

const esc = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

const pictogram = name => { if(!['seo','writing','advertising','design','ecommerce','keywords','backlinks','more'].includes(name)) throw new Error('Unexpected Tool Category icon '+name); return `<span class="sgbt-categories__local-icon" style="-webkit-mask-image:url(/assets/icons/home-${name}.svg);mask-image:url(/assets/icons/home-${name}.svg)" aria-hidden="true"></span>`; };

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
