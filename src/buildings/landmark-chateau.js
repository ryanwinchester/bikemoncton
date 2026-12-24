// Chateau Moncton: five storeys of pale block with pink bands and corner blocks over a grey ledgestone ground floor, an eight-sided turret on white columns at the street corner,
// five bays with steep roofs and louvred dormers between them, a set-back section and a low windowless wing at the east end, a raised terrace on the river side.
import { L, WIN as N, roof } from './geom.js';
import { base, sign, beam } from './landmarks.js';
import { cp, flat, TERRACE, WING, SIGN_WALLS, UX, UZ, D, LEN } from '../core/chateau-map.js';
const WALL = 0xece8dd, PINK = 0xdcae99, STONE = 0x918a7c, RED = 0xb5432e, FASC = 0x86301f, WHITE = 0xf5f3ee, RAIL = 0x6b2c22;
const G = 3.1, F0 = 3.3, FH = 3.05, EAVE = 15.9, TOWER = 16.8, BAND = 12.35, BAYS = [72, 60.3, 48.6, 36.9, 25.2], PITCH = 7.5 / 8.2;
const OCT = [[10.9, 15.9], [6.4, 20.4], [0, 20.4], [-4.5, 15.9], [-4.5, 9.5], [0, 5], [6.4, 5], [10.9, 9.5]], OC = [3.2, 12.7];

export const CHATEAU = { name: 'Chateau Moncton', ids: [97338330, 9750020, 9750021], x: 951, z: -489, build: function* (T) {
  const B = T.B, { lo, fy } = base(T, T.get(97338330)), y = h => fy + h, P3 = (u, d, h) => { const p = cp(u, d); return [p[0], fy + h, p[1]]; };
  const E = (a, b) => { const p = cp(...a), q = cp(...b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l; return { ax: p[0], az: p[1], bx: q[0], bz: q[1], l, dx, dz, nx: -dz, nz: dx }; }; // outside on the right when the outline is walked with u growing along the river
  const plate = (e, u0, u1, h0, h1, off) => { const a = [e.ax + e.dx * u0 + e.nx * off, e.az + e.dz * u0 + e.nz * off], b = [e.ax + e.dx * u1 + e.nx * off, e.az + e.dz * u1 + e.nz * off]; B.wall(a[0], a[1], b[0], b[1], y(h0), y(h1), y(h0)); };
  const plain = (e, h0, h1, layer, col) => { B.mat(layer, col); B.wall(e.ax, e.az, e.bx, e.bz, y(h0), y(h1), y(h0)); };
  const win = { layer: L.BLOCK, col: WALL, trim: WHITE, win: N.GRID, fh: FH, ww: 1.12, wh: 1.75, sill: 1.2, glass: 40, seed: 26 }, gwin = { layer: L.STONE, col: STONE, trim: 0xe6e1d5, win: N.GRID, fh: 3.1, ww: 1.12, wh: 1.95, sill: .55, glass: 50, seed: 27 };
  const face = (e, h0, h1, f0, n, o = {}) => { if (!n) return plain(e, h0, h1, L.BLOCK, WALL); B.facade({ ...win, bay: Math.min(12.7, e.l / n), ...o }); B.W = e.l; B.H = h1 - f0; B.wall(e.ax, e.az, e.bx, e.bz, y(h0), y(h1), y(f0)); };
  const ground = (e, n, o = {}) => { if (!n) { B.mat(L.STONE, STONE); B.wall(e.ax, e.az, e.bx, e.bz, lo - .5, y(G), fy); return; } B.facade({ ...gwin, bay: Math.min(12.7, e.l / n), ...o }); B.W = e.l; B.H = G; B.wall(e.ax, e.az, e.bx, e.bz, lo - .5, y(G), fy); };
  const band = (e, h, t, d = .06) => { B.mat(L.BLOCK, PINK); B.onWall(e, e.l / 2, e.l + d * 2, y(h), t, d); }, eaveTrim = (e, h) => { B.mat(0, WHITE); B.onWall(e, e.l / 2, e.l + .3, y(h) - .42, .34, .2); };
  // white moulded head over a window: a flat arch standing out from the wall
  const hood = (e, u, w, h) => { B.mat(0, WHITE); const n = 6, p = (i, k, off) => { const t = i / n * 2 - 1, hh = k ? .16 + .22 * Math.sqrt(1 - t * t * .96) : 0; return [e.ax + e.dx * (u + t * w / 2) + e.nx * off, y(h + hh), e.az + e.dz * (u + t * w / 2) + e.nz * off]; }; for (let i = 0; i < n; i++) { B.quad(...p(i, 0, .13), ...p(i + 1, 0, .13), ...p(i + 1, 1, .13), ...p(i, 1, .13)); B.quad(...p(i, 1, .13), ...p(i + 1, 1, .13), ...p(i + 1, 1, 0), ...p(i, 1, 0)); } };
  const rail = (e, u, f) => { const h = F0 + FH * f + 1.02, d = .42, w = 1.62; B.mat(0, RAIL); B.onWall(e, u, w, y(h), .1, d); B.onWall(e, u, w, y(h + .72), .07, .06, true, d - .06); for (const s of [-1, 1]) B.onWall(e, u + s * (w / 2 - .03), .06, y(h + .72), .07, d); for (let i = 0; i < 5; i++) B.onWall(e, u - w / 2 + .06 + i * (w - .12) / 4, i % 2 ? .3 : .06, y(h + (i % 2 ? .2 : .1)), i % 2 ? .4 : .62, .035, false, d - .05); };
  const quoin = (e1, e2, h0, h1) => { B.mat(L.PRECAST, PINK); const c = .41, n = Math.floor((h1 - h0) / c); for (let i = 0; i < n; i++) { const a = i % 2 ? .78 : .46, b = i % 2 ? .46 : .78, q = h0 + i * c; if (e1) plate(e1, e1.l - a, e1.l + .035, q, q + c - .03, .035); if (e2) plate(e2, -.035, b, q, q + c - .03, .035); } };
  const tri = (a, b, c) => B.tri3(...a, ...b, ...c), quad = (a, b, c, d) => B.quad(...a, ...b, ...c, ...d);

  // ---------- river wall and the two ends
  const S = E([0, 0], [78.6, 0]), e1 = E([78.6, 0], [78.7, 2.2]), e2 = E([78.7, 2.2], [81.7, 2.2]), e3 = E([81.7, 2.2], [81.7, 9.4]), e4 = E([81.7, 9.4], [78.9, 9.4]), e5 = E([78.9, 9.4], [78.9, D]), W = E([0, 5], [0, 0]);
  face(S, G, EAVE, F0, 20); ground(E([22.9, 0], [74.3, 0]), 13); for (const e of [e1, e2, e3, e5, W]) { face(e, G, EAVE, F0, 0); ground(e, 0); } face(e4, G, EAVE, F0, 1, { ww: 1.05 }); ground(e4, 1, { ww: 1.05, wh: 2.3, sill: .1 });
  for (const e of [S, e1, e2, e3, e4, e5, W]) { band(e, G, .7); band(e, BAND, .65); eaveTrim(e, EAVE); }
  for (let i = 0; i < 20; i++) { const u = (i + .5) * S.l / 20; hood(S, u, 1.4, F0 + FH * 3 + 2.98); if (i % 3 !== 1) for (let f = 0; f < 3; f++) rail(S, u, f); }
  yield;
  // ---------- street wall: flat stretches with one window on each side of the bays
  const N1 = E([LEN, D], [75.5, D]); quoin(e5, N1, 3.8, EAVE - .5); quoin(e3, e4, 3.8, EAVE - .5); quoin(W, S, 3.8, EAVE - .5);
  const stretch = [[LEN, 75.5, 1], ...[0, 1, 2, 3].map(i => [BAYS[i] - 3.5, BAYS[i + 1] + 3.5, 2]), [21.7, 10.3, 3]];
  for (const [a, b, n] of stretch) { const e = E([a, D], [b, D]); face(e, G, EAVE, F0, n); ground(e, n); band(e, G, .7); band(e, BAND, .65); eaveTrim(e, EAVE); for (let i = 0; i < n; i++) { const u = (i + .5) * e.l / n; hood(e, u, 1.4, F0 + FH * 3 + 2.98); for (let f = 0; f < 3; f++) rail(e, u, f); } }
  yield;
  for (const c of BAYS) { const a = [[c + 3.5, D], [c + 2.6, 17.7], [c - 2.6, 17.7], [c - 3.5, D]], t = [[c + 3.95, D], [c + 3, 18.2], [c - 3, 18.2], [c - 3.95, D]];
    for (let i = 0; i < 3; i++) { const e = E(a[i], a[i + 1]), q = E(t[i], t[i + 1]), m = i === 1; face(e, G, BAND, F0, m ? 1 : 0, { k: 2, gap: .74, ww: 1.15 }); ground(e, m ? 1 : 0, { k: 2, gap: .74, ww: 1.2 }); band(e, G, .7);
      B.mat(0, 0xe4dfd3); quad(P3(...a[i], BAND - .4), P3(...a[i + 1], BAND - .4), P3(...t[i + 1], BAND), P3(...t[i], BAND)); face(q, BAND, EAVE, F0 + FH * 3, 1, m ? { k: 2, gap: .74, ww: 1.2 } : { ww: .72 }); band(q, BAND, .65); eaveTrim(q, EAVE); hood(q, q.l / 2, m ? 3.5 : 1, F0 + FH * 3 + 2.98); }
    const y0 = EAVE - .12, f = [[c + 4.3, D + .55], [c + 3.35, 18.8], [c - 3.35, 18.8], [c - 4.3, D + .55]], A = P3(c, 16.3, EAVE + 4.7), R = P3(c, D - 4.7 / PITCH + .1, EAVE + 4.7), q = f.map(p => P3(...p, y0)), I = [P3(c + 4.3, D - .4, y0 + .4), P3(c - 4.3, D - .4, y0 + .4)];
    B.mat(L.SEAM, RED); for (let i = 0; i < 3; i++) tri(q[i], q[i + 1], A); quad(I[0], q[0], A, R); quad(q[3], I[1], R, A); B.mat(0, FASC); for (let i = 0; i < 3; i++) { quad(P3(...f[i], EAVE - .32), P3(...f[i + 1], EAVE - .32), q[i + 1], q[i]); } B.mat(0, WHITE); B.cap(flat(f), y(EAVE - .32), null, true);
  }
  yield;
  // ---------- roofs
  const rect = (u0, u1, d0, d1, a = 1, b = 1) => { const c = cp((u0 + u1) / 2, (d0 + d1) / 2); return { cx: c[0], cz: c[1], ux: UX, uz: UZ, hl: (u1 - u0) / 2, hw: (d1 - d0) / 2, a, b }; }, ro = { col: RED, layer: L.SEAM, trim: FASC, end: 2, eave: .6 };
  roof(B, rect(0, LEN, 0, D), y(EAVE), 7.5, ro); roof(B, rect(70, 81.7, 2.2, 9.4, 0), y(EAVE), 3.6 * PITCH, ro);
  // dormers: louvres under a clipped hood, midway between the bays, the same on the river side
  const dorm = (c, s) => { const at = (u, k, h) => P3(c + u, s > 0 ? D - k : k, h), k0 = 1.75, b = EAVE + k0 * PITCH - .1, O2 = [[-1.15, 0], [-1.15, 1.05], [-.55, 2.05], [.55, 2.05], [1.15, 1.05], [1.15, 0]], w = s > 0 ? 1 : -1, fc = (pts, k) => { const q = (w > 0 ? pts : pts.slice().reverse()).map(p => at(p[0], k, b + p[1])); for (let i = 1; i + 1 < q.length; i++) tri(q[0], q[i], q[i + 1]); };
    B.mat(0, WHITE); fc(O2, k0); B.mat(L.BOARD, 0x6f7a78); for (const u of [-.42, .42]) fc([[u - .34, .3], [u - .34, 1.35], [u + .34, 1.35], [u + .34, .3]], k0 - .03);
    const o = [[-1.42, .82], [-.68, 2.24], [.68, 2.24], [1.42, .82]]; B.mat(L.SEAM, RED); for (let i = 0; i < 3; i++) { const p = o[i], r = o[i + 1], z = q => k0 + (q[1] + .1) / PITCH + .2, a = at(p[0], k0 - .4, b + p[1]), c2 = at(r[0], k0 - .4, b + r[1]), d2 = at(r[0], z(r), b + r[1]), e = at(p[0], z(p), b + p[1]); w > 0 ? quad(a, e, d2, c2) : quad(a, c2, d2, e); w > 0 ? quad(a, c2, d2, e) : quad(a, e, d2, c2); }
    B.mat(L.SEAM, RED); for (const u of [-1.15, 1.15]) { const a = at(u, k0, b), t = at(u, k0, b + 1.05), r = at(u, k0 + 1.15, b + 1.05); (u > 0) === (w > 0) ? tri(a, r, t) : tri(a, t, r); (u > 0) === (w > 0) ? tri(a, t, r) : tri(a, r, t); } };
  for (const c of [66.15, 54.45, 42.75, 31.05, 18.3]) { dorm(c, 1); dorm(c, -1); }
  yield;
  // ---------- the turret on its columns
  const ground2 = [[10.9, D], [9.9, 11.4], [4.7, 6.2], [0, 5]].map((p, i, a) => i ? E(a[i - 1], p) : 0).slice(1); ground2.forEach((e, i) => ground(e, i === 1 ? 3 : i ? 1 : 2, i === 1 ? { ww: 1.3, wh: 2.3, sill: .1 } : {}));
  B.mat(0, 0xe9e5da); B.cap(flat([...OCT.slice(0, 6), [10.9, 5]]), y(G), null, true);
  const F = [0, 1, 2, 3, 4].map(i => E(OCT[i], OCT[i + 1])); F.forEach((e, i) => { face(e, G, TOWER, F0, 1, { k: 2, gap: .74, ww: 1.15 }); band(e, G, .75); eaveTrim(e, TOWER); for (let f = 0; f < 4; f++) hood(e, e.l / 2, 3.5, F0 + FH * f + 2.98); quoin(F[i], F[i + 1] || null, 3.85, TOWER - .5); }); quoin(null, F[0], 3.85, TOWER - .5); quoin(null, W, 3.85, EAVE - .5);
  for (let i = 0; i < 5; i++) { const o = OCT[i], k = .5 / 8.3, p = cp(o[0] + (OC[0] - o[0]) * k, o[1] + (OC[1] - o[1]) * k); B.mat(0, WHITE); B.tube(p[0], p[1], lo - .4, y(G), .31, .29, 16, false); B.tube(p[0], p[1], lo - .4, y(.28), .4, .4, 16); B.tube(p[0], p[1], y(2.55), y(2.68), .37, .37, 16, true, 0, true); B.tube(p[0], p[1], y(2.84), y(G), .36, .46, 16, false, 0, true); }
  { const r = OCT.map(p => [OC[0] + (p[0] - OC[0]) * 1.09, OC[1] + (p[1] - OC[1]) * 1.09]), y0 = TOWER - .15, A = P3(...OC, 27.2); for (let i = 0; i < 8; i++) { const a = r[i], b = r[(i + 1) % 8]; B.mat(L.SEAM, RED); tri(P3(...a, y0), P3(...b, y0), A); B.mat(0, FASC); quad(P3(...a, y0 - .2), P3(...b, y0 - .2), P3(...b, y0), P3(...a, y0)); beam(B, P3(...a, y0), A, .07); } B.mat(0, WHITE); B.cap(flat(r), y(y0 - .2), null, true); const c = cp(...OC); B.mat(0, FASC); B.tube(c[0], c[1], y(26.9), y(27.6), .22, .1, 8); B.tube(c[0], c[1], y(27.55), y(27.9), .16, .16, 8); B.tube(c[0], c[1], y(27.8), y(29.1), .07, .01, 6); }
  yield;
  // ---------- low wing at the east end: louvre to the street, stepped top, a scrap of red roof
  const wg = WING.map((p, i) => E(p, WING[(i + 1) % 8])); for (const i of [0, 1, 2, 3]) { const e = wg[i]; ground(e, 0); plain(e, G, i === 3 ? 9.2 : 7.4, L.BLOCK, WALL); band(e, G, .7); }
  { const e = wg[2], n = E([84.4, 8.8], [81.7, 8.8]); B.mat(L.BLOCK, WALL); plate(e, e.l - 4.4, e.l, 7.4, 9.2, 0); quad(P3(84.4, 4.4, 9.2), P3(84.4, 8.8, 9.2), P3(84.4, 6.6, 10.8), P3(84.4, 5.4, 10.8)); quad(P3(84.4, 2.6, 7.4), P3(84.4, 4.4, 7.4), P3(84.4, 5.4, 10.8), P3(84.4, 4.4, 9.6)); quoin(e, n, 3.85, 9.1);
    B.mat(L.SEAM, RED); quad(P3(84.55, 9.1, 9.05), P3(81.7, 9.1, 9.05), P3(81.7, 6.6, 10.85), P3(84.55, 6.6, 10.85)); B.mat(L.BLOCK, WALL); const c = cp(83.1, 6); B.box(c[0], y(9.2), c[1], UX, UZ, 1.3, 2.7, .6); B.mat(0, FASC); B.box(c[0], y(11.9), c[1], UX, UZ, 1.38, .1, .68); B.mat(L.BLOCK, WALL); quad(P3(81.7, 4.4, 9.2), P3(84.4, 4.4, 9.2), P3(84.4, 5.4, 10.8), P3(81.7, 5.4, 10.8)); { const b = E([81.7, 4.4], [84.4, 4.4]); plain(b, 7.3, 9.2, L.BLOCK, WALL); }
    B.mat(L.BOARD, 0x9aa09d); B.onWall(n, 1.55, 1.7, y(4.6), 3, .06); B.mat(0, WHITE); for (const s of [-1, 1]) B.onWall(n, 1.55 + s * .9, .1, y(4.5), 3.2, .1); B.mat(L.FLAT, 0x9b978e); B.cap(flat([[74.3, 0], [74.6, -7.7], [84.4, -7.7], [84.4, 4.4], [81.7, 4.4], [81.7, 2.2], [78.7, 2.2], [78.6, 0]]), y(7.3));
    B.mat(0, FASC); for (const i of [0, 1]) B.onWall(wg[i], wg[i].l / 2, wg[i].l + .1, y(7.4), .09, .1, true, -.06); B.onWall(e, (e.l - 4.4) / 2, e.l - 4.4, y(7.4), .09, .1, true, -.06); B.mat(0, 0xb9bdba); for (const u of [3, 7.2, 10.4]) B.onWall(e, u, 1, lo - .2, y(2.15) - lo + .2, .05); }
  // ---------- raised terrace on the river side, with a red railing and a pergola
  { const te = TERRACE.slice(0, 3).map((p, i) => E(p, TERRACE[i + 1])); for (const e of te) { ground(e, 0); B.mat(L.BLOCK, PINK); B.wall(e.ax, e.az, e.bx, e.bz, y(G), y(G + .35), y(G)); B.mat(0, RAIL); B.onWall(e, e.l / 2, e.l, y(G + 1.35), .08, .08, true, -.14); B.onWall(e, e.l / 2, e.l, y(G + .5), .06, .05, true, -.13); const n = Math.round(e.l / .34); for (let i = 0; i <= n; i++) B.onWall(e, e.l * i / n, i % 6 ? .035 : .09, y(G + .35), i % 6 ? 1 : 1.12, i % 6 ? .035 : .09, false, -.14); } B.mat(L.FLAT, 0xd8d5cd); B.cap(flat(TERRACE), y(G + .3));
    B.mat(L.BOARD, 0xc9c0b0); const h0 = G + .3, h1 = h0 + 2.7; for (const d of [-3, -9]) { for (const u of [7, 12, 17, 22]) beam(B, P3(u, d, h0), P3(u, d, h1), .08); beam(B, P3(6.4, d, h1), P3(22.6, d, h1), .09); } for (let u = 6.6; u < 22.6; u += .8) beam(B, P3(u, -2.4, h1 + .16), P3(u, -9.5, h1 + .16), .045); }
  // ---------- the low white walls at the street corner, one end sweeping up
  for (const [q, h] of SIGN_WALLS) for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, g = Math.min(T.hAt(...a), T.hAt(...b)), k = h[i]; B.mat(L.BLOCK, 0x9a9488); B.box((a[0] + b[0]) / 2, g - .4, (a[1] + b[1]) / 2, dx, dz, l / 2 + .02, .8, .24); B.mat(0, WHITE); B.box((a[0] + b[0]) / 2, g + .4, (a[1] + b[1]) / 2, dx, dz, l / 2 + .02, k, .2); B.box((a[0] + b[0]) / 2, g + .4 + k, (a[1] + b[1]) / 2, dx, dz, l / 2 + .06, .1, .28); }
  { const q = SIGN_WALLS[0][0], a = q[0], b = q[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, g = Math.min(T.hAt(...a), T.hAt(...b)); for (const s of [1, -1]) sign(T, { ax: s > 0 ? a[0] : b[0], az: s > 0 ? a[1] : b[1], l, dx: dx * s, dz: dz * s, nx: -dz * s, nz: dx * s }, l / 2, g + .85, 3.3, .42, 'CHÂTEAU MONCTON', { fg: '#2c3034', font: 'Georgia, serif', d: .22 }); }
  // ---------- the name: end walls, over the columns, and the low white wall at the corner
  const red = { fg: '#b3261f', font: 'Georgia, serif' }, sm = { bg: '#e9e7e0', fg: '#3c4044', font: 'Georgia, serif', d: .16 };
  for (const [e, u, r] of [[e3, e3.l / 2, .32], [W, 2.2, 0]]) { sign(T, e, u, y(14.45 + r), 3, .85, 'Château', { ...red, d: .16 }); sign(T, e, u, y(13.65 + r), 3.9, .95, 'MONCTON', { ...red, d: .18 }); sign(T, e, u, y(12.98 + r), 3.1, .42, 'HOTEL & SUITES', sm); } sign(T, F[1], F[1].l * .5, y(3.72), 4.2, .55, 'CHÂTEAU MONCTON', { ...red, d: .2 });
} };
