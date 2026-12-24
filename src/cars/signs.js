// Traffic signals and road signs, streamed in chunks. Modelled on photographs of downtown Moncton: silver poles with a two-tube curved
// mast arm, four-lens horizontal heads (red, amber, green, red) on a yellow backplate overhead, yellow vertical heads on the side poles,
// dark pedestrian heads, and green street blades with white mixed-case lettering.
import { LEAN, settle } from '../core/lean.js';
import * as THREE from 'three';
import { ChunkStream } from '../core/chunks.js';
import { tracksOf } from './graph.js';

const TAU = Math.PI * 2, SIZE = 300;
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const SILVER = lin('#a9adaf'), YEL = lin('#e3a008'), DARK = lin('#141617'), PED = lin('#1d2b24'), BACK = lin('#8f9293'), WOOD = lin('#8d9091');

class Mesh { // growing vertex buffers for one merged mesh
  constructor(extra) { this.p = []; this.n = []; this.x = []; this.i = []; this.k = extra; }
  v(p, n, x) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); for (const q of x) this.x.push(q); return this.p.length / 3 - 1; }
  quad(a, b, c, d, n, xa, xb = xa, xc = xa, xd = xa) { const i = this.v(a, n, xa); this.v(b, n, xb); this.v(c, n, xc); this.v(d, n, xd); this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); }
}
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function tube(M, pts, r, col, seg = 8, r1 = r) {
  let prev = null; const n = pts.length; for (let k = 0; k < n; k++) { const t = norm(sub(pts[Math.min(n - 1, k + 1)], pts[Math.max(0, k - 1)])), u = norm(cross(t, Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = cross(t, u), ring = [], R = r + (r1 - r) * k / (n - 1 || 1); for (let i = 0; i < seg; i++) { const a = i / seg * TAU, d = add([u[0] * Math.cos(a), u[1] * Math.cos(a), u[2] * Math.cos(a)], w, Math.sin(a)); ring.push(M.v(add(pts[k], d, R), d, col)); } if (prev) for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; M.i.push(prev[i], prev[j], ring[j], prev[i], ring[j], ring[i]); } prev = ring; }
}
function box(M, c, X, Y, Z, col) { // X, Y, Z are half-axis vectors, right-handed
  for (const [a, b, n] of [[X, Y, Z], [Y, Z, X], [Z, X, Y]]) for (const s of [1, -1]) { const m = add(c, n, s), u = s > 0 ? a : b, v = s > 0 ? b : a, N = norm(n).map(q => q * s); M.quad(add(add(m, u, -1), v, -1), add(add(m, u), v, -1), add(add(m, u), v), add(add(m, u, -1), v), N, col); }
}
// ------------------------------------------------ shared sign faces
const CELL = 128, COLS = 8;
const FACES = ['stop', 'yield', 'oneR', 'oneL', 'noentry', 'max30', 'max40', 'max50', 'max60', 'max70', 'max80', 'max90', 'max100', 'max110', 'NB15', 'NB106', 'NB126', 'NB128', 'NB134', 'NB132', 'NB114', 'NB115', 'NB112', 'NB2', 'NB490'];
function faceAtlas() {
  const c = document.createElement('canvas'); c.width = CELL * COLS * 2; c.height = CELL * 4 * 2; const g = c.getContext('2d'); g.scale(2, 2); g.textAlign = 'center'; g.textBaseline = 'middle';
  FACES.forEach((f, i) => {
    g.save(); g.translate((i % COLS) * CELL, Math.floor(i / COLS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); const T = (t, x, y, s, col, w = 700, mw) => { g.fillStyle = col; g.font = `${w} ${s}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`; g.fillText(t, x, y, mw); };
    if (f === 'stop') { const oct = R => { g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * TAU; g.lineTo(64 + Math.cos(a) * R, 64 + Math.sin(a) * R); } g.fill(); }; g.fillStyle = '#b3141c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#eeeeec'; oct(67); g.fillStyle = '#b3141c'; oct(63); T('STOP', 64, 45, 38, '#f2f2f0', 700, 98); T('ARRÊT', 64, 84, 36, '#f2f2f0', 700, 102); }
    else if (f === 'yield') { g.fillStyle = '#b3141c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f0f0ee'; g.beginPath(); g.moveTo(25, 23); g.lineTo(103, 23); g.lineTo(64, 91); g.fill(); }
    else if (f.startsWith('one')) { g.fillStyle = '#101112'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#eeeeec'; g.save(); if (f === 'oneL') { g.translate(128, 0); g.scale(-1, 1); } g.beginPath(); for (const p of [[8, 52], [82, 52], [82, 34], [121, 64], [82, 94], [82, 76], [8, 76]]) g.lineTo(...p); g.fill(); g.restore(); }
    else if (f === 'noentry') { g.fillStyle = '#efefed'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#b3141c'; g.beginPath(); g.arc(64, 64, 57, 0, 7); g.fill(); g.fillStyle = '#f2f2f0'; g.fillRect(20, 54, 88, 20); }
    else if (f.startsWith('max')) { g.fillStyle = '#efefed'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#111'; g.lineWidth = 3.4; g.strokeRect(5, 5, 118, 118); T('MAXIMUM', 64, 27, 23, '#111', 700, 104); T(f.slice(3), 64, 80, 74, '#111', 700, 100); }
    else { const n = f.slice(2), tch = n === '2'; g.fillStyle = tch ? '#0b5b36' : '#efefed'; g.fillRect(0, 0, 128, 128); g.strokeStyle = tch ? '#eee' : '#0b5b36'; g.lineWidth = 6; g.strokeRect(7, 7, 114, 114); T(tch ? 'TRANS-CANADA' : 'N.B.', 64, 27, tch ? 15 : 20, tch ? '#eee' : '#0b5b36', 700, 100); T(n, 64, 78, 66, tch ? '#eee' : '#111', 700, 100); }
    g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return settle(t, LEAN.tier ? .5 : 1);
}
const faceUV = f => { const i = FACES.indexOf(f), u = (i % COLS) / COLS, v = 1 - Math.floor(i / COLS) / 4, e = .002; return [u + e, v - 1 / 4 + e, u + 1 / COLS - e, v - e]; };
function glyphAtlas() { // lens disc, hand, walking figure
  const c = document.createElement('canvas'); c.width = 384; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 384, 128);
  const r = g.createRadialGradient(64, 64, 8, 64, 64, 62); r.addColorStop(0, '#fff'); r.addColorStop(.75, '#e4e4e4'); r.addColorStop(1, '#8a8a8a'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
  g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 11; g.save(); g.translate(128, 0); for (const [x, y] of [[44, 30], [57, 20], [70, 21], [83, 32]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x * .8 + 13, 76); g.stroke(); } g.beginPath(); g.moveTo(100, 62); g.lineTo(82, 88); g.stroke(); g.beginPath(); g.roundRect(42, 62, 44, 48, 14); g.fill(); g.restore();
  g.save(); g.translate(256, 0); g.beginPath(); g.arc(68, 22, 11, 0, 7); g.fill(); g.lineWidth = 13; const L = (...p) => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); }; L([64, 44], [62, 72]); g.lineWidth = 9; L([62, 74], [74, 92], [80, 114]); L([62, 74], [54, 94], [40, 112]); L([64, 44], [82, 58], [92, 68]); L([64, 44], [48, 56], [42, 70]); g.restore();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
// ------------------------------------------------ street names
const PRE = { Rue: 'rue', Avenue: 'av.', Boulevard: 'boul.', Chemin: 'ch.', Promenade: 'prom.', Croissant: 'crois.', 'Allée': 'allée', Place: 'pl.', Cour: 'cour', Terrasse: 'terr.' }, SUF = { Street: 'St', Avenue: 'Ave', Boulevard: 'Blvd', Road: 'Rd', Drive: 'Dr', Crescent: 'Cres', Court: 'Ct', Lane: 'Ln', Terrace: 'Terr', Place: 'Pl', Way: 'Way' };
export function nameParts(n) { const w = n.split(' '); let a = '', b = ''; if (w.length > 1 && PRE[w[0]]) a = PRE[w.shift()]; if (w.length > 1 && SUF[w[w.length - 1]]) b = SUF[w.pop()]; return [a, w.join(' '), b]; }

export function createSigns(ctx, G) {
  const { data } = ctx, group = new THREE.Group(), T = ctx.terrain, low = ctx.quality === 'low';
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .15 }), faces = new THREE.MeshStandardMaterial({ map: faceAtlas(), roughness: .45 }), uT = { value: 0 };
  const lens = new THREE.MeshBasicMaterial({ map: glyphAtlas() });
  lens.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSig; attribute vec2 aK; varying vec4 vSig; varying vec2 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSig = aSig; vK = aK;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec4 vSig; varying vec2 vK;').replace('#include <map_fragment>', `float gl = texture2D(map, vMapUv).r, k = floor(vK.x + .5), u = mod(uT + vSig.x, vSig.y), g0 = vSig.z, g1 = vSig.w, on = 0.; vec3 c;
      bool G = u >= g0 && u < g1, Y = u >= g1 && u < g1 + 3.6; bool W = u >= g0 && u < max(g0 + 5., g1 - 9.), F = !W && u >= g0 && u < g1;
      if (k < .5) { c = vec3(1., .035, .015); on = (!G && !Y) ? 1. : 0.; } else if (k < 1.5) { c = vec3(1., .42, .015); on = Y ? 1. : 0.; } else if (k < 2.5) { c = vec3(.03, 1., .42); on = G ? 1. : 0.; } else if (k < 3.5) { c = vec3(1., .2, .02); on = W ? 0. : F ? step(.5, fract(uT)) : 1.; } else { c = vec3(.95, 1., .95); on = W ? 1. : 0.; }
      diffuseColor.rgb = k < 2.5 ? c * gl * mix(.05, 3.4, on) + vec3(.012) : c * gl * on * 2.6 + vec3(.01);`); };
  const nearRoads = (x, z, m) => { for (const u of data.roadsNear(x, z)) { const r = u >> 12; const R = data.roads[r]; if (!R.car || R.c === 'service') continue; const p = R.p; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1]; let t = ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; if (Math.hypot(p[i] + dx * t - x, p[i + 1] + dz * t - z) < R.w / 2 + m) return true; } } return false; };
  const push = (x, z, dx, dz, m = .8, max = 7) => { for (let d = 0; d <= max; d += .5) if (!nearRoads(x + dx * d, z + dz * d, m)) return [x + dx * d, z + dz * d]; return null; };
  const ground = (x, z) => T.heightAt(x, z);
  // where an approach's stop line is: point on the road centreline and direction of travel
  const stopAt = k => { const p = k.p; let n = p.length / 2 - 1, d = k.t1; while (n > 1) { const l = Math.hypot(p[n * 2] - p[n * 2 - 2], p[n * 2 + 1] - p[n * 2 - 1]); if (d <= l) break; d -= l; n--; } const dx = p[n * 2] - p[n * 2 - 2], dz = p[n * 2 + 1] - p[n * 2 - 1], l = Math.hypot(dx, dz) || 1; return { x: p[n * 2] - dx / l * Math.min(d, l), z: p[n * 2 + 1] - dz / l * Math.min(d, l), dx: dx / l, dz: dz / l }; };

  // ---- plan everything once; build meshes chunk by chunk
  const cells = new Map(), put = (x, z, o) => { const k = Math.floor(x / SIZE) + ',' + Math.floor(z / SIZE); let a = cells.get(k); if (!a) cells.set(k, a = []); o.x = x; o.z = z; a.push(o); };
  const poles = []; // for collisions
  for (const cl of G.clusters) {
    const P = [], pole = (x, z) => { for (const q of P) if (Math.hypot(q.x - x, q.z - z) < 3.4) return q; const q = { type: 'signal', cl, arms: [], heads: [], peds: [] }; put(x, z, q); P.push(q); poles.push([x, z]); return q; }, done = [];
    for (const { k, ax } of cl.app) {
      const s = stopAt(k); if (cl.mid) { const ms = k.midSig.s; s.x = k.p[0]; s.z = k.p[1]; let u = ms, i = 0; for (; i < k.p.length / 2 - 2; i++) { const l = Math.hypot(k.p[i * 2 + 2] - k.p[i * 2], k.p[i * 2 + 3] - k.p[i * 2 + 1]); if (u <= l) break; u -= l; } const dx = k.p[i * 2 + 2] - k.p[i * 2], dz = k.p[i * 2 + 3] - k.p[i * 2 + 1], l = Math.hypot(dx, dz) || 1; s.dx = dx / l; s.dz = dz / l; s.x = k.p[i * 2] + s.dx * u; s.z = k.p[i * 2 + 1] + s.dz * u; }
      const h = Math.atan2(s.dx, -s.dz); if (done.some(d => Math.abs(Math.atan2(Math.sin(d.h - h), Math.cos(d.h - h))) < .5 && Math.hypot(d.s.x - s.x, d.s.z - s.z) < 14)) continue; done.push({ h, s });
      const rx = -s.dz, rz = s.dx, D = cl.mid ? 5 : Math.max(8, Math.min(44, 2 * ((cl.x - s.x) * s.dx + (cl.z - s.z) * s.dz))), w = k.r.w / 2, far = push(s.x + s.dx * D + rx * (w + 1.3), s.z + s.dz * D + rz * (w + 1.3), (s.dx + rx) * .7, (s.dz + rz) * .7), left = push(s.x + s.dx * D - rx * (w + 1.3), s.z + s.dz * D - rz * (w + 1.3), (s.dx - rx) * .7, (s.dz - rz) * .7);
      const sig = [cl.off, cl.T, ...(ax ? cl.B : cl.A)], oth = [cl.off, cl.T, ...(ax ? cl.A : cl.B)], cx = k.off.reduce((a, b) => a + b, 0) / k.off.length;
      let nm = ''; for (const a of cl.app) if (a.k.r.name && a.k.r.name !== k.r.name && a.ax !== ax) nm = a.k.r.name;
      if (far) { const q = pole(...far), lat = (q.x - s.x) * rx + (q.z - s.z) * rz; q.arms.push({ dx: s.dx, dz: s.dz, len: Math.max(2.6, Math.min(10, lat - cx)), sig, name: nm }); q.heads.push({ dx: s.dx, dz: s.dz, sig, side: 1 }); q.peds.push({ dx: s.dx, dz: s.dz, sig: cl.mid ? oth : sig }); }
      if (left) { const q = pole(...left); q.heads.push({ dx: s.dx, dz: s.dz, sig, side: -1 }); q.peds.push({ dx: s.dx, dz: s.dz, sig: cl.mid ? oth : sig }); }
    }
  }
  const bladeAt = new Set();
  for (const k of G.signs) {
    if (k.soft && !k.mapped || k.r.nosign) continue; const s = stopAt(k), rx = -s.dz, rz = s.dx, q = push(s.x + rx * (k.r.w / 2 + 1), s.z + rz * (k.r.w / 2 + 1), rx - s.dx * .4, rz - s.dz * .4, .7, 5); if (!q) continue; const names = []; if (k.r.name) names.push([k.r.name, s.dx, s.dz]); const n = k.to; let first = !bladeAt.has(n.id); for (const o of n.out.concat(n.in)) if (o.r.name && o.r.name !== k.r.name && !names.some(a => a[0] === o.r.name)) names.push([o.r.name, Math.sin(o.h0), -Math.cos(o.h0)]);
    if (first && names.length > 1) bladeAt.add(n.id); else first = false; put(q[0], q[1], { type: 'sign', face: k.ctl === 2 ? 'stop' : 'yield', dx: s.dx, dz: s.dz, names: first ? names.slice(0, 2) : null }); poles.push(q);
  }
  for (const k of G.links) {
    const r = k.r, at = (d, off) => { let i = 0, u = d; for (; i < k.p.length / 2 - 2; i++) { const l = Math.hypot(k.p[i * 2 + 2] - k.p[i * 2], k.p[i * 2 + 3] - k.p[i * 2 + 1]); if (u <= l) break; u -= l; } const dx = k.p[i * 2 + 2] - k.p[i * 2], dz = k.p[i * 2 + 3] - k.p[i * 2 + 1], l = Math.hypot(dx, dz) || 1, X = dx / l, Z = dz / l; const x = k.p[i * 2] + X * u - Z * (r.w / 2 + off), z = k.p[i * 2 + 1] + Z * u + X * (r.w / 2 + off); return nearRoads(x, z, .6) || r.bridge || r.tunnel ? null : [x, z, X, Z]; };
    if (!r.seen && k.rank >= 4 && k.L > 210 && (k.i % 3 === 0 || k.rank > 7 || k.L > 700)) { const v = r.maxspeed ? +r.maxspeed : { motorway: 100, trunk: 80, motorway_link: 0, trunk_link: 0 }[r.c] ?? 50, f = 'max' + v, q = at(70, 1.5); if (FACES.includes(f) && q) { put(q[0], q[1], { type: 'sign', face: f, dx: q[2], dz: q[3], big: k.rank >= 8 ? 1.5 : 1 }); poles.push(q); } }
    if (r.ref && k.rank >= 5 && k.L > 260) { const f = r.ref.split(';')[0].replace(' ', ''), q = at(130, 1.6); if (FACES.includes(f) && q) { put(q[0], q[1], { type: 'sign', face: f, dx: q[2], dz: q[3], big: k.rank >= 8 ? 1.4 : 1 }); poles.push(q); } }
    if (r.one && !r.junction && k.rank <= 5 && k.rank >= 2 && !/_link/.test(r.c) && !k.from.plain && k.L > 40) { const q = at(k.t0 + 1.5, .9); if (q) { put(q[0], q[1], { type: 'sign', face: 'oneR', turn: 1, dx: q[2], dz: q[3], big: 1 }); poles.push(q); } const e = at(k.L - k.t1 - 3, .9); if (e && k.n < 3 && !k.to.plain) { put(e[0], e[1], { type: 'sign', face: 'noentry', dx: -e[2], dz: -e[3] }); poles.push(e); } }
  }

  // ---- builders
  const face = (M, B, c, dx, dz, w, h, f, shape) => { const R = [-dz, 0, dx], N = [-dx, 0, -dz], [u0, v0, u1, v1] = faceUV(f);
    if (shape) { const pts = shape === 8 ? Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * TAU; return [Math.cos(a) * 1.0824, Math.sin(a) * 1.0824]; }) : [[-.985, .94], [-.94, .99], [-.02, -.97], [.02, -.97], [.94, .99], [.985, .94]].reverse(); const m = pts.length; // convex fan, counter-clockwise for the viewer
      const go = (Q, n, s, x) => { const i0 = pts.map(p => Q.v(add(add(add(c, R, p[0] * w), [0, 1, 0], p[1] * h), N, s), n, x(p))); for (let i = 1; i < m - 1; i++) s > 0 ? Q.i.push(i0[0], i0[i], i0[i + 1]) : Q.i.push(i0[0], i0[i + 1], i0[i]); }; const ord = shape === 8 ? 1 : 1; go(M, N, .012 * ord, p => [u0 + (u1 - u0) * (p[0] + 1) / 2, v0 + (v1 - v0) * (p[1] + 1) / 2]); go(B, [dx, 0, dz], -.004, () => BACK); return; }
    const q = (s, e) => add(add(add(c, R, s * w), [0, 1, 0], e * h), N, .012); M.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), N, [u0, v0], [u1, v0], [u1, v1], [u0, v1]); const b = (s, e) => add(add(add(c, R, s * w), [0, 1, 0], e * h), N, -.004); B.quad(b(1, -1), b(-1, -1), b(-1, 1), b(1, 1), [dx, 0, dz], BACK); };
  const lamp = (L, c, dx, dz, r, sig, k) => { const R = [-dz, 0, dx], N = [-dx, 0, -dz], g = k < 2.5 ? 0 : k - 2, q = (s, e) => add(add(c, R, s * r), [0, 1, 0], e * r), x = (u, v) => [(g + .01 + u * .98) / 3, v, ...sig, k, 0]; L.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), N, x(0, 0), x(1, 0), x(1, 1), x(0, 1)); };
  const visor = (B, c, dx, dz, r) => { const N = [-dx, 0, -dz], R = [-dz, 0, dx], seg = 9; for (let i = 0; i < seg; i++) { const a = -.35 + i / seg * (Math.PI + .7), b = -.35 + (i + 1) / seg * (Math.PI + .7), P = (t, d) => add(add(add(c, R, Math.cos(t) * r), [0, 1, 0], Math.sin(t) * r), N, d), n = t => add([R[0] * Math.cos(t), 0, R[2] * Math.cos(t)], [0, 1, 0], Math.sin(t)), l = .2 * (.55 + .45 * Math.sin((a + b) / 2)); B.quad(P(b, 0), P(a, 0), P(a, l), P(b, l), n(a), DARK); B.quad(P(a, 0), P(b, 0), P(b, l), P(a, l), n(a).map(q => -q), DARK); } };
  const vertical = (B, L, c, dx, dz, sig) => { const R = [-dz * .165, 0, dx * .165], Z = [dx * .11, 0, dz * .11]; for (let i = 0; i < 3; i++) { const m = add(c, [0, 1, 0], .36 - i * .36); box(B, m, R, [0, .17, 0], [-Z[0], 0, -Z[2]], YEL); const f = [m[0] - dx * .115, m[1], m[2] - dz * .115]; lamp(L, f, dx, dz, .145, sig, i); visor(B, f, dx, dz, .155); } };
  const horizontal = (B, L, c, dx, dz, sig) => { const R = [-dz, 0, dx]; box(B, add(c, [dx, 0, dz], .06), [R[0] * .82, 0, R[2] * .82], [0, .29, 0], [-dx * .015, 0, -dz * .015], YEL); box(B, c, [R[0] * .7, 0, R[2] * .7], [0, .17, 0], [-dx * .06, 0, -dz * .06], DARK); [0, 1, 2, 0].forEach((k, i) => { const f = add(add(c, R, -.51 + i * .34), [-dx, 0, -dz], .065); lamp(L, f, dx, dz, .145, sig, k); visor(B, f, dx, dz, .155); }); };
  // central Main Street: five lenses overhead (red at both ends, the arrow dark), four on the poles
  const CORE = (x, z) => x > -720 && x < 440 && z > -300 && z < 280;
  const horizontal5 = (B, L, c, dx, dz, sig) => { const R = [-dz, 0, dx]; box(B, add(c, [dx, 0, dz], .06), [R[0] * .99, 0, R[2] * .99], [0, .29, 0], [-dx * .015, 0, -dz * .015], YEL); box(B, c, [R[0] * .87, 0, R[2] * .87], [0, .17, 0], [-dx * .06, 0, -dz * .06], YEL); [0, 1, 2, -1, 0].forEach((k, i) => { const f = add(add(c, R, -.68 + i * .34), [-dx, 0, -dz], .065); if (k < 0) box(B, f, [R[0] * .14, 0, R[2] * .14], [0, .14, 0], [-dx * .004, 0, -dz * .004], DARK); else lamp(L, f, dx, dz, .145, sig, k); visor(B, f, dx, dz, .155); }); };
  const vertical4 = (B, L, c, dx, dz, sig) => { const R = [-dz * .165, 0, dx * .165], Z = [dx * .11, 0, dz * .11]; for (let i = 0; i < 4; i++) { const m = add(c, [0, 1, 0], .54 - i * .36); box(B, m, R, [0, .17, 0], [-Z[0], 0, -Z[2]], YEL); const f = [m[0] - dx * .115, m[1], m[2] - dz * .115]; if (i < 3) lamp(L, f, dx, dz, .145, sig, i); else box(B, f, [-dz * .14, 0, dx * .14], [0, .14, 0], [-dx * .004, 0, -dz * .004], DARK); visor(B, f, dx, dz, .155); } };
  const blade = (N, B, names, c, dx, dz, h, txt) => { const [w, uv] = names(txt), W = w * h / 2; for (const s of [1, -1]) { const R = [-dz * s, 0, dx * s], n = [-dx * s, 0, -dz * s], q = (a, e) => add(add(add(c, R, a * W), [0, 1, 0], e * h / 2), n, .008); N.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), n, [uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]); } return W; };

  function build(a, b) {
    const list = cells.get(a + ',' + b); if (!list) return null; const B = new Mesh(3), F = new Mesh(2), L = new Mesh(8), N = new Mesh(2);
    // text atlas for this chunk
    const txt = new Map(); for (const o of list) { if (o.names) for (const n of o.names) txt.set(n[0], 0); if (o.arms) for (const m of o.arms) if (m.name) txt.set(m.name, 0); }
    let cv = null; if (txt.size) { const rh = 64, cols = 2, rows = Math.ceil(txt.size / cols), cw = 512; cv = document.createElement('canvas'); cv.width = cw * cols; cv.height = rh * rows; const g = cv.getContext('2d'); g.textBaseline = 'alphabetic'; let i = 0; for (const n of txt.keys()) { const [p, m, s] = nameParts(n), x = (i % cols) * cw, y = Math.floor(i / cols) * rh, fs = '600 24px Arial', fb = '700 42px "Arial Narrow", Arial'; g.font = fs; const w0 = p ? g.measureText(p).width + 9 : 0, w2 = s ? g.measureText(s).width + 9 : 0; g.font = fb; const w1 = Math.min(g.measureText(m).width, 470 - w0 - w2), w = Math.min(510, Math.max(150, w0 + w1 + w2 + 30)); g.fillStyle = '#0d6a3c'; g.fillRect(x, y, w, rh); g.strokeStyle = '#e8ece9'; g.lineWidth = 2.5; g.strokeRect(x + 3.5, y + 3.5, w - 7, rh - 7); g.fillStyle = '#f1f3f1'; let u = x + (w - w0 - w1 - w2) / 2; if (p) { g.font = fs; g.fillText(p, u, y + 46); u += w0; } g.font = fb; g.fillText(m, u, y + 47, w1 + 1); u += w1 + 9; if (s) { g.font = fs; g.fillText(s, u, y + 46); } txt.set(n, [w / rh, [x / cv.width, 1 - (y + rh) / cv.height, (x + w) / cv.width, 1 - y / cv.height]]); i++; } }
    const nm = n => txt.get(n), up = [0, 1, 0];
    for (const o of list) {
      const y = ground(o.x, o.z) - .05, base = [o.x, y, o.z];
      if (o.type === 'signal') {
        const H = o.arms.length ? 6.6 : 4.6; tube(B, [base, [o.x, y + H, o.z]], .11, SILVER, 10, .08); tube(B, [base, [o.x, y + .3, o.z]], .17, SILVER, 10, .16);
        for (const m of o.arms) { const l = [m.dz, 0, -m.dx], P = [], Q = []; for (let i = 0; i <= 7; i++) { const t = i / 7; P.push([o.x + l[0] * m.len * t, y + 4.75 + 1.25 * Math.sin(Math.min(1, t * 1.15) * Math.PI / 2), o.z + l[2] * m.len * t]); if (t < .75) Q.push([o.x + l[0] * m.len * t, y + 4.0 + 1.75 * Math.sin(Math.min(1, t * 1.36) * Math.PI / 2), o.z + l[2] * m.len * t]); } tube(B, P, .055, SILVER, 7, .04); tube(B, Q, .045, SILVER, 6, .035); const e = P[7]; if (CORE(o.x, o.z)) for (let i = 1; i < 5; i++) { tube(B, [P[i], Q[i]], .018, SILVER, 4); tube(B, [Q[i], P[i + 1]], .018, SILVER, 4); } (CORE(o.x, o.z) ? horizontal5 : horizontal)(B, L, [e[0] - m.dx * .25, e[1] - .02, e[2] - m.dz * .25], m.dx, m.dz, m.sig); if (m.name) { const c = add(P[3], [0, -.5, 0]); blade(N, B, nm, c, m.dx, m.dz, .38, m.name); for (const s of [-.3, .3]) tube(B, [add(c, l, s), add(add(c, l, s), up, .52)], .012, SILVER, 4); } }
        for (const m of o.heads) { const l = [m.dz * m.side, 0, -m.dx * m.side], c = [o.x + l[0] * .36, y + 3.5, o.z + l[2] * .36]; (CORE(o.x, o.z) ? vertical4 : vertical)(B, L, c, m.dx, m.dz, m.sig); for (const s of [.5, -.5]) tube(B, [[o.x, c[1] + s, o.z], [c[0], c[1] + s, c[2]]], .022, SILVER, 5); }
        for (const m of o.peds) { const c = [o.x - m.dx * .3, y + 2.65, o.z - m.dz * .3], R = [-m.dz * .2, 0, m.dx * .2]; box(B, c, R, [0, .22, 0], [-m.dx * .1, 0, -m.dz * .1], CORE(o.x, o.z) ? YEL : PED); const f = [c[0] - m.dx * .105, c[1], c[2] - m.dz * .105]; lamp(L, f, m.dx, m.dz, .165, m.sig, 3); lamp(L, [f[0] - m.dx * .002, f[1], f[2] - m.dz * .002], m.dx, m.dz, .001, m.sig, 4); const w = [f[0] - m.dx * .001 + R[0] * 0, f[1] - .43, f[2] - m.dz * .001]; box(B, [c[0], c[1] - .43, c[2]], R, [0, .2, 0], [-m.dx * .1, 0, -m.dz * .1], CORE(o.x, o.z) ? YEL : PED); lamp(L, w, m.dx, m.dz, .15, m.sig, 4); }
      } else {
        const big = o.big || 1, hh = o.face === 'stop' ? .34 : o.face === 'yield' ? .36 : .3 * big, cy = (o.face.startsWith('max') || o.face.startsWith('NB')) ? 2.05 + hh : 2.1 + hh, blades = o.names ? .42 : 0, top = y + cy + hh + .04 + blades; tube(B, [base, [o.x, top, o.z]], .03, WOOD, 6);
        const c = [o.x - o.dx * .045, y + cy, o.z - o.dz * .045];
        if (o.face === 'stop') face(F, B, c, o.dx, o.dz, hh, hh, 'stop', 8); else if (o.face === 'yield') face(F, B, c, o.dx, o.dz, .42, hh, 'yield', 3); else if (o.turn) { const R = [-o.dz, o.dx]; for (const s of [1, -1]) face(F, B, [o.x - R[0] * .04 * s, y + cy, o.z - R[1] * .04 * s], R[0] * s, R[1] * s, .42, .15, s > 0 ? 'oneL' : 'oneR'); } else face(F, B, c, o.dx, o.dz, o.face.startsWith('NB') ? .28 * big : o.face === 'noentry' ? .3 : .26 * big, hh, o.face);
        if (o.names) o.names.forEach(([n, dx, dz], i) => blade(N, B, nm, [o.x, top - .1 - (1 - i) * .19, o.z], -dz, dx, .18, n));
      }
    }
    const g = new THREE.Group(), mesh = (M, mat, attrs, sh) => { if (!M.i.length) return; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(M.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(M.n, 3)); const n = M.p.length / 3, X = M.x; let o = 0; for (const [nm2, s] of attrs) { const A = new Float32Array(n * s); for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) A[i * s + j] = X[i * M.k + o + j]; q.setAttribute(nm2, new THREE.BufferAttribute(A, s)); o += s; } q.setIndex(M.i); const m = new THREE.Mesh(q, mat); m.castShadow = sh; m.receiveShadow = !!sh; g.add(m); return m; };
    mesh(B, metal, [['color', 3]], true); mesh(F, faces, [['uv', 2]], false); mesh(L, lens, [['uv', 2], ['aSig', 4], ['aK', 2]], false);
    if (cv && N.i.length) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const mt = new THREE.MeshStandardMaterial({ map: t, roughness: .5 }); g.userData.own = mt; mesh(N, mt, [['uv', 2]], false); } return g;
  }
  const stream = new ChunkStream({ size: SIZE, radius: low ? 260 : 420, parent: group, build, dispose: o => { o.traverse(m => m.geometry && m.geometry.dispose()); if (o.userData.own) { o.userData.own.map.dispose(); o.userData.own.dispose(); } } });
  const grid = new Map(); for (const p of poles) { const k = Math.floor(p[0] / 20) * 100003 + Math.floor(p[1] / 20); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(p[0], p[1]); }
  return { group, uT, stream, collide(x, z, r) { for (let a = Math.floor((x - 1) / 20); a <= Math.floor((x + 1) / 20); a++) for (let b = Math.floor((z - 1) / 20); b <= Math.floor((z + 1) / 20); b++) { const g = grid.get(a * 100003 + b); if (g) for (let i = 0; i < g.length; i += 2) { const dx = x - g[i], dz = z - g[i + 1], d = Math.hypot(dx, dz), e = r + .1; if (d < e && d > 1e-4) return { nx: dx / d, nz: dz / d, depth: e - d }; } } return null; } };
}
