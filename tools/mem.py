import sys,json,time
from playwright.sync_api import sync_playwright
URL=sys.argv[1]; RIDE=sys.argv[2:]
INIT=r'''
(()=>{const G=WebGL2RenderingContext.prototype,S=window.__gm={tex:0,buf:0,rb:0,peak:0,big:[],n:{}};const tb=new WeakMap(),bb=new WeakMap(),bind={},rbs=new WeakMap();let rbo=null,unit=0;
const bpp=(i)=>({0x8058:4,0x8C43:4,0x1908:4,0x1907:3,0x8051:3,0x8229:1,0x822B:2,0x8D62:2,0x881A:8,0x8814:16,0x822D:2,0x822F:4,0x822E:4,0x8230:8,0x81A5:2,0x81A6:4,0x8CAC:4,0x88F0:4,0x8059:4,0x8C3A:4,0x1903:1,0x1902:4,0x84F9:4,0x8C41:3}[i]||4);
const C=(t,k,v)=>{const o=S[t];S[t]+=v;S.peak=Math.max(S.peak,S.tex+S.buf+S.rb);};
const cmp=i=>i>=0x83F0&&i<=0x83F3||i>=0x9270&&i<=0x9279;
const set=(tex,lvl,face,bytes,desc)=>{if(!tex)return;let m=tb.get(tex);if(!m){m={k:{},t:0};tb.set(tex,m)}const key=face+':'+lvl,old=m.k[key]||0;m.k[key]=bytes;m.t+=bytes-old;C('tex',0,bytes-old);m.desc=desc;m.id=m.id||(S.id=(S.id||0)+1);S.n[m.id]=[m.t,desc,(new Error().stack||'').split('\n').slice(3,9).map(s=>s.trim().replace(/https?:\/\/[^/]+/,'').slice(0,80)).join(' < ')];};
const cur={};const act=G.activeTexture;G.activeTexture=function(u){unit=u;return act.call(this,u)};const bt=G.bindTexture;G.bindTexture=function(t,x){cur[unit+':'+t]=x;return bt.call(this,t,x)};const T=t=>cur[unit+':'+(t>=0x8515&&t<=0x851A?0x8513:t)];
const ti=G.texImage2D;G.texImage2D=function(...a){const r=ti.apply(this,a);let w,h;if(a.length>=9||typeof a[3]==='number'&&a.length>=8){w=a[3];h=a[4]}else{const s=a[a.length-1];w=s.width||s.videoWidth;h=s.height}set(T(a[0]),a[1],a[0],w*h*bpp(a[2]),w+'x'+h+' i'+a[2].toString(16));return r};
const ti3=G.texImage3D;G.texImage3D=function(...a){const r=ti3.apply(this,a);set(T(a[0]),a[1],0,a[3]*a[4]*a[5]*bpp(a[2]),a[3]+'x'+a[4]+'x'+a[5]+' i'+a[2].toString(16));return r};
const ts=G.texStorage2D;G.texStorage2D=function(t,l,i,w,h){let s=0;for(let k=0;k<l;k++)s+=Math.max(1,w>>k)*Math.max(1,h>>k);set(T(t),0,0,s*bpp(i)*(t===0x8513?6:1),w+'x'+h+' L'+l+' i'+i.toString(16));return ts.call(this,t,l,i,w,h)};
const ts3=G.texStorage3D;G.texStorage3D=function(t,l,i,w,h,d){let s=0;for(let k=0;k<l;k++)s+=Math.max(1,w>>k)*Math.max(1,h>>k)*d;set(T(t),0,0,s*bpp(i),w+'x'+h+'x'+d+' L'+l+' i'+i.toString(16));return ts3.call(this,t,l,i,w,h,d)};
const gm=G.generateMipmap;G.generateMipmap=function(t){const x=T(t),m=x&&tb.get(x);if(m&&!m.mip&&!/ L([2-9]|1\d)/.test(m.desc)){m.mip=1;const e=m.t/3;m.t+=e;C('tex',0,e);S.n[m.id][0]=m.t}return gm.call(this,t)};
const dt=G.deleteTexture;G.deleteTexture=function(x){const m=x&&tb.get(x);if(m){C('tex',0,-m.t);delete S.n[m.id];tb.delete(x)}return dt.call(this,x)};
const bub=G.bindBuffer,cb={};G.bindBuffer=function(t,b){cb[t]=b;return bub.call(this,t,b)};const bd=G.bufferData;G.bufferData=function(t,d,...r){const b=cb[t],n=typeof d==='number'?d:(d?d.byteLength:0);if(b){C('buf',0,n-(bb.get(b)||0));bb.set(b,n)}return bd.call(this,t,d,...r)};const db=G.deleteBuffer;G.deleteBuffer=function(b){if(b&&bb.has(b)){C('buf',0,-bb.get(b));bb.delete(b)}return db.call(this,b)};
const brb=G.bindRenderbuffer;G.bindRenderbuffer=function(t,b){rbo=b;return brb.call(this,t,b)};const st=(n,f)=>{const o=G[n];G[n]=function(...a){f(...a);return o.apply(this,a)}};const srb=(b,v)=>{if(!b)return;C('rb',0,v-(rbs.get(b)||0));rbs.set(b,v)};st('renderbufferStorage',(t,i,w,h)=>srb(rbo,w*h*bpp(i)));st('renderbufferStorageMultisample',(t,s,i,w,h)=>srb(rbo,w*h*bpp(i)*Math.max(1,s)));
})();'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=3); c.add_init_script(INIT); g=c.new_page(); g.set_default_timeout(400000)
    g.on('pageerror',lambda e:print('ERR',str(e)[:300])); s=c.new_cdp_session(g); s.send('HeapProfiler.enable')
    M=1048576
    def rep(n,gc=True):
        if gc: s.send('HeapProfiler.collectGarbage')
        h=s.send('Runtime.getHeapUsage'); m=g.evaluate('({t:__gm.tex,b:__gm.buf,r:__gm.rb,p:__gm.peak})')
        js=h['usedSize']/M; bk=h.get('backingStorageSize',0)/M
        print(f"{n:22s} heap {js:6.0f} arrays {bk:6.0f} | tex {m['t']/M:6.0f} buf {m['b']/M:6.0f} rb {m['r']/M:4.0f} gpuPeak {m['p']/M:6.0f} | TOTAL {js+bk+(m['t']+m['b']+m['r'])/M:6.0f} MB",flush=True)
    g.goto(URL,wait_until='commit'); t0=time.time(); pk=0;pb=0
    while time.time()-t0<300:
        try:
            h=s.send('Runtime.getHeapUsage'); 
            if h['usedSize']+h.get('backingStorageSize',0)>pk+pb: pk=h['usedSize'];pb=h.get('backingStorageSize',0)
            if g.evaluate('!!window.__ready'): break
        except Exception as e: pass
        time.sleep(.15)
    print(f'peak while loading: heap {pk/M:.0f} arrays {pb/M:.0f}   load {time.time()-t0:.0f}s'); g.wait_for_timeout(4000); rep('loaded')
    for w in RIDE:
        x,z=w.split(','); g.evaluate(f'(()=>{{const c=__ctx;c.player.pos.x={x};c.player.pos.z={z};if(c.game.state.pos){{c.game.state.pos.x={x};c.game.state.pos.z={z}}}if("x" in c.game.state){{c.game.state.x={x};c.game.state.z={z}}}}})()'); g.wait_for_timeout(9000); print('  at',g.evaluate('[__ctx.player.pos.x|0,__ctx.player.pos.z|0]')); rep(w)
    for r in sorted(g.evaluate('Object.values(__gm.n)'),key=lambda r:-r[0])[:22]: print(f'{r[0]/M:6.1f}MB {r[1]:28s} {r[2][:0]}')
    b.close()
