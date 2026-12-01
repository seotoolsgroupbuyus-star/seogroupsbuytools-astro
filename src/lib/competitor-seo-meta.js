// Metadata-only rewriting from competitor ZIP product and informational search intents.
// Keep page headings, body, images, links, prices, and homepage SEO unchanged.
// Product prices come from site's published CMS rather than competitors' currencies.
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
  "alexa": "Website traffic rankings and competitive site research",
  "brandoverflow": "SEO ranking analysis and keyword research",
  "chaupal-tv": "Premium streaming and entertainment access",
  "deepflush": "SEO and digital marketing tools",
  "exploding-topics": "Emerging trends and topic discovery",
  "gpl": "WordPress themes, plugins and GPL resources",
  "hashtagforlikes": "Hashtag discovery and social media research",
  "hixai": "AI writing, content creation and editing",
  "iconscout": "Icons, illustrations and design assets",
  "leonardo-ai": "AI art and image generation",
  "onlinetools-ai": "Online AI tools and group buy access",
  "picsart": "Photo editing and graphic design",
  "pictory": "AI-assisted video creation",
  "pipio": "AI video creation with virtual presenters",
  "pixteller": "Graphic templates and online design",
  "pizap": "Photo editing and social media graphics",
  "play-ht": "Text to speech and AI voice tools",
  "prezi": "Visual presentations and slide design",
  "prime-video": "Video streaming and entertainment access",
  "prowritingaid": "Writing improvements and grammar review",
  "quetext": "Plagiarism checking and originality review",
  "renderforest": "Video creation and online design",
  "rytr-me": "AI writing and marketing content",
  "salehoo": "Product research and dropshipping suppliers",
  "screaming-frog": "Technical site crawling and SEO audits",
  "scribd": "Documents, reading and digital library access",
  "selleramp": "Amazon product sourcing, ROI and profitability research",
  "sellthetrend": "Winning product research and dropshipping tools",
  "semscoop": "Keyword research and SEO planning",
  "seobility": "Website audits and search optimization",
  "seoprofiler": "SEO monitoring and backlink research",
  "seoptimer": "Website audits and SEO reports",
  "seoscout": "Content optimization and SEO testing",
  "seositecheckup": "Website SEO audits and webmaster reports",
  "seranking": "Keyword rank tracking and site research",
  "skillshare": "Creative learning courses and online classes",
  "slidebean": "Pitch decks and presentation design",
  "smartcopy": "AI writing and marketing copy",
  "smhack": "Social media management and analytics",
  "smodin": "AI writing assistance and content tools",
  "snapied": "Online graphic design and marketing images",
  "spamzilla": "Expired domains and domain authority research",
  "spinrewriter": "Article rewriting and content optimization",
  "steven-ai": "Automated explainer video creation",
  "terapeak": "Ecommerce market research and product trends",
  "texta-ai": "AI content writing and marketing",
  "textwizard": "Writing assistance and content creation",
  "theoptimizer": "Advertising campaign optimization and automation",
  "topicmojo": "Topic research and content ideas",
  "tuberanker": "YouTube keyword and video ranking research",
  "udemy": "Online courses and skills training",
  "unbounce": "Landing pages and conversion optimization",
  "vecteezy": "Vectors, illustrations and design assets",
  "videoblocks": "Stock video footage and creative assets",
  "vidiq": "YouTube channel research and video optimization",
  "vidnami": "AI-supported online video creation",
  "viral-launch": "Amazon marketplace research and product launch",
  "vyond": "Animated video creation and presentations",
  "wave-video": "Online video editing and stock footage",
  "woorank": "Website SEO audits and marketing research",
  "wordhero": "AI writing and article generation",
  "wordtune": "Writing improvement and rewriting",
  "wrytly": "AI writing tools and content generation",
  "youai": "AI writing and online assistance",
  "crazy-egg": "Website heatmaps and visitor behavior analysis",
  "anstrex": "Competitor advertising and campaign research",
  "dropispy": "Facebook ad research and winning product discovery",
  "pipiads": "TikTok and Facebook ads intelligence",
  "poweradspy": "Competitor ads and social advertising research",
  "nobuna": "Shared tool access and available plans",
  "adobe-creative-cloud": "Adobe design, photo and video editing tools",
  "adcreative-ai": "AI-powered advertising creative generation",
  "adobe-stock-group-buy-accounts-shared-private": "Stock photos, video and creative assets",
  "aiseo-ai": "AI writing and SEO content optimization",
  "amztrackers": "Amazon seller tools and product research",
  "audio-block": "Music and audio assets for video",
  "blaster-online": "Online group buy tool access",
  "content-and-writing": "Content creation and writing tools",
  "creative-fabrica": "Fonts, graphics and creative resources",
  "creator-ai": "AI content generation tools",
  "designsai": "AI logo, branding and creative design",
  "gamma-ai": "AI presentations and visual documents",
  "invideo-io": "Video templates and online video editing",
  "lovo-ai": "AI voices and text to speech",
  "pictory-ai": "AI video creation",
  "pillbanana": "AI-assisted product and image tools",
  "rank-key-top-seo": "SEO keyword and rank research",
  "tools": "SEO, AI and marketing tools shared access",
  "wordtracker": "Keyword research and search insights",
  "keywords-everywhere": "Keyword search metrics and related search ideas",
  "spyhero": "Shared advertising research tool access",
  "stealthwriterai": "AI text rewriting and content editing",
};
const informational = {
 "/compare/semrush-vs-ahrefs/": [
  "Semrush vs Ahrefs Group Buy (2026) | SEO Group Buy Tools",
  "Compare Semrush and Ahrefs for keyword research, backlink data, pricing and access limits before choosing a tool."
 ],
 "/compare/free-vs-group-buy/": [
  "Free vs Group Buy SEO Tools (2026) | SEO Group Buy Tools",
  "Compare free SEO tools and shared premium access for research features, limits and monthly costs."
 ],
 "/compare/group-buy-vs-individual/": [
  "Group Buy vs Individual SEO Tools (2026) | SEO Group Buy Tools",
  "Compare shared SEO subscriptions with individual plans, including tool availability, prices and access limitations."
 ],
 "/compare/group-buy-vs-alternatives/": [
  "Group Buy SEO Tools vs Alternatives (2026) | SEO Group Buy Tools",
  "Explore premium SEO tool group buys and other affordable alternatives with access and pricing comparisons."
 ],
 "/compare/seo-vs-design-group-buy/": [
  "SEO vs Design Group Buy Tools (2026) | SEO Group Buy Tools",
  "Compare keyword and backlink research tools with creative design software and plan options."
 ],
 "/how-it-works/": [
  "How Group Buy SEO Tools Work (2026) | SEO Group Buy Tools",
  "Understand shared SEO tool access, how group buy subscriptions work and how to choose a plan."
 ],
 "/is-it-safe/": [
  "Are Group Buy SEO Tools Safe in 2026? | SEO Group Buy Tools",
  "Read about shared tool account safety, access restrictions, privacy concerns and choosing a provider."
 ],
 "/is-it-legal/": [
  "Are Group Buy SEO Tools Legal in 2026? | SEO Group Buy Tools",
  "Explore software terms of service, shared subscriptions and what to check before buying group buy access."
 ],
 "/faq/": [
  "SEO Group Buy Tools FAQ (2026) | SEO Group Buy Tools",
  "Find answers about SEO group buy tools, shared account access, payments, plans and usage limits."
 ],
 "/pricing/": [
  "SEO Group Buy Tools Pricing & Plans | SEO Group Buy Tools",
  "Compare SEO, AI writing and design group buy plans, included tools, prices and access options."
 ],
 "/combo-plans/": [
  "SEO Group Buy Combo Plans | SEO Group Buy Tools",
  "Compare combo plans for SEO, AI writing, design and other premium tools, including pricing and access."
 ],
 "/tools/": [
  "Premium Group Buy Tools List | SEO Group Buy Tools",
  "Browse available group buy SEO, AI writing, design and advertising tools with current plan options."
 ],
 "/best-providers/": [
  "Best Group Buy SEO Tool Providers (2026) | SEO Group Buy Tools",
  "Compare SEO tool group buy providers by available subscriptions, research tools and pricing."
 ],
 "/privacy-policy/": [
  "Privacy Policy | SEO Group Buy Tools",
  "Review the privacy policy for account information, site usage and data handling."
 ],
 "/terms/": [
  "Terms of Service | SEO Group Buy Tools",
  "Read the terms governing group buy tool access, payments, use and customer responsibilities."
 ],
 "/contact/": [
  "Contact SEO Group Buy Tools | Support & Questions",
  "Contact SEO Group Buy Tools for subscriptions, account questions and tool access enquiries."
 ],
 "/about/": [
  "About SEO Group Buy Tools | Our Tool Access Service",
  "Learn about SEO Group Buy Tools, the software categories and available shared access options."
 ],
 "/refund-policy/": [
  "Refund Policy | SEO Group Buy Tools",
  "Read the refund policy and requirements for SEO group buy subscriptions and tool access."
 ],
 "/usage-limits/": [
  "Group Buy SEO Tool Usage Limits | SEO Group Buy Tools",
  "Understand tool usage limits, shared access policies and restrictions before choosing a plan."
 ],
 "/for-agencies/": [
  "Group Buy SEO Tools for Agencies (2026) | SEO Group Buy Tools",
  "Explore shared SEO research tools for agency keyword research, backlink checks and multiple client projects."
 ],
 "/for-freelancers/": [
  "Best Group Buy SEO Tools for Freelancers (2026) | SEO Group Buy Tools",
  "Compare affordable SEO group buy access for freelance keyword research, audits and competitor analysis."
 ],
 "/for-bloggers/": [
  "Best Group Buy SEO Tools for Bloggers (2026) | SEO Group Buy Tools",
  "Explore keyword research, content planning and shared SEO tools for blog optimization."
 ],
 "/for-beginners/": [
  "Group Buy SEO Tools for Beginners (2026) | SEO Group Buy Tools",
  "Learn how group buy SEO tools work, which beginner research features matter and how to compare plans."
 ],
 "/keyword-research/": [
  "Keyword Research With Group Buy SEO Tools (2026) | SEO Group Buy Tools",
  "Explore keyword ideas, search demand, competitor keywords and SEO research workflow options."
 ],
 "/competitor-analysis/": [
  "Competitor Analysis With Group Buy Tools (2026) | SEO Group Buy Tools",
  "Compare SEO competitors using shared keyword, backlink and website research tools."
 ],
 "/content-optimization/": [
  "SEO Content Optimization Tools & Workflow | SEO Group Buy Tools",
  "Explore SEO content briefs, topic research and writing optimization using premium research tools."
 ],
 "/technical-seo-audit/": [
  "Technical SEO Audit Tools & Website Checks | SEO Group Buy Tools",
  "Learn how site auditing tools assess crawl issues, technical errors and website optimization."
 ],
 "/backlink-analysis/": [
  "Backlink Analysis With Group Buy SEO Tools | SEO Group Buy Tools",
  "Discover shared tools for competitor backlinks, referring domains and link profile research."
 ],
 "/ecommerce-product-research/": [
  "Ecommerce Product Research Tools | SEO Group Buy Tools",
  "Explore marketplace products, Amazon seller research and ecommerce keyword tools."
 ],
 "/ppc-ad-spy-research/": [
  "PPC & Ad Spy Research Tools | SEO Group Buy Tools",
  "Research competitor advertising, ad creatives and market trends using shared marketing tools."
 ],
 "/choose-provider/": [
  "How to Choose a Group Buy SEO Provider (2026) | SEO Group Buy Tools",
  "Compare tool availability, access limits, pricing and support before choosing a group buy provider."
 ]
};
const categories = {
 "/seo-tools/": [
  "SEO Tools",
  "seo-tools",
  "keyword research, backlink analysis, competitor research and site audits"
 ],
 "/ai-writing-tools/": [
  "AI Writing Tools",
  "ai-writing-tools",
  "AI writing, content editing and text generation"
 ],
 "/design-tools/": [
  "Design Tools",
  "design-tools",
  "graphic templates, creative assets and design software"
 ],
 "/ecommerce-tools/": [
  "Ecommerce Tools",
  "ecommerce-tools",
  "Amazon sellers, product research and ecommerce insights"
 ],
 "/spy-tools/": [
  "Ad Spy Tools",
  "spy-tools",
  "advertising research, ad creatives and competitor campaigns"
 ],
 "/social-media-tools/": [
  "Social Media Tools",
  "social-media-tools",
  "social insights, marketing and content planning"
 ],
 "/education-tools/": [
  "Education Tools",
  "education-tools",
  "online courses, studying and digital learning"
 ]
};
const escapeAttr = value => String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function rewriteTags(html, title, desc) {
 html=html.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+escapeAttr(title)+'</title>');
 for(const [kind,key,value] of [
  ['name','description',desc],['property','og:title',title],
  ['property','og:description',desc],['name','twitter:title',title],
  ['name','twitter:description',desc]
 ]) {
  const re=new RegExp('<meta\\b(?=[^>]*\\b'+kind+'=["\\\']'+key+'["\\\'])[^>]*>','i');
  html=html.replace(re,'<meta '+kind+'="'+key+'" content="'+escapeAttr(value)+'">');
 }
 return html;
}
export function applyCompetitorSeoMetadata(html,page,settings) {
 if(page.route==='/' || page.route==='/404/') return html;
 const route=cleanRoute(page.route||'/',Boolean(page.productHero));
 let title,description;
 if(page.productHero){
  const item=loadCatalog(settings).find(i=>i.route===route);
  if(!item) return html;
  const slug=route.split('/').filter(Boolean).at(-1).replace(/-group-buy$/,'');
  const source=productAngles[slug];
  if(!source) return html; // Do not invent SEO text without a source match.
  const name=String(item.name||page.productHero.name||'').replace(/\s+group buy.*$/i,'').trim();
  if(!name)return html;
  const price=String(item.price||page.productHero.price||'');
  const priceOK=/^\$\d+(?:\.\d{1,2})?$/.test(price);
  title=name+' Group Buy – '+(priceOK?'From '+price+'/mo':'Shared Access')+' | '+brand;
  description=name+' group buy '+(priceOK?'from '+price+'/month':'shared access')+'. Explore '+source.charAt(0).toLowerCase()+source.slice(1)+'. Compare access and plan details.';
 } else {
  const pageKey=Object.keys(informational).find(key=>cleanRoute(key,false)===route);
  const catKey=Object.keys(categories).find(key=>cleanRoute(key,false)===route);
  if(pageKey){[title,description]=informational[pageKey];}
  else if(catKey){
    const [name,key,angle]=categories[catKey];
    const count=loadCatalog(settings).filter(item=>item.category===key).length;
    title='Best '+name+' Group Buy'+(count>0?' – '+count+'+ Premium Tools':'')+' | '+brand;
    description='Browse '+(count>0?count+' ':'')+name.toLowerCase()+' covering '+angle+'. Compare affordable access and available plans.';
  } else return html; // Preserve unrelated / source-unmatched pages.
 }
 return rewriteTags(html,title,description);
}
