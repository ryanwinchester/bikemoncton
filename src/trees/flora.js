// Plant library: grown geometry, one BatchedMesh for everything near, and a billboard atlas rendered from the same trees.
import * as THREE from 'three';
import { sealBatch } from '../core/lean.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { geometry } from '../core/workshop.js';
import { SPECIES } from './species.js';
import { U, plantMaterial, plantDepth, captureMaterial, impostorMaterial } from './materials.js';
import { rng } from '../core/data.js';
import { drawStands } from './forest.js';

const COLS = 16, ROWS = 11, VIEWS = 3;
export const VARIANTS = []; // {s: species, g: [geometry ids], slot}
export const CLUMP = {}; // far-forest clumps: slot numbers
export function createFlora(ctx, grown) {
  const { renderer, scene } = ctx, low = ctx.quality === 'low'; let slot = 0, tile = 0; const geos = [];
  for (const [name, s] of Object.entries(SPECIES)) { s.first = VARIANTS.length; for (let k = 0; k < s.n; k++) { const g = grown ? grown[name][k].map(geometry) : s.grow(s, 1234 + s.id * 31 + k * 977); VARIANTS.push({ s, g, slot: s.low ? -1 : slot++, id: VARIANTS.length }); geos.push(g); } }
  // near batch
  const maxI = 6144, maxU = 4096; let nv = 0, ni = 0, uv = 0, ui = 0; for (const { g: [a, b], s } of VARIANTS) { const v = a.attributes.position.count + b.attributes.position.count, i = a.index.count + b.index.count; if (s.under) { uv += v; ui += i; } else { nv += v; ni += i; } }
  const batch = new THREE.BatchedMesh(maxI, nv, ni, plantMaterial(false)); batch.customDepthMaterial = plantDepth(false); batch.castShadow = batch.receiveShadow = true; batch.frustumCulled = false; batch.name = 'plants';
  for (const v of VARIANTS) if (!v.s.under) v.ids = v.g.map(g => batch.addGeometry(g));
  const under = new THREE.BatchedMesh(maxU, uv, ui, batch.material); under.receiveShadow = true; under.frustumCulled = false; under.name = 'plants-under'; for (const v of VARIANTS) if (v.s.under) v.ids = v.g.map(g => under.addGeometry(g)); const ball = new THREE.Sphere(); sealBatch(batch, ball); sealBatch(under, ball);
  const m4 = new THREE.Matrix4(), col = new THREE.Vector4(); for (const [b, id] of [[batch, 0], [under, 0]]) { b.setMatrixAt(b.addInstance(id), m4); b.setColorAt(0, col.set(1, 1, 1, 1)); b.setVisibleAt(0, false); scene.add(b); } const used = [1, 1];

  // impostor atlas
  const T = low ? 96 : 256, W = COLS * T, H = ROWS * T, mk = c => { const r = new THREE.WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, colorSpace: THREE.NoColorSpace }); r.texture.anisotropy = 1; return r; }, ra = mk(), rn = mk();
  const cap = captureMaterial(), cs = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, 0, .1, 400), mesh = new THREE.Mesh(geos[0][0], cap); mesh.frustumCulled = false; cs.add(mesh); const slots = [];
  const old = { rt: renderer.getRenderTarget(), ac: renderer.autoClear, cc: renderer.getClearColor(new THREE.Color()), ca: renderer.getClearAlpha(), sh: renderer.shadowMap.enabled }; renderer.autoClear = false; renderer.shadowMap.enabled = false;
  const shoot = (geo, t, wide, side, ang) => { mesh.geometry = geo; cam.left = -side * wide / 2; cam.right = side * wide / 2; cam.top = side; cam.bottom = 0; cam.position.set(Math.sin(ang) * 200, 0, Math.cos(ang) * 200); cam.rotation.set(0, ang, 0); cam.updateProjectionMatrix(); cap.uniforms.uAng.value = ang;
    for (const [m, rt] of [[0, ra], [1, rn]]) { const x = (t % COLS) * T, y = Math.floor(t / COLS) * T; rt.viewport.set(x, y, T * wide, T); rt.scissor.set(x + 1, y + 1, T * wide - 2, T - 2); rt.scissorTest = true; renderer.setRenderTarget(rt); renderer.setClearColor(m ? 0x80b0c0 : 0x4e5a35, 0); renderer.clear(true, true, false); cap.uniforms.uMode.value = m; renderer.render(cs, cam); } };
  const box = new THREE.Box3();
  // where a clearing leaves alpha 0, colour bleeds in from the clear colour, so mips keep a leafy edge
  for (const v of VARIANTS) { if (v.slot < 0) continue; const p = v.g[0].attributes.position; box.setFromBufferAttribute(p); let r = 0; for (let i = 0; i < p.count; i++) r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i))); const side = Math.max(box.max.y, 2 * r) * 1.02; slots[v.slot] = new THREE.Vector4(tile, Math.min(.496, r / side), side, 1); v.r = r; v.h = box.max.y; for (let k = 0; k < VIEWS; k++) shoot(v.g[0], tile++, 1, side, k * Math.PI / 3); }
  const V = n => VARIANTS[SPECIES[n].first], mixes = { conifer: ['redspruce', 'fir', 'whitespruce', 'pine', 'redspruce', 'fir'], mixed: ['redspruce', 'wmaple', 'fir', 'aspen', 'wbirch', 'pine'], leafy: ['wmaple', 'aspen', 'wmaple', 'wbirch', 'redmaple', 'aspen'] };
  for (const [name, list] of Object.entries(mixes)) { CLUMP[name] = []; for (let k = 0; k < 2; k++) { if (tile % COLS === COLS - 1) tile++; const r = rng(77 + k), parts = []; for (let i = 0; i < 26; i++) { const g = V(list[(r() * list.length) | 0]).g[1].clone(), s = .75 + r() * .4; g.applyMatrix4(m4.makeRotationY(r() * 6).scale(new THREE.Vector3(s, s, s)).setPosition((i / 25 - .5) * 40 * (i % 2 ? .97 : 1), 0, (r() - .5) * 16)); parts.push(g); }
    const g = mergeGeometries(parts); slots[slot] = new THREE.Vector4(tile, .985, 22, 2); CLUMP[name].push(slot++); shoot(g, tile, 2, 22, 0); tile += 2; g.dispose(); parts.forEach(q => q.dispose()); } }
  if (tile > COLS * 9) console.error('[trees] atlas full', tile);
  for (const rt of [ra, rn]) rt.scissorTest = false; drawStands(ctx, VARIANTS, cap, ra, rn, T, COLS * 9, slots); for (const rt of [ra, rn]) rt.scissorTest = false; renderer.setRenderTarget(old.rt); renderer.autoClear = old.ac; renderer.setClearColor(old.cc, old.ca); renderer.shadowMap.enabled = old.sh;
  U.uAtlas.value = ra.texture; U.uAtlasN.value = rn.texture; U.uAtlasSize.value.set(W, H); U.uSlot.value = slots;
  const impMat = impostorMaterial(COLS, ROWS, slots.length); for (const v of VARIANTS) v.g = null; for (const rt of [ra, rn]) { const p = renderer.properties.get(rt); if (p.__webglDepthbuffer) { renderer.getContext().deleteRenderbuffer(p.__webglDepthbuffer); p.__webglDepthbuffer = null; } } // drawn once: the depth buffers are not needed again
  const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); quad.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); quad.setIndex([0, 1, 2, 0, 2, 3]);

  // items: Float32Array, STRIDE per plant: x y z scale yaw variant r g b lodScale rank shade
  function* impostors(items, n, far) {
    const g = new THREE.InstancedBufferGeometry(); g.setIndex(quad.index.clone()); for (const k of ['position', 'normal']) g.setAttribute(k, quad.attributes[k].clone()); /* disposing one chunk must not free the others' buffers */ const A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Uint8Array(n * 4); let k = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { if (i % 1500 === 1499) yield; const o = i * STRIDE, card = items[o + 9] < -1, vs = far || card ? items[o + 5] : VARIANTS[items[o + 5]].slot; if (vs < 0) continue; const x = items[o], y = items[o + 1], z = items[o + 2]; A.set([x, y, z, items[o + 3]], k * 4); B.set([vs, items[o + 4], card ? items[o + 9] : far ? -1 : items[o + 9], items[o + 10]], k * 4); for (let c = 0; c < 3; c++) C[k * 4 + c] = Math.min(255, items[o + 6 + c] * 127.5); C[k * 4 + 3] = items[o + 11] * 255; k++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (!k) return null; g.setAttribute('iA', new THREE.InstancedBufferAttribute(A.subarray(0, k * 4), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B.subarray(0, k * 4), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(C.subarray(0, k * 4), 4, true)); g.instanceCount = k;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2 + 9, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0 + 26, z1 - z0) / 2 + 12); const m = new THREE.Mesh(g, impMat); m.matrixAutoUpdate = false; m.userData.n = k; return m;
  }
  // refill the near batch from the item lists around the eye
  // (straight into the batch's arrays: its setters cost more than all the rest of a refill)
  let full = false; const put = (k, id, o, it) => {
    const b = k ? under : batch; if (used[k] >= (k ? maxU : maxI)) { full = true; return; } let i = used[k]++; const I = b._instanceInfo; if (i >= I.length) i = b.addInstance(id); else { I[i].geometryIndex = id; I[i].visible = true; }
    const M = b._matricesTexture.image.data, C = b._colorsTexture.image.data, m = i * 16, c = i * 4, s = it[o + 3], cs = Math.cos(it[o + 4]) * s, sn = Math.sin(it[o + 4]) * s;
    M[m] = cs; M[m + 1] = 0; M[m + 2] = -sn; M[m + 3] = 0; M[m + 4] = 0; M[m + 5] = s; M[m + 6] = 0; M[m + 7] = 0; M[m + 8] = sn; M[m + 9] = 0; M[m + 10] = cs; M[m + 11] = 0; M[m + 12] = it[o]; M[m + 13] = it[o + 1]; M[m + 14] = it[o + 2]; M[m + 15] = 1;
    C[c] = it[o + 6]; C[c + 1] = it[o + 7]; C[c + 2] = it[o + 8]; C[c + 3] = it[o + 9]; };
  function refill(lists, ex, ez) {
    const was = used.slice(), D = U.uD.value, m = 3.4; /* refilled every 2.5 m */ used[0] = used[1] = 1; full = false; const a0 = D.x + D.y, a1 = D.x - D.y, a2 = D.z + D.w, inn = U.uInner.value.y + 3;
    for (const it of lists) for (let o = 0; o < it.length; o += STRIDE) { const dx = it[o] - ex, dz = it[o + 2] - ez, l0 = it[o + 9], ls = l0 > 3 ? l0 - 4 : l0, d2 = dx * dx + dz * dz, R = l0 > 3 ? inn : a2 * ls + m; if (d2 > R * R) continue; const d = Math.sqrt(d2), v = VARIANTS[it[o + 5]], k = v.s.under ? 1 : 0; if (d < a0 * ls + m) put(k, v.ids[0], o, it); if (d > a1 * ls - m) put(k, v.ids[1], o, it); }
    for (let i = used[0]; i < was[0]; i++) batch._instanceInfo[i].visible = false; for (let i = used[1]; i < was[1]; i++) under._instanceInfo[i].visible = false; for (const b of [batch, under]) { b._visibilityChanged = true; b._matricesTexture.needsUpdate = b._colorsTexture.needsUpdate = true; } if (full) console.warn('[trees] near batch full');
    return used[0] + used[1];
  }
  return { batch, impostors, refill, impMat };
}
export const STRIDE = 12;
