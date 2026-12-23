// Runs beside the page while the map downloads: paints the leaf, bark and wall pictures, grows the trees, builds the car models and the
// people's bodies. None of that needs the map, and it used to hold up everything else. See workshop.js for the other end.
import { LEAN } from './lean.js';
const pack = (g, T) => { const o = { a: {} }, one = b => { T.push(b.array.buffer); return [b.array, b.itemSize, b.normalized]; }; for (const n in g.attributes) o.a[n] = one(g.attributes[n]); if (g.index) o.i = one(g.index); return o; };
const JOBS = {
  async leaves(quality, T) { const { paintTextures } = await import('../trees/textures.js'), r = paintTextures(quality); for (const m of r.mips) T.push(m.data.buffer); return r; },
  async walls(quality, T) { const { paintWalls } = await import('../buildings/textures.js'), r = await paintWalls(false); T.push(r.data.buffer); return r; },
  async ground(quality, T, base) { const TS = LEAN.tier ? 512 : 1024, N = 9, im = await createImageBitmap(await (await fetch(base + 'terrain/ground.webp')).blob()), g = new OffscreenCanvas(TS, TS * N).getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, TS, TS * N); im.close(); const d = g.getImageData(0, 0, TS, TS * N).data; T.push(d.buffer); return d; },
  async plants(quality, T) { const { SPECIES } = await import('../trees/species.js'), o = {}; for (const [n, s] of Object.entries(SPECIES)) { o[n] = []; for (let k = 0; k < s.n; k++) o[n].push(s.grow(s, 1234 + s.id * 31 + k * 977).map(g => pack(g, T))); } return o; },
  async people(quality, T) { const { build, NAMES } = await import('../people/body.js'), o = []; for (const n of NAMES) for (const l of [0, 1, 2]) o.push(pack(build(n, l), T)); return o; },
  async cars(quality, T) { const { buildFleet } = await import('../cars/models.js'), o = []; for (const f of buildFleet(quality)) { const im = async t => { const b = await createImageBitmap(t.image, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); T.push(b); return b; }; o.push({ ...f, lod: f.lod.map(g => pack(g, T)), map: await im(f.map), mask: await im(f.mask) }); } return o; },
};
onmessage = async e => { const { quality, tier, jobs, base } = e.data; LEAN.tier = tier; for (const j of jobs) { const T = []; try { const r = await JOBS[j](quality, T, base); postMessage({ j, r }, [...new Set(T)]); } catch (x) { postMessage({ j, x: String(x) }); } } close(); };
