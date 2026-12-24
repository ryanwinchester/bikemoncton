// Magnetic Hill Wharf Village after the survey (docs/survey/wharf.md): footprints the map lacks, the pond with its banks, the plank wharf on two levels as something to
// ride on (deck, ramp, steps, rails), car park, paths, fences, planting and lamps. Shapes standing on it: buildings/landmarks-wharf*.js. Everything here is a pure function
// of place, because the ground is also built in a background thread.
export const UP = 71.4, LOW = 70.4, POND = 69.3; // upper deck, lower deck, water
const dir = d => [Math.sin(d * Math.PI / 180), -Math.cos(d * Math.PI / 180)];
// local frame: u along compass deg, v 90 degrees clockwise from it (towards the pond)
export const Frame = (O, deg) => { const U = dir(deg), V = [-U[1], U[0]]; return { O, deg, U, V, at: (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v], uv: (x, z) => [(x - O[0]) * U[0] + (z - O[1]) * U[1], (x - O[0]) * V[0] + (z - O[1]) * V[1]] }; };
export const FA = Frame([-8587.5, -5385.1], 53), FB = Frame([-8562.2, -5412.2], 51), FC = Frame([-8541.3, -5406.6], 120); // pink to yellow; teal to red; barn to green
const flat = a => a.flat(), inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t); };
const dist = (p, x, z) => { let d = 1e9; for (let i = 0, n = p.length; i < n; i += 2) d = Math.min(d, segD(x, z, p[i], p[i + 1], p[(i + 2) % n], p[(i + 3) % n])); return inside(p, x, z) ? -d : d; }; // negative inside
const box = (F, u0, u1, v0, v1) => flat([F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]);

// ---------- footprints: LiDAR outlines cut along the roof lines, corrected on the City of Moncton's aerial photograph of 2026
const R4 = (F, ...q) => q.map(([u, v]) => F.at(u, v)), B = (id, name, p, t = 'retail') => ({ id, p: flat(p), t: { building: t, ...(name ? { name } : null) } });
export const HOUSES = [
  B(9740000, '', [[-8593.7, -5393.4], [-8586.9, -5398.4], [-8580.8, -5390.1], [-8587.5, -5385.1]]), // pink
  B(9740001, '', R4(FA, [4.3, -10.3], [8.45, -10.3], [8.45, -4.2], [13.6, -4.2], [13.6, -20.5], [4.3, -20.5])), // blue
  B(9740002, '', [[-8591.1, -5410.7], [-8586.6, -5414.1], [-8585.3, -5412.4], [-8584.3, -5413.2], [-8576.7, -5402.9], [-8581.5, -5399.3], [-8589.1, -5409.6], [-8589.9, -5409]]), // middle part
  B(9740003, '', [[-8582.5, -5410.7], [-8575.2, -5416.2], [-8570, -5409.3], [-8577.3, -5403.8]]), // yellow
  B(9740004, '', R4(FB, [0, -8.8], [6.2, -8.8], [6.2, -9.4], [14.4, -9.4], [14.4, -5.2], [6, -5.2], [6, 0], [0, 0])), // teal
  B(9740005, '', R4(FB, [6, -5.2], [13.7, -5.2], [13.7, -3.6], [18.55, -3.6], [18.55, 3], [6, 3])), // white
  B(9740006, '', R4(FB, [10.4, 3], [19.7, 3], [19.7, 12], [14.9, 12], [14.9, 10.8], [10.4, 10.8])), // red
  B(9740007, '', [[-8541.3, -5406.6], [-8535.5, -5416.6], [-8528.5, -5412.5], [-8534.3, -5402.5]]), // barn
  B(9740008, '', [[-8532.6, -5405.4], [-8528.8, -5412], [-8523, -5408.6], [-8526.8, -5402]]), // light blue
  B(9740009, '', [[-8528, -5400.1], [-8523.4, -5407.9], [-8519.5, -5405.6], [-8524.1, -5397.8]]), // purple
  B(9740010, '', [[-8526, -5394.4], [-8520.7, -5403.6], [-8514.5, -5400], [-8519.8, -5390.8]]), // mint green
  B(9740011, '', [[-8612.8, -5392.7], [-8605.5, -5394.6], [-8603, -5385.5], [-8610.4, -5383.5]], 'yes'), // grey-roofed house in the trees
  B(9740012, '', [[-8620.1, -5369.7], [-8617.2, -5371.9], [-8615, -5369], [-8617.9, -5366.8]], 'roof'), // open booth of the hill
  B(9740013, '', [[-8558.7, -5333.2], [-8556.2, -5333.4], [-8555.9, -5330.9], [-8558.4, -5330.7]], 'kiosk'), // pay booth on the approach
  B(9740014, '', [[-8589.6, -5437.4], [-8587, -5439.3], [-8581.2, -5431.7], [-8583.8, -5430]], 'yes')]; // red-roofed pavilion

// ---------- the pond
export const SHORE = flat([[-8579, -5387.6], [-8577.7, -5385.6], [-8573, -5383.6], [-8568.1, -5382.2], [-8561.4, -5380.1], [-8555.5, -5375.9], [-8551.3, -5370.8], [-8548, -5366.6], [-8544.6, -5364.7], [-8539.6, -5367.9], [-8535, -5372.1], [-8531.2, -5376.3], [-8526.2, -5381.3], [-8522.4, -5384.3], [-8519.9, -5388], [-8521.2, -5390.5], [-8524.6, -5392.6], [-8527, -5396], [-8528, -5400], [-8534, -5402.5], [-8541.5, -5406.5], [-8552, -5410], [-8560, -5407.8], [-8563.5, -5404], [-8565, -5400.2], [-8567.2, -5396.9], [-8571.4, -5393.6], [-8575.4, -5390.6]]);
const near = p => p.some((v, i) => i % 2 === 0 && Math.abs(v + 8548) < 32 && Math.abs(p[i + 1] + 5386) < 26);
export const wharfWaters = list => list.filter(w => !near(w[0].map(v => v / 10))); // the mapped outline is 3-5 m off on two banks: wharfGround() makes the pond instead

// ---------- decks. Ramp: r = 0 at the head, 1 at the foot
const RA = [-8545.95, -5404.95], RB = [-8536.2, -5399.45], RL = Math.hypot(RB[0] - RA[0], RB[1] - RA[1]), RU = [(RB[0] - RA[0]) / RL, (RB[1] - RA[1]) / RL], RN = [RU[1], -RU[0]], RW = 1; // RN = its landward side
const ramp = (s, o) => [RA[0] + RU[0] * s + RN[0] * o, RA[1] + RU[1] * s + RN[1] * o];
export const RAMP = { at: ramp, L: RL, W: RW, deg: Math.atan2(RU[0], -RU[1]) * 180 / Math.PI };
export const STEPS = { F: Frame(FC.at(6.3, 0), 120), t0: .06, t1: 2.62, run: 1.8, n: 6 }; // u down the steps, v towards the pond; along the east end of the barn's front
// the last planks towards the car park climb half a metre
export const rise = (x, z) => { const [u, v] = FA.uv(x, z); return u > 25 && v < -18.5 ? Math.min(.5, (-18.5 - v) * .1) : 0; };
const SF = STEPS.F, MAIN = [[-8582, -5387.4], [-8566.7, -5398.1], [-8570.3, -5402.9], [-8565.7, -5406.4], [-8561.1, -5399.8], [-8552.95, -5405.95], [-8547.4, -5402.2], ramp(0, -RW), ramp(0, RW), SF.at(0, 2.69), SF.at(0, 0), FC.at(0, 0), FC.at(0, -8.9), FB.at(19.7, 11.6), FB.at(19.7, 12), FB.at(14.9, 12), FB.at(14.9, 10.8), FB.at(10.4, 10.8), FB.at(10.4, 3), FB.at(6, 3), FB.at(6, 0), FB.at(0, 0)];
export const UPPER = flat([...MAIN, FB.at(0, -8.8), [-8569, -5421.1], [-8571.9, -5424.3], [-8572.9, -5425.9], [-8575.7, -5423.7], [-8574.9, -5421.8], [-8574.3, -5419], [-8575.2, -5416.2], [-8570, -5409.3], [-8576.7, -5404.2], [-8576.7, -5402.9], [-8581.5, -5399.3], [-8579.3, -5396.4], [-8583.3, -5393.5], [-8580.8, -5390.1]]);
export const LOWER = flat([ramp(RL, RW), ramp(RL, -RW), [-8538.4, -5395], [-8527.8, -5389.3], [-8526.4, -5392.6], [-8523.3, -5391.2], [-8522.6, -5392.4], [-8526, -5394.4], [-8524.1, -5397.8], [-8528, -5400.1], [-8526.8, -5402], [-8532.6, -5405.4], SF.at(STEPS.run, 0), SF.at(STEPS.run, 2.69)]);
const inBox = (x, z) => x > -8604 && x < -8508 && z > -5434 && z < -5356;
const D = { y: 0, nx: 0, ny: 1, nz: 0, type: 'path' };
// the planks under a wheel at x, z that lie no higher than lim, or null
export function wharfDeck(x, z, lim = 1e9) {
  if (!inBox(x, z)) return null; const s = (x - RA[0]) * RU[0] + (z - RA[1]) * RU[1], o = (x - RA[0]) * RN[0] + (z - RA[1]) * RN[1]; let y, g = 0, ux = 0, uz = 0;
  if (s >= 0 && s <= RL && Math.abs(o) <= RW) { y = UP + (LOW - UP) * s / RL; g = (LOW - UP) / RL; ux = RU[0]; uz = RU[1]; }
  else { const [a, b] = SF.uv(x, z); if (a > 0 && a < STEPS.run && b >= 0 && b <= STEPS.t1) { y = UP + (LOW - UP) * a / STEPS.run; g = (LOW - UP) / STEPS.run; ux = SF.U[0]; uz = SF.U[1]; } else if (inside(UPPER, x, z)) y = UP + rise(x, z); else if (inside(LOWER, x, z)) y = LOW; else return null; }
  if (y > lim) return null; const l = Math.hypot(g, 1); D.y = y; D.nx = -g * ux / l; D.ny = 1 / l; D.nz = -g * uz / l; return { ...D }; }

// ---------- ground: pond bed, banks, hollow under the planks, and the last metres of the car park, which come down to the level of the deck
const TOWN = [UPPER, ...HOUSES.slice(0, 6).map(h => h.p)], G = { y: 0, wy: undefined, mud: 0 };
export function wharfGround(x, z, y) {
  if (!inBox(x, z)) return null; const p = dist(SHORE, x, z); let d = 99; for (const q of TOWN) d = Math.min(d, dist(q, x, z)); G.wy = undefined; G.mud = 0;
  y = Math.min(y, UP + rise(x, z) - .02 + .085 * Math.max(0, d)); // the yards behind the houses and the way in from the car park
  if (p < 0) { y = POND - .12 - Math.min(1.5, -p * .42); G.wy = POND; G.mud = 1; }
  else { const hold = POND + .16 + Math.min(.3, p * .16), k = p < 3 ? 1 : p < 7 ? (7 - p) / 4 : 0; y = Math.min(y, POND + .08 + p * .52); if (y < hold && k) y += (hold - y) * k; if (p < 1.6) G.wy = POND; G.mud = p < 1.2 ? 1 - p / 1.2 : 0; }
  if (d < 1.2 || inside(LOWER, x, z)) { const w = wharfDeck(x, z); if (w) { y = Math.min(y, w.y - .4); G.mud = Math.max(G.mud, .8); } }
  G.y = y; return G; }

// ---------- rails: [points, height of the planks at each point, kind]. 'rail' posts with top board, mesh and rope; 'rope' posts with a hanging rope
const lvl = (L, y) => L.map(p => [...p, y]);
export const RAILS = [
  { k: 'rail', water: 1, p: [...lvl([[-8580.7, -5389.9], [-8582, -5387.4], [-8566.7, -5398.1], [-8570.3, -5402.9], [-8565.7, -5406.4], [-8561.1, -5399.8], [-8552.95, -5405.95], [-8547.4, -5402.2], ramp(0, -RW)], UP), [...ramp(RL, -RW), LOW], ...lvl([[-8538.4, -5395], [-8527.8, -5389.3], [-8526.4, -5392.6], [-8523.3, -5391.2], [-8522.6, -5392.4]], LOW)] },
  { k: 'rail', bare: 1, p: [[...ramp(.4, RW), UP - .04], [...ramp(RL, RW), LOW]] }, // between ramp and landing
  { k: 'rail', p: lvl([FC.at(-.1, -8.6), FB.at(19.6, 11.7)], UP) }, // dead end between red shop and barn
  { k: 'rope', p: [[-8575.1, -5416.5], [-8574.4, -5419], [-8575, -5421.8], [-8575.6, -5423.6]].map(p => [...p, UP + rise(...p)]) }, { k: 'rope', p: [[-8568, -5419.6], [-8569, -5421], [-8571.9, -5424.2], [-8572.8, -5425.7]].map(p => [...p, UP + rise(...p)]) }];
// things that stop a bicycle: [x, z, radius]; filled by the furniture below
export const POSTS = [];
const H = { nx: 0, nz: 0, depth: 0 }, LINES = []; for (const r of RAILS) for (let i = 0; i + 1 < r.p.length; i++) LINES.push([r.p[i], r.p[i + 1]]);
export function wharfHit(x, z, r, y) { // push-out from rails and furniture
  if (!inBox(x, z) && !(x > -8740 && x < -8500 && z > -5530 && z < -5240)) return null; let bd = 0; const put = (dx, dz, d, k) => { if (k > bd) { bd = k; H.nx = dx / (d || 1e-4); H.nz = dz / (d || 1e-4); H.depth = k; } };
  if (inBox(x, z)) for (const [a, b] of LINES) { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const h = a[2] + (b[2] - a[2]) * t; if (y !== undefined && (y > h + 1.1 || y < h - 1.9)) continue; const ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = Math.hypot(ex, ez); put(ex, ez, d, r + .1 - d); }
  for (const [px, pz, pr, py] of POSTS) { if (Math.abs(px - x) > 6 || y !== undefined && py !== undefined && Math.abs(y - py) > .9) continue; const d = Math.hypot(x - px, z - pz); put(x - px, z - pz, d, r + pr - d); }
  return bd > 0 ? H : null; }

// ---------- furniture: where it stands (shapes in buildings/landmarks-wharf-deck.js). [kind, x, z, compass heading, height of the floor, extra]
export const SETS = [[-8572.9, -5402.6, 0x24407e], [-8575.7, -5400.6, 0xc7a878], [-8570.4, -5399.1, 0x6f62c4], [-8575.3, -5397.9, 0xe8755f], [-8572.5, -5396.7, 0x3f8f58], [-8577.3, -5396.3, 0xb3262c], [-8574.8, -5395, 0x24407e], [-8576.9, -5393.2, 0xe8755f], [-8579.3, -5391.6, 0x6f62c4]]; // patio tables of April 2026, umbrellas as in the summer pictures
export const CANOPIES = [], GREYS = [[-8555.7, -5406.6, 0xf0f0ec], [-8559.4, -5404.3, 0xe8755f]], BENCHES = [[-8534, -5396, 0xcfe3c4], [-8532.2, -5395.1, 0x7d4a7d], [-8530.3, -5394.2, 0x44598c], [-8528.1, -5392.9, 0xf0c93a], [-8532.4, -5403.8, 0xe9e6ee], [-8530.7, -5402.7, 0xe9e6ee], [-8529, -5401.6, 0xe9d3cf]];
export const BONE = { x: -8546, z: -5405.2, deg: 120, w: 1.7 }, BOAT = { x: FB.at(13.3, 13.45)[0], z: FB.at(13.3, 13.45)[1], deg: 141 }, HEX = [-8537, -5395.6], BARREL = [-8547.1, -5407.1], RING = [-8550.5, -5404.1];
for (const [x, z] of SETS) POSTS.push([x, z, .5, UP]); for (const [x, z] of CANOPIES) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const f = Frame([x, z], 51), q = f.at(a * 1.4, b * 1.4); POSTS.push([...q, .06, UP]); }
for (const [x, z] of BENCHES) POSTS.push([x, z, .85, LOW]); for (const [x, z] of GREYS) POSTS.push([x, z, .9, UP]); POSTS.push([...HEX, 1, LOW], [...BARREL, .36, UP]); { const f = Frame([BOAT.x, BOAT.z], BOAT.deg); for (const s of [-.8, 0, .7]) POSTS.push([...f.at(s, 0), s > .5 ? .5 : .75, UP]); const g = Frame([BONE.x, BONE.z], BONE.deg); for (const s of [-1, 1]) POSTS.push([...g.at(0, s * BONE.w), .16, UP]); }

// ---------- car park and paths
export const WHF_LOTS = [flat([[-8605, -5409.5], [-8597.2, -5409.6], [-8596.2, -5412], [-8590, -5416.6], [-8584.5, -5420.2], [-8582.2, -5422.6], [-8580.6, -5426.8], [-8575.8, -5423.8], [-8572.8, -5426], [-8571.6, -5428.6], [-8573, -5432.5], [-8580, -5436], [-8606, -5420]]), flat([[-8655.9, -5488.8], [-8646.4, -5470.5], [-8649, -5469.7], [-8633.8, -5444.3], [-8629, -5445], [-8619, -5430], [-8606, -5411], [-8640, -5480]])]; // asphalt between the car park, the yards behind the houses and the first plank
const ISLES = [[[-8639.6, -5480.2], [-8638.6, -5483.6], [-8634, -5487.2], [-8630.8, -5486.6], [-8629.8, -5483.6], [-8631.6, -5480.8], [-8637, -5477.2]], [[-8623.7, -5492.8], [-8613.8, -5498.7], [-8612, -5497.4], [-8609.2, -5488.2], [-8611.4, -5488]], [[-8621.8, -5450.6], [-8619.4, -5453.4], [-8611.6, -5456], [-8609.4, -5454], [-8608, -5450.6], [-8609.4, -5448.4], [-8617.2, -5443.9], [-8619.6, -5444.8]], [[-8603.4, -5420.4], [-8602.8, -5422.6], [-8594.6, -5427.6], [-8592.6, -5426.8], [-8592, -5424.4], [-8593.4, -5422.2], [-8600.6, -5418.8]], [[-8606, -5504], [-8602, -5508.6], [-8596, -5508.8], [-8588, -5507.4], [-8580, -5506.4], [-8575.5, -5499], [-8576, -5491], [-8575, -5482], [-8571, -5470], [-8562, -5454], [-8560.6, -5446.4], [-8564.4, -5443], [-8568.4, -5444.6], [-8572.6, -5449.6], [-8578.6, -5461], [-8581.4, -5465], [-8586, -5464.6], [-8586, -5470], [-8583.4, -5475], [-8590, -5485.6], [-8591.4, -5490.6], [-8597.4, -5498.4], [-8605.8, -5500]], [[-8585, -5438.2], [-8580, -5437.2], [-8575.6, -5435], [-8576, -5433.6], [-8579.2, -5432], [-8582.6, -5429.2], [-8584, -5429.4], [-8590, -5437.6]]].map(flat);
const bar = (a, b, w = .05) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * w, nz = dx / l * w; return [a[0] + nx, a[1] + nz, b[0] + nx, b[1] + nz, b[0] - nx, b[1] - nz, a[0] - nx, a[1] - nz]; };
function paint(R) { // painted lines and bays as the 2026 photograph shows them, filed with the nearest lane of the car park
  const lanes = [97475784, 97512820, 97512827, 97512832, 97512819, 71677622].map(i => R.get(i)).filter(Boolean); for (const r of lanes) { r.bays = []; r.bayLines = []; } const own = (x, z) => { let b = lanes[0], d = 1e9; for (const r of lanes) for (let i = 0; i < r.p.length - 2; i += 2) { const q = segD(x, z, r.p[i], r.p[i + 1], r.p[i + 2], r.p[i + 3]); if (q < d) { d = q; b = r; } } return b; };
  const line = (a, b, w) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7)); for (let i = 0; i < n; i++) { const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = P(i / n), q = P((i + 1) / n); own((p[0] + q[0]) / 2, (p[1] + q[1]) / 2).bayLines.push([bar(p, q, w), 0, .42, 1]); } };
  // a row of bays from a to b along its spine, n of them, d deep to one side (dir), slanted by nothing
  const row = (a, b, n, d, sd, spine) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, nx = -uz * sd, nz = ux * sd, st = l / n; if (spine) line(a, b); for (let i = 0; i <= n; i++) { const p = [a[0] + ux * st * i, a[1] + uz * st * i]; line(p, [p[0] + nx * d, p[1] + nz * d]); if (i < n) { const x = p[0] + ux * st / 2 + nx * d * .5, z = p[1] + uz * st / 2 + nz * d * .5; own(x, z).bays.push({ x, z, yaw: Math.atan2(nx, -nz), w: st, l: d }); } } };
  for (const s of [1, -1]) { row([-8633.8, -5478.9], [-8618, -5454.2], 10, 5.8, s, s > 0); row([-8612.4, -5445.7], [-8599.6, -5425.3], 8, 5.8, s, s > 0); } // two double rows between the islands
  row([-8602.9, -5495.8], [-8589.9, -5474.1], 9, 5.2, -1); row([-8647.9, -5466.9], [-8634.4, -5445.4], 9, 4.2, -1); // along the east island and the west edge
  for (let i = 0; i < 8; i++) { const t = i / 7; line([-8619.3 + 25.2 * t, -5485.3 + 40 * t], [-8602 + 24.5 * t, -5480 + 40.4 * t], .055); } for (let i = 0; i < 7; i++) { const t = i / 6; line([-8633.6 - 26.8 * t, -5521 + 16.7 * t], [-8615.7 - 26.3 * t, -5515.8 + 17.1 * t], .055); } // long slanted bays for caravans and coaches
  { const a = [-8579.8, -5458.4], b = [-8570.3, -5443.6]; line(a, b, .1); for (let i = 0; i < 5; i++) { const t = i / 4, p = [a[0] + 9.5 * t, a[1] + 14.8 * t]; line(p, [p[0] + 4.9, p[1] - 3.1], .07); } } // four wide bays with a white border
  for (const [x, z] of [[-8579.3, -5430.1], [-8578.4, -5429], [-8577.6, -5428], [-8576.7, -5426.9], [-8575.8, -5425.8]]) own(x, z).bayLines.push([bar([x - 1, z + .72], [x + 1, z - .72], .3), 0, .3, 1]); // crossing to the first plank
  { const z0 = R.get(71677630); if (z0) { z0.bays = []; z0.bayLines = []; for (let i = 0; i < 9; i++) { const x = -8582.9 + i * 1.27, z = -5504.8 + i * .6; z0.bayLines.push([bar([x - .35, z + 1.15], [x + .35, z - 1.15], .3), 0, .3, 1]); } } } // zebra to the zoo entrance
  { const r = R.get(758457327); if (r) { r.bays = []; const L = r.bayLines = [[bar([-8613.1, -5344.4], [-8605.9, -5351], .22), 0, .3, 1]]; for (const [a, b] of [[[-8613, -5344.5], [-8606.4, -5337.8]], [[-8610.7, -5346.7], [-8598, -5333.9]], [[-8608.2, -5348.9], [-8595.4, -5336.2]]]) for (let i = 0; i < 3; i++) L.push([bar([a[0] + (b[0] - a[0]) * i / 3, a[1] + (b[1] - a[1]) * i / 3], [a[0] + (b[0] - a[0]) * (i + 1) / 3, a[1] + (b[1] - a[1]) * (i + 1) / 3], .06), 0, .35, 1]); L.push([bar([-8596.2, -5327.3], [-8588.6, -5336.2], .16), 1, .2, 1]); } } // stop line, three lanes, rubber bump
  { const r = R.get(758457325); if (r) { r.bays = []; const L = r.bayLines = [], A = [[-8578.3, -5339.7], [-8566, -5336.6], [-8559.2, -5334.4]], C = [[-8578.3, -5339.7], [-8566.4, -5334.6], [-8559, -5331.6]], D2 = [[-8554.9, -5333], [-8550.4, -5329.8], [-8546.4, -5325.4]], E = [[-8555.4, -5330.6], [-8551, -5328.2], [-8546.4, -5325.4]]; for (const P of [A, C, D2, E]) for (let i = 0; i < 2; i++) L.push([bar(P[i], P[i + 1], .06), 1, .3, 1]); for (const [P, Q] of [[A, C], [D2, E]]) for (let i = 1; i < 8; i++) { const t = i / 8 * 2, k = Math.min(1, t | 0), f = t - k, at = (Z, g) => [Z[k][0] + (Z[k + 1][0] - Z[k][0]) * g, Z[k][1] + (Z[k + 1][1] - Z[k][1]) * g]; L.push([bar(at(P, f), at(Q, Math.max(0, f - .12)), .06), 1, .3, 1]); } } } // hatching before and after the pay booth
}
const MOWN = flat([[-8636, -5414], [-8605, -5411], [-8600, -5419], [-8585, -5427], [-8566, -5434], [-8551, -5449], [-8541, -5448], [-8527, -5435], [-8505, -5419], [-8497, -5404], [-8499, -5388], [-8508, -5377], [-8524, -5357], [-8524, -5334], [-8541, -5339], [-8556, -5352], [-8562, -5367], [-8582, -5369], [-8592, -5352], [-8612, -5346], [-8619, -5362], [-8633, -5382]]);
export function fixWharf(d) {
  for (const h of HOUSES) d.buildings.push({ ...h, p: h.p.slice() });
  const R = new Map(d.roads.map(r => [r.id, r])), T = (i, o) => { const r = R.get(i); if (r) Object.assign(r, o); };
  T(71696549, { w: 3.4 }); T(71677630, { w: 7.4, l: 2 }); T(71677270, { w: 4.8 }); T(758457324, { w: 7.6 }); T(71677336, { w: 7.8 }); // widths of the 2026 photograph
  paint(R); const lot = d.areas.find(a => a.id === 97475788); if (lot) lot.h = [...(lot.h || []), ...ISLES]; // grass islands
  const pond = d.areas.find(a => a.id === 97516295); if (pond) pond.p = SHORE.slice(); for (const p of d.points) if (p.id === 13376898796 || p.id === 852249172) p.t = {};
  let node = -9740000, wid = 9740500, id = 9740600; const way = (p, o) => d.roads.push({ id: wid++, c: 'footway', w: 2.4, l: 0, car: 0, surface: 'asphalt', p: flat(p), n: p.map(() => node--), ...o }), fence = (p, t) => d.lines.push({ id: id++, p: flat(p), t: { barrier: 'fence', fence_type: 'chain_link', ...t } });
  way([[-8619, -5412], [-8615.5, -5407], [-8614.4, -5402], [-8614, -5390], [-8612.5, -5377], [-8611, -5366]]); // past the grey house to the booth of the hill
  way([[-8576.8, -5427.4], [-8574.2, -5424.6], [-8571.8, -5418.6], [-8568.4, -5411], [-8563, -5409.4], [-8558, -5407.5], [-8549.5, -5409.6], [-8545, -5408.2], [-8542.6, -5406.4]], { bridge: 1, wharf: 1, w: 3, name: 'Wharf Village' }); // the walk over the planks: no path is drawn, people and "back to the road" use it
  way([[-8568.4, -5411], [-8569, -5406.8], [-8573.5, -5401.4], [-8579.2, -5393.4]], { bridge: 1, wharf: 1, w: 2.4, name: 'Wharf Village' }); { const a = d.roads[d.roads.length - 2], b = d.roads[d.roads.length - 1]; b.n[0] = a.n[3]; }
  fence([[-8586.1, -5385.7], [-8575.6, -5381.3], [-8561.4, -5377.1], [-8554.7, -5372.5], [-8550.1, -5366.7], [-8543.8, -5361.6], [-8537.9, -5358], [-8528.4, -5353.2]], { height: '1.2', black: 1 }); fence([[-8519.8, -5391.6], [-8513.2, -5388], [-8516, -5378.8]], { height: '1.2', black: 1 });
  fence([[-8500, -5388], [-8498, -5404], [-8506, -5418], [-8528, -5434], [-8542, -5447]], { height: '1.8' });
}
export function fixWharfGround(d) { const m = d.meta, lm = m.landcover, C = lm.classes, g = d.landcoverGrid; for (let j = Math.floor((-5452 - m.z0) / lm.step); j <= (-5330 - m.z0) / lm.step; j++) for (let i = Math.floor((-8640 - m.x0) / lm.step); i <= (-8494 - m.x0) / lm.step; i++) { const x = m.x0 + (i + .5) * lm.step, z = m.z0 + (j + .5) * lm.step, k = j * lm.nx + i; if (g[k] === C.road || !inside(MOWN, x, z)) continue; g[k] = inside(SHORE, x, z) ? C.water : C.park; } }

// ---------- planting: only what the survey saw
export const wharfShare = (x, z) => (x + 8559.6) ** 2 + (z + 5257.2) ** 2 < 170 || (x + 8500.5) ** 2 + (z + 5309.5) ** 2 < 100 ? 0 :  x > -8640 && x < -8490 && z > -5455 && z < -5325 && inside(MOWN, x, z) ? 0 : 1;
const t1 = (x, z, n, s) => [x, z, x, z + .1, 1, n, s];
export const ROSES = [[-8581, -5385.2], [-8574, -5382.4], [-8568, -5380.9], [-8560.6, -5378.3], [-8554.4, -5373.6], [-8549.4, -5367.4], [-8545, -5363]];
export const WHF_ROWS = [
  ...[[-8568.6, -5425.2, .8], [-8569.8, -5430.6, .82], [-8580.8, -5424, .82], [-8578, -5420.2, .74], [-8584.8, -5418.6, .72], [-8562, -5438, .8], [-8560, -5432.4, .74], [-8574, -5358.4, .8], [-8550, -5306.6, .8], [-8553.6, -5309, .7], [-8628, -5350.8, .85], [-8625.6, -5347, .7], [-8612.6, -5300, .85]].map(([x, z, s]) => t1(x, z, 'whitespruce', s)),
  ...[[-8601.5, -5419.8], [-8607, -5409], [-8604.6, -5399.4], [-8606.5, -5377], [-8600.4, -5366.4], [-8618, -5380.5], [-8626, -5397], [-8634, -5390], [-8543.6, -5426.6], [-8536.6, -5419.4], [-8555.6, -5431], [-8524.6, -5417.4], [-8511, -5400.4], [-8512.6, -5414.6], [-8598.8, -5315.6], [-8589, -5315], [-8530.4, -5327.3], [-8538, -5333.2], [-8516.7, -5338.6], [-8512.8, -5353]].map(([x, z], i) => t1(x, z, ['norway', 'redmaple', 'silver', 'redmaple'][i % 4], [.72, .66, .5, .62][i % 4])),
  ...[[-8538.7, -5452], [-8595, -5504], [-8589.5, -5491.4], [-8595, -5347.6], [-8603.4, -5333]].map(([x, z]) => t1(x, z, 'crimson', .62)), t1(-8594, -5379, 'pine', .78), t1(-8578.4, -5377.4, 'crab', .8), t1(-8640, -5374.5, 'pine', .6),
  ...[[-8567, -5358], [-8563.4, -5354.6], [-8559.6, -5350.8], [-8564.6, -5350.6], [-8568.6, -5353.4], [-8566, -5324.6], [-8561.4, -5321.4], [-8557, -5318], [-8558.6, -5324], [-8553, -5314.6], [-8562.4, -5327.4]].map(([x, z], i) => t1(x, z, i % 3 ? 'wbirch' : 'aspen', .58 + (i % 4) * .07)), // thickets on the two tree islands
  // the belt along the pond: wild roses, lupins and bushes
  ...(() => { const P = ROSES, o = []; let k = 0; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.7); for (let j = 0; j < n; j++, k++) { const t = j / n, s = (k * 7 % 5 - 2) * .32; if (k % 9 === 7) continue; o.push(t1(a[0] + (b[0] - a[0]) * t + s * .5, a[1] + (b[1] - a[1]) * t - s, k % 3 === 1 ? 'shrub' : 'bloom', k % 3 === 1 ? .7 + (k % 4) * .1 : 1.05 + (k % 5) * .1)); } } return o; })(),
  ...[[-8534.4, -5367.6], [-8536.2, -5366.4], [-8528.4, -5371.4], [-8521.6, -5380.6], [-8519.2, -5384], [-8518.2, -5387.6], [-8583.4, -5386.2], [-8584.8, -5383.4], [-8590, -5371], [-8587.6, -5369.4]].map(([x, z], i) => t1(x, z, 'shrub', .85 + (i % 3) * .2)), ...[[-8576.2, -5418.4], [-8576.8, -5419.4], [-8577.6, -5417.6]].map(([x, z]) => t1(x, z, 'bloom', 1.1))];
export const wharfLit = (x, z) => x > -8645 && x < -8490 && z > -5515 && z < -5290; // every lamp in here is placed by hand
export const wharfSpots = () => [[-8511.1, -5305.2, .6], [-8556.5, -5370.3, 2.6], [-8590.3, -5360.5, 1.9], [-8508.5, -5404, 1.4], [-8563.8, -5447.6, .8], [-8583.7, -5488.2, 1.2], [-8631, -5334.5, 1], [-8595, -5306.7, 2.4], [-8569.7, -5326.7, 2]].map(([x, z, a]) => [x, z, 'bluelamp', a, { any: 1 }]).concat([[-8625.2, -5402.5, 'picnic', .3, { any: 1 }], [-8622.5, -5392.4, 'picnic', .1, { any: 1 }]]);
// black mesh between the posts of the rails: quads for the fence layer of the ground, one per side of a chunk
export function wharfMesh(x0, z0, size) { const o = []; if (x0 > -8500 || x0 + size < -8600 || z0 > -5380 || z0 + size < -5425) return o; for (const R of RAILS) if (R.k === 'rail' && !R.bare) for (let i = 0; i + 1 < R.p.length; i++) { const [a, b] = [R.p[i], R.p[i + 1]], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (mx < x0 || mx >= x0 + size || mz < z0 || mz >= z0 + size) continue; o.push([[a[0], a[2] + .06, a[1]], [a[0], a[2] + 1.03, a[1]], [b[0], b[2] + 1.03, b[1]], [b[0], b[2] + .06, b[1]]]); } return o; }
