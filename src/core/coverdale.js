// Coverdale Road as measured in the aerial photos of 2024 and 2025 (docs/survey/coverdale.md). Offsets are metres from the line of the map, + = south.
// The real asphalt does not lie centred on that line, so the road's points are moved to the middle between the kerbs; its lanes, wedges, arrows and bicycle strips
// are painted one by one from the tables below. x runs from the bridge (-372) west to the end (-9416).
import { riv, rivAt } from './riverview.js';

// x, north kerb, south kerb (read by tools/survey_hand/coverdale.py too: keep it plain numbers)
export const EDGE = [[-372.6, -9.6, 9.6], [-400, -11.3, 10.1], [-455, -11.3, 10.1], [-478, -10.4, 6.8], [-500, -9.6, 3.8], [-556, -9.6, 3.8], [-586, -7.6, 6.7], [-1204, -7.5, 6.7], [-1228, -8.2, 6], [-1254, -9.2, 5.2], [-1424, -9.2, 5.2], [-1446, -8.9, 3], [-1552, -8.9, 3], [-1574, -8.3, 3.9], [-1688, -8.3, 3.9], [-1712, -8.2, 5], [-1892, -8.2, 5], [-1916, -8.6, 6.6], [-2150, -8.6, 6.6], [-2170, -11.2, 4.4], [-2236, -11.2, 4.4], [-2256, -10, 3.4], [-2263, -10, 3.4], [-2274, -12.9, 3.4], [-2318, -12.9, 3.4], [-2332, -9.6, 3.9], [-2374, -9.6, 3.9], [-2396, -10.2, 3.6], [-2628, -10.2, 3.6], [-2672, -8.2, 5.6], [-3224, -8.2, 5.6], [-3262, -9.1, 4.6], [-3720, -9.1, 4.6], [-3900, -7.3, 6.4], [-4190, -6.5, 7.2], [-4244, -6.5, 7.2], [-4280, -4, 4], [-7738, -4, 4], [-7752, -4.6, 4.6], [-7812, -4.6, 4.6], [-7826, -4, 4], [-9420, -4, 4]];
function edge(x, k) { let i = 0; while (i < EDGE.length - 2 && EDGE[i + 1][0] > x) i++; const a = EDGE[i], b = EDGE[i + 1]; let t = (a[0] - x) / (a[0] - b[0]); t = t < 0 ? 0 : t > 1 ? 1 : t; return a[k] + (b[k] - a[k]) * t; }
export const covMid = x => (edge(x, 1) + edge(x, 2)) / 2, covN = x => edge(x, 1), covS = x => edge(x, 2), covHalf = x => (edge(x, 2) - edge(x, 1)) / 2;

// paint: from x, to x, kind (e solid white, d white dashes, y yellow, b yellow dashes), offset at both ends
const LINES = [
  // two lanes to the bridge and a third for Hillsborough Road, two back
  [-385, -484, 'd', -6.6, -6.8], [-385, -484, 'y', -2.5], [-385, -472, 'd', .9, .8], [-385, -462, 'd', 4.5],
  [-484, -566, 'd', -6.8], [-484, -566, 'y', -2.4], [-472, -566, 'd', .7],
  // two lanes in, one out; the bicycle strip on the north side starts as dashes
  [-566, -590, 'y', -2.4, -2.1], [-590, -748, 'y', -2.1], [-566, -590, 'd', .7, 1.2], [-590, -744, 'd', 1.2], [-660, -715, 'd', -6.1], [-715, -1205, 'e', -6.1, -5.9], [-590, -1205, 'e', 5.3, 5.2],
  // the wedge, then one lane each way with a left-turn lane for Golf Club Road, the flats and Pine Glen Road
  [-748, -790, 'y', -2.1, -2.4], [-790, -832, 'y', -2.4, -2.1], [-748, -790, 'y', -1.9, 1.1], [-790, -832, 'y', 1.1, 1.4], [-832, -1205, 'd', -2.1], [-832, -1205, 'y', 1.4], [-1205, -1254, 'y', 1.4, 0],
  [-1254, -1424, 'e', -7.7], [-1254, -1274, 'y', -3.7], [-1274, -1337, 'd', -3.7], [-1337, -1353, 'y', -3.7], [-1353, -1402, 'd', -3.7], [-1402, -1418, 'y', -3.7], [-1254, -1424, 'y', 0], [-1254, -1424, 'e', 3.7],
  // the old shops: no strips
  [-1418, -1446, 'd', -3.7, -5], [-1424, -1446, 'y', 0, -1.1], [-1446, -1530, 'd', -5], [-1446, -1556, 'y', -1.1], [-1530, -1556, 'y', -5, -1.4], [-1424, -1446, 'e', 3.7, 2.7],
  // the turn lane changes to the other side; a second lane out from -1640
  [-1556, -1580, 'y', -1.1, -2.1], [-1580, -1700, 'y', -2.1], [-1556, -1580, 'y', -.8, 1.1], [-1580, -1700, 'd', 1.1], [-1640, -1700, 'd', -5.7], [-1700, -1905, 'd', -5.7, -5.2], [-1700, -1905, 'y', -2.1, -1.7], [-1700, -1905, 'd', 1.1, 1.9],
  // over Findlay Boulevard
  [-1905, -2160, 'e', -8.25], [-1905, -2160, 'd', -4.5], [-1905, -2160, 'y', -1], [-1905, -2160, 'd', 2.9], [-1905, -2160, 'e', 6.25],
  [-2160, -2240, 'd', -8.7], [-2160, -2240, 'd', -4.5, -5.7], [-2160, -2240, 'y', -1, -2], [-2160, -2240, 'd', 2.9, 1.6],
  [-2250, -2374, 'd', -6.5, -5.9], [-2262, -2330, 'd', -9.9, -9.6], [-2250, -2300, 'y', -3.3], [-2250, -2280, 'd', .3], [-2280, -2374, 'y', .3, 1.1], [-2300, -2374, 'd', -3.3, -2.5],
  // one lane each way, turn lane, strips: from the former Kent to Trites Road
  [-2374, -2396, 'd', -2.5, -5.3], [-2374, -2396, 'y', 1.1, -1.3], [-2396, -2628, 'e', -8.7], [-2396, -2628, 'd', -5.3], [-2396, -2628, 'y', -1.3], [-2396, -2628, 'e', 2.2],
  [-2628, -2672, 'e', -8.7, -6.7], [-2628, -2672, 'd', -5.3, -3.3], [-2628, -2672, 'y', -1.3, .7], [-2628, -2672, 'e', 2.2, 4.2], [-2672, -3232, 'e', -6.7], [-2672, -3232, 'd', -3.3], [-2672, -3232, 'y', .7], [-2672, -3232, 'e', 4.2],
  // Trites Road to Patricia Drive: strips behind hatched buffers
  ...[[-7.6, 'e'], [-6.8, 'e'], [-2.4, 'y'], [2.3, 'e'], [3, 'e']].flatMap(([o, k]) => [[-3252, -3720, k, o], [-3720, -3900, k, o, o + 1.8], [-3900, -4190, k, o + 1.8, o + 2.6], [-4190, -4244, k, o + 2.6]]),
  // the country road; double yellow in the bend and on the creek bridge
  [-4244, -4280, 'y', .2, 0], [-4244, -4280, 'e', -4.2, -3.7], [-4244, -4280, 'e', 4.9, 3.7], [-4280, -9418, 'e', -3.7], [-4280, -9418, 'e', 3.7], [-4280, -5000, 'y', 0], [-5000, -5160, 'b', 0], [-5160, -6300, 'y', 0], [-6300, -6660, 'b', 0], [-6660, -7300, 'y', 0], [-7300, -7600, 'y', -.13], [-7300, -7600, 'y', .13], [-7600, -7735, 'y', 0], [-7735, -7830, 'y', -.13], [-7735, -7830, 'y', .13], [-7830, -8200, 'y', 0], [-8200, -8700, 'b', 0], [-8700, -9418, 'y', 0]];
// yellow wedges between two offsets, white bars in the buffers
const WEDGE = [[-756, -826, x => -2.4, x => x > -790 ? -1.9 + (x + 748) / -42 * 3 : 1.2], [-1256, -1273, () => -3.7, () => 0], [-1338, -1352, () => -3.7, () => 0], [-1403, -1417, () => -3.7, () => 0], [-1540, -1555, x => -5 + (x + 1530) / -26 * 3.6, () => -1.1], [-1561, -1579, () => -1.9, x => -.8 + (x + 1556) / -24 * 1.9], [-2281, -2299, () => -3.3, () => .4]];
const shift = x => x > -3720 ? 0 : x > -3900 ? (x + 3720) / -100 : x > -4190 ? 1.8 + (x + 3900) / -290 * .8 : 2.6;
const BUFFER = [[-3254, -4242, x => -7.6 + shift(x), x => -6.8 + shift(x)], [-3254, -4242, x => 2.3 + shift(x), x => 3 + shift(x)]];
// arrows in the turn lanes: from, to, every, offset, heading west 1 or east -1
const ARROWS = [[-845, -1200, 27, -.35, 1], [-1282, -1330, 24, -1.85, 1], [-1360, -1398, 24, -1.85, 1], [-1452, -1525, 25, -3.05, 1], [-1586, -1800, 30, -.4, -1], [-2176, -2225, 22, -3.6, 1], [-2262, -2276, 25, -1.5, -1], [-2312, -2370, 26, -1.2, 1], [-2404, -2620, 38, -3.3, 1], [-2680, -3220, 38, -1.3, 1], [-452, -453, 9, -.8, -1], [-452, -453, 9, 2.7, -1]];
const BIKES = [[-722, -1200, 62, -6.75, 1], [-600, -1200, 62, 5.95, -1], [-1262, -1420, 62, -8.45, 1], [-1262, -1420, 62, 4.45, -1], [-2404, -2620, 66, -9.45, 1], [-2404, -2620, 66, 2.9, -1], [-2680, -3220, 66, -7.45, 1], [-2680, -3220, 66, 4.9, -1], [-3270, -4235, 90, -8.35, 1], [-3270, -4235, 90, 3.8, -1]];
const xAt = (c, s) => { const S = c.S; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } return c.X[a] + (c.X[b] - c.X[a]) * Math.max(0, Math.min(1, (s - S[a]) / (S[b] - S[a] || 1))); };
const sAt = (c, x) => { const X = c.X, up = X[X.length - 1] > X[0]; let a = 0, b = X.length - 1; if (up ? x <= X[0] : x >= X[0]) return 0; if (up ? x >= X[b] : x <= X[b]) return c.len; while (b - a > 1) { const m = (a + b) >> 1; if (up ? X[m] <= x : X[m] >= x) a = m; else b = m; } return c.S[a] + (c.S[b] - c.S[a]) * (x - X[a]) / (X[b] - X[a] || 1); };
const east = c => c.X[c.X.length - 1] > c.X[0] ? 1 : -1;
export const covWide = (c, s) => covHalf(xAt(c, s)); // half width at arclength s, for terrain/net.js
export const covYellow = (c, s) => { const x = xAt(c, s); let o = 0, bd = 1e9; for (const l of LINES) if (l[2] === 'y' && x <= l[0] + 6 && x >= l[1] - 6) { const v = l[3], d = Math.abs(v - covMid(x)); if (d < bd) { bd = d; o = v; } } return east(c) * (o - covMid(x)); };
function paint({ out, c, a, b, wear, line, dashes, arrow, bike, at }) {
  const g = east(c), x0 = Math.max(xAt(c, a), xAt(c, b)), x1 = Math.min(xAt(c, a), xAt(c, b)), off = (x, o) => g * (o - covMid(x)), run = (p, q, f) => { const hi = Math.min(p, x0), lo = Math.max(q, x1); if (hi - lo < .6) return; const u = sAt(c, hi), v = sAt(c, lo); f(Math.min(u, v), Math.max(u, v)); };
  for (const [p, q, k, o0, o1 = o0] of LINES) run(p, q, (s0, s1) => { const f = s => { const x = xAt(c, s); return off(x, o0 + (o1 - o0) * Math.max(0, Math.min(1, (p - x) / (p - q)))); }; if (k === 'd' || k === 'b') dashes(out, c, s0, s1, f, k === 'd' ? .11 : .12, k === 'd' ? 0 : 1, wear, 3, k === 'd' ? 5.6 : 6); else line(out, c, s0, s1, f, .12, k === 'y' ? 1 : 0, wear); });
  const bars = (T, st, slant, w, col) => { for (const [p, q, f0, f1] of T) run(p, q, (s0, s1) => { for (let s = Math.ceil(s0 / st) * st; s + Math.abs(slant) + w < s1; s += st) { const x = xAt(c, s), y = xAt(c, s + slant); const A = at(c, s, off(x, f0(x))), B = at(c, s + w, off(x, f0(x))), D = at(c, s + slant + w, off(y, f1(y))), E = at(c, s + slant, off(y, f1(y))); if (Math.hypot(A[0] - E[0], A[1] - E[1]) > .5) out.push([[...A, ...B, ...D, ...E], col, wear, 0]); } }); };
  bars(WEDGE, 4, 2, .4, 1); bars(BUFFER, 3, .8, .16, 0);
  for (const [p, q, st, o, w] of ARROWS) for (let x = p; x >= q; x -= st) if (x < x0 - 3 && x > x1 + 3) arrow(out, c, sAt(c, x), off(x, o), -g * w, 'left', .44);
  for (const [p, q, st, o, w] of BIKES) for (let x = p; x >= q; x -= st) if (x < x0 - 2 && x > x1 + 2) bike(out, c, sAt(c, x), off(x, o + (x < -3260 ? shift(x) : 0)), -g * w, false);
}
// where the cars drive: offsets from the map line, inner lane first; [until x, east-bound, west-bound]
const LANES = [[-482, [-.8, 2.7, 7], [-4.6, -8.7]], [-568, [-.9, 2.2], [-4.6, -8.2]], [-790, [-.4, 3.2], [-4.1]], [-1230, [3.3], [-4]], [-1435, [1.85], [-5.7]], [-1558, [.95], [-6.9]], [-1700, [2.5], [-3.9, -7]], [-1905, [3.45], [-3.4, -6.7]], [-2160, [.95, 4.6], [-2.7, -6.4]], [-2245, [-.2, 3], [-3.9, -7.2]], [-2380, [1.9], [-4.9, -8.1]], [-2650, [.45], [-7]], [-3235, [2.45], [-5]], [-3720, [-.05], [-4.6]], [-3900, [.9], [-3.7]], [-4260, [2.2], [-2.4]], [-9999, [1.85], [-1.85]]];
export const covLanes = (k, n) => { const m = k.p.length, x = (k.p[0] + k.p[m - 2]) / 2, L = LANES.find(l => x > l[0]) || LANES[LANES.length - 1], e = k.p[m - 2] > k.p[0], q = (e ? L[1] : L[2]).slice(0, n); while (q.length < n) q.push(q[q.length - 1] + (e ? 2.6 : -2.6)); return q.map(o => (e ? 1 : -1) * (o - covMid(x))); };

// kerbs and sidewalks; S = the bit of the south side
export function covFlags(r, x) { const S = r.rvs; return x > -1433 ? 1 | S : x > -1908 ? 7 : x > -2160 ? 1 | S : x > -3606 ? 7 : x > -4256 ? 1 | S : 0; }
export const covPoles = x => x > -4820 || x < -5230 && x > -5415 || x < -5800 ? [.4, 1] : [-.4, -1];

const LINE = []; // the map's own line, east to west: x, z, unit normal to the south
export function covRoad(d) { // first thing in fixRiverview: the ways of Coverdale Road in pieces of 10 m, laid between their kerbs; side streets follow their corner
  const C = d.roads.filter(r => r.car && /^Coverdale Road/.test(r.name || '')); if (!C.length || C[0].np) return; const moved = new Map(); let node = -9815000; LINE.length = 0;
  for (const r of C) { const p = r.p, X = [p[0]], Z = [p[1]], N = [r.n[0]]; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 10 - 1e-9)); for (let j = 1; j <= n; j++) { X.push(p[i] + dx * j / n); Z.push(p[i + 1] + dz * j / n); N.push(j === n ? r.n[i / 2 + 1] : node--); } } r.raw = [X, Z]; r.n = N; for (let i = 0; i < X.length; i++) LINE.push([X[i], Z[i], 0, 1]); }
  LINE.sort((a, b) => b[0] - a[0]); for (let i = LINE.length - 1; i > 0; i--) if (Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1]) < .05) LINE.splice(i, 1);
  LINE.forEach((q, i) => { const a = LINE[Math.max(0, i - 1)], b = LINE[Math.min(LINE.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); q[2] = dz / l; q[3] = -dx / l; });
  for (const r of C) { const [X, Z] = r.raw, p = []; delete r.raw; X.forEach((x, i) => { const [px, pz, nx, nz] = covAt(x, 0), m = covMid(x); void px; void pz; p.push(+(x + nx * m).toFixed(2), +(Z[i] + nz * m).toFixed(2)); if (r.n[i] > 0) moved.set(r.n[i], p.slice(-2)); }); r.p = p; r.np = new Array(p.length / 2).fill(1); r.cw = covWide; r.paint = paint; r.yc = covYellow; r.lanesAt = covLanes; }
  const own = new Set(C); for (const r of d.roads) { if (own.has(r) || !r.n) continue; let np = null; r.n.forEach((n, i) => { const q = moved.get(n); if (!q) return; if (!np && r.car) np = Array.from({ length: r.n.length - 1 }, (_, k) => Math.max(1, Math.ceil(Math.hypot(r.p[k * 2 + 2] - r.p[k * 2], r.p[k * 2 + 3] - r.p[k * 2 + 1]) / 10 - 1e-9))); r.p[i * 2] = q[0]; r.p[i * 2 + 1] = q[1]; }); if (np) r.np = np; }
  for (const p of d.points) { const q = moved.get(p.id); if (q) { p.x = q[0]; p.z = q[1]; } }
}
// point o metres south of the map's line at x: [x, z, nx, nz]
export function covAt(x, o = 0) { let a = 0, b = LINE.length - 1; if (x >= LINE[0][0]) b = 1; else if (x <= LINE[b][0]) a = b - 1; else while (b - a > 1) { const m = (a + b) >> 1; if (LINE[m][0] >= x) a = m; else b = m; } const A = LINE[a], B = LINE[b], t = (A[0] - x) / (A[0] - B[0]), nx = A[2] + (B[2] - A[2]) * t, nz = A[3] + (B[3] - A[3]) * t, l = Math.hypot(nx, nz); return [A[0] + (B[0] - A[0]) * t + nx / l * o, A[1] + (B[1] - A[1]) * t + nz / l * o, nx / l, nz / l]; }
// widths and lane counts, called for every way of the road by fixRiverview
export function covWay(r) {
  const xs = r.p.filter((_, i) => i % 2 === 0), x = (xs[0] + xs[xs.length - 1]) / 2, T = o => Object.assign(r, o); r.w = +(2 * xs.reduce((s, v) => s + covHalf(v), 0) / xs.length).toFixed(1); T({ mtn: 2, po: 2.35, noarm: 0, cycleway: undefined }); delete r.cycleway; delete r['lanes:forward']; delete r['lanes:backward'];
  if (x > -482.2) T({ l: 5, po: 3.8, 'lanes:forward': 3, 'lanes:backward': 2, nowire: 0 }); else if (x > -757) T({ l: 3, 'lanes:forward': 2, 'lanes:backward': 1, nowire: 0 }); else if (x > -1246) T({ l: 3, nowire: 0 }); else if (x > -1540) T({ l: 3, nowire: 1, nolamp: 1 });
  else if (x > -1911) T({ l: 4, 'lanes:forward': 1, 'lanes:backward': 2, nowire: 1, nolamp: 1 }); else if (x > -2156) T({ l: 4, nowire: 1, nolamp: 1 }); else if (x > -2244) T({ l: 4 }); else if (x > -2384) T({ l: 4, 'lanes:forward': 1, 'lanes:backward': 2 }); else if (x > -3246) T({ l: 3 });
  else if (x > -4258) T({ l: 2 }); else { T({ l: 2, noarm: 1, nolamp: 1, po: 2.9 }); delete r.mtn; if (!r.bridge) r.gravel = 1.7; }
}
