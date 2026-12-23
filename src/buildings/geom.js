// Geometry writer: every building surface goes into one vertex format drawn by one material (see material.js).
import * as THREE from 'three';

export const L = { SMOOTH: 0, BRICK: 1, VINYL: 2, CEDAR: 3, SHINGLE: 4, STONE: 5, METAL: 6, PRECAST: 7, BLOCK: 8, SEAM: 9, FLAT: 10, BOARD: 11 };
// window types understood by the shader
export const WIN = { PLAIN: -1, NONE: 0, HUNG: 1, SLIDER: 2, PICTURE: 3, GRID: 4, PUNCH: 5, RIBBON: 6, CURTAIN: 7, GOTHIC: 8, ARCH: 9, OVERHEAD: 10, LOUVRE: 12, HOTEL: 13, FINS: 14, SEG: 15 };
const cols = new Map();
export function hex(h) { let c = cols.get(h); if (!c) cols.set(h, c = [(h >> 16) & 255, (h >> 8) & 255, h & 255]); return c; }

export class Buf {
  constructor(n = 4096) { this.vmax = n; this.nv = 0; this.ni = 0; this.alloc(n); this.idx = new Uint32Array(n * 2); this.reset(); }
  alloc(n) {
    const g = (T, k, o) => { const a = new T(n * k); if (o) a.set(o); return a; };
    this.P = g(Float32Array, 3, this.P); this.N = g(Int8Array, 4, this.N); this.U = g(Float32Array, 4, this.U); this.S = g(Float32Array, 4, this.S);
    this.D = g(Uint8Array, 4, this.D); this.E = g(Uint8Array, 4, this.E); this.C = g(Uint8Array, 4, this.C); this.T = g(Uint8Array, 4, this.T); this.vmax = n;
  }
  reset() { this.nv = this.ni = 0; this.layer = 0; this.win = -1; this.seed = 0; this.mask = 0; this.W = this.H = 1; this.d = [60, 55, 20, 26]; this.e = [16, 0, 0, 255]; this.c = [200, 200, 200, 0]; this.t = [230, 230, 226, 0]; return this; }
  // plain material: no windows, colour + texture layer
  mat(layer, col, ca = 0) { this.layer = layer; this.win = -1; this.mask = 0; const h = hex(col); this.c[0] = h[0]; this.c[1] = h[1]; this.c[2] = h[2]; this.c[3] = ca; return this; }
  // facade: o = {layer,win,col,trim,glass(0..255 coating),bay,fh,ww,wh,sill,gh,gs,seed}
  facade(o) {
    this.layer = o.layer; this.win = o.win; this.seed = o.seed || 0; let h = hex(o.col); const c = this.c, t = this.t, d = this.d, e = this.e; c[0] = h[0]; c[1] = h[1]; c[2] = h[2]; c[3] = o.k > 1 ? o.k * 40 + Math.min(39, Math.round((o.gap ?? .16) / .02)) : 0; /* windows per bay and the gap between them */
    h = hex(o.trim ?? 0xe8e8e4); t[0] = h[0]; t[1] = h[1]; t[2] = h[2]; t[3] = o.glass || 0;
    d[0] = Math.min(255, (o.bay || 3) * 20 + .5); d[1] = Math.min(255, (o.fh || 3) * 20 + .5); d[2] = Math.min(255, (o.ww || 1) * 20 + .5); d[3] = Math.min(255, (o.wh || 1.4) * 20 + .5);
    e[0] = (o.sill ?? .9) * 20 + .5; e[1] = (o.gh || 0) * 20 + .5; e[2] = o.gs || 0; e[3] = 255; this.mask = o.mask ?? -1; return this;
  }
  v(x, y, z, nx, ny, nz, u, v) {
    if (this.nv >= this.vmax) this.alloc(this.vmax * 2);
    const i = this.nv++, a = i * 3, b = i * 4, { P, N, U, S, D, E, C, T, c, t, d, e } = this;
    P[a] = x; P[a + 1] = y; P[a + 2] = z; N[b] = nx * 127; N[b + 1] = ny * 127; N[b + 2] = nz * 127; U[b] = u; U[b + 1] = v; U[b + 2] = this.W; U[b + 3] = this.H;
    S[b] = this.layer; S[b + 1] = this.win; S[b + 2] = this.seed; S[b + 3] = this.mask;
    for (let k = 0; k < 4; k++) { D[b + k] = d[k]; E[b + k] = e[k]; C[b + k] = c[k]; T[b + k] = t[k]; }
    return i;
  }
  tri(a, b, c) { if (this.ni + 3 > this.idx.length) { const n = new Uint32Array(this.idx.length * 2); n.set(this.idx); this.idx = n; } const I = this.idx; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; }
  // planar quad a,b,c,d counter-clockwise from outside; u along a->b, v along a->d, in metres
  quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u0 = 0, v0 = 0) {
    let ux = bx - ax, uy = by - ay, uz = bz - az;
    let ex = cx - ax, ey = cy - ay, ez = cz - az, fx = dx - bx, fy = dy - by, fz = dz - bz;
    let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; const nl = Math.hypot(nx, ny, nz); if (nl < 1e-6) return; nx /= nl; ny /= nl; nz /= nl;
    let ul = Math.hypot(ux, uy, uz); if (ul < 1e-5) { ux = cx - dx; uy = cy - dy; uz = cz - dz; ul = Math.hypot(ux, uy, uz) || 1; } ux /= ul; uy /= ul; uz /= ul;
    const wx = ny * uz - nz * uy, wy = nz * ux - nx * uz, wz = nx * uy - ny * ux, q = (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az; return this.v(x, y, z, nx, ny, nz, u0 + px * ux + py * uy + pz * uz, v0 + px * wx + py * wy + pz * wz); };
    const a = q(ax, ay, az), b = q(bx, by, bz), c = q(cx, cy, cz), d = q(dx, dy, dz); this.tri(a, b, c); this.tri(a, c, d);
  }
  tri3(ax, ay, az, bx, by, bz, cx, cy, cz, u0 = 0, v0 = 0) {
    const i = this.nv; this.quad(ax, ay, az, bx, by, bz, cx, cy, cz, cx, cy, cz, u0, v0); if (this.nv > i) { this.nv = i + 3; this.ni -= 3; }
  }
  // vertical wall from (ax,az) to (bx,bz), outside on the right-hand side; v is height above floor fy
  wall(ax, az, bx, bz, y0, y1, fy, u0 = 0, y1b = y1) {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < .02 || (y1 <= y0 && y1b <= y0)) return;
    if (this.front && (this.e[2] === 1 || this.e[2] === 2) && this.win >= -.5 && y0 < fy + .5) { const t = fy + Math.floor(this.e[1]) / 20; if (t <= Math.min(y1, y1b) + .03 && this.front(this, ax, az, bx, bz, y0, t, fy, u0)) { if (y1 <= t + .03) return; y0 = t; } } // a shopfront drawn elsewhere: keep only the wall above it
    const nx = -dz / l, nz = dx / l;
    const a = this.v(ax, y0, az, nx, 0, nz, u0, y0 - fy), b = this.v(bx, y0, bz, nx, 0, nz, u0 + l, y0 - fy), c = this.v(bx, y1b, bz, nx, 0, nz, u0 + l, y1b - fy), d = this.v(ax, y1, az, nx, 0, nz, u0, y1 - fy);
    this.tri(a, b, c); this.tri(a, c, d);
  }
  // oriented box. (ux,uz) = unit axis of half-length hu; other horizontal axis half hw. faces: skip bottom unless asked
  box(cx, y0, cz, ux, uz, hu, h, hw, bottom = false, top = true) {
    const vx = -uz, vz = ux, y1 = y0 + h, p = (a, b) => [cx + ux * a * hu + vx * b * hw, cz + uz * a * hu + vz * b * hw];
    const A = p(-1, 1), B = p(1, 1), C = p(1, -1), D = p(-1, -1);
    this.wall(A[0], A[1], B[0], B[1], y0, y1, y0); this.wall(B[0], B[1], C[0], C[1], y0, y1, y0); this.wall(C[0], C[1], D[0], D[1], y0, y1, y0); this.wall(D[0], D[1], A[0], A[1], y0, y1, y0);
    if (top) this.quad(A[0], y1, A[1], B[0], y1, B[1], C[0], y1, C[1], D[0], y1, D[1]);
    if (bottom) this.quad(D[0], y0, D[1], C[0], y0, C[1], B[0], y0, B[1], A[0], y0, A[1]);
  }
  // box hung on a wall: at distance u along edge e, from height y0, protruding d
  onWall(e, u, w, y0, h, d, bottom = true, off = 0) { const cx = e.ax + e.dx * u + e.nx * (off + d / 2), cz = e.az + e.dz * u + e.nz * (off + d / 2); this.box(cx, y0, cz, e.dx, e.dz, w / 2, h, d / 2, bottom); }
  // cylinder / cone frustum with n sides
  tube(cx, cz, y0, y1, r0, r1, n = 12, cap = true, phase = 0, bottom = false) {
    const s = Math.PI * 2 / n; let pa = null; const sl = (r0 - r1) / (y1 - y0 || 1), sq = Math.hypot(1, sl);
    for (let i = 0; i <= n; i++) {
      const t = phase + i * s, c = Math.cos(t), q = Math.sin(t), u = i * s * Math.max(r0, r1);
      const a = this.v(cx + c * r0, y0, cz + q * r0, c / sq, sl / sq, q / sq, u, 0), b = this.v(cx + c * r1, y1, cz + q * r1, c / sq, sl / sq, q / sq, u, y1 - y0);
      if (pa) { this.tri(pa[0], pa[1], b); this.tri(pa[0], b, a); } pa = [a, b];
    }
    const disc = (y, r, up) => { const o = this.v(cx, y, cz, 0, up, 0, 0, 0), f = this.nv; for (let i = 0; i <= n; i++) { const t = phase + i * s; this.v(cx + Math.cos(t) * r, y, cz + Math.sin(t) * r, 0, up, 0, Math.cos(t) * r, Math.sin(t) * r); if (i) up > 0 ? this.tri(o, f + i, f + i - 1) : this.tri(o, f + i - 1, f + i); } };
    if (cap && r1 > .01) disc(y1, r1, 1); if (bottom) disc(y0, r0, -1);
  }
  // flat polygon cap at height y
  cap(p, y, holes = null, down = false) {
    const pts = []; for (let i = 0; i < p.length; i += 2) pts.push(new THREE.Vector2(p[i], p[i + 1])); const hs = (holes || []).map(h => { const r = []; for (let i = 0; i < h.length; i += 2) r.push(new THREE.Vector2(h[i], h[i + 1])); return r; });
    const f = THREE.ShapeUtils.triangulateShape(pts, hs), all = pts.concat(...hs), o = this.nv, x0 = p[0], z0 = p[1]; for (const q of all) this.v(q.x, y, q.y, 0, down ? -1 : 1, 0, q.x - x0, q.y - z0);
    for (const [a, b, c] of f) { const A = all[a], B = all[b], C = all[c], cr = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x); if ((cr < 0) !== down) this.tri(o + a, o + b, o + c); else this.tri(o + a, o + c, o + b); }
  }
  build(material) {
    if (!this.ni) return null; const g = new THREE.BufferGeometry(), n = this.nv, a = (name, A, k, norm) => { const at = new THREE.BufferAttribute(A.slice(0, n * k), k, norm); at.onUpload(drop); g.setAttribute(name, at); };
    a('position', this.P, 3); a('normal', this.N, 4, true); a('aU', this.U, 4); a('aS', this.S, 4); a('aD', this.D, 4); a('aE', this.E, 4); a('aC', this.C, 4, true); a('aT', this.T, 4, true);
    const ix = new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.idx.subarray(0, this.ni)) : this.idx.slice(0, this.ni), 1); ix.onUpload(drop); g.setIndex(ix);
    let P = this.P, x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < n * 3; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    g.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
  }
}
function drop() { if (!globalThis.__keepGeometry) this.array = null; } // tools/front-check.py keeps them

// footprint moved inwards by d (outwards when negative), mitred
export function inset(E, d) { const n = E.length, o = []; for (let i = 0; i < n; i++) { const a = E[(i + n - 1) % n], b = E[i], c = Math.max(.35, 1 + a.nx * b.nx + a.nz * b.nz); o.push(b.ax - (a.nx + b.nx) / c * d, b.az - (a.nz + b.nz) / c * d); } return o; }
export function area(p) { let a = 0; const n = p.length; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a / 2; }
export function inside(p, x, z) { let r = false; const n = p.length; for (let i = 0, j = n - 2; i < n; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; }
export function centroid(p) { let a = 0, x = 0, z = 0; const n = p.length, ox = p[0], oz = p[1]; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n, ax = p[i] - ox, az = p[i + 1] - oz, bx = p[j] - ox, bz = p[j + 1] - oz, c = ax * bz - bx * az; a += c; x += (ax + bx) * c; z += (az + bz) * c; } return Math.abs(a) < 1e-6 ? [ox, oz] : [ox + x / (3 * a), oz + z / (3 * a)]; }
// edges with outward normals. Footprints are stored counter-clockwise seen from above; near-collinear vertices are merged.
export function edges(p, hole = false) {
  let q = p; if ((area(p) > 0) !== hole) { q = []; for (let i = p.length - 2; i >= 0; i -= 2) q.push(p[i], p[i + 1]); }
  const v = [], n = q.length; for (let i = 0; i < n; i += 2) { const a = (i + n - 2) % n, b = (i + 2) % n, ux = q[i] - q[a], uz = q[i + 1] - q[a + 1], wx = q[b] - q[i], wz = q[b + 1] - q[i + 1], lu = Math.hypot(ux, uz), lw = Math.hypot(wx, wz); if (lu < .05 || (Math.abs(ux * wz - uz * wx) < .03 * lu * lw && ux * wx + uz * wz > 0)) continue; v.push(q[i], q[i + 1]); }
  const o = [], m = v.length; for (let i = 0; i < m; i += 2) { const j = (i + 2) % m, dx = v[j] - v[i], dz = v[j + 1] - v[i + 1], l = Math.hypot(dx, dz); if (l < .05) continue; o.push({ ax: v[i], az: v[i + 1], bx: v[j], bz: v[j + 1], dx: dx / l, dz: dz / l, nx: -dz / l, nz: dx / l, l }); }
  o.poly = v; return o;
}
// Cover a mostly right-angled footprint with rectangles for roofs. Returns [{cx,cz,ux,uz,hl,hw,a,b}] main first, or null when too irregular.
export function rects(E, maxN = 5) {
  let best = null; for (const e of E) if (!best || e.l > best.l) best = e; if (!best) return null; const ux = best.dx, uz = best.dz; let per = 0, sq = 0; for (const e of E) { const d = Math.abs(e.dx * ux + e.dz * uz); per += e.l; if (d < .14 || d > .99) sq += e.l; } if (sq < per * .72) return null;
  const v = E.poly, X = [], Z = [], q = []; for (let i = 0; i < v.length; i += 2) { const a = v[i] * ux + v[i + 1] * uz, b = -v[i] * uz + v[i + 1] * ux; q.push(a, b); X.push(a); Z.push(b); }
  const uniq = A => { A.sort((a, b) => a - b); const o = [A[0]]; for (let i = 1; i < A.length; i++) if (A[i] - o[o.length - 1] > .55) o.push(A[i]); if (A[A.length - 1] - o[o.length - 1] > .1) o[o.length - 1] = A[A.length - 1]; return o; };
  const xs = uniq(X), zs = uniq(Z), nx = xs.length - 1, nz = zs.length - 1; if (nx < 1 || nz < 1 || nx > 22 || nz > 22) return null;
  const ins = new Uint8Array(nx * nz), cov = new Uint8Array(nx * nz), ar = new Float32Array(nx * nz); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { ins[j * nx + i] = inside(q, (xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2) ? 1 : 0; ar[j * nx + i] = (xs[i + 1] - xs[i]) * (zs[j + 1] - zs[j]); }
  const out = []; let main = null;
  for (let k = 0; k < maxN; k++) {
    let ba = 0, R = null;
    for (let j0 = 0; j0 < nz; j0++) { const ok = new Uint8Array(nx).fill(1), gain = new Float32Array(nx), tot = new Float32Array(nx); for (let j1 = j0; j1 < nz; j1++) { let run = 0, rt = 0, st = 0; for (let i = 0; i < nx; i++) { const c = j1 * nx + i; if (!ins[c]) ok[i] = 0; else { tot[i] += ar[c]; if (!cov[c]) gain[i] += ar[c]; } if (!ok[i]) { run = rt = 0; st = i + 1; continue; } run += gain[i]; rt += tot[i]; const s = run + rt * .001; if (s > ba) { ba = s; R = [st, i, j0, j1]; } } } }
    if (!R) break; let un = 0; for (let j = R[2]; j <= R[3]; j++) for (let i = R[0]; i <= R[1]; i++) { if (!cov[j * nx + i]) un += ar[j * nx + i]; cov[j * nx + i] = 1; } if (un < 3) break;
    const r = { x0: xs[R[0]], x1: xs[R[1] + 1], z0: zs[R[2]], z1: zs[R[3] + 1], a: 1, b: 1 }; r.along = (r.x1 - r.x0) >= (r.z1 - r.z0);
    if (!main) main = r; else {
      const m = main, X0 = r.x0 < m.x0 - .3, X1 = r.x1 > m.x1 + .3, Z0 = r.z0 < m.z0 - .3, Z1 = r.z1 > m.z1 + .3; // which sides stick out of the main block
      if ((Z0 || Z1) && !(X0 || X1)) { r.along = false; if (Z0 !== Z1) { const w = (r.x1 - r.x0) / 2 + .1, c = m.along ? (m.z0 + m.z1) / 2 : Z1 ? m.z1 - w : m.z0 + w; if (Z1) { r.z0 = Math.max(r.z0, c); r.a = 0; } else { r.z1 = Math.min(r.z1, c); r.b = 0; } } }
      else if ((X0 || X1) && !(Z0 || Z1)) { r.along = true; if (X0 !== X1) { const w = (r.z1 - r.z0) / 2 + .1, c = !m.along ? (m.x0 + m.x1) / 2 : X1 ? m.x1 - w : m.x0 + w; if (X1) { r.x0 = Math.max(r.x0, c); r.a = 0; } else { r.x1 = Math.min(r.x1, c); r.b = 0; } } }
      r.out = Math.max(X0 ? m.x0 - r.x0 : 0, X1 ? r.x1 - m.x1 : 0, Z0 ? m.z0 - r.z0 : 0, Z1 ? r.z1 - m.z1 : 0);
    }
    out.push(r);
  }
  if (!main) return null;
  return out.map(r => { const a = (r.x0 + r.x1) / 2, b = (r.z0 + r.z1) / 2, hx = (r.x1 - r.x0) / 2, hz = (r.z1 - r.z0) / 2, al = r.along; return { cx: a * ux - b * uz, cz: a * uz + b * ux, ux: al ? ux : -uz, uz: al ? uz : ux, hl: al ? hx : hz, hw: al ? hz : hx, a: r.a, b: r.b, out: r.out || 0 }; });
}
// Pitched roof over a rectangle. o = {col, layer, trim, end: 1 gable | 2 hip, gable: facade for gable walls, attic, gambrel, eave, rake, far}; r.a / r.b = 0 marks an end buried in another roof
export function roof(B, r, y, rise, o) {
  const { cx, cz, ux, uz, hl, hw } = r, vx = -uz, vz = ux, sl = rise / hw, oe = o.eave ?? .4, og = o.rake ?? .3, P = (l, s, h) => [cx + ux * l + vx * s, y + h, cz + uz * l + vz * s];
  const ea = r.a === 0 ? 0 : o.end, eb = r.b === 0 ? 0 : o.end, Q = (a, b, c, d, u = 0, v = 0) => B.quad(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2], u, v), T3 = (a, b, c) => B.tri3(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  const la = ea === 2 ? hl + oe : ea === 1 ? hl + og : hl, lb = eb === 2 ? hl + oe : eb === 1 ? hl + og : hl, hip = Math.min(hw, hl), ra = ea === 2 ? hl - hip : la, rb = eb === 2 ? hl - hip : lb, ye = -oe * sl, he = hw + oe, ft = .17, g = o.gambrel;
  B.mat(o.layer ?? L.SHINGLE, o.col); const y2 = g ? -oe * .3 : ye;
  for (const s of [1, -1]) {
    const f = (l, k, h) => P(l * s, k * s, h), a = s > 0 ? la : lb, b = s > 0 ? lb : la, c = s > 0 ? ra : rb, d = s > 0 ? rb : ra;
    if (g) { const kw = hw * .62, kh = rise * .66; Q(f(-a, he, y2), f(b, he, y2), f(b, kw, kh), f(-a, kw, kh)); Q(f(-a, kw, kh), f(b, kw, kh), f(b, 0, rise), f(-a, 0, rise)); }
    else Q(f(-a, he, ye), f(b, he, ye), f(d, 0, rise), f(-c, 0, rise), -a);
  }
  if (ea === 2) T3(P(-la, -he, ye), P(-la, he, ye), P(-ra, 0, rise)); if (eb === 2) T3(P(lb, he, ye), P(lb, -he, ye), P(rb, 0, rise));
  if (o.gable) for (const s of [1, -1]) if ((s > 0 ? eb : ea) === 1) { // gable wall
    const a = P(hl * s, hw * s, 0), b = P(hl * s, -hw * s, 0); B.facade(o.gable); B.W = hw * 2; B.H = rise; B.mask = o.attic ? 1 : 0; const nx = ux * s, nz = uz * s, v = (q, u, h) => B.v(q[0], q[1], q[2], nx, 0, nz, u, h);
    const i = v(a, 0, .01), j = v(b, hw * 2, .01); if (g) { const c = v(P(hl * s, -hw * .62 * s, rise * .66), hw * 1.62, rise * .66), e = v(P(hl * s, 0, rise), hw, rise), d = v(P(hl * s, hw * .62 * s, rise * .66), hw * .38, rise * .66); B.tri(i, j, c); B.tri(i, c, d); B.tri(d, c, e); } else { const k = v(P(hl * s, 0, rise), hw, rise); B.tri(i, j, k); }
  }
  if (o.far) return; B.mat(0, o.trim ?? 0xe6e6e2);
  for (const s of [1, -1]) { const f = (l, k, h) => P(l * s, k * s, h), a = s > 0 ? la : lb, b = s > 0 ? lb : la; Q(f(-a, he, y2 - ft), f(b, he, y2 - ft), f(b, he, y2), f(-a, he, y2)); if (oe > .05) Q(f(b, he, y2 - ft), f(-a, he, y2 - ft), f(-a, hw - .02, y2 - ft), f(b, hw - .02, y2 - ft)); }
  for (const s of [1, -1]) {
    const en = s > 0 ? eb : ea, l = (s > 0 ? lb : la) * s, w = (hl - .02) * s; if (!en) continue;
    if (en === 2) { Q(P(l, he * s, ye - ft), P(l, -he * s, ye - ft), P(l, -he * s, ye), P(l, he * s, ye)); Q(P(l, -he * s, ye - ft), P(l, he * s, ye - ft), P(w, he * s, ye - ft), P(w, -he * s, ye - ft)); continue; }
    const seg = g ? [[he, y2, hw * .62, rise * .66], [hw * .62, rise * .66, 0, rise]] : [[he, ye, 0, rise]];
    for (const [k0, h0, k1, h1] of seg) for (const t of [1, -1]) { const p = s * t, a = P(l, k0 * p, h0 - ft), b = P(l, k1 * p, h1 - ft), c = P(l, k1 * p, h1), d = P(l, k0 * p, h0), e = P(w, k0 * p, h0 - ft), f = P(w, k1 * p, h1 - ft); if (t > 0) { Q(a, b, c, d); if (og > .05) Q(b, a, e, f); } else { Q(b, a, d, c); if (og > .05) Q(a, b, f, e); } }
  }
}
