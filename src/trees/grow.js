// Grows trees: space-colonised limbs for broadleaves, whorls for conifers, card shells for shrubs and hedges.
// Vertex layout (shared with furniture): position, normal, uv, aux = (texture layer + 32 * lod, sway, flutter, ambient occlusion)
import * as THREE from 'three';
import { rng } from '../core/rng.js';
import { L } from './textures.js';

export class Mesher {
  constructor(lod = 0) { this.p = []; this.n = []; this.u = []; this.a = []; this.i = []; this.lod = lod; }
  v(x, y, z, nx, ny, nz, u, v, layer, sway, flut, ao) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.a.push(layer + 32 * this.lod, sway, flut, ao); return this.p.length / 3 - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aux', new THREE.Float32BufferAttribute(this.a, 4)); g.setIndex(this.i); return g; }
  // tube through pts [[x,y,z,r]...]
  tube(pts, sides, layer, { sway = () => 0, ao = () => 1, vs = .5, us = 1, cap = false } = {}) {
    let prev = -1, vv = 0, bx = 1, by = 0, bz = 0;
    for (let k = 0; k < pts.length; k++) {
      const P = pts[k], A = pts[Math.max(0, k - 1)], B = pts[Math.min(pts.length - 1, k + 1)]; let tx = B[0] - A[0], ty = B[1] - A[1], tz = B[2] - A[2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      if (!k && Math.abs(tx) > .9) { bx = 0; bz = 1; } let d = bx * tx + by * ty + bz * tz; bx -= d * tx; by -= d * ty; bz -= d * tz; l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l;
      const cx = ty * bz - tz * by, cy = tz * bx - tx * bz, cz = tx * by - ty * bx; if (k) vv += Math.hypot(P[0] - A[0], P[1] - A[1], P[2] - A[2]) * vs;
      const s = sway(P), o = ao(P), first = this.p.length / 3;
      for (let j = 0; j <= sides; j++) { const w = j / sides * Math.PI * 2, c = Math.cos(w), q = Math.sin(w), nx = bx * c + cx * q, ny = by * c + cy * q, nz = bz * c + cz * q; this.v(P[0] + nx * P[3], P[1] + ny * P[3], P[2] + nz * P[3], nx, ny, nz, j / sides * us, vv, layer, s, 0, o); }
      if (k) for (let j = 0; j < sides; j++) this.quad(prev + j, prev + j + 1, first + j + 1, first + j);
      prev = first;
      if (cap && k === pts.length - 1) { const c = this.v(P[0], P[1], P[2], tx, ty, tz, .5, .5, layer, s, 0, o); for (let j = 0; j < sides; j++) { const q = i => { const o3 = (first + i) * 3; return this.v(this.p[o3], this.p[o3 + 1], this.p[o3 + 2], tx, ty, tz, .5, .5, layer, s, 0, o); }, a = q(j), b = q(j + 1); this.i.push(c, a, b); } }
    }
  }
  box(x0, y0, z0, x1, y1, z1, layer, ao = 1, us = .5) {
    const f = (P, n, w, h) => { const k = P.map((q, i) => this.v(q[0], q[1], q[2], n[0], n[1], n[2], (i === 1 || i === 2 ? w : 0) * us, (i > 1 ? h : 0) * us, layer, 0, 0, ao)); this.quad(k[0], k[1], k[2], k[3]); }, X = x1 - x0, Y = y1 - y0, Z = z1 - z0;
    f([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], X, Y); f([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], X, Y);
    f([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], Z, Y); f([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], Z, Y);
    f([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], X, Z); f([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], X, Z);
  }
}
const norm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const sm = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

// ---------------------------------------------------------------- broadleaves
export function growBroadleaf(S, seed) {
  const r = rng(seed), H = S.h, B = S.base, CH = H - B, blobs = [], ga = 2.39996;
  for (let i = 0, a = r() * 6, guard = 0; i < S.blobs && guard++ < 900;) {
    const t = .03 + .94 * r(), e = S.env(t); if (r() > e * 1.05) continue; i++; a += ga + (r() - .5) * .5;
    const br = S.R * S.bf * (.78 + r() * .5) * (.72 + .28 * e), rr = Math.max(0, e * S.R - br * .8) * (i % 5 ? 1 : .45 * r()), lop = 1 + .12 * Math.sin(a * 1.3 + seed);
    blobs.push([Math.cos(a) * rr * lop, Math.min(H - br * .8, B + t * CH + (S.droopy ? -.12 * rr : 0)), Math.sin(a) * rr * lop, br]);
  }
  blobs.push([0, H - S.R * S.bf * .75, 0, S.R * S.bf * .9]);
  if (S.lean) for (const b of blobs) b[0] += S.lean * Math.min(1.15, b[1] / H * 1.25);
  // limbs
  const att = []; blobs.forEach((b, bi) => { for (let k = 0; k < 9; k++) { const u = r() * 2 - 1, a = r() * 6.283, q = b[3] * .85 * Math.cbrt(r()), s = Math.sqrt(1 - u * u); att.push([b[0] + Math.cos(a) * s * q, b[1] + u * q * .8, b[2] + Math.sin(a) * s * q, bi]); } });
  const D = Math.max(.28, H * .033), N = [], stems = S.stems || 1, add = (x, y, z, p) => { N.push({ x, y, z, p, c: [], A: 0 }); if (p >= 0) N[p].c.push(N.length - 1); return N.length - 1; };
  const root = add(0, -.15, 0, -1);
  for (let s = 0; s < stems; s++) {
    const a = s / stems * 6.283 + r(), k = stems > 1 ? .2 : .03 + r() * .03; let id = root, x = Math.cos(a) * (stems > 1 ? .16 : 0), z = Math.sin(a) * (stems > 1 ? .16 : 0), y = 0; const top = S.fork ? S.fork.h : B * (.86 + .2 * r()) + (S.leader || 0) * CH;
    id = add(x, 0, z, id); while (y < top) { y += D; x += (S.lean || 0) * D / H * 1.6 + Math.cos(a) * D * k + (r() - .5) * D * .09; z += Math.sin(a) * D * k + (r() - .5) * D * .09; id = add(x, y, z, id); }
    if (S.fork) for (let f = 0; f < S.fork.n; f++) { const b = f / S.fork.n * 6.283 + r() * .7, lean = S.fork.lean * (.75 + r() * .5); let q = id, X = x, Y = y, Z = z; for (let d = 0; d < S.fork.len; d += D) { const w = lean * (1 + d / S.fork.len * .5); X += Math.cos(b) * D * w + (r() - .5) * D * .15; Z += Math.sin(b) * D * w + (r() - .5) * D * .15; Y += D * Math.sqrt(Math.max(.1, 1 - w * w)); q = add(X, Y, Z, q); } }
  }
  const near = att.map(() => 0), nd = att.map(() => 1e9), alive = att.map(() => true), kill = D * 1.25; let from = 0;
  for (let it = 0; it < 70; it++) {
    for (let i = 0; i < att.length; i++) { if (!alive[i]) continue; const A = att[i]; for (let j = Math.max(1, from); j < N.length; j++) { const n = N[j]; if (n.y < B * .5) continue; const d = (n.x - A[0]) ** 2 + (n.y - A[1]) ** 2 + (n.z - A[2]) ** 2; if (d < nd[i]) { nd[i] = d; near[i] = j; } } if (nd[i] < kill * kill) alive[i] = false; }
    from = N.length; const g = new Map(); for (let i = 0; i < att.length; i++) { if (!alive[i]) continue; const n = N[near[i]], A = att[i], l = Math.sqrt(nd[i]); let q = g.get(near[i]); if (!q) g.set(near[i], q = [0, 0, 0, 0]); q[0] += (A[0] - n.x) / l; q[1] += (A[1] - n.y) / l; q[2] += (A[2] - n.z) / l; q[3]++; }
    if (!g.size) break;
    for (const [j, q] of g) { const n = N[j]; if (n.c.length > 3) { for (let i = 0; i < att.length; i++) if (near[i] === j) alive[i] = false; continue; } const p = N[Math.max(0, n.p)], pd = norm(n.x - p.x, n.y - p.y, n.z - p.z), d = norm(q[0] / q[3] + pd[0] * .45 + (r() - .5) * .3, q[1] / q[3] + pd[1] * .45 + .06 + (r() - .5) * .3, q[2] / q[3] + pd[2] * .45 + (r() - .5) * .3); add(n.x + d[0] * D, n.y + d[1] * D, n.z + d[2] * D, j); }
  }
  for (let i = N.length - 1; i > 0; i--) { const n = N[i]; if (!n.c.length) n.A = 1; N[n.p].A += n.A; }
  const R0 = S.dbh / 2, A0 = N[root].A, rad = n => Math.max(.009, R0 * Math.pow(n.A / A0, .52)), sway = P => .9 * (Math.max(0, P[1]) / H) ** 2;
  const chains = [], go = (start, parent) => { const pts = []; if (parent >= 0) { const p = N[parent]; pts.push([p.x, p.y, p.z, Math.min(rad(p) * .85, rad(N[start]) * 1.5)]); } let j = start; for (;;) { const n = N[j]; pts.push([n.x, n.y, n.z, rad(n)]); if (!n.c.length) break; let b = n.c[0]; for (const c of n.c) if (N[c].A > N[b].A) b = c; for (const c of n.c) if (c !== b) go(c, j); j = b; } for (let k = 0; k < 2; k++) for (let i = 1; i < pts.length - 1; i++) pts[i][3] = (pts[i - 1][3] + pts[i][3] * 2 + pts[i + 1][3]) / 4; chains.push(pts); }; go(root, -1);
  const bark = L[S.bark], meshes = [];
  for (let lod = 0; lod < 2; lod++) {
    const M = new Mesher(lod), rmin = lod ? .07 : .016;
    for (const c of chains) {
      if (c[0][3] < rmin && c[Math.min(1, c.length - 1)][3] < rmin) continue; let pts = c.filter((p, i) => p[3] >= rmin * .7 || i < 2); const trunk = c[0][1] < 0, st = lod ? 3 : trunk ? 1 : 2; pts = pts.filter((p, i) => i < (trunk ? 2 : 1) || i === pts.length - 1 || i % st === 0); if (pts.length < 2) continue;
      if (trunk) { const p = pts[1]; pts.splice(0, 2, [p[0], -.2, p[2], p[3] * 1.75], [p[0], .06, p[2], p[3] * 1.42], [p[0], .4, p[2], p[3] * 1.1]); }
      const R = pts[0][3], sides = lod ? (R > .1 ? 5 : 3) : R > .13 ? 9 : R > .05 ? 6 : R > .025 ? 4 : 3;
      M.tube(pts, sides, bark, { sway, us: Math.max(1, Math.round(R * 7)), vs: .55, ao: P => .45 + .55 * (1 - sm(B * .8, B + CH * .4, P[1])) });
    }
    const cc = B + CH * .42, count = Math.round(S.cards * (lod ? .2 : 1)), big = lod ? 1.95 : 1, tot = blobs.reduce((s, b) => s + b[3] * b[3], 0), rr = rng(seed + 5);
    for (const b of blobs) {
      const n = Math.max(3, Math.round(count * b[3] * b[3] / tot));
      for (let k = 0; k < n; k++) {
        const u = 1 - 2 * (k + .5) / n + (rr() - .5) * .25, a = k * ga + rr() * .8 + b[0], s = Math.sqrt(Math.max(0, 1 - u * u)), q = b[3] * (lod ? .5 + rr() * .35 : .42 + rr() * .55), bd = [Math.cos(a) * s, u, Math.sin(a) * s];
        card(M, b[0] + bd[0] * q, b[1] + bd[1] * q * (S.flat || .85), b[2] + bd[2] * q, bd, S.card * big * (.75 + rr() * .5), L[S.leaf], rr, (x, y, z) => {
          const dx = (x - b[0]) / b[3], dy = (y - b[1]) / b[3], dz = (z - b[2]) / b[3], d = Math.hypot(dx, dy, dz), c = norm(x / S.R, (y - cc) / (CH * .55), z / S.R), cd = Math.hypot(x / S.R, (y - cc) / (CH * .55), z / S.R);
          return [norm(dx / (d + .2) + c[0] * .75, dy / (d + .2) + c[1] * .75 + .12, dz / (d + .2) + c[2] * .75), (.3 + .7 * sm(.15, 1.05, d * (.8 + .25 * dy))) * (.42 + .58 * sm(.25, .95, cd)) * (.72 + .28 * sm(B, H, y))];
        }, H, S.droopy ? .5 : .12);
      }
    }
    meshes.push(M.geometry());
  }
  return meshes;
}
// one leaf-cluster card; bd = outward direction; shade(x,y,z) -> [normal, ao]
function card(M, x, y, z, bd, size, layer, r, shade, H, droop) {
  const n = norm(bd[0] * .6 + (r() - .5) * 1.3, bd[1] * .6 + .3 + (r() - .5) * 1.1, bd[2] * .6 + (r() - .5) * 1.3); let o = [bd[0] + (r() - .5) * .9, bd[1] * .5 + .15 - droop + (r() - .5) * .9, bd[2] + (r() - .5) * .9], d = o[0] * n[0] + o[1] * n[1] + o[2] * n[2]; o = norm(o[0] - d * n[0], o[1] - d * n[1], o[2] - d * n[2]);
  const s = [o[1] * n[2] - o[2] * n[1], o[2] * n[0] - o[0] * n[2], o[0] * n[1] - o[1] * n[0]], h = size * .5, fl = r() < .5 ? 1 : 0, id = [], sg = n[0] * bd[0] + n[1] * bd[1] + n[2] * bd[2] < 0 ? -.3 : .3, ph = r();
  for (let k = 0; k < 4; k++) { const e = k === 0 || k === 3 ? -1 : 1, f = k < 2 ? -1 : 1, X = x + s[0] * h * e + o[0] * h * f, Y = y + s[1] * h * e + o[1] * h * f, Z = z + s[2] * h * e + o[2] * h * f, [c, ao] = shade(X, Y, Z), q = norm(c[0] + n[0] * sg, c[1] + n[1] * sg, c[2] + n[2] * sg); id.push(M.v(X, Y, Z, q[0], q[1], q[2], (e * (fl ? 1 : -1) + 1) / 2, (f + 1) / 2, layer, .9 * (Math.max(0, Y) / H) ** 2, (f > 0 ? 1 : .35) * (.6 + ph * .8), ao)); }
  M.quad(id[0], id[1], id[2], id[3]);
}

// ---------------------------------------------------------------- conifers
export function growConifer(S, seed) {
  const meshes = [], H = S.h, layer = L[S.leaf];
  for (let lod = 0; lod < 2; lod++) {
    const r = rng(seed), M = new Mesher(lod), sway = P => .6 * (Math.max(0, P[1]) / H) ** 2, tr = [], lean = (r() - .5) * .02;
    for (let i = 0; i <= 6; i++) { const t = i / 6; tr.push([lean * H * t, i ? H * t * .985 : -.2, 0, Math.max(.014, S.dbh / 2 * (1 - t * .97) * (i ? 1 : 1.35))]); } M.tube(tr, lod ? 4 : 8, L.barkConifer, { sway, us: 2, vs: .5, ao: P => P[1] < S.base ? .8 : .4 });
    let y = S.base, w = 0;
    while (y < H * .985) {
      const t = (y - S.base) / (H - S.base), len = S.R * S.env(t) * (.82 + r() * .34), n = Math.max(3, Math.round((S.per || 6) * (.6 + .5 * (1 - t)))), a0 = w * 1.1 + r(), skip = lod && (w & 1);
      for (let k = 0; k < n; k++) {
        const a = a0 + k / n * 6.283 + (r() - .5) * .5, ln = Math.max(.22, len * (.72 + r() * .45)), yy = y + (r() - .5) * S.gap * .8, e = S.lift * (.1 + t) + S.e0 + (r() - .5) * .16, roll = r(), dead = r() < (S.thin || 0); if (skip || dead) continue;
        const f = (len, A, y0, r0, q, wd, seg) => strip(M, S, H, layer, r0, y0, A, len, e, q, wd, seg, t);
        if (lod) f(ln * 1.02, a, yy, 0, (roll - .5) * 1.1, ln * .98 + .1, 1);
        else {
          f(ln, a, yy, 0, .42 + roll * .3, ln * .74, 2); f(ln, a, yy, 0, -.42 - roll * .3, ln * .74, 2);
          if (ln > 1.25 && !S.plain) for (const s of [-1, 1]) f(ln * .62, a + s * .24, yy + Math.sin(e) * ln * .3 - S.droop * ln * .1, ln * .42, s * .5, ln * .55, 1);
        }
      }
      y += S.gap * (1 - .35 * t) * (.85 + r() * .3); w++;
    }
    for (let k = 0; k < (lod ? 2 : 3); k++) strip(M, S, H, layer, 0, H * .965 - .25, k * 2.1, Math.max(.4, H * .05), 1.5, k, .32, 1, 1); // leader
    meshes.push(M.geometry());
  }
  return meshes;
}
// a drooping branch strip starting r0 from the trunk
function strip(M, S, H, layer, r0, y0, a, len, e, roll, wid, seg, t) {
  const c = Math.cos(a), s = Math.sin(a), cr = Math.cos(roll), sr = Math.sin(roll); let x = r0, y = y0, el = e, pa, pb;
  for (let k = 0; k <= seg; k++) {
    const q = k / seg, px = -s * cr, py = sr, pz = c * cr, hw = wid / 2, ao = (.26 + .74 * sm(.05, .95, x / (S.R * Math.max(.12, S.env(t)) + .1))) * (.62 + .38 * t), nx = c * .75, nz = s * .75, ny = .62;
    const n1 = norm(nx + px * .35, ny + py * .3, nz + pz * .35), n2 = norm(nx - px * .35, ny - py * .3, nz - pz * .35), sw = .6 * (Math.max(0, y) / H) ** 2, fl = q * .9;
    const A = M.v(c * x - px * hw, y - py * hw, s * x - pz * hw, n2[0], n2[1], n2[2], 0, q, layer, sw, fl, ao), B = M.v(c * x + px * hw, y + py * hw, s * x + pz * hw, n1[0], n1[1], n1[2], 1, q, layer, sw, fl, ao);
    if (k) M.quad(pa, pb, B, A); pa = A; pb = B; const st = len / seg; x += Math.cos(el) * st; y += Math.sin(el) * st; el -= S.droop / seg;
  }
}

// ---------------------------------------------------------------- shrubs: leafy mounds; hedge units: clipped boxes
export function growShrub(S, seed) {
  const meshes = [], r0 = rng(seed), blobs = []; for (let i = 0; i < S.blobs; i++) { const a = i * 2.4 + r0(), q = i ? S.R * .5 * (.6 + r0() * .5) : 0, b = S.R * (.45 + r0() * .2); blobs.push([Math.cos(a) * q, Math.max(b * .55, S.h - b * .9 - q * .5 * r0()), Math.sin(a) * q, b]); }
  for (let lod = 0; lod < 2; lod++) {
    const M = new Mesher(lod), r = rng(seed + 3), big = lod ? 1.8 : 1, n = Math.round(S.cards * (lod ? .25 : 1) / blobs.length);
    if (!lod) for (let i = 0; i < 5; i++) { const a = i * 1.3 + r(); M.tube([[0, -.1, 0, .02], [Math.cos(a) * S.R * .3, S.h * .4, Math.sin(a) * S.R * .3, .014], [Math.cos(a) * S.R * .55, S.h * .75, Math.sin(a) * S.R * .55, .006]], 3, L.barkRough, { ao: () => .5 }); }
    for (const b of blobs) for (let k = 0; k < n; k++) { const u = 1 - 1.55 * (k + .5) / n, a = k * 2.39996 + r(), s = Math.sqrt(1 - u * u), q = b[3] * (.6 + r() * .4), d = [Math.cos(a) * s, u, Math.sin(a) * s]; card(M, b[0] + d[0] * q, Math.max(S.card * .3, b[1] + d[1] * q), b[2] + d[2] * q, d, S.card * big * (.75 + r() * .5), L[S.bloom && r() < S.bloom ? 'flowers' : S.leaf], r, (x, y, z) => [norm(d[0] + x / S.R * .5, d[1] + .3, d[2] + z / S.R * .5), .35 + .65 * sm(0, S.h * .8, y)], S.h * 3, 0); }
    meshes.push(M.geometry());
  }
  return meshes;
}
export function growHedge(S, seed) {
  const meshes = [];
  for (let lod = 0; lod < 2; lod++) {
    const M = new Mesher(lod), r = rng(seed), W = S.w / 2, D = S.d / 2, H = S.h, n = lod ? 34 : S.cards, sz = S.card * (lod ? 1.7 : 1); M.box(-W, 0, -D * .55, W, H * .86, D * .55, L.plain, .5); for (let i = 2; i < M.a.length; i += 4) M.a[i] = 62 * 65536 + 84 * 256 + 42;
    for (let k = 0; k < n; k++) { const f = r() * (H * 2 + D * 2), y0 = 0; let x = (((k * .618) % 1) - .5) * S.w * 1.02, y, z, d; if (f < H) { y = f; z = D; d = [0, .15, 1]; } else if (f < H * 2) { y = f - H; z = -D; d = [0, .15, -1]; } else { y = H; z = (r() - .5) * 2 * D; d = [0, 1, z / D * .4]; } if (k % 7 === 0) { x = (k % 2 ? W : -W) * .98; y = r() * H; z = (r() - .5) * 1.5 * D; d = [k % 2 ? 1 : -1, .2, 0]; } const j = y / H; z *= (1 - .18 * j) * (.84 + r() * .2); y = Math.min(y, H * (.93 + r() * .08)) + (lod ? 0 : .03); card(M, x, y, z, d, sz * (.8 + r() * .4), L[S.leaf], r, (X, Y, Z) => [norm(d[0] + X * .1, d[1] + .25, d[2]), .4 + .6 * sm(0, H * .85, Y)], H * 6, -.5); }
    meshes.push(M.geometry());
  }
  return meshes;
}
// ---------------------------------------------------------------- shaded-out dead stems with stubs of twigs, and fallen trunks under moss
export function growPole(S, seed) {
  return [0, 1].map(lod => { const r = rng(seed), M = new Mesher(lod), R = S.dbh / 2, lx = (r() - .5) * .5, lz = (r() - .5) * .5, H = S.h; M.tube([[0, -.15, 0, R * 1.25], [lx * .4, H * .45, lz * .4, R], [lx, H, lz, R * .35]], lod ? 3 : 5, L.barkConifer, { us: 1, vs: .5, ao: () => .55 });
    for (let k = 0; k < (lod ? 4 : 12); k++) { const y = 1 + k / (lod ? 4 : 12) * (H - 1.4), a = k * 2.4 + r(), l = .35 + r() * .55, x = lx * y / H, z = lz * y / H; M.tube([[x, y, z, .009], [x + Math.cos(a) * l, y + .02 - r() * .2, z + Math.sin(a) * l, .003]], 3, L.barkConifer, { ao: () => .5 }); } return M.geometry(); });
}
export function growLog(S, seed) {
  return [0, 1].map(lod => { const r = rng(seed), M = new Mesher(lod), R = .13 + r() * .05, Y = R * .75; M.tube([[-S.R, Y, 0, R * 1.1], [0, Y + .03, .06, R], [S.R, Y - .02, -.05, R * .75]], lod ? 4 : 8, L.barkConifer, { us: 2, vs: .5, ao: () => .75, cap: true });
    for (let k = 0; k < (lod ? 4 : 13); k++) { const x = (r() - .5) * 1.9 * S.R; card(M, x, Y + R * .9, (r() - .5) * R, [0, 1, 0], (lod ? .8 : .42) * (.7 + r() * .6), L.cedar, r, () => [[0, 1, 0], .8], 9, 0); }
    if (!lod) for (let k = 0; k < 5; k++) { const x = -S.R * .3 + r() * S.R * 1.2, a = r() * 3.14; M.tube([[x, Y, 0, .025], [x + .3, Y + Math.sin(a) * .7, Math.cos(a) * .7, .008]], 3, L.barkConifer, { ao: () => .6 }); } return M.geometry(); });
}
