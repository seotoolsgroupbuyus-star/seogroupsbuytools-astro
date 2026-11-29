import { uiIcon } from './home-ui-icons.js';
// Concise editorial summary for the homepage only. The original full guide
// remains stored in content/homepage.json and linked guide pages remain intact.
import fs from 'node:fs';
import path from 'node:path';
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function replaceHomeCompactGuide(html) {
 const config=JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'content/home-compact-guide.json'),'utf8'));
 const from=html.indexOf('<section class="section section-alt" id="guide">');
 const endMarker='</main> </div> </div>\n</section>';
 const end=html.indexOf(endMarker,from);
 if(from<0||end<from)throw Error('Original long-form homepage guide boundaries missing');
 const original=html.slice(from,end+endMarker.length);
 // Validate stable article anchors only: the references block can be sanitized before this stage.
 for(const required of ['id="what-is-seo-group-buy-tools"','id="how-do-group-buy-seo-tools-differ-from-individual-subscripti"']) {
   if(!original.includes(required))throw Error('Original guide content marker missing: '+required);
 }
 const faqs=config.questions.map((q,i)=>`<details class="sgbt-editorial__question"${i===0?' open':''}><summary>${esc(q.question)}<span aria-hidden="true">+</span></summary><p>${esc(q.answer)}</p></details>`).join('');
 const paragraphs=config.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('');
 const compact=`<section class="sgbt-editorial" id="guide" aria-labelledby="sgbt-editorial-title">
 <div class="sgbt-editorial__inner">
  <div class="sgbt-editorial__lead">
   <p class="sgbt-editorial__eyebrow"><span aria-hidden="true"></span>${esc(config.eyebrow)}</p>
   <h2 id="sgbt-editorial-title">${esc(config.headline)}</h2>
   <p class="sgbt-editorial__intro">${esc(config.intro)}</p>
   <div class="sgbt-editorial__actions">
     <a class="sgbt-editorial__primary" href="${esc(config.linkUrl)}">${esc(config.linkLabel)} <span aria-hidden="true">→</span></a>
     <a class="sgbt-editorial__secondary" href="${esc(config.toolsUrl)}">${esc(config.toolsLabel)} <span aria-hidden="true">↗</span></a>
   </div>
  </div>
  <div class="sgbt-editorial__panel">
    <div class="sgbt-editorial__panel-top"><span>01 / THE BASICS</span><span aria-hidden="true">${uiIcon('layers',20)}</span></div>
    <h3>${esc(config.sectionTitle)}</h3>
    <div class="sgbt-editorial__prose">${paragraphs}</div>
    <div class="sgbt-editorial__faq">${faqs}</div>
    <p class="sgbt-editorial__footnote">Shared access differs from official individual subscriptions. <a href="/usage-limits/">Review usage limits</a> and <a href="/refund-policy/">refund terms</a>.</p>
  </div>
 </div></section>`;
 return html.slice(0,from)+compact+html.slice(end+endMarker.length);
}
