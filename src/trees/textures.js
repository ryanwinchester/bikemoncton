// Procedural leaf, needle, grass, bark and metal textures: one 2D array texture, with mipmaps that keep alpha coverage.
import * as THREE from 'three';
import { canvas } from '../core/lean.js';
import { rng } from '../core/rng.js';

export const L = {}; ['maple', 'redmaple', 'elm', 'linden', 'birch', 'ash', 'oak', 'small', 'spruce', 'bluespruce', 'pine', 'tamarack', 'cedar', 'fern', 'grass', 'marsh', 'wild', 'flowers', 'lawn', 'barkRough', 'barkBirch', 'barkConifer', 'barkSmooth', 'pole', 'plain'].forEach((n, i) => L[n] = i);
export const FIRST_BARK = L.barkRough;
const TAU = Math.PI * 2;
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

// ---- leaf outlines, unit length, stem at (0,0), tip at (0,1)
function mirror(g, pts) { g.beginPath(); g.moveTo(0, 0); for (const [x, y] of pts) g.lineTo(x, y); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(-pts[i][0], pts[i][1]); g.closePath(); }
const SHAPE = {
  maple: g => mirror(g, [[.16, .02], [.34, -.08], [.36, .06], [.56, .14], [.5, .26], [.66, .42], [.5, .46], [.52, .62], [.32, .52], [.22, .5], [.27, .7], [.17, .74], [.12, .88], [0, 1.04]]),
  redmaple: g => mirror(g, [[.12, .04], [.28, .06], [.3, .16], [.52, .34], [.36, .38], [.38, .5], [.17, .44], [.2, .68], [.11, .74], [0, 1.02]]),
  elm: g => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([Math.sin(Math.PI * Math.pow(t, .8)) * .3 * (i % 2 ? 1.1 : .94), .02 + t * .98]); } mirror(g, p); },
  linden: g => mirror(g, [[.12, -.1], [.3, -.08], [.43, .08], [.45, .28], [.36, .52], [.2, .74], [.07, .9], [0, 1.03]]),
  birch: g => { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([(t < .25 ? Math.sin(t / .25 * Math.PI / 2) : Math.pow(1 - (t - .25) / .75, .85)) * .36 * (i % 2 ? 1.08 : .94), t]); } mirror(g, p); },
  leaflet: g => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.26, .4, 0, 1); g.quadraticCurveTo(-.26, .4, 0, 0); },
  oak: g => { g.beginPath(); g.moveTo(0, 0); const w = [.08, .2, .1, .3, .13, .38, .15, .3, .1, .14, 0]; for (let i = 0; i < 11; i++) { const y = .08 + i * .092; g.quadraticCurveTo(w[i] * 1.15, y - .05, w[i], y); } for (let i = 10; i >= 0; i--) { const y = .08 + i * .092; g.quadraticCurveTo(-w[i] * 1.15, y + .03, -w[i], y); } g.closePath(); },
  small: g => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(.4, .18, .32, .7, 0, 1); g.bezierCurveTo(-.32, .7, -.4, .18, 0, 0); },
};
function leaf(g, shape, x, y, s, a, h, sat, l, veins = 3) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s * (.72 + .28 * Math.abs(Math.cos(a * 3.1 + x)))); SHAPE[shape](g);
  const G = g.createLinearGradient(-.4, 0, .4, .25); G.addColorStop(0, hsl(h, sat, l * .84)); G.addColorStop(.49, hsl(h, sat, l * .95)); G.addColorStop(.52, hsl(h, sat, l * 1.16)); G.addColorStop(1, hsl(h, sat, l * 1.05));
  g.fillStyle = G; g.fill(); g.strokeStyle = hsl(h - 4, sat * .8, l * 1.45, .55); g.lineWidth = .022; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, .94);
  for (let i = 1; i <= veins; i++) { const t = i / (veins + 1) * .7; g.moveTo(0, t); g.lineTo(.26, t + .2); g.moveTo(0, t); g.lineTo(-.26, t + .2); }
  g.stroke(); g.strokeStyle = hsl(h, sat, l * .5, .5); g.lineWidth = .02; SHAPE[shape](g); g.stroke(); g.restore();
}
// A spray of leaves on forking twigs. Leaves further from the viewer (drawn first) are darker.
function spray(g, N, r, { shape, n, size, h, s, l, hv = 7, twig = '#4a3f30', droop = 0, veins }) {
  const tips = [], T = (x, y, a, len, d) => {
    const x2 = x + Math.sin(a) * len, y2 = y - Math.cos(a) * len; g.strokeStyle = twig; g.lineWidth = N * .0045 * (4 - d); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    for (let k = 1; k <= 3; k++) tips.push([x + (x2 - x) * k / 3, y + (y2 - y) * k / 3, a]);
    if (d < 2) for (const q of [-1, 0, 1]) T(x2, y2, a + q * (.55 + r() * .35) + (r() - .5) * .3, len * (.62 + r() * .3), d + 1);
  };
  T(N / 2, N * .97, (r() - .5) * .3, N * .27, 0);
  const m = N * .1; const pts = [];
  for (let i = 0; i < n; i++) { const t = tips[(r() * tips.length) | 0], u = i / n; let x = t[0] + (r() - .5) * N * .26, y = t[1] + (r() - .5) * N * .26; const dx = x - N / 2, dy = y - N * .48, q = Math.hypot(dx, dy) / (N * .4); if (q > 1) { x = N / 2 + dx / q; y = N * .48 + dy / q; } pts.push([x, y, u]); }
  for (const [x, y, u] of pts) {
    const sz = size * N * (.72 + r() * .5), a = Math.atan2(x - N / 2, N * .75 - y) + (r() - .5) * 1.7 + Math.PI, li = l * (.62 + .42 * u + (r() - .5) * .26);
    leaf(g, shape, Math.min(N - m, Math.max(m, x)), Math.min(N - m, Math.max(m, y)), sz, a + droop, h + (r() - .5) * hv, s + (r() - .5) * 8, li, veins);
  }
}
function needles(g, x, y, a, len, w, nl, h, s, l, r, dens = 1) { // a twig clothed in needles
  const n = len / 1.5 * dens, c = Math.cos(a), si = Math.sin(a);
  g.lineCap = 'butt'; g.strokeStyle = hsl(28, 30, 22); g.lineWidth = w * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + c * len, y + si * len); g.stroke();
  for (let i = 0; i < n; i++) { const t = i / n, sd = i & 1 ? 1 : -1, b = a + sd * (.5 + r() * .65), k = nl * (1 - .35 * t) * (.75 + r() * .4), px = x + c * len * t, py = y + si * len * t; g.strokeStyle = hsl(h + (r() - .5) * 14, s, l * (.55 + r() * .75)); g.lineWidth = w * (.8 + r() * .5); g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * k, py + Math.sin(b) * k); g.stroke(); }
}
// flat conifer branch: base at the bottom centre, tip at the top
function branch(g, N, r, { h, s, l, nl = .034, wide = .46, w = 1.7, side = 15, sag = .2, dens = 1 }) {
  g.strokeStyle = '#453628'; g.lineWidth = N * .012; g.beginPath(); g.moveTo(N / 2, N); g.lineTo(N / 2, N * .06); g.stroke();
  for (let i = 0; i < side; i++) for (const d of [-1, 1]) {
    const t = (i + r() * .7) / side, y = N * (.98 - t * .93), ln = N * wide * (t < .12 ? .55 + t * 3.6 : Math.pow(1 - t, .72) * 1.06 + .06) * (.75 + r() * .4), a = -Math.PI / 2 + d * (1.12 - t * .5 + (r() - .5) * .22) + d * sag * .3, k = l * (.75 + .4 * t + (r() - .5) * .2);
    needles(g, N / 2, y, a, ln, w, N * nl, h, s, k, r, dens);
    for (let q = 1; q < 4; q++) { const f = q / 4 + (r() - .5) * .12, L2 = ln * (1 - f) * .62; if (L2 < N * .03) continue; for (const e of [-1, 1]) needles(g, N / 2 + Math.cos(a) * ln * f, y + Math.sin(a) * ln * f, a + e * .7, L2, w, N * nl * .9, h, s, k * (.85 + r() * .4), r, dens); }
  }
  needles(g, N / 2, N * .16, -Math.PI / 2, N * .13, w, N * nl, h, s, l * 1.25, r, dens);
}
function tufts(g, N, r, { h, s, l, n, nl, per, w }) { // pine: long needles bursting from twig ends
  for (let k = 0; k < n; k++) {
    const q = k / n, R = N * .33 * Math.sqrt(r()), a0 = r() * TAU, x = N / 2 + Math.cos(a0) * R, y = N * .5 + Math.sin(a0) * R * .85, up = Math.atan2(y - N * .85, x - N / 2);
    g.strokeStyle = '#4b3a2b'; g.lineWidth = N * .008; g.beginPath(); g.moveTo(N / 2 + (x - N / 2) * .3, N * .8 + (y - N * .8) * .3); g.lineTo(x, y); g.stroke();
    for (let i = 0; i < per; i++) { const a = up + (r() + r() - 1) * 1.7, ln = N * nl * (.7 + r() * .45); g.strokeStyle = hsl(h + (r() - .5) * 12, s, l * (.5 + .55 * q + r() * .4)); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * ln * .6, y + Math.sin(a) * ln * .6, x + Math.cos(a) * ln, y + Math.sin(a) * ln + ln * .12); g.stroke(); }
  }
}
function blades(g, N, r, { n, hmin, hmax, w, cols, head, bend = .22 }) {
  for (let i = 0; i < n; i++) {
    const u = i / n, x = N * (.1 + .8 * r()), ht = N * (hmin + (hmax - hmin) * r()), b = (r() - .5) * 2 * bend * ht, c = cols[(r() * cols.length) | 0], ww = N * w * (.7 + r() * .6), k = .55 + .5 * u + r() * .15, tx = Math.min(N * .97, Math.max(N * .03, x + b)), G = g.createLinearGradient(0, N, 0, N - ht);
    G.addColorStop(0, hsl(c[0], c[1] * .8, c[2] * k * .55)); G.addColorStop(.6, hsl(c[0], c[1], c[2] * k)); G.addColorStop(1, hsl(c[0] - 6, c[1], c[2] * k * 1.25)); g.fillStyle = G;
    g.beginPath(); g.moveTo(x - ww, N); g.quadraticCurveTo(x - ww * .8, N - ht * .6, tx, N - ht); g.quadraticCurveTo(x + ww * .8, N - ht * .6, x + ww, N); g.fill();
    if (head && r() < head.p) head.f(g, tx, N - ht, r);
  }
}
function noiseFill(g, N, r, base, amp, sx, sy, n) { g.fillStyle = base; g.fillRect(0, 0, N, N); for (let i = 0; i < n; i++) { const v = r(), x = r() * N, y = r() * N, w = sx * (.5 + r()), h = sy * (.5 + r()); g.fillStyle = v < .5 ? `rgba(0,0,0,${amp * r()})` : `rgba(255,250,235,${amp * .7 * r()})`; for (const ox of [0, -N]) for (const oy of [0, -N]) g.fillRect(x + ox, y + oy, w, h); } }
function furrows(g, N, r, n, dark, light, wob) { for (let i = 0; i < n; i++) { const x0 = r() * N, y0 = r() * N, ln = N * (.12 + r() * .3); for (const ox of [0, -N]) for (const oy of [0, -N]) for (const [c, dx, w] of [[dark, 0, 5], [light, 5, 2.5]]) { g.strokeStyle = c; g.lineWidth = w * (.5 + ((i * 37) % 10) / 10); g.beginPath(); g.moveTo(x0 + ox + dx, y0 + oy); g.bezierCurveTo(x0 + ox + dx + wob, y0 + oy + ln * .3, x0 + ox + dx - wob, y0 + oy + ln * .7, x0 + ox + dx + wob * .4, y0 + oy + ln); g.stroke(); } } }

const PAINT = {
  maple: (g, N, r) => spray(g, N, r, { shape: 'maple', n: 165, size: .102, h: 86, s: 42, l: 27 }),
  redmaple: (g, N, r) => spray(g, N, r, { shape: 'redmaple', n: 150, size: .105, h: 84, s: 40, l: 30, twig: '#5a3a30' }),
  elm: (g, N, r) => spray(g, N, r, { shape: 'elm', n: 125, size: .115, h: 82, s: 42, l: 27, veins: 6, droop: .1 }),
  linden: (g, N, r) => spray(g, N, r, { shape: 'linden', n: 140, size: .105, h: 80, s: 44, l: 29 }),
  birch: (g, N, r) => spray(g, N, r, { shape: 'birch', n: 230, size: .062, h: 80, s: 46, l: 33, twig: '#4b3a34' }),
  ash: (g, N, r) => { for (let k = 0; k < 13; k++) { const a = r() * TAU, R = N * .24 * Math.sqrt(r()), x = N / 2 + Math.cos(a) * R, y = N / 2 + Math.sin(a) * R, b = Math.atan2(y - N * .8, x - N / 2) + (r() - .5) * 1.4, ln = N * .24, l = 20 + k * .9; g.strokeStyle = '#5b6238'; g.lineWidth = N * .005; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * ln, y + Math.sin(b) * ln); g.stroke(); for (let i = 1; i < 5; i++) for (const e of [-1, 1]) leaf(g, 'leaflet', x + Math.cos(b) * ln * i / 4, y + Math.sin(b) * ln * i / 4, N * .115, b - Math.PI / 2 + e * (i > 3 ? .35 : .95), 90 + r() * 6, 40, l * (.85 + r() * .4), 0); } },
  oak: (g, N, r) => spray(g, N, r, { shape: 'oak', n: 130, size: .118, h: 84, s: 40, l: 27 }),
  small: (g, N, r) => spray(g, N, r, { shape: 'small', n: 150, size: .085, h: 90, s: 38, l: 27 }),
  spruce: (g, N, r) => branch(g, N, r, { h: 108, s: 28, l: 22 }),
  bluespruce: (g, N, r) => branch(g, N, r, { h: 168, s: 17, l: 40, nl: .04 }),
  pine: (g, N, r) => tufts(g, N, r, { h: 105, s: 30, l: 29, n: 46, nl: .12, per: 46, w: 1.6 }),
  tamarack: (g, N, r) => branch(g, N, r, { h: 88, s: 42, l: 37, nl: .04, w: 1.4, side: 9, dens: .6, wide: .42 }),
  cedar: (g, N, r) => { for (let k = 0; k < 70; k++) { const q = k / 70, a = r() * TAU, R = N * .34 * Math.sqrt(r()), x = N / 2 + Math.cos(a) * R, y = N * .54 + Math.sin(a) * R, up = -Math.PI / 2 + (x - N / 2) / N * 1.8 + (r() - .5) * .7; const T = (x, y, a, l, d) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.strokeStyle = hsl(92 + r() * 14, 36, (19 + 13 * q) * (.8 + r() * .45)); g.lineWidth = N * (.013 - d * .0022); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); if (d < 3) for (const e of [-.5, 0, .5]) T(x2, y2, a + e + (r() - .5) * .3, l * .72, d + 1); }; T(x, y, up, N * .042, 0); } },
  fern: (g, N, r) => { for (let k = 0; k < 11; k++) { let a = -Math.PI / 2 + (k / 10 - .5) * 2.3 + (r() - .5) * .2, x = N / 2, y = N * .97; const ln = N * (.5 + r() * .2), st = 22, l = 26 + r() * 10; for (let i = 0; i < st; i++) { const t = i / st, wd = N * .1 * Math.sin(Math.PI * Math.pow(t * .95 + .05, .7)); a += (a + Math.PI / 2) * .025; x += Math.cos(a) * ln / st; y += Math.sin(a) * ln / st; if (i > 2) for (const e of [-1, 1]) leaf(g, 'leaflet', x, y, wd + 3, a - Math.PI / 2 + e * 1.25, 92, 45, l * (.8 + r() * .4), 0); } } },
  grass: (g, N, r) => blades(g, N, r, { n: 110, hmin: .3, hmax: .9, w: .007, cols: [[90, 38, 30], [84, 40, 34], [76, 38, 40], [60, 34, 48]], head: { p: .22, f: (g, x, y, r) => { g.strokeStyle = hsl(48, 32, 56); g.lineWidth = N * .009; g.beginPath(); g.moveTo(x, y + N * .06); g.lineTo(x + (r() - .5) * 4, y - N * .012); g.stroke(); } } }),
  lawn: (g, N, r) => blades(g, N, r, { n: 74, hmin: .3, hmax: .95, w: .013, bend: .3, cols: [[84, 40, 32], [80, 42, 35], [88, 38, 30], [72, 36, 38]] }),
  marsh: (g, N, r) => blades(g, N, r, { n: 105, hmin: .4, hmax: .95, w: .0075, bend: .2, cols: [[92, 36, 30], [86, 38, 34], [80, 38, 37], [70, 36, 42]], head: { p: .1, f: (g, x, y) => { g.strokeStyle = hsl(46, 34, 44); g.lineWidth = N * .012; g.beginPath(); g.moveTo(x, y + N * .1); g.lineTo(x, y); g.stroke(); } } }),
  wild: (g, N, r) => { blades(g, N, r, { n: 90, hmin: .3, hmax: .8, w: .008, cols: [[84, 38, 32], [76, 38, 38]] }); for (let i = 0; i < 17; i++) { const x = N * (.12 + .76 * r()), y = N * (.08 + .42 * r()), k = r(); g.strokeStyle = '#4d6a2c'; g.lineWidth = N * .006; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * N * .1, N); g.stroke(); if (k < .45) { g.fillStyle = '#f4f2ea'; for (let a = 0; a < 11; a++) { g.save(); g.translate(x, y); g.rotate(a / 11 * TAU); g.fillRect(-N * .005, 0, N * .01, N * .034); g.restore(); } g.fillStyle = '#e0b22a'; g.beginPath(); g.arc(x, y, N * .013, 0, TAU); g.fill(); } else if (k < .75) { g.fillStyle = '#dcae24'; for (let j = 0; j < 26; j++) { g.beginPath(); g.arc(x + (r() - .5) * N * .06, y + r() * N * .1, N * .006, 0, TAU); g.fill(); } } else { for (let j = 0; j < 22; j++) { g.fillStyle = hsl(285 + r() * 25, 38, 48 + r() * 14); g.beginPath(); g.arc(x + (r() - .5) * N * .03 * (1 + j / 12), y + j * N * .007, N * .009, 0, TAU); g.fill(); } } } },
  flowers: (g, N, r) => { spray(g, N, r, { shape: 'small', n: 70, size: .12, h: 100, s: 40, l: 28 }); for (let i = 0; i < 46; i++) { const a = r() * TAU, R = N * .36 * Math.sqrt(r()), x = N / 2 + Math.cos(a) * R, y = N / 2 + Math.sin(a) * R, c = [[338, 72, 58], [350, 74, 46], [292, 50, 50], [0, 0, 94], [48, 85, 58]][(r() * 5) | 0], q = N * .032 * (.8 + r() * .4); for (let k = 0; k < 5; k++) { g.fillStyle = hsl(c[0], c[1], c[2] * (.82 + r() * .25)); g.beginPath(); g.ellipse(x + Math.cos(k * 1.257) * q * .6, y + Math.sin(k * 1.257) * q * .6, q * .75, q * .6, k * 1.257, 0, TAU); g.fill(); } g.fillStyle = hsl(c[0] + 10, 60, 30); g.beginPath(); g.arc(x, y, q * .22, 0, TAU); g.fill(); } },
  barkRough: (g, N, r) => { noiseFill(g, N, r, '#6c6458', .12, 14, 40, 900); furrows(g, N, r, 170, 'rgba(30,25,20,.62)', 'rgba(170,160,142,.35)', 12); noiseFillOver(g, N, r, 'rgba(120,130,96,.10)', 90, 26); },
  barkBirch: (g, N, r) => { noiseFill(g, N, r, '#d9d5cb', .06, 60, 6, 500); for (let i = 0; i < 85; i++) { const x = r() * N, y = r() * N, w = 14 + r() * 90; g.fillStyle = `rgba(48,42,38,${.35 + r() * .5})`; for (const o of [0, -N]) { g.beginPath(); g.ellipse(x + o, y, w / 2, 1.2 + r() * 3, 0, 0, TAU); g.fill(); } } for (let i = 0; i < 5; i++) { const x = r() * N, y = 40 + r() * (N - 80); g.fillStyle = 'rgba(28,25,24,.88)'; g.beginPath(); g.moveTo(x - 34, y + 22); g.lineTo(x, y - 20); g.lineTo(x + 34, y + 22); g.lineTo(x, y + 6); g.fill(); } noiseFillOver(g, N, r, 'rgba(200,160,130,.16)', 24, 40); },
  barkConifer: (g, N, r) => { noiseFill(g, N, r, '#65564a', .16, 22, 16, 1300); for (let i = 0; i < 420; i++) { const x = r() * N, y = r() * N, w = 14 + r() * 20, h = 18 + r() * 26; for (const ox of [0, -N]) for (const oy of [0, -N]) { g.strokeStyle = 'rgba(32,24,20,.5)'; g.lineWidth = 2.4; g.strokeRect(x + ox, y + oy, w, h); g.fillStyle = `rgba(${150 + r() * 30},${125 + r() * 20},108,.15)`; g.fillRect(x + ox + 2, y + oy + 2, w - 3, h - 3); } } },
  barkSmooth: (g, N, r) => { noiseFill(g, N, r, '#86806f', .07, 40, 24, 700); furrows(g, N, r, 24, 'rgba(50,46,38,.4)', 'rgba(190,185,170,.2)', 8); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(50,45,38,${.2 + r() * .3})`; g.beginPath(); g.ellipse(r() * N, r() * N, 4 + r() * 12, 2 + r() * 3, 0, 0, TAU); g.fill(); } },
  pole: (g, N, r) => { noiseFill(g, N, r, '#7b7061', .1, 3, 150, 1500); for (let i = 0; i < 34; i++) { const x = r() * N, y = r() * N, l = N * (.2 + r() * .6); g.strokeStyle = `rgba(35,28,22,${.35 + r() * .4})`; g.lineWidth = 1 + r() * 2.4; for (const o of [0, -N]) { g.beginPath(); g.moveTo(x, y + o); g.lineTo(x + (r() - .5) * 8, y + o + l); g.stroke(); } } },
  plain: (g, N, r) => noiseFill(g, N, r, '#ffffff', .05, 20, 20, 300),
};
function noiseFillOver(g, N, r, c, n, s) { g.fillStyle = c; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(r() * N, r() * N, s * (.4 + r()), s * (.4 + r()), 0, 0, TAU); g.fill(); } }

const S2L = new Float32Array(256); for (let i = 0; i < 256; i++) S2L[i] = Math.pow(i / 255, 2.2);
const L2S = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) L2S[i] = Math.round(255 * Math.pow(i / 4096, 1 / 2.2));

export function paintTextures(quality) { // pixels only, so it can run in the background
  const names = Object.keys(L), N = quality === 'low' ? 256 : 512, D = names.length, levels = Math.log2(N) + 1, mips = [];
  for (let i = 0; i < levels; i++) { const n = N >> i; mips.push({ data: new Uint8Array(n * n * 4 * D), width: n, height: n }); }
  const cv = canvas(N, N); const g = cv.getContext('2d', { willReadFrequently: true });
  names.forEach((name, li) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); const P = 512; g.scale(N / P, N / P); PAINT[name](g, P, rng(9000 + li * 77));
    const px = g.getImageData(0, 0, N, N).data; let n = N, F = new Float32Array(N * N * 4), mr = 0, mg = 0, mb = 0, ma = 1e-6;
    for (let i = 0; i < px.length; i += 4) { const a = px[i + 3] / 255; F[i] = S2L[px[i]] * a; F[i + 1] = S2L[px[i + 1]] * a; F[i + 2] = S2L[px[i + 2]] * a; F[i + 3] = a; mr += F[i]; mg += F[i + 1]; mb += F[i + 2]; ma += a; }
    mr /= ma; mg /= ma; mb /= ma; let cov = 0; for (let i = 3; i < F.length; i += 4) if (F[i] > .5) cov++; cov /= N * N; const solid = cov > .97;
    for (let l = 0; l < levels; l++) {
      if (l) { const m = n >> 1, G = new Float32Array(m * m * 4), W = n * 4; for (let y = 0, o = 0; y < m; y++) for (let x = 0; x < m; x++) { let i = y * 2 * W + x * 8; for (let c = 0; c < 4; c++, o++, i++) G[o] = (F[i] + F[i + 4] + F[i + W] + F[i + W + 4]) * .25; } F = G; n = m; }
      let k = 1; if (l && !solid) { const H = new Uint32Array(1025); for (let i = 3; i < F.length; i += 4) H[(F[i] * 1024) | 0]++; let c = 0, t = 1024; const want = cov * n * n; for (; t > 1; t--) { c += H[t]; if (c >= want) break; } k = Math.min(4, .5 / Math.max(.02, t / 1024)); }
      const out = mips[l].data; let o = li * n * n * 4;
      // canvas rows run top to bottom; v = 0 is the first row uploaded, so flip rows here: v = 0 is the stem end
      for (let y = n - 1; y >= 0; y--) for (let x = 0, i = y * n * 4; x < n; x++, i += 4, o += 4) { const a = F[i + 3], q = a > .004 ? 1 / a : 0, b = a > .004 ? 0 : 1; out[o] = L2S[Math.min(4096, (F[i] * q + mr * b) * 4096 | 0)]; out[o + 1] = L2S[Math.min(4096, (F[i + 1] * q + mg * b) * 4096 | 0)]; out[o + 2] = L2S[Math.min(4096, (F[i + 2] * q + mb * b) * 4096 | 0)]; out[o + 3] = Math.min(255, a * k * 255); }
    }
  });
  return { mips, N, D };
}
export function buildTextures(quality, ready) {
  const { mips, N, D } = ready || paintTextures(quality);
  const t = new THREE.CompressedArrayTexture(mips, N, N, D, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; for (const m of t.mipmaps) m.data = null; }; // the picture is on the graphics chip now
  return t;
}
