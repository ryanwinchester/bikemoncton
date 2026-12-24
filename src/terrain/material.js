// One ground material for every surface: detail comes from a layered texture, the surface kind from a per-vertex id.
import { LEAN, once } from '../core/lean.js';
import { made } from '../core/workshop.js';
import * as THREE from 'three';
const LAYERS = 9;
export async function loadLayers(renderer) {
  const TS = LEAN.tier ? 512 : 1024;
  let px = await made('ground'); if (!px) { const im = await createImageBitmap(await (await fetch(import.meta.env.BASE_URL + 'terrain/ground.webp')).blob()), cv = document.createElement('canvas'); cv.width = TS; cv.height = TS * LAYERS; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, TS, TS * LAYERS); im.close?.(); px = g.getImageData(0, 0, TS, TS * LAYERS).data; cv.width = cv.height = 1; }
  const t = new THREE.DataArrayTexture(new Uint8Array(px.buffer), TS, TS, LAYERS); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return once(t);
}
// far colours by land cover, linear albedo x 1000: open road building water wood wetland farmland park paved pitch sand residential industrial path rail scrub cemetery
const PAL = [[88, 124, 38], [84, 83, 81], [120, 112, 102], [92, 66, 46], [30, 44, 17], [106, 118, 44], [116, 128, 44], [80, 122, 34], [82, 81, 79], [62, 104, 30], [190, 150, 100], [82, 120, 36], [112, 108, 80], [116, 108, 92], [104, 94, 80], [66, 78, 32], [70, 98, 32]];
export function landTexture(data) { const m = data.meta.landcover, L = data.landcoverGrid, enc = v => Math.round(255 * Math.sqrt(v / 1000)), pal = new Uint32Array(PAL.map(c => (255 << 24 | enc(c[2]) << 16 | enc(c[1]) << 8 | enc(c[0])) >>> 0)), q = LEAN.tier ? 2 : 1, nx = Math.floor(m.nx / q), nz = Math.floor(m.nz / q), o = new Uint32Array(nx * nz); for (let j = 0, i = 0; j < nz; j++) for (let k = 0; k < nx; k++) o[i++] = pal[L[j * q * m.nx + k * q]];
  const t = new THREE.DataTexture(new Uint8Array(o.buffer), nx, nz); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return once(t); }

function noiseTexture() { const N = 256, d = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; d[j * N + i] = (v - Math.floor(v)) * 255.999; } const t = new THREE.DataTexture(d, N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
const HEAD = `
uniform highp sampler2DArray uTex; uniform sampler2D uLand, uN; uniform vec4 uLB;
flat varying vec4 vM; varying vec4 vW; varying vec2 vQ; varying vec3 vWP; varying float vUp;
vec3 gCol; float gR, gUp; vec2 gN; vec2 gdx, gdy;
vec3 tx(float l, float s){ return textureGrad(uTex, vec3(vWP.xz/s,l), gdx/s, gdy/s).rgb; }
vec3 tr(float l, float s){ const mat2 R=mat2(.8,.6,-.6,.8); return textureGrad(uTex, vec3(R*vWP.xz/s,l), R*gdx/s, R*gdy/s).rgb; }
vec2 hash2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(uN,(i+f+.5)/256.,0.).x; } // smooth noise: the picture holds one random number per whole step, the graphics chip blends the four around p
vec3 mixd(float l, float s, float k){ vec3 a=tx(l,s), b=tr(l,s*2.73); return mix(a,b,k); } // two scales hide the repeat
float seal(float x, float w){ float f=max(fwidth(x),.002); return clamp((w-abs(x))/f+.5,0.,1.)*min(1.,2.*w/f); }
float joint(float x, float n, float w){ float f=max(fwidth(x),.0005), j=abs(fract(x/n+.5)-.5)*n; return clamp((w+f-j)/f*.5+.0,0.,1.)*min(1.,2.*w/f)*step(f,n); }
void lay(float w, float l, float s, vec3 dark, vec3 light, float n, float r, float k){ if(w<.004) return; vec3 t=mixd(l,s,k); gCol+=w*mix(dark,light,clamp(t.b*1.7-.35,0.,1.)); gN+=w*n*(t.rg*2.-1.); gR+=w*r; }
void asphalt(vec3 base, float wear, float seed){ vec3 t=mixd(0.,2.5,.35); vec3 w=tx(8.,13.7); float big=vn(vWP.xz*.09+seed), mid=vn(vWP.xz*.6+seed*3.);
  gCol=base*(.62+.76*t.b)*(.86+.28*big)*(.94+.12*mid); gN=(t.rg*2.-1.)*.75; gR=.93;
  float cr=w.r*smoothstep(.95-wear,1.15-wear,big*.6+mid*.4+.35); gCol*=1.-.13*cr; gN*=1.-.3*cr; float tar=w.g*step(.45,wear+big*.35); gCol=mix(gCol,vec3(.030),tar*.55); gR=mix(gR,.62,tar);
  gCol*=1.-.24*w.b*wear; }
const vec3 TONE[10]=vec3[10](vec3(1.),vec3(1.35),vec3(1.95,1.96,1.98),vec3(2.3,2.38,2.4),vec3(2.35,2.02,1.8),vec3(1.25,1.6,1.95),vec3(.42,.36,.33),vec3(1.7,1.72,1.5),vec3(.62,.72,.70),vec3(1.75,1.3,1.3)); // tones a survey gives to paths and pads, core/victoria.js
void surface(){ int m=int(vM.x+.5); gCol=vec3(0); gR=0.; gN=vec2(0); vec2 p=vWP.xz; if((m==1||m==26)&&vQ.y<0.){ vec2 zc=p-vec2(-9317.3,-3216.2); if(dot(zc,zc)<700.) m=abs(dot(zc,vec2(.515,.857)))<4.5+.5*vn(p*1.3)?1:26; } /* where the chip seal of Wintergreen Drive meets the asphalt of Zack Road */ float lod=length(gdx)+length(gdy), big=vn(p*.021), mid=vn(p*.17+7.);
  if(m==0){ vec4 w=vW; float lawn=max(0.,1.-w.x-w.y-w.z-w.w); float k=.25+.5*mid; // break the borders between covers
    float j=(mid-.5)*.5; w.x=clamp(w.x+j*w.x*(1.-w.x)*4.,0.,1.); w.y=clamp(w.y-j*w.y*(1.-w.y)*4.,0.,1.); lawn=clamp(lawn,0.,1.); float s=lawn+w.x+w.y+w.z+w.w; w/=s; lawn/=s;
    float dry=smoothstep(.55,1.,big*.65+mid*.45)*.75, lush=vn(p*.045+31.);
    lay(lawn,2.,2.2,mix(vec3(.034,.058,.014),vec3(.056,.066,.020),dry),mix(vec3(.120,.178,.045),vec3(.185,.185,.066),dry)*(.85+.3*lush),.55,.95,k);
    lay(w.x,3.,3.1,mix(vec3(.032,.046,.012),vec3(.062,.060,.022),dry),mix(vec3(.118,.140,.042),vec3(.215,.180,.078),dry),.75,.96,k);
    if(w.y>.004){ float ms=smoothstep(.50,.66,vn(p*.42+5.)*.6+vn(p*1.7+2.)*.4), lf=smoothstep(.62,.80,vn(p*7.3)*.55+vn(p*17.+4.)*.45)*(1.-smoothstep(.04,.16,lod)); // leaf litter and needles, moss cushions, single pale leaves
      lay(w.y,4.,2.1,mix(vec3(.014,.010,.006),vec3(.012,.018,.005),ms),mix(mix(vec3(.098,.062,.034),vec3(.070,.046,.028),lush),vec3(.052,.080,.018),ms),1.,.97,k); gCol+=w.y*lf*(1.-ms*.7)*vec3(.075,.050,.024); gCol*=1.-w.y*(.12+.24*vn(p*.31+17.)); }
    lay(w.z,5.,3.3,vec3(.085,.062,.042),vec3(.235,.180,.125),.5,.97,k);
    if(w.w>.004){ vec3 t=mixd(5.,4.1,k); float wet=smoothstep(.35,.95,w.w); gCol+=w.w*mix(vec3(.170,.108,.068),vec3(.112,.066,.040),wet)*(.72+.56*t.b); gN+=w.w*(t.rg*2.-1.)*mix(.5,.16,wet); gR+=w.w*mix(.92,.36,wet*(.55+.45*mid)); }
    float bare=lawn*smoothstep(.80,.95,vn(p*.33+3.)*.7+mid*.4); gCol=mix(gCol,vec3(.15,.115,.075)*(.6+.8*tx(5.,2.).b),bare*.55); gCol*=.88+.24*vn(p*.008+2.);
    float wall=smoothstep(.62,.50,gUp); if(wall>0.){ vec2 q=vec2(p.x+p.y,vWP.y); vec3 t=texture(uTex,vec3(q/2.6,1.)).rgb; gCol=mix(gCol,vec3(.31,.30,.275)*(.6+.8*t.b)*(1.-.35*texture(uTex,vec3(q*vec2(1.,.2)/6.,5.)).b)*(1.-.4*joint(q.x,4.,.015)),wall); } }
  else if(m==1||m==2){ float seed=vM.z*.37, fs=-vQ.y, fl=vM.w; bool two=m==1; float age=two?smoothstep(.15,.85,vn(p*.006+11.)):.55+.35*vn(p*.02); vec3 base=mix(vec3(.066,.067,.070),vec3(.122,.121,.119),age);
    if(two&&fl>63.){ // planned Main Street: worn grey, polished wheel paths, sealed joints, patches, oil where cars stand
      float d=vW.x*8., s=vQ.x, ok=1.-step(32.,mod(fl,64.)); asphalt(mix(vec3(.088,.088,.090),vec3(.128,.126,.122),.25+.75*vn(p*.045)),0.,2.);
      float k=exp(-pow((abs(d-1.8)-.78)/.30,2.)), oil=exp(-pow((d-1.8)/.36,2.)), bay=smoothstep(3.45,3.8,d)*smoothstep(3.9,4.8,vW.y*8.); gCol*=1.+.11*k-.12*oil*(.5+vn(p*.7))-.10*bay; gN*=1.-.45*k; gR-=.08*k;
      float ci=floor(s/3.3), h1_=hash2(vec2(ci,sign(vW.z-.5))).x, h2_=hash2(vec2(ci,7.)).y, rr=.10+.22*h2_; float spot=smoothstep(rr,rr*.35,length(vec2((fract(s/3.3)-.5)*3.3-(h1_-.5)*1.6,d-4.7-(h2_-.5)*.9))+.16*(vn(p*7.)-.5)); gCol*=1.-.5*ok*bay*spot*step(.4,h1_);
      float pi_=floor(s/23.), ph=hash2(vec2(pi_,3.)).x, pg=hash2(vec2(pi_,5.)).y; vec2 pq=abs(vec2(s-(pi_+.3+.4*pg)*23.,d-(1.+2.2*ph)))-vec2(.7+1.6*pg,.45+.55*ph); float pe=max(pq.x,pq.y), pin=step(.5,ph)*ok*step(4.,s); gCol*=mix(1.,pg<.6?.74:1.10,pin*smoothstep(.02,-.02,pe)); float tar=pin*seal(pe,.022);
      float ti=floor(s/15.), th=hash2(vec2(ti,11.)).x; tar=max(tar,ok*step(.42,th)*seal(s-(ti+.2+.6*th)*15.-(vn(vec2(d*.8+ti*3.,ti))-.5)*1.5-d*.25*(th-.7),.020)*step(d,2.+6.*hash2(vec2(ti,2.)).y)); tar=max(tar,ok*step(.42,vn(vec2(s*.05,4.)))*seal(d-3.5-(vn(vec2(s*.35,9.))-.5)*.22,.024));
      tar*=.75+.25*vn(p*3.); gCol=mix(gCol,vec3(.034,.034,.036),tar*.85); gR=mix(gR,.66,tar); gN*=1.-.7*tar; }
    else { float mz=p.x<-200.?5.-(p.x+200.)*.45:p.x<200.?-75.-p.x*.2:-120.-(p.x-200.)*.5, near=two?smoothstep(75.,45.,abs(p.y-mz))*step(-330.,p.x)*step(p.x,480.):0.; base=mix(base,mix(vec3(.088,.088,.090),vec3(.128,.126,.122),.25+.75*vn(p*.045)),near); asphalt(base,(.35+.5*age)*(1.-near),2.); }
    if(two){ float hw=vM.y/8., d=hw-fs, L=max(1.,mod(fl,16.)), one=step(16.,mod(fl,32.)), lw=2.*hw/L; float ok=1.-step(32.,fl), q=mod(L,2.)<.5?d/lw:d/lw+.5; float f=fract(q); // tyre tracks polish lighter, oil drips darken lane centres
      float tr2=exp(-pow((abs(f-.5)-.25)*lw/.34,2.)), oil=exp(-pow((f-.5)*lw/.38,2.)); if(L>1.5||one>.5){ gCol*=1.+ok*(.11*tr2-.15*oil*(.6+.8*mid)); gN*=1.-.35*tr2; }
      float seam=smoothstep(.035,.012,abs((f<.5?f:1.-f)*lw+.05*(vn(p*1.3)-.5)))*step(.35,vn(p*.12)); gCol*=1.-.32*ok*seam*step(1.5,L)*smoothstep(.8,1.3,d);
      float gut=smoothstep(.55,.0,fs); gCol=mix(gCol,vec3(.17,.145,.11)*(.55+.9*tx(5.,1.7).b),gut*.42*vn(p*.8+4.)); gCol*=1.-.2*smoothstep(.16,.02,fs); }
    else { gCol=mix(gCol,gCol*vec3(1.08,1.05,1.),.5); if(p.x<-8590.&&p.y<-5330.&&p.x>-8900.){ vec2 h=p-vec2(-8612.,-5350.), hd=vec2(-248.,-381.); float hq=length(h-hd*clamp(dot(h,hd)/dot(hd,hd),0.,1.)); gCol*=mix(vec3(1.),vec3(1.62,1.42,1.32)*(1.-.22*exp(-pow((abs(hq)-.9)/.5,2.))),step(hq,6.)); } if(p.x<-8495.&&p.x>-8680.&&p.y<-5285.&&p.y>-5540.){ float pk=smoothstep(-5404.,-5412.,p.y)*smoothstep(-5534.,-5522.,p.y)*smoothstep(-8548.,-8560.,p.x), lp=smoothstep(-5287.,-5296.,p.y)*(1.-smoothstep(-5404.,-5412.,p.y))*smoothstep(-8497.,-8504.,p.x)*smoothstep(-8652.,-8640.,p.x); gCol*=mix(mix(vec3(1.),vec3(1.38,1.38,1.33),lp),vec3(1.95,1.72,1.5),pk); } } }
  else if(m==3||m==4||m==15){ vec3 t=mixd(1.,2.4,.3); float a=vn(p*.5+3.), b=vn(p*.05); vec3 c=mix(vec3(.30,.29,.268),vec3(.42,.405,.37),.35*a+.65*b); gCol=c*(.6+.8*t.b); gN=(t.rg*2.-1.)*.6; gR=.92;
    if(m==4){ gCol*=.93; float ok=1.-step(32.,vM.w); gCol*=mix(1.,(1.-.72*joint(vQ.x,1.5,.016))*(1.-.6*joint(vQ.y-.02,1.5,.012))*(.90+.2*hash2(vec2(floor(vQ.x/1.5),vM.z)).x),ok); }
    if(m==3){ gCol*=1.-.5*joint(vQ.x,3.,.012); }
    vec3 w=tx(8.,9.1); gCol*=1.-.5*w.r*step(.5,b)-.16*w.b; }
  else if(m==5||m==16){ vec3 t=tx(7.,1.6); float a=vn(p*.4), ho=tx(1.,.9).b; vec3 br=m==5?mix(vec3(.250,.108,.080),vec3(.170,.084,.065),a):mix(vec3(.27,.225,.19),vec3(.22,.20,.185),a); if(m==5){ vec2 bc=floor(p*vec2(5.,10.)); float dk=step(.955,hash2(bc).x)*(1.-smoothstep(.02,.12,lod)); br=mix(br*(.86+.28*hash2(bc+3.).x),vec3(.055,.052,.055),dk); } gCol=br*(.42+1.16*t.b)*(.9+.2*ho); gN=(t.rg*2.-1.)*.8; gR=.9; }
  else if(m==6||m==7||m==19){ float s=m==7?3.4:m==6?1.6:1.1; vec3 t=mixd(6.,s,.4); vec3 c=m==7?vec3(.215,.195,.180):m==6?vec3(.265,.232,.188):vec3(.20,.125,.07); gCol=c*(.28+1.44*t.b)*(.88+.24*mid); gN=(t.rg*2.-1.)*(m==7?1.1:.8); gR=.95; if(m==7) gCol=mix(gCol,gCol*vec3(.78,.66,.56),vn(p*.4)*.6); }
  else if(m==8){ asphalt(vec3(.098,.097,.095),.5,3.); gCol=mix(gCol,vec3(.20,.17,.125),.18*vn(p*1.3)); if(p.x>-8520.&&p.x<-8000.&&p.y<-5368.&&p.y>-5750.) gCol*=mix(vec3(1.45,1.16,1.05),vec3(1.5,1.47,1.4),smoothstep(-8340.,-8280.,p.x)); /* the zoo: old pinkish asphalt in the west, pale grey in the east */ }
  else if(m==9){ lay(1.,2.,2.,vec3(.030,.058,.012),vec3(.085,.150,.030),.5,.95,.3+.3*mid); gCol*=.9+.2*big; }
  else if(m==10){ vec3 t=mixd(5.,3.,.4); gCol=vec3(.29,.150,.088)*(.7+.6*t.b); gN=(t.rg*2.-1.)*.3; gR=.97; }
  else if(m==11||m==12){ vec3 t=tx(0.,1.6); gCol=(m==11?vec3(.045,.115,.070):vec3(.050,.085,.165))*(.8+.4*t.b)*(.93+.14*mid); gN=(t.rg*2.-1.)*.25; gR=.85; }
  else if(m==13){ vec3 t=mixd(5.,2.6,.4); gCol=vec3(.44,.36,.25)*(.72+.56*t.b); gN=(t.rg*2.-1.)*.35; gR=.97; }
  else if(m==14){ float b=vQ.x/.14, j=abs(fract(b)-.5); float h=hash2(vec2(floor(b),3.)).x; gCol=vec3(.23,.185,.135)*(.75+.4*h)*(.8+.4*tx(1.,1.3).b)*(1.-.8*smoothstep(.44,.49,j)); gR=.9; }
  else if(m==23){ vec3 t=mixd(6.,1.5,.4); if(vM.w>.5) gCol=vec3(.40,.225,.17)*(.72+.42*t.b)*(1.-.5*joint(vQ.x,1.8,.012)); else { gCol=mix(vec3(.196,.118,.084),vec3(.258,.166,.122),vn(p*.23))*(.5+.95*t.b)*(.88+.24*mid); float nd=smoothstep(.55,.8,vn(p*2.1)*.5+vn(p*.6+3.)*.5); gCol=mix(gCol,vec3(.135,.085,.05)*(.6+.8*t.b),nd*.35); } gN=(t.rg*2.-1.)*.6; gR=.95; } // crushed red-brown asphalt of the park trails; flag 1 = brick-red concrete walk
  else if(m==17){ vec3 t=mixd(5.,2.7,.4), g=tx(6.,1.4); gCol=vec3(.185,.135,.090)*(.55+.5*t.b+.4*g.b); gN=(t.rg*2.-1.)*.5; gR=.97; }
  else if(m==20){ asphalt(vec3(.215,.182,.166),.3,5.); vec3 t=tx(0.,1.9); gCol=mix(gCol,gCol*vec3(1.06,1.,.96),vn(p*.3)); gCol*=.94+.12*mid; }
  else if(m==21){ vec3 t=mixd(6.,1.25,.45); float tr2=vn(p*vec2(.11,.16)+3.), d2=vn(p*.9); gCol=mix(vec3(.335,.318,.283),vec3(.425,.405,.362),smoothstep(.35,.75,tr2*.7+mid*.3))*(.56+.88*t.b)*(.93+.14*d2); gN=(t.rg*2.-1.)*.55; gR=.96; }
  else if(m==25){ vec3 t=tx(0.,1.1); gCol=vec3(.078,.158,.082)*(.78+.44*t.b)*(.86+.28*mid); gN=(t.rg*2.-1.)*.2; gR=.97; }
  else if(m==26){ float fs=-vQ.y, hw=vM.y/8., s=vQ.x, a=vn(p*.55+3.), b=vn(p*1.7), c2=vn(p*5.3); // Wintergreen Drive: worn chip seal, paler strips along both edges, crumbling into pinkish gravel and grass
    vec3 g0=mix(vec3(.205,.165,.142),vec3(.285,.238,.206),vn(p*.31))*(.34+1.3*mixd(6.,1.5,.4).b); vec2 gn=(mixd(6.,1.5,.4).rg*2.-1.)*.8;
    if(fs>-.02&&fs>.02+.30*smoothstep(.45,.85,b*.6+c2*.4)*step(.25,a)){ float sd=sign((dFdx(vQ.x)*dFdy(vQ.y)-dFdy(vQ.x)*dFdx(vQ.y))*(gdx.x*gdy.y-gdy.x*gdx.y)), D=(hw-fs)*(sd<0.?-1.:1.), d=hw-fs, ed=.80+.34*(a-.5)+.16*(b-.5), in_=smoothstep(ed-.05,ed+.05,fs); vec3 t=mixd(0.,1.25,.4), w=tx(8.,9.7), w2=tr(8.,5.3); float big2=vn(p*.05+9.), wear=.62+.3*big2;
      vec3 mid2=mix(vec3(.160,.137,.125),vec3(.200,.172,.157),.35*a+.65*big2), pale=mix(vec3(.248,.216,.192),vec3(.290,.256,.230),b); float tr3=exp(-pow((abs(d)-1.05)/.36,2.)); mid2*=1.-.26*tr3; // two darker wheel paths each way
      gCol=mix(pale,mid2,in_)*(.60+.80*t.b)*(.92+.16*b); gN=(t.rg*2.-1.)*mix(.55,.95,in_); gR=.95;
      float pi2=floor(s/17.), ph=hash2(vec2(pi2,31.)).x, pg=hash2(vec2(pi2,37.)).y; vec2 pq=abs(vec2(s-(pi2+.3+.4*pg)*17.,D-(ph-.72)*9.))-vec2(.9+2.6*pg,.5+.5*ph); float pe=max(pq.x,pq.y)+.12*(b-.5); gCol*=mix(1.,pg<.55?.72:1.12,step(.45,ph)*in_*smoothstep(.03,-.03,pe)); // patches
      float cr=max(w.r*smoothstep(.30,.72,a*.5+big2*.6),w2.r*smoothstep(.55,.85,b*.4+a*.6)), ti2=floor(s/7.), th2=hash2(vec2(ti2,53.)).x; cr=max(cr,seal(s-(ti2+.2+.6*th2)*7.-(vn(vec2(D*.8+ti2*13.,ti2))-.5)*1.1-(vn(vec2(D*4.3+ti2*7.,ti2+5.))-.5)*.30,.007+.008*th2)*step(.35,th2)*smoothstep(-.1,.5,fs-.25-1.8*fract(th2*7.)*step(.6,fract(th2*13.)))*.85);
      cr=max(cr,seal(fs-ed-.09*(c2-.5),.016)*(.45+.55*a)); cr=max(cr,seal(D-(vn(vec2(s*.4,17.))-.5)*.5-(vn(vec2(s*2.7,23.))-.5)*.16,.010)*step(.4,vn(vec2(s*.05,8.)))); { vec2 k=(p-vec2(-9268.,-2886.4))*vec2(.32,.75); cr=max(cr,smoothstep(1.3,.4,length(k)+.5*(b-.5))*w.r); } /* broken-up patch on Wichita */ gCol*=1.-.50*cr; gN*=1.-.3*cr;
      float cb=smoothstep(.42,.0,fs)*smoothstep(.35,.75,b*.5+c2*.5); gCol=mix(gCol,g0,cb*.8); gCol*=1.-.16*w.b; }
    else { float o=max(0.,vQ.y), lim=.75+1.2*(a*.65+b*.35), gr=smoothstep(lim-.35,lim+.25,o+.35*(c2-.5)), tuft=smoothstep(.62,.80,vn(p*3.1)*.55+vn(p*.9+5.)*.45)*smoothstep(.15,.9,o); gCol=g0; gN=gn; gR=.96; vec3 t=mixd(3.,2.3,.35), gs=mix(vec3(.045,.060,.016),vec3(.165,.180,.060),clamp(t.b*1.7-.35,0.,1.))*(.85+.3*a); float k=max(gr,tuft*.75); gCol=mix(gCol,gs,k); gN=mix(gN,(t.rg*2.-1.)*.6,k); } }
  else if(m==22){ float b=vQ.x/.14, j=abs(fract(b)-.5), h=hash2(vec2(floor(b),3.)).x, w2=fwidth(b); gCol=vec3(.375,.352,.312)*mix(.74+.42*h,.95,smoothstep(.4,1.4,w2))*(.8+.4*tx(1.,1.3).b)*(1.-.58*smoothstep(.44-min(w2,.3),.49,j)*(1.-smoothstep(.5,1.5,w2)*.8)); gR=.9; }
  else if(m==24){ vec3 c=vW.rgb*vW.rgb; float k=vW.a; // colour from the map entry; kinds: concrete, loose stones, artificial turf, asphalt
    if(k<.25){ vec3 t=mixd(1.,2.4,.3), w=tx(8.,9.1); gCol=c*(.66+.68*t.b)*(.92+.16*vn(p*.5+3.))*(1.-.18*w.r-.10*w.b); gN=(t.rg*2.-1.)*.5; gR=.9; } else if(k<.55){ vec3 t=mixd(6.,1.7,.4); gCol=c*(.28+1.44*t.b); gN=(t.rg*2.-1.)*.9; gR=.95; } else if(k<.85){ vec3 t=mixd(2.,1.15,.4); gCol=c*(.62+.62*t.b)*(.95+.10*vn(p*.6)); gN=(t.rg*2.-1.)*.35; gR=.9; } else asphalt(c,.4,5.); }
  else if(m==27){ // woodland trails (core/irishtown.js): vQ.x = metres in from the edge, vW colour and kind: below .5 crushed stone, above it trodden earth; the first decimal says whether leaf litter or grass frays the edge
    vec3 c=vW.rgb*vW.rgb; float k=vW.a, e=vQ.x, hw=vM.y/8., n1=vn(p*1.7+11.), n2=vn(p*6.1+3.), n=n1*.55+n2*.45; bool earth=k>.47; bool grassy=earth?k>.7:k>.2; vec3 t4=mixd(4.,2.1,.4), t3=mixd(3.,2.7,.4);
    float ms=smoothstep(.50,.66,vn(p*.42+5.)*.6+vn(p*1.7+2.)*.4), v4=clamp(t4.b*1.7-.35,0.,1.); vec3 lit=mix(mix(vec3(.014,.010,.006),vec3(.012,.018,.005),ms),mix(mix(vec3(.098,.062,.034),vec3(.070,.046,.028),vn(p*.045+31.)),vec3(.052,.080,.018),ms),v4)*(1.-(.12+.24*vn(p*.31+17.)))*(.88+.24*vn(p*.008+2.)), gr=mix(vec3(.034,.050,.013),vec3(.118,.150,.044),clamp(t3.b*1.7-.35,0.,1.)); vec3 out_=grassy?gr:lit;
    float lf=smoothstep(.60,.78,vn(p*7.3)*.55+vn(p*17.+4.)*.45)*(1.-smoothstep(.04,.16,lod));
    if(earth){ vec3 t=mixd(5.,2.3,.45), g=tx(6.,1.5); float mid2=smoothstep(.0,.42,e); gCol=c*(.50+.62*t.b+.30*g.b)*(.82+.30*mid); gCol=mix(gCol,vec3(.085,.052,.028)*(.5+t4.b),.50*smoothstep(.42,.75,n1)); // needles
      float a=vn(p*.9+21.)*6.28; vec2 rd=vec2(cos(a*.35+.6),sin(a*.35+.6)); float r=abs(fract(dot(p,rd)*.62+vn(p*1.3)*.55)-.5), rt=smoothstep(.055,.02,r)*smoothstep(.50,.62,vn(p*.31+9.))*(1.-smoothstep(.05,.2,lod)); gCol=mix(gCol,vec3(.155,.118,.085)*(.55+.8*t.b),rt*.75); gCol*=1.-.35*smoothstep(.075,.05,r)*smoothstep(.02,.055,r)*smoothstep(.50,.62,vn(p*.31+9.)); // roots across the way
      gN=(t.rg*2.-1.)*.7; gR=.97; float f=smoothstep(.04,.38,e+.34*(n-.62)); gCol=mix(out_,gCol,f); gN=mix((t4.rg*2.-1.)*.9,gN,f); gCol=mix(gCol,vec3(.115,.075,.035)*(.6+.6*t4.b),lf*.8); }
    else { vec3 t=mixd(6.,1.35,.4); float x=hw-e, tr3=exp(-pow((x-.62)/.34,2.)), damp_=smoothstep(.56,.80,vn(p*.13+2.)*.7+mid*.3); gCol=mix(c,c*vec3(.86,.80,.76),smoothstep(.3,.8,vn(p*.33+4.)))*(.36+1.24*t.b)*(.92+.16*mid); gCol*=1.+.13*tr3-.16*damp_; gN=(t.rg*2.-1.)*(.85-.3*tr3); gR=.95; float sh=smoothstep(.75,.15,e); gCol=mix(gCol,gCol*vec3(.74,.68,.60),sh*.6);
      float f=smoothstep(.03,.22,e+.30*(n-.60)); gCol=mix(out_*.95,gCol,f); gN=mix((t4.rg*2.-1.)*.9,gN,f); gCol=mix(gCol,vec3(.125,.082,.038)*(.6+.6*t4.b),lf*(grassy?.3:.85)*smoothstep(1.25,.1,e)); if(grassy&&hw>2.6) gCol=mix(gCol,gr,.55*smoothstep(.55,.72,n1)*smoothstep(.5,.15,x)); } }
  else { vec2 uv=(p-uLB.xy)/uLB.zw; vec3 c=texture2D(uLand,uv+(vec2(vn(p*.3),vn(p*.3+9.))-.5)*1.6/uLB.zw).rgb; c*=c; float o=max(max(-uv.x,uv.x-1.),max(-uv.y,uv.y-1.)); c=mix(c,vec3(.032,.046,.018),smoothstep(0.,.004,o)); gCol=c*(.88+.24*mid)*(.92+.16*vn(p*.8)*(1.-smoothstep(.3,2.,lod)))*(.88+.24*vn(p*.008+2.)); gR=.96; }
  if(vM.w>.5&&vM.w<9.5&&(m==7||m==8||m==9||m==15||m==17||m==19)) gCol*=TONE[int(vM.w+.5)];
}`;
export function groundMaterial(tex, land, meta) {
  const lm = meta.landcover, U = { uN: { value: noiseTexture() }, uTex: { value: tex }, uLand: { value: land }, uLB: { value: new THREE.Vector4(meta.x0, meta.z0, lm.nx * lm.step, lm.nz * lm.step) } }, mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM; attribute vec4 aW; attribute vec2 uv; flat varying vec4 vM; varying vec4 vW; varying vec2 vQ; varying vec3 vWP; varying float vUp;'.replace(' attribute vec2 uv;', '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM; vW=aW; vUp=normal.y; vQ=uv; vWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <map_fragment>', 'gdx=dFdx(vWP.xz); gdy=dFdy(vWP.xz); gUp=vUp; surface(); diffuseColor.rgb=gCol;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(gN.x,0.,gN.y,0.)).xyz*(1.-smoothstep(.02,.35,length(gdx)+length(gdy))));'); };
  return mat;
}
// road paint: colour per vertex, worn away in patches
export function paintMaterial(tex) { const mat = new THREE.MeshStandardMaterial({ roughness: .75, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  mat.onBeforeCompile = s => { s.uniforms.uTex = { value: tex }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM; varying vec4 vC; varying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aM/255.; vWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray uTex; varying vec4 vC; varying vec3 vWP;').replace('#include <map_fragment>', 'vec3 a=texture(uTex,vec3(vWP.xz/2.5,0.)).rgb, c=texture(uTex,vec3(vWP.xz/11.,5.)).rgb, k=texture(uTex,vec3(vWP.xz/13.7,8.)).rgb; float w=vC.a, g=smoothstep(w-.30,w+.12,a.b*.55+c.b*.55); diffuseColor.rgb=vC.rgb*vC.rgb*(.75+.4*a.b); diffuseColor.a=g*.93*(1.-.6*k.r);'); };
  return mat; }
export function waterMaterial(ctx) { const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .07, metalness: 0, ior: 1.24, envMap: ctx.scene.environment, envMapIntensity: .62, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), t = ctx.time;
  mat.onBeforeCompile = s => { s.uniforms.uT = t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM; varying vec2 vD; varying float vCalm; varying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aM.xy/255.; vCalm=aM.z/255.; vWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uT; varying vec2 vD; varying float vCalm; varying vec3 vWP;
vec3 nd(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.); vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5453); float a=h.x,b=h.y-h.x,c=h.z-h.x,d=h.x-h.y-h.z+h.w; return vec3(a+b*u.x+c*u.y+d*u.x*u.y,du*(vec2(b,c)+d*u.yx)); }`)
      .replace('#include <map_fragment>', `float dep=clamp((vD.x*255.-60.)/60.,-1.,3.2); float tide=vD.y; vec2 q=vWP.xz; float sw=nd(q*.012+vec2(uT*.02,0.)).x, st=nd(vec2(q.x*.03+q.y*.05,q.x*.012-q.y*.02)+uT*.01).x;
        vec3 silt=mix(vec3(.150,.088,.050),vec3(.215,.132,.078),sw*.6+st*.4), pond=mix(vec3(.017,.020,.015),vec3(.028,.028,.018),sw); pond=mix(pond,vec3(.040,.028,.020),vCalm); /* the park lake: a brown mirror between its woods */ float tea=step(.55,vCalm)*step(vCalm,.70); if(tea>.5) pond=mix(vec3(.088,.052,.026),mix(vec3(.030,.020,.012),vec3(.040,.029,.019),sw),smoothstep(.0,.75,dep)); /* Irishtown: amber over the bottom, nearly black where it is deep */ diffuseColor.rgb=mix(pond,silt,tide); diffuseColor.a=smoothstep(-.02,.10,dep)*mix(tea>.5?mix(.62,.94,smoothstep(.04,.5,dep)):.90,.97,tide);`)
      .replace('#include <normal_fragment_maps>', `float far=1./(1.+length(vWP-cameraPosition)*.012); vec2 r=nd(q*.55+vec2(uT*.35,uT*.2)).yz*.05+nd(q*mat2(.8,.6,-.6,.8)*1.7-vec2(uT*.6,-uT*.3)).yz*.045+nd(q*5.3+vec2(-uT*.9,uT*1.1)).yz*.028*far; r*=mix(.5,1.,sw)*mix(.55,1.15,far)*(1.-.62*vCalm); normal=normalize((viewMatrix*vec4(-r.x,1.,-r.y,0.)).xyz);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.42,.09,1./(1.+length(vWP-cameraPosition)*.02));')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90*=mix(1.,.34,vD.y); material.specularColor*=mix(1.,.7,vD.y);'); }; // the Petitcodiac is thick with silt: only a pale sheen of sky on it, never a mirror
  return mat; }
