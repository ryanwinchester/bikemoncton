// Draws everybody: one batch for all skinned parts (three levels of detail), one for its shadows, one for the farthest
// people as billboards made from the same bodies, one for the soft contact shadows. All movement happens in the vertex shader.
import * as THREE from 'three';
import { sealBatch } from '../core/lean.js';
import { bake, CLIP, FR, NB, J, B } from './rig.js';
import { build, NAMES, ID, S } from './body.js';
import { geometry } from '../core/workshop.js';
export const CAP = 176, ND = 5, NS = 7; // people and things; texels of motion and of looks for each

const PARS = `
uniform highp sampler2D uBones, uDyn, uStat; uniform float uRows;
attribute vec4 bone; attribute vec4 weight; attribute vec4 aux;
varying vec3 vB; varying vec3 vBN; varying vec4 vA; flat varying int vP;
mat4 boneAt(float b, vec4 rows, float ph){ float r = b < 3.5 || b > 11.5 ? rows.x : b < 5.5 ? rows.w : b < 8.5 ? rows.y : rows.z, y = (r + ph + .5) / uRows, u = b * 3.;
  vec4 a = textureLod(uBones, vec2((u + .5) / ${NB * 3}., y), 0.), c = textureLod(uBones, vec2((u + 1.5) / ${NB * 3}., y), 0.), d = textureLod(uBones, vec2((u + 2.5) / ${NB * 3}., y), 0.); return transpose(mat4(a, c, d, vec4(0., 0., 0., 1.))); }
mat4 skinOf(vec4 rows, float ph){ mat4 m = boneAt(bone.x, rows, ph) * weight.x; if (weight.y > 0.) m += boneAt(bone.y, rows, ph) * weight.y; if (weight.z > 0.) m += boneAt(bone.z, rows, ph) * weight.z; if (weight.w > 0.) m += boneAt(bone.w, rows, ph) * weight.w; return m; }
`;
const VERT = `
int pid = int(getIndirectIndex(gl_DrawID)); vP = pid; vec4 D0 = texelFetch(uDyn, ivec2(0, pid), 0), D1 = texelFetch(uDyn, ivec2(1, pid), 0), D4 = texelFetch(uDyn, ivec2(4, pid), 0);
mat4 skM = skinOf(texelFetch(uDyn, ivec2(2, pid), 0), D1.z); if (D1.y < .999) skM = skM * D1.y + skinOf(texelFetch(uDyn, ivec2(3, pid), 0), D1.w) * (1. - D1.y);
float hc = cos(D0.w) * D1.x, hs = sin(D0.w) * D1.x; mat4 batchingMatrix = mat4(hc, 0., hs, 0., 0., D1.x, 0., 0., -hs, 0., hc, 0., D0.xyz, 1.);
vec3 skP = position + normal * aux.z * D4.x, skN = normal; vB = position; vBN = normal; vA = aux;
{ float hw = 0.; for (int i = 0; i < 4; i++) hw += (bone[i] > 3.5 && bone[i] < 5.5) ? weight[i] * (bone[i] > 4.5 ? 1. : .4) : 0.; if (hw > 0. && D4.z != 0.) { float a = -D4.z * hw, c = cos(a), s = sin(a); skP.z -= .01; skP.xz = vec2(c * skP.x + s * skP.z, c * skP.z - s * skP.x); skP.z += .01; skN.xz = vec2(c * skN.x + s * skN.z, c * skN.z - s * skN.x); } }
`;
const FRAG = `
uniform highp sampler2D uStat, uDyn; uniform sampler2D uFace; varying vec3 vB; varying vec3 vBN; varying vec4 vA; flat varying int vP; float pRough; vec3 pBump;
vec3 st(int i){ return texelFetch(uStat, ivec2(i, vP), 0).rgb; } float sw(int i){ return texelFetch(uStat, ivec2(i, vP), 0).a; }
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float ln(float d, float w, float a){ return 1. - smoothstep(w - a, w + a, abs(d)); }
vec3 cloth(vec3 c, vec3 c2, float code, float slot){
  float a = fwidth(vB.y) + 1e-4, ax = fwidth(vB.x) + 1e-4, front = step(vBN.z, .1), torso = 1. - step(.182, abs(vB.x) - .02 * step(vB.y, 1.) ); int k = int(code + .5);
  if (slot > 1.5) { if (k == 7) { float side = ln(abs(abs(vB.x) - .155), .0015, ax); c *= .86 + .3 * smoothstep(.35, .7, n3(vec3(vB.x * 9., vB.y * 3., vB.z * 9.))) + .1 * n3(vB * 420.); c = mix(c, c * 1.35, .55 * smoothstep(.09, .0, abs(vB.y - .70)) * step(vBN.z, -.3)); }
    else if (k == 6) { vec2 g = vec2(atan(vB.x, vB.z) * 5.2, vB.y * 17.); vec2 i = floor(g), f = fract(g) - .5; vec2 o = vec2(h3(vec3(i, 1.)), h3(vec3(i, 7.))) * .5 - .25; float r = length(f - o); c = mix(c, c2, (1. - smoothstep(.13, .13 + a * 22., r)) * .9); }
    return c; }
  if (k == 1) { float y = vB.y * 20.; c = mix(c, c2, smoothstep(.5 - a * 20., .5 + a * 20., abs(fract(y) - .5) * 2.) ); }
  else if (k == 8) { float y = vB.y * 38.; c = mix(c, c2, smoothstep(.62 - a * 38., .62 + a * 38., abs(fract(y) - .5) * 2.)); }
  else if (k == 2) { float u = abs(fract(vB.x * 11.) - .5) * 2., v = abs(fract(vB.y * 11.) - .5) * 2.; c = mix(c, c2, .5 * smoothstep(.45 - ax * 22., .45 + ax * 22., u)); c = mix(c, c2, .5 * smoothstep(.45 - a * 22., .45 + a * 22., v)); c = mix(c, vec3(.75), .35 * (ln(u - .2, .035, ax * 22.) + ln(v - .2, .035, a * 22.)) ); }
  else if (k == 5) c = mix(c, c2, smoothstep(.150 - ax, .150 + ax, abs(vB.x) - (vB.y - 1.40) * -.35 * step(1.3, vB.y)) );
  else if (k == 6) { vec2 g = vec2(atan(vB.x, vB.z) * 5.2, vB.y * 17.); vec2 i = floor(g), f = fract(g) - .5; vec2 o = vec2(h3(vec3(i, 1.)), h3(vec3(i, 7.))) * .5 - .25; float r = length(f - o); c = mix(c, c2, (1. - smoothstep(.13, .13 + a * 22., r)) * .9); }
  if (k == 4 && torso * front > .5) { float w = .026 + .030 * smoothstep(1.0, 1.42, vB.y) + .02 * smoothstep(1.0, .87, vB.y); c = mix(c2 * (vB.y > .87 ? 1. : .5), c, smoothstep(w - ax, w + ax, abs(vB.x))); c *= 1. - .35 * ln(abs(vB.x) - w - .003, .003, ax); }
  if ((k == 3 || k == 2) && torso * front > .5) { c *= 1. - .3 * ln(vB.x - .016, .0013, ax); float by = abs(fract(vB.y * 11.5) - .5) / 11.5; c = mix(c, vec3(.7), (1. - smoothstep(.004, .004 + a, length(vec2(vB.x, .0435 - by)))) * .7); }
  if (k == 9 && torso * front > .5) { c *= 1. - .55 * ln(vB.x, .0025, ax); float p = max(abs(abs(vB.x) - .085) - .05, abs(vB.y - 1.0) - .065); c *= 1. - .22 * ln(p, .0025, ax); }
  return c; }
`;
const COLOR = `
{ float sl = floor(vA.x + .5), ao = vA.y, near = 1. - smoothstep(5., 26., vViewPosition.z); vec3 c; pRough = .88; pBump = vec3(0.); float bump = 0.;
  if (sl < .5 || sl == 6.) { vec3 sk = st(0); c = sk; pRough = .52; c *= .94 + .12 * n3(vB * 60.);
    if (sl == 6.) { vec2 uv = vec2(vB.x / .17 + .5, (vB.y - 1.515) / .19), e = vec2(.5, 1.); float f = smoothstep(.02, -.03, vB.z); vec2 q = clamp(uv, .01, .99) * e; vec3 T = texture2D(uFace, q).rgb, U = texture2D(uFace, q + vec2(.5, 0.)).rgb; vec3 hr = st(3); float hm = dot(hr, vec3(.33));
      c *= mix(1., .45 + 1.1 * T.r, f); c = mix(c, c * vec3(.93, .60, .56), T.b * f * .85); c = mix(c, hr * .75, T.g * f * .85); c = mix(c, mix(c, hr, .55 + .35 * step(.45, sw(0))) * .8, U.b * f * sw(0)); vec3 iris = hm > .12 ? vec3(.07, .11, .14) : vec3(.035, .018, .01); c = mix(c, min(vec3(.62, .60, .57), .22 + sk * 1.1), U.r * f); c = mix(c, iris, U.g * f); pRough = mix(pRough, .18, U.r * f); c *= 1. + .10 * f * smoothstep(.02, .0, abs(abs(vB.x) - .042)) * smoothstep(.03, .0, abs(vB.y - 1.60)) * vec3(1., -.6, -.6); }
    c *= mix(vec3(.62, .40, .34), vec3(1.), ao); ao = 1.; }
  else if (sl == 1. || sl == 2.) { c = cloth(sl == 1. ? st(1) : st(2), st(6), sl == 1. ? sw(1) : sw(2), sl); pRough = .92; if (near > .01) { vec3 p = vB; float s1 = sw(5) * 17.; bump = (n3(vec3(p.x * 13., p.y * 21. + p.x * 9., p.z * 13.) + s1) * .0095 + n3(vec3(p.x * 34. + p.y * 12., p.y * 40., p.z * 34.) + s1) * .0032) * near; c *= .95 + .1 * n3(p * vec3(700., 900., 700.)); } }
  else if (sl == 3.) { vec3 hr = st(3); float s = n3(vec3(vA.w * 480., vB.y * 9., 3.)), t = n3(vec3(vA.w * 210., vB.y * 5., 9.)); c = hr * (.55 + .55 * s + .35 * t); bump = t * .003 * near; pRough = .62; }
  else if (sl == 4.) { c = st(4); pRough = .75; bump = n3(vB * 90.) * .0008 * near; }
  else if (sl == 5.) { c = st(5); pRough = .8; bump = n3(vB * vec3(26., 34., 26.)) * .003 * near; }
  else if (sl == 7.) { c = vec3(.62, .61, .58); } else if (sl == 8.) { c = vec3(.022, .022, .024); pRough = .5; } else if (sl == 9.) { c = vec3(.36, .37, .38); pRough = .38; } else { c = st(6); }
  diffuseColor.rgb = c * mix(.42, 1., ao);
  if (bump != 0.) { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); pBump = vec3(dFdx(bump), dFdy(bump), 1.); }
}`;
const NORMAL = `if (pBump.z > 0.) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec3 g = sign(dt) * (pBump.x * r1 + pBump.y * r2); normal = normalize(abs(dt) * normal - g * .9); }`;

function faceTexture() { // two tiles. Left: shade, brows, lips. Right: eye white, iris, beard area. Front view, x across .17 m, y from 1.515 to 1.705
  const N = 512, c = document.createElement('canvas'); c.width = N * 2; c.height = N; const g = c.getContext('2d'); g.fillStyle = 'rgb(128,0,0)'; g.fillRect(0, 0, N, N); g.fillStyle = '#000'; g.fillRect(N, 0, N, N); const X = x => (x / .17 + .5) * N, Y = y => N - (y - 1.515) / .19 * N, U = N / .17;
  const add = f => { g.globalCompositeOperation = 'lighter'; f(); g.globalCompositeOperation = 'source-over'; }, mul = f => { g.globalCompositeOperation = 'multiply'; f(); g.globalCompositeOperation = 'source-over'; };
  const blob = (x, y, rx, ry, col, o = 0) => { g.save(); g.translate(X(x) + o, Y(y)); g.scale(rx * U, ry * U); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, col); r.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  mul(() => { for (const s of [-1, 1]) { blob(.032 * s, 1.6435, .024, .013, 'rgba(105,255,255,.75)'); blob(.024 * s, 1.632, .014, .006, 'rgba(150,255,255,.5)'); blob(.0085 * s, 1.5955, .0052, .0032, 'rgba(20,255,255,1)'); blob(.017 * s, 1.603, .005, .012, 'rgba(150,255,255,.5)'); blob(.03 * s, 1.588, .008, .02, 'rgba(190,255,255,.35)'); } blob(0, 1.5625, .02, .005, 'rgba(120,255,255,.6)'); blob(0, 1.589, .012, .004, 'rgba(120,255,255,.45)'); });
  for (const s of [-1, 1]) {
    const e = (o, f, k = 1) => { g.beginPath(); g.moveTo(X(.0185 * s) + o, Y(1.6385)); g.bezierCurveTo(X(.024 * s) + o, Y(1.6385 + .0088 * k), X(.036 * s) + o, Y(1.6385 + .0092 * k), X(.0452 * s) + o, Y(1.6405)); g.bezierCurveTo(X(.038 * s) + o, Y(1.6352), X(.026 * s) + o, Y(1.6345), X(.0185 * s) + o, Y(1.6385)); g.closePath(); g.fillStyle = f; g.fill(); };
    e(0, 'rgb(118,0,0)'); g.save(); e(N, 'rgb(205,0,0)'); g.clip(); blob(.0318 * s, 1.6401, .0062, .0062, 'rgba(120,255,0,1)', N); g.fillStyle = 'rgb(30,255,0)'; g.beginPath(); g.arc(X(.0318 * s) + N, Y(1.6401), .0049 * U, 0, 7); g.fill(); g.fillStyle = 'rgba(0,60,0,.5)'; g.fillRect(N, Y(1.6462), N, .0022 * U); g.restore();
    g.lineCap = 'round'; g.strokeStyle = 'rgba(22,0,0,.95)'; g.lineWidth = .0016 * U; g.beginPath(); g.moveTo(X(.0185 * s), Y(1.6388)); g.bezierCurveTo(X(.024 * s), Y(1.6475), X(.036 * s), Y(1.6479), X(.0462 * s), Y(1.6408)); g.stroke(); g.strokeStyle = 'rgba(70,0,0,.5)'; g.lineWidth = .0010 * U; g.beginPath(); g.moveTo(X(.020 * s), Y(1.644)); g.bezierCurveTo(X(.026 * s), Y(1.6512), X(.037 * s), Y(1.6512), X(.047 * s), Y(1.6442)); g.stroke();
    add(() => { for (let i = 0; i < 60; i++) { const t = i / 59, x = .0135 + t * .036, y = 1.6555 + .0062 * Math.sin(Math.min(1, t * 1.35) * 1.9) - .004 * t * t, l = .0052 * (1 - .55 * t); g.strokeStyle = 'rgba(0,150,0,.55)'; g.lineWidth = .0011 * U; g.beginPath(); g.moveTo(X(x * s), Y(y - .0018)); g.lineTo(X((x + l * (.35 + .8 * t)) * s), Y(y + l * (.75 - .8 * t))); g.stroke(); } });
  }
  add(() => { g.fillStyle = 'rgb(0,0,215)'; g.filter = 'blur(3px)'; g.beginPath(); g.moveTo(X(-.0245), Y(1.5737)); g.bezierCurveTo(X(-.013), Y(1.5792), X(-.006), Y(1.5822), X(0), Y(1.5802)); g.bezierCurveTo(X(.006), Y(1.5822), X(.013), Y(1.5792), X(.0245), Y(1.5737)); g.bezierCurveTo(X(.014), Y(1.5636), X(-.014), Y(1.5636), X(-.0245), Y(1.5737)); g.fill(); g.filter = 'none'; }); g.strokeStyle = 'rgba(38,0,130,.9)'; g.lineWidth = .0013 * U; g.beginPath(); g.moveTo(X(-.0245), Y(1.574)); g.bezierCurveTo(X(-.012), Y(1.5722), X(-.004), Y(1.5745), X(0), Y(1.573)); g.bezierCurveTo(X(.004), Y(1.5745), X(.012), Y(1.5722), X(.0245), Y(1.574)); g.stroke();
  add(() => { g.filter = 'blur(12px)'; g.fillStyle = 'rgb(0,0,255)'; g.beginPath(); g.moveTo(N + X(-.09), Y(1.612)); g.lineTo(N + X(-.058), Y(1.600)); g.lineTo(N + X(-.036), Y(1.583)); g.lineTo(N + X(-.014), Y(1.5905)); g.lineTo(N + X(.014), Y(1.5905)); g.lineTo(N + X(.036), Y(1.583)); g.lineTo(N + X(.058), Y(1.600)); g.lineTo(N + X(.09), Y(1.612)); g.lineTo(N + X(.09), N); g.lineTo(N + X(-.09), N); g.fill(); g.filter = 'none'; }); mul(() => blob(0, 1.5735, .021, .0055, 'rgba(255,255,20,1)', N));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

export class Renderer {
  constructor(ctx, ready) {
    this.ctx = ctx; const low = ctx.quality === 'low'; this.group = new THREE.Group(); this.group.name = 'people'; this.R0 = low ? [6, 20, 60, 170] : [11, 36, 85, 270]; this.R = this.R0.slice(); this.max = low ? [3, 10] : [7, 22]; this.cnt = [0, 0];
    const T0 = performance.now(), bones = bake(), tex = (w, a) => { const t = new THREE.DataTexture(a, w, CAP, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
    this.dyn = new Float32Array(CAP * ND * 4); this.stat = new Float32Array(CAP * NS * 4); this.tDyn = tex(ND, this.dyn); this.tStat = tex(NS, this.stat); this.parts = Array.from({ length: CAP }, () => []); this.far = new Float32Array(CAP); // billboard kind
    const U = this.U = { uBones: { value: bones }, uDyn: { value: this.tDyn }, uStat: { value: this.tStat }, uRows: { value: bones.image.height }, uFace: { value: faceTexture() } };
    const geos = [], lods = low ? [0, 1, 2] : [0, 1, 2]; let nv = 0, ni = 0; for (const n of NAMES) for (const l of lods) { const g = ready ? geometry(ready[geos.length]) : build(n, l); geos.push(g); nv += g.attributes.position.count; ni += g.index.count; }
    const hookV = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + PARS).replace('#include <batching_vertex>', VERT).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = mat3(skM) * skN;').replace('#include <begin_vertex>', 'vec3 transformed = (skM * vec4(skP, 1.)).xyz;'); };
    const M = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }); M.onBeforeCompile = s => { hookV(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG).replace('#include <map_fragment>', COLOR).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = pRough;').replace('#include <normal_fragment_maps>', NORMAL); }; M.customProgramCacheKey = () => 'people';
    const D = new THREE.MeshDepthMaterial(); D.onBeforeCompile = hookV; D.customProgramCacheKey = () => 'peopleD';
    const b = this.batch = new THREE.BatchedMesh(2048, nv, ni, M); this.lod = geos.map(g => { const i = b.addGeometry(g), f = b._geometryInfo[i], c = g.index.count; g.dispose(); return [f.start * 4, c]; }); sealBatch(b, new THREE.Sphere()); b.customDepthMaterial = D; b.castShadow = b.receiveShadow = true; b.frustumCulled = false; b.matrixAutoUpdate = false; this.group.add(b); b.name = 'people';
    const list = () => ({ n: 0, s: new Int32Array(2048), c: new Int32Array(2048), p: new Uint32Array(2048) }); this.main = list(); this.shade = list(); const load = L => { b._multiDrawStarts.set(L.s); b._multiDrawCounts.set(L.c); b._multiDrawCount = L.n; b._indirectTexture.image.data.set(L.p); b._indirectTexture.needsUpdate = true; }; b.onBeforeRender = () => load(this.main); b.onBeforeShadow = () => load(this.shade);
    const T1 = performance.now(); const T2 = performance.now(); this.load = load; this.fr = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere(); this.bones = bones; this.hookV = hookV; this.blobs(); this.boards(low); console.log('[people] shapes, billboards ms:', T1 - T0 | 0, performance.now() - T2 | 0);
  }
  blobs() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(8,10,14,.62)'); r.addColorStop(.45, 'rgba(8,10,14,.30)'); r.addColorStop(1, 'rgba(8,10,14,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, toneMapped: false }), CAP); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.renderOrder = 2; this.blob = m; m.count = 0; this.group.add(m); }
  // billboards: 4 kinds x 8 moments x 8 directions, drawn once from the real bodies. rgb = how much skin, top, bottom; alpha = cover
  boards(low) {
    const { renderer } = this.ctx, CW = low ? 28 : 56, CH = low ? 32 : 64, W = CW * 16, H = CH * 16, rt = new THREE.WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 4 }), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-.875, .875 + 1.75 * 15, .0, 2 * 16, -50, 50);
    const mat = new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: '#include <common>\n#include <batching_pars_vertex>\n' + PARS + 'void main(){' + VERT + ' gl_Position = projectionMatrix * viewMatrix * batchingMatrix * skM * vec4(skP, 1.); }', fragmentShader: 'varying vec4 vA; void main(){ float s = floor(vA.x + .5); gl_FragColor = vec4(s < .5 || s == 6. ? 1. : 0., s == 1. ? 1. : 0., s == 2. ? 1. : 0., 1.); }' }), b = this.batch, keep = b.material, shad = b.castShadow; b.removeFromParent(); sc.add(b); b.material = mat;
    cam.bottom = 0; cam.top = 32; cam.updateProjectionMatrix(); const dress = [['teeM', 'shorts', 'headM', 'short'], ['longM', 'pants', 'headM', 'short'], ['teeF', 'skirt', 'headF', 'long']], prev = renderer.getRenderTarget(), pc = new THREE.Color(), pa = renderer.getClearAlpha(); renderer.getClearColor(pc); renderer.setClearColor(0, 0); const ac = renderer.autoClear, sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.autoClear = false;
    for (let k = 0; k < 4; k++) { const L = this.main; L.n = 0; for (let f = 0; f < 8; f++) for (let y = 0; y < 8; y++) { const pid = f * 8 + y, cell = k * 64 + pid, cx = cell % 16 * 1.75, cy = (cell >> 4) * 2 + .04; let c = 'walk0', ph = f * 8, P = dress[k] || dress[1], o = pid * ND * 4; if (k === 3) { [c, ph] = [['stand0', 10], ['stand5', 20], ['sit0', 5], ['sit1', 5], ['jog0', 4], ['jog0', 20], ['cycle0', 6], ['cycle0', 38]][f]; if (f > 3) P = dress[0]; }
        this.dyn.set([cx, cy, 0, y * Math.PI / 4, 1, 1, ph, 0, CLIP[c], CLIP[c], CLIP[c], CLIP[c], 0, 0, 0, 0, 0, 1, 0, 0], o); for (const n of P) this.push(L, pid, ID[n], 1); if (k === 3 && f > 5) { const q = 64 + pid, w = CLIP.wheels; this.dyn.set([cx, cy, 0, y * Math.PI / 4, 1, 1, ph, 0, w, w, w, w, 0, 0, 0, 0, 0, 1, 0, 0], q * ND * 4); this.push(L, q, ID.bicycle, 1); } }
      this.tDyn.needsUpdate = true; renderer.render(sc, cam); }
    renderer.setRenderTarget(prev); renderer.setClearColor(pc, pa); renderer.autoClear = ac; renderer.shadowMap.enabled = sm; b.material = keep; b.castShadow = shad; b.removeFromParent(); this.group.add(b); this.main.n = 0; mat.dispose(); this.dyn.fill(0); this.atlas = rt;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.875, 0, 0, .875, 0, 0, .875, 2, 0, -.875, 2, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.iA = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); this.iB = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); for (const a of [this.iA, this.iB]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', this.iA); g.setAttribute('iB', this.iB); g.instanceCount = 0;
    const m = new THREE.MeshStandardMaterial({ roughness: .9, alphaToCoverage: true }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uStat: this.U.uStat, uAtlas: { value: rt.texture } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform highp sampler2D uStat; attribute vec4 iA, iB; varying vec2 vQ; varying float vX; flat varying vec3 c0, c1, c2, c3; flat varying float vFade;')
        .replace('#include <beginnormal_vertex>', 'int pid = int(iB.x); vec3 to = cameraPosition - iA.xyz; to.y = 0.; to = normalize(to); vec3 rt = vec3(to.z, 0., -to.x); vec3 objectNormal = to; c0 = texelFetch(uStat, ivec2(0, pid), 0).rgb; c1 = texelFetch(uStat, ivec2(1, pid), 0).rgb; c2 = texelFetch(uStat, ivec2(2, pid), 0).rgb; c3 = texelFetch(uStat, ivec2(3, pid), 0).rgb; vFade = iB.w;')
        .replace('#include <begin_vertex>', 'float dir = mod(floor((iA.w - atan(-to.x, to.z)) / .7853982 + .5), 8.), cell = iB.y + dir; vQ = (vec2(mod(cell, 16.), floor(cell / 16.)) + vec2(position.x / 1.75 + .5, position.y * .5)) / 16.; vX = position.x; vec3 transformed = iA.xyz + (rt * position.x + vec3(0., position.y - .04, 0.)) * iB.z;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAtlas; varying vec2 vQ; varying float vX; flat varying vec3 c0, c1, c2, c3; flat varying float vFade;').replace('#include <map_fragment>', 'vec4 q = texture2D(uAtlas, vQ); if (q.a < .12) discard; vec3 w = q.rgb / q.a; diffuseColor = vec4((c0 * w.r + c1 * w.g + c2 * w.b + c3 * max(0., 1. - w.r - w.g - w.b)) * .82, smoothstep(.15, .6, q.a) * vFade);')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + vec3(clamp(vX * 4., -.9, .9), .1, 0.));'); }; m.customProgramCacheKey = () => 'peopleFar';
    const q = this.board = new THREE.Mesh(g, m); q.frustumCulled = false; q.matrixAutoUpdate = false; q.castShadow = false; this.group.add(q);
  }
  push(L, pid, part, lod) { const i = L.n; if (i >= 2048) return; const e = this.lod[part * 3 + lod]; L.s[i] = e[0]; L.c[i] = e[1]; L.p[i] = pid; L.n = i + 1; }
  begin() {
    const cam = this.ctx.camera; cam.updateMatrixWorld(); this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.k = 62 / cam.fov; this.cx = cam.position.x; this.cy = cam.position.y; this.cz = cam.position.z; this.main.n = this.shade.n = 0; this.nb = this.nf = 0;
    for (let i = 0; i < 2; i++) { const R = this.R; if (this.cnt[i] > this.max[i]) R[i] *= Math.max(.8, Math.sqrt(this.max[i] / this.cnt[i])); else if (this.cnt[i] < this.max[i] * .85) R[i] = Math.min(this.R0[i], R[i] * 1.01); this.cnt[i] = 0; }
  }
  // one person or thing; blob: size of its contact shadow; kind: billboard cell, negative = none
  add(pid, x, y, z, yaw, scale, fade, blob, kind) {
    const dx = x - this.cx, dy = y - this.cy, dz = z - this.cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz), D = d / this.k, R = this.R; if (D > R[3]) return; this.sph.center.set(x, y + .9, z); this.sph.radius = 1.5; const seen = this.fr.intersectsSphere(this.sph), P = this.parts[pid];
    if (seen) { if (D < R[2]) { const l = D < R[0] ? 0 : D < R[1] ? 1 : 2; if (l < 2) this.cnt[l]++; for (let i = 0; i < P.length; i++) this.push(this.main, pid, P[i], l); } else if (kind >= 0) { const i = this.nf++, a = this.iA.array, b = this.iB.array; a[i * 4] = x; a[i * 4 + 1] = y; a[i * 4 + 2] = z; a[i * 4 + 3] = yaw; b[i * 4] = pid; b[i * 4 + 1] = kind; b[i * 4 + 2] = scale; b[i * 4 + 3] = fade; } }
    if (d < 42) { const l = d < 16 ? 1 : 2; for (let i = 0; i < P.length; i++) this.push(this.shade, pid, P[i], l); }
    if (blob && d < 60 && seen) { const a = this.blob.instanceMatrix.array, o = this.nb++ * 16; a[o] = a[o + 10] = blob; a[o + 1] = a[o + 2] = a[o + 3] = a[o + 4] = a[o + 6] = a[o + 7] = a[o + 8] = a[o + 9] = a[o + 11] = 0; a[o + 5] = 1; a[o + 12] = x; a[o + 13] = y + .012; a[o + 14] = z; a[o + 15] = 1; }
  }
  end() { this.tDyn.needsUpdate = true; this.blob.count = this.nb; this.blob.visible = this.nb > 0; if (this.nb) this.blob.instanceMatrix.needsUpdate = true; this.board.geometry.instanceCount = this.nf; this.board.visible = this.nf > 0; if (this.nf) { this.iA.needsUpdate = true; this.iB.needsUpdate = true; } this.batch.visible = this.main.n + this.shade.n > 0; }
}
