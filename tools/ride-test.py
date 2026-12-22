"""Scripted rides: reports steps in height, stuck spots, resets and script time per frame. Needs the dev server on :5199."""
from playwright.sync_api import sync_playwright
JS='''async([name,x,z,yaw,street])=>{const c=__ctx,g=c.game,S=g.state,P=c.player.pos;await __shot({x,z,yaw,ride:1,keys:{KeyW:1}});g.placeAt(x,z,yaw,street);await __settle();
let maxStep=0,air=0,stuck=0,worst=0,sum=0,dist=0,types={},by={},n=2400,where=null,slow=0,resets=0,hits=0;const D=c.data;
for(let i=0;i<n;i++){const py=S.y,px=P.x,pz=P.z;const la=5+S.v*.7,ax=P.x+Math.sin(S.yaw)*la,az=P.z-Math.cos(S.yaw)*la;let r=D.nearestRoad(ax,az,40,q=>q.car&&q.c!='service'&&(!street||q.name?.includes(street)))||D.nearestRoad(ax,az,60,q=>q.car);let e=0;
if(r){const p=r.road.p,k=r.seg*2;let a=Math.atan2(p[k+2]-p[k],-(p[k+3]-p[k+1]));if(Math.cos(a-S.yaw)<0)a+=Math.PI;const o=Math.max(.8,r.road.w/2-1.1);const tx=r.px+Math.cos(a)*o,tz=r.pz+Math.sin(a)*o;e=Math.atan2(tx-P.x,-(tz-P.z))-S.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));}
g.key.KeyD=e>.04;g.key.KeyA=e<-.04;const front=c.cars.nearbyVehicles?.(P.x+Math.sin(S.yaw)*7,P.z-Math.cos(S.yaw)*7,3.2)?.length;g.key.KeyW=!front;g.key.KeyS=!!front&&S.v>.5;
const t=performance.now();__step(1/60);const m=performance.now()-t;worst=Math.max(worst,m);sum+=m;if(m>12)slow++;const d=Math.hypot(P.x-px,P.z-pz);if(d>3){resets++;continue}dist+=d;const st=Math.abs(S.y-py)-d*.12;if(st>maxStep){maxStep=st;where=[P.x|0,P.z|0]}if(S.air)air++;if(Math.abs(S.v)<.2&&!front){stuck++;for(const m of['buildings','trees','cars'])for(const o of[.45,-.35,.8])if(c[m].collide(P.x+Math.sin(S.yaw)*o,P.z-Math.cos(S.yaw)*o,.4,S.y)){by[m]=(by[m]||0)+1}}types[S.type]=(types[S.type]||0)+1}
return {name,dist:dist|0,maxStep:+maxStep.toFixed(3),where,air,stuck,resets,ms:+(sum/n).toFixed(2),worst:worst|0,slow,by,types,end:[P.x|0,P.z|0]}}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':320,'height':200});g.set_default_timeout(580000);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('http://localhost:5199/?shot=1');g.wait_for_function('window.__ready')
    for c in [['Main west',175,-168,250,'Main'],['Main east',175,-168,70,'Main'],['Gunningsville',-520,1390,340,'Gunningsville'],['West end',-1500,-600,70,None],['Mountain Rd',-900,-1000,290,'Mountain'],['Causeway',-2300,2290,160,None],['Magnetic Hill',-8650,-5430,0,'Magnetic']]: print(g.evaluate(JS,c),flush=True)
