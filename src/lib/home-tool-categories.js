// Approved category-grid redesign. Labels editable in Pages CMS JSON,
// counts always calculated from actual published products in the CMS catalog.
import fs from 'node:fs';
import path from 'node:path';

const esc = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// Use actual locally stored product logos so each category is recognizable
// without reading its description. The main card remains a single clickable link.
const CATEGORY_LOGOS = {
  seo: [
    ['Ahrefs','ahrefs-com.png'],['Semrush','semrush-com.png'],
    ['Moz','moz-com.png'],['Ubersuggest','neilpatel-com.png']
  ],
  writing: [
    ['ChatGPT','openai-com.png'],['Claude','claude-ai-group-buy-affordable-access-to-logo.png'],
    ['Jasper','jasper-ai.png'],['QuillBot','quillbot-com.png']
  ],
  advertising: [
    ['AdSpy','adspy-com.png'],['BigSpy','bigspy-group-buy-affordable-ad-spy-tools-logo.png'],
    ['Minea','minea-com.png'],['Pipiads','pipiads-com.png']
  ],
  design: [
    ['Canva','canva-com.png'],['Freepik','freepik-wordmark.svg'],
    ['Envato Elements','envato-elements-wordmark.svg'],['Storyblocks','storyblocks-com.png']
  ],
  ecommerce: [
    ['Helium 10','helium10-com.png'],['Jungle Scout','junglescout-com.png'],
    ['Viral Launch','viral-launch-group-buy-logo.png'],['Niche Scraper','nichescraper-com.png']
  ],
  keywords: [
    ['KWFinder','kwfinder-com.png'],['Keyword Tool','keywordtool-io.png'],
    ['AnswerThePublic','answerthepublic-com.png'],['Ubersuggest','neilpatel-com.png']
  ],
  backlinks: [
    ['Ahrefs','ahrefs-com.png'],['Majestic','majestic-com.png'],
    ['Moz','moz-com.png'],['Semrush','semrush-com.png']
  ],
  more: [
    ['Semrush','semrush-com.png'],['Canva','canva-com.png'],
    ['ChatGPT','openai-com.png'],['Helium 10','helium10-com.png']
  ]
};
const logoCluster = category => {
  const logos = CATEGORY_LOGOS[category];
  if (!logos) throw new Error('Unknown home tool category: ' + category);
  return '<span class="sgbt-categories__logos" aria-hidden="true">' + logos.map(([name,file]) => {
    const url = '/assets/images/tools/' + file;
    if (!fs.existsSync(path.resolve(process.cwd(),'public' + url))) {
      throw new Error('Missing local homepage category logo ' + url);
    }
    return '<span class="sgbt-categories__logo"><img src="' + esc(url) + '" alt="" title="' + esc(name) + '" width="42" height="42" loading="lazy" decoding="async"></span>';
  }).join('') + '</span>';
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
          ${logoCluster(item.icon)}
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
