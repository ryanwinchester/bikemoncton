// Moving traffic: intelligent-driver-model car following on the lane graph, right-of-way at junctions, signals, bus stops, and
// polite behaviour around the cyclist. Pure JavaScript; no per-frame allocation while driving.
import { tracksOf, exitsOf, conflicts, phase, CLASS } from './graph.js';

const DENS = { motorway: 7, trunk: 9, motorway_link: 4, trunk_link: 4, primary: 13, primary_link: 6, secondary: 11.5, secondary_link: 6, tertiary: 7.5, tertiary_link: 4, unclassified: 3, residential: .85, living_street: .4 };
const BUSY = /Main Street|Mountain Road|Wheeler|Vaughan Harvey|St\. George|Champlain|Mapleton|Dieppe/;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a;
const P = {}, Q = {}, O = {};

// kinds: [{ w: weight, len, wid, fo, wb, half, amax, vmax (m/s), hwy: min rank, trailer?, bus? , ...}]
export class Traffic {
  constructor(G, kinds, opt = {}) {
    this.G = G; this.kinds = kinds; this.cars = []; this.t = 0; this.cap = opt.cap || 120; this.R = opt.R || 480; this.seed = opt.seed || 12345; this.id = 1; this.ground = opt.ground || null; this.player = { x: 0, y: 0, z: 0, h: 0, v: 0, on: false }; this.cam = { x: 0, z: 0, dx: 0, dz: -1 }; this.lanes = []; this.want = 0; this.scan = 0; this.tick = 0; this.next = 0; this.frame = 0; this.passed = 0; this.removed = 0;
    const C = this.C = 250, grid = this.grid = new Map(); for (const k of G.links) { if (k.dead) continue; const seen = new Set(); for (let i = 0; i < k.p.length; i += 2) { const q = Math.floor(k.p[i] / C) * 4001 + Math.floor(k.p[i + 1] / C); if (!seen.has(q)) { seen.add(q); let a = grid.get(q); if (!a) grid.set(q, a = []); a.push(k); } } }
  }
  rnd() { let t = (this.seed = (this.seed + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  // ---- which lanes are near, and how many cars they should carry
  survey() {
    const { x, z } = this.player, C = this.C, R = this.R, L = this.lanes; L.length = 0; let sum = 0; this.stamp = (this.stamp || 0) + 1;
    for (let a = Math.floor((x - R) / C); a <= Math.floor((x + R) / C); a++) for (let b = Math.floor((z - R) / C); b <= Math.floor((z + R) / C); b++) { const g = this.grid.get(a * 4001 + b); if (g) for (const k of g) { if (k.stamp === this.stamp || k.inner) continue; k.stamp = this.stamp; const m = (k.p.length >> 2) * 2; if (Math.hypot(k.p[m] - x, k.p[m + 1] - z) > R + 150) continue; if (k.L - k.t0 - k.t1 < 14) continue; const d = DENS[k.r.c] * (k.r.name && BUSY.test(k.r.name) ? (/Main Street|Wheeler/.test(k.r.name) ? 1.8 : 1.35) : 1); k.dens = d; for (const t of tracksOf(k)) { sum += d * t.len / 1000; L.push(t); t.cum = sum; } } }
    this.sum = sum; this.want = Math.min(this.cap, Math.round(sum));
  }
  pickLane() { const u = this.rnd() * this.sum, L = this.lanes; let a = 0, b = L.length - 1; while (a < b) { const m = (a + b) >> 1; if (L[m].cum < u) a = m + 1; else b = m; } return L[a]; }
  pickKind(k, len) { // heavy vehicles only where they belong
    const rank = k.rank; let s = 0; for (const q of this.kinds) s += q.w * this.fits(q, rank, len, k); let u = this.rnd() * s; for (const q of this.kinds) { u -= q.w * this.fits(q, rank, len, k); if (u <= 0) return q; } return this.kinds[0];
  }
  fits(q, rank, len, k) { return len < q.len + 8 || rank < (q.min || 0) || rank > (q.max || 99) ? 0 : q.hwy && rank >= 7 ? q.hwy : 1; }
  seen(x, z) { const c = this.cam, dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); return d < 60 || (d < 330 && (dx * c.dx + dz * c.dz) / d > .35); }
  trySpawn(anywhere) {
    if (!this.lanes.length) return false; const t = this.pickLane(), kd = this.pickKind(t.link, t.len); if (t.len < kd.len + 8) return false; const s = kd.len + 2 + this.rnd() * (t.len - kd.len - 6); t.at(s, P); const d = Math.hypot(P.x - this.player.x, P.z - this.player.z);
    if (d > this.R + 60 || d < 14 || (!anywhere && this.seen(P.x, P.z))) return false; const v = t.limit(s) * .75; let at = 0;
    for (const c of t.cars) { if (c.s > s) { if (c.s - c.k.len - s < 5 + v * .8) return false; at++; } else if (s - kd.len - c.s < 5 + c.v * 1.2) return false; }
    const c = { id: this.id++, k: kd, t, s, v, a: 0, plan: [], gr: 0, held: [], prev: [null, null, null, null, null], odo: 0, lat: 0, latT: 0, latV: 0, wait: 0, stopped: 0, dwell: 0, served: -1, fac: .9 + this.rnd() * .2, pass: 0, rtor: false, lead: null, old: null, lc: 2 + this.rnd() * 4, blink: this.rnd() * 6, look: this.rnd(), x: 0, y: 0, z: 0, h: 0, steer: 0, yf: 0, yr: 0, gy: false, sig: [0, 0, 0, 1], m: new Float32Array(16), m2: kd.trailer ? new Float32Array(16) : null, tx: 0, tz: 0, th: 0, ty: 0, stuck: 0, born: this.t };
    c.m[15] = 1; if (c.m2) c.m2[15] = 1; this.dress && this.dress(c); t.cars.splice(at, 0, c); this.plan(c); this.cars.push(c); this.pose(c, 0, true); return true;
  }
  remove(c) { const a = c.t.cars, i = a.indexOf(c); if (i >= 0) a.splice(i, 1); while (c.held.length) { c.held.pop().x.occ--; } c.gone = true; c.lead = null; for (const o of this.cars) if (o.lead === c) o.lead = null; }
  plan(c) {
    while (c.plan.length < 4) { const last = c.plan.length ? c.plan[c.plan.length - 1].to : c.t.conn ? c.t.conn.to : c.t, E = exitsOf(last, this.G); if (!E.length) return; let s = 0; const big = c.k.len > 11; for (const e of E) s += this.weight(e, big, c); let u = this.rnd() * s, x = E[0]; for (const e of E) { u -= this.weight(e, big, c); if (u <= 0) { x = e; break; } } c.plan.push(x); }
  }
  weight(e, big, c) { const r = e.to.link.rank; if (big) { if (r < (c.k.min || 0)) return .0001; return e.w * (Math.abs(e.a) > .8 ? .12 : 1); } return e.w; }

  // ---- reset everything around the player (start, teleport)
  populate() { for (const c of this.cars) this.remove(c); this.cars.length = 0; this.survey(); for (let i = 0; i < this.want * 14 && this.cars.length < this.want; i++) this.trySpawn(true); for (let i = 0; i < 240; i++) this.step(1 / 20, true); for (const c of this.cars) this.pose(c, 1, true); }

  update(dt) {
    this.frame++; this.scan -= dt; if (this.scan <= 0) { this.scan = 1.1; this.survey(); }
    this.next -= dt; if (this.next <= 0) { this.next = .12; if (this.cars.length < this.want) for (let i = 0; i < 4; i++) if (this.trySpawn(false)) break; this.cull(); }
    this.step(dt, false); for (let i = 0; i < this.cars.length; i++) this.pose(this.cars[i], dt, false);
  }
  cull() { const p = this.player, over = this.cars.length > this.want * 1.1 + 2; for (let i = this.cars.length - 1; i >= 0; i--) { const c = this.cars[i], d = Math.hypot(c.x - p.x, c.z - p.z); if (d > this.R + 130 || c.end || ((over || c.stuck > 70) && d > 90 && !this.seen(c.x, c.z))) { this.remove(c); this.cars[i] = this.cars[this.cars.length - 1]; this.cars.pop(); this.removed++; } } }

  // ---- one simulation step
  step(dt, quiet) {
    this.t += dt; const L = this.cars; for (let i = 0; i < L.length; i++) this.think(L[i], dt, quiet); for (let i = 0; i < L.length; i++) this.move(L[i], dt);
  }
  idm(c, gap, vl, v0, s0) { const v = c.v, a = c.k.amax, st = s0 + Math.max(0, v * 1.15 + v * (v - vl) / (2 * Math.sqrt(a * 2.2))), r = st / Math.max(gap, .15); return a * (1 - (v / v0) ** 4 - r * r); }
  think(c, dt, quiet) {
    const t = c.t, v = c.v, k = c.k; let v0 = Math.min(t.limit(c.s) * c.fac, k.vmax), acc = v > v0 ? Math.max(-2.6, (v0 - v) * 1.4) : 0; if (v <= v0) acc = k.amax * (1 - (v / Math.max(v0, .5)) ** 4); const vf = Math.max(v0, 3);
    const reach = Math.max(28, v * v / 3.2 + 14); let d = t.len - c.s, lead = null, lg = 1e9;
    const i = t.cars.indexOf(c); if (i > 0) { lead = t.cars[i - 1]; lg = lead.s - lead.k.len - c.s; }
    // shared stretch just after a fork: follow a leader who is still peeling off
    if (t.conn && !lead) for (const e of t.conn.from.exits) if (e !== t.conn) { const q = e.t.cars; for (let j = q.length - 1; j >= 0; j--) { const o = q[j], r = o.s - o.k.len; if (o.s > c.s && r < (Math.abs(e.a - t.conn.a) < .6 ? e.t.len : 7) && r - c.s < lg) { lead = o; lg = r - c.s; } } const w = e.to.cars[e.to.cars.length - 1]; if (w && w.s - w.k.len < (Math.abs(e.a - t.conn.a) < .6 ? 0 : 7 - e.t.len)) { const r = w.s - w.k.len + e.t.len; if (r > c.s - 2 && r - c.s < lg) { lead = w; lg = r - c.s; } } }
    if (c.old && Math.abs(c.lat) > 1) { const q = c.old.cars, r = c.old.len / t.len; for (let j = q.length - 1; j >= 0; j--) { const o = q[j], g = o.s / r - o.k.len - c.s; if (o.s / r > c.s) { if (g < lg) { lead = o; lg = g; } break; } } } else c.old = null;
    // walk along the planned path
    let from = t.conn ? null : t, blocked = false; if (t.midS !== undefined && t.midS > c.s) { const cl = t.link.midSig.cl, g = t.midS - c.s; if (phase(cl, 0, this.t) !== 2 && g > v * v / 5.6) { acc = Math.min(acc, this.idm(c, g + .8, 0, vf, 1)); } }
    if (t.conn) { const n = t.conn.to, q = n.cars; if (!lead && q.length) { const o = q[q.length - 1]; lead = o; lg = d + o.s - o.k.len; } const vn = Math.min(n.limit(0) * c.fac, k.vmax); if (v > vn) acc = Math.min(acc, (vn * vn - v * v) / (2 * Math.max(d, 1))); d += n.len; from = n; }
    for (let h = 0; h < c.plan.length && d < reach; h++) {
      const x = c.plan[h], n = x.to;
      if (h >= c.gr) { if (!blocked && this.grant(c, x, d, lead, lg, h)) { } else { acc = Math.min(acc, this.idm(c, d + .9, 0, vf, 1.1)); blocked = true; } }
      else if (x.from.link.ctl === 3 && !x.inner && !c.rtor && d > v * v / 5.8 + .15) { const ph = phase(x.from.link.cl, x.from.link.sigA, this.t); if (ph === 0 || (ph === 1 && !(x.turn < 0 && c.wait > 2))) { const d0 = t.conn ? -1 : t.len - c.s; if (h > 0 && x.from.len > k.len + .5) { while (c.gr > h) this.revoke(c, c.plan[c.gr - 1]); acc = Math.min(acc, this.idm(c, d + .9, 0, vf, 1.1)); blocked = true; } else if (t.len > k.len && d0 > v * v / 5.8 + .15) { while (c.gr > 0) this.revoke(c, c.plan[c.gr - 1]); acc = Math.min(acc, this.idm(c, d0 + .9, 0, vf, 1.1)); blocked = true; } } }
      const vc = Math.min(x.t.limit(0) * c.fac, k.vmax); if (v > vc) acc = Math.min(acc, (vc * vc - v * v) / (2 * Math.max(d, 1)));
      if (!lead) {
        for (const e of x.from.exits) { const q = e.t.cars; if (e === x) { if (q.length) { const o = q[q.length - 1], g = d + o.s - o.k.len; if (g < lg) { lead = o; lg = g; } } } else for (let j = q.length - 1; j >= 0; j--) { const o = q[j], r = o.s - o.k.len; if (r < (Math.abs(e.a - x.a) < .6 ? e.t.len : 6) && d + r < lg) { lead = o; lg = d + r; } } const w = e.to.cars[e.to.cars.length - 1]; if (w) { const r = w.s - w.k.len + e.t.len; if ((e === x || r < (Math.abs(e.a - x.a) < .6 ? e.t.len : 6)) && d + r < lg) { lead = w; lg = d + r; } } }
      }
      if (blocked || (lead && lg < d)) break; d += x.t.len; const vn = Math.min(n.limit(0) * c.fac, k.vmax); if (v > vn) acc = Math.min(acc, (vn * vn - v * v) / (2 * Math.max(d, 1))); d += n.len;
    }
    { let dm = 0, x = t.conn, h = 0; if (x) dm = -c.s; else { x = c.plan[h++]; dm = t.len - c.s; } while (x && dm < 90) { if (!x.conf) conflicts(x, this.G); dm += x.t.len; if (x.mrg) acc = this.zip(c, x, dm, acc, vf); dm += x.to.len; x = c.plan[h++]; } }
    if (!c.plan.length && !t.conn && d < 3) c.end = true;
    if (lead) acc = Math.min(acc, this.idm(c, lg, lead.v, vf, 2.1));
    c.lead = lead && lg < 9 ? lead : null; if (c.gr > 0 && c.wait > 4 && c.lead && c.lead.v < .2) while (c.gr > 0) this.revoke(c, c.plan[c.gr - 1]); // stuck in a queue: give the junction back
    // bus stops
    if (k.bus && t.stops) for (const s of t.stops) if (s > c.s - .5 && c.served !== s + t.id * 1e4) { const g = s - c.s; if (g < reach) { acc = Math.min(acc, this.idm(c, g + 1.1, 0, vf, 1)); if (g < 1.6 && v < .2) { c.dwell += dt; if (c.dwell > 7) { c.dwell = 0; c.served = s + t.id * 1e4; } } } break; }
    c.wait = v < .5 ? c.wait + dt : Math.max(0, c.wait - dt * 3); if (!t.conn && t.len - c.s < 4 && v < .35) c.stopped += dt; else if (v > 3) c.stopped = 0;
    c.stuck = v < .2 && !(c.t.link && c.t.link.ctl === 3) ? c.stuck + dt : 0;
    const p = this.player; if (p.on && !quiet) { const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz < 2900 && Math.abs(p.y - c.y) < 3) acc = this.cyclist(c, acc, vf, dt); else if (c.pass) { c.pass = 0; c.latT = 0; } } else if (c.pass) { c.pass = 0; c.latT = 0; }
    if (!t.conn && t.link.n > 1 && !c.pass) { c.lc -= dt; if (c.lc <= 0) { c.lc = 1.5; this.laneChange(c, lead, lg, v0); } }
    c.a = clamp(acc, -8.5, k.amax);
  }
  // merging lanes: line up behind whoever is nearer the merge point
  zip(c, x, mine, acc, vf) {
    for (const y of x.mrg) for (let j = 0; j < 2; j++) { const q = j ? y.from.cars : y.t.cars; for (let i = 0; i < q.length; i++) { const o = q[i]; if (o === c || (j && o.plan[0] !== y)) { if (j) break; continue; } const left = y.t.len - o.s + (j ? y.from.len : 0); if (left > mine || (left === mine && o.id > c.id)) break; const g = mine - left - o.k.len; if (g > 60) continue; const b = this.idm(c, Math.max(g, .5), o.v, vf, 2.5); acc = Math.min(acc, mine > x.t.len * .85 ? Math.max(b, -3.2) : Math.max(b, -6)); if (j) break; } }
    return acc;
  }
  laneChange(c, lead, lg, v0) {
    const t = c.t, T = t.link.tracks; if (c.s < c.k.len + 4 || t.len - c.s < 45 + c.v * 2 || Math.abs(c.lat) > .3 || c.gr || c.v < 6) return; const slow = lead && lg < 14 + c.v * 1.6 && lead.v < v0 * .82; let to = -1; if (slow) to = t.lane > 0 ? t.lane - 1 : t.lane + 1; else if (t.lane < T.length - 1 && this.rnd() < .08 && (!lead || lg > 40)) to = t.lane + 1; if (to < 0 || to >= T.length) return;
    const n = T[to], s = c.s / t.len * n.len; let at = 0; for (const o of n.cars) { if (o.s > s) { if (o.s - o.k.len - s < 6 + c.v * .9) return; at++; } else if (s - c.k.len - o.s < 5 + o.v * .9 + Math.max(0, o.v - c.v) * 3) return; }
    t.cars.splice(t.cars.indexOf(c), 1); n.cars.splice(at, 0, c); c.lat += t.link.off[t.lane] - t.link.off[to]; c.sideT = 2.2; c.side = to < t.lane ? -1 : 1; c.old = t; c.t = n; c.s = s; c.plan.length = 0; this.plan(c); c.prev[0] = null;
  }
  // ---- right of way: may this car enter connector x, which starts d metres ahead?
  grant(c, x, d, lead, lg, h) {
    const n = x.node, v = c.v; if (n.plain) { c.gr++; return true; } if (h !== c.gr || d > v * v / 4.2 + 9 || (h > 0 && d > 45)) return false; if (lead && lg < d && lead.t === x.from && lead.gr === 0) return false; // someone ahead is still waiting
    // a stub too short to wait in is taken together with whatever follows it
    let e = h, D = d; for (;;) { const y = c.plan[e]; if (!y) break; if (e > h && y.from.cars.length && y.from.cars[y.from.cars.length - 1].v < 3) { c.why = 'stub'; return false; } if (!y.node.plain && !this.free(c, y, D, e > h)) { if (c.wait > 12 && d < 3 && c.why === 'occ') this.claim(c, h); return false; } if (y.to.len > c.k.len + .5 || e >= h + 3 || !c.plan[e + 1]) break; D += y.t.len + y.to.len; e++; }
    D = d; for (let i = h; i <= e && c.plan[i]; i++) { const y = c.plan[i]; c.gr++; if (!y.node.plain) { y.occ++; c.held.push({ x: y, at: c.odo + D + y.t.len + c.k.len + .4 }); } D += y.t.len + y.to.len; } return true;
  }
  // someone who has waited long books the junction so the cross traffic lets them in
  claim(c, h) { for (let i = h; i < c.plan.length && i < h + 4; i++) { const y = c.plan[i]; if (!y.node.plain) { y.claim = c; y.ct = this.t; } if (y.to.len > c.k.len + .5) break; } }
  free(c, x, d, inside) {
    const v = c.v, k = x.from.link; let pr = 3; if (!inside) c.rtor = false;
    if (k.ctl === 3 && !x.inner) { const ph = phase(k.cl, k.sigA, this.t); if (ph === 1) { if (!(d < v * v / 5.8) && !(x.turn < 0 && c.wait > 2 && d < 3)) return false; } else if (ph === 0) { c.why = 'red'; if (inside) return false; if (!(x.turn > 0 && c.stopped > 1.2 && x.a > .6)) return false; pr = .5; c.rtor = true; } }
    else if (k.ctl === 2) { if (c.stopped < .7 && !inside) return false; pr = 1; } else if (k.ctl === 1) pr = 2; else if (k.round) pr = 5;
    if (x.turn < 0) pr -= .4;
    // keep the junction clear: is there room beyond?
    const q = x.to.cars; if (q.length) { const o = q[q.length - 1], room = o.s - o.k.len; if (room < Math.min(c.k.len + 2, x.to.len + 1) && o.v < 3.5) { c.why = 'room ' + o.id; return false; } }
    const C = conflicts(x, this.G), tc = (d + x.t.len + c.k.len) / clamp(v + 2.4, 3.6, 12) * (c.wait > 14 ? .6 : 1);
    for (let i = 0; i < C.length; i++) {
      const y = C[i]; if (y.claim && y.claim !== c && this.t - y.ct < .5 && y.claim.wait > c.wait) { c.why = 'claim'; return false; } if (y.occ > 0) { let own = false; for (let j = 0; j < c.held.length; j++) if (c.held[j].x === y) own = true; if (!own || y.occ > 1) { c.why = 'occ'; c.wy = y; return false; } } if (c.wait > 26 || y.node !== x.node) continue; const f = y.from, o = f.cars[0]; if (!o || o === c || o.plan[0] !== y) continue; const l = f.link; let p = 3;
      if (l.ctl === 3 && !y.inner) { const ph = phase(l.cl, l.sigA, this.t); if (ph === 0 || (ph === 1 && f.len - o.s > o.v * o.v / 5.8)) continue; } else if (l.ctl === 2) p = 1; else if (l.ctl === 1) p = 2; else if (l.round) p = 5; if (y.turn < 0) p -= .4;
      if (p <= pr) continue; if ((f.len - o.s) / Math.max(o.v, 2.5) < tc + .9 && !(o.v < .3 && o.wait > 4)) { c.why = 'prio ' + o.id; return false; }
    }
    return true;
  }
  revoke(c, x) { for (let i = c.held.length - 1; i >= 0; i--) if (c.held[i].x === x) { c.held.splice(i, 1); x.occ--; break; } c.gr--; }

  // ---- the person on the bike
  cyclist(c, acc, vf, dt) {
    const p = this.player, k = c.k, hw = k.wid / 2, ux = Math.sin(p.h), uz = -Math.cos(p.h), far = Math.min(48, c.v * 3.6 + 14); let bd = 1e9, bs = 0, pl = 0, tx = 0, tz = 0;
    for (let s = -k.len - 4; s <= far; s += 1.5) { this.path(c, s, O); const ex = p.x - O.x, ez = p.z - O.z, q = ex * ex + ez * ez; if (q < bd) { bd = q; bs = s + ex * O.dx + ez * O.dz; pl = -ex * O.dz + ez * O.dx; tx = O.dx; tz = O.dz; } }
    pl += c.lat; const vp = p.v * (ux * tx + uz * tz), side = pl - c.lat, ahead = bs - .95; // side: + = cyclist to our right
    if (bs < -k.len - 3 || Math.abs(pl) > 4.6 || bs > far) { if (c.pass) { c.pass = 0; c.latT = 0; } return acc; }
    const clear = Math.abs(side) - hw - .35; // sideways gap right now
    // someone riding across our path: yield if we would meet
    const lv = p.v * (-ux * tz + uz * tx), eta = ahead / Math.max(c.v, 1); if (ahead > 0 && Math.abs(lv) > 1 && Math.abs(vp) < p.v * .8) { const at = side + lv * eta; if (Math.abs(at) < hw + 1.2 || side * at < 0) return Math.min(acc, this.idm(c, Math.max(.2, ahead - 1), 0, vf, 1.5)); }
    if (clear > 1.4 && !c.pass) return ahead > 0 && clear < 1.8 ? Math.min(acc, (vp + 9 - c.v) * .8) : acc;
    const need = pl - (hw + .35 + 1.5), lane = !c.t.conn, L = lane ? c.t.link : null; // passing line, to the left
    if (ahead > -k.len) {
      let ok = c.pass === 1; if (!ok || ahead > 6) ok = lane && pl > c.lat - .8 && need > -4.2 && vp < vf * .85 && vp > -1.5 && this.canPass(c, L, need, vp, ahead);
      if (ok) { if (!c.pass) this.passed++; c.pass = 1; c.latT = Math.min(0, need); } else if (ahead > 1) { c.pass = 0; c.latT = 0; }
      if (clear < 1.12) { // not beside yet: follow, or edge out slowly
        if (ok && ahead > 2.2) { const v1 = Math.max(vp, 0) + Math.max(1.6, (ahead - 1.5) * .5); acc = Math.min(acc, (v1 - c.v) * 1.6); } else if (ahead > -.6) acc = Math.min(acc, this.idm(c, Math.max(.15, ahead), Math.max(0, vp), vf, ok ? 2 : 5)); if (ahead < 1 && ahead > -.8 && clear < .3) acc = -8.5;
      } else acc = Math.min(acc, (Math.max(vp, 0) + 7 - c.v) * .9); // alongside: modest speed
    }
    return acc;
  }
  canPass(c, L, need, vp, ahead) {
    if (need > c.k.wid / 2 - L.off[c.t.lane] + .15 && L.r.one === undefined && L.n === 1) return true; // stays on our side of the centreline
    const v = Math.max(c.v, vp + 4), T = (Math.max(ahead, 0) + c.k.len + 9) / Math.max(v - vp, 2.5), fx = Math.sin(c.h), fz = -Math.cos(c.h); if (c.t.len - c.s < ahead + c.k.len + 6 && !c.t.link.to.plain) return false;
    for (const o of this.cars) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z, f = dx * fx + dz * fz, r = -dx * fz + dz * fx; if (r > -1.2 || r < -6.5) continue; const w = Math.sin(o.h) * fx - Math.cos(o.h) * fz, vo = o.v * w; if (w < -.4) { if (f > -c.k.len && f < T * (v + o.v) + 14) return false; } else if (f > -o.k.len - 6 - Math.max(0, vo - v) * T && f < c.k.len + 10) return false; }
    return true;
  }

  // ---- movement
  move(c, dt) {
    let v = c.v + c.a * dt; if (v < 0) v = 0; const ds = (c.v + v) * .5 * dt; c.v = v; c.s += ds; c.odo += ds; if (c.sideT > 0) c.sideT -= dt;
    const m = Math.min(1.5, v * .3) * dt, dl = clamp(c.latT - c.lat, -m, m); c.lat += dl; c.latV = dt > 0 ? dl / dt : 0;
    while (c.s > c.t.len) {
      const t = c.t; let n; if (t.conn) n = t.conn.to; else { const x = c.plan[0]; if (!x) { c.s = t.len; c.end = true; break; } if (c.gr < 1) { c.s = t.len; c.v = 0; break; } n = x.t; c.plan.shift(); c.gr--; if (this.onCross) this.onCross(c, x); this.plan(c); c.stopped = 0; }
      const i = t.cars.indexOf(c); if (i >= 0) t.cars.splice(i, 1); c.s -= t.len; for (let q = c.prev.length - 1; q > 0; q--) c.prev[q] = c.prev[q - 1]; c.prev[0] = t; c.t = n; let at = n.cars.length; while (at > 0 && n.cars[at - 1].s < c.s) at--; n.cars.splice(at, 0, c);
    }
    while (c.held.length && c.odo > c.held[0].at) c.held.shift().x.occ--;
  }
  // point on the car's path, ds metres from the front bumper (negative = behind), including sideways offset
  path(c, ds, o) {
    let s = c.s + ds, t = c.t; if (s < 0) { for (let i = 0; i < c.prev.length && s < 0 && c.prev[i]; i++) { t = c.prev[i]; s += t.len; } } else if (s > t.len) { let i = 0; while (s > t.len) { const n = t.conn ? t.conn.to : c.plan[i] ? c.plan[i++].t : null; if (!n) break; s -= t.len; t = n; } }
    t.at(s, o); o.x -= o.dz * c.lat; o.z += o.dx * c.lat; return o;
  }
  pose(c, dt, snap) {
    const k = c.k; this.path(c, -k.fo, P); const fdx = P.dx, fdz = P.dz; this.path(c, -k.fo - k.wb, Q); let dx = P.x - Q.x, dz = P.z - Q.z, l = Math.hypot(dx, dz); if (l < .5) { dx = P.dx; dz = P.dz; l = 1; } dx /= l; dz /= l; let h = Math.atan2(dx, -dz); if (c.v > .5 && c.latV) h += Math.atan2(c.latV, c.v) * .8;
    const fa = k.half - k.fo; c.h = h; const sx = Math.sin(h), sz = -Math.cos(h); c.x = P.x - sx * fa; c.z = P.z - sz * fa; const st = clamp(wrap(Math.atan2(fdx, -fdz) - h) * 1.15, -.6, .6); c.steer = snap ? st : c.steer + (st - c.steer) * Math.min(1, dt * 8);
    const near = Math.abs(c.x - this.player.x) + Math.abs(c.z - this.player.z) < 160;
    if (this.ground && (snap || near || (c.id + this.frame) % 4 === 0)) { const rx = P.x - sx * k.wb, rz = P.z - sz * k.wb, y0 = c.gy ? c.yf : this.ground(P.x, P.z, null, c), a = this.ground(P.x, P.z, y0, c), b = this.ground(rx, rz, c.gy ? c.yr : a, c); if (!c.gy || snap || !near) { c.yf = a; c.yr = b; } else { const e = Math.min(1, dt * 14); c.yf += (a - c.yf) * e; c.yr += (b - c.yr) * e; } c.gy = true; }
    const pt = Math.atan2(c.yf - c.yr, k.wb), cp = Math.cos(pt), sp = Math.sin(pt); c.y = c.yf - sp * fa; this.matrix(c.m, c.x, c.y, c.z, sx, sz, cp, sp);
    if (k.trailer) { const T = k.trailer, hx = c.x + sx * k.hitch, hz = c.z + sz * k.hitch; this.path(c, -(k.half - k.hitch) - T.wb, Q); let ex = hx - Q.x, ez = hz - Q.z; const q = Math.hypot(ex, ez) || 1; ex /= q; ez /= q; const th = T.half - T.fo; c.tx = hx - ex * th; c.tz = hz - ez * th; c.th = Math.atan2(ex, -ez); const hy = c.y + sp * k.hitch; if (this.ground && (snap || (c.id + this.frame) % 3 === 0)) { const g = this.ground(Q.x, Q.z, c.gt ? c.ty : c.yr, c); c.ty = snap ? g : c.ty + (g - c.ty) * .5; c.gt = true; } const tp = Math.atan2(hy - c.ty, T.wb), sq = Math.sin(tp); this.matrix(c.m2, c.tx, hy - sq * th, c.tz, ex, ez, Math.cos(tp), sq); }
    const g = c.sig, x = c.t.conn || c.plan[0], tn = x && x.turn && Math.abs(x.a) > .5 && (c.t.conn || c.t.len - c.s < 42) ? x.turn : c.sideT > 0 ? c.side : c.pass && c.latT < -.5 && c.lat > c.latT * .8 ? -1 : 0, on = ((this.t * 1.45 + c.blink) % 1) < .5 ? 1 : 0; g[1] = tn < 0 ? on : 0; g[2] = tn > 0 ? on : 0; g[0] = c.a < -.7 || c.v < .15 ? 1 : .1;
  }
  matrix(m, x, y, z, sx, sz, cp, sp) { // right, up, back columns
    m[0] = -sz; m[1] = 0; m[2] = sx; m[4] = -sx * sp; m[5] = cp; m[6] = -sz * sp; m[8] = -sx * cp; m[9] = -sp; m[10] = -sz * cp; m[12] = x; m[13] = y; m[14] = z;
  }
}
