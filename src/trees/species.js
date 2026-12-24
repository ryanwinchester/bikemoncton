// What grows in Moncton. Sizes in metres at scale 1; tint multiplies the leaf texture.
import { growBroadleaf, growConifer, growHedge, growShrub, growPole, growLog } from './grow.js';
const P = Math.PI, round = t => Math.pow(Math.max(0, Math.sin(P * Math.pow(t, .8) * .93 + .12)), .62), oval = t => Math.pow(Math.max(0, Math.sin(P * Math.pow(t, .72) * .95 + .1)), .75), cone = t => Math.pow(1 - t, .62) * (t < .12 ? .7 + t * 2.5 : 1);
const vase = t => (t < .82 ? .3 + .7 * Math.pow(t / .82, 1.1) : Math.sqrt(Math.max(0, 1 - ((t - .82) / .2) ** 2)));
const spire = (a, b) => t => Math.pow(Math.max(0, 1 - t), a) * (t < b ? .72 + .28 * t / b : 1);
const B = o => ({ grow: growBroadleaf, bark: 'barkRough', blobs: 24, bf: .4, cards: 1150, card: 1.25, dbh: .5, tint: [1, 1, 1], ...o }), C = o => ({ grow: growConifer, dbh: .36, gap: .36, e0: -.1, lift: .7, droop: .35, per: 7, conifer: 1, tint: [1, 1, 1], ...o });
export const SPECIES = {
  norway: B({ n: 2, h: 11.5, R: 5.2, base: 2.5, env: round, leaf: 'maple', cards: 1350, tint: [.8, .88, .8], dbh: .5 }),
  sugar: B({ n: 2, h: 14.5, R: 5.4, base: 3, env: oval, leaf: 'maple', cards: 1350, tint: [1.02, 1.02, .9], dbh: .55, blobs: 34, bf: .42 }),
  redmaple: B({ n: 2, h: 12, R: 4.2, base: 2.6, env: oval, leaf: 'redmaple', tint: [1, 1, .95], dbh: .36, card: 1.15, leader: .2 }),
  silver: B({ n: 2, h: 17, R: 7.2, base: 3.4, env: round, leaf: 'redmaple', cards: 1500, card: 1.5, blobs: 32, bf: .34, tint: [1.02, 1.08, 1.05], dbh: .8, fork: { h: 2.4, n: 3, lean: .42, len: 4 } }),
  elm: B({ n: 3, h: 19.5, R: 8, base: 6.5, env: vase, leaf: 'elm', cards: 1650, card: 1.4, blobs: 46, bf: .28, tint: [.95, .98, .9], dbh: .85, fork: { h: 3.6, n: 4, lean: .3, len: 6 }, droopy: 1 }),
  linden: B({ n: 2, h: 13, R: 4.4, base: 2.5, env: cone, leaf: 'linden', cards: 1250, card: 1.2, blobs: 34, bf: .44, tint: [.95, 1, .85], dbh: .44, leader: .4 }),
  birch: B({ n: 2, h: 10.5, R: 3, base: 2.4, env: oval, leaf: 'birch', bark: 'barkBirch', cards: 800, card: 1.05, blobs: 20, tint: [1.05, 1.05, .9], dbh: .3, stems: 3, droopy: 1, leader: .35 }),
  ash: B({ n: 1, h: 14, R: 4.7, base: 3.4, env: oval, leaf: 'ash', cards: 1050, card: 1.35, tint: [1.05, 1.05, .95], dbh: .42 }),
  oak: B({ n: 2, h: 13, R: 6, base: 2.6, env: round, leaf: 'oak', cards: 1300, card: 1.35, bf: .35, blobs: 28, tint: [.95, .95, .85], dbh: .6 }),
  crab: B({ n: 1, h: 4.9, R: 2.6, base: 1.4, env: round, leaf: 'small', cards: 520, card: .72, blobs: 14, tint: [1.05, .95, .85], dbh: .17, bark: 'barkSmooth' }),
  young: B({ n: 2, h: 5.4, R: 1.45, base: 1.75, env: oval, leaf: 'maple', cards: 330, card: .75, blobs: 11, dbh: .085, bark: 'barkSmooth', leader: .5 }),
  aspen: B({ n: 2, h: 15.5, R: 2.5, base: 5.4, env: oval, leaf: 'birch', bark: 'barkSmooth', cards: 640, card: 1.1, blobs: 24, bf: .44, tint: [.98, 1.05, .95], dbh: .26, leader: .5 }),
  wmaple: B({ n: 2, h: 14, R: 3.3, base: 4.6, env: oval, leaf: 'redmaple', bark: 'barkSmooth', cards: 700, card: 1.25, blobs: 24, bf: .42, tint: [.92, .95, .9], dbh: .27, leader: .4 }),
  wbirch: B({ n: 1, h: 13.5, R: 2.7, base: 4.6, env: oval, leaf: 'birch', bark: 'barkBirch', cards: 620, card: 1.1, blobs: 22, bf: .44, tint: [1.05, 1.05, .9], dbh: .23, leader: .4 }),
  bluespruce: C({ n: 1, h: 10.5, R: 2.7, base: .35, env: spire(.8, .08), leaf: 'bluespruce', gap: .34, per: 8, droop: .15, dbh: .32 }),
  whitespruce: C({ n: 2, h: 13.5, R: 2.9, base: .7, env: spire(.8, .1), leaf: 'spruce', gap: .36, per: 8, dbh: .36, tint: [1.05, 1.08, 1.05] }),
  redspruce: C({ n: 2, h: 15, R: 2.15, base: 3.4, env: spire(.75, .25), leaf: 'spruce', gap: .4, per: 7, thin: .12, dbh: .27, tint: [.95, .95, .8] }),
  fir: C({ n: 2, h: 13, R: 1.95, base: 1.7, env: spire(.95, .1), leaf: 'spruce', gap: .34, per: 7, droop: .1, dbh: .23, tint: [.78, .95, .85] }),
  pine: B({ n: 2, h: 18.5, R: 4.1, base: 5, env: t => (t < .3 ? .6 + t : Math.pow(1 - t, .6) * 1.1), leaf: 'pine', bark: 'barkConifer', cards: 1700, card: .95, blobs: 40, bf: .3, flat: .38, tint: [1.15, 1.05, 1.05], dbh: .46, leader: .8, conifer: 1 }),
  tamarack: C({ n: 1, h: 13, R: 2, base: 2, env: spire(.8, .1), leaf: 'tamarack', gap: .4, per: 7, droop: .2, dbh: .22 }),
  cedar: B({ n: 1, h: 6, R: 1.25, base: .15, env: t => Math.pow(1 - t, .6) * (t < .1 ? .8 + 2 * t : 1), leaf: 'cedar', bark: 'barkConifer', cards: 560, card: .7, blobs: 18, bf: .55, dbh: .15, leader: .7, conifer: 1 }),
  // low things
  shrub: { grow: growShrub, n: 2, h: 1.5, R: 1.05, blobs: 6, cards: 150, card: .6, leaf: 'small', tint: [1, 1, 1], low: 1 },
  bloom: { grow: growShrub, n: 1, h: 1.1, R: .8, blobs: 5, cards: 130, card: .48, leaf: 'small', bloom: .4, tint: [1.1, 1.1, 1.1], low: 1 },
  yew: { grow: growShrub, n: 1, h: .95, R: .7, blobs: 5, cards: 130, card: .42, leaf: 'cedar', tint: [.72, .85, .8], low: 1 },
  fern: { grow: growShrub, n: 1, h: .55, R: .7, blobs: 2, cards: 26, card: .85, leaf: 'fern', tint: [.62, .62, .55], low: 1 },
  hedge: { grow: growHedge, n: 2, w: 1.3, d: .95, h: 1.75, cards: 210, card: .5, leaf: 'cedar', tint: [.95, 1, .9], low: 1 },
  // forest understory
  firling: C({ n: 2, h: 2.6, R: .95, base: .12, env: spire(.8, .06), leaf: 'spruce', gap: .3, per: 6, droop: .12, dbh: .05, tint: [.85, 1.02, .88], low: 1, under: 1, plain: 1 }),
  sapling: { grow: growShrub, n: 2, h: 2.7, R: 1.05, blobs: 7, cards: 105, card: .62, leaf: 'redmaple', tint: [.8, .88, .8], low: 1, under: 1 },
  pole: { grow: growPole, n: 2, h: 7.5, R: .3, dbh: .09, tint: [1, 1, 1], low: 1, under: 1 },
  log: { grow: growLog, n: 2, h: .3, R: 2.6, tint: [.8, .95, .6], low: 1, under: 1 },
  // the old maples of Victoria Park: high wide crown on two or three limbs, leaning towards +x (last, so that the seeds of the others stay)
  oldmaple: B({ n: 2, h: 17, R: 6.7, base: 4.6, env: round, leaf: 'maple', cards: 1750, card: 1.4, blobs: 40, bf: .32, tint: [.84, .94, .8], dbh: 1, fork: { h: 2.2, n: 3, lean: .4, len: 5 }, lean: 2.3 }),
  // the low dark pines along the river in Riverview: broad, flat-topped, blown to one side
  scots: B({ n: 2, h: 8, R: 3.7, base: 1.5, env: t => t < .25 ? .7 + t : Math.pow(1 - t, .42) * 1.12, leaf: 'pine', bark: 'barkConifer', cards: 1300, card: .9, blobs: 30, bf: .34, flat: .5, tint: [.5, .62, .6], dbh: .4, fork: { h: 1.3, n: 2, lean: .34, len: 2.6 }, lean: 1.3, conifer: 1 }),
  // Irishtown: spruce of closed old stands, bare to half its height, and a birch that leans out over the water (towards +x)
  bspruce: C({ n: 2, h: 16, R: 1.75, base: 7.2, env: spire(.7, .3), leaf: 'spruce', gap: .42, per: 7, thin: .1, dbh: .3, droop: .3, tint: [.86, .92, .78] }),
  leanbirch: B({ n: 1, h: 11, R: 2.6, base: 3.4, env: oval, leaf: 'birch', bark: 'barkBirch', cards: 560, card: 1.1, blobs: 20, bf: .42, tint: [1, 1.05, .85], dbh: .24, leader: .35, lean: 3.1 }),
};
let id = 0; for (const [k, s] of Object.entries(SPECIES)) { s.name = k; s.id = id++; }
