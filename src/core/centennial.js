// Centennial Park after the survey (docs/survey/centennial.md): the bowl of the lake with its steep wooded banks, the island, marsh ponds and creek; trails at their real width on
// benches cut into the slopes, the squared stone wall, what is gone since 2021 and what came. Everything here is a pure function of place, because the ground is also built in a
// background thread. Measured numbers: centennial-map.js (made by tools/centennial-ground.py); planting and small things: centennial-things.js; shapes: buildings/landmarks-centennial*.js.
import { LAKE, GRID, ADD, CH, WATERS, PATHS, DECKS } from './centennial-map.js';
export { LAKE, PATHS, DECKS, WATERS as WATERS_ };
export const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
const st = (a, b, v) => { const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return t * t * (3 - 2 * t); }, flat = a => a.flat();
const near = (x, z, ax, az, dx, dz) => { let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const p = x - ax - dx * t, q = z - az - dz * t; near.t = t; return Math.sqrt(p * p + q * q); };
export const X0 = -4600, X1 = -2560, Z0 = -740, Z1 = 560, inBox = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;

// ---------- the wall at the south end: squared blocks, 0.4 m high at both ends, 2.4 m from x -2835 to the corner. Points x, z, height of the wall
export const WALL = [[-2890.4, 369.1, .4], [-2880.7, 372, .8], [-2861.9, 371.7, 1.3], [-2853.2, 370.1, 1.8], [-2833.7, 366.1, 2.4], [-2820.7, 367.3, 2.4], [-2801.2, 362.9, 2.4], [-2805.2, 342.7, .6]];
// level pieces of ground: outline, height, how far the edge runs out
export const POOL = { y: 17.7, deck: [-3015, 298, -2981, 345, -3009, 361, -3014, 367, -3022, 366, -3030, 350, -3038, 337, -3036, 329, -3027, 323, -3024, 317, -3029, 312, -3026, 305], water: [-3013.5, 302, -2985, 342, -2993, 348, -2996, 343, -3000, 342, -3005, 344, -3004, 347, -2998, 347, -2996, 351, -3010, 360, -3033, 332, -3021, 324, -3020, 319, -3024, 314, -3023, 307] };
const PLAZA = [-3033.5, 69, -3034, 60, -3031.5, 55, -3022, 53, -3010, 47, -3000, 40, -2996, 37, -2990, 38, -2979, 41, -2983, 44.6, -2996, 50.4, -3004.5, 53, -3007, 51.8, -3012.6, 56.2, -3019.4, 58.8, -3026.6, 61.4, -3030.6, 66];
WATERS.find(w => w.h.length === 1).h.push(PLAZA);
const box = (x, z, u, v, deg) => { const a = deg * Math.PI / 180, c = Math.sin(a), s = -Math.cos(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([p, q]) => [x + c * p * u / 2 - s * q * v / 2, z + s * p * u / 2 + c * q * v / 2]); };
// tennis: the northern half lies higher than the southern one
export const TENNIS = [[-2828, 168.5, -2812.3, 162, -2813.4, 151.6, -2795.5, 143.6, -2784, 135.2, -2776, 141.2, -2754.6, 136.2, -2739, 168, -2760, 176.5, -2775, 184, -2793, 191, -2811.5, 199.8], [-2811.5, 199.8, -2793, 191, -2775, 184, -2760, 176.5, -2739, 168, -2726.5, 201.4, -2741.8, 208.2, -2759.5, 215.5, -2794.5, 232.8, -2797.3, 228]];
export const FLATS = [[TENNIS[0], 17.95, 4], [TENNIS[1], 17.3, 4],[POOL.deck, POOL.y, 7], [[-3069, 371, -3072, 361, -3051, 346, -3040, 350, -3037, 356, -3052, 372, -3060, 377], 18.9, 5],
  [[-3022.1, 39.4, -3012.5, 39.4, -3000.3, 38, -2996, 37, -3004, 47, -3010.5, 53.5, -3018.8, 57.2, -3026, 57.7, -3031.5, 55], 10.55, 4], // plaza
  [box(-2815.4, -7.1, 30, 36, 170), 19.55, 5], [[-2916, -91, -2903, -87, -2904, -68, -2910, -62, -2928, -67, -2925, -80], 19.95, 4], [[-2964.6, -128.5, -2934.6, -119.6, -2942.2, -83.8, -2971.4, -91.4], 19.9, 6], [box(-2699.8, 323.4, 27, 8.5, 28), 16.2, 4], [box(-2720.7, 326.7, 8, 5, 70), 16, 3], [box(-2764.1, 344.8, 7, 7, 121), 15.4, 4], [[-2755.3, 341.3, -2747.3, 339, -2743.2, 341.8, -2748.1, 347.6, -2748.6, 352, -2753.7, 353.7], 15.3, 3], [box(-2898, -44.7, 13, 11, 115), 19.6, 3]];

// ---------- what lies near a place, looked up in 16 m squares
const T = 16, PAD = 15, cells = new Map(), segs = [];
PATHS.forEach((p, i) => { const q = p[3], hw = p[1] / 2; for (let k = 0; k + 5 < q.length; k += 3) segs.push([i, q[k], q[k + 1], q[k + 2], q[k + 3] - q[k], q[k + 4] - q[k + 1], q[k + 5] - q[k + 2], hw]); });
const RINGS = WATERS.map((w, i) => ({ w, i, L: [w.p, ...w.h] })), bb = p => { const b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 2) { b[0] = Math.min(b[0], p[i]); b[2] = Math.max(b[2], p[i]); b[1] = Math.min(b[1], p[i + 1]); b[3] = Math.max(b[3], p[i + 1]); } return b; }, FB = FLATS.map(f => bb(f[0])), WB = WATERS.map(w => bb(w.p));
const hitBox = (ax, az, bx, bz, x, z, p) => Math.min(ax, bx) < x + T + p && Math.max(ax, bx) > x - p && Math.min(az, bz) < z + T + p && Math.max(az, bz) > z - p;
function cell(x, z) { const a = Math.floor(x / T), b = Math.floor(z / T), k = a * 65536 + b; let c = cells.get(k); if (c) return c; const cx = a * T, cz = b * T, mx = cx + 8.1, mz = cz + 8.1; if (cells.size > 6000) cells.clear();
  c = { s: segs.filter(s => hitBox(s[1], s[2], s[1] + s[4], s[2] + s[5], cx, cz, 9)), f: FLATS.map((f, i) => i).filter(i => hitBox(FB[i][0], FB[i][1], FB[i][2], FB[i][3], cx, cz, FLATS[i][2])), w: [] };
  RINGS.forEach(({ w, i, L }) => { if (!hitBox(WB[i][0], WB[i][1], WB[i][2], WB[i][3], cx, cz, PAD)) return; const E = []; L.forEach((r, q) => { for (let j = 0; j < r.length; j += 2) { const m = (j + 2) % r.length; if (hitBox(r[j], r[j + 1], r[m], r[m + 1], cx, cz, PAD)) E.push([r[j], r[j + 1], r[m] - r[j], r[m + 1] - r[j + 1], q]); } }); const inn = inside(w.p, mx, mz) && !w.h.some(h => inside(h, mx, mz)); if (E.length || inn) c.w.push({ w, E, inn }); }); cells.set(k, c); return c; }
// metres to the water's edge: negative on the water; near.isl = the nearest bank is an island's
const shore = (o, x, z) => { let d = PAD, isl = 0; for (const e of o.E) { const q = near(x, z, e[0], e[1], e[2], e[3]); if (q < d) { d = q; isl = e[4]; } } near.isl = isl; const inn = o.E.length ? inside(o.w.p, x, z) && !o.w.h.some(h => inside(h, x, z)) : o.inn; return inn ? -d : d; };
const levelAt = (w, x, z) => { if (typeof w.l === 'number') return w.l; let s = 0, k = 0; for (const [a, b, l] of w.l) { const q = 1 / (((a - x) ** 2 + (b - z) ** 2) ** 2 + 1); s += l * q; k += q; } return s / k; };
export const shoreAt = (x, z) => { if (!inBox(x, z)) return 99; let d = 99; for (const o of cell(x, z).w) { const q = shore(o, x, z); if (Math.abs(q) < Math.abs(d) || q < 0) d = q; } return d; };
// height of the nearest path, for whatever stands beside it
export function pathY(x, z, only) { let b = 1e9, y = 0; for (const s of segs) { if (only && PATHS[s[0]][0] !== only) continue; const d = near(x, z, s[1], s[2], s[4], s[5]); if (d < b) { b = d; y = s[3] + s[6] * near.t; } } pathY.d = b; return y; }
const WL = WALL.slice(1).map((b, i) => { const a = WALL[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return { ax: a[0], az: a[1], dx, dz, l, h0: a[2], h1: b[2], y0: 0, y1: 0 }; }); { const F = WALL.map(([x, z]) => pathY(x, z, 'Colvert')); WL.forEach((w, i) => { w.y0 = F[i]; w.y1 = F[i + 1]; }); }
export const WALLS = WL;

const G = { y: 0, wy: undefined, mud: 0 };
// the ground at x, z: y as the elevation grid and the streets make it, em = metres to the nearest carriageway
export function cenGround(x, z, y, em) {
  if (!inBox(x, z)) return null; const c = cell(x, z); G.wy = undefined; G.mud = 0;
  for (const i of c.f) { const [p, h, r] = FLATS[i]; let d = 1e9; if (inside(p, x, z)) d = 0; else for (let k = 0; k < p.length; k += 2) { const m = (k + 2) % p.length; d = Math.min(d, near(x, z, p[k], p[k + 1], p[m] - p[k], p[m + 1] - p[k + 1])); } if (d < r) y += (h - y) * (1 - st(.6, r, d)); }
  let wet = 99; for (const o of c.w) { const p = shore(o, x, z), isl = near.isl; if (p > 12) continue; const L = levelAt(o.w, x, z);
    if (p < 0) { y = L - .16 - Math.min(1.5, -p * .32); G.wy = L; G.mud = 1; wet = p; }
    else if (wet > 0) { const hold = L + .1 + Math.min(isl ? .55 : .4, p * .2), k = isl ? 1 : 1 - st(3, 9, p); if (y < hold) y += (hold - y) * k; y = Math.min(y, L + (isl ? .75 : .25 + p * 1.05)); if (p < 1.7) G.wy = L; G.mud = Math.max(G.mud, p < .7 ? 1 - p / .7 : 0); wet = Math.min(wet, p); } }
  if (x > -3034 && x < -2979 && z > 37 && z < 69 && inside(PLAZA, x, z)) y = Math.max(y, x < -3020 ? 10.6 : 10.55);
  if (c.s.length) { let last = -1, bd = 0, bh = 0, bw = 0, sw = 0, sh = 0, un = 1; const done = () => { if (last < 0 || bd > bw + 6) return; const e = bw + 2.1 + Math.min(3.2, Math.abs(bh - y) * 1.15), w = 1 - st(bw + .3, e, bd); if (w <= 0) return; const q = w * w * w + 1e-6; sw += q; sh += q * bh; un *= 1 - w; };
    for (const s of c.s) { if (s[0] !== last) { done(); last = s[0]; bd = 1e9; bw = s[7]; } const d = near(x, z, s[1], s[2], s[4], s[5]); if (d < bd) { bd = d; bh = s[3] + s[6] * near.t; } } done();
    if (sw > 0) { const k = (1 - un) * st(.2, 2.6, em); y += (sh / sw - y) * k; if (k > .5) G.mud *= 1 - k; } }
  if (x > -2896 && x < -2788 && z > 338 && z < 386) { let b = 1e9, o = 0, f = 0, H = 0; for (const w of WL) { const d = near(x, z, w.ax, w.az, w.dx, w.dz); if (d < b) { b = d; const t = near.t; o = ((z - w.az) * w.dx - (x - w.ax) * w.dz) / w.l; f = w.y0 + (w.y1 - w.y0) * t; H = w.h0 + (w.h1 - w.h0) * t; if (t <= 0 && w === WL[0] || t >= 1 && w === WL[WL.length - 1]) H = 0; } }
    if (H && b < 9) { if (o < .35) { if (b < 2.6) y = f; } else { const top = f + H, q = y + (top - y) * (1 - st(1.6, 9, b)); y = o < 1.35 ? f + (q - f) * st(.3, 1.35, o) : q; } } }
  if (x > -3040 && x < -2980 && z > 296 && z < 366) { let d = 1e9; const p = POOL.water; for (let k = 0; k < p.length; k += 2) { const m = (k + 2) % p.length; d = Math.min(d, near(x, z, p[k], p[k + 1], p[m] - p[k], p[m + 1] - p[k + 1])); } if (d < .75 || inside(POOL.water, x, z)) y = POOL.y - 1.75; } /* the basin, a little wider than its opening: the deck lies over the edge */
  G.y = y; return G; }
const WX = p => p.some((v, i) => i % 2 === 0 && Math.abs(v + 2850) < 60 && Math.abs(p[i + 1] - 200) < 90);
export const cenWaters = list => list.filter(w => !WX(w[0].map(v => v / 10))); // the mapped lake has no island and lies 2.5 m too high: cenGround() makes the water instead

// ---------- the elevation grid
let V = null; const add = () => { if (V) return V; const n = GRID.w * GRID.h, B = CH.length, Z = B * B >> 1, at = new Map([...CH].map((c, i) => [c, i])); V = new Float32Array(n); for (let i = 0; i < n; i++) V[i] = (at.get(ADD[i * 2]) * B + at.get(ADD[i * 2 + 1]) - Z) * .02; return V; };
export const CEN2_LOTS = [[-3114, 329, -3108.5, 330.5, -3092, 350, -3078, 367, -3073.5, 381, -3079, 385, -3088, 374, -3104, 353, -3118, 337]]; // bays beside the pool
const COURT = [-2963.6, -127.5, -2935.6, -118.6, -2943.2, -84.8, -2970.4, -92.4];
// two basketball courts side by side: white lines as thin quads [outline, white, wear, on top]
const courtLines = () => { const o = [], U = [.977, .211], V = [-.211, .977], ln = (c, a, b, d, e, w = .045) => { const P = (u, v) => [c[0] + U[0] * u + V[0] * v, c[1] + U[1] * u + V[1] * v], l = Math.hypot(d - a, e - b) || 1, nu = -(e - b) / l * w, nv = (d - a) / l * w; o.push([[...P(a + nu, b + nv), ...P(d + nu, e + nv), ...P(d - nu, e - nv), ...P(a - nu, b - nv)], 0, .32, 2]); }, arc = (c, u, v, r, a, b, n = 12) => { for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; ln(c, u + Math.cos(p) * r, v + Math.sin(p) * r, u + Math.cos(q) * r, v + Math.sin(q) * r); } };
  for (const c of [[-2951.5, -114.7], [-2954.6, -97.6]]) { for (const s of [-1, 1]) { ln(c, -12.9, s * 7, 12.9, s * 7); ln(c, s * 12.9, -7, s * 12.9, 7); ln(c, s * 12.9, -2.4, s * 7.1, -2.4); ln(c, s * 12.9, 2.4, s * 7.1, 2.4); ln(c, s * 7.1, -2.4, s * 7.1, 2.4); arc(c, s * 7.1, 0, 1.8, s > 0 ? 1.571 : -1.571, s > 0 ? 4.712 : 1.571); arc(c, s * 11.4, 0, 6.2, s > 0 ? 1.571 : -1.571, s > 0 ? 4.712 : 1.571, 16); } ln(c, 0, -7, 0, 7); arc(c, 0, 0, 1.8, 0, 6.283, 18); } return o; };
const oval = (x, z, a, b, deg, n = 20) => { const t = deg * Math.PI / 180, ux = Math.sin(t), uz = -Math.cos(t), o = []; for (let i = 0; i < n; i++) { const q = i / n * 6.2832, u = Math.cos(q) * a / 2, v = Math.sin(q) * b / 2; o.push(x + ux * u - uz * v, z + uz * u + ux * v); } return o; };

// ---------- the map: gone, moved, new
const GONE_R = [97518977, 309959482, 97519069, 71069852, 103495199, 103495201, 103495375, 103495377, 103495198, 107903186, 107903195, 107903190, 107903192, 107903196, 107903198, 111282950, 111282962, 297185090, 297284589, 297300077, 297300080, 297300085, 297301285, 297347978, 297347979, 297347981, 106352698, 297349853, 297369261, 299887270, 303200508, 303200509, 303200510, 303200511, 537268721, 673982111, 659747794, 659747795, 659747796, 659747798, 334108115, 334108116, 655618680, 611900801, 611900802, 297301146, 297200307, 829083361];
const GONE_B = [297185084, 297284592, 297284593, 297347982, 297369258], GONE_A = [97519038, 297173551, 297173546, 297284590, 1401143], GONE_L = [297185086, 111282965, 111282959, 111282951], GONE_P = [3047659433, 11802117496, 3010360340, 3011435600];
const size = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a) / 2; };
// new footprints: pool house, pump building, climbing tower, shelters, camp cabins
export const NEW_B = [[9795000, 'yes', [-3067, 370, -3070, 361, -3051, 347, -3045, 356]], [9795001, 'yes', box(-2976, 353, 7, 6, 55)], [9795002, 'yes', box(-3296.5, 151.5, 4.5, 4.5, 40)], [9795003, 'roof', box(-3009.9, 40.2, 5.5, 4.9, 0)], [9795004, 'roof', box(-3077.6, 65.8, 5, 4, 80)], [9795005, 'roof', box(-2886.1, -70.3, 5, 5, 115)], [9795006, 'roof', box(-2839.7, 82.2, 6.5, 6, 145)], [9795007, 'roof', box(-2822.5, 144, 4.6, 4, 70)], [9795008, 'roof', box(-3240.4, 411, 7, 7, 75)], [9795009, 'roof', box(-2993.6, 204, 8, 6, 118)]];
// wire and chain-link fences: [kind, height, points]
const TEN = [[-2828.2, 168.5], [-2812.3, 161.8], [-2813.5, 151.5], [-2795.5, 143.5], [-2784, 135], [-2776, 141], [-2754.5, 136], [-2726.3, 201.5], [-2741.8, 208.4], [-2759.5, 215.7], [-2794.6, 233]];
export const MESH = [['wire', 1.8, [[-3069, 349], [-3084, 332], [-3070, 316], [-3048, 291], [-3032.5, 277]]], ['wire', 1.8, [[-3025, 273], [-3012, 276], [-2962, 350], [-2966, 372], [-2976, 392], [-3040, 393], [-3057, 380]]], // pool ground
  ['wire', 3, [...TEN, [-2797.5, 228], [-2828.2, 168.5]]], ['wire', 3, [[-2811.5, 199.8], [-2793, 191], [-2775, 184], [-2760, 176.5], [-2739, 168]]], // tennis courts and the line between the halves
  ['chain', 1.5, [[-3164, 406.5], [-3171, 408], [-3183, 414.2], [-3191, 414.8], [-3199.7, 418], [-3206, 421.6], [-3210.2, 426.4], [-3219, 437.5], [-3227, 441.5], [-3232, 446], [-3241, 455.5], [-3253, 462], [-3267, 463], [-3283, 467], [-3288.5, 447], [-3288, 440.5], [-3279, 436.5], [-3275.5, 433], [-3270.5, 418], [-3252.5, 412], [-3234.5, 397], [-3225, 390.5], [-3208.5, 381.5], [-3184.5, 374.5], [-3175.5, 371], [-3164, 406.5]]], ['chain', 1.5, [[-3175.5, 371], [-3163, 364], [-3141, 404.5], [-3136.5, 412.5], [-3150.5, 408.5], [-3164, 406.5]]], // dog park
  ['chain', 1.8, [[-2733.5, 70.5], [-2694.5, 193], [-2697, 207], [-2596.5, 184], [-2647, 6.5], [-2668.5, 13]]]];
const MOVED_B = [[297301149, box(-2792.6, -9.5, 9.6, 13, 96)], [297306857, box(-2831.6, -9.2, 7, 9, 96)], [297306865, box(-2927, -49.3, 7.6, 6, 25)], [297301148, [-2696.5, 310.6, -2691.1, 313.7, -2702.8, 336.4, -2708.2, 332.8]]]; // drawn 4-6 m off on the map
export function fixCentennial(d) {
  if (!d.roads.some(r => r.id === 309959482)) return; const gr = new Set(GONE_R), gb = new Set(GONE_B), ga = new Set(GONE_A), gl = new Set(GONE_L), gp = new Set(GONE_P);
  // mapped trails that run where a measured one runs go too
  const dup = r => { if (r.car || r.footway || r.cycleway || r.bridge || /Northwest/.test(r.name || '') || !inBox(r.p[0], r.p[1])) return false; let n = 0, k = 0; for (let i = 0; i < r.p.length; i += 2) { n++; const x = r.p[i], z = r.p[i + 1]; if (inBox(x, z) && cell(x, z).s.some(s => near(x, z, s[1], s[2], s[4], s[5]) < 6)) k++; } return n > 1 && k > n * .7; };
  d.roads = d.roads.filter(r => !gr.has(r.id) && !dup(r)); d.buildings = d.buildings.filter(b => !gb.has(b.id)); d.areas = d.areas.filter(a => !ga.has(a.id)); d.lines = d.lines.filter(l => !gl.has(l.id)); d.points = d.points.filter(p => !gp.has(p.id));
  // the mapped picnic tables, benches and lone trees are placed anew by hand and from the City's list
  const open = (x, z) => x > -3260 && x < -2690 && z > -135 && z < 460; for (const p of d.points) if (open(p.x, p.z) && (p.t.leisure === 'picnic_table' || p.t.amenity === 'bench' || p.t.tourism === 'picnic_site' || p.t.natural === 'tree' || p.t.leisure === 'playground')) p.t = {};
  const R = new Map(d.roads.map(r => [r.id, r])), up = (ids, o) => { for (const i of ids) { const r = R.get(i); if (r) Object.assign(r, o); } };
  up([297185081, 297284591, 103495376], { tunnel: 1, name: undefined }); // the old beach road and the first way down
  up([71069817], { surface: 'compacted_red', w: 7, nolamp: 1 }); up([169800584, 495147474], { surface: 'compacted_red' }); up([71069819], { unlined: 1, nowire: 1, w: 7.6 }); up([297200306], { surface: 'compacted_red' });
  let id = 9795500, node = -9795500; const ids = new Map(), nid = (x, z) => { const k = x.toFixed(1) + ',' + z.toFixed(1); let n = ids.get(k); if (!n) ids.set(k, n = node--); return n; };
  for (const [name, w, surface, q] of PATHS) { const p = [], n = []; for (let i = 0; i < q.length; i += 3) { p.push(q[i], q[i + 1]); n.push(nid(q[i], q[i + 1])); } d.roads.push({ id: id++, c: w > 3.3 ? 'path' : 'footway', w, l: 0, car: 0, surface, p, n, cen: 1, tl: (id % 6) * .0014, ...(name ? { name } : null) }); }
  for (const [kind, hw, p] of DECKS) { const n = []; for (let i = 0; i < p.length; i += 2) n.push(nid(p[i], p[i + 1])); d.roads.push({ id: id++, c: 'footway', w: hw * 2, l: 0, car: 0, surface: 'wood', bridge: 1, layer: 1, own: kind, p: p.slice(), n }); }
  for (const [i, p] of MOVED_B) { const b = d.buildings.find(q => q.id === i); if (b) b.p = p.slice(); }
  let aid = 9795800; const put = (p, t, o) => { const a = { id: aid++, p, a: size(p), t, ...o }; let k = d.areas.findIndex(b => b.a < a.a); if (k < 0) k = d.areas.length; d.areas.splice(k, 0, a); return a; };
  put(COURT.slice(), { leisure: 'court_area' }, { marks: courtLines() }); put(oval(-2871.4, -25.3, 27, 16, 115), { natural: 'sand' }); put(oval(-2847, -23, 13, 14, 0), { natural: 'sand' });
  put([-3069.5, 371, -3064, 379, -3055.5, 381, -3046, 372, -3036.5, 363.5, -3040, 355.5, -3046.5, 353, -3049, 356.5, -3063.5, 368.5], { highway: 'pedestrian', surface: 'concrete' }); put([-3112, 326, -3107.5, 325.5, -3079, 361, -3069.5, 371, -3064, 379, -3062, 394.5, -3066, 395, -3069, 383, -3076, 369, -3092, 348, -3110, 331], { highway: 'pedestrian', surface: 'concrete' }); // walk and forecourt of the pool house
  put([-2755.3, 341.3, -2747.3, 339, -2743.2, 341.8, -2748.1, 347.6, -2748.6, 352, -2753.7, 353.7, -2755, 346.7], { highway: 'pedestrian', surface: 'concrete' }); put([-3022.1, 39.4, -3012.9, 41.3, -3012.9, 37.7, -3007, 37.7, -3007, 43.8, -3000.3, 38, -2996, 37, -3004, 47.6, -3006.2, 50.2, -3012, 54.8, -3018.8, 57.3, -3026, 57.9, -3030.8, 64, -3033, 68.7, -3034, 60, -3031.5, 55, -3022.5, 54.5], { highway: 'pedestrian', surface: 'paving_stones' });
  put([-1959, 470, -1942, 474, -1941, 484, -1957.5, 484.5], { highway: 'pedestrian', surface: 'paving_stones' }); // patio on the north shore of Jones Lake
  for (const w of WATERS) put(w.p.slice(), { natural: 'water', name: w.n }, w.h.length ? { h: w.h.map(h => h.slice()) } : null);
  for (const [k, h, p] of MESH) d.lines.push({ id: aid++, p: flat(p), t: { barrier: 'fence', fence_type: 'chain_link', height: String(h), ...(k === 'wire' ? { black: 1 } : null) } });
  for (const [i, t, p] of NEW_B) d.buildings.push({ id: i, p: p.slice(), t: { building: t } });
}
// ---------- land cover: woods where the aerial photo shows trees, lawns where it shows grass
const O = { // open ground: class, outline
  park: [[-3246, -14, -3236, 12, -3205, 38, -3190, 62, -3165, 88, -3140, 98, -3110, 95, -3088, 82, -3060, 72, -3036, 68, -3028, 62, -3000, 54, -2975, 42, -2915, 45, -2878, 95, -2862, 130, -2838, 200, -2817, 290, -2806, 338, -2790, 364, -2700, 340, -2660, 344, -2692, 210, -2650, 20, -2745, 14, -2766, -14, -2790, -60, -2838, -98, -2905, -118, -2938, -132, -2974, -96, -2978, -60, -2966, -28, -3006, -22, -3028, -12, -3044, -20, -3066, -60, -3078, -60, -3086, -10, -3112, -4, -3160, -28, -3200, -34, -3236, -28], // bowl, bay, car park, play, courts, monuments
    [-3118, 137, -3060, 160, -3045, 128, -3000, 132, -2985, 150, -2975, 180, -2985, 215, -3015, 222, -3040, 250, -3082, 300, -3112, 326, -3118, 312, -3088, 252, -3060, 215, -3056, 185, -3075, 172, -3112, 160], // Rotary ground
    [-3048, 290, -3016, 290, -2974, 344, -2966, 362, -3006, 386, -3042, 382, -3064, 392, -3064, 412, -3084, 450, -3172, 470, -3262, 494, -3254, 462, -3130, 414, -3092, 392, -3110, 352, -3130, 324, -3096, 320, -3072, 344, -3058, 330], // pool and west gate
    [-3318, 160, -3300, 140, -3262, 136, -3246, 160, -3250, 196, -3268, 226, -3300, 236, -3322, 206], [-3286, 384, -3190, 366, -3140, 372, -3140, 424, -3192, 442, -3278, 452], // lodge, dog parks
    [-2960, 418, -2946, 366, -2900, 360, -2892, 372, -2800, 366, -2660, 326, -2656, 350, -2930, 432]],
  farmland: [[-3232, -20, -3200, -26, -3160, -20, -3135, -4, -3134, 26, -3160, 20, -3186, 16, -3205, 22, -3230, 8], [-3130, 14, -3106, 8, -3098, 40, -3100, 50, -3112, 50, -3128, 58], WATERS.find(w => w.h.length).h[0]],
  wetland: [[-3500, -222, -3462, -222, -3414, -160, -3412, -128, -3440, -132, -3500, -152], [-3382, -62, -3340, -66, -3296, -40, -3286, 0, -3300, 14, -3340, -4, -3378, -30], [-3270, -76, -3255, -74, -3238, -46, -3240, -30, -3258, -32, -3266, -52]] };
const WOODS = [[-2900, 60, -2876, 96, -2858, 134, -2836, 196, -2815, 290, -2803, 336, -2787, 330, -2796, 280, -2806, 236, -2826, 166, -2846, 104, -2866, 74, -2886, 40], // bank above the east shore
  [-3006, -14, -2966, -14, -2958, 24, -2905, 26, -2888, 48, -2920, 34, -2990, 28, -3010, 26], [-3082, 262, -3068, 258, -3044, 268, -3058, 300, -3080, 326, -3092, 316], [-3056, 398, -3010, 392, -2972, 372, -2966, 404, -3044, 428]]; // pines round the ramp, spruces by the pool
// tall grass that is never mown: the northern half of the bowl, the island, marsh and the strip between lake path and water
export const rough = (x, z) => { for (const n of ['farmland', 'wetland']) for (const p of O[n]) if (inside(p, x, z)) return true; return x > -3034 && z > 40 && shoreAt(x, z) < 5 && pathGap(x, z) > 1; };
export const PARK_P = [-3560, -368, -2990, -168, -2800, -100, -2740, 60, -2660, 326, -2930, 426, -3066, 464, -3290, 530];
export function fixCentennialGround(d) {
  if (!d.roads.some(r => r.cen)) return; const m = d.meta, lm = m.landcover, C = lm.classes, G_ = d.landcoverGrid, s = lm.step, lots = d.areas.filter(a => a.t.amenity === 'parking' && inBox(a.p[0], a.p[1])).map(a => a.p);
  for (let j = Math.floor((Z0 - m.z0) / s); j <= (Z1 - m.z0) / s; j++) for (let i = Math.floor((X0 - m.x0) / s); i <= (X1 - m.x0) / s; i++) { const x = m.x0 + (i + .5) * s, z = m.z0 + (j + .5) * s, k = j * lm.nx + i, g = G_[k]; const w = shoreAt(x, z); if (w < 0) { G_[k] = C.water; continue; } if (!inside(PARK_P, x, z)) { if (g === C.water) G_[k] = C.wood; continue; } if (g === C.road || g === C.building || g === C.paved && lots.some(p => inside(p, x, z))) continue;
    let c = C.wood; for (const n of ['park', 'farmland', 'wetland']) for (const p of O[n]) if (inside(p, x, z)) c = C[n]; for (const p of WOODS) if (inside(p, x, z)) c = C.wood; if (w < 6.5 && x > -3034 && z > 40 && pathGap(x, z) < 7) c = C.farmland; /* between the lake path and the water: bushes and tall flowers, no trees */ if (c === C.park && w < 2.2) c = C.farmland; if (g === C.pitch && c === C.park) c = C.pitch; G_[k] = c; }
  const H = d.heightGrid, { nx, step } = m.height, D = add(), { i0, w: W, h: Hh } = GRID, j0 = GRID.j0 + Math.round((-8025.249 - m.z0) / step); /* rows are counted from the map's old north edge */ for (let b = 0; b < Hh; b++) for (let a = 0; a < W; a++) H[(b + j0) * nx + a + i0] += Math.round(D[b * W + a] * 100);
  const g0 = d.liftGround, l0 = d.lift; d.liftGround = T_ => { g0?.(T_); for (let b = 0; b < Hh; b++) for (let a = 0; a < W; a++) T_[(b + j0) * nx + a + i0] += D[b * W + a]; };
  // the same smooth curve the ground uses, so roads rise exactly with it
  d.lift = (X, Z, h) => { l0?.(X, Z, h); for (let k = 0; k < X.length; k++) { const fx = (X[k] - m.x0) / step - i0, fz = (Z[k] - m.z0) / step - j0; if (fx < 1 || fz < 1 || fx >= W - 2 || fz >= Hh - 2) continue; const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, B = t => [(1 - t) ** 3 / 6, (4 - 6 * t * t + 3 * t ** 3) / 6, (1 + 3 * t + 3 * t * t - 3 * t ** 3) / 6, t ** 3 / 6], a = B(u), b = B(v); let q = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) q += b[y] * a[x] * D[(j + y - 1) * W + i + x - 1]; h[k] += q; } };
}
// metres from a place to the edge of the nearest path (9 at most) and the direction to it
export function pathGap(x, z) { let b = 9; pathGap.dx = pathGap.dz = 0; if (!inBox(x, z)) return b; for (const s of cell(x, z).s) { const d = near(x, z, s[1], s[2], s[4], s[5]) - s[7]; if (d < b) { b = d; pathGap.dx = s[1] + s[4] * near.t - x; pathGap.dz = s[2] + s[5] * near.t - z; } } return b; }
