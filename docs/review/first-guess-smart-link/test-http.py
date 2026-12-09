import concurrent.futures
import hashlib
import json
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5000'
branch='39c3c9141d1b91a8f48638787efe02a5f9179d6b'
site='https://rhiplaygames.com'
report=Path(__file__).parent
pages=[v[0].text for v in ET.parse('sitemap.xml').getroot()]
assert len(pages)==len(set(pages))==35
assert all(site+path not in pages for path in ('/play','/first-guess/play'))
files=[(url[len(site):],url[len(site):].lstrip('/') or 'index.html') for url in pages]
files.extend(('/'+f,f) for f in ['sitemap.xml','robots.txt','ads.txt','app-ads.txt','google-privacy-choices.js','studio.css','quiz.js','daily-trivia.js'])

def get(origin,path):
    req=urllib.request.Request(origin+path,headers={'User-Agent':'Mozilla/5.0 Smart Link QA'})
    try:
        r=urllib.request.urlopen(req,timeout=12)
    except urllib.error.HTTPError as err:
        r=err
    with r:
        return r.status,dict(r.headers.items()),r.read()

def equal(a,b):
    return a.replace(b'\r\n',b'\n')==b.replace(b'\r\n',b'\n')

def check(entry):
    route,file=entry
    approved=subprocess.check_output(['git','show',branch+':'+file])
    assert equal(approved,Path(file).read_bytes()),file
    outcome={}
    for origin in [base,site]:
        status,headers,body=get(origin,route)
        assert status==200 and equal(body,approved),(origin,route,status)
        if file=='index.html':
            assert body.index(b'pauseAdRequests=1')<body.index(b'adsbygoogle.js')
        outcome[origin]={'status':status,'sha256':hashlib.sha256(body).hexdigest()}
    return {'path':route,'responses':outcome}

def header(headers,key):
    return next((v for k,v in headers.items() if k.lower()==key.lower()),None)

with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    baseline=list(pool.map(check,files))
smart=[]
for path in ['/first-guess/play','/first-guess/play/','/first-guess/play.html','/first-guess/play?utm_campaign=review']:
    status,headers,body=get(base,path)
    assert status==200 and equal(body,Path('first-guess/play.html').read_bytes()),(path,status)
    config=json.loads(Path('firebase.hosting.json').read_text())
    route=urllib.parse.urlsplit(path).path
    rule=next(r for r in config['hosting']['headers'] if r['source']==route)
    configured={item['key']:item['value'] for item in rule['headers']}
    assert configured['X-Robots-Tag']=='noindex, follow'
    assert configured['Referrer-Policy']=='no-referrer'
    assert configured['Cache-Control']=='no-store'
    assert "default-src 'none'" in configured['Content-Security-Policy']
    assert b'http-equiv="Content-Security-Policy"' in body and b'name="referrer" content="no-referrer"' in body
    for key,value in configured.items():
        assert header(headers,key) in (None,value),(path,key,headers)
    assert header(headers,'Set-Cookie') is None
    assert 'noindex, follow' in body.decode('utf-8-sig')
    assert body.count(b'https://rhiplaygames.com/first-guess/play"')==2
    assert b'https://rhiplaygames.com/play"' not in body
    assert all(token not in body for token in [b'adsbygoogle',b'facebook.net',b'gtag',b'google-privacy-choices'])
    smart.append({'path':path,'status':status,'headers':headers,'configuredHeaders':configured})
for path in ['/play','/play/','/play.html','/first-guess/play/examples','/critter-tumble/play','/unrelated-smart-link-qa-404']:
    assert get(base,path)[0]==404,path
for path in ['/firstguessRlogo.webp','/apple.webp','/google.webp','/assets/smart-link/first-guess-feature.png',
             '/assets/smart-link/Oswald-Medium.ttf','/assets/smart-link/Inter_24pt-Medium.ttf',
             '/assets/smart-link/play.css','/assets/smart-link/play.js']:
    status,headers,body=get(base,path)
    assert status==200 and equal(body,Path(urllib.parse.unquote(path[1:])).read_bytes()),path
    smart.append({'path':path,'status':status,'bytes':len(body),'type':header(headers,'Content-Type')})
(report/'http-qa.json').write_text(json.dumps({'existingPages':len(pages),'baselineChecks':baseline,'smartLink':smart},
    indent=2)+'\n',encoding='utf-8')
print('Verified 35 existing pages and eight shared files on both origins, plus the isolated smart-link routes and assets.')
