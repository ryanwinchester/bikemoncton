// The fountain in the pond of the Wharf Village: one cloud of drops on their curves, a single draw call, moving with the game's clock.
import * as THREE from 'three';
import { POND } from '../core/wharf.js';
const X = -8545, Z = -5381.8;
export function wharfLife(ctx, group) {
  const n = ctx.quality === 'low' ? 1600 : 5200, p = new Float32Array(n * 3), a = new Float32Array(n * 4); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { p.set([X, POND, Z], i * 3); const g = r() * 6.2832, rise = 5.6 + r() * 1.6, T = 2 * rise / 9.81, out = 3.3 * (.7 + r() * .4) / T; a[i * 4] = Math.cos(g) * out; a[i * 4 + 1] = rise; a[i * 4 + 2] = Math.sin(g) * out; a[i * 4 + 3] = r(); } // a funnel: every drop leaves the nozzle outwards and falls on a ring 6 m across
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('aV', new THREE.BufferAttribute(a, 4)); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(X, POND + 1.4, Z), 4.5);
  const M = new THREE.PointsMaterial({ color: 0xe6eef0, size: .05, transparent: true, opacity: .5, depthWrite: false }); M.onBeforeCompile = q => { q.uniforms.uT = ctx.time; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aV; uniform float uT;').replace('#include <begin_vertex>', 'float T=2.*aV.y/9.81, t=fract(uT/T+aV.w)*T; vec3 transformed=position+vec3(aV.x*t,.18+aV.y*t-4.905*t*t,aV.z*t);'); };
  const m = new THREE.Points(G, M); m.renderOrder = 5; m.visible = false; m.name = 'fountain'; group.add(m);
  // broken water where they come down
  const R = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.8, 40, 1).rotateX(-Math.PI / 2).translate(X, POND + .015, Z), new THREE.MeshBasicMaterial({ color: 0xdfe8ea, transparent: true, opacity: .2, depthWrite: false })); R.renderOrder = 4; R.visible = false; group.add(R);
  return { update() { const c = ctx.camera.position, d = (c.x - X) ** 2 + (c.z - Z) ** 2; m.visible = d < 90000; R.visible = d < 40000; } }; }
