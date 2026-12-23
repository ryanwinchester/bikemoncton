// Shapes on their way between threads: the arrays are handed over, not copied.
import { BufferGeometry, BufferAttribute, Sphere, Vector3 } from 'three';
export function pack(g, T) { const o = { a: {} }, one = b => { T.push(b.array.buffer); return [b.array, b.itemSize, b.normalized]; }; for (const n in g.attributes) o.a[n] = one(g.attributes[n]); if (g.index) o.i = one(g.index); const s = g.boundingSphere; if (s) o.s = [s.center.x, s.center.y, s.center.z, s.radius]; return o; }
export function geometry(o) { const g = new BufferGeometry(); for (const n in o.a) g.setAttribute(n, new BufferAttribute(...o.a[n])); if (o.i) g.setIndex(new BufferAttribute(...o.i)); if (o.s) g.boundingSphere = new Sphere(new Vector3(o.s[0], o.s[1], o.s[2]), o.s[3]); return g; }
