# In-game views with vehicle statistics. flock /tmp/shot.lock python3 tools/cars-shot.py OUT '<json views>' [mods]   view may hold "js": code run before the shot
import sys,json,base64
from playwright.sync_api import sync_playwright
out,views,mods=sys.argv[1],json.loads(sys.argv[2]),(sys.argv[3] if len(sys.argv)>3 else 'terrain,cars')
STAT="""()=>{const c=window.__ctx,R=c.cars.renderer;let n=[0,0,0],t=0,s=0,d=0;for(const f of R.fleet)f.mesh.forEach((m,i)=>{n[i]+=m.count;const k=m.count*m.geometry.index.count/3;t+=k;if(m.castShadow)s+=k;if(m.count)d+=1+(m.castShadow?1:0)});let w=0;for(const m of R.wheels){w+=m.count*(m.geometry.attributes.position.count/3);if(m.count)d++}
let st=0,sd=0;c.cars.renderer.ctx.scene.traverse(m=>{});const T=c.cars.traffic;let a=performance.now();for(let i=0;i<120;i++)T.update(1/60);const tm=(performance.now()-a)/120;a=performance.now();for(let i=0;i<60;i++)c.cars.update(1/60);const up=(performance.now()-a)/60;let pk=0;for(const o of c.cars.parked.live)pk+=o.list.length;return {lod:n,tris:t|0,shadow:s|0,wheel:w|0,draws:d,cars:T.cars.length,parked:pk,trafficMs:+tm.toFixed(3),updateMs:+up.toFixed(3)}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':960,'height':540}); g.set_default_timeout(900000)
    g.on('console',lambda m:print(m.type,m.text[:900]) if m.type=='error' or m.text.startswith('[') else None); g.on('pageerror',lambda e:print('ERR',str(e)[:900])); v0=views[0]
    g.goto(f"http://localhost:5199/?shot=1&x={v0.get('x',0)}&z={v0.get('z',0)}&mods={mods}"); g.wait_for_function('window.__ready')
    for i,v in enumerate(views):
        if 'js' in v: print('js',g.evaluate(v['js']))
        if 'find' in v: v={**v,**g.evaluate(v['find'])}; print({k:v[k] for k in('x','z','yaw')})
        r=g.evaluate('v=>window.__shot(v)',v); d=g.evaluate("document.getElementById('view').toDataURL('image/jpeg',.88)"); f=f'{out}-{i}.jpg'; open(f,'wb').write(base64.b64decode(d.split(',')[1])); print(f,r['calls'],r['tris'],r['errors'],json.dumps(g.evaluate(STAT)) if 'nostat' not in v else '')
    b.close()
