// Memory diet. A phone browser closes a page that holds more than roughly half a gigabyte, so on phones (quality 'low') textures are made
// smaller, and everywhere the browser's own copies of pictures and meshes are given back once the graphics chip has them.
// tier: 0 = computer, 1 = phone, 2 = phone on which the page was closed by the browser last time.
export const LEAN = { tier: 0 };
// a canvas, also where there is no page (workshop-worker.js)
export const canvas = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// the pixels of a data texture are only needed until its first upload
export const once = t => { t.onUpdate = () => { t.onUpdate = null; if (!globalThis.__keepGeometry) t.image.data = null; }; return t; };
// a canvas texture that is never redrawn: optionally shrunk, and its canvas emptied after the upload
export function settle(t, k = 1) {
  const c = t.image; if (k < 1) { const s = canvas(Math.round(c.width * k), Math.round(c.height * k)); const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, s.width, s.height); t.image = s; c.width = c.height = 1; }
  t.onUpdate = () => { t.onUpdate = null; t.image.width = t.image.height = 1; }; return t;
}
// vertex arrays of a mesh that never changes
const drop = function () { if (!globalThis.__keepGeometry) this.array = null; };
export const sealed = g => { for (const k in g.attributes) g.attributes[k].onUpload(drop); if (g.index) g.index.onUpload(drop); return g; };

// a BatchedMesh whose shapes are all in: their outlines are measured now, and the numbers given back after the upload
export function sealBatch(b, sphere) { for (let i = 0; i < b._geometryInfo.length; i++) if (b._geometryInfo[i].active !== false) b.getBoundingSphereAt(i, sphere); const g = b.geometry, gone = function () { if (!globalThis.__keepGeometry) this.array = new this.array.constructor(0); }; for (const k in g.attributes) g.attributes[k].onUpload(gone); if (g.index) g.index.onUpload(gone); return b; }

// Was the page closed under the rider? 'riding' is set while the game runs and cleared when the page is left in the ordinary way.
const KEY = 'bikemoncton-riding';
export function detect(low) {
  let crashed = false; try { const v = JSON.parse(sessionStorage.getItem(KEY) || 'null'); crashed = !!v; LEAN.last = v; sessionStorage.removeItem(KEY); } catch { }
  LEAN.tier = low ? crashed ? 2 : 1 : 0; LEAN.crashed = crashed; return LEAN.tier;
}
export function watch(ctx) {
  let live = true; const save = () => { if (live && !document.hidden) try { sessionStorage.setItem(KEY, JSON.stringify({ x: Math.round(ctx.player.pos.x), z: Math.round(ctx.player.pos.z), h: +ctx.player.heading.toFixed(2) })); } catch { } }, clear = () => { try { sessionStorage.removeItem(KEY); } catch { } };
  save(); setInterval(save, 4000); addEventListener('pagehide', () => { live = false; clear(); }); addEventListener('pageshow', () => { live = true; }); document.addEventListener('visibilitychange', () => document.hidden ? clear() : save()); // a page put away in the background may be dropped without that being a crash
}
