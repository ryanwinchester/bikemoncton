// McLaughlin Drive as the street survey saw it (docs/survey/mclaughlin.md): a side/along frame and corrections to the map data.
// t = metres from Elmwood Drive, d = metres to the right going north (+ = east side).
const P = [], S = [], q = { t: 0, d: 0 };
export const MORTON = 823.8, HENNESSEY = 2035.4, KELLY = 2572.1; // t of the crossings, measured on the map's centre line
export function mcl(x, z) { if (z > -1880 || z < -7400 || x > 380 || x < -2310 || !P.length) return null; let bd = 3600, hit = false;
  for (let i = 0; i < S.length - 1; i++) { const ax = P[i * 2], az = P[i * 2 + 1], dx = P[i * 2 + 2] - ax, dz = P[i * 2 + 3] - az, l2 = dx * dx + dz * dz; let t = ((x - ax) * dx + (z - az) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = x - ax - dx * t, b = z - az - dz * t, e = a * a + b * b; if (e >= bd) continue; bd = e; hit = true; q.t = S[i] + Math.sqrt(l2) * t; q.d = Math.sqrt(e) * (dx * b - dz * a > 0 ? 1 : -1); } return hit ? q : null; }
export function mclAt(t, d) { let i = 0; while (i < S.length - 2 && S[i + 1] < t) i++; const l = S[i + 1] - S[i], k = (t - S[i]) / l, ux = (P[i * 2 + 2] - P[i * 2]) / l, uz = (P[i * 2 + 3] - P[i * 2 + 1]) / l; return [P[i * 2] + ux * l * k - uz * d, P[i * 2 + 1] + uz * l * k + ux * d, ux, uz]; }
// second, lower pole line on the west side, Redmond Street to Hennessey Road: the main line with the lamps stands on the east side
export const MCL_POLES = [];
export function fixMclaughlin(d) {
  const R = d.roads.filter(r => r.car && r.c === 'secondary' && r.name === 'McLaughlin Drive').sort((a, b) => b.p[1] - a.p[1]); if (!R.length) return; P.length = S.length = MCL_POLES.length = 0;
  for (const r of R) for (let i = 0; i < r.p.length; i += 2) { const x = r.p[i], z = r.p[i + 1], n = P.length; if (n && Math.hypot(P[n - 2] - x, P[n - 1] - z) < .01) continue; S.push(n ? S[S.length - 1] + Math.hypot(P[n - 2] - x, P[n - 1] - z) : 0); P.push(x, z); }
  // town part: kerbs and sidewalks behind a strip of grass on both sides, a bike lane each way, one unbroken yellow line
  for (const r of R) { const z = (r.p[1] + r.p[r.p.length - 1]) / 2; if (z < -4135) continue; r.town = 1; r.w = 10.8;
    if (z < -2624 && z > -2706) { r.w = 11.6; r.l = 3; r.l3 = -1; } // at Morton Avenue: two lanes towards the lights, one away from them, no bike lane
    if (r.id === 71271505) r.zebra = [9.5]; if (r.id === 71271828) r.zebra = [59]; } // crosswalks at Grant Street and Southland Drive
  for (let t = MORTON + 118; t < HENNESSEY - 20; t += 43) { const p = mclAt(t, -(5.4 + 3.6)), g = d.roads.some(r => r.car && r.name !== 'McLaughlin Drive' && Math.abs(r.p[0] - p[0]) < 400 && Math.abs(r.p[1] - p[1]) < 400 && close(r.p, p[0], p[1], r.w / 2 + 1.6)); if (!g) MCL_POLES.push(p); }
}
const close = (p, x, z, m) => { for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l2 = dx * dx + dz * dz || 1; let t = ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; if (Math.hypot(p[i] + dx * t - x, p[i + 1] + dz * t - z) < m) return true; } return false; };
// lots seen by the survey and missing on the map
export const MCL_LOTS = [[-456.5, -3201, -449, -3184, -432, -3191, -438, -3202, -445, -3207, -452, -3213]];
// planted trees the survey names: [x0, z0, x1, z1, spacing, species, scale]
export const MCL_ROWS = [[-207.18, -2749.66, -227.78, -2783.37, 0.95, 'shrub', 0.5], [-208.22, -2749.06, -228.79, -2782.73, 1.05, 'shrub', 0.6], // flower bed before MacArthur's car park
  [-224, -2806, -252, -2853, 8, 'norway', .9], [-226, -2797, -238, -2812, 6, 'redspruce', .85], [-326, -2928, -318, -2912, 6, 'whitespruce', 1], [-337, -2925, -330, -2910, 7, 'whitespruce', .95],
  [-377, -3029, -397, -3062, 7, 'pine', 1.05], [-384, -3026, -402, -3056, 8, 'pine', .95], [-645, -3436, -638, -3425, 6, 'whitespruce', 1.05], [-655, -3449, -650, -3440, 6, 'whitespruce', 1], [-343, -2981, -343, -2980.9, 1, 'silver', 1.05], [-328, -2958, -328, -2957.9, 1, 'silver', 1],
  [-558, -3331, -563, -3339, 5, 'silver', .9], [-573, -3369, -581, -3382, 6.5, 'pine', .95], [-505, -3203, -505, -3202.9, 1, 'crimson', .8], [-477, -3230, -491, -3252, 11, 'norway', .85], [-257, -2884, -257, -2883.9, 1, 'norway', .6], [-292, -2938, -305, -2960, 9, 'norway', .85],
  [-70, -2589, -78, -2600, 6, 'whitespruce', .6], [-88, -2606, -88, -2605.9, 1, 'silver', .85], [-598, -3437, -625, -3482, 7, 'norway', .75]];
