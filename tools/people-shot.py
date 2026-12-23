"""Pictures of the game's own people: finds somebody near a place and stands 3 m in front of, beside or behind them.
python3 tools/people-shot.py OUT '[{"x":..,"z":..,"t":seconds,"who":"walk|chat|sit|wait|dog|jog|bike|parent|ride","view":"front|side|back|group","d":3,"n":0}, or a plain tools/shot.mjs view]'   (run behind: flock /tmp/shot.lock)"""
import sys,json,base64
from playwright.sync_api import sync_playwright
JS='''async o=>{const c=__ctx,C=c.people.crowd;if(!o.who&&!o.view)return await __shot(o);await __shot({x:o.x,z:o.z,yaw:0,h:2,pitch:0,t:o.t||0});
const L=C.all.filter(p=>Math.hypot(p.x-o.x,p.z-o.z)<(o.r||60)&&(!o.who||p.act===o.who||p.kind===o.who&&p.act==='walk'||o.who==='wait'&&p.wait>0||o.who==='cross'&&p.go)).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z)),p=L[o.n||0];if(!p)return {none:o.who,all:C.all.length};
const d=o.d||3,a=p.yaw+(o.view==='side'?1.571:o.view==='back'?3.14:o.view==='group'?.6:.25),x=p.x+Math.sin(a)*d,z=p.z-Math.cos(a)*d,yaw=Math.atan2(p.x-x,-(p.z-z))*180/Math.PI;const y=c.terrain.groundAt(p.x,p.z,p.y+.3).y;c.game.freeCam({x,z,y:y+(o.h||1.5),yaw,pitch:o.pitch??-6,fov:o.fov||44});C.draw(0);c.sky.update();c.post.render();const R=c.people.renderer,sum=L=>{let t=0;for(let i=0;i<L.n;i++)t+=L.c[i]/3;return t};return {people:[sum(R.main),sum(R.shade)],p:[p.act,p.kind,p.x|0,p.z|0],all:C.all.length,calls:c.post.stats.calls,tris:c.post.stats.triangles}}'''
out,views=sys.argv[1],json.loads(sys.argv[2]); q=sys.argv[3] if len(sys.argv)>3 else 'high'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':960,'height':540});g.set_default_timeout(900000);g.on('pageerror',lambda e:print('ERR',str(e)[:900]));g.on('console',lambda m:print(m.type,m.text[:900]) if m.type=='error' or m.text.startswith('[people') else None)
    g.goto('http://localhost:5199/?shot=1&q='+q);g.wait_for_function('window.__ready')
    for i,v in enumerate(views):
        r=g.evaluate(JS,v);d=g.evaluate("document.getElementById('view').toDataURL('image/jpeg',.9)");f=f'{out}-{i}.jpg';open(f,'wb').write(base64.b64decode(d.split(',')[1]));print(f,json.dumps(r),flush=True)
    b.close()
