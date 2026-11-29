import { uiIcon } from './home-ui-icons.js';
// Approved homepage-only final CTA. Preserve the existing WhatsApp destination,
// pricing route and unchanged original CMS article/page metadata.
import fs from 'node:fs';
import path from 'node:path';
import { loadCatalog, loadSettings } from './catalog.js';
const esc = s => String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const laptop=`<div class="sgbt-final__visual" aria-hidden="true">
<div class="sgbt-final__orbit"></div>
__REAL_TOOL_LOGO_TILES__
<div class="sgbt-final__laptop">
<div class="sgbt-final__screen"><div class="sgbt-final__screenbar"><i></i><i></i><i></i></div>
<div class="sgbt-final__dashboard"><div class="sgbt-final__checklist"><span>✓</span><span>✓</span><span>✓</span></div><div class="sgbt-final__lines"><b></b><b></b><b></b></div><div class="sgbt-final__bars"><i></i><i></i><i></i><i></i><i></i></div></div>
</div><div class="sgbt-final__keyboard"></div></div></div>`;
export function replaceHomeFinalCta(html) {
 const config=JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'content/home-final-cta.json'),'utf8'));
 const start=html.indexOf('<section class="cta-band">');
 const end=html.indexOf('</section>',start);
 if(start<0||end<0)throw new Error('Original final homepage CTA not found');
 const old=html.slice(start,end+10);
 const wa=old.match(/<a href="([^"]+)" class="btn btn-success btn-lg"/)?.[1];
 if(!wa || !wa.startsWith('https://wa.me/'))throw new Error('Original WhatsApp CTA URL is missing');
 if(!old.includes('href="pricing/"'))throw new Error('Original pricing CTA link is missing');
 const catalog=loadCatalog(loadSettings());
 const routes=['/ahrefs-group-buy/','/semrush-group-buy/','/canva-pro-group-buy/','/moz-pro-group-buy/'];
 const positions=['ahrefs','semrush','adobe','frog'];
 const realToolTiles=routes.map((route,i)=>{
   const tool=catalog.find(x=>x.route===route);
   if(!tool)throw new Error('Final CTA missing tool brand image: '+route);
   return '<div class="sgbt-final__tile sgbt-final__tile--'+positions[i]+'"><img class="sgbt-final__brand-logo" src="'+esc(tool.image)+'" alt="" width="52" height="52" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\''+esc(tool.fallbackImage)+'\'"></div>';
 }).join('');
 const realLaptop=laptop.replace('__REAL_TOOL_LOGO_TILES__',realToolTiles);
 const highlights=config.highlights.map(t=>'<span><i aria-hidden="true">✓</i>'+esc(t)+'</span>').join('');
 const redesigned=`<section class="sgbt-final" id="get-started" aria-labelledby="sgbt-final-heading">
 <div class="sgbt-final__glow" aria-hidden="true"></div>
 <div class="sgbt-final__inner">
 <div class="sgbt-final__copy">
 <span class="sgbt-final__eyebrow"><span aria-hidden="true">${uiIcon('rocket',19)}</span> ${esc(config.eyebrow)}</span>
 <h2 id="sgbt-final-heading">${esc(config.title)}</h2>
 <p class="sgbt-final__description">${esc(config.description)}</p>
 <div class="sgbt-final__highlights">${highlights}</div>
 <div class="sgbt-final__buttons">
 <a class="sgbt-final__whatsapp" href="${esc(wa)}" target="_blank" rel="noopener"><svg class="sgbt-whatsapp-icon" viewBox="0 0 24 24" width="25" height="25" fill="currentColor" focusable="false" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>${esc(config.whatsappText)} <span aria-hidden="true">→</span></a>
 <a class="sgbt-final__pricing" href="/pricing/">${esc(config.pricingText)} <span aria-hidden="true">→</span></a>
 </div>
 <p class="sgbt-final__disclaimer"><span aria-hidden="true">${uiIcon('info',20)}</span> ${esc(config.disclaimer)}</p>
 </div>
 ${realLaptop}
 </div>
 </section>`;
 return html.slice(0,start)+redesigned+html.slice(end+10);
}
