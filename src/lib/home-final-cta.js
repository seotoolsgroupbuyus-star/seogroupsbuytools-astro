// Approved homepage-only final CTA. Preserve the existing WhatsApp destination,
// pricing route and unchanged original CMS article/page metadata.
import fs from 'node:fs';
import path from 'node:path';
const esc = s => String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const logo = {
 ahrefs:'a',semrush:'◉',adobe:'A',frog:'✦'
};
const laptop=`<div class="sgbt-final__visual" aria-hidden="true">
<div class="sgbt-final__orbit"></div>
<div class="sgbt-final__tile sgbt-final__tile--ahrefs">a</div>
<div class="sgbt-final__tile sgbt-final__tile--semrush"><span>◉</span></div>
<div class="sgbt-final__tile sgbt-final__tile--adobe">A</div>
<div class="sgbt-final__tile sgbt-final__tile--frog">✦</div>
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
 const highlights=config.highlights.map(t=>'<span><i aria-hidden="true">✓</i>'+esc(t)+'</span>').join('');
 const redesigned=`<section class="sgbt-final" id="get-started" aria-labelledby="sgbt-final-heading">
 <div class="sgbt-final__glow" aria-hidden="true"></div>
 <div class="sgbt-final__inner">
 <div class="sgbt-final__copy">
 <span class="sgbt-final__eyebrow"><span aria-hidden="true">✦</span> ${esc(config.eyebrow)}</span>
 <h2 id="sgbt-final-heading">${esc(config.title)}</h2>
 <p class="sgbt-final__description">${esc(config.description)}</p>
 <div class="sgbt-final__highlights">${highlights}</div>
 <div class="sgbt-final__buttons">
 <a class="sgbt-final__whatsapp" href="${esc(wa)}" target="_blank" rel="noopener"><span aria-hidden="true">◉</span>${esc(config.whatsappText)} <span aria-hidden="true">→</span></a>
 <a class="sgbt-final__pricing" href="/pricing/">${esc(config.pricingText)} <span aria-hidden="true">→</span></a>
 </div>
 <p class="sgbt-final__disclaimer"><span aria-hidden="true">ⓘ</span> ${esc(config.disclaimer)}</p>
 </div>
 ${laptop}
 </div>
 </section>`;
 return html.slice(0,start)+redesigned+html.slice(end+10);
}
