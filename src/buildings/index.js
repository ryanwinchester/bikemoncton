// Every building in greater Moncton: ~40,000 footprints streamed in three rings (skyline, solid buildings, close-up detail) plus hand-made landmarks.
import { LEAN, sealed } from '../core/lean.js';
import * as THREE from 'three';
import { made } from '../core/workshop.js';
import { still } from '../core/still.js';
import { ChunkStream } from '../core/chunks.js';
import { Buf, edges, inside } from './geom.js';
import { wallTextures } from './textures.js';
import { makeMaterial, Signs } from './material.js';
import { City, LAND } from './plan.js';
import { shell, detail, setSun, place, settleAt } from './emit.js';
import { OB, objects, graves } from './objects.js';
import { LANDMARKS } from './landmarks.js';
import { ROUND } from './landmarks-northwest.js';
import { createStorefronts } from './storefront.js';
import { loadSigns } from './signs.js';

const TALL = /Tower|Cathedral|Hospital|Place|Château|Chateau|water tower/i; // seen from afar
export async function create(ctx) {
  const signsReady = loadSigns(), { data, scene, renderer } = ctx, low = ctx.quality === 'low', group = still(new THREE.Group()); scene.add(group); group.name = 'buildings';
  const tex = await wallTextures(Math.min(low ? 4 : 8, renderer.capabilities.getMaxAnisotropy()), await made('walls')), mat = makeMaterial(tex, ctx.sunDir), signs = new Signs();
  const survey = await fetch(import.meta.env.BASE_URL + 'buildings/survey.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
  for (const m of LANDMARKS) for (const id of m.ids) LAND.add(id);
  const city = new City(data, survey, ctx.terrain.driveways), n = data.buildings.length, hAt = (x, z) => ctx.terrain.heightAt(x, z);
  const obj = objects(survey.objects), put = (B, o, S) => OB[o.k]?.(B, o, hAt(o.x, o.z), S, hAt);
  const yard = (a, b) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (city.use((a + (i + .5) / 5) * 125, (b + (j + .5) / 5) * 125) === 'cemetery') return true; return false; };
  const cell = (size) => { const m = new Map(); for (let i = 0; i < n; i++) { const k = Math.floor(city.cx[i] / size) + ',' + Math.floor(city.cz[i] / size); let c = m.get(k); if (!c) m.set(k, c = []); c.push(i); } return m; }, big = cell(500), small = cell(125);
  const plan = i => { const p = city.plan(i); if (!p.done) { p.done = 1; const h = data.buildings[i].h; if (h && p.E) { p.raw = h; p.holes = h.map(q => edges(q, true)); } if (floors && p.fy === undefined && floors[i * 3] > -32768) settleAt(p, floors[i * 3] / 100, floors[i * 3 + 1] / 100, floors[i * 3 + 2] / 100); } return p; };
  let floors = null; { const u = ctx.terrain.floors; if (u && u.length === n * 6) { // floor levels worked out ahead of time, see terrain/baked.js
    const o = new Int16Array(n * 3); for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const v = u[k * n * 2 + i] | u[k * n * 2 + n + i] << 8; o[i * 3 + k] = k ? v + o[i * 3] : v + (i ? o[i * 3 - 3] : 0); }
    let bad = 0; for (let k = 0; k < 24; k++) { const i = (k * .6180339 % 1) * n | 0, p = plan(i); if (p.kind === 'none' || p.kind === 'landmark' || p.fy !== undefined) continue; place(p, hAt); if (Math.abs(p.lo + .6 - o[i * 3] / 100) > .03 || Math.abs(p.gf - o[i * 3 + 2] / 100) > .03) bad++; }
    if (bad) console.warn(`[buildings] floors.binz is out of date (${bad} of 24): run tools/bake.py`); else floors = o; } }
  await signsReady; setSun(ctx.sunDir, low); const parts = new Map(data.parts.map(p => [p.id, p])), landmarkT = (B, S) => ({ B, S, hAt, city, data, get: id => { const p = parts.get(id) || data.buildings[city.byId.get(id)]; const E = edges(p.p); E.raw = p; return E; } });
  const shops = createStorefronts(ctx, { mat, tex, city, group, landmarks: LANDMARKS, shell, plan, landmarkT });
  const bufP = new Buf(4096), bufF = new Buf(32768), bufM = new Buf(90000), bufN = new Buf(32768), tmp = new Buf(4096); // reused, so streaming never reallocates
  const far = new ChunkStream({ size: 500, radius: LEAN.tier > 1 ? 1400 : low ? 2200 : 3900, parent: group, *build(a, b) { const L = big.get(a + ',' + b); if (!L) return null; const B = bufF.reset(); for (let k = 0; k < L.length; k++) { shell(B, plan(L[k]), hAt, true); if (k % 3 === 2) yield; } const m = B.build(mat); if (m) { m.castShadow = false; m.userData.key = a + ',' + b; if (mid.live.get(m.userData.key)?.o?.userData.shown) m.visible = false; } return m; } });
  // solid buildings: each 500 m block arrives as a few meshes, shown one per frame so a block never uploads in one go; then its skyline version is hidden
  const show = [], reveal = all => { while (show.length) { const o = show[0], c = o.children.find(m => !m.visible); if (c) { c.visible = true; if (!all) return; } else { show.shift(); const f = far.live.get(o.userData.key); if (f?.o) f.o.visible = false; o.userData.shown = true; } } };
  const mid = new ChunkStream({ size: 500, radius: LEAN.tier > 1 ? 280 : low ? 360 : 620, parent: group, dispose(o) { const k = show.indexOf(o); if (k >= 0) show.splice(k, 1); shops.outer.drop(o.userData.key); for (const m of o.children) m.geometry.dispose(); const f = far.live.get(o.userData.key); if (f?.o) f.o.visible = true; }, *build(a, b) { const L = big.get(a + ',' + b) || [], ol = obj.get('b' + a + ',' + b); if (!L.length && !ol) return null; const g = new THREE.Group(); const B = bufM.reset(); B.front = shops.outer.front; shops.outer.begin(); bufP.reset(); const flush = () => { const m = B.build(mat); if (m) { m.visible = false; g.add(m); } B.reset(); }; L.sort((p, q) => (city.cx[p] - city.cx[q]) + (city.cz[p] > (b + .5) * 500 ? 1e4 : 0) - (city.cz[q] > (b + .5) * 500 ? 1e4 : 0)); for (let k = 0; k < L.length; k++) { const pl = plan(L[k]); shops.outer.at(L[k], pl); shell(B, pl, hAt, false); if (B.nv > 60000) flush(); if (k % 2) yield; } for (const o of ol || []) { put(B, o, null); yield; } if (low) { B.front = null; shops.outer.end(a + ',' + b, B); } flush(); if (!low) { const m = shops.outer.end(a + ',' + b, bufP); if (m) { m.visible = false; g.add(m); } } g.userData.key = a + ',' + b; show.push(g); return g; } });
  const near = new ChunkStream({ size: 125, radius: low ? 112 : 250, parent: group, dispose(o) { o.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.userData.slots) for (const s of c.userData.slots) signs.release(s); }); }, *build(a, b) { const L = small.get(a + ',' + b) || [], ol = obj.get('s' + a + ',' + b); const cem = yard(a, b); if (!L.length && !ol && !cem) return null; const B = bufN.reset(), S = [], g = new THREE.Group();
    for (let k = 0; k < L.length; k++) { const p = plan(L[k]); if (p.kind === 'house' && p.doorU === undefined) { tmp.reset(); shell(tmp, p, hAt, false); } if (p.kind === 'big' && !p.ent) { tmp.reset(); shell(tmp, p, hAt, false); } detail(B, p, hAt, S, shops.front2); yield; }
    if (cem) { graves(B, a * 125, b * 125, city, hAt, ctx.terrain.groundAt); yield; }
    for (const o of ol || []) { tmp.reset(); put(tmp, o, S); }
    const Q = [], seen = new Map(); for (const s of S) { const k = s.text.D && s.text.D.key + s.text.mode + s.text.aspect; s.slot = k && seen.has(k) ? (s.dup = 1, seen.get(k)) : signs.slot(s.text); if (k) seen.set(k, s.slot); if (s.slot >= 0) Q.push(s); if (!(Q.length & 3)) yield; } const m = B.build(mat); if (m) g.add(m); const q = signs.mesh(Q); if (q) g.add(q); return g; } });
  // landmarks: built once, nearest first, always visible
  const P = ctx.player.pos, lm = LANDMARKS.map(m => ({ m, d: 0, o: null, tall: TALL.test(m.name) || m.ids.some(id => { const b = data.buildings[city.byId.get(id)], t = b && b.t; return t && (parseFloat(t.height) > 20 || +t['building:levels'] > 6); }) })); let lj = null; const LR = LEAN.tier > 1 ? 650 : low ? 1000 : 3000;
  const thin = () => { for (const l of lm) if (!l.tall && l.o && (l.m.x - P.x) ** 2 + (l.m.z - P.z) ** 2 > (LR * 1.35) ** 2) { l.o.removeFromParent(); l.far?.dispose(); l.near?.dispose(); l.o.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.userData.slots) for (const s of c.userData.slots) signs.release(s); }); l.o = l.q = null; } }; // only the landmarks around the rider are kept (as far as other solid buildings are drawn), and the tall ones
  function* landmark(l) { const B = new Buf(16384), S = [], g = new THREE.Group(), T = landmarkT(B, S); B.front = shops.hook(l.m); const r = l.m.build(T); if (r && r.next) while (!r.next().done) yield; const m = B.build(mat); if (m) { g.add(m); l.m0 = m; l.near = m.geometry; l.far = m.userData.far = null; l.src = m.geometry.index.array && m.geometry.attributes.position.array ? [m.geometry.attributes.position.array, m.geometry.index.array] : null; } yield; if (l.src) { l.far = lite(l.near, ...l.src); l.src = null; } group.add(g); l.o = g; l.S = S; l.q = null; }
  // Beyond a kilometre a glazing bar or a railing is far thinner than a pixel: from there a landmark is drawn without the triangles nobody can see
  const lite = (g, p, I) => { const out = []; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, x = (p[a] - p[b]) ** 2 + (p[a + 1] - p[b + 1]) ** 2 + (p[a + 2] - p[b + 2]) ** 2, y = (p[c] - p[b]) ** 2 + (p[c + 1] - p[b + 1]) ** 2 + (p[c + 2] - p[b + 2]) ** 2, z = (p[a] - p[c]) ** 2 + (p[a + 1] - p[c + 1]) ** 2 + (p[a + 2] - p[c + 2]) ** 2, m = Math.max(x, y, z), k = x + z - y, h2 = (4 * x * z - k * k) / 4 / m; if (m > .5 && h2 > .0144) out.push(I[i], I[i + 1], I[i + 2]); } if (out.length > I.length * .85) return null; const f = new THREE.BufferGeometry(); for (const k in g.attributes) f.setAttribute(k, g.attributes[k]); f.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1)); f.boundingSphere = g.boundingSphere; return sealed(f); };
  const coarse = () => { for (const l of lm) if (l.o && l.far) { const s = l.near.boundingSphere, e = ctx.camera.position, d = Math.hypot(s.center.x - e.x, s.center.z - e.z) - s.radius; l.m0.geometry = d > 1100 ? l.far : d < 1000 ? l.near : l.m0.geometry; } };
  // names on landmarks are not legible beyond 600 m, and the sign boards of all landmarks together are more than there are layers: letter only those nearby and give the layers back
  const letter = l => { const Q = []; for (const s of l.S) { s.slot = signs.slot(s.text); if (s.slot >= 0) Q.push(s); } const q = signs.mesh(Q); if (q) l.o.add(q); l.q = q; }, unletter = l => { l.q.removeFromParent(); l.q.geometry.dispose(); for (const s of l.q.userData.slots) signs.release(s); l.q = null; };
  const lettering = all => { for (const l of lm) if (l.o && l.S?.length) { const d = (l.m.x - P.x) ** 2 + (l.m.z - P.z) ** 2; if (l.q) { if (d > 490000) unletter(l); else l.q.visible = d < 360000; } } for (const l of lm) if (l.o && l.S?.length && !l.q && (l.m.x - P.x) ** 2 + (l.m.z - P.z) ** 2 < 360000) { letter(l); if (!all) return; } };
  function landmarks(budget, reach = 1e9) { const t0 = performance.now(); for (;;) { if (!lj) { let best = null, bd = 1e12; for (const l of lm) if (!l.o && !l.bad) { const d = (l.m.x - ctx.player.pos.x) ** 2 + (l.m.z - ctx.player.pos.z) ** 2; if (d < bd && d < reach * reach && (l.tall || d < LR * LR)) { bd = d; best = l; } } if (!best) return true; lj = { l: best, g: landmark(best) }; } try { if (lj.g.next().done) lj = null; } catch (e) { console.error('[buildings] landmark', lj.l.m.name, e); lj.l.bad = 1; lj = null; } if (performance.now() - t0 > budget) return false; } }
  signs.ready = true;
  const hit = { nx: 0, nz: 0, depth: 0 };
  function collide(x, z, r, y) { // push a circle out of walls
    let found = null, bd = 0; const G = city.grid; for (let a = Math.floor((x - r) / 40); a <= Math.floor((x + r) / 40); a++) for (let b = Math.floor((z - r) / 40); b <= Math.floor((z + r) / 40); b++) { const g = G.get(a * 100003 + b); if (g) for (let q = 0; q < g.length; q++) {
      const i = g[q], k = i * 4, X = city.box; if (x < X[k] - r || z < X[k + 1] - r || x > X[k + 2] + r || z > X[k + 3] + r) continue; const bl = data.buildings[i], t = bl.t; if (t.building === 'roof' || +t.layer < 0) continue; const pl = city.info[i]; if (pl && (pl.kind === 'canopy' || pl.kind === 'none')) continue; if (y !== undefined && pl && pl.fy !== undefined && y > pl.fy + (pl.H || 6)) continue;
      const p = bl.p, m = p.length; let d2 = 1e9, qx = 0, qz = 0; for (let v = 0; v < m; v += 2) { const w = (v + 2) % m, dx = p[w] - p[v], dz = p[w + 1] - p[v + 1]; let s = ((x - p[v]) * dx + (z - p[v + 1]) * dz) / (dx * dx + dz * dz || 1); s = s < 0 ? 0 : s > 1 ? 1 : s; const ex = p[v] + dx * s, ez = p[v + 1] + dz * s, e = (ex - x) ** 2 + (ez - z) ** 2; if (e < d2) { d2 = e; qx = ex; qz = ez; } }
      const ins = inside(p, x, z), d = Math.sqrt(d2) || 1e-4; if (!ins && d >= r) continue; const dep = ins ? d + r : r - d; if (dep > bd) { bd = dep; const s = ins ? 1 : -1; hit.nx = s * (qx - x) / d; hit.nz = s * (qz - z) / d; hit.depth = dep; found = hit; } } }
    for (const b of ROUND) { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1e-4, k = r + b.r - d; if (k > 0 && k > bd) { bd = k; hit.nx = dx / d; hit.nz = dz / d; hit.depth = k; found = hit; } } // round structures that are not footprints
    for (const b of shops.boards) { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1e-4; if (d < r + .3 && r + .3 - d > bd) { bd = r + .3 - d; hit.nx = dx / d; hit.nz = dz / d; hit.depth = bd; found = hit; } } // sandwich boards
    return found;
  }
  let tk = 0;
  return {
    collide, city, group, shops, plan, place: p => place(p, hAt),
    update() { shops.tick(); lettering(); if (++tk % 90 === 0) thin(); if (tk % 15 === 0) coarse(); let b = ctx.idle ? 10 : 2.6; const t = performance.now(), left = () => Math.max(0, b - (performance.now() - t)); reveal(false); if (!mid.update(P.x, P.z, left())) return; if (!shops.update(P.x, P.z, left())) return; if (!near.update(P.x, P.z, left())) return; if (!landmarks(left())) return; far.update(P.x, P.z, left()); },
    settle() { thin(); mid.settle(P.x, P.z); reveal(true); shops.settle(P.x, P.z); near.settle(P.x, P.z); if (ctx.first) { landmarks(1e9, 700); lettering(true); return; } landmarks(1e9); lettering(true); coarse(); far.settle(P.x, P.z); reveal(true); },
  };
}
