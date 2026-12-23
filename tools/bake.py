"""Works out the distant ground and every building's floor level ahead of time: public/terrain/far.binz and floors.binz (see src/terrain/baked.js).
Run it after changing roads, lots, water or building plans; needs the dev server on :5199 (or pass another address). Takes about two minutes."""
import sys, base64, zlib, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:5199'; OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'terrain')
B64 = "const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};"
FAR = '''async()=>{''' + B64 + '''const F=__ctx.terrain._.F,m=__ctx.data.meta,T=16,S=T*4,x0=Math.floor(m.x0/S)*S,z0=Math.floor(m.z0/S)*S,W=Math.ceil((m.x0+m.height.nx*10-x0)/S),H=Math.ceil((m.z0+m.height.nz*10-z0)/S),I=new Uint16Array(W*H*2),g=[],w=[],o=new Float64Array(16);
for(let b=0;b<H;b++){for(let a=0;a<W;a++){const A=new Int16Array(T*T),Y=new Int16Array(T*T);let ga=0,wa=0;for(let v=0;v<T;v+=4)for(let u=0;u<T;u+=4)for(let j=v;j<v+4;j++)for(let i=u;i<u+4;i++){const x=x0+a*S+i*4,z=z0+b*S+j*4;F.evaluate(x,z,o,false);const d=Math.round((o[0]-F.terrain(x,z))/.02),y=o[13]>-999?Math.round(o[13]/.05):-32768;A[j*T+i]=d;Y[j*T+i]=y;if(d)ga=1;if(y!==-32768)wa=1}
if(ga){g.push(A);I[(b*W+a)*2]=g.length}if(wa){w.push(Y);I[(b*W+a)*2+1]=w.length}}if(b%8===7)await new Promise(r=>setTimeout(r,0))}
const n=T*T,P=new Uint8Array(24+I.byteLength+(g.length+w.length)*n*2);P.set(new Uint8Array(new Int32Array([x0,z0,W,H,g.length,w.length]).buffer));P.set(new Uint8Array(I.buffer),24);let q=24+I.byteLength;for(const L of[g,w]){const N=L.length*n;L.forEach((t,k)=>{for(let i=0;i<n;i++){const v=t[i];P[q+k*n+i]=v&255;P[q+N+k*n+i]=(v>>8)&255}});q+=N*2}return b64(P)}'''
FLOORS = '''async()=>{''' + B64 + '''const B=__ctx.buildings,n=__ctx.data.buildings.length,o=new Int16Array(n*3).fill(-32768);let c=0;for(let i=0;i<n;i++){const P=B.plan(i);if(P.kind==='none'||P.kind==='landmark')continue;B.place(P);if(!Number.isFinite(P.lo))continue;o[i*3]=Math.round((P.lo+.6)*100);o[i*3+1]=Math.round(P.hi*100);o[i*3+2]=Math.round(P.gf*100);c++;if(i%2000===0)await new Promise(r=>setTimeout(r,0))}
const u=new Uint8Array(n*6);for(let k=0;k<3;k++)for(let i=0;i<n;i++){const v=k?o[i*3+k]-o[i*3]:o[i*3]-(i?o[i*3-3]:0);u[k*n*2+i]=v&255;u[k*n*2+n+i]=(v>>8)&255}return b64(u)}'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page(viewport={'width': 64, 'height': 64}); g.set_default_timeout(900000); g.on('pageerror', lambda e: print('ERR', e))
    g.goto(URL + '/?shot=1&nobake=1&mods=terrain,buildings'); g.wait_for_function('window.__ready')
    for name, js in (('far', FAR), ('floors', FLOORS)):
        raw = base64.b64decode(g.evaluate(js)); z = zlib.compress(raw, 9); open(os.path.join(OUT, name + '.binz'), 'wb').write(z); print(name, len(raw) // 1024, 'KB ->', len(z) // 1024, 'KB', flush=True)
