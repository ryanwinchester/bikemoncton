// Twin Oaks Drive's own building: the YMCA of Moncton North (2020), after its architects' photographs. Name in plain lettering, no logo.
import { L, WIN as N } from './geom.js';
import { pt } from './emit.js';
import { base, vol, sign } from './landmarks.js';
import { frame } from './stonework.js';
import { kit } from './landmarks-killam.js';
const dot = (e, n) => e.nx * n[0] + e.nz * n[1], best = (E, n) => E.reduce((b, e) => dot(e, n) > dot(b, n) ? e : b);
export const TWINOAKS = [
{ name: 'YMCA Moncton North', ids: [864292886], x: -6630, z: -2348, build(T) { // charcoal brick under a long red eave, a two-storey box of pale glass at the road end that floats over a clear ground floor, white gymnasium behind
  const B = T.B, E = T.get(864292886), { lo, fy } = base(T, E), K = kit(T, fy), y0 = lo - fy - .5, CH = 0x47484a, GL = 0xbfcdd2, WH = 0xdfe2e1, RD = 0xb8292c;
  const G = frame([-6659.7, -2308], [.9446, -.3285]), S = G.V, U = G.U; // u east along the front, v towards the car park; the building lies at negative v
  vol(T, G.box(0, 37, -15, 0), fy, y0, 4.6, { layer: L.BRICK, col: CH, win: 0 }, { par: .3, cope: RD, roof: 0x8f8f8a, hvac: 2 });
  vol(T, G.box(1, 38, -44, -14.9), fy, y0, 8.4, { layer: L.METAL, col: WH, win: 0 }, { par: .3, cope: 0xd3d6d5, roof: 0xb9b9b4, hvac: 4 });
  vol(T, G.box(37.9, 66, -40, -29.9), fy, y0, 7.6, { layer: L.METAL, col: WH, win: 0 }, { par: .3, roof: 0xb9b9b4 });
  const g = G.box(37, 64, -30, -2.2), t = G.box(34, 66, -30, 0); vol(T, g, fy, y0, 4.3, e => Math.abs(dot(e, U)) > .8 || dot(e, S) > .8 ? { layer: 0, col: 0x33383b, trim: 0x33383b, win: N.CURTAIN, bay: 2.2, fh: 4.3, glass: 170 } : { layer: L.BRICK, col: CH, win: 0 }, { noRoof: 1 });
  vol(T, t, fy, 4.2, 10.2, e => dot(e, S) > .8 || dot(e, U) > .8 ? { layer: 0, col: GL, win: 0, y: 4.2 } : { layer: L.METAL, col: WH, win: 0, y: 4.2 }, { par: .2, cope: 0xd3d9da, roof: 0xb9b9b4, hvac: 3 }); { B.mat(0, 0xc9ccca); B.cap(t.poly, fy + 4.2, null, true); }
  const f = best(t, S), a = dot({ nx: f.dx, nz: f.dz }, U) > 0 ? u => u - 34 : u => f.l - (u - 34); K.put(f, a(50), 29, 6.1, 1.9, .03, 0x6e838c, 0, 0, 190); for (let i = 0; i < 20; i++) K.put(f, a(36.3 + i * 1.45), .07, 6.1, 1.9, .05, 0xd9e0e2); K.put(f, a(36), 4, 4.2, 6.6, .12, WH, L.METAL);
  sign(T, f, a(61.8), fy + 8.8, 5.6, 1.5, 'YMCA', { d: .1, fg: '#b8292c' }); { const e = best(t, U); K.put(e, e.l / 2, e.l - 3, 6.1, 1.9, .03, 0x6e838c, 0, 0, 190); sign(T, e, dot({ nx: e.dx, nz: e.dz }, S) > 0 ? e.l - 4 : 4, fy + 8.8, 5.6, 1.5, 'YMCA', { d: .1, fg: '#b8292c' }); }
  for (const e of t) if (dot(e, S) > .8 || dot(e, U) > .8) { const n = Math.round(e.l / 1.45); for (let i = 1; i < n; i++) K.put(e, e.l * i / n, .06, 4.2, 6.1, .04, 0x94a4ab); for (const y of [6.05, 8]) K.put(e, e.l / 2, e.l, y, .07, .06, 0x94a4ab); } // frosted panels between thin bars
  // steel posts under the glass box
  for (const u of [39, 47.5, 56, 64.8]) { const p = G.at(u, -.6); B.mat(0, 0x8f9496); B.tube(p[0], p[1], lo - .3, fy + 4.2, .14, .14, 8); }
  // red eave from the west end across the entrance, timber underneath
  { const c = G.at(20.5, .9), hl = 24.5; B.mat(0, RD); B.box(c[0], fy + 4.55, c[1], U[0], U[1], hl, .75, 1.9, true); B.mat(L.BOARD, 0xa87c4c); B.box(c[0], fy + 4.42, c[1], U[0], U[1], hl - .1, .14, 1.8, true); for (const u of [-3.4, 33, 38.5, 44.2]) { const p = G.at(u, 2.4); B.mat(0, 0x6f7a80); B.tube(p[0], p[1], T.hAt(p[0], p[1]) - .3, fy + 4.5, .11, .11, 8); }
    const e = best(G.box(-4, 45, -1, 2.8), S), b = dot({ nx: e.dx, nz: e.dz }, U) > 0 ? u => u + 4 : u => e.l - (u + 4); sign(T, e, b(39), fy + 4.93, 10.4, .55, 'YMCA MONCTON NORTH - NORD', { d: .03 }); }
  { const e = best(G.box(0, 37, -15, 0), S), b = dot({ nx: e.dx, nz: e.dz }, U) > 0 ? u => u : u => e.l - u; for (const u of [5.2, 10, 13.4, 19.2, 22.8, 28]) K.win(e, b(u), 2, 1, 2.3, 0, 0xe3e5e3, 0x5d6d74, 0); const q = best(g, S), h = dot({ nx: q.dx, nz: q.dz }, U) > 0 ? u => u - 37 : u => q.l - (u - 37); K.door(q, h(40), .04, 2.2); } } },
];
