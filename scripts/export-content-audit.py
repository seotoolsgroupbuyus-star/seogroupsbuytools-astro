#!/usr/bin/env python3
"""Export readable content (not code) from the website CMS into one audit file."""
import json,re,html,datetime
from html.parser import HTMLParser
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'audits'/'seogroupsbuytools-full-content-audit.txt'
START=ROOT/'content'
SKIP={'script','style','svg','noscript','iframe','template','head','nav','footer'}
BLOCK={'section','article','div','p','ul','ol','li','blockquote','br','hr','table','tr','th','td','dt','dd','details','summary'}
HEADINGS={'h1','h2','h3','h4','h5','h6'}
class ContentParser(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True)
  self.skip=0;self.active=[];self.parts=[];self.buf=[]
 def flush(self):
  t=' '.join(''.join(self.buf).split()).strip()
  if t and (not self.parts or self.parts[-1]!=t): self.parts.append(t)
  self.buf=[]
 def handle_starttag(self,tag,attrs):
  att=dict(attrs)
  if self.skip:
   self.skip+=1
   return
  if tag in SKIP or att.get('aria-hidden')=='true' or 'display:none' in (att.get('style') or '').replace(' ','').lower():
   self.flush();self.skip=1;return
  self.active.append(tag)
  if tag in BLOCK|HEADINGS:self.flush()
 def handle_endtag(self,tag):
  if self.skip:
   self.skip-=1
   return
  if tag in BLOCK|HEADINGS:self.flush()
  if tag in self.active:
   i=len(self.active)-1-self.active[::-1].index(tag)
   self.active=self.active[:i]
 def handle_data(self,data):
  if not self.skip and self.active:self.buf.append(data)
 def finish(self):
  self.flush()
  return self.parts

def clean(val):
 if not isinstance(val,str):return ''
 s=html.unescape(re.sub(r'<[^>]*>',' ',val))
 return ' '.join(s.split()).strip()
def list_value(obj,key):
 v=obj.get(key)
 if not v:return []
 if isinstance(v,str):return [clean(v)]
 if isinstance(v,list):
  result=[]
  for item in v:
   if isinstance(item,str):result.append(clean(item))
   elif isinstance(item,dict):
    for k in ['heading','title','question','answer','description','text','content']:
     if isinstance(item.get(k),str):result.append(clean(item[k]))
  return [x for x in result if x]
 return []
def run():
 maps=json.loads((ROOT/'migration'/'clean-route-map.json').read_text())
 redirects={x['from']:x['to'] for x in maps}
 paths=[START/'homepage.json']+sorted((START/'pages').glob('*.json'))+sorted((START/'products').glob('*.json'))
 sections=['SEO GROUP BUY TOOLS — FULL WEBSITE CONTENT AUDIT','Export source: seotoolsgroupbuyus-star/seogroupsbuytools-astro','Export includes: CMS source text, page metadata, visible page text, FAQ and extra sections','Note: CMS meta may differ from dynamically rendered output. No page content modified.','Records: '+str(len(paths)),'='*100]
 failures=[]
 for n,path in enumerate(paths,1):
  try:
   record=json.loads(path.read_text(encoding='utf-8'))
   route=record.get('route') or '/'
   canonical=redirects.get(route,route)
   if canonical==route and path.parent.name=='products' and route!='/':
    slug=route.strip('/').split('/')[-1]
    if not slug.endswith('-group-buy'):canonical='/'+slug+'-group-buy/'
   if canonical!='/':canonical='/'+canonical.strip('/')+'/'
   content=record.get('html','')
   # Only source body, excluding chrome and code; retain text order and exact wording.
   if isinstance(content,str) and re.search(r'<body\b',content,re.I):
    content=re.split(r'<body\b[^>]*>',content,maxsplit=1,flags=re.I)[-1].split('</body>')[0]
   parser=ContentParser()
   parser.feed(content if isinstance(content,str) else '')
   visible=parser.finish()
   lines=['','='*100,f'PAGE {n:03d}: {canonical}',f'SOURCE RECORD: {path.relative_to(ROOT)}',f'PAGE TYPE: {path.parent.name if path.name!="homepage.json" else "homepage"}',
    f'TITLE (CMS): {record.get("seoTitle") or record.get("title") or ""}',
    f'META DESCRIPTION (CMS): {record.get("seoDescription") or record.get("description") or ""}']
   hero=record.get('productHero') or {}
   if hero:
    lines.append('PRODUCT NAME: '+str(hero.get('name','')))
    lines.append('PRODUCT PRICE (CMS): '+str(hero.get('price','')))
    if hero.get('description'):lines.append('PRODUCT SHORT DESCRIPTION: '+clean(hero.get('description','')))
   lines.append('--- VISIBLE PAGE CONTENT (EXTRACTED) ---')
   lines.extend(visible or ['[No visible text extracted from CMS HTML]'])
   for field in ['faqs','faq','extraSections','contentSections']:
    extras=list_value(record,field)
    if extras:
     lines.append('--- ADDITIONAL CMS '+field.upper()+' ---');lines.extend(extras)
   sections.extend(lines)
  except Exception as exc:failures.append(f'{path}: {exc}')
 sections.extend(['','='*100,'EXPORT SUMMARY',f'Records expected: {len(paths)}',f'Record errors: {len(failures)}'])
 sections.extend(failures)
 OUT.parent.mkdir(parents=True,exist_ok=True)
 OUT.write_text('\n'.join(sections)+'\n',encoding='utf-8')
 print(f'AUDIT_CREATED={OUT.relative_to(ROOT)} RECORDS={len(paths)} BYTES={OUT.stat().st_size} ERRORS={len(failures)}')
 if failures:raise RuntimeError('Content export errors: '+'; '.join(failures[:3]))
if __name__=='__main__':run()
