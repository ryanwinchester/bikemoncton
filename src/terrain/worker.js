// The terrain builder again, without a screen: turns "piece k, a, b" into vertex arrays while the page keeps drawing. Same code, same shapes.
import { loadData } from '../core/data.js';
import { create } from './index.js';
import { pack } from '../core/pack.js';
let base = '', T = null; const queue = [], real = self.fetch.bind(self); self.fetch = (u, o) => real(new URL(u, base), o); // file names in the shared code are relative to the page
function run() { while (queue.length) { const [k, a, b] = queue.shift(), g = T.build({ k, a, b }); let r; do r = g.next(); while (!r.done); const moved = []; postMessage({ k, a, b, L: r.value.map(d => ({ ...d, g: pack(d.g, moved) })) }, moved); } }
onmessage = async e => { if (e.data.base) { base = e.data.base; try { const data = await loadData(); T = await create({ data, headless: true, quality: 'high', nobake: e.data.nobake, scene: null, player: { pos: { x: 0, y: 0, z: 0 } }, time: { value: 0 } }); run(); } catch (x) { postMessage({ x: String(x && x.stack || x) }); } return; } queue.push(e.data.p); if (T) run(); };
