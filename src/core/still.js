import { Object3D } from 'three';
// The city stands still: everything in it is modelled in world coordinates and never moves. three.js nevertheless walks through every
// object each frame to work out where it is, and moves its bounding sphere before asking whether it is in view. A group marked still()
// skips both for all that is put into it.
const seen = function (frustum) { const g = this.geometry; if (g.boundingSphere === null) g.computeBoundingSphere(); return frustum.intersectsSphere(g.boundingSphere); }, none = () => {};
const fix = o => { o.matrixAutoUpdate = false; if (o.isMesh && !o.isInstancedMesh && !o.isBatchedMesh) o.intersectsFrustum = seen; };
export function still(g) { g.matrixAutoUpdate = false; g.updateMatrixWorld = none; g.add = function (...objs) { Object3D.prototype.add.apply(this, objs); for (const o of objs) o.traverse?.call(o, fix); return this; }; return g; }
