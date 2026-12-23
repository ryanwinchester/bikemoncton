// North-west Moncton: the city's water tower by the Northwest Trail, and Northrop Frye School on Ryan Street.
import { L, WIN as N, edges } from './geom.js';
import { pt } from './emit.js';
import { TOWER } from '../core/northwest.js';
import { FA, rectE, base, vol, strip, prism } from './landmarks.js';
export const ROUND = [{ x: TOWER[0], z: TOWER[1], r: 6.75 }];

// book capitals as strokes in a 1-high box: [width, [x0, y0, x1, y1, thickness], ...]; O is drawn as a ring
const GL = {
  M: [1.12, [.14, 0, .14, 1, .055], [.14, 1, .54, .06, .15], [.54, .06, .95, 1, .055], [.95, 0, .95, 1, .15], [.02, .02, .28, .02, .045], [.79, .02, 1.11, .02, .045], [.02, .98, .2, .98, .045], [.9, .98, 1.11, .98, .045]],
  N: [.98, [.15, 0, .15, 1, .055], [.15, .97, .82, .03, .15], [.82, 0, .82, 1, .055], [.02, .02, .3, .02, .045], [.02, .98, .22, .98, .045], [.68, .98, .96, .98, .045]],
  T: [.86, [.43, 0, .43, 1, .15], [.04, .97, .82, .97, .06], [.05, .78, .05, .98, .045], [.81, .78, .81, .98, .045], [.27, .02, .59, .02, .045]],
  O: [1, 'ring', 0, 1], C: [.92, 'ring', .14, .86],
};
// text wrapped on a cylinder; a = direction it faces (radians, 0 = east, clockwise seen from above)
function wrap(B, cx, cz, R, y, h, text, a, col, gap = .22) {
  let w = -gap; for (const c of text) w += GL[c][0] + gap; let u = -w / 2; B.mat(0, col);
  const P = (s, t) => { const q = a - s * h / R; return [cx + Math.cos(q) * R, y + t * h, cz + Math.sin(q) * R]; }; // letters run left to right for someone outside
  const Q = (p, q, r, s) => B.quad(...P(...p), ...P(...q), ...P(...r), ...P(...s));
  for (const c of text) { const [gw, ...S] = GL[c];
    if (S[0] === 'ring') { const n = 26, W = c === 'O' ? 1 : .98, mid = u + W / 2, pt2 = (t, k) => { const co = Math.cos(t), si = Math.sin(t); return k ? [mid + co * W / 2, .5 + si * .52] : [mid + co * (W / 2 - .15 * Math.abs(co) - .02), .5 + si * (.52 - .05)]; };
      for (let i = 0; i < n; i++) { const t0 = Math.PI * 2 * (S[1] + (S[2] - S[1]) * i / n), t1 = Math.PI * 2 * (S[1] + (S[2] - S[1]) * (i + 1) / n); Q(pt2(t0, 0), pt2(t0, 1), pt2(t1, 1), pt2(t1, 0)); }
      if (c === 'C') for (const s of [-1, 1]) { const x = u + .85, v = .5 + s * .36; Q([x - .025, Math.min(v, v + s * .16)], [x + .025, Math.min(v, v + s * .16)], [x + .025, Math.max(v, v + s * .16)], [x - .025, Math.max(v, v + s * .16)]); } }
    else for (const [x0, y0, x1, y1, t] of S) { const flat = Math.abs(y1 - y0) < .02, hx = flat ? 0 : t / 2, hy = flat ? t / 2 : 0; if (flat) Q([u + x0, y0 - hy], [u + x1, y1 - hy], [u + x1, y1 + hy], [u + x0, y0 + hy]); else { const lo = y0 < y1 ? [x0, y0, x1, y1] : [x1, y1, x0, y0]; Q([u + lo[0] - hx, lo[1]], [u + lo[0] + hx, lo[1]], [u + lo[2] + hx, lo[3]], [u + lo[2] - hx, lo[3]]); } }
    u += gw + gap; }
}

export const NORTHWEST = [
{ name: 'Water tower', ids: [1186365450], x: TOWER[0], z: TOWER[1], build(T) { // fluted concrete pedestal, dark green bowl, white steel tank 28 m across
  const B = T.B, [x, z] = TOWER, g = T.hAt(x, z), conc = 0xb4b0a4, green = 0x1c5a3c, white = 0xf1f2ef, R = 13.9, H0 = 20, H1 = 27, H2 = 36;
  B.mat(L.FLAT, 0x8d877b); B.tube(x, z, g - .6, g + .06, 11.5, 11, 32); // gravel apron
  B.mat(L.PRECAST, conc); B.tube(x, z, g - 1, g + H0 - 1.2, 6.6, 6.45, 48, false); B.tube(x, z, g + H0 - 1.2, g + H0 + .3, 6.45, 7.1, 48, false);
  B.mat(L.PRECAST, 0xa8a498); for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20, c = Math.cos(a), s = Math.sin(a); B.box(x + c * 6.5, g - .8, z + s * 6.5, -s, c, .1, H0 - .6, .13); }
  for (let k = 1; k < 6; k++) { B.mat(L.PRECAST, 0x9c988c); B.tube(x, z, g + k * 3.2, g + k * 3.2 + .06, 6.62, 6.62, 48, false); }
  { const a = Math.PI / 6 * -1, c = Math.cos(a), s = Math.sin(a), at = d => [x + c * d, z + s * d], q = at(6.55), p = at(6.72); B.mat(L.PRECAST, 0x8f8b80); B.box(q[0], g - .3, q[1], -s, c, 1.95, 4.3, .22); B.mat(L.SEAM, 0x3b4246); B.box(p[0], g - .2, p[1], -s, c, 1.65, 3.95, .1); }
  B.mat(0, green); prism(B, x, z, [[g + H0, 7.1], [g + H0 + 1.4, 8.5], [g + H0 + 3.4, 10.7], [g + H0 + 5.4, 12.6], [g + H1 - .6, 13.6], [g + H1, R]], 64);
  B.mat(0, white); B.tube(x, z, g + H1, g + H2 - .7, R, R, 64, false); prism(B, x, z, [[g + H2 - .7, R], [g + H2 - .2, R - .25], [g + H2 + .1, R - .8]], 64);
  B.mat(0, 0xdbe7de); prism(B, x, z, [[g + H2 + .1, R - .8], [g + H2 + .75, 9], [g + H2 + 1.15, 4.5], [g + H2 + 1.25, .05]], 48);
  B.mat(0, 0xe3e5e2); for (const y of [H1 + 3, H1 + 6]) B.tube(x, z, g + y, g + y + .05, R + .015, R + .015, 64, false); // weld seams
  B.mat(0, 0x6a7072); for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20; B.box(x + Math.cos(a) * (R - .9), g + H2, z + Math.sin(a) * (R - .9), Math.cos(a), Math.sin(a), .16, .28, .07); }
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, c = Math.cos(a), s = Math.sin(a); B.box(x + c * 2.4, g + H2 + 1.1, z + s * 2.4, c, s, .035, 1.25, .035); for (const y of [1.65, 2.3]) B.box(x + Math.cos(a + .224) * 2.36, g + H2 + y, z + Math.sin(a + .224) * 2.36, -Math.sin(a + .224), Math.cos(a + .224), .55, .05, .025); } // railing round the hatch
  B.mat(0, 0xd5d8d5); B.tube(x, z, g + H2 + 1.1, g + H2 + 1.9, .7, .7, 12); B.mat(0, 0x8a9092); for (const [dx, dz, h] of [[1.6, .4, 3.2], [-1.2, 1.3, 2.6], [.2, -1.7, 2.9]]) B.tube(x + dx, z + dz, g + H2 + 1.1, g + H2 + 1.1 + h, .05, .03, 5);
  for (const az of [335, 95, 215]) wrap(B, x, z, R + .05, g + H1 + 1.15, 1.75, 'MONCTON', (az - 90) * Math.PI / 180, 0x23292e); // the name three times round
} },

{ name: 'Northrop Frye School', ids: [546661982], x: -8361, z: -3949, build(T) { // white panels, two rows of tall windows; curved blue and glass bay, copper-brown brick entrance block, high white gym
  const B = T.B, F = T.get(546661982), { lo, fy } = base(T, F), y0 = lo - fy - .5, white = 0xecedea, joint = 0xc6c9c6, gold = 0xb59f5a, blue = 0x1d3fae, brick = 0xa9683a, frame = 0xdfe3e4, Hw = 8.2, Hb = 9.8, Hg = 10.6;
  const wall = { layer: L.SMOOTH, col: white, win: 0 }, rooms = { layer: L.SMOOTH, col: white, trim: 0x39424a, win: N.PUNCH, bay: 6.2, fh: 4.1, ww: 1.75, wh: 2.35, sill: .95, k: 2, gap: .62, glass: 70, seed: 17 };
  const on = (e, k, v) => Math.abs((k ? (e.az + e.bz) : (e.ax + e.bx)) / 2 - v) < .7 && Math.abs(k ? e.dx : e.dz) > .97;
  const joints = (E, H, skip) => { for (const e of E) if (e.l > 7 && !(skip && skip(e))) { B.mat(0, joint); const n = Math.round(e.l / 7); for (let i = 1; i < n; i++) B.onWall(e, e.l * i / n, .06, fy, H, .015, false); } }, bands = (E, H, skip) => { for (const e of E) if (e.l > 2 && !(skip && skip(e))) for (const y of [H * .34, H * .68]) { B.mat(0, joint); B.onWall(e, e.l / 2, e.l, fy + y, .05, .015, false); } };
  // classroom wing, west
  const W = edges([-8420.5, -3949.4, -8420.2, -3943.4, -8418.8, -3933.4, -8418.8, -3932.5, -8414.1, -3932.4, -8414.3, -3922.4, -8362, -3921.5, -8362, -3978.6, -8413.1, -3979.8, -8413.2, -3969.9, -8417.8, -3969.9, -8419.7, -3960.8, -8420.5, -3955]), wi = e => on(e, 0, -8362);
  vol(T, W, fy, y0, Hw, e => wi(e) ? false : e.l > 6 ? rooms : wall, { par: .5, cope: gold, hvac: 4 }); joints(W, Hw, wi);
  // entrance block, copper-brown brick with a two-storey window under a blue band
  const M = edges([-8362, -3921.6, -8352.3, -3920.6, -8352.3, -3979, -8362, -3978.6]); vol(T, M, fy, y0, Hb, e => on(e, 0, -8352.3) ? false : { layer: L.BRICK, col: brick, trim: brick, win: 0 }, { par: .4, cope: gold });
  const f = M.reduce((b, e) => e.nz > b.nz ? e : b), left = f.dx > 0, U = u => left ? u : f.l - u; // u from the west end
  { const a = pt(f, Math.min(U(2.1), U(9.3)), .12), b = pt(f, Math.max(U(2.1), U(9.3)), .12); B.facade({ ...FA, layer: 0, win: N.CURTAIN, col: frame, trim: frame, glass: 150, bay: 1.45, fh: 1.75, sill: 0, seed: 3 }); B.W = 7.2; B.H = 5.6; B.wall(a[0], a[1], b[0], b[1], fy + .9, fy + 6.5, fy + .9); B.mat(L.METAL, blue); B.onWall(f, U(5.1), 9.3, fy + 6.5, 1.35, .55); }
  // curved bay: brick sill, ribbon of glass, deep blue fascia running on as the canopy over the doors
  const C = [[-8370.4, -3921.4], [-8370.4, -3918.1], [-8370, -3917], [-8369, -3915.9], [-8368.3, -3915.3], [-8367, -3914.9], [-8365, -3914.8], [-8363.9, -3915.4], [-8362.9, -3916.3], [-8362.4, -3917.1], [-8362.1, -3918.3], [-8361.9, -3921.5]], P = left ? C : C.slice().reverse(), o = 0.35, ctr = [-8366.2, -3919], G = P.map(([x, z]) => { const l = Math.hypot(x - ctr[0], z - ctr[1]); return [x + (x - ctr[0]) / l * o, z + (z - ctr[1]) / l * o]; });
  strip(T, P, fy, [[y0, 1, { layer: L.BRICK, col: 0x99502f, win: 0 }], [1, 3.4, { layer: 0, win: N.CURTAIN, col: frame, trim: frame, glass: 150, bay: 1.2, fh: 1.2, sill: 0, seed: 8 }]], lo); strip(T, G, fy, [[3.4, 5.5, { layer: L.METAL, col: blue, win: 0 }]], fy + 3.9);
  B.mat(L.FLAT, 0x8b8984); const poly = edges(C.flat()).poly; B.cap(poly, fy + 5.35); B.mat(L.METAL, blue); B.box(-8358.6, fy + 3.6, -3918.9, 1, 0, 3.6, 1.7, 2.6, true);
  B.mat(0, 0x20262b, 60); B.onWall(f, U(1), 1.9, fy + .05, 2.6, .1); // doors in the shade of the canopy
  B.mat(L.PRECAST, 0xc4c2b8); B.box(-8357.5, lo, -3918.6, 1, 0, 5, fy - lo + .04, 2.8);
  // gym: blank white panels, a strip of pale glass under the roof, grey doors
  const Y = edges([-8352.3, -3916.9, -8339.9, -3916.6, -8339.9, -3915.4, -8311.7, -3914.7, -8311.6, -3950, -8352.3, -3950]); vol(T, Y, fy, y0, Hg, wall, { par: .5, cope: gold, hvac: 3 }); joints(Y, Hg); bands(Y, Hg);
  for (const e of Y) if (e.nz > .9 || e.nx > .9) { const a = pt(e, .5, .05), b = pt(e, e.l - .5, .05); B.facade({ ...FA, layer: 0, win: N.CURTAIN, col: 0xe2ebe6, trim: 0xe2ebe6, glass: 200, bay: 2.1, fh: 1.3, sill: 0, seed: 6 }); B.W = e.l - 1; B.H = 1.3; B.wall(a[0], a[1], b[0], b[1], fy + Hg - 1.7, fy + Hg - .4, fy + Hg - 1.7); if (e.nz > .9) for (const u of e.l > 20 ? [2.2, e.l - 3] : []) { B.mat(L.SEAM, 0x9aa0ad); B.onWall(e, u, u < 5 ? 1.8 : 2.4, fy, 2.6, .05); } }
  B.mat(L.SEAM, gold); B.box(-8341, fy + Hb, -3955, 1, 0, 11, 3.6, 7);
  // rooms along Ryan Street, gently curved
  const E = edges([-8311.6, -3924.1, -8306.9, -3924, -8305.9, -3928.1, -8304.6, -3935.4, -8303.5, -3942.4, -8303, -3951.9, -8303.5, -3956.8, -8303.9, -3961.9, -8305.1, -3967.6, -8310.7, -3967.7, -8310.5, -3984.2, -8338.4, -3984.6, -8338.5, -3983.6, -8351, -3983.7, -8351.1, -3979.1, -8352.3, -3979, -8352.3, -3950, -8311.6, -3950]), ei = e => on(e, 0, -8352.3) || on(e, 1, -3950) || on(e, 0, -8311.6);
  vol(T, E, fy, y0, Hw, e => ei(e) ? false : e.l > 4 ? { ...rooms, bay: e.l > 9 ? 6.2 : e.l } : wall, { par: .5, cope: gold, hvac: 4 });
  // flags by the front door
  for (const [x, z, k] of [[-8359, -3909.5, 0], [-8355.5, -3909.5, 1]]) { const g = T.hAt(x, z), y = g + 7.4; B.mat(0, 0xe4e6e6); B.tube(x, z, g - .2, g + 9, .07, .04, 8); B.tube(x, z, g - .2, g + .25, .35, .35, 12); const fl = (a, b, y1, y2, c) => { B.mat(0, c); for (const s of [0, 1]) { const A = [x + .06 + a, z + .14 * a], D = [x + .06 + b, z + .14 * b]; s ? B.quad(D[0], y1, D[1], A[0], y1, A[1], A[0], y2, A[1], D[0], y2, D[1]) : B.quad(A[0], y1, A[1], D[0], y1, D[1], D[0], y2, D[1], A[0], y2, A[1]); } };
    if (k) { fl(0, 2, y, y + .85, 0xf0bd2e); fl(0, 2, y + .85, y + 1.25, 0xc8202c); } else { fl(0, .5, y, y + 1.25, 0xc8202c); fl(.5, 1.5, y, y + 1.25, 0xf4f4f0); fl(1.5, 2, y, y + 1.25, 0xc8202c); fl(.78, 1.22, y + .4, y + .9, 0xc8202c); } }
} },
];
