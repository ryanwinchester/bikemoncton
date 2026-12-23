// Main Street west of downtown: what the map lacks around the dental offices at MacWilliam Lane.
const O = [-1273.6, 732.5], U = [-.583, .812], V = [-.812, -.583]; // u along the front from its north corner, v out towards Main Street
const at = (u, v) => [+(O[0] + U[0] * u + V[0] * v).toFixed(2), +(O[1] + U[1] * u + V[1] * v).toFixed(2)];
const size = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a) / 2; };
export function fixMainWest(d) {
  const p = [[0, .1], [22.6, .1], [23.4, 9.4], [.5, 12.3], [-3.5, 9.5], [-8.6, 3], [-8.2, -5.5], [0, -5.5]].flatMap(q => at(...q)); let id = 9300010;
  d.areas.push({ id: id++, a: size(p), p, t: { amenity: 'parking', surface: 'asphalt' } }); d.areas.sort((a, b) => b.a - a.a);
  const road = (q, service) => { const p = q.flatMap(k => at(...k)); d.roads.push({ id: id++, c: 'service', surface: 'asphalt', car: 1, l: 1, w: 5.4, service, p, n: q.map((_, i) => -(id * 40 + i)) }); };
  road([[-4.5, 3.6], [21.5, 3.4]], 'parking_aisle'); road([[18.6, 4], [18.6, 13]], 'driveway');
}
// the tall conifers behind the offices: [x, z, x, z, step, species, scale]
export const WEST_ROWS = [[1.5, -17.5, 'pine', 1.05], [-2.5, -15.5, 'pine', .85], [-1.8, -20.5, 'redspruce', 1.15]].map(([u, v, n, s]) => { const q = at(u, v); return [q[0], q[1], q[0] + .1, q[1], 1, n, s]; });
