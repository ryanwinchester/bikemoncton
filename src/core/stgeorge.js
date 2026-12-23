// St. George Street and Boulevard as the street survey saw them (docs/survey/stgeorge.md): a side/along frame, corrections to the map data, lots, planting, poles.
// t = metres from King Street going west, d = metres to the right going west (+ = north side), x = east coordinate of the nearest point of the centre line.
import { treeShare as mtnShare, SIDE } from './mountain.js';
const P = [], S = [], G = new Map(), CELL = 60, REACH = 75, q = { t: 0, d: 0, x: 0, nx: 0, nz: 0 };
const VH = -1345; // Vaughan Harvey Boulevard: east of it a street with pavements at the kerb, west of it a four-lane boulevard with grass verges
export function stg(x, z) {
  if (z < -735 || z > 1000) return null; const l = G.get(Math.floor(x / CELL)); if (!l) return null; let bd = REACH * REACH, hit = false;
  for (const i of l) { const ax = P[i * 2], az = P[i * 2 + 1], dx = P[i * 2 + 2] - ax, dz = P[i * 2 + 3] - az, l2 = dx * dx + dz * dz; let t = ((x - ax) * dx + (z - az) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = x - ax - dx * t, b = z - az - dz * t, e = a * a + b * b; if (e >= bd) continue; bd = e; hit = true; const k = Math.sqrt(l2); q.t = S[i] + k * t; q.x = ax + dx * t; q.d = Math.sqrt(e) * (dx * b - dz * a > 0 ? 1 : -1); q.nx = -dz / k; q.nz = dx / k; }
  return hit ? q : null;
}
export function stgAt(t, d) { let i = 0; while (i < S.length - 2 && S[i + 1] < t) i++; const l = S[i + 1] - S[i], k = (t - S[i]) / l, ux = (P[i * 2 + 2] - P[i * 2]) / l, uz = (P[i * 2 + 3] - P[i * 2 + 1]) / l; return [P[i * 2] + ux * l * k - uz * d, P[i * 2 + 1] + uz * l * k + ux * d, -uz, ux]; } // x, z, normal to the north side
export function stgT(x) { for (let i = 0; i < S.length - 1; i++) if (P[i * 2] >= x && P[i * 2 + 2] <= x) return S[i] + (S[i + 1] - S[i]) * (P[i * 2] - x) / (P[i * 2] - P[i * 2 + 2] || 1); return x > 0 ? 0 : S[S.length - 1]; }
export const onStg = r => r.car && /St\. George (Street|Boulevard)/.test(r.name || '') && /secondary|tertiary/.test(r.c);

export function fixStGeorge(d) {
  const R = d.roads.filter(onStg); if (!R.length) return; const L = R.map(r => { const v = []; for (let i = 0; i < r.p.length; i += 2) v.push([r.p[i], r.p[i + 1]]); if (v[0][0] < v[v.length - 1][0]) v.reverse(); return v; }).sort((a, b) => b[0][0] - a[0][0]);
  P.length = S.length = 0; G.clear(); for (const v of L) for (const [x, z] of v) { const n = P.length; if (n && Math.hypot(P[n - 2] - x, P[n - 1] - z) < .01) continue; S.push(n ? S[S.length - 1] + Math.hypot(P[n - 2] - x, P[n - 1] - z) : 0); P.push(x, z); }
  for (let i = 0; i < P.length / 2 - 1; i++) for (let k = Math.floor((Math.min(P[i * 2], P[i * 2 + 2]) - REACH) / CELL); k <= Math.floor((Math.max(P[i * 2], P[i * 2 + 2]) + REACH) / CELL); k++) { let l = G.get(k); if (!l) G.set(k, l = []); l.push(i); }
  { const o = d.buildings.find(o => o.id === 1301640924); if (o) for (let i = 0; i < o.p.length; i += 2) { const m = stg(o.p[i], o.p[i + 1]); if (m && m.d > -8.4) { const k = -8.4 - m.d; o.p[i] += m.nx * k; o.p[i + 1] += m.nz * k; } } } // drawn into the roadway on the map; it stands behind the pavement
  // two lanes and one yellow line to Capitol Avenue, with parking bays both sides between Dominion and Church Street; then four lanes; the boulevard has a painted shoulder on both sides west of Woodland Drive
  for (const r of R) { const x = (r.p[0] + r.p[r.p.length - 2]) / 2; delete r['turn:lanes'];
    if (x > VH) { r.mtn = 2; if (x > -1212) { r.l = 2; r.w = x > -95 ? 9.8 : 12; if (x < -95) r.pk = 1; } else { r.l = 4; r.w = 14; } }
    else if (r.l >= 4) { r.boul = 1; if (x < -1917) { r.cycleway = 'lane'; r.sh = 1.5; r.w = 16; } } }
  // the ground draws the pavements against the kerbs east of Vaughan Harvey Boulevard, so mapped ones along the street go; what joined them ends on the new line
  const half = x => { const r = R.find(r => { const a = r.p[0], b = r.p[r.p.length - 2]; return x <= Math.max(a, b) && x >= Math.min(a, b); }); return r ? r.w / 2 : 6; }, moved = new Map(), key = (x, z) => x + ',' + z, near = (x, z) => { const m = stg(x, z); return m && Math.abs(m.d) < 13.5 && m.x > VH + 28 && m.x < 470 ? m : null; }, out = [];
  const line = m => { const k = Math.sign(m.d) * (half(m.x) + SIDE / 2) - m.d; return [m.nx * k, m.nz * k]; };
  for (const r of d.roads) { if (r.car || !(r.footway === 'sidewalk' || !r.footway && !r.cycleway && /^(footway|path|cycleway)$/.test(r.c)) || r.bridge || r.tunnel || !r.p.some((v, i) => i % 2 === 0 && near(v, r.p[i + 1]))) { out.push(r); continue; }
    const p = r.p, n = p.length / 2, keep = []; for (let i = 0; i < n - 1; i++) { const ax = p[i * 2], az = p[i * 2 + 1], bx = p[i * 2 + 2], bz = p[i * 2 + 3], l = Math.hypot(bx - ax, bz - az) || 1, m = near((ax + bx) / 2, (az + bz) / 2), along = m && Math.abs((bx - ax) * -m.nz + (bz - az) * m.nx) / l > .8 && near(ax, az) && near(bx, bz); keep.push(!along); }
    for (let i = 0; i < n; i++) { const m = near(p[i * 2], p[i * 2 + 1]); if (m && (i && !keep[i - 1] || i < n - 1 && !keep[i])) { const [a, b] = line(m); moved.set(key(p[i * 2], p[i * 2 + 1]), [+(p[i * 2] + a).toFixed(2), +(p[i * 2 + 1] + b).toFixed(2)]); } }
    let run = null; for (let i = 0; i < n - 1; i++) { if (keep[i]) { if (!run) out.push(run = { ...r, p: [p[i * 2], p[i * 2 + 1]], n: r.n?.slice(i, i + 1) }); run.p.push(p[i * 2 + 2], p[i * 2 + 3]); run.n?.push(r.n[i + 1]); } else run = null; } }
  for (const r of out) if (!r.car && r.p.length >= 4) for (const i of [0, r.p.length - 2]) { const m = moved.get(key(r.p[i], r.p[i + 1])); if (m) { r.p = r.p.slice(); r.p[i] = m[0]; r.p[i + 1] = m[1]; } }
  d.roads = out;
  STG_LOTS.length = 0; for (const [a, b, d0, d1] of LOTS) { const t0 = stgT(a), t1 = stgT(b), n = Math.max(1, Math.ceil((t1 - t0) / 25)), p = []; for (let i = 0; i <= n; i++) p.push(...stgAt(t0 + (t1 - t0) * i / n, d0).slice(0, 2)); for (let i = n; i >= 0; i--) p.push(...stgAt(t0 + (t1 - t0) * i / n, d1).slice(0, 2)); STG_LOTS.push(p.map(v => +v.toFixed(1))); }
}
// asphalt in front of the shops, from the pavement to the wall, seen by the survey and missing on the map: [x from (east), x to, d from, d to]
export const STG_LOTS = [];
const LOTS = [[-185, -272, 7.6, 14], [-288, -343, 7.6, 13], [-343, -360, 7.6, 34], [-376, -445, 7.6, 14], [-455, -540, 7.6, 15], [-655, -752, 7.6, 14], [-768, -858, 7.6, 14], [-932, -978, 7.6, 14], [-226, -271, -7.6, -14], [-320, -372, -7.6, -17], [-398, -575, -7.6, -14], [-587, -662, -7.6, -12.5], [-662, -748, -7.6, -40], [-764, -858, -7.6, -14], [-866, -925, -7.6, -14], [-992, -1056, -7.6, -30], [-1064, -1128, -7.6, -26],
  [137, 74, -7, -44], [478, 455, -7, -34], [262, 254, -7, -30], [426, 398, 7, 18], [-103, -120, 7, 28], [-150, -178, -8, -14], [-466, -482, 8, 24], [-515, -524, 8, 30], [-548, -574, 8, 30],
  [-800, -812, 8, 24], [-865, -873, 8, 26], [-880, -905, -8, -30], [-930, -975, -8, -40], [-1062, -1072, -8, -30], [-1095, -1122, -8, -30], [-1236, -1255, -9, -28], [-1510, -1545, -8, -26], [-1572, -1592, 8, 30], [-1690, -1742, 9, 46], [-1880, -1912, 9, 34], [-1925, -1985, 9, 24], [-2000, -2045, -10, -22], [-2215, -2262, -10, -34],
  [-2290, -2330, -10, -30], [-2340, -2372, -10, -38], [-2398, -2428, -10, -28], [-2432, -2490, -10, -26], [-2492, -2530, -10, -36], [-2540, -2660, 10, 40], [-2290, -2345, 16, 34], [-2385, -2500, 16, 30], [-3410, -3445, -14, -26], [-4215, -4310, -14, -30]];

// ---------- planting: shares of the usual yard and street trees that really stand along the road
const KEEP = [[330, .35], [60, .2], [-60, .3], [-240, .35], [-330, .12], [-600, .2], [-1000, .08], [-1130, .3], [-1215, .4], [-1500, .12], [-1900, .3], [-2640, .1], [-2860, .3], [-9999, .75]];
export function treeShare(x, z) { const m = stg(x, z); if (!m) return mtnShare(x, z); const a = Math.abs(m.d); if (m.x < -290 && m.x > -345 && m.d < 0 && a < 30) return 0; if (m.x < -376 && m.x > -470 && m.d > 0 && a < 34) return 0; // the cathedral's front and the restaurant corner opposite stand free
  if (a > 48) return mtnShare(x, z); let k = .5; for (const [e, v] of KEEP) if (m.x > e) { k = v; break; } return a < 30 ? k : Math.max(k, .5); }
export const stgMown = (x, z) => { const m = stg(x, z); return !!m && Math.abs(m.d) < (m.x < -2860 && m.x > -3300 || m.x < -3630 && m.x > -3780 ? 15 : 45) && m.x > -4740; };
export const STG_ROWS = [[203, -561.5, 203, -561.4, 1, 'oak', .95], [301, -560, 301, -559.9, 1, 'whitespruce', 1], [364, -574, 364, -573.9, 1, 'whitespruce', .95], [418, -588, 427, -590, 4, 'whitespruce', .55], [134, -545, 134, -544.9, 1, 'silver', .8],
  [-186, -441.5, -186, -441.4, 1, 'elm', 1], [-150, -451, -150, -450.9, 1, 'norway', .8], [-241, -402, -241, -401.9, 1, 'crab', .7], [-140, -429, -120, -434, 3.4, 'aspen', .7], [-77, -473, -77, -472.9, 1, 'norway', .85],
  [-293, -413, -293, -412.9, 1, 'crab', .7], [-264, -414, -246, -419, 17, 'crab', .75], [-350, -350, -356, -348, 9, 'norway', .5], [-383, -352, -396, -347, 8, 'norway', 1.05], [-431, -343, -421, -346, 9, 'linden', .5], [-411, -371, -411, -370.9, 1, 'linden', .5],
  [-1088, -170, -1098, -168, 8, 'norway', .85], [-1150, -160, -1150, -159.9, 1, 'whitespruce', .85], [-1156, -120, -1204, -108, 9, 'norway', .8], [-1237, -152, -1237, -151.9, 1, 'pine', 1],
  [-1664, 66, -1664, 65.9, 1, 'norway', .6], [-1686, 78, -1735, 92, 7, 'norway', .8], [-1645, 78, -1652, 80, 4, 'whitespruce', .6], [-1817, 104, -1843, 110, 13, 'silver', .85], [-1775, 96, -1795, 101, 10, 'norway', .85], [-1905, 137, -1905, 136.9, 1, 'whitespruce', 1.1], [-1931, 142, -1931, 141.9, 1, 'norway', .8],
  [-2141, 199, -2160, 205, 11, 'silver', .9], [-2150, 172, -2168, 178, 10, 'norway', .6], [-2570, 337, -2642, 358, 5.2, 'pine', 1.05], [-2570, 343, -2640, 364, 5.4, 'pine', 1], [-2776, 338, -2812, 349, 7, 'whitespruce', .85], [-2350, 266, -2350, 265.9, 1, 'silver', .75],
  [-3386, 584, -3386, 583.9, 1, 'pine', 1], [-3560, 632, -3605, 645, 5.5, 'whitespruce', 1.05], [-3170, 516, -3225, 532, 5, 'whitespruce', 1.1], [-3170, 522, -3225, 538, 5.5, 'redspruce', 1.05], [-4110, 742, -4180, 763, 9, 'norway', .85], [-4115, 735, -4180, 755, 11, 'pine', .9], [-4240, 777, -4320, 800, 13, 'birch', .8], [-4338, 860, -4338, 859.9, 1, 'whitespruce', 1.1]];

// ---------- poles: compass side of the main line; the boulevard has a second row of shorter lamp poles opposite
export const stgPoles = (name, x) => /St\. George (Street|Boulevard)/.test(name) ? [.27, x < -345 || x > 36 ? .96 : -.96] : null;
