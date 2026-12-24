// The one building material: textured walls plus procedural windows, doors and shopfronts with real recess, blinds, rooms and sky reflections.
import { LEAN } from '../core/lean.js';
import * as THREE from 'three';
import { TILE } from './textures.js';
const vert = `
attribute vec4 aU, aS, aD, aE, aC, aT;
varying vec2 vU; varying vec3 vW, vNw; flat varying vec2 vWH; flat varying vec4 vS, vD, vE, vC, vT;
`;
const frag = `
precision highp sampler2DArray;
uniform sampler2DArray tex; uniform vec3 sunW; uniform float uFar;
varying vec2 vU; varying vec3 vW, vNw; flat varying vec2 vWH; flat varying vec4 vS, vD, vE, vC, vT;
vec3 gA, gE, gN; float gR, gM, gS;
float h1(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=h1(vec3(i,1.)),b=h1(vec3(i+vec2(1,0),1.)),c=h1(vec3(i+vec2(0,1),1.)),d=h1(vec3(i+vec2(1,1),1.)); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012522878; }
vec3 alb8(vec3 c){ c=lin(c); float l=dot(c,vec3(.3,.6,.1)), hi=max(c.r,max(c.g,c.b)), sa=(hi-min(c.r,min(c.g,c.b)))/(hi+.001); c=mix(vec3(l),c,.86-.24*sa*sa)*(1.-.3*sa*sa); return min(c*(1.5-.62*max(c.r,max(c.g,c.b))),vec3(.86)); }
float box(vec2 p, vec2 h, vec2 a){ vec2 q=clamp((h-abs(p))/a+.5,0.,1.); return q.x*q.y; }
float bar(float d, float w, float a){ return clamp((w*.5-abs(d))/a+.5,0.,1.)*min(1.,w/a); }
vec3 skyc(vec3 r){ float y=max(r.y,0.); vec3 c=mix(vec3(.70,.86,1.02),vec3(.075,.235,.64),1.-pow(1.-y,3.4));
  vec2 q=r.xz/(r.y+.14)*1.5+sunW.xz; float k=smoothstep(.52,.78,vn(q)*.62+vn(q*2.7)*.38); c=mix(c,vec3(1.15,1.13,1.1),k*smoothstep(.02,.25,r.y)*.85);
  float az=atan(r.x,r.z)*7., k1=floor(az*1.3), s=.03+.10*h1(vec3(k1,3.,1.))+.04*vn(vec2(az*5.,8.)); float hh=h1(vec3(k1,1.,2.)); vec3 g=hh<.35?vec3(.05,.065,.035):hh<.6?vec3(.16,.09,.065):hh<.8?vec3(.20,.18,.15):vec3(.10,.10,.105); g*=1.-.5*step(.45,fract(az*9.))*step(.4,fract(r.y*28.))*step(.35,hh); g=mix(g,vec3(.12,.12,.115),smoothstep(.01,-.05,r.y)); return mix(g,c,smoothstep(s-.02,s+.02,r.y)); }
vec3 paintC(float h){ return h<.2?vec3(.45,.05,.04):h<.4?vec3(.03,.06,.14):h<.55?vec3(.78,.77,.73):h<.7?vec3(.05,.16,.10):h<.85?vec3(.16,.07,.03):vec3(.03); }
// glass seen through an opening. p: point on the glass in cell metres, hs: half opening, id: unique per window, room: half room size
void glass(vec2 p, vec2 hs, vec3 id, vec3 vt, vec3 Rw, vec3 tint, float coat, float lit, float shop, float fade, float cover){
  float a=h1(id), b=h1(id+7.1), c=h1(id+13.7); vec3 inner;
  if(fade>.02){ vec3 d=-vt; vec2 rm=shop>.5?vec2(hs.x+.6,1.9):vec2(max(hs.x*1.5,1.6),1.35); float D=shop>.5?7.:3.6; vec2 q=p+vec2((a-.5)*.6,shop>.5?-.1:-.25); vec2 tt=(sign(d.xy)*rm-q)/(d.xy+1e-4*sign(d.xy)+1e-6); float tz=D/max(-d.z,.02), t=min(min(tt.x,tt.y),tz); vec3 hp=vec3(q,0.)+d*t; float dep=-hp.z/D;
    vec3 wc=mix(vec3(.42,.38,.31),vec3(.33,.36,.35),b); vec3 col=wc; if(t==tt.y) col=d.y>0.?vec3(.55):vec3(.16,.10,.06); if(t==tz&&shop>.5){ if(shop>1.5||a<.4) col=mix(vec3(.46,.38,.28),vec3(.34,.36,.36),c)*(.75+.35*step(.5,fract(hp.x*.22+a))); else col=mix(vec3(.20,.15,.11),vec3(.40,.38,.34),h1(vec3(floor(hp.xy*vec2(3.1+2.*b,2.3)),a)))*(.55+.45*step(.16,fract(hp.y*2.3))); col*=mix(vec3(1.1,.95,.75),vec3(1.),c); }
    if(shop<.5&&t==tz&&abs(hp.x-.3)<.5&&abs(hp.y+.1)<.35) col*=.45; inner=col*(shop>.5?mix(.26,.10,dep):mix(.30,.055,sqrt(dep)));
    if(shop>.5){ float ly=step(.86,hp.y/1.9)*step(abs(fract(hp.x*.45)-.5),.09); inner+=ly*.55*(1.-dep*.5); } }
  else inner=vec3(shop>.5?.055:.05);
  vec3 alb=vec3(.012); float bl=0.;
  if(cover>.5){ float top=hs.y-p.y, dr=a<.42?(.25+.75*c)*hs.y*2.:0.; bl=step(top,dr); vec3 bc=mix(vec3(.72,.70,.64),vec3(.55,.52,.46),b); bc*=mix(.9+.12*sin(p.y*150.),1.,1.-fade); if(a>.6){ float s=hs.x*(.45+.4*b); float cu=step(s,abs(p.x)); bl=max(bl,cu); bc=mix(bc,(c<.5?vec3(.68,.64,.56):vec3(.40,.42,.48))*(.86+.16*sin(p.x*60.)*fade),cu); } alb=mix(alb,bc*.62,bl); }
  float sg=pow(max(dot(Rw,sunW),0.),900.)*9.*lit; float fr=.045+.955*pow(1.-clamp(vt.z,0.,1.),5.); fr=mix(fr,max(fr,.42),coat); vec3 rc=skyc(normalize(Rw+(vec3(a,b,c)-.5)*.018)); rc=mix(rc,rc*tint*1.9,coat*.75);
  gA=alb*lit*(1.-fr); gE=inner*mix(vec3(1.),tint,coat)*(1.-bl)*(1.-fr)*(1.-coat*.8)+alb*.10*(1.-lit)+rc*fr+vec3(1.,.93,.8)*sg; gR=1.; gN=vec3(0,0,1);
}
void facade(vec3 T, vec3 B, vec3 N){
  float u=vU.x, v=vU.y, W=vWH.x, H=vWH.y; vec2 aa=vec2(fwidth(u),fwidth(v))*1.1+1e-5; float am=max(aa.x,aa.y);
  int ly=int(vS.x+.5); float win=vS.y, sd=vS.z; vec3 V=normalize(cameraPosition-vW);
  float TS[12]=float[12](${TILE.map(t => t.toFixed(3)).join(',')}); vec2 tuv=vec2(u,v)/TS[ly]+vec2(fract(sd*.137),0.); vec4 tx=texture(tex,vec3(tuv,float(ly)));
  vec3 wall=alb8(vC.rgb), trim=alb8(vT.rgb); if(ly==1||ly==5){ wall=mix(vec3(dot(wall,vec3(.3,.6,.1))),wall,.9)*.95; } // weathered, never bright orange
  float mz=vW.x<-200.?5.-(vW.x+200.)*.45:vW.x<200.?-75.-vW.x*.2:-120.-(vW.x-200.)*.5, ctr=step(abs(vW.x+155.),805.)*step(abs(vW.z-mz),70.)*step(-.5,win); // old Main Street: every front its own shade, uneven bricks, soot and rain marks
  if(ctr>.5){ float q=h1(vec3(sd,4.,9.)), q2=h1(vec3(sd,8.,2.)); wall*=(.86+.30*q)*mix(vec3(1.),vec3(1.06,1.,.92),q2); tx.r=clamp(.5+(tx.r-.5)*(ly==1?1.55:1.2),0.,1.); }
  vec3 base=wall; vec3 mort=ly==1?vec3(.36,.33,.29):wall*.62;
  gM=0.; gE=vec3(0.); gR=ly==6||ly==9?.45:ly==0?.62:.9; gN=vec3((tx.gb*2.-1.)*(ly==5?1.5:1.15),1.); gN.z=sqrt(max(.05,1.-dot(gN.xy,gN.xy)*.8));
  float big=vn(vec2(u*.21+sd,v*.33)+vW.xz*.02), str=vn(vec2(u*1.7+sd*3.,v*.12));
  float gs=vE.z, gh=vE.y*.05;
  if(win>=-.5&&gs>3.5&&gs<4.5&&v<gh) base=trim;
  gA=mix(base*tx.r*2.,mort,tx.a*(ly==1?.85:.8)); gA*=ly==0||ly==7?.92+.1*big+.05*str:.87+.2*big+.06*str; gS=1.;
  if(ctr>.5){ float run=smoothstep(.52,.86,vn(vec2(u*2.7+sd,v*.16)))*.6+smoothstep(.6,.9,vn(vec2(u*7.1+sd*2.,v*.28)))*.4, hi=smoothstep(2.2,.1,H-v); gA*=(1.-.20*run)*(1.-.26*hi)*(1.-.10*smoothstep(.5,.8,vn(vec2(u,v)*.55+sd))); gA=mix(gA,gA*.6+vec3(.10,.095,.085),.35*smoothstep(.78,.95,vn(vec2(u*1.1+sd*5.,v*.8)))*(ly==1?1.:.3)); }
  if(win<-.5){ if(vC.a>.5){ gR=.35; } return; }
  gA*=mix(.80,1.,smoothstep(-.1,.9,v)); // splashed base
  if(v<0.){ float c=texture(tex,vec3(vec2(u,v)/3.,7.)).r; gA=vec3(.33,.32,.30)*c*2.*(.8+.3*big); gN=vec3(0,0,1); return; }
  if(ly==7){ float jv=abs(fract(v/(vD.y*.05)+.02)-.5), ju=abs(fract(u/(vD.x*.05))-.5); float j=max(bar((.5-jv)*vD.y*.05,.03,aa.y),bar((.5-ju)*vD.x*.05,.025,aa.x)); gA*=1.-.45*j; }
  if(win<.5&&gs<.5) return;
  vec3 vt=vec3(dot(V,T),dot(V,B),max(dot(V,N),.03)), st=vec3(dot(sunW,T),dot(sunW,B),dot(sunW,N)); vec3 Rw=reflect(-V,N); float near=1.-smoothstep(.05,.22,am);
  bool ground=(gs>.5&&gs<3.5)&&v<gh; float bay=vD.x*.05, fh=vD.y*.05; vec2 hw=vec2(vD.z,vD.w)*.025; float sill=vE.x*.05; float n=max(1.,floor(W/bay+.5)), cw=W/n, bi=floor(u/cw), fi, vv=v; vec2 p; vec3 id; float mask=vS.w;
  if(ground){
    if(gs>2.5){ float n2=max(1.,floor(W/4.6+.5)); cw=W/n2; bi=floor(u/cw); p=vec2(u-(bi+.5)*cw,v-gh*.5); hw=vec2(min(cw*.5-.35,1.8),gh*.5-.1); float o=box(p,hw,aa), f=box(p,hw+.12,aa); gA=mix(gA,trim*.8,f); float l=bar(fract(v/.55)*.55-.02,.035,aa.y); vec3 dc=mix(vec3(.66,.66,.63),vec3(.45,.46,.47),step(.7,h1(vec3(bi,sd,2.)))); gA=mix(gA,dc*(1.-.4*l)*(.7+.3*smoothstep(0.,.5,hw.y-p.y)),o); if(o>.5) gN=vec3(0,0,1); return; }
    float n2=max(1.,floor(W/3.3+.5)); cw=W/n2; bi=floor(u/cw); id=vec3(bi,sd,91.); float fas=gs<1.5?.95:.25, bulk=gs<1.5?.5:.12, top=gh-fas; p=vec2(u-(bi+.5)*cw,v-(top+bulk)*.5); hw=vec2(cw*.5-(gs<1.5?.17:.06),(top-bulk)*.5);
    float door=step(h1(id),gs<1.5?.42:.3)*step(.5,vE.w); vec3 fc=trim*.85; float pil=clamp((abs(p.x)-hw.x)/aa.x+.5,0.,1.);
    if(v>top){ float e=bar(v-top-.03,.06,aa.y)+bar(v-gh+.04,.08,aa.y); gA=trim*(1.-.35*e); gN=vec3(0,0,1); gR=.55; if(gs>1.5) gA=wall*tx.r*2.; return; }
    gA=mix(fc,gs<1.5?gA:fc,pil); if(v<bulk&&door<.5) { gN=vec3(0,0,1); gA*=.8; if(pil<.5) return; }
    vec2 q=p; if(door>.5){ q.y=v-(top)*.5; hw.y=top*.5; } float dep=gs<1.5?.22:.12; vec2 g=q-vt.xy/vt.z*dep*near; float o=box(q,hw,aa); if(o<.01) return; float ins=step(abs(g.x),hw.x)*step(abs(g.y),hw.y); vec3 A0=gA; vec3 N0=gN;
    if(ins<.5){ gA=mix(A0,fc*.45,o); gN=vec3(0,0,1); return; }
    vec2 sh=g+st.xy/max(st.z,.05)*(dep+(gs<1.5?.25:.0)); float lit=st.z>.0?box(sh,hw,vec2(.03)):0.;
    float m=bar(abs(g.x)-hw.x+.03,.07,aa.x)+bar(abs(g.y)-hw.y+.03,.08,aa.y); if(hw.x>1.) m+=bar(abs(g.x)-hw.x*.36,.05,aa.x); float tr=top-v; m+=bar(tr-.62,.05,aa.y); float dr=0.; if(door>.5){ dr=box(vec2(g.x,0.),vec2(.5,1.),aa); m=mix(m,bar(abs(g.x)-.47,.09,aa.x)+bar(tr-.62,.06,aa.y)+bar(v-.12,.24,aa.y)+bar(v-1.02,.05,aa.y),dr); if(dr<.5&&v<bulk) m=1.; } m=clamp(m,0.,1.);
    glass(vec2(g.x,v-1.9),vec2(hw.x,1.9),id,vt,Rw,vec3(.8,.9,.9),0.,lit,gs<1.5?1.:2.,near,0.); vec3 fr=gs<1.5?mix(vec3(.05),trim,step(.6,h1(id+4.))):vec3(.10,.10,.105); gA=mix(gA,fr*(.45+.55*lit),m); gE*=1.-m; gR=mix(gR,.5,m); gA=mix(A0,gA,o); gE*=o; return; }
  if(gs>.5&&gs<3.5) vv=v-gh; fi=floor(vv/fh); float top=(gs>.5&&gs<3.5?H-gh:H); id=vec3(bi+fi*31.,sd,3.); p=vec2(u-(bi+.5)*cw,vv-fi*fh-sill-hw.y);
  float grp=floor(vC.a*255.+.5); if(grp>79.){ float k=floor(grp/40.), pit=hw.x*2.+(grp-k*40.)*.02, x=p.x/pit+k*.5, b2=clamp(floor(x),0.,k-1.); p.x=(x-b2-.5)*pit; id.x+=b2*.37; } // windows in pairs or threes
  if((fi+1.)*fh>top+.65&&!(sill+hw.y*2.<top-fi*fh-.05)) return; if(fi<0.||vv<0.) return;
  float isdoor=(vE.w<254.5&&fi<.5&&abs(bi-vE.w)<.5)?1.:0.;
  if(isdoor>.5){ p=vec2(u-(bi+.5)*cw,v-1.05); hw=vec2(.47,1.05); float c=box(p,hw+vec2(.13,.12),aa), o=box(p,hw,aa); gA=mix(gA,trim,c); if(o>.01){ vec3 dc=paintC(h1(vec3(sd,5.,5.))); vec2 q=p-vec2(0.,.52); float lite=box(q,vec2(.27,.33),aa), pn=box(p+vec2(0.,.45),vec2(.32,.42),aa)-box(p+vec2(0.,.45),vec2(.28,.38),aa); vec3 A=gA; gN=vec3(0,0,1); float sh=.55+.45*smoothstep(-.02,.12,hw.y-p.y); if(lite>.5){ glass(q,vec2(.27,.33),id,vt,Rw,vec3(1.),0.,.6,0.,near,1.); } else { gA=dc*(1.-.4*pn)*sh; gR=.4; } gA=mix(A,gA,o); gE*=o; } return; }
  if(win<.5) return;
  if(mask>=0.){ float bit=fi*8.+bi; if(bi>7.5||bit>23.5||mod(floor(mask/exp2(bit)),2.)<.5) return; }
  int wt=int(win+.5);
  if(wt==6){ hw.x=cw*.5+.01; } if(wt==7||wt==14){ hw=vec2(cw*.5,fh*.5); p.y=vv-fi*fh-fh*.5; }
  bool house=wt<=4; float cas=house?.11:0., dep=house?.075:wt==7?.03:wt==14?.22:wt==6?.16:wt>=8&&wt<=9||wt==15?.28:.17; dep+=ctr*(house?.06:.09); if(ctr>.5){ float dn=-(p.y+hw.y); gA*=1.-.34*smoothstep(1.5,.05,dn)*step(.02,dn)*smoothstep(hw.x+.16,hw.x-.05,abs(p.x))*(.25+.75*vn(vec2(u*9.,v*.6+sd))); }
  vec2 g=p-vt.xy/vt.z*dep*near; float o, ins;
  if(wt==8||wt==9||wt==15){ float R=wt==8?hw.x*2.4:wt==15?hw.x*1.45:hw.x, yc=hw.y-(wt==8?sqrt(R*R-(R-hw.x)*(R-hw.x)):R); vec2 a=vec2(abs(p.x)+(wt==8?R-hw.x:0.),max(p.y-yc,0.)), b=vec2(abs(g.x)+(wt==8?R-hw.x:0.),max(g.y-yc,0.)); float da=p.y>yc?R-length(a):hw.x-abs(p.x), db=g.y>yc?R-length(b):hw.x-abs(g.x); if(wt==15){ da=min(da,hw.x-abs(p.x)); db=min(db,hw.x-abs(g.x)); } o=clamp(da/am+.5,0.,1.)*clamp((p.y+hw.y)/aa.y+.5,0.,1.); ins=step(0.,db)*step(-hw.y,g.y); float e=clamp((da+.22)/am+.5,0.,1.)*clamp((p.y+hw.y+.18)/aa.y+.5,0.,1.); gA=mix(gA,trim*(.8+.3*tx.r),e*(1.-o)); }
  else { o=box(p,hw,aa); ins=step(abs(g.x),hw.x)*step(abs(g.y),hw.y); }
  if(house){ vec2 cp=p-vec2(0.,-.02); float c=box(cp,hw+vec2(cas,cas+.02),aa), s2=box(cp-vec2(-.03,-.035)*sign(st.z),hw+vec2(cas,cas+.02),aa+.02); gA*=1.-.45*s2*(1.-c)*near; gA=mix(gA,trim*(1.-.25*bar(p.y+hw.y+cas,.03,aa.y)),c); if(c>.5) gN=vec3(0,0,1); }
  else if(wt==5&&(ly==1||ly==5)){ float li=box(p-vec2(0.,hw.y+.14),vec2(hw.x+.16,.14),aa), si=box(p+vec2(0.,hw.y+.07),vec2(hw.x+.1,.07),aa), sh=box(p+vec2(0.,hw.y+.2),vec2(hw.x+.08,.08),aa+.05); gA*=1.-.35*sh*near; gA=mix(gA,trim*(.85+.3*tx.r),max(li,si)); if(max(li,si)>.5) gN=vec3(0,0,1); }
  else if(wt==5||wt==6||wt==13){ float si=box(p+vec2(0.,hw.y+.05),vec2(hw.x,.05),aa), sh=box(p+vec2(0.,hw.y+.28),vec2(hw.x,.2),aa+.1); gA*=(1.-.13*sh)*(1.+.12*si); if(wt==13){ float gr=box(p+vec2(0.,hw.y+.24),vec2(min(hw.x*.45,.5),.13),aa); gA=mix(gA,vec3(.10,.09,.085)*(1.-.4*bar(fract(p.y*22.)-.5,.4,aa.y*22.)),gr); } }
  if(o<.004) return; vec3 A0=gA; vec3 N0=gN;
  if(wt==10||wt==12){ float l=wt==10?bar(fract(p.y/.53)*.53-.02,.03,aa.y):bar(fract(p.y/.12)*.12-.03,.06,aa.y); vec3 c=wt==10?trim:trim*.6; gA=mix(gA,c*(1.-.45*l)*(.62+.38*smoothstep(0.,.35,hw.y-p.y)),o); if(o>.5) gN=vec3(0,0,1); return; }
  if(ins<.5){ gA=mix(A0,(house?trim:(ly==7||ly==0?wall:trim))*(g.y>hw.y?.28:.6),o); gN=vec3(0,0,1); return; }
  vec2 sh=g+st.xy/max(st.z,.05)*(dep+(house?.03:0.)); float lit=st.z>0.?box(sh,hw,vec2(.02)+aa*.5):0.; if(near<.05) lit=st.z>0.?.75:0.;
  float fw=house?.045:.05, m=0.; if(wt<8||wt==13){ m=bar(abs(g.x)-hw.x+fw*.5,wt==6?0.001:fw,aa.x)+bar(abs(g.y)-hw.y+fw*.5,fw,aa.y); }
  float pane=0.;
  if(wt==1){ m+=bar(g.y-.02,.055,aa.y); pane=step(.02,g.y); }
  else if(wt==2){ m+=bar(g.x,.06,aa.x); pane=step(0.,g.x); }
  else if(wt==3){ m+=bar(abs(g.x)-hw.x*.5,.06,aa.x); }
  else if(wt==4){ m+=bar(g.y,.05,aa.y)+bar(abs(g.x)-hw.x*.34,.022,aa.x)+bar(abs(g.y)-hw.y*.5,.022,aa.y); }
  else if(wt==5||wt==13){ if(hw.x>.75) m+=bar(g.x,.05,aa.x); else if(wt==5&&hw.y>.7) m+=bar(g.y-.02,.05,aa.y); }
  else if(wt==6){ float k=max(1.,floor(cw/1.25+.5)); float x=fract((g.x/cw+.5)*k); m+=bar(min(x,1.-x)*cw/k,.05,aa.x); pane=floor((g.x/cw+.5)*k); id.x+=pane*.37; }
  else if(wt==14){ m=bar(abs(g.y)-fh*.5,.05,aa.y); }
  else if(wt==7){ m=bar(abs(g.x)-cw*.5,.07,aa.x)+bar(abs(g.y)-fh*.5,.07,aa.y); }
  else if(wt==15){ float k=max(1.,floor(hw.x*2./1.3+.5)), x=fract((g.x/hw.x*.5+.5)*k); m=bar(min(x,1.-x)*hw.x*2./k,.06,aa.x)+bar(g.y-hw.y*.35,.07,aa.y); }
  else { m=bar(abs(g.x)-hw.x*.4,.03,aa.x)*.8+bar(fract(g.y/.6)*.6-.3,.03,aa.y)*.8; }
  if(wt==5&&hw.y>1.6) m+=bar(fract(g.y/3.7+.5)*3.7-1.85,1.1,aa.y);
  m=clamp(m,0.,1.); vec3 tint=wt==7||wt==14?wall:mix(vec3(.75,.9,.88),wall,.0); float coat=vT.a;
  if((wt==7||wt==14)&&sill>.05&&vv-fi*fh<sill){ glass(g,hw,id,vt,Rw,tint*.8,max(coat,.75),lit,0.,0.,0.); gE*=.75; gA=wall*.45*lit; } // spandrel panel
  else if(wt==8||(wt==9&&coat<.02)){ vec3 sg=.35+.65*vec3(h1(vec3(floor(g*5.),1.)),h1(vec3(floor(g*5.),2.)),1.); glass(g,hw,id,vt,Rw,vec3(1.),0.,lit,0.,0.,0.); gE=gE*.8+sg*vec3(.012,.018,.035); }
  else glass(wt==1&&pane<.5?g+vec2(0.):g,hw,id,vt,Rw,tint,coat,lit,0.,near,(wt==7||wt==9||wt>=14||coat>.6||hw.y>1.6)?0.:1.);
  vec3 fr=house?trim:wt==7?mix(vec3(.06),vec3(.35),step(.92,vC.r)):mix(trim*.35,vec3(.08,.085,.09),.6); gA=mix(gA,fr*(house?.35+.65*lit:.5+.5*lit),m); gE*=1.-m; gR=mix(gR,.5,m);
  if(wt==14){ float e=abs(p.x)-cw*.5, f=bar(e,.34,aa.x); float sd2=smoothstep(.17,.13,abs(e)); gA=mix(gA,trim*(.9+.2*str)*mix(.5,1.,mix(1.,sd2,near)),f); gE*=1.-f; gR=mix(gR,.8,f); } // concrete fins standing on the mullions
  gA=mix(A0,gA,o); gE*=o; gN=o>.5?gN:N0;
}
`;
export function makeMaterial(tex, sunDir) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, shadowSide: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.tex = { value: tex }; s.uniforms.sunW = { value: sunDir }; s.uniforms.uFar = { value: 0 };
    s.vertexShader = vert + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=aU.xy; vWH=aU.zw; vS=aS; vD=aD; vE=aE; vC=aC; vT=aT; vW=(modelMatrix*vec4(position,1.)).xyz; vNw=mat3(modelMatrix)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + frag)
      .replace('#include <color_fragment>', `vec3 Nw=normalize(vNw), dpx=dFdx(vW), dpy=dFdy(vW); vec2 dux=dFdx(vU), duy=dFdy(vU); vec3 Tw=(dpx*duy.y-dpy*dux.y)*sign(dux.x*duy.y-dux.y*duy.x+1e-12); Tw-=Nw*dot(Tw,Nw); float tl=dot(Tw,Tw); Tw=tl>1e-14?Tw/sqrt(tl):normalize(cross(abs(Nw.y)<.9?vec3(0,1,0):vec3(1,0,0),Nw)); vec3 Bw=cross(Nw,Tw); facade(Tw,Bw,Nw); diffuseColor.rgb=max(gA,0.);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(mat3(viewMatrix)*(Tw*gN.x+Bw*gN.y+Nw*gN.z));')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=max(gE,0.);');
  };
  return m;
}
// Sign boards: every sign is one layer of an array texture, drawn on demand.
import { draw } from './signs.js';
export const SW = 512, SH = 64, SLOTS = 192;
export class Signs {
  constructor() {
    const K = this.K = LEAN.tier ? .75 : 1, PW = this.PW = SW * K, PH = this.PH = SH * K; this.wait = new Map(); this.used = new Map(); this.by = []; this.free = []; for (let i = SLOTS - 1; i >= 0; i--) this.free.push(i); const LB = PW * PH * 4, blank = new Uint8Array(LB), t = this.tex = new THREE.DataArrayTexture({ BYTES_PER_ELEMENT: 1, byteLength: LB * SLOTS, length: LB * SLOTS, subarray: a => this.wait.get(a / LB) || blank }, PW, PH, SLOTS); t.addLayerUpdate(0); t.onUpdate = () => this.wait.clear(); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
    const c = document.createElement('canvas'); c.width = PW; c.height = PH; this.g = c.getContext('2d', { willReadFrequently: true });
    this.mat = new THREE.MeshStandardMaterial({ roughness: .5, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, alphaTest: .02, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    this.mat.onBeforeCompile = s => { s.uniforms.stx = { value: t }; s.vertexShader = 'attribute float lay; attribute vec4 tg; varying vec3 vq; varying vec4 vTg;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvq=vec3(uv,lay); vTg=tg;'); s.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray stx; varying vec3 vq; varying vec4 vTg;\n' + s.fragmentShader.replace('#include <color_fragment>', 'vec4 sc=texture(stx,vec3(vq.xy,floor(vq.z+.5))); sc.rgb*=vTg.rgb; diffuseColor*=sc;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=sc.rgb*(.06+vTg.a);'); };
  }
  // o: {text, bg (css or null = cut-out letters), fg, aspect, font, vertical}
  slot(o) {
    const id = JSON.stringify(o), had = this.used.get(id); if (had) { had.n++; return had.l; } // equal signs (the two faces of a board) share a layer
    const l = this.free.pop(); if (l === undefined) return -1; const e = { l, n: 1, id }; this.used.set(id, e); this.by[l] = e; const g = this.g; g.setTransform(this.K, 0, 0, this.K, 0, 0); g.clearRect(0, 0, SW, SH); if (o.D) { g.scale(SW / (SH * o.aspect), 1); draw(g, SH * o.aspect, SH, o.D, o.F, o.mode); return this.keep(l, o.mode === 'soft' ? '#ffffff' : o.D.fg); } if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, SW, SH); }
    const sx = SW / (SH * o.aspect); g.scale(sx, 1); const w = SW / sx; if (o.bg && o.border) { g.strokeStyle = o.border; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, SH - 6); }
    let fs = o.bg ? 40 : 54; g.textAlign = 'center'; g.textBaseline = 'middle'; const F = () => g.font = `${o.weight || 700} ${fs}px ${o.font || 'Arial, Helvetica, sans-serif'}`; F(); while (g.measureText(o.text).width > w * .92 && fs > 9) { fs -= 1.5; F(); }
    if (!o.bg) { g.strokeStyle = o.fg; g.lineWidth = 1; g.strokeText(o.text, w / 2, SH / 2 + 2); } g.fillStyle = o.fg; if (o.stack) { if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, SH); } g.fillStyle = o.fg; const n = o.text.length; g.font = `${o.weight || 700} ${Math.min(46, w / n * .95)}px ${o.font || 'Arial'}`; for (let i = 0; i < n; i++) { g.save(); g.translate((i + .5) * w / n, SH / 2); g.rotate(-Math.PI / 2); g.fillText(o.text[i], 0, 2); g.restore(); } } else g.fillText(o.text, w / 2, SH / 2 + 2);
    return this.keep(l, o.bg ? null : o.fg); }
  keep(l, clear) { const g = this.g, SW = this.PW, SH = this.PH;
    const im = g.getImageData(0, 0, SW, SH).data, k = 0, row = SW * 4, D = new Uint8Array(SW * SH * 4), fg = clear ? cssRGB(clear) : null; for (let y = 0; y < SH; y++) D.set(im.subarray((SH - 1 - y) * row, (SH - y) * row), k + y * row);
    if (fg) for (let i = k; i < k + SW * SH * 4; i += 4) if (D[i + 3] < 255) { D[i] = fg[0]; D[i + 1] = fg[1]; D[i + 2] = fg[2]; } // no dark fringe on cut-out letters
    this.wait.set(l, D); this.tex.addLayerUpdate(l); return l;
  }
  release(l) { const e = this.by[l]; if (e && --e.n === 0) { this.used.delete(e.id); this.by[l] = null; this.free.push(l); } }
  // quads: [{c:[x,y,z] centre, ux,uz: unit along text, nx,nz: outward, w,h, slot}]
  mesh(q) {
    if (!q.length) return null; const held = q.filter(s => !s.dup).map(s => s.slot); q = q.flatMap(s => s.flat || s.text.D || s.text.bg || s.w < .8 ? [s] : [0, 1, 2, 3, 4].map(i => i === 4 ? s : { ...s, tint: [.36, .36, .36], c: [s.c[0] + s.nx * i * .018, s.c[1], s.c[2] + s.nz * i * .018] }).map((v, i) => i === 4 ? { ...v, c: [v.c[0] + v.nx * .074, v.c[1], v.c[2] + v.nz * .074] } : v)); // cut-out letters get returns, so they stand off the wall
    this.tex.needsUpdate = true; const n = q.length, p = new Float32Array(n * 12), no = new Float32Array(n * 12), uv = new Float32Array(n * 8), la = new Float32Array(n * 4), tg = new Float32Array(n * 16), ix = new Uint16Array(n * 6);
    q.forEach((s, i) => { for (let k = 0; k < 4; k++) { const a = k === 0 || k === 3 ? -1 : 1, b = k < 2 ? -1 : 1, j = i * 12 + k * 3; let l = a * s.w / 2, h = b * s.h / 2, U = (a + 1) / 2, Vv = (b + 1) / 2; if (s.vertical) { const t = U; U = 1 - Vv; Vv = t; } p[j] = s.c[0] + s.ux * l; p[j + 1] = s.c[1] + h; p[j + 2] = s.c[2] + s.uz * l; no[j] = s.nx; no[j + 2] = s.nz; uv[i * 8 + k * 2] = U; uv[i * 8 + k * 2 + 1] = Vv; la[i * 4 + k] = s.slot; tg.set(s.tint || [1, 1, 1], i * 16 + k * 4); tg[i * 16 + k * 4 + 3] = s.glow || 0; } ix.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('lay', new THREE.BufferAttribute(la, 1)); g.setAttribute('tg', new THREE.BufferAttribute(tg, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1)); const m = new THREE.Mesh(g, this.mat); m.userData.slots = held; /* one entry per slot() call, for release() */ m.renderOrder = 4; m.receiveShadow = true; return m;
  }
}
function cssRGB(s) { const n = parseInt(s.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
