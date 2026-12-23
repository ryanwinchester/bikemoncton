// Geometry kit for vehicle bodies: lofted shells, small parts, creased normals, and the paint canvas ("atlas") they are textured from.
// Vehicle space: x = right, y = up, forward = -z. Design code uses f = forward (= -z), so f grows toward the nose.
import { LEAN, settle } from '../core/lean.js';
import * as THREE from 'three';

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// Monotone cubic curve through [x,y] knots: smooth, never overshoots.
export function curve(k) {
  const n = k.length, X = k.map(p => p[0]), Y = k.map(p => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => {
    if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1];
    let i = 0; while (x > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

// ---------------------------------------------------------------- mesh builder
export class Builder {
  constructor(atlas) { this.a = atlas; this.p = []; this.uv = []; }
  // points are [x, y, f]
  tri(a, b, c, ua, ub, uc) {
    this.p.push(a[0], a[1], -a[2], b[0], b[1], -b[2], c[0], c[1], -c[2]); this.uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
  }
  // chart: 'side' | 'front' | 'rear' | 'top' | swatch name
  uvOf(p, chart) { return this.a.uv(chart, p[0], p[1], p[2]); }
  quad(a, b, c, d, chart) {
    const A = this.uvOf(a, chart), B = this.uvOf(b, chart), C = this.uvOf(c, chart), D = this.uvOf(d, chart);
    this.tri(a, b, c, A, B, C); this.tri(a, c, d, A, C, D);
  }
  // both sides of the car; quad given for the right side (x > 0), counter-clockwise seen from outside
  mquad(a, b, c, d, chart) { this.quad(a, b, c, d, chart); const m = p => [-p[0], p[1], p[2]]; this.quad(m(d), m(c), m(b), m(a), chart === 'side' && this.a.ch.left ? 'left' : chart); }
  // box with optional taper, centre c, half sizes h; sides textured from one swatch (or per-face charts)
  box(c, h, chart, o = {}) {
    const [x, y, f] = c, [a, b, d] = h, tx = o.tx ?? 1, tf = o.tf ?? 1, df = o.df ?? 0, dx = o.dx ?? 0;
    const v = (sx, sy, sf) => [x + sx * a * (sy > 0 ? tx : 1) + (sy > 0 ? dx : 0), y + sy * b, f + sf * d * (sy > 0 ? tf : 1) + (sy > 0 ? df : 0)];
    const ch = typeof chart === 'string' ? { r: chart, l: chart, t: chart, b: chart, f: chart, k: chart } : chart, q = (k, ...p) => ch[k] && this.quad(...p, ch[k]);
    q('r', v(1, -1, -1), v(1, -1, 1), v(1, 1, 1), v(1, 1, -1)); q('l', v(-1, -1, 1), v(-1, -1, -1), v(-1, 1, -1), v(-1, 1, 1));
    q('f', v(1, -1, 1), v(-1, -1, 1), v(-1, 1, 1), v(1, 1, 1)); q('k', v(-1, -1, -1), v(1, -1, -1), v(1, 1, -1), v(-1, 1, -1));
    q('t', v(1, 1, -1), v(1, 1, 1), v(-1, 1, 1), v(-1, 1, -1)); q('b', v(1, -1, 1), v(1, -1, -1), v(-1, -1, -1), v(-1, -1, 1));
  }
  mbox(c, h, chart, o) { this.box(c, h, chart, o); this.box([-c[0], c[1], c[2]], h, chart, { ...o, dx: -(o?.dx || 0) }); }
  // rounded blob (mirrors, tanks): superellipsoid
  blob(c, h, chart, seg = 8, e = .6) {
    const P = (i, j) => { const u = i / seg * Math.PI * 2, v = (j / (seg / 2) - .5) * Math.PI, s = (w, k) => Math.sign(w) * Math.abs(w) ** k; return [c[0] + s(Math.cos(v), e) * s(Math.cos(u), e) * h[0], c[1] + s(Math.sin(v), e) * h[1], c[2] + s(Math.cos(v), e) * s(Math.sin(u), e) * h[2]]; };
    for (let i = 0; i < seg; i++) for (let j = 0; j < seg / 2; j++) this.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), chart);
  }
  // cylinder along 'x' (wheels, tanks), 'f' or 'y'. cap 'wheel' uses the painted wheel face.
  cyl(c, r, half, chart, seg = 12, axis = 'x', cap = chart) {
    const k = axis === 'x' ? 0 : axis === 'f' ? 2 : 1;
    const P = (i, s) => { const a = i / seg * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r, p = [...c]; p[k] += s * half; if (k === 0) { p[1] += v; p[2] += u; } else if (k === 2) { p[0] += u; p[1] += v; } else { p[2] += v; p[0] += u; } return p; };
    for (let i = 0; i < seg; i++) {
      const a = P(i, -1), b = P(i + 1, -1), d = P(i + 1, 1), e = P(i, 1); k === 2 ? this.quad(b, a, e, d, chart) : this.quad(a, b, d, e, chart);
      for (const s of [-1, 1]) { const m = [...c]; m[k] += s * half; const p = P(i, s), q = P(i + 1, s), o = (s > 0) !== (k !== 2); o ? this.face(m, q, p, c, r, cap) : this.face(m, p, q, c, r, cap); }
    }
  }
  face(a, b, d, c, r, cap) {
    if (cap !== 'wheel') { const u = this.uvOf(a, cap); return this.tri(a, b, d, u, u, u); }
    const w = p => this.a.wheelUV((p[2] - c[2]) / r, (p[1] - c[1]) / r); this.tri(a, b, d, w(a), w(b), w(d));
  }
  geometry(crease = 38) {
    const p = new Float32Array(this.p), n = p.length / 9, fn = new Float32Array(n * 3), nor = new Float32Array(p.length), map = new Map(), cos = Math.cos(crease * Math.PI / 180);
    const keyOf = i => (Math.round(p[i] * 2000) + 40000) * 1e10 + (Math.round(p[i + 1] * 2000) + 40000) * 1e5 + Math.round(p[i + 2] * 2000) + 40000;
    const ids = new Array(n * 3), len = new Float32Array(n);
    for (let t = 0; t < n; t++) {
      const i = t * 9, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; fn[t * 3] = x; fn[t * 3 + 1] = y; fn[t * 3 + 2] = z; len[t] = Math.hypot(x, y, z);
      if (len[t] < 1e-7) continue;
      for (let c = 0; c < 3; c++) { const k = keyOf(i + c * 3); let l = map.get(k); if (!l) map.set(k, l = []); l.push(t); ids[t * 3 + c] = l; }
    }
    for (let t = 0; t < n; t++) for (let c = 0; c < 3; c++) {
      let x = 0, y = 0, z = 0; const l = ids[t * 3 + c], L = len[t]; if (l) for (const q of l) { const d = (fn[t * 3] * fn[q * 3] + fn[t * 3 + 1] * fn[q * 3 + 1] + fn[t * 3 + 2] * fn[q * 3 + 2]) / (L * len[q]); if (d > cos) { x += fn[q * 3]; y += fn[q * 3 + 1]; z += fn[q * 3 + 2]; } }
      const m = Math.hypot(x, y, z) || 1, o = t * 9 + c * 3; nor[o] = x / m; nor[o + 1] = y / m; nor[o + 2] = z / m;
    }
    // drop degenerate triangles, index shared corners
    const seen = new Map(), P = [], N = [], U = [], I = [];
    for (let t = 0; t < n; t++) { if (len[t] < 1e-7) continue; for (let c = 0; c < 3; c++) {
      const o = t * 9 + c * 3, u = t * 6 + c * 2, k = keyOf(o) + '|' + Math.round(nor[o] * 200) + ',' + Math.round(nor[o + 1] * 200) + ',' + Math.round(nor[o + 2] * 200) + '|' + Math.round(this.uv[u] * 1e5) + ',' + Math.round(this.uv[u + 1] * 1e5);
      let i = seen.get(k); if (i === undefined) { i = P.length / 3; seen.set(k, i); P.push(p[o], p[o + 1], p[o + 2]); N.push(nor[o], nor[o + 1], nor[o + 2]); U.push(this.uv[u], this.uv[u + 1]); } I.push(i);
    } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  }
}

// A closed car-like shell. Walls follow a rounded plan outline, rising from bot(f) to top(f), then a crowned cap.
//   F,R: nose and tail positions; W: half width; cf,cr: corner depth; nf,nr: corner squareness (2 = round, 5 = boxy)
//   mode 'offset': dF(q),dR(q),dS(q) pull the wall inward by height q (0 bottom .. 1 top)
//   mode 'scale': Fq(q),Rq(q),Wq(q) give nose, tail and half width at height q (raked cabins)
//   arches: [{f, r, y}]  cap: (f, k) -> height above the edge, k = 0 edge .. 1 centreline
export function shell(B, o) {
  const { F, R, W, cf = .4, cr = .4, nf = 3, nr = 3, arches = [], barrel = 0, d = 0, chartSide = 'side', chartFront = 'front', chartRear = 'rear', chartCap = 'top' } = o;
  const NC = o.nc ?? [11, 6, 3][d], ring = [], add = (x, f, bot) => ring.push({ x, f, bot });
  for (let i = 0; i <= NC; i++) { const a = i / NC * Math.PI / 2; add(W * Math.sin(a) ** (2 / nf), F - cf + cf * Math.max(0, Math.cos(a)) ** (2 / nf)); }
  let S = []; const f1 = F - cf, f0 = R + cr, step = [.24, .6, 1.6][d], ns = Math.max(1, Math.ceil((f1 - f0) / (o.step || step)));
  for (let i = 1; i < ns; i++) S.push([lerp(f1, f0, i / ns)]);
  for (const k of o.keys || []) S.push([k]);
  if (d < 2) for (const a of arches) {
    S = S.filter(s => Math.abs(s[0] - a.f) > a.r + .06); const n = d ? 8 : 16;
    S.push([a.f + a.r + .001], [a.f - a.r - .001]); for (let i = 0; i <= n; i++) { const t = i / n * Math.PI; S.push([a.f + a.r * Math.cos(t) * .9999, a.y + a.r * Math.sin(t)]); }
  }
  S.filter(s => s[0] < f1 - .002 && s[0] > f0 + .002).sort((a, b) => b[0] - a[0]).forEach(s => add(W, s[0], s[1]));
  for (let i = NC; i >= 0; i--) { const a = i / NC * Math.PI / 2; add(W * Math.sin(a) ** (2 / nr), R + cr - cr * Math.max(0, Math.cos(a)) ** (2 / nr)); }
  const n = ring.length;
  if (barrel) for (const r of ring) { const u = (r.f - (F + R) / 2) / ((F - R) / 2); r.x *= 1 - barrel * u * u * u * u; }
  for (let i = 0; i < n; i++) { const a = ring[Math.max(0, i - 1)], b = ring[Math.min(n - 1, i + 1)]; let nx = -(b.f - a.f), nn = b.x - a.x; if (i === 0) nx = 0, nn = 1; if (i === n - 1) nx = 0, nn = -1; const l = Math.hypot(nx, nn) || 1; ring[i].nx = nx / l; ring[i].nf = nn / l; }
  const rows = o.rows?.[d] || [[0, .06, .14, .24, .34, .44, .54, .64, .74, .83, .9, .95, .98, 1], [0, .15, .4, .65, .88, 1], [0, .5, 1]][d], m = rows.length;
  const ybase = o.sill ?? 0, P = [];
  for (const r of ring) {
    const top = o.top(r.f), bot = r.bot ?? o.bot(r.f), col = [];
    for (const t of rows) {
      const y = lerp(bot, top, t), q = clamp((y - ybase) / (top - ybase), 0, 1); let x, f;
      if (o.mode === 'scale') { const fn = (r.f - R) / (F - R); f = lerp(o.Rq(q), o.Fq(q), fn); x = r.x / W * o.Wq(q); }
      else {
        const df = r.nf > 0 ? o.dF(q) : o.dR(q); f = r.f - Math.sign(r.nf) * r.nf * r.nf * df; x = r.x - r.nx * r.nx * o.dS(q, r.f, y);
        if (o.flare && r.nx > .5) for (const a of arches) { const h = Math.hypot(r.f - a.f, y - a.y) - a.r; if (h < .13 && y > a.y - .05) x += o.flare * (1 - sstep(.03, .13, h)); }
        x = Math.max(0, x);
      }
      col.push([x, y, f]);
    }
    P.push(col);
  }
  for (let i = 0; i < n - 1; i++) {
    const a = P[i], b = P[i + 1], nx = (ring[i].nx + ring[i + 1].nx) / 2, nn = (ring[i].nf + ring[i + 1].nf) / 2, chart = Math.abs(nx) > (o.split ?? .7) ? chartSide : nn > 0 ? chartFront : chartRear;
    if (chart) for (let j = 0; j < m - 1; j++) B.mquad(b[j], a[j], a[j + 1], b[j + 1], chart);
    // underside return: closes the sill and forms the wheel wells
    if (o.under && d < 2) { const e = p => [Math.max(0, p[0] - o.under), p[1], p[2]]; B.mquad(e(b[0]), e(a[0]), a[0], b[0], 'black'); }
    if (chartCap && !(o.capSkip && o.capSkip(ring[i].f, ring[i + 1].f))) {
      const K = o.capK?.[d] || [[0, .06, .16, .32, .5, .72, 1], [0, .2, .55, 1], [0, 1]][d], C = (c, k) => { const e = c[m - 1]; return [e[0] * (1 - k), e[1] + (o.cap ? o.cap(e[2], k) : 0), e[2]]; };
      for (let j = 0; j < K.length - 1; j++) B.mquad(C(b, K[j]), C(a, K[j]), C(a, K[j + 1]), C(b, K[j + 1]), chartCap);
    }
  }
  return P;
}

// ---------------------------------------------------------------- atlas: albedo canvas + material canvas (R paint mask, G roughness, B lamp)
const SW = { black: ['#0a0b0c', 0, .75, 0], trim: ['#17181a', 0, .55, 0], paint: ['#ffffff', 1, .3, 0], chrome: ['#c9ccd0', 0, .18, 0], glass: ['#07090b', 0, .03, 0], grey: ['#6d7073', 0, .5, 0], white: ['#e4e5e4', 0, .4, 0], red: ['#a30d10', 0, .15, 1], amber: ['#d97a12', 0, .15, 1], lamp: ['#eef2f5', 0, .1, 1], tyre: ['#141414', 0, .9, 0], mirror: ['#6f8190', 0, .03, 0], alu: ['#a5a9ac', 0, .35, 0], tan: ['#8b7a60', 0, .8, 0], frame: ['#1f2021', 0, .7, 0], dred: ['#5a0d0f', 0, .3, 0] };
export class Atlas {
  constructor({ L, H, W, f0, y0 = 0, tw = 1536, left = false }) {
    const pad = 6, S = (tw - pad * 2) / L, fh = Math.ceil((H - y0) * S), k = Math.min(1, (tw * .56 - pad * 4) / (2 * W * S)), sf = S * k, FW = Math.ceil(W * sf), FH = Math.ceil((H - y0) * sf);
    const tx0 = pad * 5 + FW * 2, st = (tw - tx0 - pad) / L, TH = Math.ceil(W * st), sw = 24, row2 = fh + pad * 3, wt = Math.min(200, Math.max(96, Math.floor((tw - tx0) / 4)));
    let th = Math.max(row2 + FH + pad, row2 + TH + pad * 3 + Math.max(sw * 4 + 8, wt)) + 4; const ly = th + pad; if (left) th += fh + pad * 2; th = Math.ceil(th / 4) * 4;
    Object.assign(this, { tw, th, L, H, W, f0, y0 });
    this.ch = { side: { x: pad, y: pad, w: tw - pad * 2, h: fh, s: S }, front: { x: pad, y: row2, w: FW, h: FH, s: sf }, rear: { x: pad * 3 + FW, y: row2, w: FW, h: FH, s: sf }, top: { x: tx0, y: row2, w: Math.ceil(L * st), h: TH, s: st } };
    if (left) this.ch.left = { ...this.ch.side, y: ly };
    this.sw = {}; const sy = row2 + TH + pad * 3; this.wheel = { x: tx0, y: sy, s: wt }; Object.keys(SW).forEach((n, i) => this.sw[n] = [tx0 + wt + 14 + (i % 6) * sw, sy + Math.floor(i / 6) * sw]);
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
    this.c = mk(tw, th); this.m = mk(tw >> 1, th >> 1); this.m.scale(.5, .5);
    this.raw('#ffffff', 1, .3, 0); for (const g of [this.c, this.m]) g.fillRect(0, 0, tw, th);
    for (const n in SW) { this.raw(...SW[n]); const [x, y] = this.sw[n]; for (const g of [this.c, this.m]) g.fillRect(x, y, sw, sw); }
    this.cur = 'side';
  }
  raw(c, p = 0, r = .5, l = 0) { this.c.fillStyle = this.c.strokeStyle = c; this.m.fillStyle = this.m.strokeStyle = `rgb(${p * 255 | 0},${r * 255 | 0},${l * 255 | 0})`; }
  uv(chart, x, y, f) {
    const s = this.sw[chart]; if (s) return [(s[0] + 12) / this.tw, 1 - (s[1] + 12) / this.th];
    const c = this.ch[chart]; let u, v;
    if (chart === 'side' || chart === 'left') { u = c.x + (f - this.f0) * c.s; v = c.y + (this.H - y) * c.s; } else if (chart === 'top') { u = c.x + (f - this.f0) * c.s; v = c.y + Math.abs(x) * c.s; } else { u = c.x + Math.abs(x) * c.s; v = c.y + (this.H - y) * c.s; }
    return [clamp(u, c.x - 3, c.x + c.w + 3) / this.tw, 1 - clamp(v, c.y - 3, c.y + c.h + 3) / this.th];
  }
  wheelUV(a, b) { const w = this.wheel; return [(w.x + w.s / 2 * (1 + a * .97)) / this.tw, 1 - (w.y + w.s / 2 * (1 - b * .97)) / this.th]; }
  on(chart) { this.cur = chart; return this; }
  px(p) { const c = this.ch[this.cur]; return this.cur === 'side' || this.cur === 'left' ? [c.x + (p[0] - this.f0) * c.s, c.y + (this.H - p[1]) * c.s] : this.cur === 'top' ? [c.x + (p[0] - this.f0) * c.s, c.y + p[1] * c.s] : [c.x + p[0] * c.s, c.y + (this.H - p[1]) * c.s]; }
  begin() { const c = this.ch[this.cur]; for (const g of [this.c, this.m]) { g.save(); g.beginPath(); g.rect(c.x - 4, c.y - 4, c.w + 8, c.h + 8); g.clip(); g.beginPath(); } }
  end() { this.c.restore(); this.m.restore(); }
  path(pts, r = 0, closed = true) {
    const s = this.ch[this.cur].s, k = this.cur === 'side' || this.cur === 'left' ? 9 : this.cur === 'top' ? 1 : 0, q = pts.map(p => [...this.px(p[k] === 0 ? (k ? [p[0], -.06] : [-.06, p[1]]) : p), (p[2] ?? r) * s]), n = q.length; // shapes touching the centreline run past it
    for (const g of [this.c, this.m]) {
      if (!closed) { g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < n - 1; i++) g.arcTo(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], q[i][2]); g.lineTo(q[n - 1][0], q[n - 1][1]); continue; }
      const e = q[n - 1], a = q[0]; g.moveTo((e[0] + a[0]) / 2, (e[1] + a[1]) / 2); for (let i = 0; i < n; i++) { const b = q[i], c = q[(i + 1) % n]; g.arcTo(b[0], b[1], c[0], c[1], b[2]); } g.closePath();
    }
  }
  // fill a polygon (metres; optional third value = corner radius). st: [colour, paint, rough, lamp]
  fill(pts, st, r = 0) { this.begin(); this.raw(...st); this.path(pts, r); this.c.fill(); this.m.fill(); this.end(); return this; }
  line(pts, w, st, r = .03, closed = false) { this.begin(); this.raw(...st); const s = this.ch[this.cur].s; for (const g of [this.c, this.m]) { g.lineWidth = Math.max(w * s, .8); g.lineJoin = 'round'; g.lineCap = 'round'; } this.path(pts, r, closed); this.c.stroke(); this.m.stroke(); this.end(); return this; }
  // albedo-only drawing clipped to a polygon
  shade(pts, r, fn) { this.begin(); this.path(pts, r); this.c.clip(); fn(this.c, p => this.px(p), this.ch[this.cur].s); this.end(); return this; }
  rect(a, b, c, d) { return [[a, b], [c, b], [c, d], [a, d]]; }
  seam(pts, r = .05, w = .007) { return this.line(pts, w, ['#26282a', .55, .6, 0], r); }
  textures(aniso = 8) {
    const t = new THREE.CanvasTexture(this.c.canvas), m = new THREE.CanvasTexture(this.m.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; m.anisotropy = 4; settle(t, LEAN.tier ? .6 : 1); settle(m); return { map: t, mask: m };
  }
}
