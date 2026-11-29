// Homepage-only premium pricing redesign. The /pricing/ page keeps its
// existing comparison layout. Plan prices, names and checkout URLs come from CMS.
const esc = s => String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const icons={
 basic:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 pro:'<path d="M5 15c0-6 5-11 12-12 1 7-4 12-10 12L5 19l-1-4 4-1"/><path d="M13 7l4 4M4 20l4-4"/>',
 agency:'<circle cx="12" cy="7" r="3"/><path d="M5 19v-2a7 7 0 0 1 14 0v2M4 7h2m12 0h2"/>'
};
const summary={
 basic:['Core SEO tool selection','Browser extension where supported','Email support'],
 pro:['SEO and design tool selection','Extension and cloud access where supported','Priority support as specified in plan'],
 agency:['Broader tool selection','Team options where supported','Review tool-specific access terms']
};
export function redesignHomepagePricing(html,settings) {
 const plans=Array.isArray(settings.plans)?settings.plans:[];
 if(plans.length!==3 || !['basic','pro','agency'].every(id=>plans.some(p=>p.id===id)))throw Error('Expected CMS Basic, Pro and Agency pricing plans');
 const cards=['basic','pro','agency'].map((id,i)=>{
   const plan=plans.find(p=>p.id===id),popular=!!plan.popular;
   const base=String(settings.paymentBaseUrl||'https://pay.seogroupsbuytools.com').replace(/\/$/,'');
   const checkout=plan.checkoutUrl||base;
   if(!/^https:\/\/pay\.seogroupsbuytools\.com(?:\/|$)/.test(checkout))throw Error('Unexpected checkout domain in CMS plan '+id);
   const features=summary[id].map(text=>'<li><span aria-hidden="true">✓</span>'+esc(text)+'</li>').join('');
   return `<article class="sgbt-pricing__card sgbt-pricing__card--${id}${popular?' sgbt-pricing__card--popular':''}" style="--pricing-index:${i}">
     ${popular?'<div class="sgbt-pricing__popular-badge">♛ POPULAR PLAN</div>':''}
     <div class="sgbt-pricing__top">
       <span class="sgbt-pricing__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg></span>
       <div><div class="sgbt-pricing__name"><h3>${esc(plan.name)}</h3><span>${esc(plan.badge||'Plan')}</span></div>
       <div class="sgbt-pricing__price"><strong>${esc(plan.price)}</strong><span>${esc(plan.period||'/month')}</span></div></div>
     </div>
     <ul class="sgbt-pricing__features">${features}</ul>
     <a href="${esc(checkout)}" class="sgbt-pricing__choose" target="_blank" rel="noopener">Choose ${esc(plan.name)} <span aria-hidden="true">→</span></a>
   </article>`;
 }).join('');
 const start=html.indexOf('<section class="pricing-section" id="pricing">');
 const comparison=html.indexOf('<div class="plan-comparison-wrap">',start);
 if(start<0||comparison<0||comparison-start>18000)throw Error('Unable to safely locate generated pricing grid and comparison');
 const newHead=`<section class="pricing-section sgbt-pricing" id="pricing" aria-labelledby="sgbt-pricing-heading">
   <div class="sgbt-pricing__wash sgbt-pricing__wash--top" aria-hidden="true"></div>
   <div class="sgbt-pricing__wash sgbt-pricing__wash--bottom" aria-hidden="true"></div>
   <div class="container sgbt-pricing__inner">
     <div class="sgbt-pricing__heading">
       <p class="sgbt-pricing__eyebrow"><span aria-hidden="true"></span> PRICING PLANS</p>
       <h2 id="sgbt-pricing-heading">Simple, <em>Transparent Pricing</em></h2>
       <p>Choose a plan that fits your workflow. Review included tools and access terms before ordering.</p>
     </div>
     <div class="sgbt-pricing__grid">${cards}</div>
     <p class="sgbt-pricing__note">ⓘ Features and tool availability depend on plan. Verify access details before payment.</p>
     <div class="sgbt-pricing__actions"><a href="/tools/" class="sgbt-pricing__primary">Explore All Tools <span aria-hidden="true">→</span></a><a href="#pricing-comparison" class="sgbt-pricing__secondary">Compare Features <span aria-hidden="true">→</span></a></div>
   `;
 // Keep the existing detailed plan comparison, CMS content and policy note.
 const tail=html.slice(comparison).replace('<div class="plan-comparison-wrap">','<div class="plan-comparison-wrap" id="pricing-comparison">');
 return html.slice(0,start)+newHead+tail;
}
