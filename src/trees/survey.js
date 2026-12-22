// What the street survey says about planting, lamps, poles and mowing in the places it covered.
const box = (a, b, c, d) => (x, z) => x > a && z > b && x < c && z < d;
export const MALL = box(900, -1230, 1780, -480), HILL = box(-8720, -5860, -8080, -5170), PARK = box(-7620, -2650, -6700, -1600), CEMETERY = box(150, -2650, 345, -2025), ELM4 = box(420, -4270, 660, -3440);
export const mown = (x, z) => MALL(x, z) || HILL(x, z);
const HR = [-8612, -5350, -8860, -5731]; // the Magnetic Hill road: a corridor of birch, alder, maple and poplar
export function hillRoad(x, z) { const dx = HR[2] - HR[0], dz = HR[3] - HR[1]; let t = ((x - HR[0]) * dx + (z - HR[1]) * dz) / (dx * dx + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - HR[0] - dx * t, z - HR[1] - dz * t); }
// which side of a street carries the pole line: a compass vector, or null when unknown
export function poleSide(name, x, z) { if (/Elmwood Drive/.test(name)) return z > -5000 || z < -6900 ? [1, 0] : [-1, 0]; if (/Evergreen Drive/.test(name) && x < -6500) return [-.5, -1]; if (/Ryan Street/.test(name) && x < -6500) return [-1, .3]; if (/Champlain/.test(name) && x < 2200) return [0, 1]; return null; }
// planted rows: [x0, z0, x1, z1, spacing, species, scale]
export const ROWS = [[-8506, -5328, -8482, -5304, 3.8, 'whitespruce', .78], [-8503, -5332, -8478, -5307, 5, 'bluespruce', .75], [-8440, -5205, -8370, -5130, 6.5, 'whitespruce', .85], [-8590, -5320, -8570, -5300, 9, 'crimson', .6], [-8552, -5328, -8560, -5350, 9, 'crimson', .6], [-8470, -5580, -8430, -5610, 8, 'birch', .7], [-8545, -5275, -8575, -5250, 10, 'crimson', .55], [-8260, -5700, -8245, -5740, 5, 'poplar', .8]];
