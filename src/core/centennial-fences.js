// Fences, rails and other solid edges of Centennial Park: one list for the shapes (buildings/landmarks-centennial*.js) and for what stops a bicycle.
// k: rail3 red-brown timber, ramp grey timber, low one low rail, bars pale vertical bars, iron black iron, wire black mesh (drawn by the ground), chain galvanised mesh, '' drawn elsewhere
import { inBox, POOL, DECKS, WALL, MESH } from './centennial.js';
const f = (k, p, o) => ({ k, p, ...o });
export const FENCES = [
  f('rail3', [[-3014.3, 111.8], [-2996.1, 119.4], [-2972.6, 124.2], [-2960, 128.9], [-2948.9, 136.6], [-2932.9, 152.4]]), f('rail3', [[-2912.5, 172], [-2908, 186]]),
  f('ramp', [[-2960.3, 12.6], [-2959.6, 15], [-2960, 18.2], [-2961.6, 22], [-2966, 22.5], [-2973, 19.7], [-2982, 19.7], [-2984.8, 18.2], [-2992.7, 9.7], [-3000.4, 2.9], [-3003.9, -4.8], [-3009, -13.8]]), f('ramp', [[-2978.4, 1.8], [-2978.6, 4.6], [-2976.7, 6.6], [-2966.3, 13.6]]),
  f('low', [[-2801, 24.5], [-2782, 35]]), f('low', [[-2824, 12.5], [-2804, 23]]), f('low', [[-2837.5, 5.5], [-2827, 11]]), f('low', [[-2888.5, -20], [-2848, 1]]),
  f('bars', [[-3019, 57.5], [-3012, 55], [-3006.5, 50.5]]), f('bars', [[-2810, 351.9], [-2811.4, 355.8], [-2810.4, 358.7], [-2809, 358.9], [-2810, 361], [-2817.8, 361.8], [-2818.7, 362.9], [-2822.7, 362.5]]),
  f('low', [[-2724.5, 224], [-2712, 266], [-2790, 289], [-2804.5, 239.5], [-2794, 234.5]])];
for (const [k, h, p] of MESH) FENCES.push(f(k, p, { h }));
const seg = [], add = (p, r, h, lo = -.5) => { for (let i = 0; i + 1 < p.length; i++) seg.push([p[i][0], p[i][1], p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1], r, h, lo]); }, pr = q => { const o = []; for (let i = 0; i < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; };
for (const q of FENCES) add(q.p, .09, q.h || 1.2);
{ const p = pr(POOL.water); add([...p, p[0]], 1.85, 2, -9); } // nobody rides into the pool
add(WALL.map(p => [p[0], p[1]]), .3, 4);
// both sides of bridges and stairs
for (const [kind, hw, q] of DECKS) { const p = pr(q); for (const s of [-1, 1]) add(p.map(([x, z], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - (b[1] - a[1]) / l * s * (hw + .1), z + (b[0] - a[0]) / l * s * (hw + .1)]; }), kind === 'truss' ? .1 : .07, 4, -3); }
export const POSTS = []; // [x, z, radius]: play towers, columns, blocks, trunks of steel
const H = { nx: 0, nz: 0, depth: 0 }, cells = new Map(), C = 24, put = (a, b, v) => { const k = a * 4096 + b; let l = cells.get(k); if (!l) cells.set(k, l = { s: [], p: [] }); return l; };
seg.forEach(s => { const x0 = Math.min(s[0], s[0] + s[2]) - 2, x1 = Math.max(s[0], s[0] + s[2]) + 2, z0 = Math.min(s[1], s[1] + s[3]) - 2, z1 = Math.max(s[1], s[1] + s[3]) + 2; for (let a = Math.floor(x0 / C); a <= x1 / C; a++) for (let b = Math.floor(z0 / C); b <= z1 / C; b++) put(a, b).s.push(s); });
let done = 0; // the shapes register their posts as they are built
export function cenHit(x, z, r) { if (!inBox(x, z)) return null; while (done < POSTS.length) { const p = POSTS[done++]; for (let a = Math.floor((p[0] - p[2] - 1) / C); a <= (p[0] + p[2] + 1) / C; a++) for (let b = Math.floor((p[1] - p[2] - 1) / C); b <= (p[1] + p[2] + 1) / C; b++) put(a, b).p.push(p); }
  const c = cells.get(Math.floor(x / C) * 4096 + Math.floor(z / C)); if (!c) return null; let bd = 0; const hit = (dx, dz, d, k) => { if (k > bd) { bd = k; H.nx = dx / (d || 1e-4); H.nz = dz / (d || 1e-4); H.depth = k; } };
  for (const s of c.s) { let t = ((x - s[0]) * s[2] + (z - s[1]) * s[3]) / (s[2] * s[2] + s[3] * s[3]); t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = x - s[0] - s[2] * t, dz = z - s[1] - s[3] * t, d = Math.hypot(dx, dz); if (d < r + s[4]) hit(dx, dz, d, r + s[4] - d); }
  for (const p of c.p) { const dx = x - p[0], dz = z - p[1], d = Math.hypot(dx, dz); if (d < r + p[2]) hit(dx, dz, d, r + p[2] - d); } return bd > 0 ? H : null; }
