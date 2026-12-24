// Road and rail network prepared for fast ground queries: 10 m pieces with solved heights, rounded corners, driveways, paths.
import { chpFlags } from '../core/champlain.js';
import { mtnFlags } from '../core/mountain.js';
import { milFlags } from '../core/millennium.js';
import { elmFlags } from '../core/elmwood.js';
import { shedFlags } from '../core/shediac.js';
import { camFlags } from '../core/campus.js';
import { cenFlags } from '../core/central.js';
import { rivFlags } from '../core/riverview.js';
import { bwFlags } from '../core/boardwalk.js'; import { dieFlags } from '../core/dieppe.js';
const base = import.meta.env.BASE_URL + 'terrain/';
export async function binz(n) { const r = await fetch(base + n + '.binz'); if (!r.ok) throw Error(n + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); }
export const getJSON = n => fetch(base + n + '.json').then(r => r.json());
export const smooth = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

// ids filed under every cell their box touches
export const HASHES = []; // every table made so far, for core/trim.js
export class Hash {
  constructor(cell) { this.c = cell; this.m = new Map(); this.seen = new Int32Array(64); this.turn = 0; HASHES.push(this); }
  add(x0, z0, x1, z1, pad, id) { if (id >= this.seen.length) { const s = new Int32Array(Math.ceil(id * 1.4) + 64); s.set(this.seen); this.seen = s; } const c = this.c, a1 = Math.floor((Math.max(x0, x1) + pad) / c), b0 = Math.floor((Math.min(z0, z1) - pad) / c), b1 = Math.floor((Math.max(z0, z1) + pad) / c);
    for (let a = Math.floor((Math.min(x0, x1) - pad) / c); a <= a1; a++) for (let b = b0; b <= b1; b++) { const k = a * 65536 + b; let v = this.m.get(k); if (!v) this.m.set(k, v = []); v.push(id); } }
  at(x, z) { return this.m.get(Math.floor(x / this.c) * 65536 + Math.floor(z / this.c)) || NONE; }
  box(x0, z0, x1, z1) { const c = this.c, out = [], S = this.seen, turn = ++this.turn, a1 = Math.floor(x1 / c), b0 = Math.floor(z0 / c), b1 = Math.floor(z1 / c); for (let a = Math.floor(x0 / c); a <= a1; a++) for (let b = b0; b <= b1; b++) { const v = this.m.get(a * 65536 + b); if (v) for (let k = 0; k < v.length; k++) { const i = v[k]; if (S[i] !== turn) { S[i] = turn; out.push(i); } } } return out; } // every id once
}
const NONE = [];
export const STREET = 0, SERVICE = 1, RAIL = 2;
const MAJOR = { motorway: 6, trunk: 5, primary: 4, secondary: 3, tertiary: 2, motorway_link: 4, trunk_link: 4, primary_link: 3, secondary_link: 2, tertiary_link: 2 };
export const rank = r => MAJOR[r.c] ?? (r.c === 'service' ? 0 : 1);
export const PAVED = new Set(['asphalt', 'paved', 'concrete', 'concrete:plates', 'paving_stones']);

// Main Street's kerbs step in and out within a couple of metres, so its pieces are 1.1 m long instead of 10
function finer(c) { const X = [c.X[0]], Z = [c.Z[0]], S = [c.S[0]], h = [c.h[0]], f = [c.f[0]], v = [0], at = new Set(c.v); for (let i = 1; i < c.X.length; i++) { const n = Math.max(1, Math.ceil((c.S[i] - c.S[i - 1]) / 1.1)); for (let j = 1; j <= n; j++) { const t = j / n, m = (a, b) => a + (b - a) * t; X.push(m(c.X[i - 1], c.X[i])); Z.push(m(c.Z[i - 1], c.Z[i])); S.push(m(c.S[i - 1], c.S[i])); h.push(m(c.h[i - 1], c.h[i])); f.push(t < .5 ? c.f[i - 1] : c.f[i]); } if (at.has(i)) v.push(X.length - 1); } Object.assign(c, { X, Z, S, h, f, v }); }
// A 10 m piece of road or rail. There are over a hundred thousand, so the numbers sit in one shared array instead of in each object.
const SN = 7; let SD = new Float64Array(SN * 1024);
class Seg {
  constructor(c, i) { this.c = c; this.i = i; this.o = 0; this.ms = null; this.la = this.lb = 0; }
  put(n, ax, az, dx, dz, l, wa, wb) { const o = this.o = n * SN; if (o + SN > SD.length) { const d = new Float64Array(Math.ceil(SD.length * 1.5 / SN) * SN); d.set(SD); SD = d; } SD[o] = ax; SD[o + 1] = az; SD[o + 2] = dx; SD[o + 3] = dz; SD[o + 4] = l; SD[o + 5] = wa; SD[o + 6] = wb; }
  get ax() { return SD[this.o]; } get az() { return SD[this.o + 1]; } get dx() { return SD[this.o + 2]; } get dz() { return SD[this.o + 3]; } get l() { return SD[this.o + 4]; } get wa() { return SD[this.o + 5]; } get wb() { return SD[this.o + 6]; }
  get ha() { return this.c.h[this.i]; } get hb() { return this.c.h[this.i + 1]; } get s0() { return this.c.S[this.i]; } get fa() { return this.c.f[this.i]; } get fb() { return this.c.f[this.i + 1]; } get kind() { return this.c.kind; } get br() { return this.c.br; }
}
export function buildNet(data, buf) {
  const nS = buf.byteLength / 5, dh = new Int32Array(buf, 0, nS), fl = new Uint8Array(buf, nS * 4), segs = [], roads = [], hash = new Hash(32), nodes = new Map(); let k = 0;
  // seg: ax,az,dx,dz,l,ha,hb,wa,wb,kind,r,s0,fa,fb,br(bridge)
  const cars = [...data.roads.map((r, i) => ({ r, i, p: r.p, n: r.n, w: r.w, br: !!r.bridge, tun: !!r.tunnel, on: r.car, kind: r.c === 'service' ? SERVICE : STREET })), ...data.rails.map((r, i) => ({ r, i, p: r.p, n: null, w: 3.4, br: !!r.t.bridge, tun: !!r.t.tunnel, on: r.t.railway === 'rail' || r.t.railway === 'disused', kind: RAIL }))];
  for (const c of cars) { if (!c.on) continue; const p = c.p, X = [p[0]], Z = [p[1]], S = [0]; c.v = [0];
    for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz), n = c.r.np ? c.r.np[i / 2] /* pieces counted before the road was moved, core/coverdale.js */ : Math.max(1, Math.ceil(l / 10 - 1e-9)); for (let j = 1; j <= n; j++) { X.push(p[i] + dx * j / n); Z.push(p[i + 1] + dz * j / n); S.push(S[S.length - 1] + l / n); } c.v.push(X.length - 1); }
    const h = new Float64Array(X.length), f = new Uint8Array(X.length); let a = 0; if (c.r.id >= 9e6 && c.r.id < 1e7) for (let i = 0; i < X.length; i++) h[i] = data.demAt(X[i], Z[i]); /* surveyed roads added at run time have no solved heights in net.binz */ else for (let i = 0; i < X.length; i++, k++) { a += dh[k]; h[i] = a / 200; f[i] = c.r.dp ? dieFlags(c.r, X[i], Z[i], fl[k]) : c.r.bw ? bwFlags(X[i]) : c.r.rv ? rivFlags(c.r, X[i], Z[i], fl[k]) : c.r.cam ? camFlags(c.r.cam, X[i], Z[i]) : c.r.wf !== undefined ? c.r.wf /* west.js */ : c.r.vh ? 1 /* kerbs only: the map has the sidewalks of Vaughan Harvey and Assomption */ : c.r.ctr ? cenFlags(c.r, fl[k]) : c.r.shed ? shedFlags(X[i]) : c.r.elm ? elmFlags(Z[0] > Z[Z.length - 1], Z[i], fl[k]) : c.r.chp ? chpFlags(X[0] > X[X.length - 1], X[i]) : c.r.mil ? milFlags(X[0] > X[X.length - 1], X[i], fl[k]) : c.r.mtn ? mtnFlags(X[0] < X[X.length - 1], X[i], fl[k]) : fl[k]; }
    if (!(c.r.id >= 9e6 && c.r.id < 1e7)) data.lift?.(X, Z, h); // terraces at Mapleton Road
    c.X = X; c.Z = Z; c.S = S; c.h = h; c.f = f; c.len = S[S.length - 1]; roads.push(c); c.k = roads.length - 1; c.skip = c.tun || (c.kind === SERVICE && c.r.layer < 0);
    if (c.r.ms) finer(c);
    if (c.n) for (let i = 0; i < c.n.length; i++) { let a = nodes.get(c.n[i]); if (!a) nodes.set(c.n[i], a = []); a.push({ c, i, v: c.v[i] }); } }
  if (k !== nS) throw Error('terrain/net.binz does not match the road data: run tools/terrain-build.py (' + k + ' vs ' + nS + ')');
  // width tapers where a street simply continues at another width
  const half = c => c.w / 2; for (const c of roads) c.e = [half(c), half(c)];
  for (const a of nodes.values()) if (a.length === 2 && a[0].c.kind === STREET && a[1].c.kind === STREET && a[0].c !== a[1].c) { const [p, q] = a, w = Math.min(half(p.c), half(q.c)); for (const t of a) if (t.i === 0) t.c.e[0] = w; else if (t.i === t.c.n.length - 1) t.c.e[1] = w; }
  const hw = (c, s) => { if (c.r.ms) return c.r.ms.mid(s); if (c.r.cw) return c.r.cw(c, s); const h = half(c), a = c.e[0] + (h - c.e[0]) * smooth(0, 22, s), b = c.e[1] + (h - c.e[1]) * smooth(0, 22, c.len - s); return Math.min(a, b); };
  for (const c of roads) { if (c.skip) continue; c.ab = [0, 0]; if (c.br) for (const e of [0, 1]) { const A = c.n && nodes.get(c.n[e ? c.n.length - 1 : 0]); c.ab[e] = c.n ? +A.some(q => !q.c.br && !q.c.skip) : 1; }
    for (let i = 0; i < c.X.length - 1; i++) { const ax = c.X[i], az = c.Z[i], dx = c.X[i + 1] - ax, dz = c.Z[i + 1] - az, l = Math.hypot(dx, dz); if (l < 1e-3) continue; hash.add(ax, az, ax + dx, az + dz, 0, segs.length); const m = c.r.ms, q = new Seg(c, i); q.put(segs.length, ax, az, dx, dz, l, m ? m.half(c.S[i], 1) : hw(c, c.S[i]), m ? m.half(c.S[i + 1], 1) : hw(c, c.S[i + 1])); if (m) { q.ms = m; q.la = m.half(c.S[i], -1); q.lb = m.half(c.S[i + 1], -1); } segs.push(q); } }
  // bridge ends: the ground drops away under the deck
  const ends = []; for (const c of roads) if (c.br && !c.skip) for (const e of [0, 1]) if (c.ab[e]) { const m = c.X.length - 1, i = e ? m : 0, j = e ? m - 1 : 1, l = Math.hypot(c.X[j] - c.X[i], c.Z[j] - c.Z[i]); ends.push({ x: c.X[i], z: c.Z[i], dx: (c.X[j] - c.X[i]) / l, dz: (c.Z[j] - c.Z[i]) / l, w: half(c) + (c.kind === RAIL ? .6 : 0), len: c.len + (c.ab[1 - e] ? 0 : 40) }); /* a bridge that runs on into another one is long, however short this piece */ }
  // rounded kerb corners
  const fil = [], fh = new Hash(16), junc = new Map();
  for (const [id, a] of nodes) { const arms = []; let st = 0; for (const { c, i, v } of a) { if (c.skip || c.br) continue; for (const d of [-1, 1]) { let j = v + d; if (j < 0 || j >= c.X.length) continue; while (Math.hypot(c.X[j] - c.X[v], c.Z[j] - c.Z[v]) < 5 && j + d >= 0 && j + d < c.X.length) j += d; const x = c.X[j] - c.X[v], z = c.Z[j] - c.Z[v], l = Math.hypot(x, z); if (l < .5) continue; arms.push({ c, x: x / l, z: z / l, w: hw(c, c.S[v]), a: Math.atan2(z, x), v, d, i }); if (c.kind === STREET) st++; } }
    const rk = arms.reduce((m, q) => Math.max(m, rank(q.c.r)), 0); if (st >= 3) junc.set(id, { x: a[0].c.X[a[0].v], z: a[0].c.Z[a[0].v], arms, rk });
    if (arms.length < 3) { if (arms.length < 2 || arms[0].c === arms[1].c) continue; } arms.sort((p, q) => p.a - q.a);
    for (let m = 0; m < arms.length; m++) { const A = arms[m], B = arms[(m + 1) % arms.length]; let g = B.a - A.a; if (g <= 0) g += 2 * Math.PI; if (g < .42 || g > 2.75 || (arms.length === 2 && g > Math.PI)) continue;
      const street = A.c.kind === STREET && B.c.kind === STREET, big = Math.max(rank(A.c.r), rank(B.c.r)); let R = street ? (big >= 3 ? 8 : big === 2 ? 7 : 5.5) : A.c.r.service === 'driveway' || B.c.r.service === 'driveway' ? 1.8 : 3.2; const tan = Math.tan(g / 2); if (R / tan > 14) R = 14 * tan;
      const px = -A.z, pz = A.x, qx = B.z, qz = -B.x, det = A.x * -B.z + B.x * A.z; if (Math.abs(det) < .05) continue; // edge normals facing each other
      const solve = (h, k) => { const ex = qx * k - px * h, ez = qz * k - pz * h, t = (ex * -B.z + B.x * ez) / det; return [t * A.x + px * h, t * A.z + pz * h]; }, C = solve(A.w + R, B.w + R), K = solve(A.w, B.w), x0 = a[0].c.X[a[0].v], z0 = a[0].c.Z[a[0].v], dd = px * qz - pz * qx; if (Math.abs(dd) < 1e-3) continue;
      const f = { x: x0 + C[0], z: z0 + C[1], R, px: -px, pz: -pz, qx: -qx, qz: -qz, dd, m: Math.hypot(C[0] - K[0], C[1] - K[1]), kind: street ? STREET : SERVICE }; fh.add(f.x, f.z, f.x, f.z, f.m, fil.length); fil.push(f); } }
  SD = SD.slice(0, segs.length * SN); return { roads, segs, hash, nodes, junc, fil, fh, ends, hw, PAVED };
}
