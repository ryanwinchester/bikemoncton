import { WOOD } from '../core/amiens-drives.js';
import { beside } from '../core/survey-roads.js';
import { maplePoles } from '../core/maplehurst.js';
import { mtnMown, MTN_ROWS } from '../core/mountain.js';
import { lewMown, LEW_ROWS, lewPoles } from '../core/lewisville.js';
import { MCL_ROWS } from '../core/mclaughlin.js';
import { MIL_ROWS, milMown } from '../core/millennium.js';
import { elmMown, ELM_ROWS } from '../core/elmwood.js';
import { WEST_ROWS } from '../core/mainwest.js';
import { stgMown, STG_ROWS, stgPoles } from '../core/stgeorge.js';
import { QC_ROWS, qcPoles } from '../core/queen.js';
import { chpMown, CHP_ROWS, chpPoles } from '../core/champlain.js';
import { mplMown, MPL_ROWS, mplPoles } from '../core/mapleton.js';
import { vhMown, VH_ROWS } from '../core/vaughan.js';
import { shedMown, SHED_ROWS, shedPoles } from '../core/shediac.js';
import { kilMown, KIL_ROWS, kilPoles } from '../core/killam.js';
import { twinMown, TWIN_ROWS, twinPoles } from '../core/twinoaks.js';
import { camMown, CAM_ROWS, camPoles } from '../core/campus.js';
import { westMown, WEST2_ROWS, westPoles } from '../core/west.js';
import { cenMown, cenPoles } from '../core/central.js'; import { vicPoles } from '../core/victoria.js';
import { rivMown, rivPoles } from '../core/riverview.js'; import { dieMown, diePoles } from '../core/dieppe.js'; import { rfMown } from '../core/riverfront-map.js'; import { rvpMown } from '../core/riverview-park-map.js';
import { BW_ROWS, bwPoles, bwMown } from '../core/boardwalk.js'; import { cenMown as parkMown } from '../core/centennial-things.js';
import { MM_ROWS } from '../core/magicmountain.js';
// What the street survey says about planting, lamps, poles and mowing in the places it covered.
const box = (a, b, c, d) => (x, z) => x > a && z > b && x < c && z < d;
export const MALL = box(900, -1230, 1780, -480), HILL = box(-8720, -5860, -8080, -5170), PARK = box(-7620, -2650, -6700, -1600), CEMETERY = box(150, -2650, 345, -2025), ELM4 = box(420, -4270, 660, -3440);
// Ryan Street from Horsman Road to Evergreen Drive: open mown field on the school side, low scrub opposite, then a wall of birch
const RYB = box(-7300, -2360, -6540, -1740), RYP = [-6552.0, -1773.9, -6582.2, -1784.2, -6671.6, -1849.6, -6683.0, -1858.0, -6815.6, -1956.4, -6957.8, -2062.0, -6965.2, -2067.5, -7031.8, -2117.3, -7121.1, -2184.2, -7199.2, -2242.6, -7226.1, -2259.6, -7288.2, -2296.0], rq = {}, ry = (x, z) => RYB(x, z) ? beside(RYP, x, z, rq) : null;
export const RYAN = {
  field: (x, z) => { const q = ry(x, z); return !!q && q.off > 6 && q.X < -6556 && q.X > -6884 && (q.X < -6848 ? q.off < 34 : z > -1992 || x < -6745 && q.off < 130); }, // nothing but grass
  bare: (x, z) => { const q = ry(x, z); return !!q && q.X < -6556 && q.X > -7205 && Math.abs(q.off) < 14; }, // no planted street trees
  yard: (x, z) => { const q = ry(x, z); return !!q && q.off < 0 && q.off > -46 && q.X < -7168 && q.X > -7236; }, // the old white house: its maples are planted below
  scrub: (x, z) => { const q = ry(x, z); return !!q && q.off < -8.6 && q.off > -58 && q.X < -6590 && q.X > -6840; },
  birch: (x, z) => { const q = ry(x, z); return !!q && q.off > 9.4 && q.off < 34 && (q.X < -6972 && q.X > -7127 || q.X < -6884 && q.X > -6936); }, // birch, aspen and spruce, 2-4 m behind the sidewalk
};
export const mown = (x, z) => bwMown(x, z) || parkMown(x, z) || rfMown(x, z) || rvpMown(x, z) || dieMown(x, z) || rivMown(x, z) || cenMown(x, z) || MALL(x, z) || HILL(x, z) || RYAN.field(x, z) || mtnMown(x, z) || lewMown(x, z) || elmMown(x, z) || stgMown(x, z) || milMown(x, z) || chpMown(x, z) || mplMown(x, z) || vhMown(x, z) || shedMown(x, z) || kilMown(x, z) || twinMown(x, z) || camMown(x, z) || westMown(x, z);
const HR = [-8612, -5350, -8860, -5731]; // the Magnetic Hill road: a corridor of birch, alder, maple and poplar
export function hillRoad(x, z) { const dx = HR[2] - HR[0], dz = HR[3] - HR[1]; let t = ((x - HR[0]) * dx + (z - HR[1]) * dz) / (dx * dx + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - HR[0] - dx * t, z - HR[1] - dz * t); }
// which side of a street carries the pole line: a compass vector, or null when unknown
export function poleSide(name, x, z) { { const c = vicPoles(name, x, z); if (c) return c; } { const c = bwPoles(name, x); if (c) return c; } { const c = diePoles(name, x, z); if (c) return c; } { const c = rivPoles(name, x, z); if (c) return c; } { const c = cenPoles(name, x, z); if (c) return c; } if (/Amiens Drive/.test(name)) return z > -2140 ? [-1, z > -1778 ? .8 : .1] : [1, .5]; if (/Salengro/.test(name) && x < -7030) return [.4, -1]; if (/Millenium/.test(name)) return [-.18, .98]; if (/McLaughlin Drive/.test(name)) return [.86, -.51]; if (/Elmwood Drive/.test(name)) return z > -1700 || z < -4980 && z > -6800 ? [-1, 0] : [1, 0]; if (/Evergreen Drive/.test(name) && x < -6500) return [-.5, -1]; if (/Ryan Street/.test(name) && x < -6500) return [-1, .3]; { const c = chpPoles(name, x) || mplPoles(name, z); if (c) return c; } if (/Hildegard/.test(name)) return [1, 0]; if (/Mountain Road/.test(name) && x < -1190 && x > -8350) return [0, x < -2590 ? 1 : -1]; return camPoles(name, x, z) || westPoles(name, x, z) || kilPoles(name, x) || twinPoles(name, x) || lewPoles(name) || shedPoles(name, x) || qcPoles(name, x, z) || stgPoles(name, x) || maplePoles(name, x); }
// distance along a street of its first pole, where a photo fixes one; hydrants seen in photos [street, x, z]
export const POLE_START = { 'Salengro Crescent': 38 }, HYDRANTS = [['Salengro Crescent', -7284.6, -1920.4]];
// planted rows: [x0, z0, x1, z1, spacing, species, scale]
// Amiens Drive: two young trees before number 197, two spruces across the street
const AMTREES = [[-7217.8, -1619.2, -7222.2, -1622.8, 5.6, 'norway', .27], [-7310, -1728.9, -7307.2, -1726.6, 3.5, 'whitespruce', .5]];
export const ROWS = [...BW_ROWS, ...AMTREES, ...WOOD.map(([x, z, n, s]) => [x, z, x + .1, z, 1, n, s]), ...MTN_ROWS, ...LEW_ROWS, ...ELM_ROWS, ...MCL_ROWS, ...MIL_ROWS, ...STG_ROWS, ...QC_ROWS, ...WEST_ROWS, ...CHP_ROWS, ...MPL_ROWS, ...VH_ROWS, ...SHED_ROWS, ...KIL_ROWS, ...TWIN_ROWS, ...CAM_ROWS, ...WEST2_ROWS, ...MM_ROWS, [-8506, -5328, -8482, -5304, 3.8, 'whitespruce', .78], [-8503, -5332, -8478, -5307, 5, 'bluespruce', .75], [-8440, -5205, -8370, -5130, 6.5, 'whitespruce', .85], [-8590, -5320, -8570, -5300, 9, 'crimson', .6], [-8552, -5328, -8560, -5350, 9, 'crimson', .6], [-8470, -5580, -8430, -5610, 8, 'birch', .7], [-8545, -5275, -8575, -5250, 10, 'crimson', .55], [-8260, -5700, -8245, -5740, 5, 'poplar', .8],
  // Hildegard Drive: birches north of the church, spruces at Ivy Road, pine by the flags, poplars by the red house, cedars at the pavilion
  [-5168, -2904, -5124, -2950, 6, 'birch', .8], [-5175, -2912, -5134, -2957, 7, 'birch', .72], [-5040.5, -3055, -5055, -3067.5, 6.2, 'whitespruce', .55], [-5229.4, -2834.9, -5229.4, -2834.8, 1, 'pine', .42], [-5302, -2741, -5294, -2750, 3, 'aspen', .85], [-4894, -3222, -4889.5, -3227, 6, 'cedar', .75],
  // Ryan Street: spruces, big maples by the old white house, small planted spruces and the pine clump in the field, shrubs and the big tree at 672584553
  [-7113.2, -2163.3, -7173.2, -2208.2, 5.2, 'whitespruce', 0.78],
  [-7122.2, -2163.8, -7178.2, -2205.7, 6, 'redspruce', 0.9],
  [-7184.7, -2213.6, -7202.7, -2227.1, 8.5, 'silver', 0.82],
  [-6911.9, -2009.3, -6942.1, -2029.2, 5, 'whitespruce', 0.85],
  [-6992.4, -2070.3, -7021.6, -2089.7, 5.5, 'whitespruce', 0.8],
  [-6857.8, -1971.5, -6876.3, -1984.1, 20, 'whitespruce', 0.7],
  [-6840.2, -1990.9, -6864.2, -2008.7, 8, 'firling', 0.42],
  [-6867.2, -2010.9, -6874.9, -2027.8, 4.6, 'pine', 0.8],
  [-6861.3, -2012.7, -6869.7, -2026.5, 4.5, 'whitespruce', 0.95],
  [-6859, -2033.4, -6849.5, -2030.4, 2.2, 'cedar', .3],
  [-6845, -2055, -6844.8, -2055, 1, 'silver', .95]];
