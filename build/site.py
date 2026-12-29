# malumot.json + site/ -> dist/: hammaga ochiq va Google uchun tayyor sayt
import json,re,shutil,sys,datetime,html
from pathlib import Path
R=Path(__file__).resolve().parent.parent;src=R/'site'
d=json.loads(Path(sys.argv[1] if len(sys.argv)>1 else R/'malumot.json').read_text());out=Path(sys.argv[2]) if len(sys.argv)>2 else R/'dist'
url=d['url'].rstrip('/');tg=d['telegram'].lstrip('@');ig=d['instagram'].lstrip('@');tel=re.sub(r'[^\d+]','',d['telefon'])
links=[x for x in [tg and ('Telegram','@'+tg,'https://t.me/'+tg),ig and ('Instagram','@'+ig,'https://www.instagram.com/'+ig+'/'),tel and ('Telefon',d['telefon'],'tel:'+tel),d['email'] and ('Email',d['email'],'mailto:'+d['email'])] if x]
miss=[n for n,ok in (('sayt manzili',url),('kamida bitta aloqa',links),('haqiqiy ishlar',d['ishlar_haqiqiy'])) if not ok]
if miss: sys.exit('Hali chiqarib bo‘lmaydi, yetishmaydi: '+', '.join(miss))
if out.exists(): shutil.rmtree(out)
shutil.copytree(src,out);e=html.escape
city=f" {d['shahar']}." if d['shahar'] else ''
title='Print Prime: video montajor va dizayner';desc=f'Print Prime: Reels, reklama roligi va YouTube montaj, logo, poster va ijtimoiy tarmoq dizayni.{city} Ishlar va aloqa.'
ld={'@context':'https://schema.org','@type':'ProfessionalService','name':'Print Prime','url':url+'/','logo':url+'/logo.svg','image':url+'/og.jpg','description':desc,'knowsLanguage':'uz','founder':{'@type':'Person','name':'Mirjalol Abdusalomov','jobTitle':'Grafik dizayner va video montajor'},'sameAs':[h for n,_,h in links if n in('Telegram','Instagram')],'makesOffer':[{'@type':'Offer','itemOffered':{'@type':'Service','name':n}} for n in re.findall(r'<li><b>([^<]+)</b><span>',(src/'index.html').read_text())]}
if tel: ld['telephone']=tel
if d['email']: ld['email']=d['email']
if d['shahar']: ld['address']={'@type':'PostalAddress','addressLocality':d['shahar'],'addressCountry':'UZ'}
s=(out/'index.html').read_text()
def sub(p,r):
    global s
    s,n=re.subn(p,lambda _:r,s,flags=re.S);assert n==1,(p,n)
sub(r'<title>.*?</title>',f'<title>{title}</title>');sub(r'<meta name="claude:search".*?>\n','')
sub(r'<meta name="description".*?>',f'''<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}/">
<meta property="og:type" content="website"><meta property="og:url" content="{url}/"><meta property="og:title" content="{title}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{url}/og.jpg"><meta property="og:locale" content="uz_UZ"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False).replace('<','\\u003c')}</script>''')
sub(r'<div class="contact">.*?</div>','<div class="contact">'+''.join(f'<a href="{e(h)}"><span>{n}</span>{e(v)}</a>' for n,v,h in links)+'</div>')
# namuna yozuvi yo'q
(out/'index.html').write_text(s)
(out/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {url}/sitemap.xml\n')
(out/'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{url}/</loc><lastmod>{datetime.date.today()}</lastmod></url></urlset>\n')
print('tayyor:',out)
