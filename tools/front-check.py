"""Are all shop floors closed? Visits every building with a shop or glass ground floor on Main, Mountain, Champlain and St. George and looks at each
street-facing wall 1.5 m above the ground from 10, 40 and 120 m: a level ray into the building must meet something that is drawn at that distance.
    python3 tools/front-check.py [port] [high|low|both]      needs the dev server; run it under `flock -o /tmp/shot.lock`."""
import sys, json
from playwright.sync_api import sync_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '5199'; Q = {'both': ['high', 'low']}.get(sys.argv[2] if len(sys.argv) > 2 else 'both', [sys.argv[2]] if len(sys.argv) > 2 else [])
JS = '''async()=>{const c=__ctx,B=c.buildings,D=c.data,city=B.city,T=c.terrain,P=c.player.pos,cam=c.camera,ST=/Main Street|Mountain Road|Champlain|St\\.? ?George|Saint-George/;
B.settle();const jobs=[];for(let i=0;i<D.buildings.length;i++){const p=city.plan(i);if(!p.E||p.kind==='none'||!(p.gs===1||p.gs===2))continue;const W=[];for(const e of p.E){if(e.party||e.l<1.2||e.front<1&&!p.cut?.[p.E.indexOf(e)]?.some(c=>c[2].g))continue;const mx=(e.ax+e.bx)/2,mz=(e.az+e.bz)/2;W.push(e)}
 if(!W.length||!D.nearestRoad(city.cx[i],city.cz[i],90,r=>r.car&&ST.test(r.name||'')))continue;jobs.push([i,p,W])}
const C=2,out={buildings:jobs.length,walls:0,rays:0,open:[]};
for(const d of [10,40,120])for(const [i,p,W] of jobs){const F=W.reduce((a,b)=>b.l>a.l?b:a),px=(F.ax+F.bx)/2+F.nx*d,pz=(F.az+F.bz)/2+F.nz*d;P.set(px,T.heightAt(px,pz),pz);cam.position.set(px,P.y+1.7,pz);B.settle();B.shops.tick();
 const x0=city.box[i*4]-6,z0=city.box[i*4+1]-6,x1=city.box[i*4+2]+6,z1=city.box[i*4+3]+6,S=[];const cut=B.shops.uShop.value;
 B.group.traverseVisible(m=>{if(!m.isMesh)return;const b=m.geometry.boundingSphere;if(b&&Math.hypot(Math.max(x0-b.center.x,0,b.center.x-x1),Math.max(z0-b.center.z,0,b.center.z-z1))>b.radius)return;const a=m.geometry.attributes.position.array,I=m.geometry.index.array;if(!a||!I)throw Error('geometry not kept');const far=m.material===B.shops.farMat;for(let k=0;k<I.length;k+=3){const u=I[k]*3,v=I[k+1]*3,w=I[k+2]*3;const ax=a[u],bx=a[v],cx=a[w];if(Math.max(ax,bx,cx)<x0||Math.min(ax,bx,cx)>x1)continue;const az=a[u+2],bz=a[v+2],cz=a[w+2];if(Math.max(az,bz,cz)<z0||Math.min(az,bz,cz)>z1)continue;S.push(ax,a[u+1],az,bx,a[v+1],bz,cx,a[w+1],cz,far?1:0)}});
 for(const e of W){if(d===10)out.walls++;const n=Math.max(2,Math.min(24,Math.round(e.l/2)));for(let k=0;k<n;k++){const t=Math.max(.35,Math.min(e.l-.35,(k+.5)*e.l/n)),ox=e.ax+e.dx*t+e.nx*2.2,oz=e.az+e.dz*t+e.nz*2.2,y=T.heightAt(e.ax+e.dx*t+e.nx*.5,e.az+e.dz*t+e.nz*.5)+1.5,rx=-e.nx,rz=-e.nz;let hit=false;out.rays++;
  for(let q=0;q<S.length&&!hit;q+=10){const y0=S[q+1],y1=S[q+4],y2=S[q+7];if(y<Math.min(y0,y1,y2)||y>Math.max(y0,y1,y2))continue;const e1x=S[q+3]-S[q],e1y=y1-y0,e1z=S[q+5]-S[q+2],e2x=S[q+6]-S[q],e2y=y2-y0,e2z=S[q+8]-S[q+2],hx=-rz*e2y,hy=rz*e2x-rx*e2z,hz=rx*e2y,det=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(det)<1e-9)continue;const sx=ox-S[q],sy=y-y0,sz=oz-S[q+2],u=(sx*hx+sy*hy+sz*hz)/det;if(u<-1e-4||u>1.0001)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=(rx*qx+rz*qz)/det;if(v<-1e-4||u+v>1.0001)continue;const l=(e2x*qx+e2y*qy+e2z*qz)/det;if(l<0||l>9)continue;if(S[q+9]&&Math.hypot(ox+rx*l-cam.position.x,oz+rz*l-cam.position.z)<cut)continue;hit=true}
  if(!hit)out.open.push([D.buildings[i].id,d,+t.toFixed(1),+(e.l).toFixed(1),+(ox+rx*2.2).toFixed(1),+(oz+rz*2.2).toFixed(1),p.kind])}}}
return out}'''
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for q in Q:
        g = b.new_page(viewport={'width': 320, 'height': 200}); g.set_default_timeout(3000000); g.on('pageerror', lambda e: print('ERR', e)); g.add_init_script('window.__keepGeometry=true')
        g.goto(f'http://localhost:{PORT}/?shot=1&mods=terrain,buildings&q={q}&x=-700&z=250'); g.wait_for_function('window.__ready', timeout=600000)
        r = g.evaluate(JS); o = r.pop('open'); bad += len(o); print(q, r, 'open rays:', len(o), 'in', len({x[0] for x in o}), 'buildings', flush=True)
        by = {}
        for x in o: by.setdefault(x[0], []).append(x)
        for k, v in list(by.items())[:40]: print('   building %d (%s): %d rays, from %s m, first at %.1f of %.1f m along a wall, (%.1f, %.1f)' % (k, v[0][6], len(v), '/'.join(str(d) for d in sorted({x[1] for x in v})), *v[0][2:6]))
        g.close()
    b.close()
sys.exit(1 if bad else 0)
