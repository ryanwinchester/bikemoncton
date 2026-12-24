// Shaders for everything in this module: near plants and street furniture (batched or instanced), their dappled shadow pass, and billboards.
import * as THREE from 'three';
export const U = { uTex: { value: null }, uTime: { value: 0 }, uEye: { value: new THREE.Vector3() }, uD: { value: new THREE.Vector4(29, 3.5, 118, 12) }, uWind: { value: new THREE.Vector2(.8, .45) }, uAtlas: { value: null }, uAtlasN: { value: null }, uAtlasSize: { value: new THREE.Vector2() }, uRange: { value: new THREE.Vector4(620, 820, .3, 1.5) }, uStand: { value: new THREE.Vector4(19, 30, 92, 108) }, uSink: { value: new THREE.Vector2(42, 64) }, uInner: { value: new THREE.Vector2(27, 32) }, uRoof: { value: new THREE.Vector2(280, 380) }, uSlot: { value: [] } };
const add = (s, a, b) => { if (!s.includes(a)) throw Error('shader chunk missing: ' + a); return s.replace(a, b); };
const IGN = 'float ign(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }\n';
// f >= 0: keep where noise < f (fading out as f falls). f < 0: keep the complement, so a pair of levels always tiles the tree exactly once.
const FADE = 'if (vFd < .999 && vFd > -.999) { float g = ign(); if (vFd >= 0. ? g >= vFd : g < 1. + vFd) discard; }\n';
const VPARS = `attribute vec4 aux; uniform float uTime; uniform vec3 uEye; uniform vec4 uD; uniform vec2 uWind, uInner; varying vec3 vL; varying float vFd; varying float vAo; varying vec3 vTint;
#ifdef TINTED
attribute vec4 iA, iTint; attribute float iW;
#endif
`;
const VMAIN = `
  float lay = mod(aux.x + .01, 32.), lodn = floor(aux.x / 32. + .01); vec4 inst = vec4(1.); mat4 W = mat4(1.);
#ifdef USE_BATCHING
  W = batchingMatrix;
  #ifdef USE_BATCHING_COLOR
  inst = getBatchingColor(getIndirectIndex(gl_DrawID));
  #endif
#endif
#ifdef USE_INSTANCING
  W = instanceMatrix;
#endif
#ifdef TINTED
  inst = iTint; { float yw = fract(iA.x * 7.31 + iA.z * 3.77) * 6.2832, c = cos(yw), s = sin(yw); W = mat4(vec4(c * iW, 0., -s * iW, 0.), vec4(0., iA.w, 0., 0.), vec4(s * iW, 0., c * iW, 0.), vec4(iA.xyz, 1.)); }
#endif
  vL = vec3(uv, floor(lay)); vAo = aux.w; vec3 org = W[3].xyz; bool inner = inst.a > 3.; if (inner) inst.a -= 4.; if (inst.a < 0.) inst.a = -inst.a; /* furniture: a plain range, however long */ float dist = distance(uEye.xz, org.xz) / inst.a; // +4 marks a tree of the inner wood: stands replace it early vFd = 1.;
  float o0 = smoothstep(uD.x - uD.y, uD.x + uD.y, dist), o1 = inner ? smoothstep(0., 1.8, dist * inst.a - mix(uInner.x, uInner.y - 1.8, fract(org.x * 3.7 + org.z * 5.3))) : smoothstep(uD.z - uD.w, uD.z + uD.w, dist);
  if (lodn < .5) vFd = 1. - o0; else if (lodn < 1.5) vFd = o0 < .999 ? -o0 : 1. - o1; else vFd = 1. - o1;
  vTint = lay < 18.5 ? inst.rgb : vec3(1.); float bend = lay < 23.5 ? aux.y : 0.;
  if (lay > 23.5) { float c = aux.z; vTint = c < .5 ? inst.rgb : vec3(floor(c / 65536.), mod(floor(c / 256.), 256.), mod(c, 256.)) / 255.; vTint *= vTint; vTint *= inst.rgb; }
  mat3 M3 = mat3(W); float ph = dot(org.xz, vec2(.071, .093)), gust = .55 + .45 * sin(uTime * .37 + dot(org.xz, vec2(.013, .017)));
  vec3 wo = vec3(uWind.x, 0., uWind.y) * bend * (.25 + .4 * sin(uTime * 1.3 + ph)) * gust * .42;
  if (lay < 18.5) wo += aux.z * .034 * gust * vec3(sin(uTime * 5.1 + position.x * 3. + ph), sin(uTime * 6.3 + position.y * 4. + ph), cos(uTime * 4.7 + position.z * 3.));
  transformed += transpose(M3) * wo / dot(M3[1], M3[1]);
#ifdef TINTED
  transformed = (W * vec4(position, 1.)).xyz + wo;
  if (vFd < .01) transformed = vec3(0., -900., 0.);
#else
  if (abs(vFd) < .001) transformed = vec3(0.);
#endif
`;
const LIGHT = `
  const float uGlow = .75;
  float aoD = mix(1., vAo, .5); reflectedLight.indirectDiffuse *= leafy ? .3 + .7 * vAo : vAo; reflectedLight.directDiffuse *= aoD;
  if (leafy) { reflectedLight.directSpecular *= .3 * aoD; reflectedLight.indirectSpecular *= .35 * vAo;
    float thru = pow(saturate(dot(geometryViewDir, -directLight.direction)), 4.) * .9 + saturate(.35 - dot(normal, directLight.direction)) * .55;
    reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(diffuseColor.rgb * vec3(1.25, 1.45, .55)) * thru * aoD;
    reflectedLight.indirectDiffuse += BRDF_Lambert(diffuseColor.rgb * vec3(1.1, 1.3, .5)) * (.35 + .65 * vAo) * uGlow; }
`;
export function plantMaterial(tinted) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8, alphaToCoverage: true }); if (tinted) m.defines = { ...m.defines, TINTED: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTex: U.uTex, uTime: U.uTime, uEye: U.uEye, uD: U.uD, uWind: U.uWind, uInner: U.uInner });
    s.vertexShader = add(add(s.vertexShader, '#include <common>', '#include <common>\n' + VPARS), '#include <begin_vertex>', '#include <begin_vertex>\n' + VMAIN);
    let f = add(s.fragmentShader, '#include <common>', '#include <common>\nuniform mediump sampler2DArray uTex; varying vec3 vL; varying float vFd; varying float vAo; varying vec3 vTint;\n' + IGN);
    f = add(f, '#include <map_fragment>', FADE + `vec4 tx = texture(uTex, vL); bool leafy = vL.z < 18.5; diffuseColor.rgb *= tx.rgb * vTint; if (leafy) diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, .86) * 1.7;
      if (leafy) { float a = (tx.a - .5) / max(fwidth(tx.a), .0001) + .5; vec3 gn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); a = min(a, 1.) * smoothstep(.07, .19, abs(dot(gn, normalize(vViewPosition)))); if (a <= .02) discard; diffuseColor.a = a; } else diffuseColor.a = 1.;`);
    f = add(f, '#include <color_fragment>', ''); // tint (and the LOD scale kept in its alpha) is already applied
    f = add(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = leafy ? .72 : vL.z > 23.5 ? .5 : .93;');
    f = add(f, '#include <normal_fragment_begin>', `vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;
      if (vL.z > 18.5 && vL.z < 23.5) { float hh = tx.g; vec2 dh = vec2(dFdx(hh), dFdy(hh)) * .035; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec3 gr = sign(dt) * (dh.x * r1 + dh.y * r2); normal = normalize(abs(dt) * normal - gr); }`);
    f = add(f, '#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LIGHT);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'plant' + (tinted ? 1 : 0); return m;
}
export function plantDepth(tinted) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); if (tinted) m.defines = { ...m.defines, TINTED: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTex: U.uTex, uTime: U.uTime, uEye: U.uEye, uD: U.uD, uWind: U.uWind, uInner: U.uInner });
    s.vertexShader = add(add(s.vertexShader, '#include <common>', '#include <common>\n' + VPARS), '#include <begin_vertex>', '#include <begin_vertex>\n' + VMAIN + '\nif (vFd < 0. ? vFd > -.5 : vFd < .5) transformed = vec3(0.);\n');
    s.fragmentShader = add(add(s.fragmentShader, '#include <common>', '#include <common>\nuniform mediump sampler2DArray uTex; varying vec3 vL;\n'), '#include <map_fragment>', 'if (vL.z < 18.5 && texture(uTex, vL).a < .5) discard;');
  };
  m.customProgramCacheKey = () => 'plantD' + (tinted ? 1 : 0); return m;
}

// ---- impostor capture: albedo in one target, view-space normal + ambient occlusion in the other
export function captureMaterial() {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTex: U.uTex, uMode: { value: 0 }, uAng: { value: 0 }, uShade: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) } },
    vertexShader: 'attribute vec4 aux; varying vec3 vL, vN; varying float vAo; varying float vC; void main(){ vL=vec3(uv,floor(mod(aux.x+.01,32.))); vN=mat3(modelMatrix)*normal; vAo=aux.w; vC=aux.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `precision mediump sampler2DArray; uniform sampler2DArray uTex; uniform vec3 uTint; uniform float uMode, uAng, uShade; varying vec3 vL, vN; varying float vAo, vC;
      void main(){ vec4 t=texture(uTex,vL); if(vL.z<18.5 && t.a<.45) discard; if(vL.z>23.5) t.rgb=vec3(.02,.03,.015); else if(vL.z<18.5) t.rgb=min(vec3(1.),t.rgb*1.75*uTint);
        if(uMode<.5) gl_FragColor=vec4(sqrt(t.rgb),1.); else { vec3 n=normalize(vN); float c=cos(uAng), s=sin(uAng); gl_FragColor=vec4(vec3(n.x*c-n.z*s, n.y, n.x*s+n.z*c)*.5+.5, vAo*uShade); } }` });
}

// dissolve in leafy clumps instead of a screen of dots
const TUFT = 'float tuft(vec2 p){ p /= uAtlasSize.x / 1000.; vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.99, 78.23)), dot(i + vec2(1, 0), vec2(12.99, 78.23)), dot(i + vec2(0, 1), vec2(12.99, 78.23)), dot(i + 1., vec2(12.99, 78.23)))) * 43758.55); return clamp((mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y) - .5) * 1.25 + .5, .004, .996); }\n';
function cardFragment(src) {
    let f = add(src, '#include <common>', '#include <common>\nuniform sampler2D uAtlas, uAtlasN; uniform vec2 uAtlasSize; varying vec4 vUv2; varying float vSoft, vMix, vFd, vH, vShade; varying vec3 vTint, vR, vUp, vF; float vAo;\n' + IGN + TUFT);
    f = add(f, '#include <map_fragment>', 'if (vSoft < .5) { ' + FADE + ' } else if (vFd < .999) { /* a stand gives way evenly over its whole height: wiped from the top it looked like a falling tree */ float g = ign() * .82 + .18 * tuft(vUv2.xy * uAtlasSize * 2.2); if (g >= vFd * 1.02) discard; }\n' + `const bool leafy = true; vec2 dx = dFdx(vUv2.xy) * uAtlasSize, dy = dFdy(vUv2.xy) * uAtlasSize; float lod = clamp(.5 * log2(max(dot(dx, dx), dot(dy, dy))) - .35, 0., 4.); bool second = fract(ign() * 7.13 + .37) < vMix; vec2 uvi = second ? vUv2.zw : vUv2.xy;
      vec4 tx = textureLod(uAtlas, uvi, lod); float al = vH > 1. - exp2(lod) * .0035 ? 0. : tx.a * (1. + lod * .22); /* the next row of the atlas must not bleed in */ al = (al - .5) / max(fwidth(al), .12) + .5; if (al <= .04) discard; diffuseColor.a = min(al, 1.);
      vec4 nn = textureLod(uAtlasN, uvi, lod); vAo = nn.a * mix(vShade, 1., smoothstep(.25, .95, vH)); diffuseColor.rgb *= tx.rgb * tx.rgb * vTint; diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, .86);`);
    f = add(f, '#include <normal_fragment_begin>', 'vec3 nw = nn.xyz * 2. - 1.; vec3 normal = normalize((viewMatrix * vec4(vR * nw.x + vUp * nw.y + vF * nw.z, 0.)).xyz), nonPerturbedNormal = normal;');
    f = add(f, '#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LIGHT.replace('mix(1., vAo, .5)', 'mix(.12, 1., vAo * vAo) '));
    return f;
}

// ---- billboards. iA = x y z scale, iB = slot, yaw, lod scale (<0: far layer), rank; iC = tint, shade. uSlot = first tile, half width (tile fraction), tile side in metres, tiles wide
export function impostorMaterial(cols, rows, nSlots) {
  const m = new THREE.MeshStandardMaterial({ roughness: .9, alphaToCoverage: true, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uEye: U.uEye, uD: U.uD, uAtlas: U.uAtlas, uAtlasN: U.uAtlasN, uAtlasSize: U.uAtlasSize, uSlot: U.uSlot, uRange: U.uRange, uStand: U.uStand });
    s.vertexShader = add(s.vertexShader, '#include <common>', `#include <common>
      attribute vec4 iA, iB, iC; uniform vec3 uEye; uniform vec4 uD, uRange, uStand, uSlot[${nSlots}]; varying vec4 vUv2; varying float vSoft, vMix, vFd, vH, vShade; varying vec3 vTint, vR, vUp, vF;`);
    s.vertexShader = add(s.vertexShader, '#include <begin_vertex>', `
      vec4 S = uSlot[int(iB.x + .5)]; vec3 tc = uEye - iA.xyz; float dist = length(tc.xz), az = atan(tc.x, tc.z), ls = abs(iB.z), sc = iA.w; vFd = 1.;
      if (iB.z < -1.5) { // stands and hems of the woods (forest.js): in for single trees at uStand.xy; inner ones (-3) only near the rider, who then stands among them
        float w = uStand.y - uStand.x, d0 = uStand.x + fract(iB.y * 3.7) * w * .25; vFd = clamp((dist - d0) / (w * .75), 0., 1.) * (1. - smoothstep(uRange.x, uRange.y, dist)); if (iB.z < -2.5 && iB.z > -3.5) vFd *= (1. - smoothstep(uStand.z, uStand.w, dist)) * (1. - smoothstep(22., 40., tc.y)); if (vFd < .004) vFd = 0.; }
      else if (iB.z < 0.) { vFd = -smoothstep(uRange.x, uRange.y, dist); }
      else { float i = smoothstep(uD.z - uD.w, uD.z + uD.w, dist / ls), den = mix(1., uRange.z, smoothstep(130., 520., dist)), o = 1. - smoothstep(uRange.x, uRange.y, dist);
        if (iB.w > 0.) { o *= clamp((den - iB.w) * 8. + .5, 0., 1.); sc *= mix(1., 1.3, 1. - den) ; } vFd = i < .999 ? (o < .5 ? 0. : -i) : o; }
      vSoft = iB.z < -1.5 ? 1. : 0.; float side = S.z * sc, el = tc.y / max(length(tc), .1); vR = vec3(cos(az), 0., -sin(az)); vF = vec3(sin(az), 0., cos(az)); vUp = normalize(mix(vec3(0., 1., 0.), normalize(vec3(0., 1., 0.) - tc * (el / max(length(tc), .1))), smoothstep(.3, .9, el)));
      vec2 q = vec2(position.x * S.y, position.y); vec3 transformed = iA.xyz + vR * (q.x * side) + vUp * (q.y * side);
      if (S.w > 1.5) { vec2 t0 = vec2(mod(S.x, ${cols}.), floor(S.x / ${cols}.)); float fl = iB.y > 3.14 ? -1. : 1.; vUv2 = vec4((t0 + vec2(q.x * fl * S.w * .5 + 1., q.y * S.w * .5)) / vec2(${cols}., ${rows}.), 0., 0.); vUv2.zw = vUv2.xy; vMix = 0.; }
      else { float f = mod((az - iB.y) / 1.04719755, 6.), k = floor(f), k2 = mod(k + 1., 6.); vMix = smoothstep(.25, .75, f - k);
        float a = S.x + mod(k, 3.), b = S.x + mod(k2, 3.); vec2 ua = vec2((k > 2.5 ? -q.x : q.x) + .5, q.y), ub = vec2((k2 > 2.5 ? -q.x : q.x) + .5, q.y);
        vUv2 = vec4((vec2(mod(a, ${cols}.), floor(a / ${cols}.)) + ua) / vec2(${cols}., ${rows}.), (vec2(mod(b, ${cols}.), floor(b / ${cols}.)) + ub) / vec2(${cols}., ${rows}.)); }
      vTint = iC.rgb * 2.; vShade = iC.a; vH = position.y; if (abs(vFd) < .001) transformed = vec3(0., -900., 0.);`);
    s.vertexShader = add(s.vertexShader, '#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);');
    s.fragmentShader = cardFragment(s.fragmentShader);
  };
  m.customProgramCacheKey = () => 'impostor'; return m;
}

// ---- woods (see forest.js). The dark behind the trees in a stand picture
export function backingMaterial(hem) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uMode: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 q; uniform float uMode; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=q*${hem ? 'vec2(9.,3.)' : 'vec2(17.,13.)'}; float a=n(p*1.1), b=n(p*3.7+3.), c=n(p*9.+7.), e=min(q.x,1.-q.x); if(q.y+(a-.5)*.45+(b-.5)*.18+(c-.5)*.07>${hem ? '.8-.5*pow(abs(q.x*2.-1.),3.)' : '.86'} || e<.05*b+.05*c) discard;
        if(uMode>.5) gl_FragColor=vec4(.5,.8,.75,.10+.16*q.y*b); else gl_FragColor=vec4(sqrt(mix(vec3(.010,.013,.007),vec3(.036,.052,.018),b*c*1.6*(.35+.65*q.y))),1.); }` });
}
// the canopy: opaque, no textures. aS = ground height, share of conifers, 0 top / 1 side (+2: far version). It never moves: near the rider it gives way crown by crown, in place.
// slope = the same surface as a low dark backdrop that sinks away around the rider, always under and behind the standing one: it closes the view between the trunks
export function canopyMaterial(slope) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 }); if (slope) m.defines = { ...m.defines, SLOPE: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uEye: U.uEye, uSink: U.uSink, uRoof: U.uRoof });
    s.vertexShader = add(s.vertexShader, '#include <common>', '#include <common>\nattribute vec4 aS; uniform vec3 uEye; uniform vec2 uSink; varying vec3 vP, vWN; varying vec4 vS; varying float vD, vFar;');
    s.vertexShader = add(s.vertexShader, '#include <begin_vertex>', `vec3 transformed = position; float dE = distance(uEye, vec3(position.x, aS.x + 5., position.z)), k = smoothstep(uSink.x, uSink.y, dE);
#ifdef SLOPE
      transformed.y = mix(aS.x - 2.5, mix(aS.x, position.y, .8), k);
#else
      k = 1.;
#endif
      vP = transformed; vD = dE; vWN = normal; vS = vec4(aS.x, aS.y, mod(aS.z, 2.), k); vFar = aS.z > 1.5 ? 1. : 0.;`);
    let f = add(s.fragmentShader, '#include <common>', `#include <common>
      varying vec3 vP, vWN; varying vec4 vS; varying float vD, vFar; uniform vec2 uSink, uRoof; float vAo; vec3 wN; const bool leafy = true;
      vec3 h3(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
      float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h3(i).x, h3(i + vec2(1, 0)).x, f.x), mix(h3(i + vec2(0, 1)).x, h3(i + vec2(1, 1)).x, f.x), f.y); }`);
    f = add(f, '#include <map_fragment>', `
#ifndef SLOPE
      { vec2 R = vFar > .5 ? uRoof : uSink; if (vD < R.y) { if (vD < R.x) discard; vec2 c = mod(vS.z, 2.) > .5 ? vec2(vP.x + vP.z, vP.y * 1.25) / 3.1 : vP.xz / 3.1; /* the upright sides go piece by piece too, not in bars */ c += (vec2(n1(c * 2.3), n1(c.yx * 2.3 + 5.)) - .5) * .9; if (mix(R.x, R.y, h3(floor(c)).x * .8 + .2 * n1(vP.xz * 2.7)) > vD) discard; } }
#endif
      vec2 p = vP.xz / 4.4, pf = max(abs(dFdx(p)), abs(dFdy(p))); float fp = max(pf.x, pf.y), near = 1. - smoothstep(.22, .8, fp), cf = clamp(vS.y, 0., 1.);
      const vec3 LEAF = vec3(.105, .145, .036), FIR = vec3(.034, .060, .026); float m1 = n1(vP.xz / 8.3), m2 = n1(vP.xz / 24.), cl = smoothstep(.25, .75, m1 * .6 + m2 * .4); /* beyond single crowns: clumps of light and dark */ vec3 col = mix(LEAF, FIR, clamp(cf + (m2 - .5) * .9, 0., 1.)) * (.42 + .5 * cl); vAo = mix(.22, .72, cl); wN = normalize(vWN + vec3(m1 - .5, 0., m2 - .5) * .5);
      if (vS.z < .5 && near > .01) { p += (vec2(n1(vP.xz * .8), n1(vP.zx * .8 + 9.)) - .5) * .5; vec2 c = floor(p); float bd = 9., b2 = 9.; vec2 bo = vec2(0.); vec3 bh = vec3(0.);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = c + vec2(i, j); vec3 h = h3(g); vec2 o = g + .15 + .7 * h.xy - p; float d = dot(o, o) * (.8 + .5 * h.z); if (d < bd) { b2 = bd; bd = d; bo = o; bh = h; } else if (d < b2) b2 = d; }
        float d = sqrt(bd), gap = smoothstep(-.05, .34, sqrt(b2) - d) * smoothstep(.85, .45, d), fir = step(fract(bh.z * 7.7 + bh.x), cf), rag = n1(vP.xz * 1.9), fine = n1(vP.xz * 5.3), nf = 1. - smoothstep(.05, .2, fp);
        vec3 cc = mix(LEAF * vec3(.75 + .5 * bh.x, .8 + .35 * bh.x, .8), FIR, fir) * (.72 + .56 * bh.y) * mix(1., .55 + .9 * fine * (.6 + .8 * rag), nf);
        vec3 cn = normalize(wN * vec3(.7, 1., .7) + vec3(-bo.x, 0., -bo.y) * mix(1.5, 2.6, fir) + (vec3(rag, .5, fine) - .5) * 1.1 * nf); float ca = mix(.12, 1., gap * (1. - .5 * smoothstep(.1, .75, d)));
        col = mix(col, cc, near); wN = normalize(mix(wN, cn, near)); vAo = mix(vAo, ca, near); }
      if (vS.z > .001) { float u = vP.x + vP.z, y = (vP.y - vS.x) / 12.; float tr = n1(vec2(u * 1.7, vP.y * .06)); col *= mix(.35, .9, smoothstep(.3, 1., y)); col = mix(col, vec3(.05, .042, .032), smoothstep(.68, .8, tr) * (1. - smoothstep(.3, .6, y)) * .6); vAo = mix(vAo, mix(.10, .5, smoothstep(.2, 1., y)) * (.6 + .8 * n1(vec2(u, vP.y) * .9)), vS.z); }
      
#ifdef SLOPE
      col *= .4; vAo *= .3;
#endif
      diffuseColor.rgb = col;`);
    f = add(f, '#include <normal_fragment_begin>', 'vec3 normal = normalize((viewMatrix * vec4(wN, 0.)).xyz), nonPerturbedNormal = normal;');
    f = add(f, '#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LIGHT.replace('mix(1., vAo, .5)', 'mix(.12, 1., vAo * vAo) '));
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'forest-canopy' + (slope ? 1 : 0); return m;
}
