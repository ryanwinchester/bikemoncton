// Hildegard Drive as the street survey saw it (docs/survey/hildegard.md): a side/along frame for everything placed beside it, and corrections to the map data.
// t = metres along the centre line from Ryan Street, d = metres to the right going that way (+ = east side).
const P = [-5262.6, -2281, -5264.9, -2288.2, -5288.2, -2340.7, -5350.7, -2446.3, -5355.8, -2452.2, -5393.3, -2516.3, -5406.1, -2549, -5407.7, -2573, -5401.3, -2599.2, -5388.8, -2622.5, -5316.7, -2706.2, -5305.9, -2717.4, -5183.1, -2855.4, -5128.3, -2916.9, -5023.1, -3035.1, -5010.4, -3048.4, -4916.1, -3153.7, -4863, -3212.9, -4852.6, -3224.2, -4806.9, -3273.8];
const S = [0]; for (let i = 0; i < P.length - 2; i += 2) S.push(S[i / 2] + Math.hypot(P[i + 2] - P[i], P[i + 3] - P[i + 1]));
const HW = 3.5, WALK = 1.7, KERB = .15, q = { t: 0, d: 0, nx: 0, nz: 0 };
// place of a point in the frame, or null when more than 70 m away. The answer is one reused object.
export function hild(x, z) {
  if (x < -5480 || x > -4735 || z < -3345 || z > -2210) return null; let bd = 4900; let hit = false;
  for (let i = 0; i < P.length - 2; i += 2) { const dx = P[i + 2] - P[i], dz = P[i + 3] - P[i + 1], l2 = dx * dx + dz * dz; let t = ((x - P[i]) * dx + (z - P[i + 1]) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = x - P[i] - dx * t, b = z - P[i + 1] - dz * t, e = a * a + b * b; if (e >= bd) continue; bd = e; hit = true; const l = Math.sqrt(l2); q.t = S[i / 2] + l * t; q.d = Math.sqrt(e) * (dx * b - dz * a > 0 ? 1 : -1); q.nx = -dz / l; q.nz = dx / l; }
  return hit ? q : null;
}
export function hildAt(t, d) { let i = 0; while (i < S.length - 2 && S[i + 1] < t) i++; const l = S[i + 1] - S[i], k = (t - S[i]) / l, ux = (P[i * 2 + 2] - P[i * 2]) / l, uz = (P[i * 2 + 3] - P[i * 2 + 1]) / l; return [P[i * 2] + ux * l * k - uz * d, P[i * 2 + 1] + uz * l * k + ux * d, -uz, ux]; } // x, z, normal to the east side
const at = (x, z) => hild(x, z).t;
export const RENNICK = S[3], MAILHOT = at(-5316.7, -2706.2), IVY = at(-5023.1, -3035.1), LAFORGE = at(-4863, -3212.9), END = S[S.length - 1];
const off = (t, m) => Math.abs(t - IVY) > m;
// the back yards of Barrieau Road, from Mailhot Avenue to Laforge Street: mown verge, then scrub
const back = (x, z, a, b) => { const h = hild(x, z); return !!h && h.d > a && h.d < b && h.t > MAILHOT + 12 && h.t < LAFORGE - 11 && off(h.t, 11); };
export const eastBand = (x, z) => back(x, z, 0, 21), thicket = (x, z) => back(x, z, 8.4, 19);
// the curve north of Rennick Road: birch, aspen and spruce close to both kerbs, a row of dark spruce first on the east side
export const grove = (x, z) => { const h = hild(x, z); return !!h && (h.d > 17.5 && h.d < 29 && h.t > 214 && h.t < 440 || h.d > 9 && h.d < 13 && h.t > 268 && h.t < 440 || h.d < -9 && h.d > -23 && h.t > 366 && h.t < 452); };
export const SPRUCES = []; for (let t = 266; t < 432; t += 3.7) SPRUCES.push(hildAt(t, 15.2));
export const STAKED = []; for (let t = MAILHOT + 17; t < LAFORGE - 14; t += 13.6) if (off(t, 13)) STAKED.push(hildAt(t, 6.5));
// furniture seen from the road: [x, z, kind, direction it looks (east normal or its opposite)]
export const SPOTS = [];
{ const put = (t, d, n, s = 1, o) => { const p = hildAt(t, d); SPOTS.push([p[0], p[1], n, Math.atan2(p[2] * s, p[3] * s), o]); };
  for (const p of STAKED) SPOTS.push([p[0], p[1], 'stakes', Math.atan2(p[2], p[3])]);
  for (let t = 60, k = 0; t < END - 40; t += 53, k++) if (off(t, 9) && Math.abs(t - MAILHOT) > 9 && Math.abs(t - RENNICK) > 12) put(t, -(HW + KERB + WALK + .45), 'poleb', 1); // short bare poles, west side
  for (const [x, z] of [[-5246, -2785], [-5098, -2960], [-4970, -3095]]) put(at(x, z), -(HW + KERB + WALK + .75), 'bench', 1);
  put(653, -19, 'flagpole', 1, { flag: 'flagca' }); put(657.5, -19, 'flagpole', 1, { flag: 'flagbl' }); for (const [t, d] of [[688, -13], [700, -13], [688, -24], [700, -26]]) put(t, d, 'tallcrook', t < 690 ? -1 : 1); // St. Andrew's: flags, lamps of its lot
}

// ---------- map corrections, once after loading
const WALKS = new Set([615439757, 615439761, 615439764]);
export function fixHildegard(d) {
  // the west sidewalk lies against the kerb, with no grass between
  const key = (x, z) => x + ',' + z, moved = new Map(), o = -(HW + KERB + WALK / 2 - .16);
  for (const r of d.roads) if (WALKS.has(r.id)) { const N = [], p = r.p; for (let i = 0; i < p.length; i += 2) { const m = i ? Math.max(1, Math.ceil(Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 4)) : 1; for (let k = 1; k <= m; k++) { const x = i ? p[i - 2] + (p[i] - p[i - 2]) * k / m : p[0], z = i ? p[i - 1] + (p[i + 1] - p[i - 1]) * k / m : p[1], h = hild(x, z); let X = x, Z = z; if (h && h.d < 0 && h.d > -9 && h.t < END - 16 && h.t > 14) { X = +(x + h.nx * (o - h.d)).toFixed(2); Z = +(z + h.nz * (o - h.d)).toFixed(2); } if (k === m) moved.set(key(x, z), [X, Z]); N.push(X, Z); } } r.p = N; r.sw = WALK; }
  for (const r of d.roads) if (!r.car && !WALKS.has(r.id)) for (const i of [0, r.p.length - 2]) { const m = moved.get(key(r.p[i], r.p[i + 1])); if (m) { r.p[i] = m[0]; r.p[i + 1] = m[1]; } } // what joined it still does
  // the transmission line near the road stands on wooden frames, not steel lattice
  for (const p of d.points) if (p.t.power === 'tower' && p.x > -5470 && p.x < -5200 && p.z > -2620 && p.z < -2460) p.t.material = 'wood';
}
// almost no house opens to the street: only the bungalow at Ivy Road keeps a driveway onto it (Rennick Road and south were not judged)
export const fixHildDrives = l => l.filter(r => { const h = hild(r.x0, r.z0); return !(h && Math.abs(h.d) < 5.5 && h.t > RENNICK + 14 && h.t < LAFORGE - 8 && !(h.d < 0 && h.t > IVY + 8 && h.t < IVY + 34)); });
