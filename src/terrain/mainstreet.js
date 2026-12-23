// The rebuilt section of Main Street through the centre (x -230..380): one 3.6 m lane each way, 2.4 m bays cut into the pavement wherever
// the building lines leave at least 2 m of sidewalk, kerbs that step out again at corners and crossings, bus and loading zones, one turn
// lane at the east end. Everything about it is worked out once from the map and shared by ground, paint, cars and street furniture.
// Pure JavaScript. Offsets are metres to the right of a road's point order; side is 1 (right) or -1 (left); s runs along the road.
export const LANE = 3.6, BAY = 2.4, STALL = 6.6, RAMP = 2.2;
const IDS = new Set([816524152, 816524153, 624517827, 1579117598]), TURN = 816524153, FLARE = 1579117598, TL = 46;
const smooth = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
export const h2 = (a, b) => { let h = Math.imul(Math.round(a * 8) + 7, 374761393) ^ Math.imul(Math.round(b * 8) + 3, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

class Section {
  constructor(r) { this.r = r; const p = r.p, n = p.length / 2, S = this.S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1])); this.L = S[n - 1]; this.n = n; this.runs = { 1: [], '-1': [] }; this.stalls = []; this.gates = { 1: [], '-1': [] }; this.cross = []; this.corner = [];
    const N = this.N = []; for (let i = 0; i < n; i++) { let x = 0, z = 0; for (const j of [i - 1, i]) if (j >= 0 && j < n - 1) { const l = S[j + 1] - S[j] || 1; x -= (p[j * 2 + 3] - p[j * 2 + 1]) / l; z += (p[j * 2 + 2] - p[j * 2]) / l; } const l = Math.hypot(x, z) || 1; N.push(x / l, z / l); } }
  // point at s, off metres to the right: [x, z, nx, nz] with the right-hand normal
  at(s, off = 0) { const { S, N } = this, p = this.r.p; let a = 0; while (a < this.n - 2 && S[a + 1] < s) a++; const t = (s - S[a]) / (S[a + 1] - S[a] || 1), u = t < 0 ? 0 : t > 1 ? 1 : t; let nx = N[a * 2] * (1 - u) + N[a * 2 + 2] * u, nz = N[a * 2 + 1] * (1 - u) + N[a * 2 + 3] * u; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; return [p[a * 2] + (p[a * 2 + 2] - p[a * 2]) * t + nx * off, p[a * 2 + 1] + (p[a * 2 + 3] - p[a * 2 + 1]) * t + nz * off, nx, nz]; }
  proj(x, z) { const p = this.r.p; let b = null, bd = 1e9; for (let i = 0; i < this.n - 1; i++) { const dx = p[i * 2 + 2] - p[i * 2], dz = p[i * 2 + 3] - p[i * 2 + 1], L2 = dx * dx + dz * dz || 1; let t = ((x - p[i * 2]) * dx + (z - p[i * 2 + 1]) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - p[i * 2] - dx * t, ez = z - p[i * 2 + 1] - dz * t, d = Math.hypot(ex, ez); if (d < bd) { bd = d; b = { d, s: this.S[i] + Math.sqrt(L2) * t, off: d * (dx * ez - dz * ex > 0 ? 1 : -1) }; } } return b; }
  turn(s) { return this.r.id === TURN ? smooth(this.L - TL - 14, this.L - TL, s) : 0; } // 1 where the turn lane is
  // half width of the roadway on one side
  half(s, side) { if (this.outer) return this.r.w / 2; if (this.r.id === FLARE) return LANE + 1.5 * smooth(8, this.L, s); let k = 0; for (const [a, b] of this.runs[side]) if (s > a - RAMP && s < b + RAMP) k = Math.max(k, Math.min(1, (s - a + RAMP) / RAMP, (b + RAMP - s) / RAMP)); return LANE + Math.max(k * BAY, 1.65 * this.turn(s)); }
  mid(s) { return Math.min(this.half(s, 1), this.half(s, -1)); }
  lane(s) { return LANE / 2 + 1.55 * this.turn(s); } // where a driver keeps, metres from the centre line
  path(p, dir) { const a = this.proj(p[0], p[1]).s, b = this.proj(p[p.length - 2], p[p.length - 1]).s, n = Math.max(2, Math.ceil(Math.abs(b - a) / 5)), o = []; for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n, q = this.at(s, dir * this.lane(s)); o.push(q[0], q[1]); } return o; } // the lane followed in one direction
  clear(s, side) { const c = this.C[side], i = Math.round(s / 2); return c[i < 0 ? 0 : i >= c.length ? c.length - 1 : i]; } // building line, 30 = open
  bay(s, side) { return this.runs[side].find(q => s > q[0] - RAMP && s < q[1] + RAMP); }
}

export function planMain(data) {
  const secs = data.roads.filter(r => IDS.has(r.id)).map(r => { r.w = LANE * 2; r.l = 2; return r.ms = new Section(r); }); if (!secs.length) return null;
  const use = new Map(); for (const m of secs) for (const id of m.r.n) use.set(id, []); for (const r of data.roads) if (r.car && !r.bridge && !r.tunnel && r.p[0] > -400 && r.p[0] < 600 && r.p[1] > -500 && r.p[1] < 300) for (let i = 0; i < r.n.length; i++) use.get(r.n[i])?.push([r, i]);
  const pts = new Map(); for (const p of data.points) if (p.t.highway) pts.set(p.id, p);
  // walls near the street, as segments
  const E = []; for (const b of data.buildings) { const p = b.p; if (p[0] < -780 || p[0] > 700 || p[1] < -420 || p[1] > 330 || b.t.building === 'roof' || +b.t.layer < 0) continue; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; const l = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]); E.push([p[i], p[i + 1], p[j] - p[i], p[j + 1] - p[i + 1], (30 + l) ** 2]); } }
  // east and west of it the street keeps its mapped width; these sections only carry lamps, trees and the rest
  for (const [id, l] of use) for (const [r] of l) if (!IDS.has(r.id) && r.c !== 'service' && !/Main Street/.test(r.name || '')) r.mside = 1; // side streets: their corners belong to Main Street's pavement
  const outer = data.roads.filter(r => r.car && /Main Street/.test(r.name || '') && !IDS.has(r.id) && !r.bridge && !r.tunnel && r.c !== 'service' && r.w > 5 && (x => x > -720 && x < -285 || x > 385 && x < 640)((r.p[0] + r.p[r.p.length - 2]) / 2) && Math.abs(r.p[1]) < 400).map(r => { const m = new Section(r); m.outer = 1; r.ml = m; for (const id of r.n) if (!use.has(id)) use.set(id, []); return m; }); if (outer.length) { for (const l of use.values()) l.length = 0; for (const r of data.roads) if (r.car && !r.bridge && !r.tunnel && r.p[0] > -900 && r.p[0] < 800 && r.p[1] > -700 && r.p[1] < 500) for (let i = 0; i < r.n.length; i++) use.get(r.n[i])?.push([r, i]); }
  for (const m of [...secs, ...outer]) {
    const r = m.r, n = Math.ceil(m.L / 2) + 1; m.C = { 1: new Float32Array(n), '-1': new Float32Array(n) };
    const near = []; for (let i = 0; i < n; i += 16) { const [x, z] = m.at(Math.min(m.L, i * 2 + 16)); near.push(E.filter(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < (Math.sqrt(q[4]) + 18) ** 2)); } // only the walls around each 32 m
    for (const sd of [1, -1]) for (let i = 0; i < n; i++) { const [x, z, nx, nz] = m.at(Math.min(m.L, i * 2)), dx = nx * sd, dz = nz * sd; let d = 30; for (const [ax, az, ex, ez, far] of near[i >> 4]) { if ((ax - x) * (ax - x) + (az - z) * (az - z) > far) continue; const q = dx * ez - dz * ex; if (Math.abs(q) < 1e-6) continue; const fx = ax - x, fz = az - z, t = (fx * ez - fz * ex) / q, u = (fx * dz - fz * dx) / q; if (t > 1 && t < d && u >= 0 && u <= 1) d = t; } m.C[sd][i] = d; }
    const cut = { 1: [], '-1': [] }, zone = [];
    r.n.forEach((id, i) => { const s = m.S[i], p = pts.get(id); if (p && p.t.highway === 'crossing' && p.t.crossing !== 'unmarked') { m.cross.push(s); for (const sd of [1, -1]) cut[sd].push([s - 6.5, s + 6.5]); }
      for (const [o, k] of use.get(id) || []) { if (o === r || IDS.has(o.id) || o.name === r.name) continue; for (const d of [-1, 1]) { const q = (k + d) * 2; if (q < 0 || q >= o.p.length) continue; const [x, z, nx, nz] = m.at(s), ex = o.p[q] - x, ez = o.p[q + 1] - z, l = Math.hypot(ex, ez) || 1, side = ex * nx + ez * nz > 0 ? 1 : -1, sn = Math.max(.4, Math.abs(ex * nx + ez * nz) / l), g = o.w / 2 / sn; if (o.c === 'service') { cut[side].push([s - g - 2.6 - RAMP, s + g + 2.6 + RAMP]); m.gates[side].push([s, g]); } else { cut[side].push([s - g - 12, s + g + 12]); m.gates[side].push([s, g + 4]); m.corner.push([s, side, g]); } } } });
    if (m.outer) { m.stops = data.points.filter(p => p.t.highway === 'bus_stop').map(p => m.proj(p.x, p.z)).filter(q => q.d < 20).map(q => ({ s: q.s, sd: q.off > 0 ? 1 : -1 })); continue; }
    for (const sd of [1, -1]) cut[sd].push([-9, 5], [m.L - 5, m.L + 9]); if (r.id === FLARE) for (const sd of [1, -1]) cut[sd].push([0, m.L]); if (r.id === TURN) for (const sd of [1, -1]) cut[sd].push([m.L - TL - 16, m.L]);
    for (let s = 0; s <= m.L; s += 1) for (const sd of [1, -1]) if (m.clear(s, sd) < LANE + BAY + 1.75) cut[sd].push([s - 1, s + 1]);
    for (const p of data.points) if (p.t.highway === 'bus_stop') { const q = m.proj(p.x, p.z); if (q.d < 16 && q.s > 8 && q.s < m.L - 8) zone.push({ s: q.s, sd: q.off > 0 ? 1 : -1, name: p.t.name }); }
    m.stops = zone;
    for (const sd of [1, -1]) { const C = cut[sd].sort((a, b) => a[0] - b[0]), fr = []; let p = 0; for (const [a, b] of C) { if (a > p) fr.push([p, a]); p = Math.max(p, b); }
      for (const [a, b] of fr) { const len = b - a - RAMP * 2, k = Math.floor(len / STALL); if (k < 2) continue; const w = k * STALL, s0 = a + RAMP + (len - w) / 2, run = [s0, s0 + w, 'park']; m.runs[sd].push(run); const bus = zone.find(z => z.sd === sd && z.s > a - 4 && z.s < b + 4), load = !bus && k > 4 && h2(a, r.id % 997) < .5;
        const bi = bus ? Math.max(0, Math.min(k - 3, Math.round((bus.s - s0) / STALL) - 2)) : -1, li = load ? (h2(b, 3) < .5 ? 0 : k - 2) : -1;
        for (let i = 0; i < k; i++) { const kind = bus && i >= bi && i < bi + 3 ? 'bus' : load && i >= li && i < li + 2 ? 'load' : 'park', s = s0 + (i + .5) * STALL, c = m.at(s, sd * (LANE + BAY / 2 + .05)); m.stalls.push({ s, sd, kind, x: c[0], z: c[1], yaw: Math.atan2(c[3], c[2]) + (sd > 0 ? 0 : Math.PI), r: h2(c[0], c[1]), i, k }); } } }
  }
  const all = [...secs, ...outer], wide = (r, x, z, s, sd) => { if (r.ms) return true; if (r.ml) return r.ml.clear(s, sd) < 17; if (!r.mside) return false; for (const m of all) { const q = m.proj(x, z); if (q.d < 21) return true; } return false; }; // where brick runs from kerb to wall
  return { secs, outer, wide, near(x, z, max = 14) { let b = null; for (const m of secs) { const q = m.proj(x, z); if (q.d < max && (!b || q.d < b.d)) { b = q; b.m = m; } } return b; } };
}
