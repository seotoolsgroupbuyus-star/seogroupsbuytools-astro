// Approved Browse Our Group Buy Tools redesign.
// All names, image paths, prices and routes come from current CMS product catalog.
import fs from 'node:fs';
import path from 'node:path';

const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const symbols={
grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
write:'<path d="m4 17 1-5L17 2l5 5-12 12-5 1ZM14 5l5 5M4 22h17"/>',
megaphone:'<path d="M4 10h4l10-5v14L8 14H4ZM8 14l2 6h4l-3-5M20 9l2-2M20 15l2 2"/>',
palette:'<path d="M12 3a9 9 0 0 0 0 18h1a2 2 0 0 0 2-2c0-1.5-1.5-2.5-.5-3.5C16 14 21 16 21 11a9 9 0 0 0-9-8Z"/><path d="M7 10h.01M11 7h.01M16 8h.01M7 15h.01"/>',
layers:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>'
};
const symbol=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[k]+'</svg>';
export function buildBrowseTools(catalog,settings={}) {
 const cfg=JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'content/home-browse-tools.json'),'utf8'));
 const featured=new Set(cfg.featuredRoutes);
 const current=new Set(catalog.map(x=>x.route));
 const missing=cfg.featuredRoutes.filter(route=>!current.has(route));
 if(missing.length)throw Error('Featured tool missing in catalog: '+missing.join(','));
 if(featured.size!==8)throw Error('Expected exactly eight unique featured tools');
 const sorted=[...catalog].sort((a,b)=>{
   const ai=cfg.featuredRoutes.indexOf(a.route),bi=cfg.featuredRoutes.indexOf(b.route);
   if(ai>=0&&bi>=0)return ai-bi;
   if(ai>=0)return -1;
   if(bi>=0)return 1;
   return a.name.localeCompare(b.name);
 });
 const count=key=>key==='all'?catalog.length:key==='more'?catalog.filter(x=>x.category==='ecommerce-tools'||x.category==='tools').length:catalog.filter(x=>x.category===key).length;
 const cats=cfg.filters.map((f,i)=>`<button type="button" class="sgbt-browse__tab catalog-tab${i===0?' is-active':''}" data-catalog-cat="${esc(f.key)}" aria-pressed="${i===0?'true':'false'}">${symbol(f.icon)}<span>${esc(f.label)} (${count(f.key)})</span></button>`).join('');
 const pay=String(settings.paymentBaseUrl||'https://pay.seogroupsbuytools.com').replace(/\/$/,'');
 const cards=sorted.map((item,i)=>{
   const featuredItem=featured.has(item.route);
   const desc=item.description.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
   const short=desc.length>110?desc.slice(0,107).replace(/\s+\S*$/,'')+'…':desc;
   const category=item.category==='tools'?'Specialty Tools':item.categoryLabel;
   return `<article class="sgbt-browse__card catalog-card${featuredItem?'':' is-extra-catalog'}" data-catalog-card data-flagship="${featuredItem}" data-category="${esc(item.category)}" data-plan="all" data-name="${esc((item.name+' '+category+' '+short).toLowerCase())}" style="--browse-index:${i}">
     <div class="sgbt-browse__card-top">
       <a href="${esc(item.route)}" class="sgbt-browse__identity"><img src="${esc(item.image)}" width="48" height="48" alt="${esc(item.name)} logo" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${esc(item.fallbackImage)}'"><span>${esc(item.name)}</span></a>
       <span class="sgbt-browse__badge">${esc(category)}</span>
     </div>
     <p class="sgbt-browse__description">${esc(short)}</p>
     <div class="sgbt-browse__purchase"><strong>${esc(item.price)}<small>/mo</small></strong><a class="sgbt-browse__get" href="${esc(pay)}" aria-label="Get access to ${esc(item.name)} via payment portal">Get Access <span aria-hidden="true">→</span></a></div>
     <a href="${esc(item.route)}" class="sgbt-browse__details">View tool details <span aria-hidden="true">↗</span></a>
   </article>`;
 }).join('');
 return `<section class="sgbt-browse section curated-catalog-section" id="tools" data-curated-catalog aria-labelledby="sgbt-browse-title">
 <div class="sgbt-browse__wash sgbt-browse__wash--top" aria-hidden="true"></div>
 <div class="sgbt-browse__wash sgbt-browse__wash--bottom" aria-hidden="true"></div>
 <div class="sgbt-browse__inner">
 <div class="sgbt-browse__heading"><p class="sgbt-browse__eyebrow"><span aria-hidden="true"></span> ${esc(cfg.eyebrow)}</p><h2 id="sgbt-browse-title">${esc(cfg.titleStart)} <em>${esc(cfg.titleAccent)}</em></h2><p>${esc(cfg.subtitle)}</p></div>
 <div class="sgbt-browse__controls"><div class="sgbt-browse__tabs catalog-tabs" aria-label="Filter tools by category">${cats}</div><label class="sgbt-browse__search"><span class="sr-only">Search tools</span><input type="search" data-catalog-search placeholder="Search tools…"></label></div>
 <div class="sgbt-browse__grid catalog-grid" data-catalog-grid>${cards}</div>
 <p class="sgbt-browse__empty catalog-empty" data-catalog-empty hidden>No tools match this category or search. <button type="button" data-catalog-reset>Clear filters</button></p>
 <div class="sgbt-browse__actions"><button type="button" class="sgbt-browse__show" data-catalog-toggle data-expanded="false">Show All ${catalog.length} Tools</button><a href="/tools/" class="sgbt-browse__primary">Browse All ${catalog.length} Tools <span aria-hidden="true">→</span></a><a href="/pricing/" class="sgbt-browse__secondary">View Pricing Plans <span aria-hidden="true">→</span></a></div>
 <p class="sgbt-browse__fineprint">${esc(cfg.footerNote)}</p>
 </div></section>`;
}
