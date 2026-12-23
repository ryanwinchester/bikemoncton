// Queen Street and Church Street as the street survey saw them (docs/survey/queen.md, church.md): pavements at the kerbs, yellow line, wires, lamps, planting.
// Local frame of the crossing of the two streets: u = metres east along Queen Street, v = metres north along Church Street.
import { SIDE } from './mountain.js';
import { beside } from './survey-roads.js';
export const QC0 = [-19.7, -204.1], QU = [.9553, -.2957], QV = [-.2957, -.9553];
export const qc = (u, v) => [QC0[0] + QU[0] * u + QV[0] * v, QC0[1] + QU[1] * u + QV[1] * v];
const uv = (x, z) => [(x - QC0[0]) * QU[0] + (z - QC0[1]) * QU[1], (x - QC0[0]) * QV[0] + (z - QC0[1]) * QV[1]];
const QUEEN = /^Rue Queen Street$/, CHURCH = /^Rue Church Street$/;
const PQ = [-384.7, -130.6, -331.3, -119.2, -318.8, -116.5, -306.4, -117.4, -201, -149, -180.6, -155.8, -164.5, -160.1, -142.7, -166.6, -19.7, -204.1, 61.2, -229.6, 144, -254.9, 181.9, -266.2, 221.2, -278, 258.4, -289.3, 295.4, -300.6, 336, -312.5, 366.3, -322.9, 379.6, -328.2, 393, -337, 405.7, -347.3, 415.1, -351.8, 439.9, -359];
const PC = [20.4, -68.4, -.8, -139.5, -19.7, -204.1, -58, -327.6, -92.2, -442.7, -110.9, -503.6, -124, -545.2, -147.7, -625.3, -158.6, -662, -180.4, -741.6, -182.1, -760.7, -169.2, -824.4, -152.3, -897.5, -128, -1001.2, -116.7, -1051.5, -94, -1149.6, -78.3, -1228.7];
const a = {}, b = {}, inQ = (x, z) => x > -410 && x < 470 && z > -420 && z < -60, inC = (x, z) => x > -250 && x < 80 && z > -1260 && z < -50;
// nearest of the two streets: { d: metres from its centre line, s: +1 Queen, -1 Church }, or null beyond 60 m
function near(x, z) { let d = 60, s = 0; if (inQ(x, z)) { beside(PQ, x, z, a); if (Math.abs(a.off) < d) { d = Math.abs(a.off); s = 1; } } if (inC(x, z)) { beside(PC, x, z, b); if (Math.abs(b.off) < d) { d = Math.abs(b.off); s = -1; } } return s ? { d, s, m: s > 0 ? a : b } : null; }

export function fixQueen(d) {
  const R = d.roads.filter(r => r.car && r.c === 'residential' && (QUEEN.test(r.name || '') || CHURCH.test(r.name || ''))); if (!R.length) return;
  // pavements right behind both kerbs; one unbroken yellow line, except on the lower block of Church Street and west of Robinson Street, where none was seen
  for (const r of R) { const x = (r.p[0] + r.p[r.p.length - 2]) / 2, z = (r.p[1] + r.p[r.p.length - 1]) / 2; r.mtn = 2; if (QUEEN.test(r.name) ? x > -331 : z < -205) r.yl = 1; delete r.cycleway; }
  // the ground draws those pavements, so the mapped ones along the streets go; what joined them ends on the new line
  const HW = 4.2, moved = new Map(), key = (x, z) => x + ',' + z, hit = (x, z) => { const m = near(x, z); return m && m.d < 11 && z > -752 && !(m.s < 0 && z > -76) ? m : null; }, out = [];
  for (const r of d.roads) { if (r.car || !(r.footway === 'sidewalk' || !r.footway && !r.cycleway && /^(footway|path)$/.test(r.c)) || r.bridge || r.tunnel || !r.p.some((v, i) => i % 2 === 0 && hit(v, r.p[i + 1]))) { out.push(r); continue; }
    const p = r.p, n = p.length / 2, keep = [];
    for (let i = 0; i < n - 1; i++) { const ax = p[i * 2], az = p[i * 2 + 1], bx = p[i * 2 + 2], bz = p[i * 2 + 3], l = Math.hypot(bx - ax, bz - az) || 1, m = hit((ax + bx) / 2, (az + bz) / 2), al = m && Math.abs((bx - ax) * -m.m.nz + (bz - az) * m.m.nx) / l > .8; keep.push(!(al && hit(ax, az) && hit(bx, bz))); }
    for (let i = 0; i < n; i++) { const x = p[i * 2], z = p[i * 2 + 1], m = hit(x, z); if (m && (i && !keep[i - 1] || i < n - 1 && !keep[i])) { const k = Math.sign(m.m.off) * (HW + SIDE / 2) - m.m.off; moved.set(key(x, z), [+(x + m.m.nx * k).toFixed(2), +(z + m.m.nz * k).toFixed(2)]); } }
    let run = null; for (let i = 0; i < n - 1; i++) { if (keep[i]) { if (!run) out.push(run = { ...r, p: [p[i * 2], p[i * 2 + 1]], n: r.n?.slice(i, i + 1) }); run.p.push(p[i * 2 + 2], p[i * 2 + 3]); run.n?.push(r.n[i + 1]); } else run = null; } }
  for (const r of out) if (!r.car && r.p.length >= 4) for (const i of [0, r.p.length - 2]) { const m = moved.get(key(r.p[i], r.p[i + 1])); if (m) { r.p = r.p.slice(); r.p[i] = m[0]; r.p[i + 1] = m[1]; } }
  d.roads = out;
  // the slate lantern posts between Main Street and the lane behind it
  let id = 9600010; for (const [u, v] of [[-6.6, -116], [-6.6, -95], [-6.6, -67], [6.6, -112], [6.6, -84], [6.6, -62]]) { const [x, z] = qc(u, v); d.points.push({ id: id++, x: +x.toFixed(1), z: +z.toFixed(1), t: { highway: 'street_lamp' } }); }
}

// ---------- planting: shares of the usual yard and street trees; the fronts of the three churches and the lodge stand free, their maples are listed below
const FREE = [[-9, 170, 17], [15, 167, 15], [-8, 376, 14], [-10, 345, 15], [-272, 14, 20]]; // 88, 89, 140, 134 Church Street and 201 Queen Street can be seen from the road
export function qcShare(x, z) { if (!inQ(x, z) && !inC(x, z)) return 1; const [u, v] = uv(x, z); if (u > -92 && u < 78 && v > -64 && v < 48 || FREE.some(q => Math.hypot(u - q[0], v - q[1]) < q[2])) return 0; const m = near(x, z); if (!m || m.d > 45) return 1; return m.s > 0 ? (m.d < 26 ? x > 200 ? .05 : .25 : .5) : z > -205 ? 0 : m.d < 30 ? .5 : 1; }
const tree = (u, v, n, s) => { const [x, z] = qc(u, v); return [x, z, x + .1, z, 1, n, s]; };
export const QC_ROWS = [tree(27, 9.6, 'norway', .8), tree(40.5, 9.4, 'norway', .85), tree(52.2, 11.5, 'norway', .95), tree(10.2, 27, 'crab', .75), tree(-14, 32, 'norway', .6), tree(-13, 43.5, 'norway', .55), tree(-12.2, -22, 'crab', .55), tree(44, -13, 'norway', .7)];

// ---------- wires: Queen Street keeps its pole line (south side) from Robinson to Botsford Street, Church Street on the west side below Queen and on the east side above
export const qcPoles = (name, x, z) => QUEEN.test(name) ? [.3, .95] : CHURCH.test(name) && z > -755 ? [z > -206 ? -1 : 1, 0] : null;
export const qcWires = (name, x, z) => QUEEN.test(name) ? x < 178 : CHURCH.test(name) && z < -132;
