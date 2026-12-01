// Product detail page metadata only. Competitor ZIP inspired feature summaries.
// Page content, prices, links, headings, and non-product SEO tags are untouched.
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
  'buzzsumo': 'Content performance and competitor research',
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

const escapeAttr = value => String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function replaceMetadata(html, title, description) {
 const safeTitle=escapeAttr(title), safeDescription=escapeAttr(description);
 html=html.replace(/<title>[\s\S]*?<\/title>/i, '<title>'+safeTitle+'</title>');
 const fields=[
  ['name','description',safeDescription],
  ['property','og:title',safeTitle],['property','og:description',safeDescription],
  ['name','twitter:title',safeTitle],['name','twitter:description',safeDescription],
 ];
 for (const [type,key,value] of fields) {
  const find=new RegExp('<meta\\b(?=[^>]*\\b'+type+'=["\\\']'+key+'["\\\'])[^>]*>','i');
  const tag='<meta '+type+'="'+key+'" content="'+value+'">';
  html=html.replace(find,tag);
 }
 return html;
}
export function applyCompetitorSeoMetadata(html,page,settings) {
 if(!page.productHero || page.route==='/404/') return html;
 const route=cleanRoute(page.route||'/',true);
 const product=loadCatalog(settings).find(item=>item.route===route);
 if(!product) return html;
 const slug=route.split('/').filter(Boolean).pop().replace(/-group-buy$/,'');
 if(!Object.prototype.hasOwnProperty.call(productAngles,slug)) return html;
 const short=String(product.name||page.productHero.name||'').replace(/\s+group buy.*$/i,'').trim();
 if(!short) return html;
 const price=String(product.price||page.productHero.price||'');
 const validPrice=/^\$\d+(?:\.\d{1,2})?$/.test(price);
 const priceLabel=validPrice?'From '+price+'/mo':'Shared Access';
 const title=short+' Group Buy – '+priceLabel+' | '+brand;
 const subject=productAngles[slug];
 const description=short+' group buy '+(validPrice?'from '+price+'/month':'shared access')+'. Explore '+subject.charAt(0).toLowerCase()+subject.slice(1)+'. Check current access and plan details.';
 return replaceMetadata(html,title,description);
}
