import * as THREE from 'three';
import { SIGHT, HAZE, hazeColour } from './sight.js';
// Sun, sky, haze, image-based light and the player-following shadow map: a clear summer afternoon with fair-weather cumulus.
const HZ = [.70, .86, 1.02], ZN = [.075, .235, .64];
const NOISE = `float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p, int o){ float a=.5,s=0.; for(int i=0;i<o;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }`;
// The clouds only drift: their shape is worked out once into two small pictures and slides across the sky. The finest of the six layers
// of wisps is still added per pixel, so nothing looks softer than when every pixel worked out all of them.
const SPAN = 24, DRAWN = 'varying vec2 uv_; uniform vec2 at; uniform vec3 sun;' + NOISE + `void main(){ vec2 p=at+uv_*${SPAN}.; vec2 q=p+sun.xz*.16; gl_FragColor=vec4(fbm(p,5)+n(p*.55+4.)*.22, fbm(q,5)+n(q*.55+4.)*.22, 0., 1.); }`,
  WISPS = 'varying vec2 uv_;' + NOISE + 'void main(){ gl_FragColor=vec4(fbm((uv_-.5)*vec2(7.,28.)+20.,6)); }';
const frag = 'varying vec3 d; uniform vec3 sun; uniform float t, disc, haze; uniform sampler2D cumulus, cirrus; uniform vec2 at;' + NOISE + `
float fine(vec2 p){ return .015625*n(mat2(-31.907840,-2.426880,2.426880,-31.907840)*p+vec2(-246.132640,62.359520)); }
void main(){ vec3 v=normalize(d); float y=max(v.y,0.), c=max(dot(v,sun),0.);
  vec3 col=mix(vec3(${HZ}),vec3(${ZN}),1.-pow(1.-y,3.4)); col+=vec3(1.,.86,.66)*(pow(c,8.)*.10+pow(c,90.)*.35);
  if(v.y>.012){ vec2 p=v.xz/(v.y+.10)*1.15+vec2(t*.0012+3.7,9.1); vec2 q=texture2D(cumulus,(p-at)/${SPAN}.).xy; float a=q.x+fine(p), k=smoothstep(.60,.74,a);
    if(k>.001){ float b=q.y+fine(p+sun.xz*.16), thick=smoothstep(.62,.95,a), lit=clamp(.62+(a-b)*3.2-thick*.28,0.,1.);
      vec3 cl=mix(vec3(.60,.69,.80),vec3(1.62,1.56,1.46),lit)+vec3(1.,.9,.7)*pow(c,12.)*.35; col=mix(col,mix(vec3(${HZ})*1.08,cl,smoothstep(.0,.22,v.y)),k*smoothstep(.012,.10,v.y)*.94); } 
    float ci=smoothstep(.5,.95,texture2D(cirrus,v.xz/(v.y+.25)*vec2(.9,3.6)/vec2(7.,28.)+.5).x)*.22; col=mix(col,vec3(1.15,1.2,1.26),ci*smoothstep(.1,.4,v.y)*(1.-k)); }
  col=mix(col,vec3(${HAZE}),haze*(1.-smoothstep(.012,.13,v.y)));
  col+=disc*vec3(40.,36.,30.)*smoothstep(.99990,.99997,c); gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createSky(ctx) {
  const { scene, renderer } = ctx, el = THREE.MathUtils.degToRad(44), az = THREE.MathUtils.degToRad(222); // azimuth from north, clockwise
  const dir = ctx.sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)), U = { sun: { value: dir }, t: { value: 0 }, disc: { value: 1 }, haze: { value: 0 }, at: { value: new THREE.Vector2() }, cumulus: { value: null }, cirrus: { value: null } };
  const low = ctx.quality === 'low', target = (w, h, format) => new THREE.WebGLRenderTarget(w, h, { format, type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const paint = (fragmentShader, rt) => { const was = renderer.getRenderTarget(), sm = renderer.shadowMap.autoUpdate; quad.material = new THREE.ShaderMaterial({ uniforms: { at: U.at, sun: U.sun }, vertexShader: 'varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader, depthTest: false, depthWrite: false }); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.render(qs, qc); renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = sm; quad.material.dispose(); return rt; };
  const clouds = target(low ? 1024 : 2048, low ? 1024 : 2048, THREE.RGFormat), drift = () => 3.7 + U.t.value * .0012, draw = () => { U.at.value.set(drift() - SPAN / 2 + 1.5, 9.1 - SPAN / 2); paint(DRAWN, clouds); }; draw(); U.cumulus.value = clouds.texture; U.cirrus.value = paint(WISPS, target(low ? 256 : 512, low ? 1024 : 2048, THREE.RedFormat)).texture;
  const mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d=(modelMatrix*vec4(position,0.)).xyz; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: frag.replaceAll('undefined', '') });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), mat); sky.frustumCulled = false; sky.renderOrder = 900; scene.add(sky); // drawn last: only visible sky is shaded
  const sun = new THREE.DirectionalLight(0xffe6c4, 4.5); sun.castShadow = true; const S = ctx.quality === 'low' ? 80 : 110, N = low ? 1024 : 4096, sh = sun.shadow;
  sh.mapSize.set(N, N); Object.assign(sh.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 700 }); sh.bias = -.00012; sh.normalBias = .03; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xcfd9e4, 0x8a8168, 1.0)); scene.fog = new THREE.Fog(hazeColour(renderer, ctx.quality === 'low'), SIGHT.near, SIGHT.far);
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), s2 = new THREE.Mesh(sky.geometry, mat), g = new THREE.Mesh(new THREE.CircleGeometry(3500, 32).rotateX(-Math.PI / 2).translate(0, -60, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(.20, .20, .15) })); es.add(s2, g);
  U.disc.value = 0; scene.environment = pm.fromScene(es, 0, 1, 10000).texture; U.disc.value = 1; U.haze.value = SIGHT.clear ? 0 : 1; scene.environmentIntensity = .75; pm.dispose();
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right), t = new THREE.Vector3();
  return { sun, sky, update() {
    U.t.value = ctx.time.value; if (Math.abs(drift() - U.at.value.x - SPAN / 2) > 1.6) draw(); /* every forty minutes */ sky.position.copy(ctx.camera.position); const q = 2 * S / N * 8; // snap so shadows do not shimmer
    ctx.camera.getWorldDirection(t); t.y = 0; t.normalize().multiplyScalar(S * .55).add(ctx.camera.position); t.y = ctx.player.pos.y;
    const a = Math.round(t.dot(right) / q) * q, b = Math.round(t.dot(up) / q) * q, c = t.dot(dir);
    sun.target.position.set(0, 0, 0).addScaledVector(right, a).addScaledVector(up, b).addScaledVector(dir, c); sun.position.copy(sun.target.position).addScaledVector(dir, 350);
  } };
}
