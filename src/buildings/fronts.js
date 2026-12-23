// Fronts of surveyed suburban houses: garage wings, gables placed one by one, porches that turn the corner. Used by houseShell when a spec asks for them:
//   wg [x, z, half width, half depth, end 1 gable | 2 hip, rise, doors 1 | 2, ridge across the front] one-storey garage wing; x, z its middle, turned like the front wall
//   gb [[x, z, width, height, face 'w' window | 'v' vent | 0, bay colour, bay window sill]] gables on the eaves of the front wall nearest x, z; with a bay colour a shingled bay runs up to it
//   pl {s side it wraps -1 | 1 | 0, d depth, w width round the corner, l length back along the side} porch on square posts, no railing
import { L, WIN, roof } from './geom.js';
const pt = (e, u, d = 0) => [e.ax + e.dx * u + e.nx * d, e.az + e.dz * u + e.nz * d];
export const wallTop = (P, e, u) => { for (const q of P.lows || []) if (q[0] === e && u > q[1] && u < q[2]) return q[3]; return P.fy + P.H; };
const panel = (B, e, u0, u1, d, y0, y1, o) => { B.facade(o); B.W = u1 - u0; B.H = o.hh ?? y1 - o.fy; const a = pt(e, u0, d), b = pt(e, u1, d); B.wall(a[0], a[1], b[0], b[1], y0, y1, o.fy); };
// the wall facing the way the front does that is nearest a point (any wall when F is null)
export function wallAt(P, x, z, F = P.front) { let b = null, bd = 1e9; for (const e of P.E) { if (F && e.nx * F.nx + e.nz * F.nz < .8) continue; const u = Math.max(0, Math.min(e.l, (x - e.ax) * e.dx + (z - e.az) * e.dz)), d = Math.hypot(e.ax + e.dx * u - x, e.az + e.dz * u - z); if (d < bd) { bd = d; b = { e, u }; } } return b; }
export function wingSpan(P) { const [x, z, hw] = P.wg, e = P.front, c = (x - e.ax) * e.dx + (z - e.az) * e.dz; return [c - hw, c + hw]; } // stretch of the front wall it hides

export function wing(B, P, hAt, fa, ro, far) {
  const [x, z, hw, hd, end = 2, rise = 1.4, doors = 2, across = 0] = P.wg, F = P.front, c = (a, b) => [x + F.dx * a * hw + F.nx * b * hd, z + F.dz * a * hw + F.nz * b * hd], m = c(0, 1), gy = hAt(m[0] + F.nx * .4, m[1] + F.nz * .4) + .06, y0 = P.lo - .5, t = gy + 2.75;
  const E = [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]].map(([a, b, p, q]) => { const A = c(a, b), C = c(p, q), l = Math.hypot(C[0] - A[0], C[1] - A[1]), dx = (C[0] - A[0]) / l, dz = (C[1] - A[1]) / l; return { ax: A[0], az: A[1], dx, dz, nx: -dz, nz: dx, l }; });
  P.wgE = E; P.wgT = t; P.wgY = gy; const st = P.gst || P.stone, w = E[0].l, side = { ...fa, fy: gy, win: 0, mask: 0, col: P.cs || P.col, hh: 3 };
  panel(B, E[0], 0, w, 0, y0, t, { ...fa, fy: gy, win: WIN.OVERHEAD, bay: w / doors, ww: doors > 1 ? Math.min(2.45, w / 2 - .6) : Math.min(4.9, w - .8), wh: 2.15, sill: .02, mask: doors > 1 ? 3 : 1, hh: 9, trim: P.gdc || 0xe9e9e5, col: st || P.col, layer: st ? L.STONE : P.layer });
  for (const e of E.slice(1)) panel(B, e, 0, e.l, 0, y0, t, side);
  const r = across ? { cx: x, cz: z, ux: F.dx, uz: F.dz, hl: hw, hw: hd, a: 1, b: 1 } : { cx: x, cz: z, ux: F.nx, uz: F.nz, hl: hd, hw, a: 1, b: 1 };
  roof(B, r, t, rise, { ...ro, end, attic: false, gable: { ...side, fy: t, col: P.col } });
}

export function gables(B, P, sl, fa, ro) {
  for (const [x, z, w, h, face, bay, sill = 1.35] of P.gb) {
    const q = wallAt(P, x, z); if (!q) continue; const { e, u } = q, t = wallTop(P, e, u), own = P.end === 1 && P.rects.find((r, i) => (!i || r.out >= .5) && Math.abs(r.ux * e.nx + r.uz * e.nz) > .8 && Math.abs((pt(e, u)[0] - r.cx) * e.nx + (pt(e, u)[1] - r.cz) * e.nz - r.hl) < .5 && Math.abs((pt(e, u)[0] - r.cx) * e.dx + (pt(e, u)[1] - r.cz) * e.dz) < r.hw), over = own && h > sl * own.hw + .5, out = over ? .6 : own ? 0 : bay ? .5 : .38, dep = h / Math.max(sl, .3) + .9, c = pt(e, u, out - dep / 2), win = face === 'w' && h > 1.1;
    if (own && !over) { if (face) { const m = (own.cx - e.ax) * e.dx + (own.cz - e.az) * e.dz; B.mat(0, P.trim); B.onWall(e, m, .44, t + sl * own.hw * .4, .44, .14); } continue; } // the wing ends in a gable of its own there
    roof(B, { cx: c[0], cz: c[1], ux: e.nx, uz: e.nz, hl: dep / 2, hw: w / 2, a: 0, b: 1 }, t, h, { ...ro, end: 1, eave: .22, rake: .2, attic: win, gable: { ...fa, layer: bay ? L.CEDAR : P.layer, col: bay ? parseInt(bay, 16) : P.col, win: win ? WIN.GRID : 0, ww: Math.min(.9, w * .22), wh: Math.min(.9, h * .45), sill: h * .16, bay: 12.7, fh: 12 } });
    if (over) { const q = (k, d) => { const p = pt(e, u + k * w / 2, d); return [p[0], t, p[1]]; }; B.mat(0, P.trim); B.quad(...q(1, out), ...q(-1, out), ...q(-1, 0), ...q(1, 0)); } // soffit
    if (face === 'v') { B.mat(0, P.trim); B.onWall(e, u, .44, t + h * .36, .44, .05, true, out); }
    if (bay && P.floors > 1) { const k = w / 2 - .12, y = P.fy + P.fh + .1, o = { ...fa, layer: L.CEDAR, col: parseInt(bay, 16), win: WIN.GRID, ww: .62, wh: .85, sill, bay: 12.7, fh: 6, hh: 6, mask: 1, fy: P.fy + P.fh }; panel(B, e, u - k, u + k, .46, y, t, o); const n = { ...o, win: 0, mask: 0 }; B.facade(n); B.W = .46; B.H = 6; for (const s of [-1, 1]) { const a = pt(e, u + s * k, 0), b = pt(e, u + s * k, .46); s < 0 ? B.wall(a[0], a[1], b[0], b[1], y, t, n.fy) : B.wall(b[0], b[1], a[0], a[1], y, t, n.fy); } }
  }
}

export function porchL(B, P, hAt) {
  const e = P.front, { s = 0, d = 1.8, w = 1.6, l = 4 } = P.pl, fy = P.fy, dk = fy - .06, hi = fy + P.fh - .02, lo = hi - .5; let [a, b] = P.doorSpan; if (!s) { a += .05; b -= .05; } else if (s > 0) a += .03; else b -= .03;
  const c = s < 0 ? a : b, o = c + s * w, A = Math.min(a, o), C = Math.max(b, o), m = pt(e, P.doorU, d + .4), g = hAt(m[0], m[1]); // c the house corner it turns, o its outer line
  const low = Math.min(...[[A, d], [C, d], [o, -l]].map(q => { const p = pt(e, q[0], q[1]); return hAt(p[0], p[1]); }), g) - .4, slab = (u0, u1, d0, d1) => { const q = pt(e, (u0 + u1) / 2, (d0 + d1) / 2); B.box(q[0], low, q[1], e.dx, e.dz, (u1 - u0) / 2, dk - low, (d1 - d0) / 2); };
  B.mat(L.BOARD, 0x8b7f70); slab(A, C, 0, d); if (s) slab(Math.min(c, o), Math.max(c, o), -l, 0); P.deck = { a, b, d, y: dk, g, u: P.doorU, wood: 1, nr: 1 };
  const V = (u, q, y) => { const p = pt(e, u, q); return [p[0], y, p[1]]; }, Q = (...v) => B.quad(...v[0], ...v[1], ...v[2], ...v[3]), ov = .28, D = d + ov, O = o + s * ov, L0 = s < 0 ? O : a, R0 = s > 0 ? O : b;
  B.mat(L.SHINGLE, P.roofCol); Q(V(L0, D, lo), V(R0, D, lo), V(b, 0, hi), V(a, 0, hi)); if (s > 0) Q(V(O, D, lo), V(O, -l, lo), V(c, -l, hi), V(c, 0, hi)); if (s < 0) Q(V(O, -l, lo), V(O, D, lo), V(c, 0, hi), V(c, -l, hi));
  B.mat(0, P.trim); Q(V(L0, D, lo - .2), V(R0, D, lo - .2), V(R0, D, lo), V(L0, D, lo)); Q(V(R0, D, lo - .2), V(L0, D, lo - .2), V(s < 0 ? O : a, 0, lo - .2), V(s > 0 ? O : b, 0, lo - .2));
  if (s > 0) { Q(V(O, D, lo - .2), V(O, -l, lo - .2), V(O, -l, lo), V(O, D, lo)); Q(V(O, 0, lo - .2), V(c, 0, lo - .2), V(c, -l, lo - .2), V(O, -l, lo - .2)); Q(V(O, -l, lo - .2), V(c, -l, lo - .2), V(c, -l, hi), V(O, -l, lo)); }
  if (s < 0) { Q(V(O, -l, lo - .2), V(O, D, lo - .2), V(O, D, lo), V(O, -l, lo)); Q(V(c, 0, lo - .2), V(O, 0, lo - .2), V(O, -l, lo - .2), V(c, -l, lo - .2)); Q(V(c, -l, lo - .2), V(O, -l, lo - .2), V(O, -l, lo), V(c, -l, hi)); }
  if (s <= 0) Q(V(b, 0, lo - .2), V(b, D, lo - .2), V(b, D, lo), V(b, 0, hi)); if (s >= 0) Q(V(a, D, lo - .2), V(a, 0, lo - .2), V(a, 0, hi), V(a, D, lo)); // open ends
  const post = (u, q) => { const p = pt(e, u, q); B.box(p[0], dk, p[1], e.dx, e.dz, .085, lo - .2 - dk, .085, false, false); }, u0 = A + .14, u1 = C - .14, n = Math.max(1, Math.round((u1 - u0) / 2.7)); for (let i = 0; i <= n; i++) post(u0 + (u1 - u0) * i / n, d - .13); if (s) { const k = Math.max(1, Math.round(l / 2.6)); for (let i = 1; i <= k; i++) post(o - s * .14, d - .13 - (d + l - .26) * i / k); }
}
// corner boards of the garage wing (close up)
export function wingTrim(B, P) { if (!P.wgE) return; B.mat(0, P.trim); const f = P.wgE[0]; for (const u of [.055, f.l - .055]) B.onWall(f, u, .11, P.wgY - .02, P.wgT - P.wgY, .025, false); }
