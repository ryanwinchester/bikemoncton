// Riverview as the street survey saw it (docs/survey/riverview.md): Coverdale Road and the roads behind it, both river crossings, Milner Road on the Moncton bank.
// Widths, lanes, pavements, pole sides, lamps, planting, lots, and the blocks of flats the map does not have yet. Frame: riv(x, z) = nearest of these roads.
const NAMES = [['cov', /^Coverdale Road/], ['gun', /^Gunningsville Boulevard/], ['fin', /^Findlay Boulevard/], ['cau', /^Causeway Road/], ['hil', /^Hillsborough Road/], ['r114', /^Route 114/], ['pine', /^Pine Glen Road/], ['tri', /^Trites Road/], ['whi', /^Whitepine Road/], ['pwd', /^Pinewood Road/], ['buc', /^Buckingham Avenue/], ['law', /^Lawson Avenue/], ['pin', /^Pinder Road/], ['cal', /^Callowhill Road/], ['bri', /^Bridgedale Boulevard/], ['run', /^Runneymeade Road/], ['dic', /^Dickey Boulevard/], ['tur', /^Turtle Creek Road/], ['sal', /^Salisbury Road/], ['mil', /^Chemin Milner Road/]];
const EW = new Set(['cov', 'hil', 'whi', 'pwd', 'cal', 'pin', 'bri', 'sal']); // counted by x, + = south side; the others by z, + = east side
export const rivKey = n => { if (n) for (const [k, re] of NAMES) if (re.test(n)) return k; return null; };
const AREA = (x, z) => x > -9700 && x < 4500 && z > 300 && z < 5500;
const G = new Map(), SEG = [], CELL = 60, REACH = 60, q = { k: '', r: null, d: 0, x: 0, z: 0, ex: 0, ez: 0 };
// nearest road: d metres from its middle, + on the south or east side; ex/ez unit vector from the road to the point. One reused object, null beyond 60 m
export function riv(x, z, only) { const l = G.get(Math.floor(x / CELL) * 8192 + Math.floor(z / CELL)); if (!l) return null; let bd = REACH * REACH, b = null; for (const i of l) { const s = SEG[i]; if (only && s[6] !== only) continue; let t = ((x - s[0]) * s[2] + (z - s[1]) * s[3]) / s[4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const px = s[0] + s[2] * t, pz = s[1] + s[3] * t, e = (x - px) ** 2 + (z - pz) ** 2; if (e >= bd) continue; bd = e; b = s; q.x = px; q.z = pz; } if (!b) return null; const d = Math.sqrt(bd) || 1e-6; q.k = b[6]; q.r = b[5]; q.ex = (x - q.x) / d; q.ez = (z - q.z) / d; q.d = d * ((EW.has(b[6]) ? q.ez : q.ex) < 0 ? -1 : 1); return q; }
// point on road k where x (or z) = v, o metres to its south (east): [x, z, nx, nz, road]
export function rivAt(k, v, o = 0) { const a = EW.has(k) ? 0 : 1; for (const s of SEG) { if (s[6] !== k) continue; const p = s[a], r = s[a] + s[2 + a]; if (v < Math.min(p, r) || v > Math.max(p, r) || p === r) continue; const t = (v - p) / (r - p), l = Math.sqrt(s[4]); let nx = -s[3] / l, nz = s[2] / l; if ((a ? nx : nz) < 0) { nx = -nx; nz = -nz; } return [+(s[0] + s[2] * t + nx * o).toFixed(2), +(s[1] + s[3] * t + nz * o).toFixed(2), nx, nz, s[5]]; } return null; }
const size = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a) / 2; };
const strip = (k, v0, v1, o0, o1) => { const n = Math.max(1, Math.ceil(Math.abs(v1 - v0) / 16)), A = [], B = []; for (let i = 0; i <= n; i++) { const v = v0 + (v1 - v0) * i / n, a = rivAt(k, v, o0), b = rivAt(k, v, o1); if (a) { A.push(a[0], a[1]); B.unshift(b[0], b[1]); } } return [...A, ...B]; };
const line = (k, v0, v1, o) => strip(k, v0, v1, o, o).slice(0, (Math.max(1, Math.ceil(Math.abs(v1 - v0) / 16)) + 1) * 2);
const mid = r => { const n = r.p.length; return [(r.p[0] + r.p[n - 2]) / 2, (r.p[1] + r.p[n - 1]) / 2]; };

// ---------- pavements: which side the survey saw them on. Bits: 1 kerb, 2 right, 4 left of the way's direction
export function rivFlags(r, x, z, fl) { const S = r.rvs, N = 6 - S; switch (r.rv) { // S = the bit of the south or east side
  case 'cov': return x < -3245 ? fl : x < -1200 ? 7 : 1 | S;
  case 'hil': return (x < 2930 ? 1 | S : 0) | (x > 1150 && x < 2950 ? N : 0);
  case 'r114': case 'cau': return 0;
  case 'pine': return z < 2706 ? 7 : z < 3700 ? 1 | N : fl | 1;
  case 'tri': return z < 3420 ? 1 | S : fl | 1;
  case 'whi': return 7;
  case 'buc': return 1 | S;
  case 'law': return 1 | N;
  case 'cal': return 1;
  case 'mil': return z > 780 ? 7 : z > 562 || z < 440 ? 1 | N : 1;
  case 'gun': return r.bridge ? fl : z < 4420 ? 1 | (r.one ? 0 : S) : fl | 1;
  case 'fin': return /^trunk/.test(r.c) ? 0 : z < 4012 ? 1 | S : fl | 1;
  default: return fl; } }

export const RIV_LOTS = [], RIV_POLES = [], RIV_ROWS = [];
export const PARK = [-2010, 2935]; // the cenotaph
// flats finished or half finished since the map was drawn: corners round an origin, u along the front, v away from the street (to the right of u)
const F = (id, ox, oz, deg, pts, t) => { const a = deg * Math.PI / 180, ux = Math.sin(a), uz = -Math.cos(a), p = []; for (const [u, v] of pts) p.push(+(ox + ux * u - uz * v).toFixed(2), +(oz + uz * u + ux * v).toFixed(2)); return { id, p, a: 0, t: { building: 'apartments', ...t } }; };
export const NEW = [
  F(9720000, -892, 3700, 256, [[0, 0], [58, 0], [58, 19], [19, 19], [19, 52], [0, 52]], { name: 'Pine Ridge', 'building:levels': '6' }),
  F(9720001, -1070, 3906, 256, [[0, 0], [44, 0], [44, 16], [0, 16]], { 'addr:housenumber': '1032', 'addr:street': 'Cleveland Avenue', 'building:levels': '4' }),
  F(9720002, -1044, 4345, 256, [[0, 0], [50, 0], [50, 18], [18, 18], [18, 42], [0, 42]], { 'building:levels': '6' })];

export function fixRiverview(d) {
  const R = d.roads.filter(r => r.car && rivKey(r.name) && AREA(...mid(r))); if (!R.length) return; SEG.length = RIV_LOTS.length = RIV_POLES.length = RIV_ROWS.length = LAMPS.length = 0; G.clear();
  const T = (r, o) => Object.assign(r, o), tight = { mtn: 2, po: 2.35, noarm: 0 };
  for (const r of R) { const k = rivKey(r.name), [x, z] = mid(r); r.rv = k; { const n = r.p.length, dx = r.p[n - 2] - r.p[0], dz = r.p[n - 1] - r.p[1]; r.rvs = (EW.has(k) ? dx : -dz) > 0 ? 2 : 4; } if (k !== 'sal' && k !== 'dic' && k !== 'tur') r.hydrants = 1;
    if (k === 'cov') { if (x > -1200) T(r, { ...tight, l: 4, w: 14.4, dbl: 1, cycleway: undefined, nowire: 0 }); // two lanes each way along the river
      else if (x > -2010) T(r, { ...tight, l: 5, w: 17, cycleway: undefined, nowire: 1, nolamp: 1 }); // the shopping part: a turn lane between yellow lines, no wires
      else if (x > -2150) T(r, { ...tight, l: 4, w: 14.4, dbl: 1, nowire: 1, nolamp: 1 }); else if (x > -2384) T(r, { ...tight, l: 5, w: 17.4, cycleway: undefined });
      else if (x > -3246) T(r, { ...tight, l: 4, w: 16.4, sh: 1.2, wst: 'rv', cycleway: undefined, 'lanes:forward': 2, 'lanes:backward': 1, lns: [[-6.85, 0, 0], [-3.5, 1, 0], [0, 1, 0], [3.5, 0, 1], [7.1, 0, 0]] }); // one lane and a bicycle lane out of town, a turn lane, two lanes into town
      else if (x > -4300) T(r, { w: 10.4, cycleway: 'lane', boul: 1 }); else T(r, { w: r.bridge ? 9 : 8.4, boul: 1, noarm: 1 }); }
    else if (k === 'gun') { r.nowire = 1; r.nolamp = 1; if (!r.one && !r.bridge) { r.w = z < 1700 ? 14 : z < 1760 ? 13 : 11; r.l = z < 1700 ? 4 : 2; r.boul = 1; } else if (r.id === 71371972) { r.w = 14; r.l = 4; } if (r.bridge) r.boul = 1; }
    else if (k === 'fin') { r.nowire = 1; r.nolamp = 1; if (r.id === 71497155) T(r, { w: 14, sh: 3.1, wst: 'rv' }); else if (!r.one && !/^trunk/.test(r.c)) T(r, { w: 11.2, l: 3, l3: -1, 'lanes:forward': 1, 'lanes:backward': 2, boul: 1 }); }
    else if (k === 'cau') { r.nowire = 1; r.nolamp = 1; }
    else if (k === 'hil') T(r, { ...tight, w: x < -240 ? 12 : 10.4, cycleway: 'lane', boul: 1, noarm: 0 });
    else if (k === 'r114') T(r, { w: 7.6, boul: 1, noarm: 1 });
    else if (k === 'pine') { if (!r.one) T(r, { w: 9.6, boul: 1, po: 2.6 }); }
    else if (k === 'tri') T(r, { w: 10, dashy: 1, cycleway: undefined, po: 2.6 });
    else if (k === 'whi') T(r, { w: 10, boul: 1, cycleway: 'shared_lane', po: 2.6 });
    else if (k === 'pwd') { if (!r.one) T(r, { w: 10, boul: 1 }); }
    else if (k === 'buc') { T(r, { w: 10, dashy: 1, cycleway: undefined }); if (z < 2800) r.w = 11; }
    else if (k === 'law') T(r, z < 4500 ? { w: 9.6, unlined: 1 } : { w: 9.6, boul: 1 });
    else if (k === 'pin') { if (!r.one) T(r, { w: 8.4, yl: 1, boul: 1 }); }
    else if (k === 'cal') T(r, { w: 8.4, unlined: 1 });
    else if (k === 'bri') { if (!r.one) T(r, { w: 7.6, boul: 1 }); r.nowire = 1; r.nolamp = 1; }
    else if (k === 'run') { if (!r.one) T(r, { w: 8, boul: 1 }); }
    else if (k === 'mil') T(r, { w: 8.8, unlined: 1, po: 1.1 });
    else if (k === 'sal') { if (!r.one) T(r, r.l === 3 ? { w: 13.4, sh: 1.5, wst: 'rv', boul: 1 } : { w: 10, cycleway: 'lane', boul: 1 }); }
    else if (k === 'dic' || k === 'tur') { if (!r.one) T(r, { w: 8.4, boul: 1 }); }
    for (const c of ['cycleway']) if (r[c] === undefined) delete r[c];
    for (let i = 0; i < r.p.length - 2; i += 2) { const ax = r.p[i], az = r.p[i + 1], dx = r.p[i + 2] - ax, dz = r.p[i + 3] - az, l2 = dx * dx + dz * dz; if (l2 < .01) continue; const n = SEG.push([ax, az, dx, dz, l2, r, k]) - 1; for (let a = Math.floor((Math.min(ax, ax + dx) - REACH) / CELL); a <= Math.floor((Math.max(ax, ax + dx) + REACH) / CELL); a++) for (let b = Math.floor((Math.min(az, az + dz) - REACH) / CELL); b <= Math.floor((Math.max(az, az + dz) + REACH) / CELL); b++) { const c = a * 8192 + b; let l = G.get(c); if (!l) G.set(c, l = []); l.push(n); } } }

  // ---------- mapped paths: two pavements the road now draws itself go; the others keep off the wider asphalt
  const DROP = new Set([638300806, 1516577127]); d.roads = d.roads.filter(r => !DROP.has(r.id) && !(r.footway === 'sidewalk' && r.p.every((v, i) => { if (i % 2) return true; const m = riv(v, r.p[i + 1]); return m && m.k === 'mil' && Math.abs(m.d) < 13; }))); const W = new Map(d.roads.map(r => [r.id, r]));
  for (const r of d.roads) { if (r.car || r.bridge || !/^(footway|path|cycleway)$/.test(r.c) || r.footway === 'crossing' || r.footway === 'traffic_island' || !AREA(r.p[0], r.p[1])) continue; const p = r.p, n = p.length; let o = null; for (let i = 0; i < n; i += 2) { const m = riv(p[i], p[i + 1]); if (!m || m.r.one || m.r.bridge) continue; const a = Math.max(0, i - 2), b = Math.min(n - 2, i + 2), ex = p[b] - p[a], ez = p[b + 1] - p[a + 1], l = Math.hypot(ex, ez) || 1, D = Math.abs(m.d), need = m.r.w / 2 + r.w / 2 + .5; if (D < 2.4 || D >= need || Math.abs(ex * m.ex + ez * m.ez) / l > .5) continue; if (!o) o = p.slice(); o[i] = +(m.x + m.ex * need).toFixed(2); o[i + 1] = +(m.z + m.ez * need).toFixed(2); } if (o) r.p = o; }
  for (const [id, o] of [[180425985, { surface: 'asphalt', w: 3 }], [586433092, { surface: 'asphalt', w: 2.2 }], [284161336, { surface: 'fine_gravel', w: 3 }]]) { const r = W.get(id); if (r) Object.assign(r, o); }
  // lamps of the map: those of these roads are set by rivSpots() in their real shapes
  for (const p of d.points) if (p.t.highway === 'street_lamp' && AREA(p.x, p.z)) { const m = riv(p.x, p.z), D = m ? Math.abs(m.d) : 99; if (!(p.id > 6325840509 && p.id < 6325840514 || m && (m.k === 'gun' && D < 26 || (m.k === 'cov' || m.k === 'hil') && m.x > -520 && m.x < -200) || p.x > -440 && p.x < -280 && p.z > 1560 && p.z < 1800)) continue; LAMPS.push([p.x, p.z]); p.t = {}; }
  for (const p of d.points) { if (p.id === 13276454075) p.t = {}; else if (p.t.name === 'Kent Building Supplies') p.t = {}; }
  { const b = d.buildings.find(b => b.id === 180421422); if (b) b.t = { building: 'retail', 'addr:street': 'Coverdale Road', 'addr:housenumber': '535' }; } // moved to Findlay Boulevard in 2024
  const garden = d.buildings.find(b => b.id === 1427732298); if (garden) garden.t = { ...garden.t, building: 'no' }; // an open yard with tables beside the Chocolate River Station
  for (const b of NEW) d.buildings.push({ ...b, a: undefined, p: b.p.slice() });

  let id = 9720100; const put = (p, t) => { const o = { id: id++, p, a: size(p), t }; let k = d.areas.findIndex(b => b.a < o.a); if (k < 0) k = d.areas.length; d.areas.splice(k, 0, o); }, ln = (p, t) => { if (p.length > 3) d.lines.push({ id: id++, p, t }); };
  let node = -9720000, wid = 9720400; const way = (p, o) => d.roads.push({ id: wid++, c: 'footway', w: 1.8, l: 0, car: 0, p, n: Array.from({ length: p.length / 2 }, () => node--), ...o });
  // Pine Glen Road: a strip of herringbone brick between kerb and path; Trites Road: ragged gravel on the west side
  put(strip('pine', 2712, 3150, 5, 5.85), { median: 'brick' }); put(strip('pine', 3150, 3690, 5, 5.85), { median: 'brick' }); way(line('tri', 3090, 3400, -6.2), { c: 'path', w: 2.2, surface: 'gravel' });
  // crossings under amber lights (the arms are in survey_hand/riverview.py)
  for (const [k, v] of [['cov', -2615], ['hil', 40], ['hil', 1440], ['hil', 1735], ['hil', 2620], ['pine', 2510], ['pine', 2660], ['pine', 3020]]) { const a = rivAt(k, v); if (!a) continue; const p = a[4].p; let s = 0, b = 1e9, at = 0; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz), t = Math.max(0, Math.min(1, ((a[0] - p[i]) * dx + (a[1] - p[i + 1]) * dz) / l / l)), q = Math.hypot(p[i] + dx * t - a[0], p[i + 1] + dz * t - a[1]); if (q < b) { b = q; at = s + l * t; } s += l; } a[4].zebra = [...(a[4].zebra || []), at]; }
  // concrete islands at the big crossings
  const isle = (k, a, b, o, w) => put(strip(k, a, b, o - w / 2, o + w / 2), { median: 'concrete' }); isle('fin', 3906, 3918, 1.87, 1.3); isle('pin', -1430, -1372, 0, 1.6);
  // chain-link fences along the bare part of Findlay Boulevard
  for (const s of [-1, 1]) for (const [a, b] of [[3116, 3760]]) ln(line('fin', a, b, s * 11.5), { barrier: 'fence', fence_type: 'chain_link', height: '1.8' });
  // rails: south side of the boulevard, over the brook on Hillsborough Road, the bend of Route 114, both sides of the bank on Milner Road
  const rail = (k, a, b, o) => ln(line(k, a, b, o), { barrier: 'guard_rail' }); rail('gun', 3000, 3040, 9); rail('hil', 2952, 3098, 6.6); rail('hil', 2952, 3098, -6.6); rail('r114', 3850, 3950, 5.4); rail('mil', 446, 500, 7.4); rail('mil', 446, 500, -7.4); rail('mil', 512, 556, 7.4); rail('mil', 512, 556, -7.4);

  // ---------- Town Hall, Caseley Park and the bank with the letters
  const [cx, cz] = PARK, ring = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; ring.push(+(cx + 4 + Math.cos(a) * 7).toFixed(2), +(cz + Math.sin(a) * 7).toFixed(2)); } put(ring, { highway: 'pedestrian', surface: 'paving_stones' });
  if (garden) put(garden.p.slice(), { highway: 'pedestrian', surface: 'paving_stones' });
  for (const i of [330369182, 330369185, 330369186, 330369187]) { const r = W.get(i); if (r) r.surface = 'fine_gravel'; } // Caseley Park
  // the new Kent and the recreation complex: car parks the map does not have yet, the second with its drive and aisles
  put(KENT_LOT.slice(), { amenity: 'parking', parking: 'surface', surface: 'asphalt', access: 'customers' }); put(COMPLEX_LOT.slice(), { amenity: 'parking', parking: 'surface', surface: 'asphalt' });
  { const drive = (p, o) => d.roads.push({ id: wid++, c: 'service', w: 6, l: 2, car: 1, p, n: Array.from({ length: p.length / 2 }, () => node--), ...o }); drive([1253.8, 2684, 1272, 2688, 1290, 2692, 1388, 2694], { service: 'driveway' }); for (const x of [1306, 1340, 1374]) drive([x, 2703, x - 1, 2750], { service: 'parking_aisle' }); for (const i of [1424799884, 1424799886]) { const r = W.get(i); if (r) r.service = 'driveway'; } }
  // ---------- forecourts the pictures show and the map lacks
  for (const p of FORE) RIV_LOTS.push(p);
  // low second row of poles with the lamps, opposite the main line
  const near = d.roads.filter(r => r.car && AREA(r.p[0], r.p[1])), close = (p, x, z, m) => { for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l2 = dx * dx + dz * dz || 1; let t = ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; if (Math.hypot(p[i] + dx * t - x, p[i + 1] + dz * t - z) < m) return true; } return false; };
  for (const [k, a, b, st, s, o] of [['cov', -2690, -2170, 42, -1, 2.4], ['cov', -830, 40, 46, -1, 2.6], ['pine', 2230, 3700, 44, 1, 3.4], ['hil', 1880, 2900, 50, 1, 2.6], ['r114', 3000, 5240, 52, -1, 3]]) for (let v = a; v < b; v += st) { const m = rivAt(k, v); if (!m) continue; const p = rivAt(k, v, s * (m[4].w / 2 + o)); if (!near.some(r => r !== m[4] && close(r.p, p[0], p[1], r.w / 2 + 1.7))) RIV_POLES.push([p[0], p[1], ...(EW.has(k) ? [m[3], -m[2]] : [-m[3], m[2]])]); }
  for (const f of TREES) { const t = f(); if (t) RIV_ROWS.push(t); }
}
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
const KENT_LOT = [-1309, 4461, -1258, 4449, -1236, 4530, -1240, 4546, -1280, 4557, -1291, 4540], COMPLEX_LOT = [1284, 2666, 1396, 2668, 1394, 2756, 1282, 2752], CLEAR = [[1262, 2645, 1500, 2648, 1500, 2775, 1262, 2772], [-968, 3728, -872, 3702, -884, 3636, -940, 3636], [-1125, 3930, -1060, 3916, -1064, 3880, -1128, 3890], [-1110, 4370, -1030, 4352, -1040, 4290, -1090, 4290]]; // wood cut for the new buildings
export function fixRiverviewGround(d) { const m = d.meta, lm = m.landcover, C = lm.classes, G2 = d.landcoverGrid, lots = [KENT_LOT, COMPLEX_LOT]; for (const p of [...CLEAR, KENT_LOT]) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); } for (let j = Math.floor((z0 - m.z0) / lm.step); j <= (z1 - m.z0) / lm.step; j++) for (let i = Math.floor((x0 - m.x0) / lm.step); i <= (x1 - m.x0) / lm.step; i++) { const x = m.x0 + (i + .5) * lm.step, z = m.z0 + (j + .5) * lm.step, k = j * lm.nx + i; if (!inside(p, x, z) || G2[k] === C.road || G2[k] === C.building) continue; G2[k] = lots.some(l => inside(l, x, z)) ? C.paved : C.pitch; } } }
const LAMPS = [], FORE = [ // asphalt in front of shops, from the kerb to the wall
  [-1452, 2316, -1433, 2303.5, -1423, 2318.5, -1434, 2326, -1449, 2339.5, -1462, 2331], [-1424, 2298, -1402, 2284, -1398.5, 2306, -1411.5, 2314.5, -1424, 2323], [-1470, 2370.5, -1452, 2357, -1443, 2340, -1461, 2328, -1489, 2347]];

// ---------- poles: compass side of the main line, or null where the usual guess may stand
export const rivPoles = (name, x, z) => { const k = rivKey(name); if (!k || !AREA(x, z)) return null; return k === 'cov' ? [.4, 1] : k === 'hil' ? (x > 1850 ? [.5, -1] : [.4, 1]) : k === 'r114' ? [1, -.4] : k === 'pine' || k === 'buc' ? [-1, 0] : k === 'tri' || k === 'law' || k === 'mil' ? [1, 0] : k === 'whi' ? (x < -1560 ? [0, -1] : [0, 1]) : k === 'pin' ? [0, 1] : k === 'cal' ? (x < -2720 ? [0, 1] : [0, -1]) : null; };

// ---------- planting
const FREE = [[-1560, 2370, 46], [-1437, 2340, 34], [-1410, 2325, 22], [-2023, 2868, 26], [-2030, 2848, 30], [-1796, 2480, 30], [-1100, 2140, 28], [-1330, 2186, 14], [-1240, 2170, 14], [-2045, 2905, 44], [-425, 1722, 30], [-400, 1735, 26], [-370, 1690, 40], [-3125, 2690, 34], [-3090, 2700, 30], [-905, 3900, 40], [-1385, 2202, 12]];
const OPEN = { cov: .3, gun: .12, fin: .25, cau: 0, hil: .45, r114: .8, pine: .5, tri: .5, whi: .7, pwd: .5, buc: .9, law: 1, pin: .4, cal: .7, bri: .6, run: .5, mil: 1 };
export function rivShare(x, z) { if (!AREA(x, z)) return 1; for (const f of FREE) if ((x - f[0]) ** 2 + (z - f[1]) ** 2 < f[2] * f[2]) return 0; const m = riv(x, z); if (!m) return 1; const D = Math.abs(m.d), k = m.k, e = m.r.w / 2; if (k === 'gun') { if (m.r.bridge) return 0; return D < e + 17 ? 0 : 1; } // mown verges, then the wood: the view down the hill stays free
  if (k === 'fin' && m.z > 3050) return D < e + (m.z < 3780 ? 5 : m.d < 0 ? 16 : 7) ? 0 : 1; if (k === 'cov' && m.x < -3245) return 1; if (k === 'cov' && m.x > -1000 && m.x < -650 && m.d > 0) return D < e + 8 ? 0 : 1; if (D > 34) return 1; return OPEN[k] ?? 1; }
export const rivMown = (x, z) => { if (!AREA(x, z)) return false; if (x > -2150 && x < -1940 && z > 2800 && z < 3060 || x > -1350 && x < -1225 && z > 4430 && z < 4570) return true; const m = riv(x, z); if (!m) return false; const D = Math.abs(m.d), k = m.k; if (k === 'gun') return D < 26; if (k === 'fin') return D < 24; if (k === 'cau' || k === 'sal' || k === 'bri') return D < 9; if (k === 'r114' || k === 'tur' || k === 'dic') return D < 5; if (k === 'cov' && m.x < -3245) return D < 14; return D < 30; };
const t1 = (x, z, n, s) => [x, z, x, z + .1, 1, n, s], tr = (k, v, o, n, s) => () => { const a = rivAt(k, v, o); return a && t1(a[0], a[1], n, s); }, run = (k, a, b, st, o, K, s = .9) => { const L = []; let i = 0; for (let v = a; b > a ? v < b : v > b; v += b > a ? st : -st, i++) L.push(tr(k, v, o, K[i % K.length], s * (.88 + i * 7 % 5 * .06))); return L; };
const TREES = [
  // Coverdale Road: pines and spruces by the river, maples in the lawns of the shops, the row on the bank before the mall
  ...run('cov', -1190, -1010, 11, -15, ['pine', 'whitespruce', 'pine'], .9), ...run('cov', -940, -640, 13, -16, ['pine', 'pine', 'whitespruce'], .95), ...run('cov', -600, -500, 14, -17, ['whitespruce', 'pine'], .85), ...run('cov', -1920, -1830, 16, 15, ['norway', 'silver'], .9), ...run('cov', -1800, -1590, 24, 14.5, ['norway'], .7), ...run('cov', -1850, -1745, 14, -17, ['norway', 'silver', 'whitespruce'], 1), ...run('cov', -1720, -1600, 26, -15, ['norway'], .72), ...run('cov', -1330, -1250, 15, -30, ['whitespruce', 'norway'], .85),
  ...run('cov', -3170, -3015, 11, 17, ['norway', 'redmaple', 'norway'], .62), ...run('cov', -2590, -2505, 12, 17, ['norway'], .95), ...run('cov', -2160, -2140, 9, 16, ['elm'], 1.15), tr('cov', -1374, 13, 'norway', .8), tr('cov', -1490, 26, 'pine', 1.1), tr('cov', -1481, 28, 'pine', 1.05), tr('cov', -2738, -24, 'whitespruce', .9),
  // Pine Glen Road and Findlay Boulevard: young maples between kerb and path; poplars
  ...run('fin', 3960, 4470, 26, -10.5, ['young', 'norway'], .55), ...run('pine', 3585, 3640, 9, 17, ['aspen'], 1), tr('pine', 2310, -14, 'crab', 1), tr('pine', 2322, -14.5, 'crab', .9), tr('pine', 2334, -14, 'crab', .95), ...run('pine', 2960, 3010, 14, -13, ['silver'], 1.1),
  // very big maples: Buckingham, Lawson and Milner, Route 114 below the hill
  ...run('buc', 2960, 3920, 27, 9.6, ['norway', 'silver', 'norway'], 1.2), ...run('buc', 2975, 3920, 31, -9.8, ['silver', 'norway'], 1.15), ...run('law', 3970, 4880, 14, 8.6, ['norway', 'silver', 'norway'], 1), ...run('law', 3976, 4880, 14, -9.6, ['silver', 'norway'], 1), ...run('mil', 800, 1400, 17, 5.4, ['norway', 'silver'], 1), ...run('mil', 808, 1400, 19, -5.4, ['silver', 'norway'], 1), ...run('r114', 3600, 3880, 24, 9, ['silver', 'norway'], 1.3), ...run('whi', -2080, -1940, 22, -11, ['norway', 'silver'], 1.15),
  ...run('tri', 3140, 3232, 9, -14, ['whitespruce'], 1.1), ...run('hil', 480, 512, 8, -20, ['whitespruce'], 1.15), ...run('hil', -330, -110, 22, -19, ['whitespruce', 'bluespruce'], .8), tr('hil', 2392, 17, 'silver', 1.35),
  () => t1(-2039, 2862, 'whitespruce', .8), () => t1(-2007, 2874, 'whitespruce', .85), () => t1(-2041, 2856, 'whitespruce', .65), () => t1(-2003, 2868, 'whitespruce', .6),
  ...[[-412, 1733], [-408, 1738], [-400, 1737], [-393, 1735], [-415, 1741], [-405, 1745], [-396, 1743], [-388, 1741], [-419, 1735], [-410, 1750], [-398, 1751], [-388, 1749]].map(([x, z], i) => () => t1(x, z, 'yew', 1.5 + i % 3 * .3)), ...[[-2071.5, 2883.5, .62], [-2076.5, 2912.5, .62]].map(([x, z, k]) => () => t1(x, z, 'cedar', k)),
  ...[[-2030, 2951], [-1986, 2945], [-1972, 2967], [-2005, 3007], [-1980, 3010], [-2030, 2975], [-1960, 2990], [-1945, 3005], [-2036, 3012], [-1992, 3030]].map(([x, z], i) => () => t1(x, z, i % 3 ? 'norway' : 'redmaple', .9 + i % 4 * .08)), ...[[-2008, 2966], [-2013, 2965], [-1998, 2985], [-2003, 2987]].map(([x, z]) => () => t1(x, z, 'cedar', 1.15)), ...[[-6742, 4668], [-6740, 4680], [-6745, 4660]].map(([x, z]) => () => t1(x, z, 'norway', 1.25))];

// ---------- lamps and small things; shapes in core/riverview-things.js
export function rivSpots() { const o = [], on = (k, v, d, n, opt) => { const p = rivAt(k, v); if (!p) return; const s = Math.sign(d), e = p[4].w / 2 + Math.abs(d); o.push([+(p[0] + p[2] * s * e).toFixed(2), +(p[1] + p[3] * s * e).toFixed(2), n, Math.atan2(-p[2] * s, -p[3] * s), opt]); };
  for (let x = -1945; x < -1240; x += 37) { on('cov', x, 3.4, 'rvtown'); on('cov', x + 18, -3.4, 'rvtown'); } for (let x = -3225; x < -2695; x += 38) { on('cov', x, 3.4, 'rvhook'); on('cov', x + 19, -3.4, 'rvhook'); } for (const z of [3084, 3118, 3152]) on('tri', z, 3.6, 'rvhook');
  let bl = 0; for (const [x, z] of LAMPS.sort((a, b) => a[1] - b[1])) { if (x < -1900) { o.push([x, z, 'rvmast', 0]); continue; } const m = riv(x, z); if (!m) continue; o.push([x, z, m.r.bridge ? (bl++ % 2 ? 'rvlow' : 'rvone') : m.k === 'gun' && z > 1775 && !(z > 2930 && z < 3000) && z < 4040 ? 'rvtwo' : 'rvone', Math.atan2(-m.ex, -m.ez), m.r.bridge ? { any: 1 } : { road: .3 }]); }
  for (let z = 4110; z < 4420; z += 47) on('gun', z, -7, 'rvtwo'); for (let x = -940; x > -1290; x -= 47) { const p = rivAt('gun', 4500); void p; }
  for (let z = 3860; z < 4590; z += 45) on('fin', z, 3.4, 'rvone');
  for (let z = 1720; z < 2170; z += 46) { on('cau', z, 2.4, 'steel'); on('cau', z + 23, -2.4, 'steel'); }
  for (let i = 0; i < 12; i++) { const u = (i % 4) * 5.6 + 4.5, v = (i / 4 | 0) * 5.2 + 4; o.push([+(-1594.5 + u * .8 + v * .3).toFixed(2), +(2345 + v * .95 - u * .02 + (i % 4) * 1.2).toFixed(2), 'picnic', i * .4, { any: 1 }]); } for (const [x, z] of [[-1998.4, 2933.2], [-1998.8, 2939.4]]) o.push([x, z, 'flagpole', 0, { any: 1, flag: z < 2936 ? 'flagca' : 'flagbl' }]); for (const [x, z, a] of [[-1996, 2972, 1], [-2002, 2996, 2], [-1986, 2990, 4], [-1976, 2953, 0]]) o.push([x, z, 'bench', a, { any: 1 }]);
  // beds: along the street wall of the Chocolate River Station, before the capitals, at the white church, Dairy Queen's roses, juniper round the fire station's sign
  const bed = (x, z, deg, n, len, kind = 'flowers', st = 4.5) => { const a = deg * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * st; o.push([+(x + nz * u).toFixed(2), +(z - nx * u).toFixed(2), kind, Math.atan2(nx, nz), { any: 1 }]); } }; bed(-1557.8, 2376.4, 143, 5, 0); bed(-2022.4, 2865.8, 17, 4, 0); bed(-6757.8, 4663.5, 345, 1, 0); bed(-6766.2, 4665.8, 345, 1, 0); bed(-1107.4, 2135.6, 347, 3, 0); bed(-928.4, 3927, 167, 3, 0, 'juniper', 1.8); bed(-2069, 2884, 20, 2, 0, 'juniper', 3);
  for (const [k, ...V] of [['cov', -1300, -1475, -1620, -1770, -2300, -2440, -2600, -2760, -2920, -3110, -620, -900, -1080], ['hil', 100, 420, 760, 1080, 1400, 1700, 2050, 2400, 2750], ['pine', 2300, 2620, 2940, 3260, 3560], ['buc', 2900, 3200, 3500, 3800], ['whi', -2700, -2300, -2000, -1300, -1000], ['tri', 3180, 3390, 3700]]) for (const v of V) on(k, v, k === 'pine' || k === 'whi' ? -2.4 : 2.4, 'hydrantr');
  return o; }
