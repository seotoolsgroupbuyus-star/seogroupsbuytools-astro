#!/usr/bin/env python3
"""One-time CMS cleanup. Preserve short/thin product pages and editorial articles."""
import json,re,html
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
FILES=ROOT/'content'/'products'
THIN={
'p1','picsart','lovepik','pipio','pictory','iconscout','crunchyroll','findniche',
'creative-fabrica','marmalead','invideo-io','capcut','niche-scraper','bramework',
'nobuna','aiseo-ai','adobe-stock','adheart-me','adcreative-ai','ai-content-labs'
}
def escape(s):
 return html.escape(str(s or ''),quote=True)
def canonical_slug(data,path):
 return ((data.get('route') or '').strip('/').split('/')[-1] or path.stem.split('__')[-1]).replace('-group-buy','')
def normalize_hero(fragment,hero):
 name=escape(hero.get('name',''))
 summary=escape(hero.get('description',''))
 price=escape(hero.get('price',''))
 image=escape(hero.get('image',''))
 alt=escape(hero.get('imageAlt') or (hero.get('name','')+' logo'))
 fragment=re.sub(r'<h1\b[^>]*>[\s\S]*?</h1>',lambda m:'<h1>'+name+'</h1>',fragment,count=1,flags=re.I)
 fragment=re.sub(r'<p\b[^>]*class="[^"]*product-hero-tagline[^"]*"[^>]*>[\s\S]*?</p>',lambda m:'<p class="product-hero-tagline">'+summary+'</p>',fragment,count=1,flags=re.I)
 # Product rate only; do not modify competitor's stated official subscription price.
 if re.match(r'^\$\d+(?:\.\d{1,2})?$',price):
  fragment=re.sub(r'(<span\b[^>]*class="[^"]*product-hero-price[^"]*"[^>]*>)\s*\$[\d.]+',lambda m:m.group(1)+price,fragment,count=1,flags=re.I)
 if image:
  def update_img(m):
   tag=m.group(0)
   tag=re.sub(r'\bsrc=(["\']).*?\1',lambda z:'src="'+image+'"',tag,count=1,flags=re.I)
   tag=re.sub(r'\balt=(["\']).*?\1',lambda z:'alt="'+alt+'"',tag,count=1,flags=re.I)
   return tag
  fragment=re.sub(r'<img\b(?=[^>]*class="[^"]*product-hero-image[^"]*")[^>]*>',update_img,fragment,count=1,flags=re.I)
 return fragment
def run():
 updated=[];skipped=[];fail=[]
 for path in sorted(FILES.glob('*.json')):
  obj=json.loads(path.read_text(encoding='utf-8'))
  slug=canonical_slug(obj,path)
  if slug in THIN: skipped.append(slug);continue
  hero=obj.get('productHero') or {}
  if not hero:continue
  source=obj.get('html','')
  if not source:continue
  # Replace generic imported month tables in the hero with the existing
  # product-specific overview; the full published plan remains in its own panel.
  tagline=str(hero.get('description') or '')
  if re.search(r'1 Month\s*(?:–|&(?:amp;)?#8211;)\s*\$5\s*3 Months',tagline,re.I) or re.search(r'1 Month\s*(?:–|&(?:amp;)?#8211;)\s*\$5\s*3 Months',source,re.I):
   existing=[p for p in (obj.get('productData') or {}).get('overview',[]) if isinstance(p,str) and len(p)>80]
   candidate=(existing[0] if existing else str(obj.get('description') or obj.get('seoDescription') or '').strip())
   if candidate and (re.search(r'1 Month\s*(?:–|&(?:amp;)?#8211;)\s*\$5',tagline,re.I) or not tagline.strip()):
    hero['description']=candidate.split('. ')[0].strip().rstrip('.')+'.'
  before=source
  m=re.search(r'<section\b[^>]*class="[^"]*\bproduct-hero\b[^"]*"[^>]*>',source,re.I)
  if m:
   closing=source.find('</section>',m.end())
   if closing!=-1:
    end=closing+len('</section>')
    source=source[:m.start()]+normalize_hero(source[m.start():end],hero)+source[end:]
  # Imported breadcrumbs were often copied from Semrush regardless of tool.
  mtrail=re.search(r'<nav class="product-hero-breadcrumb"[^>]*>[\s\S]*?</nav>',source,re.I)
  if mtrail:
   product_name=escape(hero.get('name',''))
   source=source[:mtrail.start()]+re.sub(r'(<span>)[^<]*(</span>)(?=</nav>)',lambda m:m.group(1)+product_name+m.group(2),mtrail.group(0))+source[mtrail.end():]
  # Reconcile a 24-hour refund promise in old generic imported copy with
  # the site's published refund policy, without altering quoted official prices.
  source=re.sub(r'You can get a refund within 24 hours\.', 'See the published refund policy for eligibility.',source,flags=re.I)
  # This copied claim was repeated across many different products and has no evidence.
  source=source.replace('Join 10,000+ freelancers, agencies, and bloggers saving 80-96% on premium SEO tools. Instant access, 24/7 support, money-back guarantee.',
        'Compare the available tools and plans. Review usage limits and refund terms before choosing shared access.')
  source=re.sub(r'Save 80%\+ vs official price','Compare current access prices',source,flags=re.I)
  source=re.sub(r'90%\+ Uptime Guaranteed','Shared-access availability varies',source,flags=re.I)
  source=re.sub(r'24/7 WhatsApp Support','WhatsApp Support',source,flags=re.I)
  # Some imported paragraphs accidentally double-escaped numeric character entities.
  source=re.sub(r'&amp;(#(?:\d+|x[0-9A-Fa-f]+);)',r'&\1',source)
  if source!=before:
   obj['html']=source
   path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
   updated.append(slug)
 print('UPDATED_PRODUCT_SOURCES=',len(updated))
 print('SKIPPED_THIN=',len(skipped))
 print('SAMPLE_UPDATED=',','.join(updated[:25]))
 print('SOURCE_ERRORS=',len(fail))
 if fail:raise Exception(str(fail[:4]))
if __name__=='__main__':run()
