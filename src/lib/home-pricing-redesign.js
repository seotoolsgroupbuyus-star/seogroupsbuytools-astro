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
   const included=Array.isArray(plan.includedTools)?plan.includedTools:[];
   const total=included.length;
   const sourceHighlights={
     essential:['Essential SEO and design tool access','Research, writing and creative workflows','1-Click Extension & Cloud Access'],
     creative:['Design, video and stock assets','Creative production and asset downloads','Shared design and video access'],
     writing:['Writing, rewriting and research','Content editing and citation workflows','Shared AI and writing access'],
     growth:['Broad SEO, AI and design coverage','Ecommerce and learning resources','1-Click Extension & Cloud Access'],
     ahrefs:['Ahrefs and backlink research','SEO analysis with creative workflows','Ahrefs cloud and shared access'],
     ultimate:['Full SEO, AI and design selection','Video, ecommerce and learning tools','Full shared dashboard']
   };
   // Show tool quantity once; CMS highlights often repeat the same count.
   const highlights=(plan.frontHighlights?.length?plan.frontHighlights:sourceHighlights[id])
     .filter(value=>!new RegExp('^\\s*'+total+'\\s+(?:premium\\s+)?tools?\\b','i').test(String(value)));
   const benefits=[total+' Premium Tools Included',...highlights,plan.accessMethod||'Shared access']
     .filter((value,index,array)=>array.indexOf(value)===index).slice(0,5);
   const features=benefits.map(item=>'<li><span aria-hidden="true">✓</span>'+esc(item)+'</li>').join('');
   const tools=included.map(name=>'<li>'+esc(name)+'</li>').join('');
   const label=({essential:'Starter SEO & design package',creative:'Creative & video package',writing:'AI writing & research package',growth:'Multi-category value bundle',ahrefs:'Specialist SEO package',ultimate:'Complete agency package'})[id];
   return `<article class="sgbt-pricing__card sgbt-plan-polished sgbt-pricing__card--${id}${popular?' sgbt-pricing__card--popular':''}" style="--pricing-index:${i}">
     ${popular?'<div class="sgbt-pricing__popular-badge">BEST VALUE</div>':''}
     <div class="sgbt-plan-accent" aria-hidden="true"></div><header class="sgbt-source-plan-head">
       <div class="sgbt-source-plan-name"><span class="sgbt-plan-eyebrow">${esc(plan.badge||label)}</span><h3>${esc(plan.name)}</h3><p>${esc(label)}</p></div>
     </header>
     <div class="sgbt-source-plan-price"><strong>${esc(plan.price)}</strong><span>${esc(plan.period||'/month')}</span></div>\n     ${plan.introOffer?`<p class="sgbt-plan-intro-offer">${esc(plan.introOffer)}</p>`:'' }
     <p class="sgbt-pricing__description">${esc(plan.difference||'')}</p>
     <ul class="sgbt-pricing__features">${features}</ul>
     <details class="sgbt-source-included" data-plan-included>
       <summary><span>View all ${total} included tools</span><span class="sgbt-source-chevron" aria-hidden="true">⌄</span></summary>
       <div class="sgbt-source-included-body"><p>All ${total} tools in ${esc(plan.name)}</p>
         <ul class="sgbt-plan-tool-list" aria-label="All ${total} included tools">${tools}</ul>
       </div>
     </details>
     <div class="sgbt-pricing__footer">
       <a href="${esc(checkout)}" class="sgbt-pricing__choose" target="_blank" rel="noopener">Select ${esc(plan.name)} <span aria-hidden="true">→</span></a>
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
     <p class="sgbt-pricing__note">ⓘ Tool names reflect the source plan lists. Confirm current access and billing terms in the payment portal.</p>
     <div class="sgbt-pricing__actions"><a href="/tools/" class="sgbt-pricing__primary">Explore All Tools <span aria-hidden="true">→</span></a><a href="#pricing-comparison" class="sgbt-pricing__secondary">Compare Features <span aria-hidden="true">→</span></a></div>
   `;
 // Keep the existing detailed plan comparison, CMS content and policy note.
 const tail=html.slice(comparison).replace('<div class="plan-comparison-wrap">','<div class="plan-comparison-wrap" id="pricing-comparison">');
 return html.slice(0,start)+newHead+tail;
}
