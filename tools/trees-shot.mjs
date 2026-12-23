// Like shot.mjs, plus "js" in a view: code run first with ctx, e.g. ctx.trees.specimens(0,0).
//   node tools/shot.mjs OUTPREFIX '{"x":0,"z":0,"yaw":90,"h":1.7,"pitch":-5}' ['{...}' ...] [--mods=terrain,trees] [--size=960x540]
// yaw = degrees clockwise from north. h = metres above ground. t = seconds of simulation first. Several views in one run is far cheaper than several runs.
import { execSync, spawn } from 'node:child_process'; import fs from 'node:fs';
const LOCK = '/tmp/shot.lock';
if (!process.env.LOCKED) { const r = spawn('flock', ['-o', '-w', '6000', LOCK, process.execPath, ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, LOCKED: '1' } }); r.on('exit', c => process.exit(c)); }
else {
  const a = process.argv.slice(2), out = a.shift(), opt = k => (a.find(s => s.startsWith(`--${k}=`)) || '').split('=')[1];
  const views = a.filter(s => s[0] === '{').map(s => JSON.parse(s)), [w, h] = (opt('size') || '960x540').split('x').map(Number), url = 'http://localhost:5199/';
  try { await fetch(url); } catch { spawn('npx', ['vite', '--port', '5199', '--strictPort'], { detached: true, stdio: 'ignore', env: { ...process.env, NO_HMR: '1' } }).unref(); for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 500)); try { await fetch(url); break; } catch {} } }
  const py = `
import sys,json,base64
from playwright.sync_api import sync_playwright
u,w,h,views,out=json.loads(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':w,'height':h}); g.set_default_timeout(600000)
    g.on('console',lambda m:print('  ['+m.type+']',m.text[:600]) if m.type in('error','warning') or m.text.startswith('[') else None); g.on('pageerror',lambda e:print('  [pageerror]',str(e)[:900]))
    g.goto(u); g.wait_for_function('window.__ready',timeout=600000)
    for i,v in enumerate(views):
        g.evaluate('async v=>{ if(v.js){ const f=new Function("ctx","THREE",v.js); await f(window.__ctx, window.__ctx.THREE);} }',v); r=g.evaluate('v=>window.__shot(v)',v); d=g.evaluate("document.getElementById('view').toDataURL('image/jpeg',.88)")
        f=f'{out}-{i}.jpg'; open(f,'wb').write(base64.b64decode(d.split(',')[1])); print(f,json.dumps(r))
    b.close()`;
  const v0 = views[0] || {}, u = `${url}?shot=1&x=${v0.x || 0}&z=${v0.z || 0}` + (opt('mods') ? `&mods=${opt('mods')}` : '') + (opt('q') ? `&q=${opt('q')}` : '');
  const r = spawn('python3', ['-c', py, JSON.stringify([u, w, h, views, out])], { stdio: 'inherit' }); r.on('exit', c => process.exit(c));
}
