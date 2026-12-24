// Loads public/data and offers fast lookups shared by every module.
import { fixRoads } from './survey-roads.js';
import { fixHildegard } from './hildegard.js';
import { fixMaplehurst } from './maplehurst.js';
import { fixMountain } from './mountain.js';
import { fixLewisville } from './lewisville.js';
import { fixElmwood } from './elmwood.js';
import { fixMclaughlin } from './mclaughlin.js';
import { fixMillennium, fixMillenniumGround } from './millennium.js';
import { fixNorthwest } from './northwest.js';
import { fixMainWest } from './mainwest.js';
import { fixStGeorge } from './stgeorge.js';
import { fixQueen } from './queen.js';
import { fixChamplain } from './champlain.js';
import { fixVaughan, fixVaughanGround } from './vaughan.js';
import { fixShediac } from './shediac.js';
import { fixKillam } from './killam.js';
import { fixTwinOaks } from './twinoaks.js';
import { fixMapleton, fixMapletonGround } from './mapleton.js';
import { fixCampus, fixCampusGround } from './campus.js';
import { fixWest, fixWestGround } from './west.js';
import { fixCentral } from './central.js';
import { fixRiverview, fixRiverviewGround } from './riverview.js'; import { fixCoverdale, fixCoverdaleGround } from './coverdale-map.js'; import { fixWharf, fixWharfGround } from './wharf.js';
import { fixDieppe, fixDieppeGround } from './dieppe.js'; import { fixCentennial, fixCentennialGround } from './centennial.js'; import { fixRiverfront, fixRiverfrontGround } from './riverfront-map.js';
import { fixBoardwalk, fixBoardwalkGround } from './boardwalk.js'; import { fixZoo, fixZooGround } from './zoo.js';
import { fixMagicMountain, fixMagicMountainGround } from './magicmountain.js';
import { fixRiverviewPark, fixRiverviewParkGround } from './riverview-park-map.js'; import { fixVictoria, fixVictoriaGround } from './victoria.js'; import { fixWintergreen, fixWintergreenGround } from './wintergreen.js'; import { fixIrishtown, fixIrishtownGround } from './irishtown.js';
const base = import.meta.env.BASE_URL + 'data/';
const json = n => fetch(base + n + '.json').then(r => { if (!r.ok) throw Error(n + ' ' + r.status); return r.json(); });
async function binz(n) {
  const r = await fetch(base + n + '.binz'); if (!r.ok) throw Error(n + ' ' + r.status);
  return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
}

export async function loadData(onProgress = () => {}) {
  const names = ['meta', 'roads', 'rails', 'lines', 'points', 'areas', 'buildings', 'parts'];
  let done = 0; const tick = p => p.then(v => (onProgress(++done / 10), v));
  const [js, h, lc, ct, iri] = await Promise.all([Promise.all(names.map(n => tick(json(n)))), tick(binz('height')), tick(binz('landcover')), typeof document === 'undefined' ? null : binz('citytrees').catch(() => null), binz('irishtown').catch(() => null)]);
  const d = Object.fromEntries(names.map((n, i) => [n, js[i]])); d.cityTrees = ct; d.irishtown = iri;
  fixRoads(d); fixHildegard(d); fixMaplehurst(d); fixMountain(d); fixLewisville(d); fixShediac(d); fixElmwood(d); fixMclaughlin(d); fixStGeorge(d); fixMillennium(d); fixChamplain(d); fixVaughan(d); fixMainWest(d); fixQueen(d); fixKillam(d); fixTwinOaks(d); fixMapleton(d); fixCampus(d); fixWest(d); fixCentral(d); fixRiverview(d); fixCoverdale(d); fixBoardwalk(d); fixWharf(d); fixZoo(d); fixDieppe(d); fixRiverfront(d); fixCentennial(d); fixMagicMountain(d); fixVictoria(d); fixWintergreen(d); fixRiverviewPark(d); fixIrishtown(d); // before anything reads widths or paths
  const m = d.meta, H = new Int16Array(h), { nx, nz, step } = m.height;
  d.heightGrid = H;
  // raw DEM height, bilinear, metres. Terrain may refine it: gameplay code uses ctx.terrain.heightAt.
  d.demAt = (x, z) => {
    let fx = (x - m.x0) / step, fz = (z - m.z0) / step;
    fx = fx < 0 ? 0 : fx > nx - 1.001 ? nx - 1.001 : fx; fz = fz < 0 ? 0 : fz > nz - 1.001 ? nz - 1.001 : fz;
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * nx + i;
    return ((H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + nx] * (1 - u) + H[k + nx + 1] * u) * v) * .01;
  };
  const L = new Uint8Array(lc), lm = m.landcover;
  d.landcoverGrid = L; d.LC = lm.classes; fixNorthwest(d); fixWestGround(d); fixMillenniumGround(d); fixVaughanGround(d); fixRiverviewGround(d); fixCoverdaleGround(d); fixWharfGround(d); fixZooGround(d); fixDieppeGround(d);
  d.landcoverAt = (x, z) => {
    const i = ((x - m.x0) / lm.step) | 0, j = ((z - m.z0) / lm.step) | 0;
    return i < 0 || j < 0 || i >= lm.nx || j >= lm.nz ? 0 : L[j * lm.nx + i];
  };
  fixMapletonGround(d); fixCampusGround(d); fixVictoriaGround(d); fixMagicMountainGround(d); fixCentennialGround(d); fixBoardwalkGround(d); fixRiverfrontGround(d); fixWintergreenGround(d); fixRiverviewParkGround(d); fixIrishtownGround(d);
  // spatial hash of road segments: roadsNear(x,z) -> [roadIndex << 12 | segment index]
  const CELL = 50, hash = new Map(), key = (a, b) => a * 100003 + b;
  d.roads.forEach((r, ri) => {
    for (let i = 0; i < r.p.length - 2; i += 2) {
      const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3], pad = r.w / 2 + 6;
      for (let a = Math.floor((Math.min(ax, bx) - pad) / CELL); a <= Math.floor((Math.max(ax, bx) + pad) / CELL); a++)
        for (let b = Math.floor((Math.min(az, bz) - pad) / CELL); b <= Math.floor((Math.max(az, bz) + pad) / CELL); b++) {
          const k = key(a, b); let c = hash.get(k); if (!c) hash.set(k, c = []); c.push(ri << 12 | i / 2);
        }
    }
  });
  d.roadHash = hash; const none = [];
  d.roadsNear = (x, z) => hash.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || none;
  // nearest road centreline within ~max metres: {road, seg, t, d, px, pz} or null
  d.nearestRoad = (x, z, max = 30, filter = null) => {
    let best = null, bd = max * max; const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL), R0 = Math.ceil(max / CELL);
    for (let ring = 0; ring <= R0; ring++) { // nearest cells first; stop once nothing farther can win
      if (best && Math.sqrt(bd) < (ring - 1) * CELL + 6) break;
      for (let a = -ring; a <= ring; a++) for (let b = -ring; b <= ring; b += a === -ring || a === ring ? 1 : 2 * ring) {
        const c = hash.get(key(ci + a, cj + b)); if (!c) continue; let S = c.S; if (!S) { S = c.S = new Float64Array(c.length * 4); for (let k = 0; k < c.length; k++) { const p = d.roads[c[k] >> 12].p, i = (c[k] & 4095) * 2; S[k * 4] = p[i]; S[k * 4 + 1] = p[i + 1]; S[k * 4 + 2] = p[i + 2] - p[i]; S[k * 4 + 3] = p[i + 3] - p[i + 1]; } } // the numbers of one cell side by side: this is asked hundreds of thousands of times
        for (let k = 0, o = 0; k < c.length; k++, o += 4) {
          const ax = S[o], az = S[o + 1], dx = S[o + 2], dz = S[o + 3]; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = ax + dx * t, pz = az + dz * t, q = (px - x) * (px - x) + (pz - z) * (pz - z); if (q >= bd) continue;
          const r = c[k] >> 12, i = c[k] & 4095, R = d.roads[r]; if (filter && !filter(R)) continue; bd = q; if (!best) best = { road: R, index: r, seg: i, t, d: 0, px, pz }; else { best.road = R; best.index = r; best.seg = i; best.t = t; best.px = px; best.pz = pz; }
        }
      }
    }
    if (best) best.d = Math.sqrt(bd);
    return best;
  };
  return d;
}

export { rng } from './rng.js';
