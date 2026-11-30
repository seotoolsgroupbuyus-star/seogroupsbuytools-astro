import { uiIcon } from './home-ui-icons.js';
// Homepage-only premium pricing redesign. The /pricing/ page keeps its
// existing comparison layout. Plan prices, names and checkout URLs come from CMS.
const esc = s => String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function redesignHomepagePricing(html,settings) {
 const plans=Array.isArray(settings.plans)?settings.plans:[];
 if(plans.length!==6 || !['essential','creative','writing','growth','ahrefs','ultimate'].every(id=>plans.some(p=>p.id===id)))throw Error('Expected six source-matched CMS plans');
 const cards=plans.map((plan,i)=>{
   const id=plan.id,popular=!!plan.popular;
   const base=String(settings.paymentBaseUrl||'https://pay.seogroupsbuytools.com').replace(/\/$/,'');
   const checkout=plan.checkoutUrl||base;
   if(!/^https:\/\/pay\.seogroupsbuytools\.com(?:\/|$)/.test(checkout))throw Error('Unexpected checkout domain in CMS plan '+id);
   const featured=(plan.frontHighlights||[]).slice(0,3).map(text=>'<li><span aria-hidden="true">✓</span>'+esc(text)+'</li>').join('');
   const tools=(plan.includedTools||[]).map(tool=>'<li>'+esc(tool)+'</li>').join('');
   const total=(plan.includedTools||[]).length;
   return `<article class="sgbt-pricing__card sgbt-pricing__card--${id}${popular?' sgbt-pricing__card--popular':''}" style="--pricing-index:${i}" data-plan-flip>
     <div class="sgbt-pricing__flip-inner">
       <div class="sgbt-pricing__face sgbt-pricing__front">
         ${popular?`<div class="sgbt-pricing__popular-badge">${uiIcon('crown',17)} POPULAR PLAN</div>`:''}
         <div class="sgbt-pricing__top">
           <span class="sgbt-pricing__icon">${uiIcon(id==='ahrefs'?'crown':id==='creative'?'palette':id==='writing'?'file':id==='ultimate'?'layers':id==='growth'?'rocket':'search',28)}</span>
           <div><div class="sgbt-pricing__name"><h3>${esc(plan.name)}</h3><span>${esc(plan.badge||'Plan')}</span></div>
           <div class="sgbt-pricing__price"><strong>${esc(plan.price)}</strong><span>${esc(plan.period||'/month')}</span></div></div>
         </div>
         <p class="sgbt-pricing__description">${esc(plan.difference||'')}</p>
         <ul class="sgbt-pricing__features">${featured}</ul>
         <div class="sgbt-pricing__footer">
           <button type="button" class="sgbt-pricing__flip-button" data-plan-show-tools aria-expanded="false" aria-label="View all ${total} included tools in ${esc(plan.name)}">View all ${total} tools <span aria-hidden="true">↻</span></button>
           <a href="${esc(checkout)}" class="sgbt-pricing__choose" target="_blank" rel="noopener">Choose ${esc(plan.name)} <span aria-hidden="true">→</span></a>
         </div>
       </div>
       <div class="sgbt-pricing__face sgbt-pricing__back" aria-hidden="true">
         <div class="sgbt-pricing__back-head">
           <div><strong>${esc(plan.name)}</strong><span>${total} included tools</span></div>
           <button type="button" class="sgbt-pricing__back-button" data-plan-show-front aria-label="Back to ${esc(plan.name)} price and details">← Back</button>
         </div>
         <p class="sgbt-pricing__back-hint">Complete list of ${total} tools · Scroll to see every tool</p><ul class="sgbt-plan-tool-list" aria-label="All ${total} tools included in ${esc(plan.name)}">${tools}</ul>
         <p class="sgbt-pricing__back-note">Check current access and usage limits before ordering.</p>
       </div>
     </div>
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
       <h2 id="sgbt-pricing-heading">Group Buy SEO Tools <em>Pricing &amp; Plans</em></h2>
       <p>Choose a plan that fits your workflow. Review included tools and access terms before ordering.</p>
     </div>
     <div class="sgbt-pricing__grid sgbt-pricing__grid--six">${cards}</div>
     <p class="sgbt-pricing__note">ⓘ Included-tool lists match the sister site. Actual access methods, trial eligibility and billing terms must be confirmed in our payment portal before ordering.</p>
     <div class="sgbt-pricing__actions"><a href="/tools/" class="sgbt-pricing__primary">Explore All Tools <span aria-hidden="true">→</span></a><a href="#pricing-comparison" class="sgbt-pricing__secondary">Compare Features <span aria-hidden="true">→</span></a></div>
   `;
 // Keep the existing detailed plan comparison, CMS content and policy note.
 const tail=html.slice(comparison).replace('<div class="plan-comparison-wrap">','<div class="plan-comparison-wrap" id="pricing-comparison">');
 return html.slice(0,start)+newHead+tail;
}
