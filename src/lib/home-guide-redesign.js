// Homepage-only approved guide introduction. Preserve the imported long-form
// article, its headings, tables, paragraphs, and SEO copy below the new visual.
const links=[
 {name:'How It Works',href:'/how-it-works/',icon:'steps'},
 {name:'Pricing & Access',href:'/pricing/',icon:'price'},
 {name:'Usage Limits',href:'/usage-limits/',icon:'limits'},
 {name:'Privacy & Safety',href:'/privacy-policy/',icon:'privacy'}
];
const icons={
 steps:'<path d="M12 2a3 3 0 0 0 3 3h3v3h3v5h-3v3h-4v4H8v-4H4v-4h4V8h4Z"/><circle cx="12" cy="12" r="3"/>',
 price:'<path d="m12 2 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 17l9 5 9-5"/>',
 limits:'<path d="M4 20V11M9 20V7M14 20V12M19 20V4"/><path d="M2 21h20"/>',
 privacy:'<path d="m12 2 8 4v6c0 5-3 8-8 10-5-2-8-5-8-10V6Z"/><path d="m9 12 2 2 4-4"/>'
};
const picture=(type)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[type]+'</svg>';
const illustration={
 choose:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M7 13h5m-5 3h7M15 11l2 3 4-5"/>',
 plan:'<rect x="6" y="3" width="13" height="18" rx="2"/><path d="M10 8h5M10 12h5M10 16h3M3 8v8m-1-5 2 2"/>',
 access:'<rect x="3" y="4" width="18" height="15" rx="3"/><path d="M3 9h18M8 14l3 3 5-6M9 22h6"/>'
};
function visualSvg(key) {
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+illustration[key]+'</svg>';
}
export function redesignHomeGuide(html){
 const oldHeading='<div class="section-header"> <span class="section-label">Complete Guide</span> <h2>What Is SEO Group Buy Tools?</h2> <p>Everything you need to know about group buy access, pricing, safety, and getting started.</p> </div>';
 const sectionStart=html.indexOf('<section class="section section-alt" id="guide">');
 if(sectionStart<0 || !html.includes(oldHeading))throw Error('Expected original homepage guide header not found');
 const sectionEnd=html.indexOf('</main> </div> </div>\n</section>',sectionStart);
 if(sectionEnd<0)throw Error('Unable to identify original guide article boundary');
 const oldGuide=html.slice(sectionStart,sectionEnd);
 if(!oldGuide.includes('id="what-is-seo-group-buy-tools"') || !oldGuide.includes('id="how-do-group-buy-seo-tools-differ-from-individual-subscripti"'))throw Error('Expected original guide content missing');
 if(html.includes('id="sgbt-guide-intro"'))throw Error('Guide introduction duplicated');
 const steps=[
  {name:'Choose Tools',icon:'choose'},
  {name:'Select a Plan',icon:'plan'},
  {name:'Follow Access Steps',icon:'access'}
 ];
 const nav=links.map(l=>'<a href="'+l.href+'" class="sgbt-guide__nav-item"><span class="sgbt-guide__nav-icon">'+picture(l.icon)+'</span><strong>'+l.name+'</strong><span class="sgbt-guide__nav-arrow" aria-hidden="true">→</span></a>').join('');
 const stepHtml=steps.map((step,i)=>'<div class="sgbt-guide__step" style="--guide-step:'+i+'"><span class="sgbt-guide__step-icon">'+visualSvg(step.icon)+'</span><span class="sgbt-guide__step-label"><span aria-hidden="true">✓</span>'+step.name+'</span></div>').join('');
 const newHeader=`<div class="sgbt-guide__heading" id="sgbt-guide-intro">
   <p class="sgbt-guide__eyebrow"><span aria-hidden="true"></span> COMPLETE GUIDE</p>
   <h2>What Is <em>SEO Group Buy Tools?</em></h2>
   <p>Everything you need to know about group buy access, pricing, safety and getting started.</p>
 </div>
 <div class="sgbt-guide__intro">
  <div class="sgbt-guide__main-card">
   <h3>How does group buy access work?</h3>
   <span class="sgbt-guide__accent-rule" aria-hidden="true"></span>
   <p>Group buy providers offer shared access to paid SEO software through monthly plans.</p>
   <p>Access methods, available features and usage limits differ by tool and plan.</p>
   <div class="sgbt-guide__steps">${stepHtml}</div>
  </div>
  <nav class="sgbt-guide__aside" aria-label="Explore related group buy guides">
   <h3>Explore the Guide</h3>
   <span class="sgbt-guide__accent-rule" aria-hidden="true"></span>
   <div class="sgbt-guide__nav">${nav}</div>
   <div class="sgbt-guide__buttons">
    <a class="sgbt-guide__primary" href="#what-is-seo-group-buy-tools">Read Full Guide <span aria-hidden="true">→</span></a>
    <a class="sgbt-guide__secondary" href="/tools/">View All Tools <span aria-hidden="true">→</span></a>
   </div>
  </nav>
 </div>`;
 const before='<section class="section section-alt" id="guide"> <div class="container"> '+oldHeading;
 if(!oldGuide.startsWith(before))throw Error('Original guide opening markup changed');
 return html.slice(0,sectionStart)+
   '<section class="section section-alt sgbt-guide" id="guide"> <div class="container sgbt-guide__inner"> '+newHeader+
   oldGuide.slice(before.length)+html.slice(sectionEnd);
}
