// Decides what grows where. Everything is a pure function of place: chunk (a,b) always yields the same plants.
import { rng } from '../core/data.js';
import { SPECIES } from './species.js';
import { VARIANTS, CLUMP, STRIDE } from './flora.js';
import { createCity } from './city.js';
import { T, fbm, noise, hash2, strHash, inPoly } from './geo.js';
import { createDepth, canopyCells, STAND, HEM } from './forest.js';
import { eastBand, thicket, grove, STAKED, SPRUCES } from '../core/hildegard.js';
import { treeShare as share0 } from '../core/elmwood.js'; import { lewShare } from '../core/lewisville.js'; import { milShare } from '../core/millennium.js'; import { chpShare } from '../core/champlain.js'; import { mplShare } from '../core/mapleton.js'; import { vhShare } from '../core/vaughan.js'; import { qcShare } from '../core/queen.js'; import { shedShare } from '../core/shediac.js'; import { kilShare } from '../core/killam.js'; import { twinShare } from '../core/twinoaks.js'; import { camShare } from '../core/campus.js'; import { cenShare, CEN_ROWS } from '../core/central.js'; import { rivShare, RIV_ROWS } from '../core/riverview.js'; import { dieShare, DIE_ROWS } from '../core/dieppe.js'; import { westShare } from '../core/west.js'; import { vicShare, VIC_TREES } from '../core/victoria.js'; import { wharfShare, WHF_ROWS } from '../core/wharf.js'; import { zooShare, ZOO_ROWS } from '../core/zoo.js'; import { cenShare as cenPark, cenConif, cenTrail, CENT_ROWS } from '../core/centennial-things.js'; import { rfShare, rfTrail, RF_ROWS } from '../core/riverfront-map.js'; import { rvpShare, RVP_ROWS } from '../core/riverview-park-map.js'; import { wgShare, wgTree, wgConif, wgPlants, wgLow, wgIn } from '../core/wintergreen-things.js'; import { irShare, irConif, irPlants, irTree, irHems, irLow, irIn, irRoof, irFloor } from '../core/irishtown-woods.js'; const treeShare = (x, z) => Math.min(irShare(x, z), rvpShare(x, z), wgShare(x, z), vicShare(x, z), cenPark(x, z), rfShare(x, z), dieShare(x, z), rivShare(x, z), wharfShare(x, z), zooShare(x, z), cenShare(x, z), share0(x, z), lewShare(x, z), milShare(x, z) ?? 1, chpShare(x, z), mplShare(x, z), vhShare(x, z), qcShare(x, z), shedShare(x, z), kilShare(x, z), twinShare(x, z), camShare(x, z), westShare(x, z)); // Elmwood Drive, St. George Street and Mountain Road
import { MTREES, mapleFront } from '../core/maplehurst.js';
import { amiensLawn } from '../core/survey-roads.js';
import { planLife } from './mainlife.js';
import { PARK, HILL, CEMETERY, RYAN, hillRoad, ROWS } from './survey.js';

export const CHUNK = 256;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
export class Items { constructor() { this.a = []; } push(x, y, z, s, yaw, vr, tint, ls, rank = 0, shade = 1) { this.a.push(x, y, z, s, yaw, vr, tint[0], tint[1], tint[2], ls, rank, shade); } done() { return new Float32Array(this.a); } }
export function pick(r, list) { let t = 0; for (let i = 1; i < list.length; i += 2) t += list[i]; t *= r(); for (let i = 0; i < list.length; i += 2) if ((t -= list[i + 1]) <= 0) return list[i]; return list[0]; }
const variant = (r, s) => s.first + ((r() * s.n) | 0);
function tint(r, s, name) { const b = .74 + r() * .5, w = (r() - .5) * .3, c = s.tint; if (name === 'crimson') return [.6 * b, .19 * b, 1.7 * b]; return [c[0] * b * (1 + w), c[1] * b, c[2] * b * (1 - w * .6)]; }

export function createPlacement(ctx, geo) {
  const { data } = ctx, LC = data.LC, lcAt = data.landcoverAt, terr = ctx.terrain, ground = (x, z) => terr.groundAt(x, z);
  // how old a neighbourhood is: 1 = streets laid out before the war, 0 = built last year
  const centres = [[-500, -650, 1500, 3000], [900, 1500, 500, 1800], [1500, -1000, 500, 2200], [-900, 1900, 600, 2300], [2900, 300, 300, 2300]];
  const age = (x, z, road) => { let a = .12; for (const [cx, cz, r0, r1] of centres) { const d = Math.hypot(x - cx, z - cz); a = Math.max(a, 1 - clamp((d - r0) / (r1 - r0), 0, 1)); } a = a * .8 + .16 * noise(x / 420, z / 420); const n = road && road.name; if (n) a += /Court|Crescent|Cres|Lane|Terrace|Circle/.test(n) ? -.18 : /Street|Avenue|Rue/.test(n) ? .1 : 0; return clamp(a, .02, 1); };
  const parks = data.areas.filter(a => a.t.name && a.id !== 97789854 /* planted tree by tree, core/victoria.js */ && /Victoria Park/.test(a.t.name)).map(a => a.p), golf = data.areas.filter(a => a.t.leisure === 'golf_course').map(a => a.p);
  const hand = [...MTREES, ...STAKED, ...SPRUCES], city = createCity(data.cityTrees, CHUNK, (x, z) => x > -1010 && x < -770 && z > -700 && z < -330 || x > -8850 && x < -7950 && z > -5950 && z < -5000 || HILL(x, z) && hillRoad(x, z) < 45 || irIn(x, z) || hand.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 49));
  const key = (x, z) => Math.floor(x / CHUNK) + ',' + Math.floor(z / CHUNK), mapped = new Map(), addM = o => { const k = key(o.x, o.z); let l = mapped.get(k); if (!l) mapped.set(k, l = []); l.push(o); };
  for (const p of data.points) if (p.t.natural === 'tree') addM({ x: p.x, z: p.z, t: p.t, id: p.id });
  for (const l of data.lines) if (l.t.natural === 'tree_row') { let left = 3; for (let i = 0; i < l.p.length - 2; i += 2) { const ax = l.p[i], az = l.p[i + 1], L = Math.hypot(l.p[i + 2] - ax, l.p[i + 3] - az); while (left < L) { addM({ x: ax + (l.p[i + 2] - ax) * left / L, z: az + (l.p[i + 3] - az) * left / L, t: l.t, id: l.id + (left | 0) }); left += 7; } left -= L; } }
  const conif = (x, z) => irConif(x, z) ?? cenConif(x, z) ?? wgConif(x, z) ?? (HILL(x, z) && hillRoad(x, z) < 45 ? .02 : clamp((fbm(x / 420 + 40, z / 420 - 12) - .28) * 2.1, .06, .94));
  const OLD = [['elm', 'norway', 'silver'], ['norway', 'linden', 'sugar'], ['silver', 'norway', 'elm'], ['linden', 'elm', 'redmaple'], ['sugar', 'elm', 'norway']], MID = [['norway', 'linden', 'redmaple'], ['linden', 'ash', 'norway'], ['redmaple', 'norway', 'birch'], ['ash', 'redmaple', 'silver']], NEW = [['young', 'young', 'redmaple'], ['young', 'linden', 'crab'], ['young', 'redmaple', 'birch']];

  const depthOf = createDepth(data), groundF = terr.groundFast || data.demAt, groundY = (x, z) => { const y = groundF(x, z); return x > 628 && x < 948 && z < -5692 && z > -6260 ? Math.min(y, irFloor(x, z), irFloor(x + 4, z), irFloor(x - 4, z), irFloor(x, z + 4), irFloor(x, z - 4)) : y; }, mixOf = c => c > .66 ? 'conifer' : c > .33 ? 'mixed' : 'leafy';
  // ground test shared by all planted trees. Returns false or fills `spot` with the space available.
  const spot = { b: 0, road: 0, foot: 0, owner: -1, near: null, second: 0, y: 0 };
  const BAD = { road: 1, sidewalk: 1, path: 1, gravel: 1, water: 1, mud: 1, sand: 0 };
  function free(x, z, { road = 1.4, foot = .9, wall = 2, park = 1.2, max = 14 } = {}) {
    const c = lcAt(x, z); if (c === LC.road || c === LC.building || c === LC.water || c === LC.paved || c === LC.pitch || c === LC.rail || c === LC.path) return false;
    const q = geo.roads(x, z); if (q.road < road || q.foot < foot) return false; const h = geo.building(x, z, max); if (h.d < wall) return false; spot.b = h.d; spot.owner = h.owner;
    if (geo.near(x, z, park, T.parking).d < park || geo.near(x, z, 4.5, T.rail).d < 4.5 || geo.near(x, z, 1.6, T.stream | T.water).d < 1.6) return false;
    const g = ground(x, z); if (BAD[g.type]) return false; spot.y = g.y; spot.road = q.road; spot.foot = q.foot; spot.near = q.near; spot.second = q.second; return true;
  }
  // trunks need their whole root flare on soft ground
  const soft = (x, z, d) => { for (let k = 0; k < 4; k++) if (BAD[ground(x + (k < 2 ? d : -d), z + (k & 1 ? d : -d)).type]) return false; return true; };

  function* chunk(cx, cz) {
    const x0 = cx * CHUNK, z0 = cz * CHUNK, r = rng(cx * 73856093 ^ cz * 19349663), out = new Items(), trunks = [], G = 8, gn = CHUNK / G, grid = new Map(); let ops = 0, thin = false;
    const inside = (x, z) => x >= x0 && z >= z0 && x < x0 + CHUNK && z < z0 + CHUNK;
    const clear = (x, z, d) => { const i0 = Math.floor((x - x0 - d) / G), i1 = Math.floor((x - x0 + d) / G), j0 = Math.floor((z - z0 - d) / G), j1 = Math.floor((z - z0 + d) / G); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const l = grid.get(j * gn + i); if (l) for (const t of l) if (Math.hypot(t[0] - x, t[1] - z) < d * .5 + t[2]) return false; } return true; };
    const taken = (x, z, d) => { const i0 = Math.floor((x - x0 - d) / G), i1 = Math.floor((x - x0 + d) / G), j0 = Math.floor((z - z0 - d) / G), j1 = Math.floor((z - z0 + d) / G); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const t of grid.get(j * gn + i) || []) if (Math.hypot(t[0] - x, t[1] - z) < d) return true; return false; };
    const plant = (x, z, name, s, ls = 1, rank = 0, shade = 1, y = ground(x, z).y, Y, TN) => { const lx = x + 8499, lz = z + 5311; if (lx * lx + lz * lz < 260 && lz - lx > -3) return; /* nothing grows in front of the Magnetic Hill letters */ const crim = name === 'crimson', S = SPECIES[crim ? 'norway' : name], v = variant(r, S); const yr = r() * 6.283, yaw = Y ?? yr, tr0 = tint(r, S, name), tn = TN ? [S.tint[0] * TN[0], S.tint[1] * TN[1], S.tint[2] * TN[2]] : tr0; if (thin && hash2(x * 3.1, z * 2.7) > treeShare(x, z)) return; /* Mountain Road has few trees */ out.push(x, y - .06, z, s, yaw, v, tn, ls * (S.low ? .55 : 1), rank, shade); const tr = Math.max(.12, S.dbh * .55 * s), R = S.R * s; trunks.push(x, z, tr, y); const k = Math.floor((z - z0) / G) * gn + Math.floor((x - x0) / G); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push([x, z, R * .5]); };
    // 1. mapped trees and rows
    for (let o of mapped.get(cx + ',' + cz) || []) {
      if (city.count(o.x, o.z, 5)) continue; // the City knows this tree better
      if (BAD[ground(o.x, o.z).type]) for (let k = 0; k < 24; k++) { const a = k * .7854, d = .9 * (1 + (k >> 3)), X = o.x + Math.cos(a) * d, Z = o.z + Math.sin(a) * d; if (!BAD[ground(X, Z).type] && geo.building(X, Z, 1).d > .5) { o = { ...o, x: X, z: Z }; break; } }
      const c = lcAt(o.x, o.z), rq = geo.roads(o.x, o.z); if (rq.road < .3 || treeShare(o.x, o.z) === 0 || c === LC.building && geo.building(o.x, o.z, 4).d < .8) continue; const h = geo.building(o.x, o.z, 12), a = age(o.x, o.z), lt = o.t.leaf_type, plaza = rq.foot < 1.6 || rq.road < 3 || c === LC.paved || h.d < 5;
      let n = lt === 'needleleaved' ? pick(r, ['bluespruce', 3, 'whitespruce', 4, 'pine', 2, 'cedar', 1]) : c === LC.wood ? pick(r, ['wmaple', 2, 'redmaple', 2, 'wbirch', 1]) : plaza ? pick(r, ['linden', 4, 'redmaple', 3, 'norway', 2, 'crab', 1, 'ash', 1]) : pick(r, ['norway', 3, 'redmaple', 3, 'linden', 2, 'birch', 2, 'sugar', 1, 'oak', 1, lt ? 'crab' : 'whitespruce', 1]);
      let s = plaza ? .55 + r() * .25 : .72 + r() * .35; const S = SPECIES[n]; s = clamp(s, .25, Math.max(.3, (h.d + 1.2) / S.R)); plant(o.x, o.z, n, s); if (++ops % 20 === 0) yield;
    }
    for (const [ax, az, bx, bz, st, n, sc] of [...ROWS, ...CEN_ROWS, ...RIV_ROWS, ...CENT_ROWS, ...WHF_ROWS, ...ZOO_ROWS, ...DIE_ROWS, ...RF_ROWS, ...RVP_ROWS]) { const l = Math.hypot(bx - ax, bz - az); for (let t = 0; t <= l; t += st) { const x = ax + (bx - ax) * t / l, z = az + (bz - az) * t / l; if (inside(x, z) && geo.roads(x, z).road > 1.2 && geo.building(x, z, 3).d > 1.5) plant(x, z, n === 'poplar' && !SPECIES.poplar ? 'wbirch' : n, sc * (.9 + r() * .2)); } }
    if (x0 < -760 && x0 > -1290 && z0 < -330 && z0 > -970) for (const [x, z, n, s, yaw, tn, ls] of VIC_TREES) if (inside(x, z)) { plant(x, z, n, s, ls, 0, 1, undefined, yaw, tn); if (++ops % 40 === 0) yield; } // Victoria Park
    if (x0 < -6400 && x0 > -7424 && z0 < -3200 && z0 > -4352) for (const [x, z, n, s] of MTREES) if (inside(x, z) && geo.roads(x, z).road > 1.7 && geo.roads(x, z).foot > .9 && !BAD[ground(x, z).type]) { const b = geo.building(x, z, 6).d, R = SPECIES[n].R; if (b > .55) plant(x, z, n, Math.min(s, Math.max(s * .72, (b + 1.4) / R))); } // Maplehurst Drive
    for (const [x, z, n, s, out] of planLife(data, terr.main)?.trees || []) if (inside(x, z) && !(out && ctx.quality === 'low' && (x * 7 & 1))) plant(x, z, n, s, .8); // Main Street's trees in their grates
    for (const [x, z, n, s, ls, tn] of wgPlants(x0, z0, CHUNK)) { plant(x, z, n, s, ls, 0, 1, undefined, undefined, tn); if (++ops % 40 === 0) yield; } // Wintergreen Drive
    { const own = irPlants(x0, z0, CHUNK); let i = 0; for (const [x, z, n, s, rank, yaw, e] of own) { if (++i % 60 === 0) yield; const g = ground(x, z); if (BAD[g.type] && g.type !== 'mud' || geo.building(x, z, 3).d < 1.6) continue; plant(x, z, n, s, e ? .62 : .46, rank, .85, g.y, yaw); } } // Irishtown Nature Park: surveyed trees
    // the City's own list: true kind and size. Trees planted by hand above come first
    for (const [x1, z1, n, h] of city.at(cx, cz)) { if (++ops % 24 === 0) yield; let x = x1, z = z1; if (taken(x, z, 2.6)) continue; const ok = () => !BAD[ground(x, z).type] && geo.building(x, z, 1.2).d > .7; if (!ok()) { let hit = false; for (let k = 0; k < 24 && !hit; k++) { const a = k * .7854, d = .8 * (1 + (k >> 3)); x = x1 + Math.cos(a) * d; z = z1 + Math.sin(a) * d; hit = ok(); } if (!hit) continue; }
      const S = SPECIES[n === 'crimson' ? 'norway' : n], b = geo.building(x, z, 9).d; plant(x, z, n, clamp(h / S.h * (.94 + r() * .12), .26, Math.max(.42, (b + 1.6) / S.R))); }
    // 2. Victoria Park and its like: big old trees in loose lines
    for (const p of parks) { let hit = 0; for (let i = 0; i < p.length; i += 2) if (inside(p[i], p[i + 1])) hit = 1; if (!hit && !inPoly(p, x0 + 128, z0 + 128)) continue; for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) { const x = x0 + (i + .2 + r() * .6) * 9.85, z = z0 + (j + .2 + r() * .6) * 9.85; if (!inPoly(p, x, z) || r() < .22) continue; if (!free(x, z, { road: 1.5, foot: 1.3 }) || !clear(x, z, 6.5)) continue; const n = pick(r, ['elm', 5, 'norway', 4, 'linden', 3, 'sugar', 3, 'silver', 1, 'oak', 2, 'whitespruce', .8, 'crimson', .6, 'birch', .6]); plant(x, z, n, .92 + r() * .28, 1.15); } yield; }
    // 3. street trees, a consistent mix per street
    thin = true;
    const seen = new Set(), streets = []; for (let i = 25; i < CHUNK + 26; i += 50) for (let j = 25; j < CHUNK + 26; j += 50) for (const u of data.roadsNear(x0 + i, z0 + j)) { const ri = u >> 12; if (!seen.has(ri)) { seen.add(ri); const q = data.roads[ri]; if (q.car && /^(residential|tertiary|secondary|primary|unclassified|living_street)$/.test(q.c) && !q.bridge && !q.tunnel) streets.push(q); } }
    streets.sort((a, b) => a.id - b.id);
    for (const q of streets) {
      const hs = strHash(q.name || String(q.id)), rr = rng(hs ^ q.id), big = q.c === 'primary' || q.c === 'secondary'; let run = rr() * 9;
      for (let i = 0; i < q.p.length - 2; i += 2) {
        const ax = q.p[i], az = q.p[i + 1], dx = q.p[i + 2] - ax, dz = q.p[i + 3] - az, L = Math.hypot(dx, dz); if (L < .5) continue;
        for (; run < L; run += 10.5 + rr() * 5.5) for (const sd of [-1, 1]) {
          const k = rr(), k2 = rr(), k3 = rr(), off = sd * (q.w / 2 + 3.55 + k * k * 3.2), t = run + (k2 - .5) * 4, x = ax + dx * t / L - dz / L * off, z = az + dz * t / L + dx / L * off; if (!inside(x, z)) continue; if (++ops % 12 === 0) yield;
          const a = age(x, z, q); if (k3 > lerp(.2, .74, a) * (big ? .5 : 1) * (PARK(x, z) ? .55 : 1) * (city.count(x, z, 45, 3) > 2 ? .4 : 1) || city.count(x, z, 7)) continue; if (!free(x, z, { road: 1.9, wall: 2.6 }) || spot.second < 6.5 || !soft(x, z, .45) || RYAN.bare(x, z) || amiensLawn(x, z) || mapleFront(x, z) || eastBand(x, z)) continue;
          if (spot.owner >= 0 && geo.area[spot.owner] > 480 && spot.b < 11 && r() < .8) continue; // keep storefronts open
          const set = a > .62 ? OLD[hs % 5] : a > .3 ? MID[hs % 4] : NEW[hs % 3]; let n = set[k2 < .62 ? 0 : k2 < .85 ? 1 : 2]; if (r() < (HILL(x, z) ? .5 : .05)) n = 'crimson'; if (PARK(x, z)) n = 'young'; const S = SPECIES[n === 'crimson' ? 'norway' : n], room = Math.min((spot.b + 1.3) / S.R, 1.25); let s = n === 'young' ? .75 + r() * .4 : lerp(.55, .95, a) * (.8 + r() * .38); if (room < .5) { n = pick(r, ['redmaple', 1, 'crab', 1, 'birch', 1, 'young', 1]); s = clamp((spot.b + 1) / SPECIES[n].R, .4, .8); } else s = Math.min(s, room);
          if (!clear(x, z, S.R * s * .95)) continue; plant(x, z, n, s, a > .6 ? 1.1 : 1);
        }
        run -= L;
      }
    }
    // 4. yards, parks, fields: one jittered candidate per 8 m cell
    const Y = 8;
    for (let j = 0; j < CHUNK / Y; j++) for (let i = 0; i < CHUNK / Y; i++) {
      const x = x0 + (i + .08 + r() * .84) * Y, z = z0 + (j + .08 + r() * .84) * Y, k = r(), c = lcAt(x, z); if (++ops % 24 === 0) yield; if (c === LC.wood || c === LC.building || c === LC.road || c === LC.water) continue;
      if (c === LC.wetland || c === LC.scrub) { const lowland = data.demAt(x, z) < 11; if (k > (lowland ? .012 : .3 * noise(x / 60, z / 60) + .06) || !free(x, z, {})) continue; const n = pick(r, ['tamarack', 3, 'redspruce', 2, 'wbirch', 1, 'wmaple', 1, 'shrub', 5]); if (clear(x, z, 3)) plant(x, z, n, .45 + r() * .5, .8); continue; }
      if (c === LC.sand || c === LC.pitch || c === LC.paved || c === LC.farmland || RYAN.field(x, z) || RYAN.scrub(x, z) || RYAN.yard(x, z) || mapleFront(x, z) || eastBand(x, z)) continue;
      if (!free(x, z, { road: 2.2, foot: 1.2, wall: 2.4, max: 45 })) continue; const b = spot.b, own = spot.owner, ba = own >= 0 ? geo.area[own] : 0, a = age(x, z, null); let n, s, ls = 1;
      if (c === LC.park || c === LC.cemetery) {
        if (geo.airport(x, z)) continue; const g = golf.some(p => inPoly(p, x, z)), f = noise(x / 38, z / 38); if (k > (g ? (f > .56 ? .5 : .015) : f > .5 ? .42 : .11)) continue;
        n = pick(r, ['redmaple', 3, 'norway', 2, 'linden', 2, 'sugar', 2, 'birch', 2, 'whitespruce', 3, 'pine', 2, 'oak', 1, 'crab', 1, 'elm', a * 2]); s = .55 + r() * .5;
      } else if (b < 32 && ba < 480 && c !== LC.industrial) { // yards
        if (k > lerp(.09, .44, a) * (b < 26 ? 1 : .7)) continue; if (a < .3 && r() < .45) { n = pick(r, ['young', 5, 'crab', 1, 'bluespruce', 1, 'birch', 1]); s = .7 + r() * .4; } else { n = pick(r, ['norway', 3 * a + .6, 'silver', a * 1.6, 'elm', a * a * 1.3, 'redmaple', 2.4, 'sugar', 1, 'birch', 2, 'crab', 1.3, 'bluespruce', 1.5, 'whitespruce', 1.8, 'cedar', 1.4, 'linden', .7, 'ash', .8, 'oak', .5, 'pine', .5, 'crimson', .4, 'shrub', 1.5]); s = lerp(.5, .85, a) * (.75 + r() * .5); } if (amiensLawn(x, z)) { if (k > .1 || x > -7275 && z > -1690) continue; s *= .5; }
      } else if (c === LC.industrial || b < 45 && ba >= 480) { if (k > (spot.b < 6 ? .015 : .06)) continue; n = pick(r, ['linden', 2, 'redmaple', 2, 'crab', 2, 'young', 3, 'bluespruce', 1, 'norway', 1]); s = .5 + r() * .35; }
      else { // rough open land: old fields filling in with alder, aspen and spruce
        if (geo.airport(x, z)) continue; const f = fbm(x / 95 + 9, z / 95 + 4), low = data.demAt(x, z) < 9.5; if (k > (low ? (f > .64 ? .1 : .006) : f > .58 ? .62 : f > .5 ? .2 : .025)) continue; n = pick(r, ['aspen', 3, 'wbirch', 2, 'redmaple', 2, 'whitespruce', 3, 'tamarack', 1, 'fir', 2, 'shrub', 4]); s = .35 + r() * .55; ls = .75;
      }
      const S = SPECIES[n === 'crimson' ? 'norway' : n]; s = Math.min(s, Math.min(b + 1, S.conifer ? Math.min(spot.road, spot.foot) + .5 : 99) / S.R); if (s < .25 || !clear(x, z, S.R * s * 1.05)) continue; plant(x, z, n, s, ls);
    }
    thin = false;
    if (x0 < -5250 && x0 > -5700 && z0 < -2400 && z0 > -2850) { // Hildegard Drive's curve: trees close on both sides
      const fits = (x, z) => inside(x, z) && geo.roads(x, z).road > 3 && geo.roads(x, z).foot > 1.5 && geo.building(x, z, 6).d > 3.4 && !BAD[ground(x, z).type]; for (const [x, z] of SPRUCES) if (fits(x, z)) plant(x, z, 'whitespruce', .54 + hash2(x * 3, z * 3) * .13, .7);
      const U = 4.6; for (let a = Math.floor(x0 / U); a * U < x0 + CHUNK; a++) for (let b = Math.floor(z0 / U); b * U < z0 + CHUNK; b++) { const k = hash2(a + 3, b + 7), x = (a + .15 + hash2(a + 71, b) * .7) * U, z = (b + .15 + hash2(a, b + 71) * .7) * U; if (++ops % 60 === 0) yield; if (k > .6 || !inside(x, z) || !grove(x, z) || lcAt(x, z) === LC.wood || !fits(x, z)) continue; const v = hash2(a + 9, b + 9); plant(x, z, k < .22 ? 'wbirch' : k < .4 ? 'aspen' : k < .52 ? 'whitespruce' : 'wmaple', .55 + v * .3, .5); } yield; }
    // Hildegard Drive, east side: staked young trees in the verge, then a thicket of birch, poplar and alder shoots with a spruce here and there
    if (x0 < -4850 && x0 > -5600 && z0 < -2650 && z0 > -3500) { for (const [x, z] of STAKED) if (inside(x, z)) plant(x, z, 'young', .78 + hash2(x * 7, z * 7) * .16);
      const U = 3.1; for (let a = Math.floor(x0 / U); a * U < x0 + CHUNK; a++) for (let b = Math.floor(z0 / U); b * U < z0 + CHUNK; b++) { const k = hash2(a, b), x = (a + .15 + hash2(a + 71, b) * .7) * U, z = (b + .15 + hash2(a, b + 71) * .7) * U; if (++ops % 60 === 0) yield; if (k > .62 || !inside(x, z) || !thicket(x, z)) continue; if (geo.roads(x, z).road < 3 || geo.building(x, z, 4).d < 3 || BAD[ground(x, z).type]) continue; const v = hash2(a + 9, b + 9); k < .035 ? plant(x, z, 'whitespruce', .6 + v * .12, .8) : k < .4 ? plant(x, z, 'wbirch', .27 + v * .17, .36) : k < .6 ? plant(x, z, 'aspen', .24 + v * .16, .36) : plant(x, z, 'wmaple', .25 + v * .12, .36); } yield; }
    // 5. woods. Outer rows (and one inner tree in ten, whose top breaks the canopy) stay single trees at any distance; the rest is drawn only near the rider, see forest.js
    const W = 3.3, nw = Math.round(CHUNK / W), depth = depthOf(x0, z0, CHUNK), woods = [], stands = []; let canopy = null; const card = (l, x, y, z, s, slot, kind, sh, a, b, c) => l.push(x, y, z, s, hash2(x * 9, z * 9) * 6.28, slot, a, b, c, kind, 0, sh); yield;
    const room = (x, z) => { let d = depth(x, z); for (const [a, b] of [[0, 0], [6, 6], [-6, 6], [6, -6], [-6, -6]]) { const q = geo.roads(x + a, z + b); d = Math.min(d, Math.min(q.road, q.foot) + (a ? 6 : 0)); } return d; };
    const rq0 = (x, z) => { const q = geo.roads(x, z); return q.road < 2.6 || q.foot < 1.8 || geo.building(x, z, 6).d < 5; };
    if (depth) {
      for (let j = 0; j < nw; j++) for (let i = 0; i < nw; i++) {
        const x = x0 + (i + .12 + r() * .76) * CHUNK / nw, z = z0 + (j + .12 + r() * .76) * CHUNK / nw, k = r(); if (lcAt(x, z) !== LC.wood || data.noWood?.(x, z)) continue; if (++ops % 60 === 0) yield;
        const q = geo.roads(x, z); if (q.road < 2.6 || q.foot < 1.35) continue; const dp = Math.min(depth(x, z), q.road, q.foot), e = dp < 6.5 ? 1 : 0; if (geo.building(x, z, 5).d < 3.5) continue; if (geo.near(x, z, 5, T.rail).d < 5 || geo.near(x, z, 1.3, T.stream).d < 1.3) continue; if (k > (e ? .92 : .84)) continue;
        const cf = conif(x, z), wet = noise(x / 170 + 5, z / 170) > .72; let n = r() < cf ? pick(r, ['redspruce', 3.4, 'fir', 3.4, 'whitespruce', e ? 3 : 1, 'pine', .9, 'tamarack', wet ? 3 : .2]) : pick(r, ['wmaple', 3.2, 'aspen', 2.4, 'wbirch', 2.2, 'redmaple', e ? 2.6 : .4, 'sugar', .25]); if (RYAN.birch(x, z)) n = pick(r, ['wbirch', 6, 'aspen', 2, 'whitespruce', 1.4, 'fir', .6]);
        let s = .62 + r() * .48; if (r() < .17) { n = r() < .6 ? 'fir' : n; s *= .42; } if (e) s *= .84; const S = SPECIES[n]; if (!S.conifer || n === 'pine') s = Math.min(s, 1.05); if (S.conifer) s = Math.min(s, (Math.min(q.road, q.foot) + .9) / S.R); { const w = wgTree(r, x, z, n, s, e); if (w) { n = w[0]; s = w[1]; } } { const w = irTree(r, x, z); if (w === null) continue; if (w) { n = w[0]; s = w[1]; } } if (s < .16) continue;
        const rk = r(), out = dp < 9, top = !out && rk < .1 && s > .7; woods.push([x, z, n, s, out ? .004 + rk * .996 : top ? .004 + rk * 6 : 2, e]);
      }
      if (x0 < -6880 && x0 > -7200 && z0 > -2400 && z0 < -2000) { const rb = rng(cx * 911 ^ cz * 3571), U = 2.9; for (let x = x0; x < x0 + CHUNK; x += U) for (let z = z0; z < z0 + CHUNK; z += U) { const X = x + rb() * U, Z = z + rb() * U, k = rb(), k2 = rb(), n = pick(rb, ['wbirch', 6, 'aspen', 2, 'whitespruce', 1.4, 'fir', .8]); if (k > .8 || !inside(X, Z) || lcAt(X, Z) === LC.wood || !RYAN.birch(X, Z) || rq0(X, Z) || BAD[ground(X, Z).type]) continue; const S = SPECIES[n]; woods.push([X, Z, n, S.conifer ? Math.min(.8, (geo.roads(X, Z).foot + .9) / S.R) : .72 + k2 * .3, .004 + k, 1]); } } // Ryan Street's birches come closer to the sidewalk than the satellite's tree cover does
      for (const [x, z, n, s, rk] of cenTrail(x0, z0, CHUNK)) if (inside(x, z) && lcAt(x, z) === LC.wood && geo.roads(x, z).road > 2.6 && geo.building(x, z, 5).d > 3.5 && geo.near(x, z, 1.3, T.stream | T.water).d > 1.2) woods.push([x, z, n, s, rk, 1]); // Centennial Park: trunks close along the forest trails
      woods.sort((a, b) => a[4] - b[4]); let wn = 0; for (const [x, z, n, s, rank, e] of woods) { if (++wn % 80 === 0) yield; const g = ground(x, z); if (g.type === 'water' || g.type === 'path' || g.type === 'road' || g.type === 'gravel' || rfTrail(x, z)) continue; plant(x, z, n, s, (e ? .46 : .36) + (rank > 1 ? 4 : 0), rank, e ? .8 : .3, g.y); }
      // billboards of whole stands, and of brush along the edge
      const low5 = (x, z, d) => Math.min(groundY(x, z), groundY(x + d, z), groundY(x - d, z), groundY(x, z + d), groundY(x, z - d)), A = CHUNK / 20, H = CHUNK / 43, inner = [];
      for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { const x = x0 + (i + .2 + r() * .6) * A, z = z0 + (j + .2 + r() * .6) * A, k = r(), k2 = r(), b = .84 + r() * .26; if (++ops % 12 === 0) yield; if (depth(x, z) < 6.5) continue; const d = room(x, z); if (d < 6.5 || geo.building(x, z, 9).d < 8) continue; card(d < 19 ? stands : inner, x, low5(x, z, 6) - .25, z, .84 + k * .22, STAND[mixOf(conif(x, z) + (k2 - .5) * .3)][k2 * 2 | 0], d < 19 ? -2 : -3, .42, b * (1.06 - k * .1), b, b * .97); }
      for (let j = 0; j < 43; j++) for (let i = 0; i < 43; i++) { const x = x0 + (i + r()) * H, z = z0 + (j + r()) * H, k = r(), k2 = r(), b = .8 + r() * .3, d0 = depth(x, z); if (d0 < 1.6 || d0 > 8) continue; if (++ops % 12 === 0) yield; const d = room(x, z), s = Math.min(.62 + k * .5, (d + 1.1) / 4.4); if (s < .42 || geo.building(x, z, 5).d < 4.5 || geo.near(x, z, 5, T.rail).d < 5) continue; card(stands, x, low5(x, z, 2) - .2, z, s, HEM[conif(x, z) + (k2 - .5) * .5 > .5 ? 'conifer' : 'leafy'][k * 2 | 0], -4, .7, b * 1.05, b, b * .95); }
      stands.inner = inner; yield; }
    { let i = 0; for (const [x, z, s, a, b, c] of irHems(x0, z0, CHUNK)) { card(stands, x, Math.min(groundY(x, z), ground(x, z).y) - .12, z, s, HEM.leafy[i & 1], -4, .85, a, b, c); if (++i % 80 === 0) yield; } } /* shrubs along the shore of Irishtown's lake */
    if (depth) {
      canopy = yield* canopyCells(x0, z0, CHUNK, 8, (x, z) => depth(x, z) > 8.5, groundY, conif, false);
    }
    // planted trees never thin out, so they come first
    const it = out.done(), nI = it.length / STRIDE, ord = []; for (let i = 0; i < nI; i++) ord.push(i); ord.sort((a, b) => it[a * STRIDE + 10] - it[b * STRIDE + 10]); const s2 = new Float32Array(it.length); ord.forEach((o, i) => s2.set(it.subarray(o * STRIDE, o * STRIDE + STRIDE), i * STRIDE)); let fixed = 0, single = 0; while (fixed < nI && s2[fixed * STRIDE + 10] === 0) fixed++; while (single < nI && s2[single * STRIDE + 10] <= 1) single++;
    // what the chunk's billboards show, in this order: planted trees, stands of the outer wood, single trees by rank, inner stands
    const F = fixed * STRIDE, S = single * STRIDE, inner = stands.inner || [], bill = new Float32Array(S + stands.length + inner.length); bill.set(s2.subarray(0, F)); bill.set(stands, F); bill.set(s2.subarray(F, S), F + stands.length); bill.set(inner, S + stands.length);
    return { items: s2, outer: s2.subarray(0, S), bill, n: single + stands.length / STRIDE, fixed: fixed + stands.length / STRIDE, inner: inner.length / STRIDE, canopy, trunks: new Float32Array(trunks), cell: null };
  }

  // low growth near the rider: foundation plantings, hedges, wood-edge shrubs, ferns. 64 m chunks.
  const LOW = 64, bIdx = new Map(); data.buildings.forEach((b, i) => { let x = 0, z = 0; const n = b.p.length / 2; for (let k = 0; k < b.p.length; k += 2) { x += b.p[k]; z += b.p[k + 1]; } const k = Math.floor(x / n / LOW) + ',' + Math.floor(z / n / LOW); let l = bIdx.get(k); if (!l) bIdx.set(k, l = []); l.push(i); });
  const hedges = new Map(); for (const l of data.lines) if (l.t.barrier === 'hedge') for (let i = 0; i < l.p.length - 2; i += 2) { const ax = l.p[i], az = l.p[i + 1], dx = l.p[i + 2] - ax, dz = l.p[i + 3] - az, L = Math.hypot(dx, dz); for (let t = .6; t < L; t += 1.2) { const x = ax + dx * t / L, z = az + dz * t / L, k = Math.floor(x / LOW) + ',' + Math.floor(z / LOW); let q = hedges.get(k); if (!q) hedges.set(k, q = []); q.push([x, z, Math.atan2(-dz, dx), l.t.hs || .8]); } }
  function* lowChunk(cx, cz) {
    const x0 = cx * LOW, z0 = cz * LOW, r = rng(cx * 83492791 ^ cz * 2971215073), out = new Items(), solid = []; let ops = 0;
    const put = (x, z, n, s, yaw = r() * 6.283, sol = 0) => { const S = SPECIES[n]; out.push(x, ground(x, z).y - .03, z, s, yaw, variant(r, S), tint(r, S, n), n === 'hedge' ? .8 : n === 'log' ? .3 : n === 'pole' ? .33 : n === 'firling' || n === 'sapling' ? .4 : .55); if (sol) solid.push(x, z, sol, 0); };
    const hedge = (x, z, yaw, s) => put(x, z, 'hedge', s, yaw, .5 * s);
    for (const [x, z, yaw, hs] of hedges.get(cx + ',' + cz) || []) hedge(x, z, yaw, hs);
    for (const [x, z, n, s, t] of wgLow(x0, z0, LOW)) { const S = SPECIES[n]; out.push(x, ground(x, z).y - .03, z, s, r() * 6.283, variant(r, S), t || tint(r, S, n), .55); } // Wintergreen Drive
    { let i = 0; for (const [x, z, n, s, t, sol, yaw] of irLow(x0, z0, LOW, rng)) { if (++i % 40 === 0) yield; const g = ground(x, z); if (BAD[g.type] && g.type !== 'mud') continue; const S = SPECIES[n], j = .84 + r() * .32; if (n === 'log') { const L = S.R * s, ca = Math.cos(yaw), sa = -Math.sin(yaw), a = ground(x + ca * L, z + sa * L), b = ground(x - ca * L, z - sa * L); if (Math.abs(a.y - b.y) > .5 || BAD[a.type] || BAD[b.type]) continue; for (let q = -L; q <= L; q += .4) solid.push(x + ca * q, z + sa * q, .16, 0); } out.push(x, g.y - .03, z, s, yaw ?? r() * 6.283, variant(r, S), t ? [t[0] * j, t[1] * j, t[2] * j] : tint(r, S, n), n === 'log' ? .3 : n === 'pole' ? .33 : n === 'firling' || n === 'sapling' ? .42 : n === 'fern' ? .3 : .58); if (sol && n !== 'log') solid.push(x, z, sol, 0); } } // Irishtown Nature Park
    for (const bi of bIdx.get(cx + ',' + cz) || []) {
      if (wgIn(data.buildings[bi].p[0], data.buildings[bi].p[1])) continue;
      const b = data.buildings[bi], A = geo.area[bi], p = b.p, n = p.length; if (A < 55 || A > 520 || /garage|shed|roof|static|industrial|commercial|retail/.test(b.t.building || '')) continue; const rb = rng(bi * 7919), a = age(p[0], p[1], null), sty = rb(), n1 = pick(rb, ['yew', 3, 'shrub', 2, 'bloom', 2.4, 'cedar', .3]), n2 = pick(rb, ['bloom', 2, 'yew', 1]); let sa = 0; for (let i = 0, j = n - 2; i < n; j = i, i += 2) sa += p[j] * p[i + 1] - p[i] * p[j + 1]; const o = sa > 0 ? 1 : -1; yield;
      const pl = ctx.buildings.city?.plan(bi), e = pl && pl.kind === 'house' ? pl.front : null;
      if (sty < .8 && e && pl.doorU != null) { const full = pl.porch === 'full', g = pl.garU, out1 = full ? 2.75 : .85 + rb() * .2; // clear of the porch, the steps and the garage door
        for (let u = .6; u < e.l - .4; u += .95 + rb() * .75) { if (Math.abs(u - pl.doorU) < (full ? 1.3 : 2.1) || g && u > g[0] - .6 && u < g[1] + .6) continue; const x = e.ax + e.dx * u + e.nx * out1, z = e.az + e.dz * u + e.nz * out1; if (rb() < .15 || BAD[ground(x, z).type] || geo.building(x, z, 2).d < .5 || geo.roads(x, z).road < 1) continue; const nn = rb() < .7 ? n1 : n2; put(x, z, nn, nn === 'cedar' ? .2 + rb() * .1 : .5 + rb() * .38); } }
      if (rb() < .11 + .1 * a && !CEMETERY(p[0], p[1]) && !PARK(p[0], p[1])) { // cedar hedge on a side lot line, running back from the street
        const cxb = p[0], czb = p[1], q = data.nearestRoad(cxb, czb, 34, R => R.car && R.c !== 'service'); if (q) { const s = q.seg * 2, R = q.road.p, tx = R[s + 2] - R[s], tz = R[s + 3] - R[s + 1], tl = Math.hypot(tx, tz) || 1, ux = tx / tl, uz = tz / tl, vx = (cxb - q.px) / (q.d || 1), vz = (czb - q.pz) / (q.d || 1), side = rb() < .5 ? 1 : -1; let far = 0; for (let i = 0; i < n; i += 2) far = Math.max(far, ((p[i] - q.px) * ux + (p[i + 1] - q.pz) * uz) * side); far += 2.4; const w0 = q.road.w / 2 + 4.2, len = 9 + rb() * 14, hs = .75 + rb() * .5; for (let t = 0; t < len; t += 1.18 * hs) { const x = q.px + ux * side * far + vx * (w0 + t), z = q.pz + uz * side * far + vz * (w0 + t); if (!free(x, z, { road: 2.2, wall: .9 })) break; hedge(x, z, Math.atan2(-vz, vx), hs); } } }
    }
    if (x0 < -4850 && x0 > -5350 && z0 < -2650 && z0 > -3300) for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const x = x0 + (i + .5 + (hash2(x0 + i, z0 + j) - .5) * .9) * 2, z = z0 + (j + .5 + (hash2(z0 + j, x0 + i) - .5) * .9) * 2, k = hash2(x0 + i + 5, z0 + j + 5); if (k > .64 || !thicket(x, z)) continue; if (geo.building(x, z, 2).d < 1.5 || geo.roads(x, z).road < 3 || BAD[ground(x, z).type]) continue; k < .5 ? put(x, z, 'sapling', .7 + k * 1.3) : put(x, z, 'shrub', .8 + (k - .5) * 2.5); } // scrub behind Hildegard Drive's verge
    // woods: young fir and maple, thick along the edges and in patches inside, dead stems, fallen trunks
    const depth = depthOf(x0, z0, LOW), M = 26; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const x = x0 + (i + r()) * LOW / M, z = z0 + (j + r()) * LOW / M, k = r(), k2 = r(), sc = RYAN.scrub(x, z), c = sc ? LC.scrub : RYAN.birch(x, z) && lcAt(x, z) !== LC.building ? LC.wood : lcAt(x, z); if (c !== LC.wood && c !== LC.scrub || data.noWood?.(x, z) || irIn(x, z)) continue; if (++ops % 40 === 0) yield; const q = geo.roads(x, z), clr = Math.min(q.road, q.foot), d = c === LC.wood && depth ? Math.min(depth(x, z), clr) : 0, e = d < 7; if (q.road < 1.3 || q.foot < .75) continue;
      const patch = noise(x / 11 + 3, z / 11), cf = conif(x, z); let n = null, s = 0;
      if (sc) { if (patch > .4 && k < .3) { n = k < .19 ? 'sapling' : 'shrub'; s = n === 'shrub' ? 1.1 + k2 * .8 : .8 + k2 * .65; } }
      else if (c === LC.scrub) { if (k < .26) { n = 'shrub'; s = .6 + k2 * .9; } }
      else if (k < (e ? .62 : .16 + .5 * (patch > .5))) { n = pick(r, ['firling', 1.2 + cf * 2.6, 'sapling', 3.2 - cf * 1.8, 'shrub', e ? 1 : .1]); s = n === 'shrub' ? .55 + k2 * .5 : n === 'firling' ? .3 + k2 * k2 * 1.25 : .45 + k2 * .75; if (e) s *= .8 + .25 * k2; }
      else if (!e && k > .87) { n = 'pole'; s = .7 + k2 * .5; } else if (!e && k > .845 && clr > 3.4) n = 'log';
      if (!n) continue; if (n !== 'pole' && n !== 'log') s = Math.min(s, (clr + .35) / SPECIES[n].R); if (n !== 'log' && s < .22 || geo.building(x, z, 2).d < 1.2) continue; if (BAD[ground(x, z).type]) continue;
      if (n === 'log') { const a = r() * 6.283, L = SPECIES.log.R * (s = .8 + k2 * .45), ca = Math.cos(a), sa = -Math.sin(a), h0 = ground(x + ca * L, z + sa * L), h1 = ground(x - ca * L, z - sa * L); if (Math.abs(h0.y - h1.y) > .5 || BAD[h0.type] || BAD[h1.type]) continue; put(x, z, n, s, a); for (let t = -L; t <= L; t += .4) solid.push(x + ca * t, z + sa * t, .16, 0); }
      else put(x, z, n, s, undefined, n === 'pole' ? .06 : 0);
    }
    return { items: out.done(), solid: new Float32Array(solid) };
  }

  // the far view: tree clumps over the woods and single crowns over the neighbourhoods, from the raster alone. 1 km chunks.
  const FAR = 1000;
  function* farChunk(cx, cz) {
    const x0 = cx * FAR, z0 = cz * FAR, r = rng(cx * 6151 ^ cz * 49157), out = new Items(), S = 27, n = Math.floor(FAR / S); let ops = 0; const depth = (x, z, d) => lcAt(x + d, z) === 4 && lcAt(x - d, z) === 4 && lcAt(x, z + d) === 4 && lcAt(x, z - d) === 4; const slot = s => VARIANTS[variant(r, SPECIES[s])].slot, lcs = n => tint(r, SPECIES[n], n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = x0 + (i + r()) * FAR / n, z = z0 + (j + r()) * FAR / n, k = r(), c = lcAt(x, z); if (++ops % 60 === 0) yield; if (c === LC.wood) { if (k > .3 && depth(x, z, 14)) continue; const cf = conif(x, z), t = CLUMP[cf > .66 ? 'conifer' : cf > .33 ? 'mixed' : 'leafy'], b = .82 + r() * .3; out.push(x, data.demAt(x, z) - .8, z, (.72 + r() * .28) * irRoof(x, z), r() * 6.283, t[(r() * 2) | 0], [b, b, b * .95], 1, 1, .45); continue; }
      let town = c === LC.residential || c === LC.building; if (c === LC.open) town = lcAt(x + 10, z) === 2 || lcAt(x - 10, z) === 2 || lcAt(x, z + 10) === 2 || lcAt(x, z - 10) === 2; const f = c === LC.open && !town ? fbm(x / 95 + 9, z / 95 + 4) : 0, low = data.demAt(x, z) < 9.5;
      if (town ? k < lerp(.4, .95, age(x, z, null)) : f > .56 && !low || c === LC.park && k < .35 && !geo.airport(x, z)) { const m = pick(r, town ? ['norway', 3, 'silver', 1.5, 'elm', 1, 'redmaple', 2, 'whitespruce', 1, 'linden', 1] : ['aspen', 2, 'redmaple', 2, 'whitespruce', 2, 'fir', 1]); out.push(x, data.demAt(x, z) - .3, z, .7 + r() * .4, r() * 6.283, slot(m), lcs(m), 1, 1, .8); }
    }
    const CH = (ctx.quality === 'low' ? 40 : FAR / 32) / 2 - 1;
    const canopy = yield* canopyCells(x0, z0, FAR, ctx.quality === 'low' ? 40 : FAR / 32, (x, z) => lcAt(x, z) === 4 && depth(x, z, CH) && lcAt(x - CH, z - CH) === 4 && lcAt(x + CH, z - CH) === 4 && lcAt(x - CH, z + CH) === 4 && lcAt(x + CH, z + CH) === 4 /* the whole square stands in the wood: one that stuck out showed as a dark block on a lake shore */, data.demAt, conif, true);
    return { items: out.done(), canopy };
  }
  return { chunk, lowChunk, farChunk, LOW, FAR, free, spot, age, BAD, variant, tint, pick };
}
