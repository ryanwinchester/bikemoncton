"""Three simulated minutes at several places: is anybody inside a wall, in a traffic lane away from a crossing, run into by a car, or stuck? Needs the dev server on :5199."""
import sys
from playwright.sync_api import sync_playwright
JS='''async([name,x,z,min])=>{const c=__ctx,C=c.people.crowd,F=c.terrain._.F,D=1/30;await __shot({x,z,yaw:0,h:30,pitch:-20});let n=0,wall=0,lane=0,furn=0,hit=0,close=0,ms=0,worst=0,nn=0,tris=0,calls=0;const bad=[],seen=new Map(),stuck=new Set(),kinds={},acts={};for(const p of C.all){kinds[p.kind]=(kinds[p.kind]||0)+1;acts[p.act]=(acts[p.act]||0)+1}
const up=c.people.update;c.people.update=d=>{const t=performance.now();up(d);const m=performance.now()-t;ms+=m;nn++;if(m>worst)worst=m};const S0={...C.stat},n0=C.all.length;let lo=1e9,hi=0;
for(let i=0;i<min*60*30;i++){__step(D);if(i%15)continue;lo=Math.min(lo,C.all.length);hi=Math.max(hi,C.all.length);for(const p of C.all){n++;const at=()=>[p.act,p.kind,p.x.toFixed(1),p.z.toFixed(1),p.e&&p.e.kind,p.mate?(p.lead?'lead':'mate'):'','v'+p.v.toFixed(2),'vg'+p.vg.toFixed(2),'u'+p.u.toFixed(2),'ug'+p.ug.toFixed(2),'s'+p.s.toFixed(1)+'/'+(p.e?p.e.len.toFixed(1):''),'next '+(p.next&&p.next.kind)].join(' '),queued=()=>C.all.some(q=>q!==p&&q.wait>0&&Math.hypot(q.x-p.x,q.z-p.z)<2.2);
if(p.act!=='sit'&&c.buildings.collide(p.x,p.z,.05,p.y)){wall++;if(bad.length<14)bad.push('wall '+at())}
if(p.act!=='ride'&&F.probe(p.x,p.z).fs<-.25&&!(p.e&&p.e.cross)){lane++;if(bad.length<14)bad.push('lane '+at())}
if(p.act==='walk'&&c.trees.collide(p.x,p.z,.02)){furn++;if(bad.length<14)bad.push('furn '+at())}
if(p.act!=='sit')for(const v of c.cars.traffic.cars){const dx=p.x-v.x,dz=p.z-v.z,f=Math.abs(dx*Math.sin(v.h)-dz*Math.cos(v.h)),l=Math.abs(dx*Math.cos(v.h)+dz*Math.sin(v.h));if(f<v.k.len/2&&l<v.k.wid/2){hit++;if(bad.length<14)bad.push('car v'+v.v.toFixed(1)+' '+at())}}
if(p.act==='walk')for(const q of C.all)if(q!==p&&q.act!=='sit'&&Math.hypot(q.x-p.x,q.z-p.z)<.28)close++;
if(p.act==='walk'){const s=seen.get(p);if(!s||p.slot!==s.k||Math.hypot(p.x-s.x,p.z-s.z)>1.5||p.wait>0||p.mate&&p.mate.wait>0||queued())seen.set(p,{x:p.x,z:p.z,i,k:p.slot});else if(i-s.i>30*25&&!stuck.has(p)){stuck.add(p);bad.push('stuck '+at())}}}}
c.people.update=up;const d={};for(const k in S0)d[k]=C.stat[k]-S0[k];return {name,people:n0,range:[lo,hi],kinds,acts,samples:n,wall,lane,furn,hit,close,stuck:stuck.size,ms:+(ms/nn).toFixed(3),worst:+worst.toFixed(1),d,cars:c.cars.traffic.cars.length,bad,errors:c.errors}}'''
PL=[['Main',160,-112],['Avenir',-480,190],['Riverfront',560,-165],['Victoria Park',-885,-470],['Champlain',1300,-640],['Campus',-740,-1850],['West end',-1500,-600],['Magnetic Hill',-8650,-5430]]
want=sys.argv[1].split(',') if len(sys.argv)>1 else None; mins=float(sys.argv[2]) if len(sys.argv)>2 else 3; q=sys.argv[3] if len(sys.argv)>3 else 'high'
RIDER='''async([name,x,z,min])=>{const c=__ctx,C=c.people.crowd,P=c.player;await __shot({x,z,yaw:0,h:30,pitch:-20});let near=9,touch=0,n=0,hits=0,wall=0,lane=0;const E=C.active.filter(e=>e.kind==='side'&&e.live&&!e.dead&&e.dens>5&&e.len>25).slice(0,14);
for(const e of E)for(let s=0;s<e.len;s+=4.2/30){const i=Math.min(e.n-2,s/e.ds|0),t=s/e.ds-i;P.pos.set(e.X[i]+(e.X[i+1]-e.X[i])*t,0,e.Z[i]+(e.Z[i+1]-e.Z[i])*t);P.pos.y=c.terrain.heightAt(P.pos.x,P.pos.z);P.heading=Math.atan2(e.X[i+1]-e.X[i],-(e.Z[i+1]-e.Z[i]));P.speed=4.2;__step(1/30);n++;for(const p of C.all)if(p.act!=='sit'){const d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);near=Math.min(near,d);if(d<.52)touch++;if(d<4){if(c.buildings.collide(p.x,p.z,.05,p.y))wall++;if(p.act!=='ride'&&c.terrain._.F.probe(p.x,p.z).fs<-.25&&!(p.e&&p.e.cross))lane++}}}P.speed=0;return {name:'ride along the pavement at 15 km/h',edges:E.length,frames:n,near:+near.toFixed(2),touchFrames:touch,wall,lane,bumps:C.stat.bumps}}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':320,'height':200});g.set_default_timeout(900000);g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:500]) if m.type=='error' or m.text.startswith('[people') else None)
    g.goto('http://localhost:5199/?shot=1&q='+q);g.wait_for_function('window.__ready')
    for c in PL:
        if not want or c[0] in want: print(g.evaluate(JS,c+[mins]),flush=True)
        if c[0]=='Main' and (not want or c[0] in want): print(g.evaluate(RIDER,c+[0]),flush=True)
