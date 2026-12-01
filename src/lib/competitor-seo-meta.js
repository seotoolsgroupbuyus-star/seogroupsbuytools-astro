// SEO metadata refresh based on matching titles, descriptions and search intent
// in the user-provided competitor archives. Never touch visible HTML copy.
// Prices are pulled from this site's own CMS; competitor prices are not copied.
import { cleanRoute } from './clean-routes.js';
import { loadCatalog } from './catalog.js';

const brand = 'SEO Group Buy Tools';
const productAngles = {
  'semrush': 'Keyword research, site audits and competitor analysis',
  'ahrefs': 'Site Explorer, keyword research and backlink analysis',
  'canva-pro': 'Templates, background removal, Magic Studio and brand kits',
  'chatgpt': 'AI chat, image creation and file analysis',
  'jasper-ai': 'Brand Voice, long-form content and campaign workflows',
  'quillbot': 'Paraphrasing, grammar checks and summarizing',
  'moz-pro': 'Domain Authority, keyword tools, links and site crawls',
  'kwfinder': 'Keyword discovery and SEO research',
  'spyfu': 'Competitor keywords and advertising research',
  'majestic-seo': 'Backlink analysis and link research',
  'helium-10': 'Amazon product and keyword research',
  'jungle-scout': 'Amazon product opportunities and marketplace research',
  'adspy': 'Ad creatives and competitor campaign research',
  'grammarly': 'Writing clarity, tone and grammar suggestions',
  'envato-elements': 'Video templates, stock assets, fonts and graphics',
  'freepik': 'Design resources, creative assets and graphics',
  'copy-ai': 'AI content writing and copy workflows',
  'surfer-seo': 'Content research and SEO optimization',
  'ubersuggest': 'Keyword ideas, site audits and SEO research',
  'similarweb': 'Website traffic and competitor research',
  'serpstat': 'Search keywords and competitor SEO analysis',
  'answerthepublic': 'Search questions and keyword ideas',
  'wordai': 'Content rewriting and article workflows',
  'writesonic': 'AI writing and content workflows',
  'writerzen': 'Topic research, keyword discovery and clustering',
  'storyblocks': 'Stock footage, video templates, music and sound effects',
  'turnitin': 'Originality checking and education workflows',
  'keywordtool-io': 'Long-tail keywords for Google, Amazon and YouTube',
  'crello': 'Graphic design and social media visuals',
  'placeit': 'Mockups, logo creation and design templates',
  'merch-informer': 'Amazon Merch niches, keywords and trademark research',
  'buzzsumo': 'Content performance and competitor research'
  'writecream': 'AI writing and content generation',
  'adobe-express': 'Creative templates, visual design and brand tools',
  'picmonkey': 'Photo editing and creative graphics',
  'stencil': 'Social media graphics and post designs',
  'zonguru': 'Amazon seller research and marketplace tools',
  'ad-ecommerce': 'Ecommerce advertising and affiliate product research',
  'adheart-me': 'Facebook competitor advertising and creative analysis',
  'advertsuite': 'Facebook advertising tracking and competitor research',
  'ai-content-labs': 'AI content tools and writing workflows',
  'animoto': 'Video editing using photos, music and effects',
  'article-builder': 'AI article writing and content workflows',
  'article-forge': 'AI article creation and content production',
  'authority-labs': 'Keyword rank tracking and reporting',
  'bigspy': 'Competitor advertising, creative trends and ad research',
  'bramework': 'Long-form AI writing and blog content',
  'buzzstream': 'Link outreach and marketing workflows',
  'capcut': 'Video editing and creative content production',
  'cbengine': 'ClickBank affiliate product data and research',
  'claudeai': 'AI writing, chat and content assistance',
  'closerscopy': 'Sales copy, landing pages, email and advertising workflows',
  'content-samurai': 'AI-supported video creation and content production',
  'copyai': 'AI-generated copy and content workflows',
  'copygenius': 'Marketing copy and content creation',
  'copymatic-ai': 'AI content generation and writing workflows',
  'coursera': 'Online courses and professional learning',
  'crunchyroll': 'Anime streaming and entertainment',
  'doodly': 'Whiteboard explainer video creation',
  'dreamart-image-ai': 'AI-generated images and visual art',
  'ecomhunt': 'Ecommerce product research and seller ideas',
  'elevenlabs': 'AI voice generation and audio tools',
  'epidemicsound': 'Music and sound effects for video projects',
  'findniche': 'Shopify and TikTok product and store research',
  'fotojet': 'Graphic design and photo editing',
  'frase': 'SERP research, content briefs and optimization scoring',
  'freshdrop': 'Expired domains and domain research',
  'graphicstock': 'Stock photos, images and design elements',
  'helloscribe-ai': 'AI copywriting and idea generation',
  'hyperwrite-ai': 'AI writing suggestions and drafting',
  'indexification': 'Backlink indexing, drip-feed campaigns and reporting',
  'inkforall': 'AI content writing and marketing',
  'ispionage': 'Search advertising research and competitor ads',
  'jenni-ai': 'AI-assisted writing and content work',
  'katteb-ai': 'AI ad copy and content creation',
  'keyword-eye': 'Keyword ideas and search-volume visualization',
  'keywordrevealer': 'Keyword discovery and competition analysis',
  'linkedin-learning': 'Professional online courses and career learning',
  'lovepik': 'Creative design resources and image assets',
  'lsigraph': 'Related keyword ideas and SEO content planning',
  'lumen5': 'Video creation and content production',
  'lynda': 'Online learning and software courses',
  'mangools': 'Keyword research and SEO analysis',
  'marmalead': 'Etsy keyword research and seller optimization',
  'midjourney': 'AI image generation and visual creativity',
  'motionarray': 'Video templates, stock footage and creative assets',
  'murf-ai': 'AI voiceovers and narration',
  'netflix': 'Streaming shows and entertainment',
  'neuronwriter': 'SEO content optimization and writing',
  'niche-scraper': 'Ecommerce niche and product research',
  'nichess': 'AI content and marketing ideas',
  'peppercontent': 'Content marketing and editorial workflows',
  'peppertype': 'AI copywriting and marketing content',
  'pexda': 'Product hunting for Amazon, eBay and AliExpress',
  'picovico': 'Video creation from photos and slides',
};
// The product descriptions above are reframed from tool-specific source
// descriptions in SEOShope, ToolzBuy, seogroupsbuy.com and DigitaVision ZIPs.
// Do not add fabricated official prices, refund periods or uptime guarantees.
const categories = {
 '/seo-tools/':['SEO Tools','seo-tools','Keyword research, backlink analysis, competitor research and site audits'],
 '/ai-writing-tools/':['AI Writing Tools','ai-writing-tools','AI content writing, paraphrasing and text editing tools'],
 '/design-tools/':['Design Tools','design-tools','Templates, stock graphics, image editing and design resources'],
 '/ecommerce-tools/':['E-commerce Tools','ecommerce-tools','Amazon product opportunities, niche ideas and keyword research'],
 '/spy-tools/':['Ad Spy Tools','spy-tools','Competitor ads, marketing creatives and advertising research']
};
const pageIntent = {
 '/compare/semrush-vs-ahrefs/':['Semrush vs Ahrefs Group Buy (2026) | '+brand,'Compare Semrush and Ahrefs group buy for keywords, backlinks, price and usage limits before choosing a tool.'],
 '/compare/free-vs-group-buy/':['Free vs Group Buy SEO Tools (2026) | '+brand,'Compare free SEO tools and group buy access across features, prices and practical research limits.'],
 '/compare/group-buy-vs-individual/':['Group Buy vs Individual SEO Tools (2026) | '+brand,'Review shared access and individual tool subscriptions, including pricing, availability and usage limits.'],
 '/compare/group-buy-vs-alternatives/':['Group Buy Tools vs Alternatives (2026) | '+brand,'Compare group buy SEO tools with alternative research and marketing software subscriptions.'],
 '/compare/seo-vs-design-group-buy/':['SEO vs Design Group Buy Tools (2026) | '+brand,'Compare SEO research tools and design software packages by purpose, access and price.'],
 '/how-it-works/':['How Group Buy SEO Tools Work (2026) | '+brand,'Learn how group buy SEO tools work, what shared access means and how to choose available plans.'],
 '/is-it-safe/':['Are Group Buy SEO Tools Safe in 2026? | '+brand,'Review shared tool access, account safety, fair-use limits and questions to ask before purchasing.'],
 '/is-it-legal/':['Are Group Buy SEO Tools Legal in 2026? | '+brand,'Understand group buy tool access, service terms and the key differences from personal subscriptions.'],
 '/faq/':['Group Buy SEO Tools FAQs (2026) | '+brand,'Answers on group buy access, available plans, tool use and common account questions.'],
 '/pricing/':['SEO Group Buy Pricing Plans (2026) | '+brand,'Compare group buy SEO, writing and design plans, tool coverage and current subscription prices.'],
 '/pricing/combo-plans/':['SEO Group Buy Combo Plans (2026) | '+brand,'Compare combinations of SEO, AI writing and design tools across available shared-access plans.'],
 '/tools/':['Premium Group Buy Tools List (2026) | '+brand,'Browse the current group buy software list including SEO, AI writing, design, ad research and ecommerce tools.'],
 '/best-providers/':['Best Group Buy SEO Tool Providers (2026) | '+brand,'Compare group buy providers by access options, pricing, tool availability and support policies.'],
 '/privacy-policy/':['Privacy Policy | '+brand,'Read how SEO Group Buy Tools handles account details, site usage and privacy requests.'],
 '/terms/':['Terms and Conditions | '+brand,'Review account rules, permitted use, tool access, refunds and service conditions.'],
 '/contact/':['Contact and Support | '+brand,'Find support and contact information for SEO Group Buy Tools accounts, plans and general questions.'],
 '/about/':['About '+brand,'Learn about SEO Group Buy Tools, its supported software categories and available access plans.'],
 '/refund-policy/':['Refund Policy (2026) | '+brand,'Read refund eligibility, access conditions and the policy for group buy tool purchases.'],
 '/usage-limits/':['Group Buy Tool Usage Limits (2026) | '+brand,'Understand shared access restrictions and usage limits before selecting a group buy tools plan.']
};
const attr = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function writeMeta(html,title,description) {
 const escTitle = String(title).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 html=html.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+escTitle+'</title>');
 for (const [kind,key,value] of [
  ['name','description',description],
  ['property','og:title',title],['property','og:description',description],
  ['name','twitter:title',title],['name','twitter:description',description]
 ]) {
  const pattern=new RegExp('(<meta\\s+[^>]*'+kind+'=["\\\']'+key+'["\\\'][^>]*content=["\\\'])[^"\\\']*(["\\\'])','i');
  const replacement='<meta '+kind+'="'+key+'" content="'+attr(value)+'">';
  html=html.replace(new RegExp('<meta\\b(?=[^>]*\\b'+kind+'=["\\\']'+key+'["\\\'])[^>]*>','i'),replacement);
 }
 return html;
}
export function applyCompetitorSeoMetadata(html,page,settings) {
 const route=cleanRoute(page.route||'/',Boolean(page.productHero));
 let meta=null;
 if(route==='/'){
  // Based on SEOShope homepage + ToolzBuy homepage keyword patterns.
  const title='Group Buy SEO Tools – Save More Today | '+brand;
  const desc='Explore Ahrefs, Semrush, Canva and more group buy tools. Compare shared access plans, instant access options, tool availability and support information.';
  meta=[title,desc];
 } else if(Object.entries(pageIntent).some(([key])=>cleanRoute(key,false)===route)) {
  meta=Object.entries(pageIntent).find(([key])=>cleanRoute(key,false)===route)[1];
 } else if(categories[route]) {
  const [name,key,angle]=categories[route];
  const count=loadCatalog(settings).filter(item=>item.category===key).length;
  meta=['Best '+name+' Group Buy – '+count+'+ Premium Tools | '+brand,
        'Explore '+count+' '+name.toLowerCase()+' for '+angle.toLowerCase()+'. Compare the available group buy access and plans.'];
 } else if(page.productHero) {
  const item=loadCatalog(settings).find(i=>i.route===route);
  const short=(item?.name||page.productHero.name||'').replace(/\s+group buy.*$/i,'').trim();
  const slug=route.split('/').filter(Boolean).pop()?.replace(/-group-buy$/,'')||'';
  const key=productAngles[slug] ? slug : Object.keys(productAngles).find(k=>k===slug.replace(/^(.+)-group-buy$/,'$1'));
  if(key && short) {
   const price=item?.price||page.productHero.price||'';
   const priceValid=/^\$\d+(?:\.\d{1,2})?$/.test(price);
   const title=short+' Group Buy – '+(priceValid?'From '+price+'/mo':'Shared Access')+' (2026) | '+brand;
   const desc=short+' group buy '+(priceValid?'from '+price+'/month':'shared access')+'. Explore '+productAngles[key].charAt(0).toLowerCase()+productAngles[key].slice(1)+'. Check current access and plan details.';
   meta=[title,desc];
  }
 }
 return meta?writeMeta(html,meta[0],meta[1]):html;
}
