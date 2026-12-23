import * as THREE from 'three';
// Sun, sky, haze, image-based light and the player-following shadow map: a clear summer afternoon with fair-weather cumulus.
const HZ = [.70, .86, 1.02], ZN = [.075, .235, .64];
const frag = `varying vec3 d; uniform vec3 sun; uniform float t, disc;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
void main(){ vec3 v=normalize(d); float y=max(v.y,0.), c=max(dot(v,sun),0.);
  vec3 col=mix(vec3(${HZ}),vec3(${ZN}),1.-pow(1.-y,3.4)); col+=vec3(1.,.86,.66)*(pow(c,8.)*.10+pow(c,90.)*.35);
  if(v.y>.012){ vec2 p=v.xz/(v.y+.10)*1.15+vec2(t*.0012+3.7,9.1); float m=n(p*.55+4.)*.22, a=fbm(p)+m, k=smoothstep(.60,.74,a);
    if(k>.001){ float b=fbm(p+sun.xz*.16)+n((p+sun.xz*.16)*.55+4.)*.22, thick=smoothstep(.62,.95,a), lit=clamp(.62+(a-b)*3.2-thick*.28,0.,1.);
      vec3 cl=mix(vec3(.60,.69,.80),vec3(1.62,1.56,1.46),lit)+vec3(1.,.9,.7)*pow(c,12.)*.35; col=mix(col,mix(vec3(${HZ})*1.08,cl,smoothstep(.0,.22,v.y)),k*smoothstep(.012,.10,v.y)*.94); } 
    float ci=smoothstep(.5,.95,fbm(v.xz/(v.y+.25)*vec2(.9,3.6)+20.))*.22; col=mix(col,vec3(1.15,1.2,1.26),ci*smoothstep(.1,.4,v.y)*(1.-k)); }
  col+=disc*vec3(40.,36.,30.)*smoothstep(.99990,.99997,c); gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createSky(ctx) {
  const { scene, renderer } = ctx, el = THREE.MathUtils.degToRad(44), az = THREE.MathUtils.degToRad(222); // azimuth from north, clockwise
  const dir = ctx.sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)), U = { sun: { value: dir }, t: { value: 0 }, disc: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d=(modelMatrix*vec4(position,0.)).xyz; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: frag.replaceAll('undefined', '') });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), mat); sky.frustumCulled = false; sky.renderOrder = 900; scene.add(sky); // drawn last: only visible sky is shaded
  const sun = new THREE.DirectionalLight(0xffe6c4, 4.5); sun.castShadow = true; const S = ctx.quality === 'low' ? 80 : 110, N = ctx.quality === 'low' ? 1024 : 4096, sh = sun.shadow;
  sh.mapSize.set(N, N); Object.assign(sh.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 700 }); sh.bias = -.00012; sh.normalBias = .03; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xcfd9e4, 0x8a8168, 1.0)); scene.fog = new THREE.FogExp2(new THREE.Color().setRGB(HZ[0] * .93, HZ[1] * .93, HZ[2] * .93), .00016);
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), s2 = new THREE.Mesh(sky.geometry, mat), g = new THREE.Mesh(new THREE.CircleGeometry(3500, 32).rotateX(-Math.PI / 2).translate(0, -60, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(.20, .20, .15) })); es.add(s2, g);
  U.disc.value = 0; scene.environment = pm.fromScene(es, 0, 1, 10000).texture; U.disc.value = 1; scene.environmentIntensity = .75; pm.dispose();
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right), t = new THREE.Vector3();
  return { sun, sky, update() {
    U.t.value = ctx.time.value; sky.position.copy(ctx.camera.position); const q = 2 * S / N * 8; // snap so shadows do not shimmer
    ctx.camera.getWorldDirection(t); t.y = 0; t.normalize().multiplyScalar(S * .55).add(ctx.camera.position); t.y = ctx.player.pos.y;
    const a = Math.round(t.dot(right) / q) * q, b = Math.round(t.dot(up) / q) * q, c = t.dot(dir);
    sun.target.position.set(0, 0, 0).addScaledVector(right, a).addScaledVector(up, b).addScaledVector(dir, c); sun.position.copy(sun.target.position).addScaledVector(dir, 350);
  } };
}
