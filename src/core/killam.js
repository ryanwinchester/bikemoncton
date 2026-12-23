// Killam Drive as the street survey saw it (docs/survey/killam.md): a side/along frame, corrections to the map data, lots, planting, poles.
// x = east coordinate of the nearest point of the centre line, d = metres to the right going east (+ = south side, the industrial one; - = north side, houses and Coliseum).
export function lane(P, X0, X1, Z0, Z1, REACH = 75) { // frame along a line whose points run steadily east
  const q = { x: 0, d: 0 }, n = P.length;
  return { near(x, z) { if (x < X0 || x > X1 || z < Z0 || z > Z1) return null; let bd = REACH * REACH, hit = false; for (let i = 0; i < n - 2; i += 2) { const ax = P[i], bx = P[i + 2]; if (ax > x + REACH) break; if (bx < x - REACH) continue; const az = P[i + 1], dx = bx - ax, dz = P[i + 3] - az; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; const a = x - ax - dx * t, b = z - az - dz * t, e = a * a + b * b; if (e >= bd) continue; bd = e; hit = true; q.x = ax + dx * t; q.d = Math.sqrt(e) * (dx * b - dz * a > 0 ? 1 : -1); } return hit ? q : null; },
    at(x, d) { let i = 0; while (i < n - 4 && P[i + 2] < x) i += 2; const dx = P[i + 2] - P[i], dz = P[i + 3] - P[i + 1], l = Math.hypot(dx, dz), k = (x - P[i]) / dx; return [+(P[i] + dx * k - dz / l * d).toFixed(2), +(P[i + 1] + dz * k + dx / l * d).toFixed(2), dx / l, dz / l]; } }; }
const P = [-4597, -727, -4557.5, -731.8, -4543.5, -734.1, -4506.1, -737.9, -4463.8, -739, -4416.1, -738.7, -4379.4, -735.4, -4304.2, -725.8, -4254, -718.9, -4228.4, -715.1, -4216.9, -713.3, -4103.7, -700.7, -4043.6, -699, -4036.5, -699.8, -4004.4, -703.5, -3971.8, -709.3, -3955.7, -713.8, -3899.1, -731.1, -3843.6, -748, -3712.2, -802.5, -3634.3, -838.8, -3571, -867.7, -3501.2, -899.6, -3427.6, -933.6, -3354.8, -967.2, -3282.6, -1000.4, -3188.7, -1042.9, -3156, -1058, -3038.8, -1123, -3019.6, -1136.3, -2982.4, -1162.3, -2965.7, -1173.7, -2941.1, -1191.3, -2915.4, -1208.8, -2877, -1235.7, -2863.2, -1244.1, -2810, -1278.3, -2741.9, -1320.9, -2677.7, -1360.3, -2607.7, -1404, -2590.9, -1414.3, -2564.2, -1427.9, -2519.6, -1448.4];
const F = lane(P, -4640, -2500, -1540, -610);
export const kil = F.near, kilAt = F.at;
const strip = (x0, x1, d0, d1) => { const n = Math.max(1, Math.ceil((x1 - x0) / 24)), o = []; for (let i = 0; i <= n; i++) o.push(...kilAt(x0 + (x1 - x0) * i / n, d0).slice(0, 2)); for (let i = n; i >= 0; i--) o.push(...kilAt(x0 + (x1 - x0) * i / n, d1).slice(0, 2)); return o; };
export const KIL_LOTS = [], KIL_POLES = [];
const ROUND = -3115, WEST = -4304;
export function fixKillam(d) {
  const R = d.roads.filter(r => r.car && r.name === 'Promenade Killam Drive'); if (!R.length) return; KIL_LOTS.length = KIL_POLES.length = 0;
  for (const r of R) { if (r.bridge) continue; const x = (r.p[0] + r.p[r.p.length - 2]) / 2; if (x > WEST) r.nolamp = 1; // the lamps hang on the wooden poles
    if (r.one) { r.w = 4.8; continue; }
    if (x > ROUND) { r.dashy = 1; r.w = r.id === 71272158 || r.id === 638616663 ? 10.6 : 10; if (r.id === 71272158) { r.l = 3; r.w = 11.4; } } // a lane and a bicycle lane each way, broken yellow line
    else if (x > WEST) { r.l = 3; r.sh = 1.6; r.w = 13.2; if (x > -4217) r.cycleway = 'lane'; } } // a shared left-turn lane between yellow lines, bicycle lanes at the kerbs
  const lot = [[-3334, -3254, 7.2, 13.5], [-3440, -3338, 7.2, 58], [-3821, -3712, 7.2, 19.6], [-3712, -3652, 7.2, 39.5], [-3272, -3247, 13, 62], [-3207, -3197, 7.4, 46], // Lawsons, the lorry yard, the blue works and Metalium
    [-3022, -2992, 8.8, 15.8], [-3047, -3027, -8.8, -28], [-3352, -3328, -9.6, -30], [-3556, -3531, -9.6, -30], [-3530, -3508, -9.6, -17.6], [-2660, -2645, -8.6, -13.6]]; // Greco, the shops of the north side
  for (const l of lot) KIL_LOTS.push(strip(...l));
  d.lines.push({ id: 9800900, p: strip(-3950, -3836, 9.2, 9.2).slice(0, 12), t: { barrier: 'fence', fence_type: 'chain_link', height: '2' } }); // lorry park
  // shops the survey read off their signs and the map lacks, so that the rooms behind the glass are furnished for them
  [['Indian Restaurant', -2664, -1396, { amenity: 'restaurant' }], ["Chubby's Variety", -3032, -1149, { shop: 'convenience' }], ['AK Convenience', -3527, -917, { shop: 'convenience' }], ['AVER', -3750, -835, { shop: 'variety_store' }], ['The Fireplace Store', -3259, -970, { shop: 'fireplace' }], ['Lawsons Home Center', -3285, -975, { shop: 'appliance' }]].forEach(([name, x, z, t], i) => d.points.push({ id: 9800950 + i, x, z, t: { ...t, name } }));
  // second, lower line of poles with telephone cables on the north side
  const close = (p, x, z, m) => { for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l2 = dx * dx + dz * dz || 1; let t = ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; if (Math.hypot(p[i] + dx * t - x, p[i + 1] + dz * t - z) < m) return true; } return false; };
  const side = d.roads.filter(r => r.car && r.name !== 'Promenade Killam Drive' && r.p[0] > -4700 && r.p[0] < -2400 && r.p[1] > -1700 && r.p[1] < -500);
  for (const [a, b, s, o] of [[-4125, -3205, 40, -7.35], [-3000, -2632, 38, -6]]) for (let x = a; x < b; x += s * .87) { const p = kilAt(x, o); if (!side.some(r => close(r.p, p[0], p[1], r.w / 2 + 1.8))) KIL_POLES.push(p); }
}
// share of the usual yard and street trees that really stand along the road
export function kilShare(x, z) { const m = kil(x, z); if (!m) return 1; const a = Math.abs(m.d); if (m.x < -3985 && m.d > 9) return 1; if (a > 62) return 1; return m.x > -3040 ? a < 11 ? .12 : .45 : m.d > 0 ? .06 : m.x < -3845 ? .08 : m.x < -3776 ? 1 : a < 11 ? .08 : .4; }
export const kilMown = (x, z) => { const m = kil(x, z); return !!m && (m.x < -3845 && m.x > -4330 ? m.d < 0 && m.d > -62 : m.x > -3776 && m.d < 0 && m.d > -45); };
const one = (x, d, n, s) => { const [a, b] = kilAt(x, d); return [a, b, a, b + .1, 1, n, s]; };
export const KIL_ROWS = [one(-2873, -12.5, 'whitespruce', 1.15), one(-2886, -13, 'whitespruce', .95), one(-2962, -13, 'whitespruce', .82), one(-2968, -13.5, 'whitespruce', .78), one(-3166, -11.5, 'whitespruce', 1.3), one(-2704, -11.5, 'norway', 1.05), one(-2766, -11.5, 'silver', 1.05), one(-2733, -15, 'cedar', 1.3), one(-2905, -14, 'silver', .95), one(-2913, -13.5, 'silver', 1), one(-2938, -14.5, 'norway', .85), one(-2621, 8.4, 'norway', .8), one(-2700, 13, 'crab', .9), one(-2780, 13.5, 'crab', 1), one(-2937, 14, 'elm', .85),
  one(-3055, -15, 'norway', 1), one(-3300, -13, 'silver', 1.1), one(-3294, -15, 'elm', 1.05), one(-3408, -13, 'whitespruce', 1.05), one(-3414, -14, 'norway', .95), one(-3560, -14, 'whitespruce', .9), one(-3646, -13, 'norway', .85), one(-3706, -13, 'whitespruce', .85), one(-3617, 20, 'pine', .95), one(-3609, 24, 'pine', .85), one(-3597, 23, 'pine', .75), one(-3580, 27, 'pine', .7), one(-3454, 42, 'birch', .9),
  one(-3856, -13, 'whitespruce', .85), one(-3848, -20, 'whitespruce', .9), one(-3893, -15, 'whitespruce', .8), one(-3915, -24, 'whitespruce', .7), one(-3975, -26, 'whitespruce', .65), one(-4231, -14, 'whitespruce', 1.05), one(-4110, -18, 'young', 1), one(-4128, -22, 'young', .9), one(-4075, -20, 'young', 1)];
// the main pole line with the lamps: south side to the bend before the highway, north side beyond
export const kilPoles = (name, x) => /Killam/.test(name) ? [0, x > -4150 ? 1 : -1] : null;
export function kilSpots() { const o = [], put = (x, d, n) => { const p = kilAt(x, d), s = d > 0 ? 1 : -1; o.push([p[0], p[1], n, Math.atan2(p[3] * s, -p[2] * s)]); }; for (const [x, d] of [[-2657, 6.2], [-2826, 6.2], [-2932, 6.2], [-3037, -9.5], [-3234, -7.6], [-3346, -7.6], [-3426, -7.6], [-3506, -7.6], [-3694, -7.6], [-3873, -7.6]]) put(x, d, 'hydrantr'); return o; }
