// Work that does not need the map is handed to background threads the moment the page opens; made(name) waits for the result.
// Where that is impossible (old browser, blocked worker) it gives null and the caller does the work itself, as before.
import { Texture, SRGBColorSpace } from 'three';
import { geometry } from './pack.js';
import { LEAN, sealed } from './lean.js';
const got = new Map();
export function openWorkshop(quality) {
  const BENCHES = [['ground', 'leaves', 'cars'], ['plants', 'walls', 'people']];
  for (const jobs of BENCHES) {
    const done = {}; for (const j of jobs) got.set(j, new Promise(r => done[j] = r)); const fail = () => { for (const j of jobs) done[j](null); };
    if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined') { fail(); continue; }
    try { const w = new Worker(new URL('./workshop-worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => { if (e.data.x) console.warn('[workshop]', e.data.j, e.data.x); done[e.data.j](e.data.r || null); }; w.onerror = e => { console.warn('[workshop]', e.message); fail(); }; w.postMessage({ quality, tier: LEAN.tier, jobs, base: new URL(import.meta.env.BASE_URL, location.href).href }); setTimeout(fail, 30000); } catch (e) { fail(); }
  }
}
export async function made(name) { const p = got.get(name); if (!p) return null; const r = await p; got.delete(name); return r; } // given out once, so nothing is kept twice
export { geometry };
export function picture(bitmap, aniso, srgb) { const t = new Texture(bitmap); t.flipY = false; if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; bitmap.close(); t.image = { width: 1, height: 1 }; }; return t; }
// The ground is built by a second copy of the terrain code in a thread of its own, on computers with the memory and the processor cores
// for it. If that thread fails, live turns false and the page builds the ground itself.
export function terrainHelper(nobake, force) {
  if (LEAN.tier || typeof Worker === 'undefined' || !force && ((navigator.hardwareConcurrency || 2) < 4 || (navigator.deviceMemory || 8) < 4)) return null; const h = { live: true, take: null, shape: g => sealed(geometry(g)) };
  try { const w = new Worker(new URL('../terrain/worker.js', import.meta.url), { type: 'module' }), lost = m => { console.warn('[terrain] thread', m); h.live = false; w.terminate(); }; w.onmessage = e => { const d = e.data; if (d.x) lost(d.x); else h.take(d.k, d.a, d.b, d.L); }; w.onerror = e => lost(e.message); w.postMessage({ base: new URL(import.meta.env.BASE_URL, location.href).href, nobake }); h.ask = (k, a, b) => w.postMessage({ p: [k, a, b] }); } catch { return null; } return h;
}
