// Forest look and cost. Like shot.mjs, plus per view: layers = foliage fragments per pixel (all: every rasterised layer; front: those not behind the final surface),
// and for views with "bench": trees.update() ms over 300 frames of riding at 8 m/s along yaw.  node tools/trees-forest.mjs OUT '{view}'... [--mods=] [--q=low] [--size=]
import { spawn } from 'node:child_process';
const LOCK = '/tmp/shot.lock';
if (!process.env.LOCKED) { const r = spawn('flock', ['-o', '-w', '6000', LOCK, process.execPath, ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, LOCKED: '1' } }); r.on('exit', c => process.exit(c)); }
else {
  const a = process.argv.slice(2), out = a.shift(), opt = k => (a.find(s => s.startsWith(`--${k}=`)) || '').split('=')[1];
  const views = a.filter(s => s[0] === '{').map(s => JSON.parse(s)), [w, h] = (opt('size') || '960x540').split('x').map(Number), url = opt('url') || 'http://localhost:5199/';
  try { await fetch(url); } catch { spawn('npx', ['vite', '--port', '5199', '--strictPort'], { detached: true, stdio: 'ignore', env: { ...process.env, NO_HMR: '1' } }).unref(); for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 500)); try { await fetch(url); break; } catch {} } }
  const lib = `
window.__layers = () => { const ctx = window.__ctx, { THREE, renderer: R, scene, camera } = ctx, W = R.domElement.width, H = R.domElement.height, rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, colorSpace: THREE.NoColorSpace }), out = {};
  const isT = o => { for (let p = o; p; p = p.parent) if (p.name === 'trees') return true; return /^(plants|grass|furniture|forest)/.test(o.name) || /plant|impostor|forest|street/.test(o.material?.customProgramCacheKey?.() || ''); };
  const all = []; scene.traverse(o => { if (o.isMesh) all.push(o); }); const trees = all.filter(isT), rest = all.filter(o => !isT(o)), pt = R.toneMapping; const cache = window.__cm ||= new Map();
  let calls0; R.setRenderTarget(null); R.render(scene, camera); const c1 = R.info.render.calls, t1 = R.info.render.triangles; const vis = trees.map(o => o.visible); trees.forEach(o => { o.visible = false; }); R.render(scene, camera); out.calls = c1 - R.info.render.calls; out.tris = t1 - R.info.render.triangles; trees.forEach((o, i) => { o.visible = vis[i]; });
  if (window.__parts) { out.parts = {}; for (const [k, f] of [['near', o => o.name === 'plants'], ['under', o => o.name === 'plants-under'], ['roof', o => o.name === 'forest-canopy'], ['grass', o => /^grass/.test(o.name)], ['bill', o => o.material.customProgramCacheKey?.() === 'impostor']]) { trees.forEach((o, i) => { o.visible = vis[i] && f(o); }); rest.forEach(o => o.v = o.visible); rest.forEach(o => { o.visible = false; }); const sh = R.shadowMap.enabled; R.render(scene, camera); const c = R.info.render.calls, t = R.info.render.triangles; R.setRenderTarget(rt); R.autoClear = true; const mats = trees.map(o => o.material); R.setClearColor(0, 0); R.shadowMap.autoUpdate = false; trees.forEach(o => { o.material = cm(o.material, false); }); R.render(scene, camera); trees.forEach((o, i) => { o.material = mats[i]; }); R.shadowMap.autoUpdate = true; const b = new Float32Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, b); let q = 0; for (let i = 0; i < b.length; i += 4) q += b[i]; R.setRenderTarget(null); out.parts[k] = [c, (t / 1000) | 0, +(q / W / H).toFixed(1)]; rest.forEach(o => { o.visible = o.v; }); trees.forEach((o, i) => { o.visible = vis[i]; }); } }
  function cm(m, test) { const k = m.uuid + test; if (cache.has(k)) return cache.get(k); const c = m.clone(), f = m.onBeforeCompile; c.defines = { ...m.defines }; c.onBeforeCompile = (s, r) => { f.call(m, s, r); let q = s.fragmentShader.replace(/discard;/g, ';'); const i = q.lastIndexOf('}'); s.fragmentShader = q.slice(0, i) + ' gl_FragColor=vec4(1.); }'; }; c.customProgramCacheKey = () => m.customProgramCacheKey() + 'cnt'; c.alphaToCoverage = false; c.transparent = true; c.blending = THREE.CustomBlending; c.blendSrc = c.blendDst = THREE.OneFactor; c.blendEquation = THREE.AddEquation; c.depthWrite = false; c.depthTest = test; c.depthFunc = THREE.LessEqualDepth; cache.set(k, c); return c; }
  const sh = R.shadowMap.enabled, bg = scene.background, ac = R.autoClear, buf = new Float32Array(W * H * 4), v2 = rest.map(o => o.visible); R.shadowMap.autoUpdate = false;
  for (const test of [false, true]) { R.setRenderTarget(rt); R.autoClear = true; if (test) R.render(scene, camera); else R.clear(); R.autoClear = false; R.setClearColor(0, 0); R.clear(true, false, false); rest.forEach(o => { o.visible = false; }); const mats = trees.map(o => o.material); trees.forEach(o => { o.material = cm(o.material, test); }); R.render(scene, camera); trees.forEach((o, i) => { o.material = mats[i]; }); rest.forEach((o, i) => { o.visible = v2[i]; }); R.readRenderTargetPixels(rt, 0, 0, W, H, buf); let s = 0, mx = 0; for (let i = 0; i < buf.length; i += 4) { s += buf[i]; if (buf[i] > mx) mx = buf[i]; } out[test ? 'front' : 'all'] = +(s / W / H).toFixed(2); out[test ? 'frontMax' : 'allMax'] = mx; }
  R.autoClear = ac; R.shadowMap.autoUpdate = true; R.setRenderTarget(null); rt.dispose(); return out; };
window.__bench = v => { const ctx = window.__ctx, p = ctx.player.pos, T = [], a = v.yaw * Math.PI / 180, F = ctx.trees.flora, rf = F.refill, rT = []; F.refill = (...q) => { const t = performance.now(); const r = rf(...q); rT.push(performance.now() - t); return r; }; const back = p.clone(), cb = ctx.camera.position.clone();
  const slow = []; ctx.trees.streams.forEach((s, si) => { const bd = s._b ||= s.build; s.build = (a, b) => { const g = bd(a, b); if (!g?.next) return g; let n = 0; return { next() { const t = performance.now(), r = g.next(), d = performance.now() - t; n++; if (d > 4) slow.push(si + '#' + n + (r.done ? 'end' : '') + ':' + d.toFixed(0)); return r; } }; }; });
  for (let i = 0; i < 300; i++) { p.x += Math.sin(a) * 8 / 30; p.z -= Math.cos(a) * 8 / 30; ctx.camera.position.set(p.x, p.y + 1.7, p.z); ctx.time.value += 1 / 30; const t = performance.now(); ctx.trees.update(1 / 30); T.push(performance.now() - t); } F.refill = rf; p.copy(back); ctx.camera.position.copy(cb);
  const st = L => { L.sort((x, y) => x - y); return { n: L.length, mean: +(L.reduce((s, x) => s + x, 0) / L.length).toFixed(2), p95: +(L[(L.length * .95) | 0] || 0).toFixed(2), max: +(L[L.length - 1] || 0).toFixed(1) }; }; return { update: st(T), refill: st(rT), slow: slow.slice(0, 12) }; };
window.__trails = () => { const ctx = window.__ctx, P = ctx.player.pos; let n = 0, bad = []; for (const r of ctx.data.roads) { if (r.tunnel || r.bridge) continue; for (let i = 0; i < r.p.length - 2; i += 2) { const ax = r.p[i], az = r.p[i + 1], dx = r.p[i + 2] - ax, dz = r.p[i + 3] - az, l = Math.hypot(dx, dz); for (let t = 0; t < l; t += 1) { const x = ax + dx * t / l, z = az + dz * t / l; if (Math.abs(x - P.x) > 95 || Math.abs(z - P.z) > 95) continue; n++; const h = ctx.trees.collide(x, z, .35); if (h) bad.push([r.c, x.toFixed(1), z.toFixed(1), h.depth.toFixed(2)].join(' ')); } } } return { points: n, blocked: bad.length, first: bad.slice(0, 4) }; };`;
  const py = `
import sys,json,base64
from playwright.sync_api import sync_playwright
u,w,h,views,out,lib=json.loads(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':w,'height':h}); g.set_default_timeout(600000)
    g.on('console',lambda m:print('  ['+m.type+']',m.text[:1500]) if m.type in('error','warning') or m.text.startswith('[') else None); g.on('pageerror',lambda e:print('  [pageerror]',str(e)[:900]))
    g.goto(u); g.wait_for_function('window.__ready',timeout=600000); g.add_script_tag(content=lib+'window.__parts='+('1' if views[0].get('parts') else '0')+';')
    for i,v in enumerate(views):
        g.evaluate('async v=>{ if(v.js){ const f=new Function("ctx","THREE",v.js); await f(window.__ctx, window.__ctx.THREE);} }',v); r=g.evaluate('v=>window.__shot(v)',v); d=g.evaluate("document.getElementById('view').toDataURL('image/jpeg',.88)")
        f=f'{out}-{i}.jpg'; open(f,'wb').write(base64.b64decode(d.split(',')[1]))
        r.pop('geoms',0); r.pop('tex',0)
        if not v.get('nolayers'): r['trees']=g.evaluate('()=>window.__layers()')
        if v.get('bench'): r['bench']=g.evaluate('v=>window.__bench(v)',v)
        if v.get('trails'): r['trails']=g.evaluate('()=>window.__trails()')
        print(f,json.dumps(r),flush=True)
    b.close()`;
  const v0 = views[0] || {}, u = `${url}?shot=1&x=${v0.x || 0}&z=${v0.z || 0}` + (opt('mods') ? `&mods=${opt('mods')}` : '') + (opt('q') ? `&q=${opt('q')}` : '');
  const r = spawn('python3', ['-c', py, JSON.stringify([u, w, h, views, out, lib])], { stdio: 'inherit' }); r.on('exit', c => process.exit(c));
}
