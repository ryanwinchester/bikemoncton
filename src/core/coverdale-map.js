// What stands and lies along Coverdale Road beyond the asphalt: houses gone, new blocks the map lacks, lots, drives, rails, a burial ground, planting. After docs/survey/coverdale.md; called from data.js after fixRiverview.
import { covAt, covN, covS, covMid, covHalf } from './coverdale.js';
import { RIV_LOTS, RIV_POLES, RIV_ROWS, riv } from './riverview.js';
export const COV_NEW = { grass: [-2890, 2857, -2845, 2844, -2833, 2880, -2879, 2896], court: [[-2877, 2854], [-2859, 2849], [-2854, 2866], [-2872, 2873]], f727: [-3159, 2959, -3139, 2952, -3122, 2997, -3143, 3005], f771: [-3415, 3082, -3397, 3080, -3387, 3115, -3405, 3121] };
// tower silos of the dairy farm: x, z, diameter, height, two colours of the dome, concrete
export const SILOS = [[-7214, 4707, 8, 23.4, 0xb5282c, 0xf0f0ec, 1], [-7219, 4687, 7, 21.5, 0x9ca2a4, 0x90979a, 1], [-7213, 4645, 7, 24.5, 0xe6e6e0, 0xb9c0c0, 1], [-7215, 4698, 5, 6.8, 0x9aa0a2, 0x8f9597, 0]];
// on the Superstore's car park: garden tent, trolley shelters. No cars are parked there
export const TENT = [-1893, 2497], SHELTERS = [[-1858.4, 2493.5], [-1851.1, 2518.4], [-1876.1, 2511.2], [-1866.4, 2537.5]];
const GONE = new Set([658461440, 658461413, 658461426, 658461451, 674007616, 673260604, 673260631]);
const size = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a) / 2; }, r2 = v => +v.toFixed(2);
const line = (a, b, o, st = 12) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / st)), p = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, q = covAt(x, typeof o === 'function' ? o(x) : o); p.push(r2(q[0]), r2(q[1])); } return p; };
const strip = (a, b, o0, o1) => { const p = line(a, b, o0), q = line(a, b, o1); for (let i = q.length - 2; i >= 0; i -= 2) p.push(q[i], q[i + 1]); return p; };
export function fixCoverdale(d) {
  if (!d.roads.some(r => r.paint)) return; d.buildings = d.buildings.filter(b => !GONE.has(b.id)); for (const p of d.points) if (/^L.Nuk Trading Post/.test(p.t.name || '') && Math.abs(p.x + 3362) < 40) p.t = {};
  const add = (id, p, t) => d.buildings.push({ id, p, t }); add(9810000, COV_NEW.grass.slice(), { building: 'residential', 'building:levels': '1', 'addr:housenumber': '705', 'addr:street': 'Coverdale Road' }); add(9810001, COV_NEW.f727.slice(), { building: 'apartments', 'building:levels': '4', 'addr:housenumber': '727', 'addr:street': 'Coverdale Road' }); add(9810002, COV_NEW.f771.slice(), { building: 'apartments', 'building:levels': '3', 'addr:housenumber': '771', 'addr:street': 'Coverdale Road' });
  SILOS.forEach(([x, z, w], i) => add(9810010 + i, Array.from({ length: 16 }, (_, k) => r2(k % 2 ? z - Math.sin((k >> 1) * Math.PI / 4) * w / 2 : x + Math.cos((k >> 1) * Math.PI / 4) * w / 2)), { building: 'silo' }));
  let id = 9815100, wid = 9815000, node = -9816000; const put = (p, t) => { const o = { id: id++, p, a: size(p), t }; let k = d.areas.findIndex(b => b.a < o.a); if (k < 0) k = d.areas.length; d.areas.splice(k, 0, o); }, ln = (p, t) => d.lines.push({ id: id++, p, t }), way = (p, o) => d.roads.push({ id: wid++, c: 'service', w: 5, l: 1, car: 1, p, n: Array.from({ length: p.length / 2 }, () => node--), ...o });
  // zebra at the junior school (the arms are in tools/survey_hand/coverdale.py)
  { const [x, z] = covAt(-2643, covMid(-2643)), r = d.roads.find(r => r.paint && Math.min(r.p[0], r.p[r.p.length - 2]) < x && Math.max(r.p[0], r.p[r.p.length - 2]) > x); if (r) { let s = 0, b = 1e9, at = 0; for (let i = 0; i < r.p.length - 2; i += 2) { const q = Math.hypot(r.p[i] - x, r.p[i + 1] - z); if (q < b) { b = q; at = s; } s += Math.hypot(r.p[i + 2] - r.p[i], r.p[i + 3] - r.p[i + 1]); } r.zebra = [...(r.zebra || []), at]; } }
  put(strip(-872.5, -887.5, covN(-880) - 2.6, covN(-880) - .1), { highway: 'pedestrian', surface: 'concrete' }); // landing of the crossing before The Tides
  // asphalt the photos of 2025 show and the map lacks
  for (const p of LOTS) RIV_LOTS.push(p.slice()); RIV_LOTS.push([...line(-1268, -1298, covS(-1280) + 2, 10), -1291, 2238, -1262, 2240], [...line(-1462, -1486, covS(-1475) + 2, 8), -1487, 2375, -1464, 2375], [...line(-1492, -1504, covS(-1500) + 2, 6), -1512, 2384, -1491, 2380]);
  for (const p of DRIVES) way(p.slice(), { service: 'driveway' });
  // rails: west side of the bank through the marsh, approaches of the creek bridge
  ln(line(-4212, -4248, x => covN(x) - 1), { barrier: 'guard_rail' }); for (const s of [-1, 1]) { ln(line(-7688, -7744, s * 5.3), { barrier: 'guard_rail' }); ln(line(-7820, -7868, s * 5.3), { barrier: 'guard_rail' }); }
  // burial ground behind the trees, with its gravel loop; the pear-shaped ring of sand round a hay field
  put([-6116, 4536, -6040, 4532, -6026, 4590, -6036, 4644, -6098, 4650, -6118, 4600], { landuse: 'cemetery' }); { const [x, z] = covAt(-6095, 0); way([r2(x), r2(z), -6092, 4500, -6088, 4530, -6100, 4560, -6100, 4620, -6070, 4636, -6048, 4615, -6052, 4560, -6088, 4530], { surface: 'gravel', w: 3.2 }); }
  { const p = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.2832, r = 1 - .16 * Math.sin(a); p.push(r2(-8395 + Math.cos(a) * 66 * r), r2(4697 + Math.sin(a) * 82)); } d.roads.push({ id: wid++, c: 'path', w: 9, l: 0, car: 0, surface: 'sand', p, n: Array.from({ length: p.length / 2 }, () => node--) }); }
  // poles on both sides before Patricia Drive
  for (let x = -3955; x > -4245; x -= 42) { const p = covAt(x, covN(x) - 2.2); RIV_POLES.push([r2(p[0]), r2(p[1]), p[3], -p[2]]); }
  for (const [x, z, n, s] of TREES) RIV_ROWS.push([x, z, x, z + .1, 1, n, s]); for (const [x, o, n, s] of BY_ROAD) { const p = covAt(x, o); RIV_ROWS.push([r2(p[0]), r2(p[1]), r2(p[0]), r2(p[1]) + .1, 1, n, s]); }
  for (const [ax, az, bx, bz, st, n, s] of ROWS) RIV_ROWS.push([ax, az, bx, bz, st, n, s]);
}
const LOTS = [[-5352, 4462, -5310, 4462, -5310, 4452, -5316, 4418, -5346, 4419, -5352, 4430], // petrol station 1017
  [-1225, 2160.5, -1201, 2147.5, -1178, 2160, -1176, 2196, -1192, 2187, -1199, 2203, -1228, 2204, -1236, 2176], // Irving and Circle K
  [-1416, 2293, -1396, 2281, -1396, 2318, -1412, 2329, -1424, 2320, -1444, 2331, -1428, 2303], [-3106, 2937, -3126, 2930, -3140, 2968, -3134, 2984, -3108, 2975], [-2640, 2812, -2662, 2805, -2672, 2838, -2652, 2847, -2640, 2843], // 723 and 697: old asphalt without a building
  [-3148, 2925, -3172, 2932, -3166, 2948, -3176, 2982, -3166, 2986, -3160, 2962, -3140, 2948], [-3392, 3048, -3424, 3052, -3426, 3078, -3392, 3076], // behind the new flats
  [-2894, 2862, -2908, 2866, -2898, 2900, -2884, 2896]]; // west of the care home
const DRIVES = [[-3157, 3027.5, -3154, 3014, -3168, 2975, -3164, 2950], [-3413, 3147, -3411, 3128, -3420, 3096, -3418, 3070], [-3296, 3170, -3297, 3142]];
const TREES = [ // five columnar cedars, the spruces on the lawns of the bank, pines by the red pyramid, birch and maples
  [-626.4, 1851.8, 'cedar', .8], [-628.4, 1853, 'cedar', .82], [-630.4, 1854.2, 'cedar', .78], [-632.4, 1855.4, 'cedar', .82], [-634.4, 1856.6, 'cedar', .8], [-558, 1800, 'whitespruce', .85], [-564, 1804, 'bluespruce', .8], ...Array.from({ length: 7 }, (_, i) => [-573 - i * 3.8, 1806 + i * 2.5, 'whitespruce', .6 + i % 3 * .08]),
  [-1000, 2068, 'norway', 1.1], [-1014, 2076, 'norway', 1.05], [-1343, 2250, 'silver', 1.15], [-1346, 2238, 'silver', 1.1], [-1326, 2245, 'whitespruce', .85], [-1466, 2377, 'redmaple', .7], [-1488, 2372, 'redmaple', .7],
  [-3276, 3112, 'pine', 1], [-3272, 3120, 'pine', .95], [-3275, 3129, 'pine', 1.05], [-3270, 3109, 'pine', .85], [-3279, 3104, 'pine', .9], [-2862, 2915, 'crab', .6], [-2868, 2861, 'crab', .5], [-2862, 2858, 'crab', .45], [-6750, 4662, 'norway', 1.2], [-6727, 4594, 'crimson', .35]];
const BY_ROAD = [[-5005, 9.5, 'silver', 1.5], [-4712, -13, 'wbirch', .9], [-4726, -14, 'redmaple', .8], [-3040, 9, 'norway', .6]];
const ROWS = [[-8455, 4600, -8462, 4700, 5, 'whitespruce', .85], [-8500, 4592, -8508, 4690, 5, 'whitespruce', .85]];
const CLEAR = [[-2912, 2846, -2840, 2826, -2816, 2886, -2830, 2922, -2900, 2934], [-3182, 2928, -3136, 2916, -3100, 2992, -3112, 3016, -3166, 3020], [-3432, 3040, -3382, 3040, -3376, 3124, -3412, 3144, -3432, 3110], [-6116, 4536, -6040, 4532, -6026, 4590, -6036, 4644, -6098, 4650, -6118, 4600]];
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
export function fixCoverdaleGround(d) { const m = d.meta, lm = m.landcover, C = lm.classes, G = d.landcoverGrid; for (const p of CLEAR) { const X = p.filter((_, i) => i % 2 === 0), Z = p.filter((_, i) => i % 2); for (let j = Math.floor((Math.min(...Z) - m.z0) / lm.step); j <= (Math.max(...Z) - m.z0) / lm.step; j++) for (let i = Math.floor((Math.min(...X) - m.x0) / lm.step); i <= (Math.max(...X) - m.x0) / lm.step; i++) { const k = j * lm.nx + i; if (inside(p, m.x0 + (i + .5) * lm.step, m.z0 + (j + .5) * lm.step) && G[k] !== C.road && G[k] !== C.building) G[k] = C.pitch; } }
  for (const [x, z, h] of [[...TENT, 11], ...SHELTERS.map(q => [...q, 3.4])]) for (let a = -h; a <= h; a += 1.5) for (let b = -h; b <= h; b += 1.5) G[Math.floor((z + b - m.z0) / lm.step) * lm.nx + Math.floor((x + a - m.x0) / lm.step)] = C.building;
  /* the wood starts behind a mown strip */ for (let x = -3250; x > -9410; x -= 2.5) for (let o = -14; o <= 14; o += 2.5) { const q = covAt(x, covMid(x) + o), k = Math.floor((q[1] - m.z0) / lm.step) * lm.nx + Math.floor((q[0] - m.x0) / lm.step); if (G[k] === C.wood) G[k] = C.pitch; }
  /* open marsh on both sides of the bank */ for (let x = -4212; x > -4247; x -= .8) for (let o = 9; o <= 78; o += 2) for (const s of [-1, 1]) { const q = covAt(x, covMid(x) + s * o), k = Math.floor((q[1] - m.z0) / lm.step) * lm.nx + Math.floor((q[0] - m.x0) / lm.step); if (G[k] !== C.road && G[k] !== C.building && G[k] !== C.water && (s < 0 || G[k] !== C.wood)) G[k] = C.wetland; } }
const G2 = (x, z) => { const m = riv(x, z, 'cov'); return !!m && Math.abs(m.d) < 60; };
// no guessed trees on these lawns; how far from the middle of the road the grass is cut in the west
export const covFree = (x, z) => x < -4150 && x > -4330 && z > 3790 && z < 3950 && G2(x, z) || x > -775 && x < -455 && riv(x, z, 'cov') && (m => m.d > 0 && m.d < 34)(riv(x, z, 'cov')) || x < -6950 && x > -7560 && z > 4540 && z < 4900 || x > -2905 && x < -2825 && z > 2835 && z < 2925;
export const covCut = x => x < -4210 && x > -4300 || x < -6950 && x > -7560 || x < -7600 && x > -7950 || x < -8900 ? 6 : 28;
export function covSpots() { const o = [], on = (x, off, n, f) => { const p = covAt(x, off), s = off > covMid(x) ? 1 : -1; o.push([r2(p[0]), r2(p[1]), n, Math.atan2(-p[2] * s, -p[3] * s), f]); }; void covHalf; for (const x of [-2770, -3300, -3480, -3660, -3850, -4060]) on(x, covS(x) + 2.4, 'hydrantr'); /* planted terraces before The Tides */ for (let x = -894; x > -966; x -= 4.6) if (Math.abs(x + 930) > 3) { on(x, 11.4, 'juniper', { any: 1 }); on(x - 2.3, 14, (x | 0) % 2 ? 'juniper' : 'flowers', { any: 1 }); } return o; }
