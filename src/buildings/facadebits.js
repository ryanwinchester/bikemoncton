// Small things that make an old commercial front: downpipes with hoppers, window air conditioners, folded metal on the parapet, stacks behind it.
import { L } from './geom.js';
import { pt, bays } from './emit.js';
import { h01 } from './shopkit.js';
export function frontBits(B, P, isFront, STYLE, num) {
  if (!P.E || P.H < 5.5 || !(P.kind === 'spec' || P.kind === 'main')) return; const { fy, H, seed } = P, top = fy + H;
  P.E.forEach((e, i) => { if (e.party || e.front < 1 || !isFront(e.ax, e.az, e.bx, e.bz)) return; const par = P.par || 0, y0 = fy + (P.gs ? P.gh : 0), k = h01(seed, i + 3), modern = /curtain|fins|ribbon/.test(P.S?.w || ''), pitched = P.S?.r || P.pitched;
    if (!pitched && par > .15) { B.mat(L.METAL, [0x6e7174, 0x4b4a47, 0x8a7f70, 0x59413a][Math.floor(k * 4)]); B.onWall(e, e.l / 2, e.l + .1, top + par + .06, .035, .46, true, -.34); B.onWall(e, e.l / 2, e.l + .1, top + par - .07, .13, .025, true, .06); } // coping with a drip edge
    if (!modern) for (const u of e.l > 13 ? [.16, e.l - .16] : [k < .5 ? .16 : e.l - .16]) { const c = pt(e, u, .1); B.mat(0, k < .35 ? 0x3a332e : k < .7 ? 0x5c4a40 : 0x7b7d7c); B.tube(c[0], c[1], y0 + .1, top - .55, .045, .045, 6, false); B.onWall(e, u, .24, top - .55, .26, .2); for (let y = y0 + 1.2; y < top - 1; y += 3.4) B.onWall(e, u, .16, y, .05, .15); }
    for (const [a, b, s] of P.cut?.[i] || []) { const st = { ...STYLE[s.w || 'punch'], ...s.wo }; if (!(st.win === 5 || st.win === 1 || st.win === 4) || (s.p ?? 1) < 1 || st.ww < .85) continue; const W = b - a, n = bays(W, st.bay), cw = W / n, fl = P.floors - (P.gs ? 1 : 0); for (let f = 0; f < fl; f++) for (let q = 0; q < n; q++) { if (h01(seed + q * 7 + i, f * 5 + 2) > .045) continue; const u = a + (q + .5) * cw - (st.k === 2 ? (st.ww + (st.gap ?? .16)) / 2 : 0), y = y0 + f * P.fh + st.sill + .02; B.mat(0, 0xaaa79c); B.onWall(e, u, .62, y, .4, .34, true, -.04); B.mat(0, 0x6f706c); for (let g = 0; g < 4; g++) B.onWall(e, u, .54, y + .06 + g * .08, .03, .012, true, .3); } }
    if (P.a > 60) { const c = pt(e, e.l * (.25 + .5 * k), -2.2); B.mat(0, 0x77797a); B.tube(c[0], c[1], top, top + par + .7, .09, .09, 7); if (k > .5) { const d = pt(e, e.l * .8, -3); B.mat(L.BRICK, num(P.S?.c ?? P.col)); B.box(d[0], top, d[1], e.dx, e.dz, .45, par + 1.3, .35); B.mat(L.PRECAST, 0x9a958b); B.box(d[0], top + par + 1.3, d[1], e.dx, e.dz, .53, .1, .43, true); } }
  });
}
