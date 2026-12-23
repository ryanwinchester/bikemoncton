// Draws every vehicle (moving and parked) with instancing: 3 levels of detail per model, spinning wheels up close, contact shadows, plates.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../core/data.js';

function carMaterial(tex, near, low) {
  const M = near && !low ? new THREE.MeshPhysicalMaterial({ map: tex.map, roughness: 1, metalness: 0, clearcoat: 1, clearcoatRoughness: .04 }) : new THREE.MeshStandardMaterial({ map: tex.map, roughness: 1, metalness: 0 });
  M.onBeforeCompile = s => {
    s.uniforms.maskMap = { value: tex.mask };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iCol; attribute vec4 iSig; varying vec4 vCol; varying vec4 vSig; varying float vSide;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCol = iCol; vSig = iSig; vSide = position.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D maskMap; varying vec4 vCol; varying vec4 vSig; varying float vSide; vec3 mk;')
      .replace('#include <map_fragment>', `vec3 tx = texture2D(map, vMapUv).rgb; mk = texture2D(maskMap, vMapUv).rgb; mk.r = smoothstep(.08, .5, mk.r); diffuseColor.rgb = tx * mix(vec3(1.), vCol.rgb, mk.r);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(mk.g, ${near && !low ? '.42' : '.17'}, mk.r);`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mk.r * vCol.a * .32;')
      .replace('#include <emissivemap_fragment>', `
        if (mk.b > .04) { float red = step(tx.g * 3., tx.r), amb = step(tx.b * 3., tx.r) * (1. - red), wh = (1. - red) * (1. - amb);
          totalEmissiveRadiance += mk.b * (red * vec3(1., .035, .02) * (vSig.x * 5.) + amb * vec3(1., .33, .02) * 6. * (vSide > 0. ? vSig.z : vSig.y) + wh * vec3(1., .97, .9) * 3.4 * vSig.w); }`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n{ float gl = max(mk.r, 1. - step(.12, mk.g)); radiance *= mix(1., 2.2, gl);${near && !low ? ' clearcoatRadiance *= 2.6;' : ''} }`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        ${near && !low ? 'material.clearcoat *= mk.r;' : ''}
        material.specularColor = mix(vec3(.09), material.specularColor, max(mk.r, step(.12, mk.g)));`);
  };
  M.customProgramCacheKey = () => 'car' + (near && !low ? 1 : 0); return M;
}

// ---- wheels: tyre + rim, axis along x, outer face toward +x, radius 1
function wheelGeo(kind) {
  const parts = [], col = (g, c) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g); return g; };
  const lathe = (pts, c, seg = 28) => col(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg).rotateZ(-Math.PI / 2), c); // y -> +x
  const truck = kind === 1, ri = truck ? .66 : .7, w = truck ? .3 : .34; // half width relative to radius
  lathe([[ri, -w], [.8, -w * 1.02], [.93, -w * .96], [.985, -w * .78], [1, -w * .6], [1, w * .6], [.985, w * .78], [.93, w * .96], [.8, w * 1.02], [ri, w * .95]], '#1b1b1b');
  lathe([[ri + .005, w * .95], [ri - .02, w * .97], [ri - .045, w * .8], [ri - .06, w * .3], [ri - .08, -w * .2]], truck ? '#c7cacc' : '#a7abaf');
  lathe([[ri - .08, -w * .2], [.0, -w * .2]], '#0c0c0d', 16); lathe([[.46, w * .02], [.16, w * .02]], '#54575a', 20); // disc
  if (truck) { lathe([[ri - .05, w * .25], [.5, w * .1], [.42, w * .15], [.3, w * .42], [.27, w * .8], [.2, w * .92], [0, w * .92]], '#b5b8ba', 20); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; col(new THREE.CylinderGeometry(.06, .06, .03, 8).rotateZ(-Math.PI / 2).translate(w * .2, Math.cos(a) * .51, Math.sin(a) * .51), '#17181a'); } }
  else {
    const n = kind === 2 ? 10 : 5, tone = kind === 2 ? '#3a3d40' : '#b4b8bc';
    for (let i = 0; i < n; i++) for (const e of n === 5 ? [-1, 1] : [0]) {
      const s = new THREE.Shape(), a0 = .1, a1 = ri - .03, h = n === 5 ? .045 : .05, off = e * .055, sp = e * .13; s.moveTo(a0, off - h); s.lineTo(a1, sp + off - h * .9); s.lineTo(a1, sp + off + h * .9); s.lineTo(a0, off + h);
      const g = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .012, bevelThickness: .015, bevelSegments: 1 }); // XY plane, extruded +z -> turn so z becomes +x
      const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const r = p.getX(k); p.setZ(k, p.getZ(k) - .03 + (r > .5 ? .0 : (.5 - r) * -.12)); }
      g.computeVertexNormals(); g.rotateY(Math.PI / 2).rotateX(Math.PI / 2 + i / n * 6.283).translate(w * .66, 0, 0); col(g, tone);
    }
    lathe([[.17, w * .5], [.165, w * .84], [.12, w * .9], [0, w * .9]], tone, 16); lathe([[.09, w * .9], [.085, w * .93], [0, w * .93]], '#2a2c2e', 12);
  }
  return mergeGeometries(parts);
}

const CAP = { near: 40, mid: 220, far: 900 };
export class FleetRenderer {
  constructor(ctx, fleet) {
    this.ctx = ctx; this.fleet = fleet; this.group = new THREE.Group(); const low = ctx.quality === 'low';
    this.M = low ? [16, 60, 260] : [30, 95, 520]; this.R = this.M.slice(); this.cnt = [0, 0]; this.max = low ? [8, 24] : [15, 46]; this.meshes = [];
    const inst = (geo, mat, cap, extra) => { const m = new THREE.InstancedMesh(geo, mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.cap = cap; for (const [n, s] of extra || []) { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); m[n] = a; } this.group.add(m); return m; };
    for (const f of fleet) {
      const a = carMaterial(f, true, low), b = carMaterial(f, false, low);
      f.mesh = [0, 1, 2].map(d => { const m = inst(f.lod[d], d === 0 ? a : b, [CAP.near, CAP.mid, CAP.far][d], [['iCol', 4], ['iSig', 4]]); m.castShadow = d < 2; m.receiveShadow = d < 2; this.meshes.push(m); return m; });
    }
    const wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .6 }); wm.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', 'float metalnessFactor = smoothstep(.02,.2,vColor.g)*.7; roughnessFactor = mix(.9,.33,smoothstep(.02,.2,vColor.g));'); };
    this.wheels = [0, 1, 2].map(k => { const m = inst(wheelGeo(k), wm, 420); m.castShadow = false; m.receiveShadow = true; this.meshes.push(m); return m; });
    // contact shadow: soft dark patch that grounds each car
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), im = g.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const u = Math.abs(x - 31.5) / 32, v = Math.abs(y - 31.5) / 32, s = t => t < .72 ? 1 : Math.max(0, 1 - (t - .72) / .28), a = s(u) * s(v); im.data[(y * 64 + x) * 4 + 3] = 255 * a * a * .72; } g.putImageData(im, 0, 0);
    const sm = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false });
    this.shadow = inst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sm, 1200); this.shadow.renderOrder = 2; this.meshes.push(this.shadow);
    this.plates(inst);
    this.fr = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere(); this.v = new THREE.Vector3();
  }
  plates(inst) { // New Brunswick plates: white, red lettering. 64 made-up numbers.
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = rng(506), L = 'GHJKLNPRSTVWZ';
    for (let i = 0; i < 64; i++) { const x = (i % 8) * 128, y = (i >> 3) * 64; g.fillStyle = '#eceded'; g.fillRect(x, y, 128, 64); g.fillStyle = '#c3c6c8'; g.fillRect(x, y, 128, 1.5); g.fillStyle = '#b01f29'; g.textAlign = 'center'; g.font = '600 9px Arial'; g.fillText('New Brunswick', x + 64, y + 11); g.font = '700 37px "Arial Narrow", Arial'; g.fillText(L[r() * 13 | 0] + L[r() * 13 | 0] + L[r() * 13 | 0] + ' ' + (100 + r() * 899 | 0), x + 64, y + 48, 112); g.font = '600 8px Arial'; g.fillText('Nouveau-Brunswick', x + 64, y + 60); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: .5 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iPl;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (uv + vec2(mod(iPl, 8.), 7. - floor(iPl / 8.))) / 8.;'); };
    this.plate = inst(new THREE.PlaneGeometry(.305, .152), m, 160, [['iPl', 1]]); this.meshes.push(this.plate);
  }
  begin() {
    const cam = this.ctx.camera; cam.updateMatrixWorld(); this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.k = (62 / cam.fov); this.cx = cam.position.x; this.cy = cam.position.y; this.cz = cam.position.z; for (let i = 0; i < 2; i++) { const R = this.R; if (this.cnt[i] > this.max[i]) R[i] *= Math.max(.8, Math.sqrt(this.max[i] / this.cnt[i])); else if (this.cnt[i] < this.max[i] * .85) R[i] = Math.min(this.M[i], R[i] * 1.01); this.cnt[i] = 0; } for (const m of this.meshes) m.count = 0; // crowded lots: keep only the closest few in full detail
  }
  // a whole block of parked cars at once: is any of it near enough, and in view or close by? (the same tests add() makes for each car)
  lot(o) {
    const l = o.list; if (!l.length) return false; let b = o.ball; if (!b) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const e of l) for (let k = 0; k < 3; k++) { const v = e.m[12 + k]; lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); } b = o.ball = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 12]; }
    const dx = b[0] - this.cx, dy = b[1] - this.cy, dz = b[2] - this.cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) - b[3]; if (d / this.k > this.R[2]) return false; if (d / this.k <= 45) return true; this.sph.center.set(b[0], b[1] + 1, b[2]); this.sph.radius = b[3]; return this.fr.intersectsSphere(this.sph);
  }
  // e: { f: fleet entry, m: Float32Array(16) world matrix, col: [r,g,b,metal], sig: [brake,left,right,drl], plate, roll, steer, wk }
  add(e) {
    const m = e.m, f = e.f, dx = m[12] - this.cx, dy = m[13] - this.cy, dz = m[14] - this.cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) / this.k, R = this.R, l = f.len * .5; if (d - l > R[2]) return;
    this.sph.center.set(m[12], m[13] + 1, m[14]); this.sph.radius = l + 1; const vis = this.fr.intersectsSphere(this.sph); if (!vis && d > 45) return; // behind us, but its shadow may show
    const L = d - l < R[0] * (e.near || 1) ? 0 : d - l < R[1] * (e.near ? .4 : 1) ? 1 : 2; if (L < 2) this.cnt[L]++; const M = f.mesh[L], i = M.count; if (i >= M.cap) return; M.count = i + 1;
    M.instanceMatrix.array.set(m, i * 16); M.iCol.array.set(e.col, i * 4); M.iSig.array.set(e.sig, i * 4);
    if (d < 260) this.blob(e);
    if (L === 0) this.near(e);
  }
  blob(e) {
    const S = this.shadow, i = S.count; if (i >= S.cap) return; S.count++; const a = S.instanceMatrix.array, o = i * 16, m = e.m, w = e.f.wid * 1.22, l = e.f.len * 1.1;
    for (let k = 0; k < 3; k++) { a[o + k] = m[k] * w; a[o + 4 + k] = m[4 + k]; a[o + 8 + k] = m[8 + k] * l; a[o + 12 + k] = m[12 + k] + m[4 + k] * .025; } a[o + 3] = a[o + 7] = a[o + 11] = 0; a[o + 15] = 1;
  }
  near(e) {
    const f = e.f, m = e.m, roll = e.roll || 0, cr = Math.cos(roll), sr = Math.sin(roll);
    for (let q = 0; q < f.axles.length; q++) {
      const ax = f.axles[q]; if (ax === null) continue; const rear = q > 0, st = q === 0 ? -(e.steer || 0) : 0, X = rear && f.rwx ? f.rwx : f.wx, W = rear && f.rww ? f.rww : f.ww, k = f.wheelType === 1 ? 1 : e.wk || 0, H = this.wheels[k], cs = Math.cos(st), sn = Math.sin(st), hw = k === 1 ? .3 : .34;
      for (let s = -1; s <= 1; s += 2) {
        const i = H.count; if (i >= H.cap) return; H.count++; const a = H.instanceMatrix.array, o = i * 16, r = f.wr, sx = W / hw;
        // local basis: X axis outward (s), spin about it, then steer about y
        const x0 = s * cs * sx, x2 = -s * sn * sx, c1 = cr, s1 = sr; // rolled up/forward axes
        const ux = -sn * s1 * 1, uz = -cs * s1; // y axis of the wheel after rolling
        const Y0 = ux * r, Y1 = c1 * r, Y2 = uz * r, z0 = sn * c1 * s * r, z1 = s1 * s * r, z2 = cs * c1 * s * r;
        const px = s * X, py = r, pz = -ax;
        for (let n = 0; n < 3; n++) { const A = m[n], B = m[4 + n], C = m[8 + n]; a[o + n] = A * x0 + C * x2; a[o + 4 + n] = A * Y0 + B * Y1 + C * Y2; a[o + 8 + n] = A * z0 + B * z1 + C * z2; a[o + 12 + n] = A * px + B * py + C * pz + m[12 + n]; } a[o + 3] = a[o + 7] = a[o + 11] = 0; a[o + 15] = 1;
      }
    }
    if (f.plate) { const P = this.plate, i = P.count; if (i >= P.cap) return; P.count++; const a = P.instanceMatrix.array, o = i * 16, y = f.plate[0], z = -f.plate[1] + .012; a.set(m, o); for (let n = 0; n < 3; n++) a[o + 12 + n] = m[4 + n] * y + m[8 + n] * z + m[12 + n]; P.iPl.array[i] = e.plate || 0; }
  }
  end() {
    for (const m of this.meshes) { m.visible = m.count > 0; if (!m.count) continue; const up = (a, s) => { a.clearUpdateRanges(); a.addUpdateRange(0, m.count * s); a.needsUpdate = true; }; up(m.instanceMatrix, 16); if (m.iCol) { up(m.iCol, 4); up(m.iSig, 4); } if (m.iPl) up(m.iPl, 1); }
  }
}
