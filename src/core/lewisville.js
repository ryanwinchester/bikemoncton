// Lewisville Road as the street survey saw it (docs/survey/lewisville.md): a side/along frame, corrections to the map data, lots, planting, poles.
// t = metres from Botsford Street going east, d = metres to the right going east (+ = south side), x = east coordinate of the nearest point of the centre line.
import { SIDE } from './mountain.js';
const P = [], S = [], q = { t: 0, d: 0, x: 0, nx: 0, nz: 0 }, REACH = 75;
export function lew(x, z) {
  if (x < 30 || x > 1300 || z > -1120 || z < -1720 || !P.length) return null; let bd = REACH * REACH, hit = false;
  for (let i = 0; i < S.length - 1; i++) { const ax = P[i * 2], az = P[i * 2 + 1], dx = P[i * 2 + 2] - ax, dz = P[i * 2 + 3] - az, l2 = dx * dx + dz * dz; let t = ((x - ax) * dx + (z - az) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = x - ax - dx * t, b = z - az - dz * t, e = a * a + b * b; if (e >= bd) continue; bd = e; hit = true; const k = Math.sqrt(l2); q.t = S[i] + k * t; q.x = ax + dx * t; q.d = Math.sqrt(e) * (dx * b - dz * a > 0 ? 1 : -1); q.nx = -dz / k; q.nz = dx / k; }
  return hit ? q : null;
}
// point beside the road: at the east coordinate x of the centre line, d metres to the south (negative = north)
export function lewAt(x, d) { let i = 0; while (i < S.length - 2 && P[i * 2 + 2] < x) i++; const dx = P[i * 2 + 2] - P[i * 2], dz = P[i * 2 + 3] - P[i * 2 + 1], l = Math.hypot(dx, dz), k = dx ? (x - P[i * 2]) / dx : 0; return [+(P[i * 2] + dx * k - dz / l * d).toFixed(2), +(P[i * 2 + 1] + dz * k + dx / l * d).toFixed(2)]; }
const EAST = 1025; // Shediac Road: west of it four lanes with pavements at both kerbs, east of it the map's own pavement and trail
export const onLew = r => r.car && r.name === 'Lewisville Road' && /primary|secondary/.test(r.c);
const strip = (x0, x1, d0, d1, step = 16) => { const n = Math.max(1, Math.ceil((x1 - x0) / step)), o = []; for (let i = 0; i <= n; i++) o.push(...lewAt(x0 + (x1 - x0) * i / n, d0)); for (let i = n; i >= 0; i--) o.push(...lewAt(x0 + (x1 - x0) * i / n, d1)); return o; };
const size = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a) / 2; };

export function fixLewisville(d) {
  const R = d.roads.filter(onLew); if (!R.length) return; P.length = S.length = LEW_LOTS.length = 0;
  const L = R.filter(r => r.id !== 573752592).map(r => { const v = []; for (let i = 0; i < r.p.length; i += 2) v.push([r.p[i], r.p[i + 1]]); if (v[0][0] > v[v.length - 1][0]) v.reverse(); return v; }).sort((a, b) => a[0][0] - b[0][0]);
  for (const v of L) for (const [x, z] of v) { const n = P.length; if (n && Math.hypot(P[n - 2] - x, P[n - 1] - z) < .01) continue; S.push(n ? S[S.length - 1] + Math.hypot(P[n - 2] - x, P[n - 1] - z) : 0); P.push(x, z); }
  for (const r of R) { if (r.one) continue; if (Math.max(r.p[0], r.p[r.p.length - 2]) < EAST + 2) { r.mtn = 3; if (r.l === 4) r.w = 13.2; } else r.boul = 1; } // one unbroken yellow line all the way
  // the mapped pavement south of the road only starts where the kerbside one ends
  for (const r of d.roads) if (r.id === 573752595) { const n = r.p.length / 2, keep = []; for (let i = 0; i < n; i++) if (r.p[i * 2] > 1010) keep.push(i); r.p = keep.flatMap(i => [r.p[i * 2], r.p[i * 2 + 1]]).concat(lewAt(1013, 6.6 + SIDE / 2)); r.n = keep.map(i => r.n?.[i]).concat(-9200001); }
  // before Wheeler Boulevard the two carriageways run side by side, parted only by small concrete islands: close the map's gap between them
  { const a = R.find(r => r.id === 573752591), b = R.find(r => r.id === 573752592), foot = (p, x, z) => { let bd = 1e9, o = null; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1]; let t = ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (dx * dx + dz * dz); t = Math.max(0, Math.min(1, t)); const X = p[i] + dx * t - x, Z = p[i + 1] + dz * t - z, l = Math.hypot(X, Z); if (l < bd) { bd = l; o = [X, Z, l]; } } return o; };
    if (a && b) { const want = (a.w + b.w) / 2 - .5, A = a.p.slice(), C = b.p.slice(), pull = (p, q) => { for (let i = 2; i < p.length - 2; i += 2) { const [X, Z, l] = foot(q, p[i], p[i + 1]); if (l > want) { const k = (l - want) / 2 / l; p[i] = +(p[i] + X * k).toFixed(2); p[i + 1] = +(p[i + 1] + Z * k).toFixed(2); } } }; pull(A, b.p); pull(C, a.p); a.p = A; b.p = C; } }
  // display lots of the car dealers, with their rows of cars
  let id = 9200010; const lot = (p, rows, gates = []) => { d.areas.push({ id: id++, a: size(p), p, t: { amenity: 'parking', surface: 'asphalt' } }); const road = (p, o) => d.roads.push({ id: id++, c: 'service', surface: 'asphalt', car: 1, l: 2, w: 6, p, n: p.filter((_, i) => i % 2 === 0).map(() => -(id * 40 + p.length + (id++))), ...o }); for (const [a, b, o] of rows) { const s = strip(a, b, o, o, 14); road(s.slice(0, s.length / 2), { service: 'parking_aisle' }); } for (const [x, a, b] of gates) road([...lewAt(x, a), ...lewAt(x, b)], { service: 'driveway' }); };
  lot(strip(196, 250, -9.4, -44), [[199, 247, -17.6], [204, 247, -35.4]], [[222, -6.8, -34]]);
  lot(strip(288, 408, -12.4, -33), [[292, 405, -20.6]], [[347, -6.8, -20]]);
  for (const r of d.roads) if ([559520698, 559520699, 559520702, 559520703, 559520704].includes(r.id)) { r.service = 'parking_aisle'; r.w = 6; }
  lot([...strip(212, 366, 9.2, 9.2).slice(0, 22), ...lewAt(366, 24), 384, -1350, 345, -1312, 330, -1296, 305, -1287, 297, -1284.8, 288.7, -1296.3, 277, -1288.5, 270.6, -1297.8, 260.7, -1306.2, 231, -1286.4, 222, -1284], []);
  d.areas.sort((a, b) => b.a - a.a);
  for (const [a, b, e, f] of LOTS) LEW_LOTS.push(strip(a, b, e, f));
  for (const [x, z] of [[1111, -1548], [1104, -1572]]) d.points.push({ id: id++, x, z, t: { natural: 'tree' } });
}
// asphalt from the pavement to the shops, seen by the survey and missing on the map: [x from, x to, d from, d to]
export const LEW_LOTS = [];
const LOTS = [[262, 288, -8.6, -40], [368, 424, 12, 60], [404, 432, 8.6, 34], [449, 476, 8.6, 24], [476, 519, 8.6, 18], [612, 634, 8.6, 22], [545, 572, -9, -30], [728, 756, 15, 58], [906, 968, 8.6, 40], [957, 1000, 8.6, 36], [921, 966, -8.6, -22], [866, 886, -12, -34]];

// ---------- planting: hardly any street trees; what stands there is listed below
export const lewShare = (x, z) => { const m = lew(x, z); if (!m) return 1; const a = Math.abs(m.d); if (a > 60) return 1; return m.x < 430 ? (a < 45 ? 0 : .4) : m.x < 590 ? (a < 28 ? .05 : .5) : m.x < 690 ? .35 : m.x < 800 ? (a < 40 ? 0 : .5) : m.x < 1000 ? (a < 26 ? .06 : .6) : a < 30 ? .1 : .6; };
export const lewMown = (x, z) => { const m = lew(x, z); return !!m && Math.abs(m.d) < 45 && !(m.d < -11 && m.x > 640 && m.x < 775) && !(m.x > 135 && m.x < 190); }; // the hayfield east of the brook and the creek banks stay rough
export const LEW_ROWS = [[118, -1268, 118, -1267.9, 1, 'whitespruce', 1], [127, -1281, 127, -1280.9, 1, 'norway', .7], [104, -1262, 104, -1261.9, 1, 'silver', .9], [98, -1251, 98, -1250.9, 1, 'whitespruce', .85], [111, -1259, 111, -1258.9, 1, 'norway', .6],
  [474, -1522, 474, -1521.9, 1, 'whitespruce', 1.15], [534, -1519.5, 534, -1519.4, 1, 'norway', .75], [565, -1531, 583, -1543, 6.5, 'norway', .85], [575, -1523, 575, -1522.9, 1, 'crab', .9], [604, -1559, 604, -1558.9, 1, 'elm', .95],
  [599, -1601, 604, -1604, 5.5, 'whitespruce', .5], [651, -1628, 669, -1637, 5, 'aspen', 1.15], [641, -1580, 648, -1586, 5, 'crimson', .7], [643, -1588, 655, -1592, 6, 'aspen', .7], [748, -1655, 764, -1658, 7.5, 'young', 1.2], [717, -1611, 744, -1622, 6.8, 'crimson', .75],
  [858, -1609.5, 869, -1606, 5.6, 'norway', 1.1], [855, -1597, 855, -1596.9, 1, 'norway', 1], [889, -1597.5, 904, -1592.5, 5, 'whitespruce', 1.2], [891, -1590, 891, -1589.9, 1, 'redspruce', 1.1], [871, -1654, 871, -1653.9, 1, 'cedar', .9], [838, -1651, 852, -1656, 6.5, 'norway', .85], [816, -1656, 811, -1686, 6, 'norway', .85], [821, -1650, 821, -1649.9, 1, 'cedar', 1], [806, -1660, 806, -1659.9, 1, 'crab', .9],
  [1088, -1475, 1066, -1430, 7.4, 'young', 1.1], [1091, -1480, 1091, -1479.9, 1, 'bluespruce', .7], [1069, -1556, 1085, -1549, 8, 'norway', .8], [1019, -1590, 1027, -1596, 7, 'silver', .7], [1003, -1597, 1003, -1596.9, 1, 'crab', 1]];
// the pole line with the lamps stands on the north side from end to end
export const lewPoles = name => name === 'Lewisville Road' ? [-.4, -1] : null;
