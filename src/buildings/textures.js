// Procedural wall and roof textures packed in one array texture. R = brightness (0.5 = unchanged), GB = normal xy, A = mortar/joint mask.
import { LEAN, once } from '../core/lean.js';
import * as THREE from 'three';
import { rng } from '../core/rng.js';
export const SIZE = 512, TILE = [2, 1.6, 1.61, 1.6, 1.68, 3.2, 1.6, 3, 1.6, 1.6, 6, 1.6];
export async function paintWalls(pause) { // pixels only, so it can run in the background
  const N = LEAN.tier ? SIZE / 2 : SIZE, layers = TILE.length, data = new Uint8Array(N * N * 4 * layers), R = rng(77);
  const noise = (cells, seed) => { // tileable value noise, baked per pixel
    const r = rng(seed), g = new Float32Array(cells * cells), o = new Float32Array(N * N); for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k++) { const fx = x * cells / N, fy = y * cells / N, i = fx | 0, j = fy | 0; let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const c = (i + 1) % cells, d = ((j + 1) % cells) * cells, b = j * cells; o[k] = (g[b + i] * (1 - u) + g[b + c] * u) * (1 - v) + (g[d + i] * (1 - u) + g[d + c] * u) * v; } return o; };
  const n8 = noise(8, 1), n32 = noise(32, 2), n128 = noise(128, 3), white = new Float32Array(N * N); for (let i = 0; i < white.length; i++) white[i] = R();
  const cell = (i, j, k) => { let h = Math.imul((i + 7) * 374761393 + (j + 3) * 668265263 + k * 69069, 1274126177); h ^= h >>> 15; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
  const H = new Float32Array(N * N), A = new Float32Array(N * N), M = new Float32Array(N * N), step = (e, x) => x < 0 ? 0 : x > e ? 1 : x / e;
  // each painter sets height (metres), brightness and mask for one pixel; x right, y up, in metres
  const paint = {
    0: (x, y, i) => { M[i] = .5 + (n8[i] - .5) * .05 + (white[i] - .5) * .03; H[i] = n128[i] * .0006; },
    1: (x, y, i) => { const ch = 1.6 / 21, r = Math.floor(y / ch), fy = y - r * ch, bw = .2, xx = x + (r % 2) * bw / 2, c = Math.floor(xx / bw) % 8, fx = xx % bw, m = .009, e = Math.min(fx, bw - fx, fy, ch - fy), t = step(.006, e - m / 2), h = cell(c, r, 1), h2 = cell(c, r, 2); A[i] = 1 - t; M[i] = .5 + (h - .5) * .24 + (h2 > .93 ? -.13 : 0) + (n128[i] - .5) * .12; H[i] = t * .006 + n128[i] * .0016; },
    2: (x, y, i) => { const p = .115, f = (y % p) / p; M[i] = .5 * (f < .07 ? .62 + f * 3 : 1) + (n8[i] - .5) * .03 + (white[i] - .5) * .012; H[i] = (1 - f) * .011; if (Math.abs(x - .5 - (Math.floor(y / p / 2) % 2) * .7) < .002) M[i] *= .9; },
    3: (x, y, i) => { const p = .16, r = Math.floor(y / p), f = (y % p) / p, w = .16, xx = x + cell(0, r, 5) * w, c = Math.floor(xx / w) % 10, fx = xx % w; M[i] = (.5 + (cell(c, r, 6) - .5) * .13) * (f < .06 ? .6 : 1) * (fx < .005 ? .65 : 1) + (n128[i] - .5) * .07; H[i] = (1 - f) * .012 + (fx < .005 ? -.006 : 0); },
    4: (x, y, i) => { const p = .14, r = Math.floor(y / p), f = (y % p) / p, w = .168, xx = x + (r % 2) * w * .5 + cell(1, r, 9) * .05, c = Math.floor(xx / w) % 10, fx = xx % w, t = cell(c, r, 7), n = white[i]; M[i] = (.5 + (t - .5) * .22) * (f < .1 ? .55 : 1) * (fx < .007 && f < .95 ? .6 : 1) + (n - .5) * .16 + (n8[i] - .5) * .06; H[i] = (1 - f) * .006 + t * .003 + (fx < .007 ? -.004 : 0) + n * .0014; },
    5: (x, y, i) => { let r = 0, yy = y; while (r < 8 && yy > HS[r]) yy -= HS[r++]; const ch = HS[r], ws = q => .4 + cell(q, r, 11) * .5, s = 3.2 / (ws(0) + ws(1) + ws(2) + ws(3)); let xx = (x + cell(3, r, 4) * 2) % 3.2, c = 0; while (c < 3 && xx > ws(c) * s) xx -= ws(c++) * s; const w = ws(c) * s, e = Math.min(xx, w - xx, yy, ch - yy), t = step(.02, e - .007), rk = n32[i] * .6 + n128[i] * .4; A[i] = 1 - step(.004, e - .007); M[i] = .5 + (cell(c, r, 12) - .5) * .13 + (rk - .5) * .1; H[i] = t * .016 + rk * .015; },
    6: (x, y, i) => { const p = .2, f = (x % p) / p; H[i] = (f < .3 ? step(.12, f) : f < .5 ? 1 : 1 - step(.12, f - .5)) * .03; M[i] = .5 + (f < .06 ? -.06 : 0) + (n8[i] - .5) * .04; },
    7: (x, y, i) => { M[i] = .5 + (n8[i] - .5) * .1 + (n32[i] - .5) * .06 + (white[i] - .5) * .09; H[i] = white[i] * .0008 + n128[i] * .001; },
    8: (x, y, i) => { const ch = .2, r = Math.floor(y / ch), fy = y % ch, bw = .4, xx = x + (r % 2) * .2, c = Math.floor(xx / bw) % 4, fx = xx % bw, e = Math.min(fx, bw - fx, fy, ch - fy), t = step(.008, e - .004), rk = n128[i]; A[i] = 1 - t; M[i] = .5 + (cell(c, r, 3) - .5) * .12 + (rk - .5) * .14; H[i] = t * .007 + rk * .008; },
    9: (x, y, i) => { const f = x % .4; H[i] = f < .03 ? .03 : 0; M[i] = .5 + (f > .03 && f < .055 ? -.12 : 0) + (n8[i] - .5) * .06; },
    10: (x, y, i) => { M[i] = .5 + (n8[i] - .5) * .2 + (n32[i] - .5) * .12 + (white[i] - .5) * .14; H[i] = white[i] * .002; if (x % 2 < .03) M[i] *= .86; },
    11: (x, y, i) => { const p = .2, c = Math.floor(x / p), f = (x % p) / p, g = n128[i]; M[i] = .5 + (cell(c, 0, 8) - .5) * .12 + (g - .5) * .1 + (f < .03 || (f > .2 && f < .23) ? -.18 : 0); H[i] = (f < .2 ? .018 : 0) + g * .001; },
  };
  for (let l = 0; l < layers; l++) {
    A.fill(0); const px = TILE[l] / N, f = paint[l], s = .5 / px; for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) f((k + .5) * px, (j + .5) * px, i);
    let o = l * N * N * 4;
    for (let j = 0, i = 0; j < N; j++) { const jm = ((j + N - 1) % N) * N, jp = ((j + 1) % N) * N, j0 = j * N; for (let k = 0; k < N; k++, i++, o += 4) { const gx = (H[j0 + (k + 1) % N] - H[j0 + (k + N - 1) % N]) * s, gy = (H[jp + k] - H[jm + k]) * s, q = 1 / Math.sqrt(1 + gx * gx + gy * gy); data[o] = Math.max(0, Math.min(255, M[i] * 255)); data[o + 1] = 127.5 - gx * q * 127; data[o + 2] = 127.5 - gy * q * 127; data[o + 3] = A[i] * 255; } }
    if (pause && l % 3 === 2) await new Promise(r => setTimeout(r));
  }
  return { data, N, layers };
}
export async function wallTextures(aniso, ready) {
  const { data, N, layers } = ready || await paintWalls(true);
  const t = new THREE.DataArrayTexture(data, N, N, layers); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return once(t);
}
const HS = [.4, .3, .5, .25, .35, .45, .3, .4, .25];
