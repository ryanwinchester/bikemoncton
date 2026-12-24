// The drivable network: OSM roads split at junctions into directed links with lanes, turn connectors, signals and right-of-way.
// Pure JavaScript (no three.js) so the soak test can run it in node.
export const CLASS = { motorway: 9, trunk: 8, motorway_link: 7, trunk_link: 7, primary: 6, primary_link: 5.5, secondary: 5, secondary_link: 4.5, tertiary: 4, tertiary_link: 3.5, unclassified: 3, residential: 2, living_street: 1 };
const SPEED = { motorway: 100, trunk: 80, motorway_link: 60, trunk_link: 60, primary: 55, primary_link: 45, secondary: 52, secondary_link: 42, tertiary: 50, tertiary_link: 40, unclassified: 55, residential: 38, living_street: 20 };
const PI = Math.PI, wrap = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
const hash = n => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// ---- a track is any path a car can follow: a lane of a link, or a turn connector
let TID = 0;
export class Track {
  constructor(pts, link, lane, conn) {
    // resample to a clean polyline, then store cumulative length and a speed limit profile
    const P = []; for (let i = 0; i < pts.length; i += 2) { const n = P.length; if (n && Math.hypot(pts[i] - P[n - 2], pts[i + 1] - P[n - 1]) < .05) continue; P.push(pts[i], pts[i + 1]); }
    if (P.length < 4) P.push(P[0] + .06, P[1]);
    this.id = TID++; this.p = Float32Array.from(P); this.n = P.length / 2; this.c = new Float32Array(this.n); for (let i = 1; i < this.n; i++) this.c[i] = this.c[i - 1] + Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1]);
    this.len = this.c[this.n - 1]; this.link = link; this.lane = lane; this.conn = conn; this.cars = []; this.exits = null; this.hint = 0;
  }
  // position at s into o = {x,z,dx,dz}
  at(s, o) {
    const c = this.c, p = this.p, n = this.n; let i = this.hint; if (i > n - 2 || c[i] > s) i = 0; while (i < n - 2 && c[i + 1] < s) i++; this.hint = i;
    const l = c[i + 1] - c[i] || 1e-6, t = (s - c[i]) / l, dx = (p[i * 2 + 2] - p[i * 2]) / l, dz = (p[i * 2 + 3] - p[i * 2 + 1]) / l; o.x = p[i * 2] + dx * l * t; o.z = p[i * 2 + 1] + dz * l * t; o.dx = dx; o.dz = dz; return o;
  }
  speeds(vmax) { // comfortable speed every 4 m, from curvature
    const N = Math.max(2, Math.ceil(this.len / 4) + 1), v = this.v = new Float32Array(N), a = {}, b = {}; this.vmax = vmax;
    for (let i = 0; i < N; i++) { const s = Math.min(this.len, i * 4), h = Math.min(5, this.len / 2); this.at(Math.max(0, s - h), a); this.at(Math.min(this.len, s + h), b); const th = Math.abs(wrap(Math.atan2(b.dx, b.dz) - Math.atan2(a.dx, a.dz))), k = th / Math.max(1, Math.min(this.len, s + h) - Math.max(0, s - h)); v[i] = Math.max(3.2, Math.min(vmax, Math.sqrt(2.3 / Math.max(k, 1e-4)))); }
    for (let i = N - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * 1.5 * 4)); return this;
  }
  limit(s) { const f = s / 4, i = f | 0; return i >= this.v.length - 1 ? this.v[this.v.length - 1] : this.v[i] + (this.v[i + 1] - this.v[i]) * (f - i); }
}
function offset(p, d) { // shift a polyline to its right by d
  const n = p.length / 2, o = new Array(p.length); if (!d) return p.slice();
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let ux = p[i * 2] - p[a * 2], uz = p[i * 2 + 1] - p[a * 2 + 1], vx = p[b * 2] - p[i * 2], vz = p[b * 2 + 1] - p[i * 2 + 1]; const l = Math.hypot(ux, uz) || 1, m = Math.hypot(vx, vz) || 1; if (i === 0) { ux = vx / m; uz = vz / m; } else { ux /= l; uz /= l; } if (i === n - 1) { vx = ux; vz = uz; } else { vx /= m; vz /= m; } let nx = -(uz + vz), nz = ux + vx; const q = Math.hypot(nx, nz) || 1; nx /= q; nz /= q; const k = d / Math.max(.6, nx * -uz + nz * ux); o[i * 2] = p[i * 2] + nx * k; o[i * 2 + 1] = p[i * 2 + 1] + nz * k; }
  return o;
}
function cut(p, a, b) { // trim a from the start, b from the end
  const n = p.length / 2, c = [0]; for (let i = 1; i < n; i++) c.push(c[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1])); const L = c[n - 1], e = L - b, o = [];
  const at = s => { let i = 0; while (i < n - 2 && c[i + 1] < s) i++; const t = (s - c[i]) / (c[i + 1] - c[i] || 1); o.push(p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * t, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * t); };
  at(a); for (let i = 1; i < n - 1; i++) if (c[i] > a + .1 && c[i] < e - .1) o.push(p[i * 2], p[i * 2 + 1]); at(e); return o;
}
// distance from (x,z) to the first `reach` metres of a link seen from one end
function near(p, dir, x, z, reach) { const n = p.length / 2; let b = 1e9, s = 0; for (let j = 0; j < n - 1 && s < reach; j++) { const i = dir > 0 ? j : n - 1 - j, k = i + dir, ax = p[i * 2], az = p[i * 2 + 1], dx = p[k * 2] - ax, dz = p[k * 2 + 1] - az, L = dx * dx + dz * dz || 1e-6; let t = ((x - ax) * dx + (z - az) * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z)); s += Math.sqrt(L); } return b; }
function bezier(a, b, r) { // smooth turn from {x,z,dx,dz} to {x,z,dx,dz}
  const d = Math.hypot(b.x - a.x, b.z - a.z), th = Math.abs(wrap(Math.atan2(b.dx, b.dz) - Math.atan2(a.dx, a.dz))), k = d * (th < .2 ? .34 : Math.min(.62, .36 + th * .1)), n = Math.max(2, Math.ceil(d / 1.4)), o = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; o.push(A * a.x + B * (a.x + a.dx * k) + C * (b.x - b.dx * k) + D * b.x, A * a.z + B * (a.z + a.dz * k) + C * (b.z - b.dz * k) + D * b.z); } return o;
}

export function parkingSide(r) { // 0 none, 1 = right of point order, -1 = left. Shared by lanes and parked cars.
  if (r.pkb || r.bridge || r.tunnel || r.junction || /^Ryan Street/.test(r.name || '')) return 0; /* no kerbside parking where the edge strip is a cycle lane */ if (r.c !== 'residential' && !(r.c === 'tertiary' && r.w > 8)) return 0; if (r.w < 7.5 || (r.one && r.l > 1)) return 0; return hash(r.id | 0) < .5 ? 1 : -1;
}

export function buildGraph(data) {
  const roads = data.roads, use = new Map(), links = [], nodes = new Map(), ok = r => r.car && CLASS[r.c] && !(r.l === 1 && !r.one) && r.p.length >= 4 && !(r.access && /^(no|private)$/.test(r.access));
  const node = (id, x, z) => { let n = nodes.get(id); if (!n) nodes.set(id, n = { id, x, z, in: [], out: [], cl: null, conns: null }); return n; };
  roads.forEach(r => { if (ok(r)) r.n.forEach((n, i) => use.set(n, (use.get(n) || 0) + (i === 0 || i === r.n.length - 1 ? 1 : 2))); });
  const tag = new Map(); for (const p of data.points) if (p.t.highway === 'crossing' && p.t.crossing !== 'unmarked' && p.t['crossing:markings'] !== 'no') tag.set(p.id, 1);
  const where = new Map(); // node id -> [link, distance from its start] for points in the middle of links (signs)
  roads.forEach((r, ri) => {
    if (!ok(r)) return; const N = r.n.length; let s = 0;
    for (let i = 1; i < N; i++) {
      if (i < N - 1 && use.get(r.n[i]) < 3 && !(r.n[i] === r.n[s])) continue;
      const p = r.p.slice(s * 2, i * 2 + 2); let L = 0; for (let k = 2; k < p.length; k += 2) L += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]);
      if (L < .3) { continue; }
      const a = node(r.n[s], p[0], p[1]), b = node(r.n[i], p[p.length - 2], p[p.length - 1]), lanes = r.l; const sh = r.c === 'motorway' || r.c === 'trunk' ? r.wst && r.sh || 1.5 : r.wst && r.sh || 0; let lw = (r.w - sh * 2 - (r.rs || 0)) / lanes, nf = r.l, nb = 0;
      if (!r.one) { const F = +r['lanes:forward'] || 0, K = +r['lanes:backward'] || 0; nf = F || (K ? r.l - K : r.l === 3 ? 1 : Math.floor(r.l / 2)); nb = K || (F ? r.l - F : r.l === 3 ? 1 : Math.floor(r.l / 2)); if (nf + nb > r.l) lw = (r.w - sh * 2) / (Math.max(1, nf) + Math.max(1, nb)); nf = Math.max(1, nf); nb = Math.max(1, nb); }
      const mid = r.n.slice(s + 1, i), side = parkingSide(r);
      const mk = (from, to, pts, n, dir) => {
        const k = { i: links.length, r, ri, dir, from, to, p: pts, L, n, lw, rank: CLASS[r.c], round: !!r.junction, rev: null, tracks: null, ctl: 0, sigA: -1, t0: 0, t1: 0, dead: false, stops: null };
        const m = pts.length; k.h0 = Math.atan2(pts[2] - pts[0], -(pts[3] - pts[1])); k.h1 = Math.atan2(pts[m - 2] - pts[m - 4], -(pts[m - 1] - pts[m - 3])); { let q = m - 4; while (q > 0 && Math.hypot(pts[m - 2] - pts[q], pts[m - 1] - pts[q + 1]) < 5) q -= 2; k.h1 = Math.atan2(pts[m - 2] - pts[q], -(pts[m - 1] - pts[q + 1])); q = 2; while (q < m - 2 && Math.hypot(pts[q] - pts[0], pts[q + 1] - pts[1]) < 5) q += 2; k.h0 = Math.atan2(pts[q] - pts[0], -(pts[q + 1] - pts[1])); }
        const x = kmh(r); k.v = x / 3.6; k.off = []; let left = r.w / 2 - sh; // room to the left of the centreline; divided roads drawn closer together than their width share the space
        if (r.one && r.w > 6 && !r.junction && data.nearestRoad) for (let q = 25; q < L - 24; q += 20) { let i = 0, u = q; while (i < m / 2 - 2) { const l = Math.hypot(pts[i * 2 + 2] - pts[i * 2], pts[i * 2 + 3] - pts[i * 2 + 1]); if (u <= l) break; u -= l; i++; } const dx = pts[i * 2 + 2] - pts[i * 2], dz = pts[i * 2 + 3] - pts[i * 2 + 1], l = Math.hypot(dx, dz) || 1, X = pts[i * 2] + dx * u / l, Z = pts[i * 2 + 1] + dz * u / l, o = data.nearestRoad(X, Z, 13, e => e !== r && e.one && e.w > 6 && e.name === r.name && CLASS[e.c]); if (o) { const p = o.road.p, j = o.seg * 2; if ((p[j + 2] - p[j]) * dx + (p[j + 3] - p[j + 1]) * dz < 0) left = Math.min(left, o.d * r.w / (r.w + o.road.w) - .1); } }
        if (left < r.w / 2 - sh - .2) { const rt = r.w / 2 - sh - (r.rs || 0); while (n > 1 && (left + rt) / n < 2.75) n--; k.n = n; k.lw = (left + rt) / n; k.shift = left; } // lane offsets to the right of the centreline, inner lane first
        for (let q = 0; q < n; q++) k.off.push(k.shift !== undefined ? (q + .5) * k.lw - k.shift : r.one ? (q + .5) * lw - r.w / 2 + (r.rs ? 0 : (r.w - lw * n) / 2) : (() => { const c = (r.w - sh * 2 - (nf + nb) * lw) / 2 + (dir > 0 ? (nb - nf) : (nf - nb)) / 2 * lw; let d = c + (q + .5) * lw; if (side && n === 1) d = side === dir ? Math.max(1.0, r.w / 2 - 3.25) : Math.min(2.25, r.w / 2 - 1.5); else if (r.ms) d = r.ms.lane(0); else if (n === 1) d = Math.min(d, r.w / 2 - 1.35, 2.3); return d; })());
        if (r.lanesAt) k.off = r.lanesAt(k, k.n); links.push(k); from.out.push(k); to.in.push(k); return k;
      };
      // marked crosswalks near an end push the stop line back
      let D = 0, xa = 0, xb = 0; for (let q = 0; q < mid.length; q++) { D += Math.hypot(p[q * 2 + 2] - p[q * 2], p[q * 2 + 3] - p[q * 2 + 1]); const c = tag.get(mid[q]); if (!c) continue; if (D < 24) xa = Math.max(xa, D + 2.9); if (L - D < 24) xb = Math.max(xb, L - D + 2.9); }
      const f = mk(a, b, p, nf, 1); f.xw = xb; let bk = null; if (!r.one) { const q = []; for (let k = p.length - 2; k >= 0; k -= 2) q.push(p[k], p[k + 1]); bk = mk(b, a, q, nb, -1); bk.xw = xa; f.rev = bk; bk.rev = f; }
      let d = 0; for (let k = 0; k < mid.length; k++) { d += Math.hypot(p[k * 2 + 2] - p[k * 2], p[k * 2 + 3] - p[k * 2 + 1]); where.set(mid[k], [f, d, bk]); } s = i;
    }
  });
  // ---- junctions mapped as several nodes a few metres apart become one
  for (const k of links) if (k.L < 9 && !k.round && k.from !== k.to) {
    const a = k.from, b = k.to; if (a.x0 === undefined) { a.x0 = a.x1 = a.x; a.z0 = a.z1 = a.z; } if (b.x0 === undefined) { b.x0 = b.x1 = b.x; b.z0 = b.z1 = b.z; } if (Math.max(a.x1, b.x1) - Math.min(a.x0, b.x0) > 22 || Math.max(a.z1, b.z1) - Math.min(a.z0, b.z0) > 22) continue;
    a.x0 = Math.min(a.x0, b.x0); a.x1 = Math.max(a.x1, b.x1); a.z0 = Math.min(a.z0, b.z0); a.z1 = Math.max(a.z1, b.z1); for (const q of b.in) { q.to = a; a.in.push(q); } for (const q of b.out) { q.from = a; a.out.push(q); } (a.ids = a.ids || [a.id]).push(...(b.ids || [b.id])); a.merged = true; b.in = []; b.out = []; b.into = a;
  }
  for (const n of [...nodes.values()]) { if (n.into) continue; if (n.merged) { const self = q => q.from === n && q.to === n && q.L < 22; for (const q of n.in) if (self(q)) q.gone = true; n.in = n.in.filter(q => !self(q)); n.out = n.out.filter(q => !self(q)); n.x = (n.x0 + n.x1) / 2; n.z = (n.z0 + n.z1) / 2; } }
  for (const [id, n] of nodes) if (n.into) { let m = n; while (m.into) m = m.into; nodes.set(id, m); } { let j = 0; for (const k of links) if (!k.gone) { k.i = j; links[j++] = k; } links.length = j; }
  // ---- junction size: lanes stop short of every road they would cross or join
  const nodeSet = new Set(nodes.values());
  for (const n of nodeSet) {
    const arms = []; for (const k of n.in) arms.push([k, 1]); for (const k of n.out) if (!k.rev || !n.in.includes(k.rev)) arms.push([k, 0]);
    n.deg = arms.length; n.drop = n.deg <= 2 && n.in.some(k => { const o = n.out.filter(q => q !== k.rev); return o.length && o.every(q => q.n < k.n); }); n.plain = n.deg <= 2 && !n.merged && !n.drop; const rb = arms.some(a => a[0].round);
    for (const [k, inn] of arms) {
      const h = inn ? k.h1 + PI : k.h0; let t = n.plain ? .6 : n.drop ? Math.min(k.L * .4, 3 + k.v) : 1.5;
      if (!n.plain) for (const [q, qi] of arms) {
        if (q === k || q === k.rev) continue; const g = qi ? q.h1 + PI : q.h0, a = Math.abs(wrap(g - h)); if (a > 2.7) continue; const par = a < .55, cap = Math.min(k.L * .7, par ? 170 : rb ? 7 : 24), need = par ? q.r.w / 2 + k.r.w / 2 - .7 : q.r.w / 2 + (rb ? 1 : q.rank >= 4 && k.rank >= 2 ? 3.4 : 2);
        const P = k.p, m = P.length / 2; let s = 0, i = 0, d = 0, step = par ? 3 : 1; const Q = qi ? -1 : 1; // walk back from the node
        while (d < cap) { const ia = inn ? m - 1 - i : i, ib = inn ? ia - 1 : ia + 1; if (ib < 0 || ib >= m) break; const L = Math.hypot(P[ib * 2] - P[ia * 2], P[ib * 2 + 1] - P[ia * 2 + 1]) || 1e-6; if (d > s + L) { s += L; i++; continue; } const u = (d - s) / L, x = P[ia * 2] + (P[ib * 2] - P[ia * 2]) * u, z = P[ia * 2 + 1] + (P[ib * 2 + 1] - P[ia * 2 + 1]) * u; if (d >= t && near(q.p, Q, x, z, cap + 15) >= need) break; d += step; }
        t = Math.max(t, Math.min(d, cap));
      }
      if (k.round) t = Math.min(t, 2.2);
      if (inn) { k.t1 = t; if (k.rev) k.rev.t0 = t; } else { k.t0 = t; if (k.rev) k.rev.t1 = t; }
    }
  }
  for (const k of links) if (k.xw && !k.to.plain) k.t1 = Math.max(k.t1, k.xw);
  for (const k of links) { const m = k.L * .9, s = k.t0 + k.t1; if (s > m) { k.t0 *= m / s; k.t1 *= m / s; } }
  // ---- signals: group nodes of one intersection
  const sig = data.points.filter(p => p.t.highway === 'traffic_signals' && (nodes.has(p.id) || where.has(p.id))), clusters = [], par = sig.map((_, i) => i), find = i => par[i] === i ? i : par[i] = find(par[i]);
  const jn = p => { const n = nodes.get(p.id); if (n && !n.plain) return n; const dir = p.t['traffic_signals:direction']; let best = null, bd = 45; const w = where.get(p.id); if (w) { const [f, d, b] = w; if (dir !== 'backward' && !f.to.plain && f.L - d < bd) { bd = f.L - d; best = f.to; } if (b && dir !== 'forward' && !b.to.plain && d < bd) { bd = d; best = b.to; } } else if (n) for (const k of n.out) if (!k.to.plain && k.L < bd) { bd = k.L; best = k.to; } return best; };
  const own = sig.map(jn); for (let i = 0; i < sig.length; i++) for (let j = 0; j < i; j++) { const a = own[i] || sig[i], b = own[j] || sig[j]; if (Math.hypot(a.x - b.x, a.z - b.z) < 34 || (own[i] && own[i] === own[j])) par[find(i)] = find(j); }
  const grp = new Map(); sig.forEach((p, i) => { const g = find(i); if (!grp.has(g)) grp.set(g, { pts: [], nodes: new Set() }); const q = grp.get(g); q.pts.push(p); if (own[i]) q.nodes.add(own[i]); });
  for (const g of grp.values()) {
    const cl = { id: clusters.length, nodes: g.nodes, pts: g.pts, app: [], x: 0, z: 0 };
    if (!g.nodes.size) { // mid-block crossing signal: stop the lanes there
      const p = g.pts[0], w = where.get(p.id); if (!w) continue; cl.mid = true; cl.x = p.x; cl.z = p.z; cl.off = hash(p.id % 1e9) * 60; cl.T = 64; cl.A = [0, 46]; cl.B = [51, 60]; for (const k of [w[0], w[2]]) if (k) { k.midSig = { cl, s: (k.dir > 0 ? w[1] : k.L - w[1]) - 3, ax: 0 }; cl.app.push({ k, ax: 0 }); } clusters.push(cl); continue;
    }
    // absorb neighbouring junction nodes joined by short links (divided roads, slip lanes)
    for (let pass = 0; pass < 2; pass++) for (const n of [...g.nodes]) for (const k of [...n.out, ...n.in]) { const o = k.from === n ? k.to : k.from; if (!o.plain && k.L < 24 && !k.round && k.rank >= 2) { let dmin = 1e9; for (const p of g.pts) dmin = Math.min(dmin, Math.hypot(p.x - o.x, p.z - o.z)); if (dmin < 26) g.nodes.add(o); } }
    for (const n of g.nodes) { n.cl = cl; cl.x += n.x / g.nodes.size; cl.z += n.z / g.nodes.size; }
    const ins = []; for (const n of g.nodes) for (const k of n.in) if (!g.nodes.has(k.from) || k.L > 45) ins.push(k); else k.inner = true;
    if (!ins.length) continue; let main = ins[0]; for (const k of ins) if (k.rank * 100 + k.n * 10 + k.L * .001 > main.rank * 100 + main.n * 10 + main.L * .001) main = k;
    for (const k of ins) { const a = Math.abs(wrap(k.h1 - main.h1)), ax = a < PI / 4 || a > PI * .75 ? 0 : 1; k.ctl = 3; k.sigA = ax; k.cl = cl; cl.app.push({ k, ax }); }
    const big = main.rank >= 5 && ins.length > 3; const g0 = big ? 30 : 22, g1 = cl.app.some(a => a.ax) ? (big ? 20 : 15) : 4; cl.A = [0, g0]; cl.B = [g0 + 5.5, g0 + 5.5 + g1]; cl.T = g0 + g1 + 11; cl.off = hash(g.pts[0].id % 1e9) * cl.T; clusters.push(cl);
  }
  // ---- stop and yield signs
  const signs = [], ctl = (k, c, mapped) => { if (k.ctl === 3 || k.round || k.to.plain) return; if (c > k.ctl || (c && !k.ctl)) { k.ctl = c; k.mapped = mapped; } };
  for (const p of data.points) {
    const h = p.t.highway; if (h !== 'stop' && h !== 'give_way') continue; const c = h === 'stop' ? 2 : 1, n = nodes.get(p.id), dir = p.t.direction || p.t[h + ':direction'], w = where.get(p.id);
    if (n && !n.plain) { for (const k of n.in) if (c === 2 || k.rank <= 5) ctl(k, c, true); continue; }
    const go = k => { let g = k, q = 0; while (g && g.to.plain && q++ < 4) g = g.to.out.find(o => o !== g.rev); if (g) ctl(g, c, true); };
    if (w) { const [f, d, b] = w; if (dir === 'forward') go(f); else if (dir === 'backward') b && go(b); else if (dir === 'both' ) { go(f); b && go(b); } else go(!b || f.L - d < d ? f : b); } else if (n) { for (const k of n.in) if (k.L < 40 || !dir) { const f = k.to.out.find(o => o !== k.rev); if (f && (dir === 'backward' ? f.dir < 0 : dir === 'forward' ? f.dir > 0 : f.L < 40)) go(f); } }
  }
  for (const n of nodeSet) { // unmapped side streets: the minor road or the stem of a T gives way (signed where it meets a busier street)
    if (n.plain || n.cl) continue; const rb = n.out.some(k => k.round); let hi = 0; const slip = k => /_link/.test(k.r.c); for (const k of n.in) if (!slip(k)) hi = Math.max(hi, k.rank);
    for (const k of n.in) { if (k.ctl || k.round) continue; if (rb) { k.ctl = 1; continue; } const thru = n.out.some(o => o !== k.rev && Math.abs(wrap(o.h0 - k.h1)) < .6); if (slip(k)) { if (hi > 0) k.ctl = 1; } else if (k.rank < hi - .4 && k.rank < 5) k.ctl = 2; else if (!thru && n.in.length <= 3 && !n.in.some(q => q.ctl)) { k.ctl = 2; k.soft = k.rank < 3; } }
  }
  for (const k of links) if (k.ctl === 1 || k.ctl === 2) signs.push(k);
  // ---- where cars may go: skip links that only lead to dead ends
  const okTurn = (a, b) => b !== a.rev && Math.abs(wrap(b.h0 - a.h1)) < 2.62, alive = k => !k.dead; let ch = true, guard = 0;
  const edge = n => n.x < data.meta.x0 + 250 || n.x > data.meta.x1 - 250 || n.z < data.meta.z0 + 250 || n.z > data.meta.z1 - 250;
  while (ch && guard++ < 60) { ch = false; for (const k of links) if (!k.dead && !edge(k.to) && !k.to.out.some(o => alive(o) && okTurn(k, o))) { k.dead = true; ch = true; } }
  // bus stops
  for (const p of data.points) if (p.t.highway === 'bus_stop') { let b = null, bd = 16; const R = data.nearestRoad ? data.nearestRoad(p.x, p.z, 16, r => ok(r) && CLASS[r.c] >= 2) : null; if (!R) continue; for (const k of byRoad(R.index)) { const q = proj(k.p, p.x, p.z); if (q.side > 0 && q.d < bd && q.s > 14 && q.s < k.L - 8) { bd = q.d; b = [k, q.s]; } } if (b) (b[0].stops = b[0].stops || []).push(b[1]); }
  var roadIdx; function byRoad(i) { if (!roadIdx) { roadIdx = new Map(); for (const k of links) { let a = roadIdx.get(k.ri); if (!a) roadIdx.set(k.ri, a = []); a.push(k); } } return roadIdx.get(i) || []; }
  return { links, nodes, clusters, signs, okTurn };
}
export function kmh(r) { return r.maxspeed ? +r.maxspeed || SPEED[r.c] : r.junction ? 28 : SPEED[r.c]; }
export function proj(p, x, z) { let bd = 1e9, bs = 0, side = 0, s = 0, px = 0, pz = 0, dx0 = 0, dz0 = 0; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz) || 1e-6; let t = ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (L * L); t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - p[i] - dx * t, ez = z - p[i + 1] - dz * t, d = Math.hypot(ex, ez); if (d < bd) { bd = d; bs = s + t * L; side = dx * ez - dz * ex; px = p[i] + dx * t; pz = p[i + 1] + dz * t; dx0 = dx / L; dz0 = dz / L; } s += L; } return { d: bd, s: bs, side, x: px, z: pz, dx: dx0, dz: dz0 }; }

// ---- lanes and connectors are made on demand
export function tracksOf(k) {
  if (k.tracks) return k.tracks; const v = k.v; k.tracks = k.off.map((d, i) => { const t = new Track(cut(k.r.ms ? k.r.ms.path(k.p, k.dir) : offset(k.p, d), k.t0, k.t1), k, i, null); t.speeds(v); t.stops = null; if (k.stops && i === k.n - 1) t.stops = k.stops.map(s => s - k.t0).filter(s => s > 6 && s < t.len - 4); if (k.midSig && i >= 0) t.midS = k.midSig.s - k.t0; return t; }); return k.tracks;
}
const A = {}, B = {};
export function exitsOf(t, G) { // connectors leaving a lane: [{t: Track, to: lane Track, turn, w: likelihood}]
  if (t.exits) return t.exits; const k = t.link, n = k.to, E = t.exits = []; let outs = n.out.filter(o => o !== k.rev && !o.dead && G.okTurn(k, o)); if (!outs.length) return E;
  const ang = o => wrap(o.h0 - k.h1), multi = k.n > 1 && outs.length > 1; let best = null; for (const o of outs) if (!best || Math.abs(ang(o)) - o.rank * .06 < Math.abs(ang(best)) - best.rank * .06) best = o;
  outs = outs.map(o => ({ o, a: ang(o) })).sort((p, q) => p.a - q.a); // left to right
  for (const { o, a } of outs) {
    const turn = o === best && Math.abs(a) < .9 ? 0 : a < 0 ? -1 : 1; if (multi) { if (turn < 0 && t.lane > 0) continue; if (turn > 0 && t.lane < k.n - 1) continue; }
    const T = tracksOf(o); let li = turn < 0 ? 0 : turn > 0 ? T.length - 1 : Math.min(T.length - 1, t.lane);
    if (turn === 0) { let bd = 1e9; for (let q = 0; q < T.length; q++) { const e = Math.abs(o.off[q] - k.off[t.lane]) + (q < li ? .3 : 0); if (e < bd) { bd = e; li = q; } } } // straight on: the lane that lines up
    const to = T[li]; t.at(t.len, A); to.at(0, B); // long acute merges and through lanes keep to the road's own line; ordinary turns are a single smooth curve
    const long = turn === 0 && !n.plain && Math.abs(a) < .5 && k.t1 + o.t0 > 26 && t.lane < k.n && Math.abs((o.off[to.lane] ?? 0) - k.off[t.lane]) < .6; let pts;
    if (long) { const p = cut(offset(k.p, k.off[t.lane]), k.L - k.t1, 0), q = cut(offset(o.p, o.off[to.lane]), 0, Math.max(0, o.L - o.t0)); pts = p.slice(0, -2).concat(q.slice(2)); pts[0] = A.x; pts[1] = A.z; pts[pts.length - 2] = B.x; pts[pts.length - 1] = B.z; } else if (Math.abs(a) < .5 && k.t1 > 26) { const p = cut(offset(k.p, k.off[t.lane]), k.L - k.t1, k.t1 * .5), e = p.length; p[0] = A.x; p[1] = A.z; const l = Math.hypot(p[e - 2] - p[e - 4], p[e - 1] - p[e - 3]) || 1; pts = p.slice(0, -2).concat(bezier({ x: p[e - 2], z: p[e - 1], dx: (p[e - 2] - p[e - 4]) / l, dz: (p[e - 1] - p[e - 3]) / l }, B)); } // slip lane: along its own line, then across
    else pts = bezier(A, B);
    const c = new Track(pts, null, 0, null); c.speeds(Math.min(k.v, o.v) * (turn ? .8 : 1)); if (turn && Math.abs(a) > .9) for (let i = 0; i < c.v.length; i++) c.v[i] = Math.min(c.v[i], turn > 0 ? 5.2 : 6.8);
    const x = { t: c, from: t, to, turn, a, w: (turn === 0 ? 5 : 1.1) * (.35 + o.rank / 6) * (o.rank < 3 && k.rank > 3 ? .25 : 1) * (o.rank === 2 && k.rank === 2 ? .8 : 1), node: n, occ: 0, conf: null, inner: !!k.inner }; c.conn = x; E.push(x); (n.conns = n.conns || []).push(x); 
  }
  return E;
}
const dist2seg = (P, Q, lim) => { for (let i = 0; i < P.n; i++) for (let j = 0; j < Q.n; j++) { const dx = P.p[i * 2] - Q.p[j * 2], dz = P.p[i * 2 + 1] - Q.p[j * 2 + 1]; if (dx * dx + dz * dz < lim) return true; } return false; };
// nodes a few metres apart act as one junction: a car standing in one blocks the others
export function groupOf(n) {
  if (n.grp) return n.grp; const S = new Set([n]), q = [n]; while (q.length && S.size < 9) { const m = q.pop(); for (const k of m.out.concat(m.in)) { const o = k.from === m ? k.to : k.from; if (!S.has(o) && !k.round && (k.L < 22 || (m.cl && m.cl === o.cl && k.L < 40))) { S.add(o); q.push(o); } } } return n.grp = [...S];
}
export function readyNode(n, G) { if (n.ready) return; n.ready = true; for (const k of n.in) if (!k.dead) for (const t of tracksOf(k)) exitsOf(t, G); } // all movements known before anyone checks conflicts
export function conflicts(x, G) {
  if (x.conf) return x.conf; x.mrg = null; const C = [], g = groupOf(x.node); for (const m of g) readyNode(m, G); if (!x.node.plain) for (const m of g) for (const y of m.conns || []) { if (y === x || (y.from === x.from) || y.to === x.from || x.to === y.from) continue; if (m !== x.node && y.from.link.rev && y.from.link.rev === x.to.link && y.from.len > 9) continue; { const p = x.from.link, q = y.from.link; if (Math.abs(x.a) < .7 && Math.abs(y.a) < .7 && Math.abs(wrap(p.h1 - q.h1)) > 2.5 && (p.rev === y.to.link || q.rev === x.to.link)) continue; } // the two directions of one road never block each other
    if (y.to === x.to && y.node === x.node && Math.abs(y.a - x.a) < .7 && (x.node.drop || (x.to.link.rank >= 4 && !x.node.cl && Math.max(x.t.len, y.t.len) > 30))) { (x.mrg = x.mrg || []).push(y); continue; } if (y.to === x.to || dist2seg(x.t, y.t, 2.8 * 2.8)) C.push(y); } return x.conf = C;
}
// ---- signal state from the clock alone. ax: 0 main road, 1 cross road. -> 0 red, 1 yellow, 2 green
export function phase(cl, ax, t) { const u = ((t + cl.off) % cl.T + cl.T) % cl.T, g = ax ? cl.B : cl.A; return u >= g[0] && u < g[1] ? 2 : u >= g[1] && u < g[1] + 3.6 && !(ax && cl.mid) ? 1 : 0; }
export function greenLeft(cl, ax, t) { const u = ((t + cl.off) % cl.T + cl.T) % cl.T, g = ax ? cl.B : cl.A; return u < g[1] ? g[1] - u : 0; }
