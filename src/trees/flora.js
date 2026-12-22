// Plant library: grown geometry, one BatchedMesh for everything near, and a billboard atlas rendered from the same trees.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SPECIES } from './species.js';
import { U, plantMaterial, plantDepth, captureMaterial, impostorMaterial } from './materials.js';
import { rng } from '../core/data.js';

const COLS = 16, ROWS = 8, VIEWS = 3;
export const VARIANTS = []; // {s: species, g: [geometry ids], slot}
export const CLUMP = {}; // far-forest clumps: slot numbers
export function createFlora(ctx) {
  const { renderer, scene } = ctx, low = ctx.quality === 'low'; let slot = 0, tile = 0; const geos = [];
  for (const s of Object.values(SPECIES)) { s.first = VARIANTS.length; for (let k = 0; k < s.n; k++) { const g = s.grow(s, 1234 + s.id * 31 + k * 977); VARIANTS.push({ s, g, slot: s.low ? -1 : slot++, id: VARIANTS.length }); geos.push(g); } }
  // near batch
  const maxI = 6144; let nv = 0, ni = 0; for (const [a, b] of geos) { nv += a.attributes.position.count + b.attributes.position.count; ni += a.index.count + b.index.count; }
  const batch = new THREE.BatchedMesh(maxI, nv, ni, plantMaterial(false)); batch.customDepthMaterial = plantDepth(false); batch.castShadow = batch.receiveShadow = true; batch.frustumCulled = false; batch.name = 'plants';
  for (const v of VARIANTS) v.ids = v.g.map(g => batch.addGeometry(g));
  const m4 = new THREE.Matrix4(), col = new THREE.Vector4(); batch.setMatrixAt(batch.addInstance(0), m4); batch.setColorAt(0, col.set(1, 1, 1, 1)); batch.setVisibleAt(0, false); let used = 1;
  scene.add(batch);

  // impostor atlas
  const T = low ? 128 : 256, W = COLS * T, H = ROWS * T, mk = c => { const r = new THREE.WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, colorSpace: THREE.NoColorSpace }); r.texture.anisotropy = 1; return r; }, ra = mk(), rn = mk();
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
  if (tile > COLS * ROWS) console.error('[trees] atlas full', tile);
  for (const rt of [ra, rn]) rt.scissorTest = false; renderer.setRenderTarget(old.rt); renderer.autoClear = old.ac; renderer.setClearColor(old.cc, old.ca); renderer.shadowMap.enabled = old.sh;
  U.uAtlas.value = ra.texture; U.uAtlasN.value = rn.texture; U.uAtlasSize.value.set(W, H); U.uSlot.value = slots;
  const impMat = impostorMaterial(COLS, ROWS, slots.length); for (const v of VARIANTS) v.g = null;
  const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); quad.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); quad.setIndex([0, 1, 2, 0, 2, 3]);

  // items: Float32Array, STRIDE per plant: x y z scale yaw variant r g b lodScale rank shade
  function impostors(items, n, far) {
    const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.attributes.position = quad.attributes.position; g.attributes.normal = quad.attributes.normal; const A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Uint8Array(n * 4); let k = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { const o = i * STRIDE, vs = far ? items[o + 5] : VARIANTS[items[o + 5]].slot; if (vs < 0) continue; const x = items[o], y = items[o + 1], z = items[o + 2]; A.set([x, y, z, items[o + 3]], k * 4); B.set([vs, items[o + 4], far ? -1 : items[o + 9], items[o + 10]], k * 4); for (let c = 0; c < 3; c++) C[k * 4 + c] = Math.min(255, items[o + 6 + c] * 127.5); C[k * 4 + 3] = items[o + 11] * 255; k++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (!k) return null; g.setAttribute('iA', new THREE.InstancedBufferAttribute(A.subarray(0, k * 4), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B.subarray(0, k * 4), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(C.subarray(0, k * 4), 4, true)); g.instanceCount = k;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2 + 9, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0 + 26, z1 - z0) / 2 + 12); const m = new THREE.Mesh(g, impMat); m.matrixAutoUpdate = false; m.userData.n = k; return m;
  }
  // refill the near batch from the item lists around the eye
  const v3 = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let full = false;
  const put = (id, o, it) => { if (used >= maxI) { full = true; return; } let i = used++; if (i >= batch._instanceInfo.length) i = batch.addInstance(id); else { batch.setGeometryIdAt(i, id); batch.setVisibleAt(i, true); } const s = it[o + 3]; m4.compose(v3.set(it[o], it[o + 1], it[o + 2]), q.setFromAxisAngle(Y, it[o + 4]), sc.set(s, s, s)); batch.setMatrixAt(i, m4); batch.setColorAt(i, col.set(it[o + 6], it[o + 7], it[o + 8], it[o + 9])); };
  function refill(lists, ex, ez) {
    const was = used, D = U.uD.value, m = 6; used = 1; full = false; const a0 = D.x + D.y, a1 = D.x - D.y, a2 = D.z + D.w;
    for (const it of lists) for (let o = 0; o < it.length; o += STRIDE) { const dx = it[o] - ex, dz = it[o + 2] - ez, ls = it[o + 9], d2 = dx * dx + dz * dz, R = a2 * ls + m; if (d2 > R * R) continue; const d = Math.sqrt(d2), v = VARIANTS[it[o + 5]]; if (d < a0 * ls + m) put(v.ids[0], o, it); if (d > a1 * ls - m) put(v.ids[1], o, it); }
    for (let i = used; i < was; i++) batch.setVisibleAt(i, false); if (full) console.warn('[trees] near batch full');
    return used;
  }
  return { batch, impostors, refill, impMat };
}
export const STRIDE = 12;
