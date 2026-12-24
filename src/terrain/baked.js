// Ground worked out ahead of time by tools/bake.py. The rider's own surroundings are always computed exactly (field.js); everything
// from 256 m chunks outward, and the floor level of every building, only repeats sums that never change, so they come from files:
//   public/terrain/far.binz    how much roads, creeks and water move the ground away from the smooth elevation model, every 4 m
//   public/terrain/floors.binz lowest wall base, highest wall base and front ground of each building, in centimetres
// Both are checked against the live sums at a handful of places. If the map or the road code changed since they were made, they are
// left alone and the slow way is used, so a forgotten bake costs time, never correctness.
import { G, WY, NOWATER } from './field.js';
const T = 16, STEP = 4; // samples along a tile's side, metres between samples
async function file(n) { try { const r = await fetch(import.meta.env.BASE_URL + 'terrain/' + n + '.binz'); return r.ok ? await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer() : null; } catch { return null; } }
export const loadBaked = off => off ? Promise.resolve([null, null]) : Promise.all([file('far'), file('floors')]);

// header (Int32): x0 z0 tiles-across tiles-down n-ground n-water, then per tile two Uint16 (1 + index, 0 = nothing there), then the
// samples: all low bytes, then all high bytes, for ground (2 cm) and water level (5 cm)
export function farGround(buf, F) {
  if (!buf) return null; const [x0, z0, W, H, ng, nw] = new Int32Array(buf, 0, 6), I = new Uint16Array(buf, 24, W * H * 2).slice() /* a copy: a view would keep the whole file */, N = T * T;
  const wide = (o, n) => { const a = new Uint8Array(buf, o, n * 2), v = new Int16Array(n); for (let i = 0; i < n; i++) v[i] = a[i] | a[n + i] << 8; return v; };
  const g = wide(24 + W * H * 4, ng * N), w = wide(24 + W * H * 4 + ng * N * 2, nw * N), nx = W * T, nz = H * T; buf = null; /* 18 MB, unpacked into g and w */
  const at = (i, j) => { const t = I[((j >> 4) * W + (i >> 4)) * 2]; return t ? g[(t - 1) * N + (j & 15) * T + (i & 15)] : 0; };
  // same answer as F.evaluate(x, z, o, false) for the ground and the water level
  function sample(x, z, o) { const fx = (x - x0) / STEP, fz = (z - z0) / STEP, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return F.evaluate(x, z, o, false);
    const u = fx - i, v = fz - j, d = u || v ? (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v : at(i, j); o[G] = F.terrain(x, z) + d * .02;
    const p = i + (u >= .5), q = j + (v >= .5), t = I[((q >> 4) * W + (p >> 4)) * 2 + 1], y = t ? w[(t - 1) * N + (q & 15) * T + (p & 15)] : -32768; o[WY] = y === -32768 ? NOWATER : y * .05; }
  const a = new Float64Array(16), b = new Float64Array(16); let bad = 0; for (let k = 0; k < 48; k++) { const x = x0 + STEP * Math.floor(((k * .6180339) % 1) * (nx - 2) * .5 + nx * .25), z = z0 + STEP * Math.floor(((k * .7548777) % 1) * (nz - 2) * .5 + nz * .25); sample(x, z, a); F.evaluate(x, z, b, false); if (Math.abs(a[G] - b[G]) > .03 || Math.abs(a[WY] - b[WY]) > .06) bad++; }
  if (bad) { console.warn(`[terrain] far.binz is out of date (${bad} of 48): run tools/bake.py`); return null; } return sample;
}
