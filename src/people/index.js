// People: pedestrians, joggers, dog walkers, parents with strollers, trail cyclists.
//   collide(x,z,r,y) -> null | {nx,nz,depth}     nearby(x,z,r) -> [{x,y,z,heading,speed}]
import { Renderer } from './render.js';
import { made } from '../core/workshop.js';
import { createNav } from './nav.js';
import { createCrowd } from './crowd.js';
import { CHAIR } from './body.js';
export async function create(ctx) {
  const rest = () => new Promise(r => setTimeout(r)), t = [performance.now()], R = new Renderer(ctx, await made('people')); t.push(performance.now()); await rest(); const nav = createNav(ctx); t.push(performance.now()); await rest(); ctx.scene.add(R.group); const crowd = createCrowd(ctx, nav, R), hit = { nx: 0, nz: 0, depth: 0 }; console.log('[people] bodies, paths ms:', (t[1] - t[0]) | 0, (t[2] - t[1]) | 0, JSON.stringify(nav.stats));
  const test = (x, z, r, px, pz, q) => { const dx = x - px, dz = z - pz, D = dx * dx + dz * dz, w = r + q; if (D >= w * w) return; const d = Math.sqrt(D) || .001; if (w - d > hit.depth) { hit.depth = w - d; hit.nx = dx / d; hit.nz = dz / d; } };
  return { crowd, renderer: R, nav,
    collide(x, z, r, y) { hit.depth = 0; const L = crowd.all; for (let i = 0; i < L.length; i++) { const p = L[i]; if (Math.abs(p.x - x) > 2 || Math.abs(p.z - z) > 2 || y !== undefined && Math.abs(p.y - y) > 1.8) continue; test(x, z, r, p.x, p.z, .22); if (p.exK === 2 && p.ex >= 0) test(x, z, r, p.x + Math.sin(p.yaw) * .75, p.z - Math.cos(p.yaw) * .75, .3); else if (p.exK === 1 && p.ex >= 0) test(x, z, r, p.x + Math.cos(p.yaw) * .42 + Math.sin(p.yaw) * .6, p.z + Math.sin(p.yaw) * .42 - Math.cos(p.yaw) * .6, .16); } for (const s of crowd.sets) if (Math.abs(s.x - x) < 3 && Math.abs(s.z - z) < 3) for (let k = -1; k < 2; k++) test(x, z, r, s.x + Math.cos(s.yaw) * CHAIR * k, s.z + Math.sin(s.yaw) * CHAIR * k, k ? .24 : .32); return hit.depth > 0 ? hit : null; },
    nearby(x, z, r) { const o = []; for (const p of crowd.all) if (Math.hypot(p.x - x, p.z - z) < r) o.push({ x: p.x, y: p.y, z: p.z, heading: p.yaw, speed: p.v }); return o; },
    update(dt) { crowd.update(Math.min(dt, .1)); }, settle() { crowd.settle(); } };
}
