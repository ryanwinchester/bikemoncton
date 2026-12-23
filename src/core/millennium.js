// Millennium Boulevard as the street survey saw it (docs/survey/millennium.md): a side/along frame, corrections to the map data, new buildings, lots, planting, poles.
// t = metres from Vaughan Harvey Boulevard going west, d = metres to the right going west (+ = north side), x = east coordinate of the nearest point of the centre line.
const P = [-1743.4, -399.7, -1748.6, -390.9, -1806.9, -358.3, -1886, -323.7, -1955.9, -284.3, -2006.2, -251.8, -2025.1, -239.7, -2040.2, -231.8, -2062.5, -222.9, -2084.6, -226.4, -2114.8, -233.7, -2174.1, -246.3, -2238.4, -257.9, -2454.6, -298.9, -2652.8, -336.5, -2903.3, -380, -2932.2, -385, -2970.5, -392.2, -3316, -457.3, -3629, -516.2, -3710.7, -532.7, -3962, -582.1, -3989.4, -594.5, -4012.2, -611.8, -4027.6, -635.7, -4040.3, -665.3, -4043.6, -699];
const S = [0], q = { t: 0, d: 0, x: 0 }; for (let i = 2; i < P.length; i += 2) S.push(S[S.length - 1] + Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]));
export function mil(x, z) { // place beside the road, or null when more than 130 m away; one reused object
  if (x > -1650 || x < -4170 || z < -830 || z > -90) return null; let bd = 130 * 130, hit = false;
  for (let i = 0; i < S.length - 1; i++) { const ax = P[i * 2], az = P[i * 2 + 1], dx = P[i * 2 + 2] - ax, dz = P[i * 2 + 3] - az, l2 = dx * dx + dz * dz; let t = ((x - ax) * dx + (z - az) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = x - ax - dx * t, b = z - az - dz * t, e = a * a + b * b; if (e >= bd) continue; bd = e; hit = true; q.t = S[i] + Math.sqrt(l2) * t; q.x = ax + dx * t; q.d = Math.sqrt(e) * (dx * b - dz * a > 0 ? 1 : -1); }
  return hit ? q : null; }
export function milAt(t, d) { let i = 0; while (i < S.length - 2 && S[i + 1] < t) i++; const l = S[i + 1] - S[i], k = t - S[i], ux = (P[i * 2 + 2] - P[i * 2]) / l, uz = (P[i * 2 + 3] - P[i * 2 + 1]) / l; return [P[i * 2] + ux * k - uz * d, P[i * 2 + 1] + uz * k + ux * d, ux, uz]; } // x, z, direction of travel west
export function milT(x) { for (let i = 0; i < S.length - 1; i++) if (P[i * 2] >= x && P[i * 2 + 2] <= x) return S[i] + (S[i + 1] - S[i]) * (P[i * 2] - x) / (P[i * 2] - P[i * 2 + 2] || 1); return x > 0 ? 0 : S[S.length - 1]; }
const at = (x, d) => milAt(milT(x), d).slice(0, 2).map(v => +v.toFixed(2)), quad = (x0, x1, d0, d1) => { const n = Math.max(1, Math.ceil((x0 - x1) / 30)), p = []; for (let i = 0; i <= n; i++) p.push(...at(x0 + (x1 - x0) * i / n, d0)); for (let i = n; i >= 0; i--) p.push(...at(x0 + (x1 - x0) * i / n, d1)); return p; };

// kerb and sidewalk bits of a road sample (tools/terrain-build.py): 1 kerb, 2 / 4 sidewalk right / left of the way's direction.
// North side: sidewalk against the kerb as far as Russ Howard Drive, grass and the trail beyond. South side: to Tenth Street, then grass only, and again from Grand Trunk Street west.
export function milFlags(west, x, fl) { const N = west ? 2 : 4, Z = west ? 4 : 2; return 1 | (x > -2915 ? N : 0) | (x > -2180 || x < -2945 ? Z : 0); }

// the apartment buildings of 2023-26 on the south side, missing on the map; placed from the owner's aerial pictures (a few metres out): [id, number, x from, x to at the road, d from, d to, look]
export const YARDS = [[9200001, 332, -3531, -3625, -40, -60.5, 'a'], [9200002, 320, -3445, -3465, -17, -108, 'a'], [9200003, 310, -3403, -3423, -17, -108, 'a'], [9200004, 290, -3307, -3327, -17, -112, 'c'], [9200005, 280, -3265, -3285, -16, -112, 'b']];
export const GARAGE = 9200006; // small yellow garage east of number 140's neighbour, seen in 2019, missing on the map
export function fixMillennium(d) {
  const W = new Set([71371882, 476265589, 71372185, 476265588]);
  for (const r of d.roads) if (r.car && r.name === 'Boulevard Millenium Boulevard' && !W.has(r.id)) { const x = (r.p[0] + r.p[r.p.length - 2]) / 2; r.mil = 1; r.mtn = 2; r.l = 2; r.w = x > -2030 ? 13 : 11.4; }
  for (const [id, n, x0, x1, d0, d1] of YARDS) d.buildings.push({ id, p: quad(x0, x1, d0, d1), t: { building: 'apartments', 'building:levels': '6', 'addr:housenumber': '' + n, 'addr:street': 'Millennium Boulevard' } });
  d.buildings.push({ id: GARAGE, p: quad(-2497, -2511, -17, -29), t: { building: 'garage' } });
  // their parking lots, with stalls and cars
  const lot = (id, ...a) => { const p = quad(...a); let s = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; s += p[i] * p[j + 1] - p[j] * p[i + 1]; } const o = { id, p, a: Math.abs(s / 2), t: { amenity: 'parking', parking: 'surface', surface: 'asphalt' } }; let k = d.areas.findIndex(b => b.a < o.a); if (k < 0) k = d.areas.length; d.areas.splice(k, 0, o); };
  lot(9200011, -3530, -3626, -13, -36); lot(9200012, -3470, -3528, -13, -100); lot(9200013, -3332, -3399, -13, -104); lot(9200014, -3204, -3259, -13, -104); lot(9200015, -2390, -2440, 11, 24);
  // the footpath to Centennial Park goes between numbers 290 and 280
  const f = d.roads.find(r => r.id === 659747791); if (f && f.p.length === 16) { const a = at(-3296, -9.5), b = at(-3296, -118); f.p = [...f.p.slice(0, 8), f.p[8], f.p[9], ...a, ...b, f.p[14], f.p[15]]; f.n = [...f.n.slice(0, 5), 9200021, 9200022, f.n[7]]; }
  d.lines.push({ id: 9200031, p: [...at(-3846, -9), ...at(-3880, -9), ...at(-3916, -9)], t: { barrier: 'guard_rail' } });
  MIL_LOTS.length = 0; for (const l of LOTS) MIL_LOTS.push(quad(...l)); MIL_POLES.length = 0;
  for (let t = milT(-2066); t < milT(-2700); t += 47) { const p = milAt(t, 9.1); if (d.buildings.some(b => Math.abs(b.p[0] - p[0]) < 60 && Math.abs(b.p[1] - p[1]) < 60 && inside(b.p, p[0], p[1]))) continue; MIL_POLES.push(p); }
}
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
// lawns round the new buildings: the map's land cover still has wood there. 'pitch' = mown grass that nothing grows on
export function fixMillenniumGround(d) { const m = d.meta, lm = m.landcover, C = lm.classes, G = d.landcoverGrid, p = [...quad(-3198, -3440, -6, -122), ...[]], b = [p, quad(-3440, -3530, -6, -114), quad(-3530, -3640, -6, -65)];
  for (const q of b) { const X = q.filter((_, i) => !(i & 1)), Z = q.filter((_, i) => i & 1), a = (v, o) => Math.floor((v - o) / lm.step); for (let j = a(Math.min(...Z), m.z0); j <= a(Math.max(...Z), m.z0); j++) for (let i = a(Math.min(...X), m.x0); i <= a(Math.max(...X), m.x0); i++) { const k = j * lm.nx + i; if (inside(q, m.x0 + (i + .5) * lm.step, m.z0 + (j + .5) * lm.step) && G[k] !== C.water) G[k] = C.pitch; } } }

// asphalt from the sidewalk to the doors, seen by the survey and missing on the map: [x from (east), x to, d from, d to]
export const MIL_LOTS = [], MIL_POLES = [];
const LOTS = [[-2058, -2064, 7.6, 30], [-2082, -2112, 7.6, 30], [-2142, -2176, 7.6, 32], [-2176, -2218, 7.6, 15], [-2214, -2292, 7.6, 34], [-2356, -2372, 7.6, 34], [-2452, -2497, 7.6, 23], [-2497, -2520, 7.6, 20], [-2516, -2548, 7.6, 29], [-2548, -2583, 7.6, 16], [-2583, -2608, 7.6, 15], [-2640, -2682, 7.6, 34], [-2698, -2734, 7.6, 34], [-2826, -2842, 7.6, 26], [-2836, -2866, 7.6, 34], [-3636, -3662, 7.6, 16], [-3692, -3706, 7.6, 40],
  [-2196, -2234, -6.8, -30], [-2304, -2322, -6.8, -62], [-2380, -2420, -6.8, -62], [-2398, -2462, -26, -46], [-2496, -2527, -6.8, -16], [-2547, -2577, -6.8, -40], [-2622, -2640, -6.8, -44], [-2668, -2704, -6.8, -44], [-2768, -2782, -6.8, -13], [-2794, -2805, -6.8, -40]];
// ---------- planting: share of the usual yard and street trees that really stand along the road
export function milShare(x, z) { const m = mil(x, z); if (!m) return null; const a = Math.abs(m.d); if (a > 45) return 1; if (m.x > -2050) return .3; if (m.x > -2960) return a < 34 ? .05 : .4; return a < 16 ? 0 : .5; }
export const milMown = (x, z) => { const m = mil(x, z); return !!m && (m.x > -2905 ? Math.abs(m.d) < 60 : m.d > 0 ? m.d < (m.x > -3520 ? 60 : 15) : m.d > -8.5); };
const one = (x, d, n, s) => { const [a, b] = at(x, d); return [a, b, a, b + .1, 1, n, s]; }, row = (x0, x1, d, st, n, s) => [...at(x0, d), ...at(x1, d), st, n, s];
export const MIL_ROWS = [row(-1838, -1962, 13, 10, 'norway', .85), row(-1850, -1950, 17, 14, 'redmaple', .7), row(-1830, -1945, -14, 11, 'norway', .9), one(-1816, 14, 'crimson', .85), one(-1806, 16, 'crimson', .7), one(-2008, -15, 'aspen', 1.05), one(-2015, -17, 'aspen', 1), one(-2022, -15, 'aspen', .95), // berm by Vaughan Harvey Boulevard
  one(-2208, -14, 'whitespruce', .75), one(-2213, -16, 'whitespruce', .8), one(-2262, -14, 'whitespruce', .55), one(-2274, -15, 'whitespruce', .42), one(-2285, -16, 'whitespruce', .4), one(-2334, 10.4, 'norway', .95), one(-2346, 9.6, 'norway', .62), row(-2330, -2356, -13, 7, 'silver', .72), one(-2398, -20, 'norway', .5), one(-2410, -16, 'norway', .48), one(-2424, -22, 'norway', .5), row(-2442, -2452, -14, 5, 'whitespruce', .36),
  one(-2668, 10, 'elm', .85), one(-2758, 10, 'elm', .78), one(-2764, 12, 'elm', .72), one(-2776, 16, 'norway', .8), one(-2790, 11, 'pine', .6), one(-2798, 13, 'norway', .85), one(-2742, -16, 'norway', .6), one(-2734, -14, 'aspen', .6), one(-2812, 12.5, 'pine', .72), one(-2836, 13, 'pine', .75), row(-2958, -2992, 22, 7, 'bluespruce', .85), one(-2920, 30, 'norway', .55), one(-2910, 38, 'norway', .55), row(-3428, -3440, -40, 6, 'redmaple', .7), row(-3430, -3438, -62, 6, 'aspen', .8)];
