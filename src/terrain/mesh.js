// Turns lattice values into triangles: each lattice triangle is cut along kerbs, sidewalks and asphalt edges, so borders are crisp geometry.
import { sealed } from '../core/lean.js';
import * as THREE from 'three';
import { G, K, FS, FA, FB, P, U, KF, S, W0, WY, RI, HW, NF, SW0, SW1, MSW, PATH_LIFT, NOWATER, KERB } from './field.js';
export const M = { ground: 0, street: 1, lot: 2, kerb: 3, walk: 4, paver: 5, gravel: 6, ballast: 7, pathA: 8, turf: 9, clay: 10, courtG: 11, courtB: 12, sand: 13, wood: 14, concrete: 15, plaza: 16, dirt: 17, far: 18, chips: 19, kart: 20, crushed: 21, planks: 22, red: 23, tint: 24, carpet: 25, chip: 26 };
// record: x z y k fs fa fb p u kf s w0 w1 w2 w3 nx nz hw ri tmp
const VN = 20, X = 0, Z = 1, Y = 2, KK = 3, VS = 4, VA = 5, VB = 6, VP = 7, VU = 8, VK = 9, VL = 10, VW = 11, NX = 15, NZ = 16, VH = 17, VR = 18, TM = 19;
class Poly { constructor() { this.n = 0; this.d = new Float64Array(VN * 14); } }
const pool = Array.from({ length: 40 }, () => new Poly());
function split(p, f, t, lo, hi) { // lo: value < t, hi: value >= t; cut vertices carry exactly t
  lo.n = hi.n = 0; const d = p.d, n = p.n; let i = (n - 1) * VN, vi = d[i + f] - t; const put = (q, k) => { const o = q.n++ * VN; for (let j = 0; j < VN; j++) q.d[o + j] = d[k + j]; };
  for (let k = 0; k < n; k++) { const j = k * VN, vj = d[j + f] - t; if ((vi < 0) !== (vj < 0)) { const u = vi / (vi - vj), a = lo.n++ * VN, b = hi.n++ * VN; for (let q = 0; q < VN; q++) lo.d[a + q] = hi.d[b + q] = d[i + q] + (d[j + q] - d[i + q]) * u; lo.d[a + f] = hi.d[b + f] = t; } put(vj < 0 ? lo : hi, j); i = j; vi = vj; }
}
export class Out { constructor() { this.p = []; this.n = []; this.m = []; this.w = []; this.u = []; this.i = []; }
  get count() { return this.p.length / 3; }
  geometry() { if (!this.i.length) return null; const g = new THREE.BufferGeometry(), N = this.p.length / 3; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n), 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(new Uint8Array(this.m), 4)); if (this.w.length) g.setAttribute('aW', new THREE.BufferAttribute(new Uint8Array(this.w), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2)); g.setIndex(new THREE.BufferAttribute(N > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return sealed(g); } }

export function createMesher(F, roadInfo, main, farAt) {
  const lat = { x0: 0, z0: 0, c: 1, n: 64, A: null };
  // sample (n+3)^2 lattice values for a chunk (one ring extra for normals)
  function* sampleG(x0, z0, c, n) { const N = n + 3, A = lat.A && lat.A.length === N * N * VN ? lat.A : (lat.A = new Float64Array(N * N * VN)); Object.assign(lat, { x0, z0, c, n }); const wy = lat.wy = new Float64Array(N * N);
    for (let j = 0; j < N; j++) { if (j % 3 === 2) yield; for (let i = 0; i < N; i++) { const x = x0 + (i - 1) * c, z = z0 + (j - 1) * c, o = F.vertex(x, z), V = F.A, k = (j * N + i) * VN; A[k + X] = x; A[k + Z] = z; A[k + Y] = V[o + G]; A[k + KK] = V[o + K]; A[k + VS] = V[o + FS]; A[k + VA] = V[o + FA]; A[k + VB] = V[o + FB]; A[k + VP] = V[o + P]; A[k + VU] = V[o + U]; A[k + VK] = V[o + KF]; A[k + VL] = V[o + S]; for (let q = 0; q < 4; q++) A[k + VW + q] = V[o + W0 + q]; A[k + VH] = V[o + HW]; A[k + VR] = V[o + RI]; wy[j * N + i] = V[o + WY]; } }
    for (let j = 1; j <= n + 1; j++) for (let i = 1; i <= n + 1; i++) { const k = (j * N + i) * VN, a = (A[k - VN + Y] - A[k + VN + Y]) / (2 * c), b = (A[k - N * VN + Y] - A[k + N * VN + Y]) / (2 * c), l = 127 / Math.hypot(a, 1, b); A[k + NX] = a * l; A[k + NZ] = b * l; } }
  const sample = (...a) => { for (const _ of sampleG(...a)); };
  const tri = (p, a, b, c) => { const A = lat.A; p.n = 3; p.d.set(A.subarray(a, a + VN), 0); p.d.set(A.subarray(b, b + VN), VN); p.d.set(A.subarray(c, c + VN), VN * 2); };
  function vert(o, d, k, mat, up, fl) { const n = o.p.length / 3; o.p.push(d[k + X], d[k + Y] + (up ? d[k + KK] : 0) + (up > 1 ? up - 1 : 0), d[k + Z]); const a = d[k + NX], b = d[k + NZ]; o.n.push(a, Math.sqrt(Math.max(0, 16129 - a * a - b * b)), b, 0); o.m.push(mat, Math.min(255, d[k + VH] * 8), d[k + VR] & 255, fl); o.w.push(d[k + VW] * 255, d[k + VW + 1] * 255, d[k + VW + 2] * 255, d[k + VW + 3] * 255); o.u.push(d[k + VL] % 3000, d[k + VS]); return n; }
  function emit(o, p, mat, up, fl) { if (p.n < 3) return; const d = p.d; let r = Math.round(d[VR]), a = vert(o, d, 0, mat, up, fl); for (let k = 1; k < p.n; k++) { d[k * VN + VR] = r; vert(o, d, k * VN, mat, up, fl); if (k > 1) o.i.push(a, a + k - 1, a + k); } }
  function face(o, hi, lo) { // vertical kerb face along fs = 0
    const d = hi.d; for (let i = hi.n - 1, j = 0; j < hi.n; i = j++) { const a = i * VN, b = j * VN; if (d[a + VS] !== 0 || d[b + VS] !== 0 || d[a + KK] + d[b + KK] < .016) continue; let cx = 0, cz = 0; for (let k = 0; k < lo.n; k++) { cx += lo.d[k * VN]; cz += lo.d[k * VN + 1]; } cx = cx / lo.n - d[a]; cz = cz / lo.n - d[a + 1]; const ex = d[b] - d[a], ez = d[b + 1] - d[a + 1], l = Math.hypot(ex, ez); if (l < 1e-4) continue; let nx = ez / l, nz = -ex / l; const f = nx * cx + nz * cz < 0; if (f) { nx = -nx; nz = -nz; }
      const n = o.p.length / 3; for (const [k, t] of [[a, 0], [b, 0], [b, 1], [a, 1]]) { o.p.push(d[k + X], d[k + Y] + t * d[k + KK] - (t ? 0 : .02), d[k + Z]); o.n.push(nx * 120, 40 * t, nz * 120, 0); o.m.push(M.kerb, 0, 0, t ? 0 : 1); o.w.push(0, 0, 0, 0); o.u.push(d[k + VL] % 3000, t ? .02 : -.0); }
      if (f) o.i.push(n, n + 1, n + 2, n, n + 2, n + 3); else o.i.push(n, n + 2, n + 1, n, n + 3, n + 2); } }
  const maps = [0, 1, 2].map(() => new Int32Array(68 * 68));
  function whole(o, mat, up, fl, a, b, c) { const A = lat.A, m = maps[mat]; for (const k of [a, b, c]) { const q = k / VN; let i = m[q]; if (i < 0) i = m[q] = vert(o, A, k, mat, up, fl); o.i.push(i); } }
  function triangle(o, a, b, c, cell) {
    const A = lat.A, mn = Math.min(A[a + VS], A[b + VS], A[c + VS]), mx = Math.max(A[a + VS], A[b + VS], A[c + VS]), fa = Math.min(A[a + VA], A[b + VA], A[c + VA]), fb = Math.min(A[a + VB], A[b + VB], A[c + VB]), sm = Math.min(A[a + VL], A[b + VL], A[c + VL]), sx = Math.max(A[a + VL], A[b + VL], A[c + VL]), ri = A[a + VR], R = roadInfo(ri), fl = R.fl | (sx - sm > cell * 3 || A[a + VR] !== A[b + VR] || A[a + VR] !== A[c + VR] ? 32 : 0);
    if (mx < 0) { if (R.mat === 1 && !(fl & 32) && ri === A[b + VR]) return poly3(o, a, b, c, 1, fl); const p = pool[0]; tri(p, a, b, c); return emit(o, p, R.mat, 0, fl); }
    const up3 = A[a + VU] > 0 && A[b + VU] > 0 && A[c + VU] > 0, wide = R.ms || up3 && mx > 0 && mn < MSW && (R.ml || R.side) && main.wide(R.r, (A[a] + A[b] + A[c]) / 3, (A[a + 1] + A[b + 1] + A[c + 1]) / 3, A[a + VL], R.ml ? R.r.ml.proj(A[a], A[a + 1]).off > 0 ? 1 : -1 : 1), lim = wide ? MSW : 5.2, farS = mn > lim; if (farS && fa > 0 && fb > 0) return whole(o, 0, 1, 0, a, b, c); if (farS && Math.max(A[a + VA], A[b + VA], A[c + VA]) < 0 && fb > 0) return whole(o, 2, 1, 0, a, b, c);
    let p = pool[0], q = pool[1], r = pool[2]; tri(p, a, b, c);
    if (mn < 0) { split(p, VS, 0, q, r); emit(o, q, R.mat, 0, fl); face(o, r, q); p = r; }
    if (mn < lim) { const kerbed = A[a + VK] + A[b + VK] + A[c + VK] > 0; let i = 3; // bands parallel to the street
      const band = (t, mat, on) => { const l = pool[i++], h = pool[i++]; split(p, VS, t, l, h); p = h; if (l.n < 3) return; if (on == null) emit(o, l, mat, 1, fl); else { const no = pool[i++], ys = pool[i++]; split(l, on, 0, no, ys); emit(o, ys, mat, 1, fl); if (no.n >= 3) rest(o, no, 24); } };
      if (kerbed && wide) { if (mn < KERB) band(KERB, M.kerb); if (mn < 5.2) band(5.2, M.paver, VU); if (p.n >= 3 && mx > 5.2) { const l = pool[i++], h = pool[i++], no = pool[i++], ys = pool[i++], lot = pool[i++], ok = pool[i++]; split(p, VS, lim, l, h); p = h; if (l.n >= 3) { split(l, VU, 0, no, ys); if (no.n >= 3) rest(o, no, 24); if (ys.n >= 3) { split(ys, VA, 0, lot, ok); emit(o, lot, M.lot, 1, 0); emit(o, ok, M.paver, 1, fl); } } } }
      else if (kerbed) { if (mn < KERB) band(KERB, M.kerb); if (mn < 5.2 && (A[a + VU] > 0 || A[b + VU] > 0 || A[c + VU] > 0)) { if (mn < 1.25 && !R.r?.ctr) band(1.25, M.paver, VU); band(5.2, R.brick ? M.paver : M.walk, VU); } else if (R.tight) { if (mn < R.tight && (A[a + VP] > 0 || A[b + VP] > 0 || A[c + VP] > 0)) band(R.tight, M.walk, VP); } else if (mn < SW1 && (A[a + VP] > 0 || A[b + VP] > 0 || A[c + VP] > 0)) { if (mn < SW0 && R.brick) band(SW0, M.paver, VP); else if (mn < SW0) { const l = pool[i++], h = pool[i++]; split(p, VS, SW0, l, h); p = h; rest(o, l, 24); } band(SW1, R.brick ? M.paver : M.walk, VP); } }
      else if (R.r?.wst === 'wheel') { if (mn < .6) band(.6, M.gravel); } else if (R.shw) { if (mn < R.shw) band(R.shw, M.chip); } else if (mn < 1.1 && R.shoulder) band(1.1, M.gravel); }
    rest(o, p, 30);
  }
  function poly3(o, a, b, c, mat, fl) { const p = pool[0]; tri(p, a, b, c); emit(o, p, mat, 0, fl); }
  function rest(o, p, i) { if (p.n < 3) return; const l = pool[i], h = pool[i + 1], l2 = pool[i + 2], h2 = pool[i + 3]; split(p, VA, 0, l, h); emit(o, l, M.lot, 1, 0); if (h.n < 3) return; split(h, VB, .35, l2, h2); emit(o, l2, M.ballast, 1, 0); emit(o, h2, M.ground, 1, 0); }

  // Convex polygon laid on the lattice (paths, markings, pitches). pts = [x,z,...]; cb(poly) gets pieces with all fields.
  const D1 = pool[34], D2 = pool[35], D3 = pool[36];
  function drape(pts, cb) { const { x0, z0, c, n } = lat, N = n + 3; let ax = 1e9, az = 1e9, bx = -1e9, bz = -1e9, ar = 0; const m = pts.length; for (let i = 0; i < m; i += 2) { ax = Math.min(ax, pts[i]); bx = Math.max(bx, pts[i]); az = Math.min(az, pts[i + 1]); bz = Math.max(bz, pts[i + 1]); const j = (i + 2) % m; ar += pts[i] * pts[j + 1] - pts[j] * pts[i + 1]; }
    const i0 = Math.max(0, Math.floor((ax - x0) / c)), i1 = Math.min(n - 1, Math.floor((bx - x0) / c)), j0 = Math.max(0, Math.floor((az - z0) / c)), j1 = Math.min(n - 1, Math.floor((bz - z0) / c)); if (i0 > i1 || j0 > j1 || Math.abs(ar) < 1e-5) return; const sg = ar > 0 ? 1 : -1, E = []; for (let i = 0; i < m; i += 2) { const j = (i + 2) % m, ex = pts[j] - pts[i], ez = pts[j + 1] - pts[i + 1], l = Math.hypot(ex, ez); if (l > 1e-6) E.push(-ez / l * sg, ex / l * sg, pts[i], pts[i + 1]); }
    for (let j = j0; j <= j1; j++) next: for (let i = i0; i <= i1; i++) { const cx = x0 + (i + .5) * c, cz = z0 + (j + .5) * c; let all = true; for (let e = 0; e < E.length; e += 4) { const d = (cx - E[e + 2]) * E[e] + (cz - E[e + 3]) * E[e + 1]; if (d < -.7072 * c) continue next; if (d < .7072 * c) all = false; }
      const k = ((j + 1) * N + i + 1) * VN; for (let t = 0; t < 2; t++) { let p = D1, q = D2; if (t) tri(p, k + VN + N * VN, k + VN, k + N * VN); else tri(p, k, k + N * VN, k + VN); if (!all) for (let e = 0; e < E.length && p.n >= 3; e += 4) { for (let v = 0; v < p.n; v++) p.d[v * VN + TM] = (p.d[v * VN] - E[e + 2]) * E[e] + (p.d[v * VN + 1] - E[e + 3]) * E[e + 1]; split(p, TM, 0, D3, q); const s = p; p = q; q = s; } if (p.n >= 3) cb(p); } } }
  const T1 = pool[37], T2 = pool[38], T3 = pool[39], S1 = new Poly(), S2 = new Poly(), S3 = new Poly();
  // keep only the part off the street (and off lots)
  function offStreet(o, p, mat, lift, lots, fl = 0, side = false, cut = KERB) { if (side) { // the paved frontage already is the sidewalk
    split(p, VS, 5.2, S1, S2); if (S2.n >= 3) emit(o, S2, mat, 1 + lift, fl); split(S1, VU, 0, S3, S2); if (S3.n < 3) return; p = S3; }
    split(p, VS, cut, T1, T2); let r = T2; if (r.n < 3) return; if (!lots) { split(r, VA, 0, T1, T3); r = T3; } emit(o, r, mat, 1 + lift, fl); }
  function onStreet(p, lim) { split(p, VS, lim, T1, T2); return T1; }

  function* ground(x0, z0, c, n) { const o = new Out(), w = new Out(); for (const m of maps) m.fill(-1); yield* sampleG(x0, z0, c, n); const N = n + 3; yield; const ho = F.hole && x0 < -330 && x0 + n * c > -350 && z0 < 1655 && z0 + n * c > 1615 ? F.hole : null; /* mouths of the tunnel in Riverview */
    for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) { const k = ((j + 1) * N + i + 1) * VN, r = k + VN, d = k + N * VN, e = d + VN; if (ho) { const x = x0 + i * c, z = z0 + j * c; if (!ho(x + c / 3, z + c / 3)) triangle(o, k, d, r, c); if (!ho(x + c * 2 / 3, z + c * 2 / 3)) triangle(o, e, r, d, c); continue; } triangle(o, k, d, r, c); triangle(o, e, r, d, c); } if (j % 7 === 6) yield; }
    skirt(o, c, n); waterMesh(w, c, n); return { o, w }; }
  function skirt(o, c, n) { const N = n + 3, A = lat.A, dep = .25 + c * .3, side = (a, b) => { const k = o.p.length / 3; for (const [q, t] of [[a, 0], [b, 0], [b, 1], [a, 1]]) { o.p.push(A[q], A[q + Y] - .03 - t * dep, A[q + 1]); o.n.push(A[q + NX], 120, A[q + NZ], 0); o.m.push(A[q + VS] < 0 ? 2 : A[q + VA] < 0 ? 2 : 0, 0, 0, 0); o.w.push(A[q + VW] * 255, A[q + VW + 1] * 255, A[q + VW + 2] * 255, A[q + VW + 3] * 255); o.u.push(0, 0); } o.i.push(k, k + 1, k + 2, k, k + 2, k + 3, k, k + 2, k + 1, k, k + 3, k + 2); };
    for (let i = 1; i <= n; i++) { side((N + i) * VN, (N + i + 1) * VN); side(((n + 1) * N + i) * VN, ((n + 1) * N + i + 1) * VN); side((i * N + 1) * VN, ((i + 1) * N + 1) * VN); side((i * N + n + 1) * VN, ((i + 1) * N + n + 1) * VN); } }
  function waterMesh(o, c, n) { const N = n + 3, wy = lat.wy, A = lat.A, map = new Map(), v = k => { let i = map.get(k); if (i == null) { let y = wy[k]; if (y === NOWATER) { let s = 0, m = 0; for (const q of [k - 1, k + 1, k - N, k + N, k - N - 1, k - N + 1, k + N - 1, k + N + 1]) if (wy[q] > NOWATER) { s += wy[q]; m++; } y = m ? s / m : A[k * VN + Y] - 1; } i = o.p.length / 3; o.p.push(A[k * VN], y, A[k * VN + 1]); o.n.push(0, 127, 0, 0); o.m.push(Math.max(0, Math.min(255, (y - A[k * VN + Y]) * 60 + 60)), y < 3.2 ? 255 : y > 9 || c > 2 && y > 6.5 ? 0 : 200, A[k * VN] > -3500 && A[k * VN] < -2780 && A[k * VN + 1] < 372 && A[k * VN + 1] > -240 ? 255 : 0, 0); o.u.push(0, 0); map.set(k, i); } return i; };
    for (let j = 1; j <= n; j++) for (let i = 1; i <= n; i++) { const k = j * N + i, q = [k, k + N, k + 1, k + N + 1]; let any = false, low = false; for (const e of q) if (wy[e] > NOWATER) { any = true; if (A[e * VN + Y] < wy[e] + .15) low = true; } if (any && low) { const [a, b, d, e] = q.map(v); o.i.push(a, b, d, e, d, b); } } }

  // coarse ground for the middle and far distance
  const tmp = new Float64Array(NF);
  function* far(x0, z0, c, n) { const o = new Out(), w = new Out(), N = n + 3; if (!lat.A || lat.A.length !== N * N * VN) lat.A = new Float64Array(N * N * VN); const A = new Float64Array(N * N * VN), wy = new Float64Array(N * N);
    for (let j = 0; j < N; j++) { for (let i = 0; i < N; i++) { const x = x0 + (i - 1) * c, z = z0 + (j - 1) * c, k = (j * N + i) * VN; farAt ? farAt(x, z, tmp) : F.evaluate(x, z, tmp, false); A[k] = x; A[k + 1] = z; A[k + Y] = tmp[G]; wy[j * N + i] = tmp[WY]; } if (j % 3 === 2) yield; }
    for (let j = 1; j <= n + 1; j++) for (let i = 1; i <= n + 1; i++) { const k = (j * N + i) * VN, a = (A[k - VN + Y] - A[k + VN + Y]) / (2 * c), b = (A[k - N * VN + Y] - A[k + N * VN + Y]) / (2 * c), l = 127 / Math.hypot(a, 1, b); o.p.push(A[k], A[k + Y], A[k + 1]); o.n.push(a * l, l, b * l, 0); o.m.push(M.far, 0, 0, 0); o.w.push(0, 0, 0, 0); o.u.push(0, 0); }
    const R = n + 1; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * R + i; o.i.push(k, k + R, k + 1, k + R + 1, k + 1, k + R); }
    const edge = [], dep = 1 + c * .35; for (let i = 0; i < n; i++) edge.push([i, i + 1], [n * R + i, n * R + i + 1], [i * R, (i + 1) * R], [i * R + n, (i + 1) * R + n]);
    for (const [a, b] of edge) { const k = o.p.length / 3; for (const q of [a, b]) { o.p.push(o.p[q * 3], o.p[q * 3 + 1] - dep, o.p[q * 3 + 2]); o.n.push(o.n[q * 4], o.n[q * 4 + 1], o.n[q * 4 + 2], 0); o.m.push(M.far, 0, 0, 0); o.w.push(0, 0, 0, 0); o.u.push(0, 0); } o.i.push(a, b, k + 1, a, k + 1, k, a, k + 1, b, a, k, k + 1); }
    lat.A = A; lat.wy = wy; Object.assign(lat, { x0, z0, c, n }); waterMesh(w, c, n); return { o, w }; }
  return { ground, far, drape, offStreet, onStreet, emit, lat, sample, VN };
}
