// The ground, defined on a 1 m lattice. Every rendered triangle near the rider and every heightAt/groundAt answer comes from
// these same lattice values, so wheels touch exactly what is drawn. Values are computed lazily and cached in 16 m tiles.
import { LEAN } from '../core/lean.js';
import { Hash, STREET, SERVICE, RAIL, smooth } from './net.js';
import { fixDrives } from '../core/survey-roads.js';
import { fixHildDrives } from '../core/hildegard.js';
import { fixMapleDrives } from '../core/maplehurst.js';
import { mtn, tOf, onMtn, MTN_LOTS } from '../core/mountain.js';
import { LEW_LOTS } from '../core/lewisville.js';
import { MCL_LOTS } from '../core/mclaughlin.js';
import { MIL_LOTS } from '../core/millennium.js';
import { STG_LOTS } from '../core/stgeorge.js';
import { CHP_LOTS } from '../core/champlain.js';
import { MPL_LOTS } from '../core/mapleton.js';
import { ELM_LOTS } from '../core/elmwood.js';
import { SHED_LOTS } from '../core/shediac.js';
import { KIL_LOTS } from '../core/killam.js';
import { CAM_LOTS } from '../core/campus.js';
import { WEST_LOTS } from '../core/west.js';
import { CEN_LOTS } from '../core/central.js';
import { RIV_LOTS } from '../core/riverview.js'; import { WHF_LOTS, wharfWaters, wharfGround } from '../core/wharf.js'; import { zooWaters, zooGround } from '../core/zoo.js'; import { DIE_LOTS } from '../core/dieppe.js'; import { cenWaters, cenGround, CEN2_LOTS } from '../core/centennial.js'; import { vicGround } from '../core/victoria.js';
import { mmFine, mmCarve, mmWater } from '../core/magicmountain.js';
export const G = 0, K = 1, FS = 2, FA = 3, FB = 4, P = 5, U = 6, KF = 7, S = 8, W0 = 9, WY = 13, RI = 14, HW = 15, NF = 16; // ground, kerb lift, street/asphalt/ballast distance, sidewalk, paved frontage, kerbed, along-road, 4 ground weights, water level, road, half width
export const MSW = 12.5; // paved right up to the shopfronts on the planned part of Main Street
export const KERB = .15, SW0 = 1.3, SW1 = 2.95, PATH_LIFT = .02, NOWATER = -1000;
const B = 16, PAD = 46, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function createField(data, net, raw, main) {
  const m = data.meta, NX = m.height.nx, NZ = m.height.nz, X0 = m.x0, Z0 = m.z0, T = new Float32Array(NX * NZ), Q = new Int16Array(raw.height); // undo planar prediction
  T.set(Q);
  for (let j = 1; j < NZ; j++) for (let i = 0; i < NX; i++) T[j * NX + i] += T[(j - 1) * NX + i];
  for (let j = 0; j < NZ; j++) for (let i = 1; i < NX; i++) T[j * NX + i] += T[j * NX + i - 1];
  for (let k = 0; k < T.length; k++) T[k] *= .02; data.liftGround?.(T); // terraces at Mapleton Road
  const wl = new Int16Array(raw.water, 0, NX * NZ), run = new Uint8Array(raw.water, NX * NZ * 2); data.fixWater?.(raw.waters, wl, run);
  // smooth ground without roads: uniform cubic B-spline over the 10 m grid; rolling woodland beyond the map
  function terrain(x, z) {
    let fx = (x - X0) / 10, fz = (z - Z0) / 10, out = 0; if (fx < 1 || fz < 1 || fx > NX - 3 || fz > NZ - 3) { const cx = clamp(fx, 1, NX - 3), cz = clamp(fz, 1, NZ - 3); out = Math.hypot(fx - cx, fz - cz) * 10; fx = cx; fz = cz; }
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, u2 = u * u, u3 = u2 * u, v2 = v * v, v3 = v2 * v, a0 = 1 - 3 * u + 3 * u2 - u3, a1 = 4 - 6 * u2 + 3 * u3, a2 = 1 + 3 * u + 3 * u2 - 3 * u3, b0 = 1 - 3 * v + 3 * v2 - v3, b1 = 4 - 6 * v2 + 3 * v3, b2 = 1 + 3 * v + 3 * v2 - 3 * v3;
    let k = (j - 1) * NX + i - 1, s = b0 * (a0 * T[k] + a1 * T[k + 1] + a2 * T[k + 2] + u3 * T[k + 3]); k += NX; s += b1 * (a0 * T[k] + a1 * T[k + 1] + a2 * T[k + 2] + u3 * T[k + 3]); k += NX; s += b2 * (a0 * T[k] + a1 * T[k + 1] + a2 * T[k + 2] + u3 * T[k + 3]); k += NX; s += v3 * (a0 * T[k] + a1 * T[k + 1] + a2 * T[k + 2] + u3 * T[k + 3]); s /= 36;
    if (out) { const q = smooth(0, 1500, out); s += q * (38 + 26 * Math.sin(x * .0011 + 1) * Math.cos(z * .0013) + 11 * Math.sin(x * .0037 + z * .0029)); } return s;
  }
  const g10 = (A, x, z) => { const fx = clamp((x - X0) / 10, 0, NX - 1.01), fz = clamp((z - Z0) / 10, 0, NZ - 1.01), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * NX + i; let s = 0, w = 0; for (const [q, t] of [[k, (1 - u) * (1 - v)], [k + 1, u * (1 - v)], [k + NX, (1 - u) * v], [k + NX + 1, u * v]]) if (run[q]) { s += A[q] * t; w += t; } return w > 0 ? s / w : 0; };

  // ---------- polygons whose outline matters: water, asphalt lots ----------
  const polys = [], ph = new Hash(32), add = (kind, rings, pad) => { const id = polys.length; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const E = []; for (const r of rings) for (let i = 0, n = r.length; i < n; i += 2) { const x = r[i], z = r[i + 1], x2 = r[(i + 2) % n], z2 = r[(i + 3) % n]; if (x === x2 && z === z2) continue; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, z); d = Math.max(d, z); ph.add(x, z, x2, z2, 0, edges.length); edges.push({ id, x, z, x2, z2 }); E.push(x, z, x2, z2); } polys.push({ kind, b: [a, b, c, d], E: new Float64Array(E) }); }, edges = [];
  data.fixWaters?.(raw.waters, wl, run, m); /* the Petitcodiac's outline, core/riverfront-map.js */ for (const w of zooWaters(cenWaters(wharfWaters(raw.waters)))) if (!mmWater(w)) add(0, w.map(r => r.map(v => v / 10)));
  const lots = data.areas.filter(a => (a.t.amenity === 'parking' && !['underground', 'multi-storey', 'rooftop'].includes(a.t.parking)) || a.t.amenity === 'fuel' || a.t['area:highway'] === 'service' || (a.t.highway === 'service')); for (const a of lots) add(1, [a.p, ...(a.h || [])]); for (const p of [...MTN_LOTS, ...LEW_LOTS, ...ELM_LOTS, ...MCL_LOTS, ...MIL_LOTS, ...CHP_LOTS, ...MPL_LOTS, ...SHED_LOTS, ...KIL_LOTS, ...CAM_LOTS, ...WEST_LOTS, ...CEN_LOTS, ...RIV_LOTS, ...WHF_LOTS, ...DIE_LOTS, ...CEN2_LOTS]) add(1, [p]); for (const p of STG_LOTS) add(1, [p]);
  const inside = (p, x, z) => { let c = false; const E = p.E; for (let i = 0; i < E.length; i += 4) if ((E[i + 1] > z) !== (E[i + 3] > z) && x < (E[i + 2] - E[i]) * (z - E[i + 1]) / (E[i + 3] - E[i + 1]) + E[i]) c = !c; return c; };
  const polyCell = new Hash(256); polys.forEach((p, i) => polyCell.add(p.b[0], p.b[1], p.b[2], p.b[3], 0, i));
  // ---------- driveways, crossings, creeks, dykes ----------
  const nD = raw.drive.byteLength / 7, dx = new Uint16Array(raw.drive, 0, nD), dz = new Uint16Array(raw.drive, nD * 2, nD), dd = new Int8Array(raw.drive, nD * 4, nD * 2), dw = new Uint8Array(raw.drive, nD * 6), dh = new Hash(32); let drives = [];
  for (let i = 0; i < nD; i++) { const x0 = dx[i] / 3.5 + X0, z0 = dz[i] / 3.5 + Z0, d = { x0, z0, x1: x0 + dd[i * 2] / 3, z1: z0 + dd[i * 2 + 1] / 3, w: dw[i] / 20 }; drives.push(d); }
  drives = fixMapleDrives(fixHildDrives(fixDrives(drives))); if (data.noDrive) drives = drives.filter(d => !data.noDrive(d)); drives.forEach((d, i) => d.pale || dh.add(d.x0, d.z0, d.x1, d.z1, Math.max(3, d.w / 2), i));
  const paths = [], pth = new Hash(32), ramps = [], rh = new Hash(32), DEF = { footway: 'asphalt', cycleway: 'asphalt', path: 'fine_gravel', steps: 'concrete', track: 'gravel', pedestrian: 'paving_stones', bridleway: 'ground', corridor: 'concrete' };
  data.roads.forEach((r, ri) => { if (r.car || r.tunnel || r.bridge || r.c === 'construction' || r.c === 'corridor') return; const cross = r.footway === 'crossing' || r.cycleway === 'crossing', side = r.footway === 'sidewalk', w = side ? r.sw || 1.7 : r.w, sf = side ? 'concrete' : r.surface && r.surface !== 'paved' ? r.surface : DEF[r.c] || 'asphalt'; let s = 0;
    for (let i = 0; i < r.p.length - 2; i += 2) { const p = { x0: r.p[i], z0: r.p[i + 1], x1: r.p[i + 2], z1: r.p[i + 3], w, sf, cross, side, r, s, first: i === 0, last: i === r.p.length - 4 }; p.l = Math.hypot(p.x1 - p.x0, p.z1 - p.z0); if (p.l < .05) continue; s += p.l; pth.add(p.x0, p.z0, p.x1, p.z1, w, paths.length); paths.push(p); if (cross) { rh.add(p.x0, p.z0, p.x1, p.z1, 2, ramps.length); ramps.push(p); } } });
  const creeks = [], ch = new Hash(32); for (const l of data.lines) { const w = l.t.waterway, k = w === 'stream' || w === 'river' ? (l.t.tunnel || l.t.layer < 0 ? 0 : 1) : w === 'ditch' || w === 'drain' ? .6 : l.t.man_made === 'dyke' ? -1 : 0; if (k) for (let i = 0; i < l.p.length - 2; i += 2) { ch.add(l.p[i], l.p[i + 1], l.p[i + 2], l.p[i + 3], 8, creeks.length); creeks.push([l.p[i], l.p[i + 1], l.p[i + 2] - l.p[i], l.p[i + 3] - l.p[i + 1], k]); } }

  // ---------- everything near one 16 m block ----------
  const blocks = new Map(), SS = 12, MAXB = LEAN.tier ? 1500 : 5000, MAXT = LEAN.tier ? 1100 : 3600, spare = []; let lastB = null, lastBK = NaN;
  function block(x, z) {
    const a = Math.floor(x / B), b = Math.floor(z / B), k = a * 65536 + b; if (k === lastBK) return lastB; let o = blocks.get(k);
    if (!o) { if (blocks.size > MAXB) blocks.clear(); blocks.set(k, o = make(a * B, b * B)); } lastB = o; lastBK = k; return o;
  }
  function make(x0, z0) {
    const x1 = x0 + B, z1 = z0 + B, sg = [], sm = [], idx = [], far = (q, p) => { const lx = Math.min(q.ax, q.ax + q.dx), hx = Math.max(q.ax, q.ax + q.dx), lz = Math.min(q.az, q.az + q.dz), hz = Math.max(q.az, q.az + q.dz); return lx > x1 + p || hx < x0 - p || lz > z1 + p || hz < z0 - p; };
    for (const i of net.hash.box(x0 - PAD, z0 - PAD, x1 + PAD, z1 + PAD)) { const q = net.segs[i]; if (far(q, PAD)) continue; const c = q.c, n = Math.max(1, Math.round(q.l / 2.5)), hs = q.kind === RAIL && !q.br ? .0 : 0;
      let t0 = 0, t1 = 1; if (q.br) { const s0 = q.s0, s1 = s0 + q.l; if (!((c.ab[0] && s0 < 14) || (c.ab[1] && s1 > c.len - 14))) continue; } else { idx.push(i); sg.push(q.ax, q.az, q.dx, q.dz, 1 / (q.l * q.l), q.wa, q.wb - q.wa, q.kind, i, q.s0, q.l, q.ms ? 1 : 0); }
      for (let j = 0; j < n; j++) { const t = (j + .5) / n, s = q.s0 + q.l * t; if (q.br && !((c.ab[0] && s < 14) || (c.ab[1] && s > c.len - 14))) continue; sm.push(q.ax + q.dx * t, q.az + q.dz * t, q.ha + (q.hb - q.ha) * t + hs, q.l / n); } }
    const list = (H, p, f) => { const r = []; for (const i of H.box(x0 - p, z0 - p, x1 + p, z1 + p)) r.push(f(i)); return r; };
    const o = { sg: new Float64Array(sg), sm: new Float64Array(sm), fil: list(net.fh, 0, i => net.fil[i]), ends: net.ends.filter(e => Math.abs(e.x - x0 - 8) < 45 && Math.abs(e.z - z0 - 8) < 45), dr: list(dh, 0, i => drives[i]), ra: list(rh, 0, i => ramps[i]), cr: list(ch, 0, i => creeks[i]), py: null };
    const rx = x0 + 8.137, rz = z0 + 8.071, pm = new Map(); for (const i of ph.box(x0 - 26, z0 - 26, x1 + 26, z1 + 26)) { const e = edges[i]; let l = pm.get(e.id); if (!l) pm.set(e.id, l = []); l.push(e.x, e.z, e.x2 - e.x, e.z2 - e.z); }
    for (const i of polyCell.at(rx, rz)) { const p = polys[i]; if (!pm.has(i) && rx > p.b[0] && rx < p.b[2] && rz > p.b[1] && rz < p.b[3]) pm.set(i, []); }
    if (pm.size) { o.py = []; for (const [i, l] of pm) { const p = polys[i], inn = inside(p, rx, rz); if (l.length || inn) o.py.push({ kind: p.kind, inn, E: new Float64Array(l), rx, rz }); } }
    return o;
  }
  function polyDist(p, x, z) { let d = 1e9, c = p.inn; const E = p.E, ux = x - p.rx, uz = z - p.rz; for (let i = 0; i < E.length; i += 4) { const ax = x - E[i], az = z - E[i + 1], ex = E[i + 2], ez = E[i + 3]; let t = (ax * ex + az * ez) / (ex * ex + ez * ez); t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = ax - ex * t, qz = az - ez * t, q = qx * qx + qz * qz; if (q < d) d = q;
      const s1 = ex * (p.rz - E[i + 1]) - ez * (p.rx - E[i]), s2 = ex * az - ez * ax; if ((s1 > 0) !== (s2 > 0)) { const s3 = ux * (E[i + 1] - p.rz) - uz * (E[i] - p.rx), s4 = ux * (E[i + 1] + ez - p.rz) - uz * (E[i] + ex - p.rx); if ((s3 > 0) !== (s4 > 0)) c = !c; } } d = Math.min(Math.sqrt(d), 60); return c ? -d : d; }
  const segD = (x, z, ax, az, dx, dz) => { let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const p = x - ax - dx * t, q = z - az - dz * t; return Math.sqrt(p * p + q * q); }; // Math.hypot is several times slower

  // solved road height at a point, from the samples around it
  let near2 = new Float64Array(512);
  function roadH(sm, x, z, ref) { let dm = 1e9; const n = sm.length; if (n > near2.length * 4) near2 = new Float64Array(n); const D2 = near2; for (let i = 0, k = 0; i < n; i += 4, k++) { const a = sm[i] - x, b = sm[i + 1] - z, d = D2[k] = a * a + b * b; if (d < dm) dm = d; } const q = -.5 / (12 + .12 * dm), lim = dm + 9 / -q; let s = 0, w = 0; for (let i = 0, k = 0; i < n; i += 4, k++) { const d = D2[k]; if (d > lim) continue; let g = (sm[i + 2] - ref) / (1.1 + .13 * Math.sqrt(d)); g *= g; g = Math.exp((d - dm) * q) * sm[i + 3] / (1 + g * g * g); // another level nearby (underpass, embankment) must not leak in
      s += g * sm[i + 2]; w += g; } return w > 0 ? s / w : ref; }
  const LG = data.landcoverGrid, LM = m.landcover, lc = (x, z) => { const i = ((x - X0) / LM.step) | 0, j = ((z - Z0) / LM.step) | 0; return i < 0 || j < 0 || i >= LM.nx || j >= LM.nz || x < X0 || z < Z0 ? 4 : LG[j * LM.nx + i]; };
  // how built-up the downtown core is: blurred building mask, so lanes and yards between downtown buildings are paved
  const CX = -900, CZ = -440, CN = 390, CM = 256, core = new Float32Array(CN * CM); { const t = new Float32Array(CN * CM), g = [.05, .11, .21, .26, .21, .11, .05]; for (let j = 0; j < CM; j++) for (let i = 0; i < CN; i++) { let s = 0; for (let q = -3; q <= 3; q++) s += g[q + 3] * (lc(CX + (i + q) * 4, CZ + j * 4) === 2); t[j * CN + i] = s; } for (let j = 3; j < CM - 3; j++) for (let i = 0; i < CN; i++) { let s = 0; for (let q = -3; q <= 3; q++) s += g[q + 3] * t[(j + q) * CN + i]; core[j * CN + i] = s; } }
  const dens = (x, z) => { const fx = (x - CX) / 4, fz = (z - CZ) / 4; if (fx < 0 || fz < 0 || fx >= CN - 1 || fz >= CM - 1 || z > 420 - (x + 300) * .55) return 0; const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * CN + i; return (core[k] * (1 - u) + core[k + 1] * u) * (1 - v) + (core[k + CN] * (1 - u) + core[k + CN + 1] * u) * v; };
  for (const e of net.ends) e.mt = e.x > -4460 && e.x < -4385 && e.z > -2825 && e.z < -2755; // the ground drops under these decks only next to the abutments, not beside the road below
  // Wheeler Boulevard over Mountain Road: the cutting has plain banks at about 1:2 from behind the sidewalks up to the ends of the bridges
  const WX = tOf(-4421), prof = []; for (const c of net.roads) if (onMtn(c.r)) for (let i = 0; i < c.X.length; i++) if (c.X[i] < -4280 && c.X[i] > -4570) prof.push([tOf(c.X[i]), c.h[i]]); prof.sort((a, b) => a[0] - b[0]);
  function bank(x, z, sg) { const m = mtn(x, z); if (!m || prof.length < 2) return 0; const a = Math.abs(m.d), s = Math.abs(m.t - WX); if (a < 9 || a > 40 || s > 95) return 0; const t = m.t; let i = 0; while (i < prof.length - 2 && prof[i + 1][0] < t) i++; const [t0, h0] = prof[i], [t1, h1] = prof[i + 1], h = h0 + (h1 - h0) * clamp((t - t0) / (t1 - t0 || 1), 0, 1); let o = 60; for (let k = 0; k < sg.length; k += SS) if (!onMtn(net.segs[sg[k + 8]].c.r)) o = Math.min(o, segD(x, z, sg[k], sg[k + 1], sg[k + 2], sg[k + 3]) - sg[k + 5]);
    const top = h + .15 + Math.max(0, a - 9.6) * .5, w = smooth(1.2, 5, o) * (1 - smooth(70, 95, s)); return w > 0 ? y => { const d = y - top; return d <= -.6 ? y : y - (d > .6 ? d : (d + .6) * (d + .6) / 2.4) * w; } : 0; }
  const OFF = [0, 0, 3.1, 1.2, -1.2, 3.1, -3.1, -1.2, 1.2, -3.1], tri = [0, 0, 0, 0, 0];

  function evaluate(x, z, o, full) { // writes NF values at o
    const b = block(x, z), sg = b.sg; let fs = 60, fa = 60, fb = 60, em = 60, on = 60, ref = 0, near = -1, nt = 0, nd = 1e9, ner = 1e9, crs = 0;
    for (let i = 0; i < sg.length; i += SS) { const ax = x - sg[i], az = z - sg[i + 1], dx = sg[i + 2], dz = sg[i + 3], k = sg[i + 7];  let t = (ax * dx + az * dz) * sg[i + 4]; const in1 = t > -.02 && t < 1.02; t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = ax - dx * t, qz = az - dz * t, d = Math.sqrt(qx * qx + qz * qz); let e = d - sg[i + 5] - sg[i + 6] * t; if (sg[i + 11] && dx * az - dz * ax < 0) { const q = net.segs[sg[i + 8]]; e = d - q.la - (q.lb - q.la) * t; } if (e < em) { em = e; const q = net.segs[sg[i + 8]]; ref = q.ha + (q.hb - q.ha) * t; } if (in1 && e < on) on = e;
      if (k === STREET) { if (e < fs) fs = e; if (e < ner - 1e-6 || (e < ner + 1e-6 && d < nd)) { ner = e; nd = d; near = i; nt = t; crs = dx * az - dz * ax; } } else if (k === SERVICE) { if (e < fa) fa = e; } else if (e < fb) fb = e; }
    for (const f of b.fil) { const qx = x - f.x, qz = z - f.z, d = Math.sqrt(qx * qx + qz * qz); if (d > f.m || d < f.R - 6) continue; if ((qx * f.qz - qz * f.qx) / f.dd < 0 || (f.px * qz - f.pz * qx) / f.dd < 0) continue; const v = Math.max(f.R - d, -1.2); if (f.kind === STREET) { if (v < fs) fs = v; } else if (v < fa) fa = v; if (v < em) em = v; }
    const cut = x > -4520 && x < -4310 && z > -2900 && z < -2680 ? bank(x, z, sg) : 0, cross = Math.min(fs, fa); let y = terrain(x, z) + mmFine(x, z), wy = NOWATER, mud = 0; if (data.shape0) y = data.shape0(x, z, y); /* levelled ground, see core/boardwalk.js */ const flat = y;
    if (b.py) for (const p of b.py) { const d = polyDist(p, x, z); if (p.kind === 1) { const e = Math.max(d, .5 - fb); if (e < fa) fa = e; } else if (d < 26) { const L = g10(wl, x, z) * .01, R = g10(run, x, z) * .1 || 3; if (d < 5) wy = L; if (d < 0) { const n = .5 + .5 * Math.sin(x * .31 + Math.sin(z * .17) * 2) * Math.sin(z * .27 + 1.3 * Math.sin(x * .12)), u = -d / (R * (.8 + .35 * n)), a = Math.max(.5, y - L), sc = Math.max(.14, 2 / R); mud = (.25 + .75 * smooth(3.1, 5, R)) * smooth(.12, .3, a * (.3 * smooth(0, sc, u) + .7 * u)); y = u < 1 ? y - a * (.3 * smooth(0, sc, u) + .7 * u) : y - a - Math.min(2.5, (u - 1) * R * .12); } } }
    for (const d of b.dr) { const ux = d.x1 - d.x0, uz = d.z1 - d.z0, l2 = ux * ux + uz * uz; { const m = fa + d.w / 2, cx = x - (d.x0 + d.x1) / 2, cz = z - (d.z0 + d.z1) / 2, far = m + Math.sqrt(l2) / 2; if (far > 0 && cx * cx + cz * cz > far * far) continue; } /* cannot come nearer than what is known */ const e = segD(x, z, d.x0, d.z0, ux, uz) - d.w / 2, t = ((x - d.x0) * (d.x1 - d.x0) + (z - d.z0) * (d.z1 - d.z0)) / l2, l = Math.sqrt(l2), q = Math.max(e, (t - 1) * l, -t * l); if (q < fa) fa = q; } // square-ended
    let W = 0; if (em < 44 && b.sm.length) { const h = roadH(b.sm, x, z, ref); const cut = near >= 0 && net.segs[sg[near + 8]].fa & 1 && net.segs[sg[near + 8]].c.r.vh !== 1 /* open grass banks by the railway */ ? smooth(.9, 2, flat - h) : 0, e0 = 3.5 + 1.9 * cut, e1 = 11.5 + 3 * Math.abs(h - flat); W = 1 - smooth(e0, e1 + (8.3 - e1) * cut, em); if (near >= 0 && em === ner && net.segs[sg[near + 8]].c.r.mpb) W = 1 - smooth(2.2, 5.5, em); /* the banks of Mapleton Road start right behind the sidewalk */ y += (h - y) * W; }
    for (const c of b.cr) { const d = segD(x, z, c[0], c[1], c[2], c[3]); if (c[4] < 0) y += 1.3 * Math.exp(-d * d / 7) * (1 - W) * (1 - mud); else if (wy === NOWATER && d < 8) { const k = c[4] * (1 - W), g = 1.05 * k * (1 - smooth(.7, 3.6, d)); if (d < 2.6 && k > .5) wy = y - .72 * k; y -= g; mud = Math.max(mud, k * (1 - smooth(1.2, 2.6, d)) * .8); } }
    if (cut) y = cut(y); if (x > -877 && x < -829 && z > -504 && z < -461) y = vicGround(x, z, y); /* planted bank of the amphitheatre in Victoria Park */ y = mmCarve(x, z, y); { const q = wharfGround(x, z, y); if (q) { y = q.y; if (q.wy !== undefined) wy = q.wy; mud = Math.max(mud, q.mud); } } /* the pond of the Wharf Village */ { const q = cenGround(x, z, y, em); if (q) { y = q.y; if (q.wy !== undefined) wy = q.wy; mud = Math.max(mud, q.mud); } } /* Centennial Park: lake, creek, trail beds, stone wall */ { const q = zooGround(x, z, y); if (q) { y = q.y; if (q.wy !== undefined) wy = q.wy; mud = Math.max(mud, q.mud); } } /* ponds, yards and timber decks of the zoo */
    if (fb < 1.4) y += .2 * (1 - smooth(-.2, 1.3, fb)) * smooth(.2, 3, cross);
    for (const e of b.ends) { const qx = x - e.x, qz = z - e.z, t = qx * e.dx + qz * e.dz; if (t <= .5) continue; const l = Math.abs(qx * e.dz - qz * e.dx); y -= 1.4 * smooth(.5, 2, t) * (1 - smooth(e.mt ? 7 : Math.min(14, e.len * .4), e.mt ? 11 : Math.min(24, e.len * .5), t)) * (1 - smooth(e.w + .8, e.w + 2.6, l)) * smooth(0, 1.2, on); }
    const rf = data.shape?.(x, z, y, flat, fs, fa, wy, mud); if (rf) { y = rf.y; wy = rf.wy; mud = rf.mud; } /* bank and terraces of the riverfront, core/riverfront.js */ if (data.shape1) y = data.shape1(x, z, y); o[G] = y; o[WY] = wy; if (!full) { o[FS] = fs; o[FA] = fa; return; }
    // kerbs and sidewalks
    let k = 0, p = -1, u = -1, kf = -1, s = 0, h = 0, ri = -1, ms = null, wide = false; if (near >= 0) { const q = net.segs[sg[near + 8]], a = q.fa, c = q.fb, sd = crs > 0 ? 1 : 2, pb = sd === 1 ? 2 : 4, ub = sd === 1 ? 8 : 16; ri = q.c.i; kf = a & 1 ? 1 : -1; p = (a & pb ? 1 : -1) * (1 - nt) + (c & pb ? 1 : -1) * nt; u = (a & ub ? 1 : -1) * (1 - nt) + (c & ub ? 1 : -1) * nt; s = q.s0 + q.l * nt; h = q.wa + (q.wb - q.wa) * nt; if (q.ms) { ms = q.ms; if (sd === 2) h = q.la + (q.lb - q.la) * nt; kf = 1; u = fs < 5.2 || ms.clear(s, sd === 1 ? 1 : -1) < 16 ? 1 : -1; } else if ((q.c.r.ml || q.c.r.mside) && fs < 24 && main?.wide(q.c.r, x, z, s, sd === 1 ? 1 : -1)) { wide = true; u = kf = 1; }
      if (kf > 0) { k = KERB * (1 - (ms || wide ? smooth(12, 19, fs) : smooth(6, 13, fs))) * smooth(.05, 1.25, fa) * smooth(.6, 2.6, fb); if (k > 0) for (const r of b.ra) { const d = segD(x, z, r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0); if (d < 1.7) k *= smooth(.75, 1.7, d); } } }
    let w0 = 0, w1 = 0, w2 = 0, pv = 0; for (let i = 0; i < 10; i += 2) { const c = lc(x + OFF[i], z + OFF[i + 1]); if (c === 4) w1++; else if (c === 5 || c === 6 || c === 15) w0++; else if (c === 10) w2++; else if (c === 14) { w0 += .5; w2 += .5; } else if (c === 12) { w0 += .35; w2 += .15; } else if (c === 0 && kf < 0) w0++; if (c === 0 || c === 12 || c === 2 || c === 8) pv++; }
    if (pv >= 2 && w1 === 0 && fb > 6 && !((ms || wide) && u > 0 && fs < MSW - 1.6)) { const d = dens(x, z); if (d > 0) { const v = Math.max((.15 - d) * 26 + .3 * Math.sin(x * .37) * Math.sin(z * .31), 6.4 - fb); if (v < fa) fa = v; } }
    o[K] = k; o[FS] = fs; o[FA] = fa; o[FB] = fb; o[P] = p; o[U] = u; o[KF] = kf; o[S] = s; o[RI] = ri; o[HW] = h; o[W0] = w0 / 5 * (1 - mud); o[W0 + 1] = w1 / 5 * (1 - mud); o[W0 + 2] = w2 / 5 * (1 - mud); o[W0 + 3] = mud; if (ms && fs < 1.6) { o[W0] = Math.min(1, nd / 8); o[W0 + 1] = Math.min(1, h / 8); o[W0 + 2] = crs > 0 ? 1 : 0; o[W0 + 3] = ms.turn(s); } if (rf) { if (rf.rock && fb > .35) o[FB] = -1; if (rf.cover) { o[W0] = rf.cover[0]; o[W0 + 1] = rf.cover[1]; o[W0 + 2] = rf.cover[2]; o[W0 + 3] = rf.cover[3]; } }
  }

  const crossing = (x, z) => { const sg = block(x, z).sg; let m = 60; for (let i = 0; i < sg.length; i += SS) if (sg[i + 7] !== RAIL) m = Math.min(m, segD(x, z, sg[i], sg[i + 1], sg[i + 2], sg[i + 3]) - sg[i + 5]); return m; };
  // ---------- lattice cache ----------
  const tiles = new Map(); let lt = null, lk = NaN, q3 = { A: null }; const tmp = new Float64Array(NF);
  function vertex(ix, iz) { // -> [tile array, offset] via this.A/this.o
    const a = ix >> 4, b = iz >> 4, k = a * 65536 + b; if (k !== lk) { lt = tiles.get(k); if (!lt) { if (tiles.size > MAXT) { let n = 0; for (const [q, v] of tiles) { tiles.delete(q); if (v !== q3.A && v !== q3.B && v !== q3.C && v !== F.A) spare.push(v); if (++n > MAXT / 4) break; } } lt = spare.pop() || new Float32Array(256 * NF); lt.fill(NaN); tiles.set(k, lt); } lk = k; }
    const o = ((iz & 15) * 16 + (ix & 15)) * NF; if (lt[o] !== lt[o]) { evaluate(ix, iz, tmp, true); lt.set(tmp, o); } F.A = lt; return o;
  }
  const F = { A: null, crossing, vertex, evaluate, terrain, roadH, block, polys, lots, drives, paths, pth, ramps, terrainGrid: T, inside, segD, tiles, lc, g10, wl, run };
  const q = q3 = { y: 0, fs: 0, a: 0, b: 0, c: 0, A: null, B: null, C: null, wa: 0, wb: 0, wc: 0, nx: 0, nz: 0 };
  F.probe = (x, z) => { const ix = Math.floor(x), iz = Math.floor(z), u = x - ix, v = z - iz; let a, b, c, wa, wb, wc;
    if (u + v <= 1) { a = vertex(ix, iz); q.A = F.A; b = vertex(ix + 1, iz); q.B = F.A; c = vertex(ix, iz + 1); q.C = F.A; wa = 1 - u - v; wb = u; wc = v; } else { a = vertex(ix + 1, iz + 1); q.A = F.A; b = vertex(ix, iz + 1); q.B = F.A; c = vertex(ix + 1, iz); q.C = F.A; wa = u + v - 1; wb = 1 - u; wc = 1 - v; }
    q.a = a; q.b = b; q.c = c; q.wa = wa; q.wb = wb; q.wc = wc; const s = u + v <= 1 ? 1 : -1, g0 = q.A[a], g1 = q.B[b], g2 = q.C[c]; q.fs = q.A[a + FS] * wa + q.B[b + FS] * wb + q.C[c + FS] * wc; q.y = g0 * wa + g1 * wb + g2 * wc; q.k = 0; if (q.fs >= 0) { q.k = q.A[a + K] * wa + q.B[b + K] * wb + q.C[c + K] * wc; q.y += q.k; } q.nx = -(g1 - g0) * s; q.nz = -(g2 - g0) * s; return q; };
  F.mix = i => q.A[q.a + i] * q.wa + q.B[q.b + i] * q.wb + q.C[q.c + i] * q.wc;
  return F;
}
