// Once the city is put together, its lists are cut to their real length: a list that grew item by item holds room for up to
// sixteen more, and there are several hundred thousand short ones (which roads, walls and houses touch each square of the map).
import { HASHES } from '../terrain/net.js';
const table = m => { if (m) for (const [k, v] of m) if (Array.isArray(v)) m.set(k, v.slice()); };
export function trim(ctx) {
  for (const h of HASHES) table(h.m); HASHES.length = 0; table(ctx.data.roadHash);
  const net = ctx.terrain._?.net, city = ctx.buildings.city, nav = ctx.people.nav; if (net) { table(net.nodes); for (const c of net.roads) for (const k of ['X', 'Z', 'S', 'v']) c[k] = c[k].slice(); }
  if (city) { table(city.grid); table(city.lu); table(city.drv); table(city.shops); }
  if (nav) { table(nav.cells.m); for (const l of nav.lines) { l.c = l.c.slice(); l.cuts = []; } for (const n of nav.nodes) n.e = n.e.slice(); }
}
