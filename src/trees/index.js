// Trees, woods, hedges, grass and street furniture.
import * as THREE from 'three';
import { made } from '../core/workshop.js';
import { still } from '../core/still.js';
import { ChunkStream } from '../core/chunks.js';
import { SIGHT } from '../core/sight.js';
import { buildTextures } from './textures.js';
import { U } from './materials.js';
import { createFlora, STRIDE, VARIANTS } from './flora.js';
import { SPECIES } from './species.js';
import { createGeo } from './geo.js';
import { createFurniture } from './furniture.js';
import { createGrass } from './grass.js';
import { surface } from './forest.js';
import { createPlacement, CHUNK, Items } from './placement.js';

export async function create(ctx) {
  const T = [performance.now()], lap = () => T.push(performance.now()), low = ctx.quality === 'low';
  U.uTex.value = buildTextures(ctx.quality, await made('leaves')); lap(); if (low) { U.uD.value.set(22, 4, 100, 12); U.uRange.value.set(420, 600, .3, 1.5); U.uStand.value.set(16, 25, 70, 84); U.uSink.value.set(34, 52); U.uInner.value.set(22, 27); U.uRoof.value.set(180, 260); }
  const flora = createFlora(ctx, await made('plants')); lap(); const geo = createGeo(ctx.data); lap(); const place = createPlacement(ctx, geo); lap(); const furn = createFurniture(ctx, geo, place), grass = createGrass(ctx, geo, place); lap();
  const root = still(new THREE.Group()); root.name = 'trees'; ctx.scene.add(root); const state = { dirty: true, ex: 1e9, ez: 1e9 }, lists = [];
  const freeMesh = o => { for (const m of [o.mesh, o.roof]) if (m) { m.removeFromParent(); m.geometry.dispose(); } state.dirty = true; };
  const woods = new ChunkStream({ size: CHUNK, radius: low ? 560 : 760, *build(a, b) { const o = yield* place.chunk(a, b); o.mesh = yield* flora.impostors(o.bill, o.n + o.inner); o.bill = null; yield; o.roof = o.canopy && surface(o.canopy); o.canopy = null; for (const m of [o.mesh, o.roof]) if (m) root.add(m); o.x = (a + .5) * CHUNK; o.z = (b + .5) * CHUNK; o.traverse = () => {}; state.dirty = true; return o; }, dispose: freeMesh });
  const brush = new ChunkStream({ size: place.LOW, radius: low ? 70 : 110, *build(a, b) { const o = yield* place.lowChunk(a, b); let ls = 0; for (let i = 9; i < o.items.length; i += STRIDE) ls = Math.max(ls, o.items[i]); o.reach = ls * (U.uD.value.z + U.uD.value.w) + 4; o.x = (a + .5) * place.LOW; o.z = (b + .5) * place.LOW; state.dirty = true; return o; }, dispose: () => { state.dirty = true; } });
  const far = new ChunkStream({ size: place.FAR, radius: Math.min(low ? 2600 : 4200, SIGHT.far), *build(a, b) { const { items: it, canopy } = yield* place.farChunk(a, b), mesh = it.length ? yield* flora.impostors(it, it.length / STRIDE, true) : null, roof = surface(canopy); if (mesh) root.add(mesh); if (roof) root.add(roof); return { mesh, roof, x: (a + .5) * place.FAR, z: (b + .5) * place.FAR }; }, dispose: freeMesh });
  const streams = [grass.streams[0], brush, woods, furn.stream, grass.streams[1], grass.streams[2], far]; let extra = null;

  function refresh(force) {
    const e = ctx.camera.position; U.uEye.value.copy(e); U.uTime.value = ctx.time.value; const R = U.uRange.value;
    for (const c of woods.live.values()) { const o = c.o, d = Math.max(0, Math.hypot(Math.max(0, Math.abs(o.x - e.x) - CHUNK / 2), Math.max(0, Math.abs(o.z - e.z) - CHUNK / 2))); if (o.roof) { o.roof.visible = d < U.uRoof.value.y; o.roof.userData.slope.visible = d < U.uSink.value.y + 3; } if (!o.mesh) continue; const t = Math.min(1, Math.max(0, (d - 130) / 390)), den = 1 - (1 - R.z) * t * t * (3 - 2 * t) + .07; o.mesh.geometry.instanceCount = d < U.uStand.value.w ? o.mesh.userData.n : Math.min(o.mesh.userData.n, o.fixed + Math.ceil((o.n - o.fixed) * den)); o.mesh.visible = d < R.y; }
    for (const c of far.live.values()) { const o = c.o; const d = Math.hypot(Math.abs(o.x - e.x) + place.FAR / 2, Math.abs(o.z - e.z) + place.FAR / 2); if (o.mesh) o.mesh.visible = d > R.x; if (o.roof) o.roof.visible = d > U.uRoof.value.x; }
    if (!force && !state.dirty && Math.hypot(e.x - state.ex, e.z - state.ez) < 2.5) return; state.dirty = false; state.ex = e.x; state.ez = e.z; lists.length = 0; const reach = U.uD.value.z * 1.2 + 20, inn = U.uInner.value.y + 4, gap = (o, s) => Math.hypot(Math.max(0, Math.abs(o.x - e.x) - s / 2), Math.max(0, Math.abs(o.z - e.z) - s / 2));
    for (const c of woods.live.values()) if (Math.abs(c.o.x - e.x) < CHUNK / 2 + reach && Math.abs(c.o.z - e.z) < CHUNK / 2 + reach) lists.push(gap(c.o, CHUNK) < inn ? c.o.items : c.o.outer); for (const c of brush.live.values()) if (gap(c.o, place.LOW) < c.o.reach) lists.push(c.o.items); if (extra) lists.push(extra); flora.refill(lists, e.x, e.z);
  }
  // trunks and hedges stop the rider. Cells are indexed the first time someone comes near.
  const hit = { nx: 0, nz: 0, depth: 0 }, G = 4;
  const index = o => { const m = new Map(), t = o.trunks || o.solid; for (let i = 0; i < t.length; i += 4) { const k = Math.floor(t[i] / G) * 100003 + Math.floor(t[i + 1] / G); let l = m.get(k); if (!l) m.set(k, l = []); l.push(i); } return m; };
  function test(o, x, z, r, best) { if (!o) return best; const c = o.cell || (o.cell = index(o)), t = o.trunks || o.solid, a = Math.floor(x / G), b = Math.floor(z / G); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const l = c.get(i * 100003 + j); if (l) for (const k of l) { const dx = x - t[k], dz = z - t[k + 1], q = r + t[k + 2], d2 = dx * dx + dz * dz; if (d2 >= q * q) continue; const d = Math.sqrt(d2) || .001, dep = q - d; if (dep > best) { best = dep; hit.nx = dx / d; hit.nz = dz / d; hit.depth = dep; } } } return best; }
  const cellOf = (s, x, z) => s.live.get(s.key(Math.floor(x / s.size), Math.floor(z / s.size)))?.o;
  function collide(x, z, r) { let b = 0; for (let k = 0; k < 4; k++) { const X = x + (k & 1 ? 2 : -2), Z = z + (k & 2 ? 2 : -2); b = test(cellOf(woods, X, Z), x, z, r, b); b = test(cellOf(brush, X, Z), x, z, r, b); b = test(cellOf(furn.stream, X, Z), x, z, r, b); } return b > 0 ? hit : null; }
  lap(); console.log('[trees] textures, flora, geo, placement ms:', T.slice(1).map((t, i) => (t - T[i]) | 0).join(' '), 'verts');
  return { collide, geo, place, flora, furn, streams, U,
    // a labelled row of every species, for looking at them (tools/trees-shot.mjs)
    specimens(x, z, step = 16, only) { const it = new Items(); let k = 0; for (const s of Object.values(SPECIES)) if (!only || only.includes(s.name)) { const X = x + k++ * step; it.push(X, ctx.terrain.heightAt(X, z), z, 1, .6, s.first, s.tint, 1); } extra = it.done(); state.dirty = true; woods.radius = brush.radius = far.radius = furn.stream.radius = -1e4; for (const s of streams) for (const [k, c] of s.live) s.drop(k, c); },
    update() { const p = ctx.player.pos; let left = ctx.idle ? 8 : 2.2; for (const s of streams) { const t = performance.now(); s.update(p.x, p.z, Math.max(.2, left)); left -= performance.now() - t; } refresh(); furn.refresh(); grass.refresh(); },
    settle() { const p = ctx.player.pos; for (const s of streams) if (!(ctx.first && s === far)) s.settle(p.x, p.z); refresh(true); furn.refresh(true); grass.refresh(true); } };
}
