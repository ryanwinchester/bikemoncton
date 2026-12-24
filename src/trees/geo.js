// Vector queries for placement: distances to buildings, parking lots, rails and water edges, point-in-polygon, noise.
import { rng } from '../core/data.js';
export const T = { building: 1, parking: 2, rail: 4, stream: 8, water: 16 };
const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const hash2 = h2;
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; }
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1 + 3) * .3 + noise(x * 4.3 + 1, y * 4.3 + 9) * .15;
export const strHash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h >>> 0; };
export function inPoly(p, x, z) { let c = false; for (let i = 0, n = p.length, j = n - 2; i < n; j = i, i += 2) { const a = p[i + 1], b = p[j + 1]; if ((a > z) !== (b > z) && x < (p[j] - p[i]) * (z - a) / (b - a) + p[i]) c = !c; } return c; }
export function polyArea(p) { let a = 0; for (let i = 0, n = p.length, j = n - 2; i < n; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1]; return Math.abs(a) / 2; }

export function createGeo(data) {
  const m = data.meta, C = 20, nx = Math.ceil((m.x1 - m.x0) / C) + 2, nz = Math.ceil((m.z1 - m.z0) / C) + 2; let n = 0, cap = 1 << 18, E = new Float32Array(cap * 4), I = new Int32Array(cap);
  const edge = (ax, az, bx, bz, type, owner) => { if (n === cap) { cap *= 2; const e = new Float32Array(cap * 4); e.set(E); E = e; const q = new Int32Array(cap); q.set(I); I = q; } E[n * 4] = ax; E[n * 4 + 1] = az; E[n * 4 + 2] = bx; E[n * 4 + 3] = bz; I[n++] = type | owner << 5; };
  const line = (p, t, o, close) => { for (let i = 0; i < p.length - 2; i += 2) edge(p[i], p[i + 1], p[i + 2], p[i + 3], t, o); if (close) { const k = p.length - 2; edge(p[k], p[k + 1], p[0], p[1], t, o); } };
  const area = new Float32Array(data.buildings.length); data.buildings.forEach((b, i) => { area[i] = polyArea(b.p); line(b.p, T.building, i, true); });
  for (const a of data.areas) { const t = a.t; if (t.amenity === 'parking' || t.amenity === 'parking_space' || t.highway) line(a.p, T.parking, 0, true); else if (t.natural === 'water' || t.waterway === 'riverbank') line(a.p, T.water, 0, true); }
  for (const r of data.rails) if (!r.t.tunnel) line(r.p, T.rail, 0); for (const l of data.lines) if (l.t.waterway && l.t.waterway !== 'river') line(l.p, T.stream, 0);
  const cnt = new Int32Array(nx * nz + 1), cell = f => { for (let e = 0; e < n; e++) { const i0 = Math.floor((Math.min(E[e * 4], E[e * 4 + 2]) - m.x0) / C), i1 = Math.floor((Math.max(E[e * 4], E[e * 4 + 2]) - m.x0) / C), j0 = Math.floor((Math.min(E[e * 4 + 1], E[e * 4 + 3]) - m.z0) / C), j1 = Math.floor((Math.max(E[e * 4 + 1], E[e * 4 + 3]) - m.z0) / C); for (let j = Math.max(0, j0); j <= Math.min(nz - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(nx - 1, i1); i++) f(j * nx + i, e); } };
  E = E.slice(0, n * 4); I = I.slice(0, n); cell(k => cnt[k + 1]++); for (let i = 0; i < nx * nz; i++) cnt[i + 1] += cnt[i]; const L = new Int32Array(cnt[nx * nz]); { const at = cnt.slice(); cell((k, e) => { L[at[k]++] = e; }); }
  const hit = { d: 0, owner: -1, inside: false, x: 0, z: 0 };
  // nearest edge of the wanted types within r metres; hit.d = r if none
  function near(x, z, r, mask) {
    let bd = r * r, own = -1, px = 0, pz = 0; const i0 = Math.max(0, Math.floor((x - r - m.x0) / C)), i1 = Math.min(nx - 1, Math.floor((x + r - m.x0) / C)), j0 = Math.max(0, Math.floor((z - r - m.z0) / C)), j1 = Math.min(nz - 1, Math.floor((z + r - m.z0) / C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (let q = cnt[j * nx + i], qe = cnt[j * nx + i + 1]; q < qe; q++) { const e = L[q]; if (!(I[e] & mask)) continue; const o = e * 4, ax = E[o], az = E[o + 1], dx = E[o + 2] - ax, dz = E[o + 3] - az; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const X = ax + dx * t, Z = az + dz * t, d = (X - x) ** 2 + (Z - z) ** 2; if (d < bd) { bd = d; own = I[e] >> 5; px = X; pz = Z; } }
    hit.d = Math.sqrt(bd); hit.owner = own; hit.x = px; hit.z = pz; return hit;
  }
  // signed distance to buildings: 0 inside
  function building(x, z, r) { const h = near(x, z, r, T.building); if (h.owner >= 0 && inPoly(data.buildings[h.owner].p, x, z)) h.d = 0; return h; }
  // metres of clear space to the nearest carriageway edge / footway edge
  const clr = { road: 0, foot: 0, near: null, second: 0 };
  function roads(x, z, max = 14) {
    clr.road = clr.foot = clr.second = max; clr.near = null; const R = data.roads;
    for (const u of data.roadsNear(x, z)) { const r = u >> 12, i = u & 4095; const q = R[r]; if (q.tunnel) continue; const p = q.p, k = i * 2, ax = p[k], az = p[k + 1], dx = p[k + 2] - ax, dz = p[k + 3] - az; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const d = Math.hypot(ax + dx * t - x, az + dz * t - z) - q.w / 2; if (q.car || q.c === 'pedestrian') { if (d < clr.road) { if (clr.near && clr.near.name !== q.name) clr.second = Math.min(clr.second, clr.road); clr.road = d; clr.near = q; } else if (clr.near && q.name !== clr.near.name) clr.second = Math.min(clr.second, d); } else if (d < clr.foot) clr.foot = d; }
    return clr;
  }
  const aero = data.areas.filter(a => a.t.aeroway === 'aerodrome').map(a => a.p);
  return { near, building, roads, area, airport: (x, z) => aero.some(p => inPoly(p, x, z)) };
}
