// Corrections to the road map from the street survey, applied once after loading (public/data itself stays as OpenStreetMap has it).
// Ryan Street: lanes tagged on both sides cannot fit OSM's default 7 m, and the mapped sidewalks stand 13-15 m apart: 10 m between kerbs.
// Observed from Horsman Road to Evergreen Drive only (way SEEN): sidewalks tight to both kerbs. Elsewhere the mapped sidewalks are only kept off the wider road.
import { AMIENS, PALE } from './amiens-drives.js';
import { SALENGRO } from './salengro-drives.js';
const SEEN = 286879192, W = 10;
const TIGHT = { 638612832: [-1, 1.7, -7216, -6584], 615439772: [1, 2.2, -7215, -6970], 615439773: [1, 2.2, -6946, -6582] }; // side (1 = north-east), width, x from, x to
// position beside a polyline: s segment, off metres to the right of its direction, X/Z foot point
export function beside(p, x, z, o = {}) { let bd = 1e18; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l2 = dx * dx + dz * dz || 1; let t = ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const X = p[i] + dx * t, Z = p[i + 1] + dz * t, d = (X - x) ** 2 + (Z - z) ** 2; if (d < bd) { bd = d; const l = Math.sqrt(l2); o.X = X; o.Z = Z; o.nx = -dz / l; o.nz = dx / l; o.off = Math.sqrt(d) * (dx * (z - p[i + 1]) - dz * (x - p[i]) > 0 ? 1 : -1); } } return o; }
export function fixRoads(d) {
  d.roads.push({ id: 'survey-amiens-pale', c: 'footway', surface: 'concrete', w: 5.6, p: PALE, n: [] }, { id: 'survey-amiens-end', c: 'footway', surface: 'gravel', w: 15, p: [-7182, -1617.5, -7166.5, -1609], n: [] }); // and the rough turning patch where the street stops
  const ry = d.roads.filter(r => r.name === 'Ryan Street' && r.c === 'tertiary' && r.cycleway === 'lane'); if (!ry.length) return; for (const r of ry) { r.w = W; if (r.id === SEEN) r.seen = 1; }
  const S = ry.find(r => r.seen), q = {};
  for (const r of d.roads) { if (r.footway !== 'sidewalk' || r.p[0] > -5200 || r.p[1] > -1600) continue; const T = S && TIGHT[r.id], o = []; let done = false;
    for (let i = 0; i < r.p.length; i += 2) { const x = r.p[i], z = r.p[i + 1]; let best = null; for (const y of ry) { beside(y.p, x, z, q); if (Math.abs(q.off) < 16 && (!best || Math.abs(q.off) < Math.abs(best.off))) best = { ...q, y }; }
      if (T && best && best.y === S && best.X > T[2] && best.X < T[3]) { if (done) continue; done = true; const off = T[0] * (W / 2 - .2 + (T[1] + .35) / 2), P = [], add = (X, Z) => { beside(S.p, X, Z, q); P.push([X + q.nx * off, Z + q.nz * off, X]); }, at = X => { for (let k = 0; k < S.p.length - 2; k += 2) if (X <= S.p[k] && X >= S.p[k + 2]) return S.p[k + 1] + (S.p[k + 3] - S.p[k + 1]) * (X - S.p[k]) / (S.p[k + 2] - S.p[k]); }; add(T[3], at(T[3])); for (let k = 0; k < S.p.length; k += 2) if (S.p[k] < T[3] - 2 && S.p[k] > T[2] + 2) add(S.p[k], S.p[k + 1]); add(T[2], at(T[2])); if (r.p[0] < r.p[r.p.length - 2]) P.reverse(); for (const c of P) o.push(c[0], c[1]); r.sw = T[1] + .35; /* runs under the kerb, where it is cut off, so no grass shows between */ continue; }
      const m = W / 2 + .9; if (best && Math.abs(best.off) > .5 && Math.abs(best.off) < m) { const s = Math.sign(best.off) * m; r.sw = r.sw || 1.7; o.push(best.X + best.nx * s, best.Z + best.nz * s); } else o.push(x, z); }
    r.p = o; }
  // chain-link fence between the tree belt at the street's east end and Wheeler Boulevard, 1.8 m, along the boulevard
  d.lines.push({ id: 'survey-ryan-fence', p: [-4946.5, -2281.5, -4911.5, -2361, -4869.5, -2437], t: { barrier: 'fence', fence_type: 'chain_link', height: '1.8' } });
}
// house driveways placed by the survey: drop those that ended in a wall of the three semis, lay them between the buildings instead
const DROP = [[-7132.6, -2218.2], [-7164.4, -2235.5], [-7176.2, -2244.4]], u = [-.801, -.599], n = [.599, -.801], O = [-7121.1, -2184.2], s0 = O[0] * u[0] + O[1] * u[1];
const pt = (s, o) => [O[0] + u[0] * (s - s0) + n[0] * o, O[1] + u[1] * (s - s0) + n[1] * o];
// drives moved or widened to the garages the survey found on Salengro Crescent (29 and 46), and 121's, which had none: [old end x, z, new x0, z0, x1, z1, width]
const MOVE = [[-7273.4, -1944.5, -7285.7, -1930.2, -7288.6, -1940.0, 5.4], [-7193.1, -1906.3, -7185.6, -1916.4, -7192.2, -1905.5, 5.4]], ADD = [[-6974.6, -1679.1, -6964.6, -1682.4, 5.4]];
// Amiens Drive: the guessed driveways give way to those that reach the surveyed garage doors
const AMR = [-7239, -2259, -7258, -2234, -7289, -2203, -7318, -2173, -7356, -2138, -7361, -2132, -7386, -2096, -7405, -2050, -7413, -2010, -7414, -1981, -7413, -1957, -7410, -1933, -7400, -1900, -7398, -1894, -7377, -1824, -7367, -1785, -7354, -1756, -7330, -1731, -7295, -1702, -7270, -1680, -7241, -1654, -7207, -1631, -7183, -1618];
export const amiensLawn = (x, z) => x > -7450 && x < -7180 && z > -2200 && z < -1600 && Math.abs(beside(AMR, x, z).off) < 24; // front yards, nearly treeless
const replaced = d => d.x0 > -7450 && d.x0 < -7170 && Math.abs(beside(AMR, d.x0, d.z0).off) < 4.6 && AMIENS.some(q => Math.hypot(q[0] - d.x1, q[1] - d.z1) < 22) || SALENGRO.some(q => Math.hypot(q[0] - d.x1, q[1] - d.z1) < 12);
export function fixDrives(list) { list = list.filter(d => !replaced(d)); for (const d of list) { const m = MOVE.find(q => Math.hypot(q[0] - d.x1, q[1] - d.z1) < .5); if (m) [, , d.x0, d.z0, d.x1, d.z1, d.w] = m; } const r = list.filter(d => !DROP.some(q => Math.hypot(q[0] - d.x1, q[1] - d.z1) < 1.5)), add = (s, a, b, w) => { const p = pt(s, a), q = pt(s, b); r.push({ x0: p[0], z0: p[1], x1: q[0], z1: q[1], w }); }; add(7060.2, 4, 27, 5.4); add(7085.3, 4, 26, 5.4); add(7109.6, 4, 25, 3.2); add(7048, 8.6, 18.6, 15); for (const [x0, z0, x1, z1, w] of ADD) r.push({ x0, z0, x1, z1, w }); for (const [, , x0, z0, x1, z1, w, pale] of AMIENS) { r.push({ x0, z0, x1, z1, w, pale }); if (pale) { const k = 2.1 / Math.hypot(x1 - x0, z1 - z0); r.push({ x0, z0, x1: x0 + (x1 - x0) * k, z1: z0 + (z1 - z0) * k, w }); } } for (const [, , x0, z0, x1, z1, w] of SALENGRO) r.push({ x0, z0, x1, z1, w }); return r; } // the last is the paved ground in front of the south-eastern one
