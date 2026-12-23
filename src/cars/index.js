// Vehicles, traffic, parked cars, signals and signs.
//   collide(x,z,r,y) -> null | {nx,nz,depth}     nearbyVehicles(x,z,r) -> [{x,y,z,heading,speed,len,wid}]
//   signals: [{x,z,states:[main, cross]}]        signalAt(x,z,heading) -> {state:'red'|'yellow'|'green', dist, left} | null
import { buildGraph, phase, greenLeft } from './graph.js';
import { Traffic } from './traffic.js';
import { buildFleet, PAINTS, WORK, RIG } from './models.js';
import { made, geometry, picture } from '../core/workshop.js';
import { FleetRenderer } from './render.js';
import { createSigns } from './signs.js';
import { createParked, pickPaint } from './parked.js';

export async function create(ctx) {
  const low = ctx.quality === 'low', G = buildGraph(ctx.data), fleet = [], ready = await made('cars'); if (ready) for (const f of ready) fleet.push({ ...f, lod: f.lod.map(geometry), map: picture(f.map, 8, true), mask: picture(f.mask, 4) }); else for (const f of buildFleet(ctx.quality)) { fleet.push(f); if (fleet.length % 3 === 0) await new Promise(r => setTimeout(r)); }
  const by = Object.fromEntries(fleet.map(f => [f.name, f])), R = new FleetRenderer(ctx, fleet), signs = createSigns(ctx, G), parked = createParked(ctx, G, fleet); ctx.scene.add(R.group, signs.group, parked.group);
  const W = { suvA: 26, suvB: 14, sedan: 15, hatch: 11, pickup: 20, minivan: 6, van: 4, boxtruck: 2.2, bus: 1.6, tractor: .5 }, X = { boxtruck: { min: 3 }, bus: { min: 4, max: 6.5, bus: 1 }, tractor: { min: 5, hwy: 9 } }, tr = by.trailer;
  const kinds = Object.keys(W).map(n => { const f = by[n], k = { name: n, f, w: W[n], len: f.len, wid: f.wid, fo: f.fo, wb: f.wb, half: f.len / 2, amax: f.len > 7 ? 1.1 : 1.9, vmax: f.len > 7 ? 27 : 33, ...X[n] }; if (n === 'tractor') { k.hitch = f.hitch; k.trailer = { f: tr, fo: tr.fo, wb: tr.wb, half: tr.len / 2, len: tr.len, wid: tr.wid }; k.len = f.len / 2 - f.hitch + tr.len - tr.fo; } return k; });
  const T = ctx.terrain, ground = (x, z, y, c) => { const k = c.t.link || c.t.conn.to.link; if (k.r.bridge) y = Infinity; /* always the deck: a car that met the crack where a deck begins used to drop through and cross the road below */ else if (y === null) y = T.heightAt(x, z) + .5; return T.groundAt(x, z, y).y; };
  const traffic = new Traffic(G, kinds, { cap: low ? 60 : 120, R: low ? 360 : 480, seed: 20260622, ground });
  traffic.dress = c => { const r = () => traffic.rnd(), n = c.k.name; c.f = c.k.f; c.col = (n === 'bus' ? [1, 1, 1, 0] : pickPaint(r, n === 'van' || n === 'boxtruck' ? WORK : n === 'tractor' ? RIG : PAINTS)).slice(0, 4); c.plate = r() * 64 | 0; c.wk = r() < .3 ? 2 : 0; c.roll = 0; if (c.k.trailer) c.tr = { f: tr, m: c.m2, col: [1, 1, 1, 0], sig: c.sig, plate: r() * 64 | 0, roll: 0, steer: 0, wk: 1 }; };
  let lx = 1e9, lz = 1e9;
  const sync = () => { const p = ctx.player, q = traffic.player, c = ctx.camera, e = c.matrixWorld.elements; q.x = p.pos.x; q.y = p.pos.y; q.z = p.pos.z; q.h = p.heading || 0; q.v = p.speed || 0; q.on = !ctx.shot || !!p.riding || q.v > .1; const l = Math.hypot(e[8], e[10]) || 1; traffic.cam.x = c.position.x; traffic.cam.z = c.position.z; traffic.cam.dx = -e[8] / l; traffic.cam.dz = -e[10] / l; };
  const jumped = () => { const p = ctx.player.pos, j = Math.abs(p.x - lx) + Math.abs(p.z - lz) > 250; lx = p.x; lz = p.z; return j; };
  const draw = () => {
    signs.uT.value = traffic.t % 86400; R.begin(); const L = traffic.cars; for (let i = 0; i < L.length; i++) { const c = L[i]; c.roll = c.odo / c.f.wr % 6.2831853; R.add(c); if (c.tr) { c.tr.roll = c.roll; R.add(c.tr); } }
    for (const o of parked.live) { const l = o.list; if (!R.lot(o)) continue; for (let i = 0; i < l.length; i++) R.add(l[i]); } R.end();
  };
  const hit = (v, x, z, r, y, best, th = v.h, vx = v.x, vz = v.z, len = v.len, wid = v.wid) => { if (y !== undefined && Math.abs(v.y - y) > 2.6) return best; const dx = x - vx, dz = z - vz, hl = len / 2, hw = wid / 2; if (dx * dx + dz * dz > (hl + 1.5 + r) ** 2) return best; const s = Math.sin(th), c = Math.cos(th), f = dx * s - dz * c, u = dx * c + dz * s, ef = hl + r - Math.abs(f), eu = hw + r - Math.abs(u); if (ef <= 0 || eu <= 0) return best; const d = Math.min(ef, eu); if (best && best.depth >= d) return best; const o = best || {}; o.depth = d; o.vehicle = v; if (eu < ef) { const g = u < 0 ? -1 : 1; o.nx = c * g; o.nz = s * g; } else { const g = f < 0 ? -1 : 1; o.nx = s * g; o.nz = -c * g; } return o; };
  const api = {
    graph: G, traffic, parked, fleet, renderer: R,
    collide(x, z, r, y) { let b = signs.collide(x, z, r); for (const c of traffic.cars) { b = hit(c, x, z, r, y, b, c.h, c.x, c.z, c.f.len, c.f.wid); if (c.tr) b = hit(c, x, z, r, y, b, c.th, c.tx, c.tz, tr.len, tr.wid); } parked.each(x, z, 12, c => { b = hit(c, x, z, r, y, b); }); return b; },
    nearbyVehicles(x, z, r) { const o = []; for (const c of traffic.cars) if (Math.hypot(c.x - x, c.z - z) < r) o.push({ x: c.x, y: c.y, z: c.z, heading: c.h, speed: c.v, len: c.k.len, wid: c.k.wid }); parked.each(x, z, r, c => { if (Math.hypot(c.x - x, c.z - z) < r) o.push({ x: c.x, y: c.y, z: c.z, heading: c.h, speed: 0, len: c.len, wid: c.wid }); }); return o; },
    get signals() { return G.clusters.map(c => ({ x: c.x, z: c.z, states: [phase(c, 0, traffic.t), phase(c, 1, traffic.t)] })); },
    signalAt(x, z, heading = ctx.player.heading) { let b = null, bd = 70; for (const cl of G.clusters) { const dx = cl.x - x, dz = cl.z - z, d = Math.hypot(dx, dz); if (d > bd || dx * Math.sin(heading) - dz * Math.cos(heading) < 0) continue; let ax = 0, e = 9; for (const a of cl.app) { const g = Math.abs(Math.atan2(Math.sin(a.k.h1 - heading), Math.cos(a.k.h1 - heading))); if (g < e) { e = g; ax = a.ax; } } if (e > .8) continue; bd = d; b = { state: ['red', 'yellow', 'green'][phase(cl, ax, traffic.t)], dist: d, left: greenLeft(cl, ax, traffic.t), x: cl.x, z: cl.z }; } return b; },
    update(dt) { sync(); const p = ctx.player.pos; if (jumped()) traffic.populate(); signs.stream.update(p.x, p.z, .8); parked.stream.update(p.x, p.z, .8); traffic.update(Math.min(dt, .1)); draw(); },
    settle() { sync(); const p = ctx.player.pos; signs.stream.settle(p.x, p.z); parked.stream.settle(p.x, p.z); if (jumped()) traffic.populate(); draw(); },
  };
  return api;
}
