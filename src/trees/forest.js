// Woods on a budget. Only the outer rows of a wood and the trees within ~40 m of the rider are drawn tree by tree. Everything else is
//  - stands: one billboard per ~11 m cell showing a dozen trees, saplings and the dark behind them, solid from the ground up, so nothing behind it is drawn;
//  - hems: low billboards of brush and young fir that close the foot of a forest edge;
//  - the canopy: one opaque, cheaply shaded surface over the inner wood with sides down to the ground. It stands still and gives way crown by crown 65-45 m from the rider;
//    a second, lower and dark copy sinks into the ground there: the last backdrop between the trunks.
import * as THREE from 'three';
import { SPECIES } from './species.js';
import { U, canopyMaterial, backingMaterial } from './materials.js';
import { noise } from './geo.js';
import { rng } from '../core/data.js'; import { irRoof } from '../core/irishtown-woods.js';

export const STAND = {}, HEM = {};
const PAD = 8, CS = 4;

// ---------------------------------------------------------------- the pictures, taken from the real plants at start-up. They fill two rows of the billboard atlas from tile0 on:
// six stands 18 m wide and high (2 x 2 tiles), four hems 9 x 4.5 m (2 x 1 tiles)
export function drawStands(ctx, VARIANTS, captureMat, ra, rn, T, tile0, slots) {
  const low = ctx.quality === 'low', R = ctx.renderer, cam = new THREE.OrthographicCamera(-1, 1, 1, 0, .1, 100), backs = [backingMaterial(0), backingMaterial(1)]; cam.position.z = 50; const plane = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), mats = new Map();
  const shade = (s, S) => { const id = S.name + s; let m = mats.get(id); if (!m) { m = captureMat.clone(); m.uniforms = { uTex: U.uTex, uMode: captureMat.uniforms.uMode, uAng: { value: 0 }, uShade: { value: s }, uTint: { value: new THREE.Vector3(...S.tint) } }; mats.set(id, m); } return m; };
  const shoot = (col, row, w, h, fill) => { const s = new THREE.Scene(), px = col * T, py = (tile0 / 16 + row) * T, pw = 2 * T, ph = (h > 9 ? 2 : 1) * T; fill(s); cam.left = -w / 2; cam.right = w / 2; cam.top = h; cam.updateProjectionMatrix();
    for (const [m, rt] of [[0, ra], [1, rn]]) { rt.viewport.set(px, py, pw, ph); rt.scissor.set(px + 1, py + 1, pw - 2, ph - 2); rt.scissorTest = true; R.setRenderTarget(rt); R.setClearColor(m ? 0x80b0c0 : 0x3c4a28, 0); R.clear(true, true, false); captureMat.uniforms.uMode.value = m; for (const b of backs) b.uniforms.uMode.value = m; R.render(s, cam); }
    slots.push(new THREE.Vector4(tile0 + row * 16 + col, h > 9 ? .5 : 1, h, h > 9 ? 4 : 2)); return slots.length - 1; };
  const MIX = { conifer: ['redspruce', 'fir', 'whitespruce', 'fir', 'redspruce', 'wbirch'], mixed: ['redspruce', 'wmaple', 'fir', 'aspen', 'wbirch', 'fir', 'redmaple'], leafy: ['wmaple', 'aspen', 'redmaple', 'wbirch', 'wmaple', 'fir'] };
  const put = (s, r, name, x, z, k, sh) => { const S = SPECIES[name], v = VARIANTS[S.first + ((r() * S.n) | 0)], m = new THREE.Mesh(v.g[sh > .6 && !low ? 0 : 1], shade(sh, S)); m.position.set(x, -.1, z); m.rotation.y = r() * 6.28; m.scale.setScalar(k); m.frustumCulled = false; s.add(m); };
  let n = 0;
  for (const mix of ['conifer', 'mixed', 'leafy']) { STAND[mix] = []; for (let k = 0; k < 2; k++, n++) { const r = rng(501 + n * 13), L = MIX[mix];
    STAND[mix].push(shoot(n * 2, 0, 18, 18, s => {
      const b = new THREE.Mesh(plane, backs[0]); b.scale.set(17, 11, 1); b.position.z = -14; s.add(b);
      for (const [z, c, sh] of [[-9, 8, .3], [-5, 7, .55], [0, 5, 1]]) for (let i = 0; i < c; i++) { const N = L[(r() * L.length) | 0], S = SPECIES[N], q = Math.min(.98, 14 / S.h) * (.76 + r() * .24) /* as tall as the real trees that take their place */, lim = 8.7 - S.R * q; put(s, r, N, Math.max(-lim, Math.min(lim, ((i + .5 + (r() - .5) * .7) / c - .5) * 17.4)), z + r() * 2, q, sh); }
      for (let i = 0; i < 13; i++) { const f = r() < .55; put(s, r, f ? 'firling' : 'sapling', ((i + r()) / 13 - .5) * 15.6, -3 + r() * 5, f ? .7 + r() * 1.1 : .6 + r() * .6, i % 3 ? .55 : .8); } })); } }
  n = 0; for (const mix of ['conifer', 'leafy']) { HEM[mix] = []; for (let k = 0; k < 2; k++, n++) { const r = rng(733 + n * 7);
    HEM[mix].push(shoot(12 + (n & 1) * 2, n >> 1, 9, 4.5, s => {
      const b = new THREE.Mesh(plane, backs[1]); b.scale.set(8.3, 2.8, 1); b.position.z = -5; s.add(b);
      for (let i = 0; i < 17; i++) { const e = Math.abs(i / 16 - .5) * 2, N = r() < (mix === 'conifer' ? .65 : .2) ? 'firling' : r() < .6 ? 'sapling' : 'shrub', big = (1 - e * e * .7) * (.55 + r() * .65), S = SPECIES[N], q = Math.min(big * 4 / S.h, 1.7); put(s, r, N, (i / 16 - .5) * 6.6, (i * 7 % 5) - 3, q, .5 + .1 * (i * 7 % 5)); } })); } }
  plane.dispose(); for (const m of [...mats.values(), ...backs]) m.dispose();
}
const canopy = canopyMaterial(), backdrop = canopyMaterial(true);
export function surface({ V, I }) { if (I.length < 40) return null; const g = new THREE.BufferGeometry(), N = V.length / 9, P = new Float32Array(N * 3), Q = new Float32Array(N * 4), M = new Int8Array(N * 4); for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = V[i * 9 + k]; for (let k = 0; k < 3; k++) Q[i * 4 + k] = V[i * 9 + 3 + k]; for (let k = 0; k < 3; k++) M[i * 4 + k] = V[i * 9 + 6 + k] * 127; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.BufferAttribute(Q, 4)); g.setAttribute('normal', new THREE.BufferAttribute(M, 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, canopy); m.matrixAutoUpdate = false; m.renderOrder = -3; m.name = 'forest-canopy'; const b = m.userData.slope = new THREE.Mesh(g, backdrop); b.matrixAutoUpdate = false; b.renderOrder = -2; b.visible = false; b.name = 'forest-backdrop'; m.add(b); return m; }

// ---------------------------------------------------------------- how deep in the wood a point is, in metres, for one chunk plus 32 m around it
export function createDepth(data) {
  const m = data.meta, lm = m.landcover, G = data.landcoverGrid, X0 = m.x0, Z0 = m.z0;
  return function (x0, z0, size) {
    const n = Math.ceil(size / CS) + PAD * 2 + 1, i0 = Math.floor((x0 - X0) / CS) - PAD, j0 = Math.floor((z0 - Z0) / CS) - PAD, D = new Float32Array(n * n); let any = false;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = i0 + i, b = j0 + j, w = a >= 0 && b >= 0 && a < lm.nx && b < lm.nz && G[b * lm.nx + a] === 4; D[j * n + i] = w ? 99 : 0; if (w && i >= PAD && j >= PAD && i < n - PAD && j < n - PAD) any = true; }
    if (!any) return null;
    const seen = new Set(), ox = X0 + i0 * CS, oz = Z0 + j0 * CS, span = n * CS; // many trails are narrower than the raster: cut them in
    for (let z = oz; z < oz + span + 50; z += 50) for (let x = ox; x < ox + span + 50; x += 50) for (const u of data.roadsNear(x, z)) { const r = u >> 12, i = u & 4095; const k = r * 4096 + i; if (seen.has(k)) continue; seen.add(k); const q = data.roads[r]; if (q.tunnel) continue; const p = q.p, ax = p[i * 2], az = p[i * 2 + 1], dx = p[i * 2 + 2] - ax, dz = p[i * 2 + 3] - az, s = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 2)); for (let t = 0; t <= s; t++) { const a = Math.floor((ax + dx * t / s - ox) / CS), b = Math.floor((az + dz * t / s - oz) / CS); if (a >= 0 && b >= 0 && a < n && b < n) D[b * n + a] = 0; } }
    const S = CS, Q = CS * 1.414; for (let j = 1; j < n; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; if (D[k]) D[k] = Math.min(D[k], D[k - 1] + S, D[k - n] + S, D[k - n - 1] + Q, D[k - n + 1] + Q); }
    for (let j = n - 2; j >= 0; j--) for (let i = n - 2; i > 0; i--) { const k = j * n + i; if (D[k]) D[k] = Math.min(D[k], D[k + 1] + S, D[k + n] + S, D[k + n + 1] + Q, D[k + n - 1] + Q); }
    return (x, z) => { let fx = (x - ox) / CS - .5, fz = (z - oz) / CS - .5; fx = fx < 0 ? 0 : fx > n - 1.01 ? n - 1.01 : fx; fz = fz < 0 ? 0 : fz > n - 1.01 ? n - 1.01 : fz; const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * n + i; return Math.max(0, (D[k] * (1 - u) + D[k + 1] * u) * (1 - v) + (D[k + n] * (1 - u) + D[k + n + 1] * u) * v - 2); };
  };
}

// ---------------------------------------------------------------- canopy surface over cells of c metres; keep(x, z) says which cells are inner wood
const crownH = (x, z) => (8.3 + 3.4 * noise(x / 31 + 3, z / 31) + 2.6 * noise(x / 7.3, z / 7.3 + 5)) * irRoof(x, z);
export function* canopyCells(x0, z0, size, c, keep, groundY, conif, far) {
  const n = Math.round(size / c), R = n + 1, map = new Int32Array(R * R).fill(-1), on = new Uint8Array((n + 2) * (n + 2)), V = [], I = [];
  for (let j = -1; j <= n; j++) { for (let i = -1; i <= n; i++) on[(j + 1) * (n + 2) + i + 1] = keep(x0 + (i + .5) * c, z0 + (j + .5) * c) ? 1 : 0; if (j % 6 === 0) yield; }
  const O = (i, j) => on[(j + 1) * (n + 2) + i + 1], top = (i, j) => { const x = x0 + i * c, z = z0 + j * c, k = O(i, j) + O(i - 1, j) + O(i, j - 1) + O(i - 1, j - 1); return groundY(x, z) + crownH(x, z) * (k < 4 ? .8 : 1) - (far ? .8 : 0); };
  const vert = (i, j) => { let k = map[j * R + i]; if (k >= 0) return k; const x = x0 + i * c, z = z0 + j * c, y = top(i, j), nx = top(i - 1, j) - top(i + 1, j), nz = top(i, j - 1) - top(i, j + 1), l = Math.hypot(nx, 2 * c, nz); k = map[j * R + i] = V.length / 9; V.push(x, y, z, groundY(x, z), conif(x, z), far ? 2 : 0, nx / l, 2 * c / l, nz / l); return k; };
  const side = (a, b, nx, nz) => { const k = V.length / 9; for (const [q, t] of [[a, 1], [b, 1], [b, 0], [a, 0]]) { const o = q * 9; V.push(V[o], t ? V[o + 1] : V[o + 3] - 1.5, V[o + 2], V[o + 3], V[o + 4], far ? 3 : 1, nx * .9, .44, nz * .9); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) { if (!O(i, j)) continue; const a = vert(i, j), b = vert(i + 1, j), d = vert(i, j + 1), e = vert(i + 1, j + 1); if ((i + j) & 1) I.push(a, d, b, b, d, e); else I.push(a, d, e, a, e, b);
    if (!O(i, j - 1)) side(b, a, 0, -1); if (!O(i, j + 1)) side(d, e, 0, 1); if (!O(i - 1, j)) side(a, d, -1, 0); if (!O(i + 1, j)) side(e, b, 1, 0); } if (j % 5 === 0) yield; }
  return { V, I };
}
