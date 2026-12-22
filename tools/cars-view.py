# Model inspection sheet. python3 tools/cars-view.py OUT '<json list of views>'   (run behind: flock /tmp/shot.lock)
import sys,json,base64
from playwright.sync_api import sync_playwright
out,views=sys.argv[1],json.loads(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':1100,'height':620}); g.set_default_timeout(300000)
    g.on('console',lambda m:print(m.type,m.text[:900])); g.on('pageerror',lambda e:print('ERR',str(e)[:900])); g.goto('http://localhost:5199/tools/cars-view.html'); g.wait_for_function('window.__ready')
    for i,v in enumerate(views):
        if 'atlas' in v: d=g.evaluate('n=>window.__atlas(n)',v['atlas']); f=f'{out}-{i}.png'
        else: g.evaluate('v=>window.__draw(v)',v); d=g.evaluate("document.getElementById('v').toDataURL('image/jpeg',.9)"); f=f'{out}-{i}.jpg'
        open(f,'wb').write(base64.b64decode(d.split(',')[1])); print(f)
    b.close()
