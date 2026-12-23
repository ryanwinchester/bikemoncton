// Helpers for the hand-modelled historic stone buildings: local frames, faces that turn themselves the right way, weathered patchwork masonry, battlements.
import { L } from './geom.js';
import { pt } from './emit.js';
import { rectE } from './landmarks.js';
export const frame = (O, U) => { const V = [-U[1], U[0]], at = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v]; return { U, V, at, box: (u0, u1, v0, v1) => { const c = at((u0 + u1) / 2, (v0 + v1) / 2); return rectE(c[0], c[1], U[0], U[1], (u1 - u0) / 2, (v1 - v0) / 2); } }; };
export const face = (E, n) => E.reduce((b, e) => e.nx * n[0] + e.nz * n[1] > b.nx * n[0] + b.nz * n[1] ? e : b), neg = n => [-n[0], -n[1]];
export function masonry(T, fy, seed, tones) {
  const B = T.B, put = (e, u, w, y, h, d, bot = true, off = 0) => B.onWall(e, u, w, fy + y, h, d, bot, off); let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const facing = (n, ...p) => { const [a, b, c] = p, x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], k = (x[1] * y[2] - x[2] * y[1]) * n[0] + (x[2] * y[0] - x[0] * y[2]) * n[1] + (x[0] * y[1] - x[1] * y[0]) * n[2]; const q = k > 0 ? p : p.slice().reverse(); q.length === 4 ? B.quad(...q.flat()) : B.tri3(...q.flat()); };
  // single blocks in other shades; top(u) limits the height, so gables work too
  const patch = (e, h, o = {}) => { if (e.l < 1.2) return; const y0 = o.y0 || .1, hm = o.top ? o.max : h, n = Math.round(e.l * (hm - y0) * (o.k || .85)); for (let i = 0; i < n; i++) { const w = Math.min(e.l * .5, .3 + rnd() * .7), t = .2 + rnd() * .14, u = w / 2 + .06 + rnd() * (e.l - w - .12), y = y0 + Math.floor(rnd() * (hm - y0 - .4) / .3) * .3, c = tones[Math.floor(rnd() * tones.length)]; if (o.top && y + t > Math.min(o.top(u - w / 2), o.top(u + w / 2)) - .15) continue; B.mat(L.STONE, c); const a = pt(e, u - w / 2, .018), b = pt(e, u + w / 2, .018); B.quad(a[0], fy + y, a[1], b[0], fy + y, b[1], b[0], fy + y + t, b[1], a[0], fy + y + t, a[1]); } };
  const battlement = (e, y, o = {}) => { const w = o.w || .95, g = o.g || .75, h = o.h || .85, n = Math.max(1, Math.round((e.l - w) / (w + g))), s = n ? (e.l - w) / n : 0; for (let i = 0; i <= n; i++) { const u = w / 2 + s * i, hh = h + (o.step && (i === 0 || i === n) ? .55 : 0); B.mat(L.STONE, o.c); put(e, u, w, y, hh, .5, false, -.45); B.mat(L.STONE, o.cap); put(e, u, w + .14, y + hh, .16, .64, true, -.52); } };
  return { put, facing, patch, battlement, rnd };
}
