import * as THREE from 'three';
import { loadData } from './core/data.js';
import { createSky } from './core/sky.js';
import { createPost } from './core/post.js';
import { createGame, PLACES } from './core/game.js';
import { LEAN, detect, watch } from './core/lean.js';
import { ChunkStream } from './core/chunks.js';
import { setSight } from './core/sight.js';
import { trim } from './core/trim.js';
import { openWorkshop, terrainHelper } from './core/workshop.js';
const q = new URLSearchParams(location.search), shot = q.has('shot'), num = (k, d) => q.has(k) ? +q.get(k) : d;
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, context: canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: shot }) || undefined, /* no see-through canvas: the soft edges of leaves left holes in it */ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: shot });
renderer.debug.checkShaderErrors = shot || import.meta.env.DEV; // asking every shader for its error log makes the page wait for each one
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .76;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .15, 9000);
const ctx = { THREE, scene, camera, renderer, quality: q.get('q') || (matchMedia('(pointer:coarse)').matches ? 'low' : 'high'), time: { value: 0 }, player: { pos: new THREE.Vector3(num('x', 0), 0, num('z', 0)), heading: 0, speed: 0 }, shot, nobake: q.has('nobake') };
window.__ctx = ctx; detect(ctx.quality === 'low' && !shot);  if (shot && ctx.quality === 'low') LEAN.tier = 1; setSight(ctx, q); ctx.errors = []; openWorkshop(ctx.quality); ctx.terrainHelper = !shot || q.has('threads') ? terrainHelper(ctx.nobake, q.has('threads')) : null; ctx.start = q.has('go') || q.has('demo') ? [num('x', PLACES[0][2]), num('z', PLACES[0][3])] : shot ? null : PLACES[0].slice(2, 4);
let sharp = 1; // render resolution, lowered automatically when frames run long
function size() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(shot ? 1 : Math.min(devicePixelRatio, ctx.quality === 'low' ? 1 : 1.5) * sharp); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size();

const mods = ['terrain', 'buildings', 'trees', 'cars', 'people'], want = q.has('mods') ? q.get('mods').split(',') : mods;
const loaders = { terrain: () => import('./terrain/index.js'), buildings: () => import('./buildings/index.js'), trees: () => import('./trees/index.js'), cars: () => import('./cars/index.js'), people: () => import('./people/index.js') };
const code = {}; if (!shot) for (const m of mods) if (m === 'terrain' || want.includes(m)) (code[m] = loaders[m]()).catch(() => {}); // the program parts come down together with the map, not one after the other
const none = { collide: () => null, update() {}, settle() {} };
const game = ctx.game = createGame(ctx, q);
(async () => {
  ctx.data = await loadData(p => game.progress(p * .5, 'Unfolding the map'));
  ctx.sky = createSky(ctx); const post = ctx.post = createPost(ctx);
  const label = { terrain: 'Laying the streets', buildings: 'Raising the buildings', trees: 'Planting the trees', cars: 'Starting the traffic', people: 'Waking the neighbours' };
  for (const [i, m] of mods.entries()) {
    game.progress(.5 + i * .1, label[m]); await new Promise(r => setTimeout(r, 10));
    if (m !== 'terrain' && !want.includes(m)) { ctx[m] = none; continue; }
    try { const t = performance.now(); ctx[m] = await (await (code[m] || loaders[m]())).create(ctx); console.log(`[${m}] ready in ${(performance.now() - t) | 0} ms`); }
    catch (e) { console.error(`[${m}]`, e); ctx.errors.push(m + ': ' + e.message); ctx[m] = none; }
  }
  if (ctx.terrain._) trim(ctx);
  const step = dt => { ctx.time.value += dt; game.update(dt); for (const m of mods) ctx[m].update(dt); ctx.sky.update(); };
  // After a settle (behind the loading screen) compile every shader in the scene, hidden objects too, so the first time one
  // comes into view doesn't stall a frame. Anything added to the scene later whose materials were never drawn stays off the
  // camera's layer until its shaders have compiled in the background (a few frames), then shows as it was.
  let playing = false; // false while settling: settle compiles everything at the end instead
  const settle = async first => { ctx.first = first === true; const was = playing; playing = false; try { for (const m of ctx.terrainHelper?.live ? [...mods.slice(1), 'terrain'] : mods) { await ctx[m].settle?.(); if (LEAN.tier) await new Promise(r => setTimeout(r, 40)); } if (!shot) await post.compile(scene, camera); } finally { playing = was; ctx.first = false; } };
  if (!shot) {
    const add = THREE.Object3D.prototype.add, PENDING = 31, props = renderer.properties;
    const inScene = o => { for (let p = o; p; p = p.parent) if (p === scene) return true; return false; };
    const fresh = o => { let f = false; o.traverse(c => { const ms = c.material; if (ms) for (const m of Array.isArray(ms) ? ms : [ms]) if (!props.has(m) || !props.get(m).currentProgram) f = true; }); return f; };
    THREE.Object3D.prototype.add = function (...objs) {
      const r = add.apply(this, objs);
      if (playing && inScene(this)) for (const o of objs) if (o && o !== this && o.isObject3D && fresh(o)) {
        const was = []; o.traverse(c => { was.push([c, c.layers.mask]); c.layers.set(PENDING); });
        const show = () => { for (const [c, m] of was) if (c.layers.mask === 1 << PENDING) c.layers.mask = m; };
        post.compile(o, camera, scene).then(show, show);
      }
      return r;
    };
  }
  await game.start(settle); playing = !shot;
  if (shot) {
    // window.__shot({x,z,h,yaw,pitch,fov,t}) : free camera, yaw degrees clockwise from north, h metres above ground
    window.__shot = async o => {
      const c = { x: 0, z: 0, h: 1.7, yaw: 0, pitch: 0, fov: 62, t: 0, ...o }, p = ctx.player.pos; p.set(c.x, 0, c.z); p.y = ctx.terrain.groundAt(c.x, c.z).y; ctx.player.heading = c.yaw * Math.PI / 180;
      game.freeCam(c); await settle(); step(1 / 60); await settle(); for (let i = 0; i < c.t * 30; i++) step(1 / 30);
      if(!c.ride)game.freeCam(c); ctx.sky.update(); post.render(); const t = performance.now(); post.render(); renderer.getContext().finish();
      return { ms: (performance.now() - t) | 0, calls: post.stats.calls, tris: post.stats.triangles, geoms: renderer.info.memory.geometries, tex: renderer.info.memory.textures, errors: ctx.errors };
    };
    window.__step = step; window.__settle = settle; window.__ready = true; return;
  }
  const meter = document.createElement('div'); meter.id = 'fps'; meter.hidden = true; document.body.append(meter); addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.metaKey && !e.ctrlKey) meter.hidden = !meter.hidden; });
  // GPU time per frame, where the browser offers timer queries (Chrome, Edge); otherwise judged from the CPU time below
  const gl = renderer.getContext(), timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'), queries = [];
  let gpuSum = 0, gpuN = 0, cpuSum = 0;
  const gpuEnd = q => { if (q) { gl.endQuery(timer.TIME_ELAPSED_EXT); queries.push(q); }
    while (queries.length && gl.getQueryParameter(queries[0], gl.QUERY_RESULT_AVAILABLE)) { const r = queries.shift(); if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) { gpuSum += gl.getQueryParameter(r, gl.QUERY_RESULT) / 1e6; gpuN++; } gl.deleteQuery(r); } };
  let last = performance.now(), n = 0, sum = 0, good = 0;
  renderer.setAnimationLoop(now => {
    const raw = now - last; last = now; game.menu.poll(); if (game.menu.paused) { if (game.menu.redraw()) post.render(); return; } // paused: the last picture stays up, and these frames don't count below
    const dt = Math.max(.001, Math.min(.05, raw / 1000)), t0 = performance.now(); const idle = ctx.idle = !game.riding; ChunkStream.frame(idle ? 14 : Math.abs(ctx.player.speed) > 8 ? 6 : 4); /* nobody is steering yet: use the time to finish the distance */ step(dt);
    let q = null; if (timer && queries.length < 4) { q = gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT, q); }
    post.render(); if (timer) gpuEnd(q);
    if (raw > 0 && raw < 250) { n++; sum += raw; cpuSum += performance.now() - t0; }
    if (sum > 1500) { const ms = sum / n, cpu = cpuSum / n, gpu = gpuN ? gpuSum / gpuN : null; n = sum = cpuSum = gpuSum = gpuN = 0; good = ms < 17.5 ? good + 1 : 0; const was = sharp;
      // Fewer pixels only help when the GPU holds frames back. When the CPU does (game logic, draw calls), they just blur the picture, so give them back.
      const gpuBound = gpu !== null ? gpu > Math.max(cpu, ms * .6) : cpu < ms * .6;
      if (ms > 24 && gpuBound && sharp <= .56) post.off = true; // last resort: give up the contact shading
      if (ms > 21 && gpuBound && sharp > .55) sharp = Math.max(.55, sharp - .12); else if (sharp < 1 && (good > 6 || (ms > 21 && !gpuBound))) { sharp = Math.min(1, sharp + .08); good = 0; } if (sharp !== was) size();
      meter.textContent = `${Math.round(1000 / ms)} fps, ${Math.round(renderer.getPixelRatio() * 100)}% resolution, ${post.stats.calls} draws, ${(post.stats.triangles / 1e6).toFixed(1)}M triangles, CPU ${cpu.toFixed(1)} ms${gpu !== null ? `, GPU ${gpu.toFixed(1)} ms` : ''}`; }
  });
  canvas.addEventListener('webglcontextlost', () => location.reload()); if (ctx.quality === 'low') watch(ctx); // the phone took its graphics memory back: start again, lighter
  window.__ready = true;
})().catch(e => { console.error(e); game.fail(e); });
