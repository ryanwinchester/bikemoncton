import * as THREE from 'three';
// High quality only: soft contact shading (ambient occlusion from the depth buffer, half size) and a gentle colour grade.
const VS = 'varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }';
const COMMON = `varying vec2 uv_; uniform highp sampler2D tDepth; uniform vec2 px; uniform vec4 proj; uniform vec2 nf, full;
vec2 sn(vec2 u){ return (floor(u*full)+.5)/full; } // centre of the depth texel, or flat ground shows bands
float lin(float d){ return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
float Z(vec2 u){ return lin(texelFetch(tDepth,ivec2(clamp(u*full,vec2(0.),full-1.)),0).x); }
vec3 P(vec2 u){ u=sn(u); float z=Z(u); return vec3((u*2.-1.)*proj.xy*z,-z); }`;
const AO = `${COMMON}
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ vec3 p=P(uv_); float z=-p.z; if(z>150.){ gl_FragColor=vec4(1.); return; }
  vec2 e=2./full; vec3 r=P(uv_+vec2(e.x,0.))-p, l=p-P(uv_-vec2(e.x,0.)), u=P(uv_+vec2(0.,e.y))-p, d=p-P(uv_-vec2(0.,e.y));
  vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l, abs(u.z)<abs(d.z)?u:d));
  float a=ign(gl_FragCoord.xy)*6.2832, occ=0.;
  for(int i=0;i<14;i++){ float k=(float(i)+.5)/14., R=mix(.10,2.4,k*k), t=a+float(i)*2.39996;
    vec2 o=vec2(cos(t),sin(t))*R/(z*proj.xy)*.5; if(length(o/px)<1.) o=normalize(o)*px*1.2; vec3 v=P(uv_+o)-p; float q=dot(v,v);
    occ+=max(0.,dot(v,n)-.015-z*.0022)/(q+.02)*sqrt(q)*smoothstep(R*3.2+.3,R*.8,sqrt(q)); }
  float A=clamp(1.-occ/14.*3.6,0.,1.); gl_FragColor=vec4(mix(A,1.,smoothstep(70.,150.,z))); }`;
const BLUR = `${COMMON} uniform sampler2D tAO; uniform vec2 dir;
void main(){ float z=Z(uv_), s=texture2D(tAO,uv_).x, w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec2 u=uv_+dir*float(i); float q=max(0.,1.-abs(Z(u)-z)*(9./(1.+z*.12)))*(1.-abs(float(i))*.18); s+=texture2D(tAO,u).x*q; w+=q; } gl_FragColor=vec4(s/w); }`;
const OUT = `${COMMON} uniform sampler2D tColor,tAO; uniform float ao;
void main(){ vec3 c=texture2D(tColor,uv_).rgb; float a=mix(1.,texture2D(tAO,uv_).x,ao), L=dot(c,vec3(.2126,.7152,.0722));
  a=mix(a,1.,smoothstep(.35,1.6,L)*.65); c*=mix(vec3(a),vec3(1.),vec3(.10,.03,0.)*(1.-a)); gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  vec3 g=gl_FragColor.rgb; float y=dot(g,vec3(.2126,.7152,.0722)); g=mix(vec3(y),g,1.10); g=mix(g,g*g*(3.-2.*g),.16); g*=mix(vec3(.985,1.,1.03),vec3(1.03,1.005,.965),smoothstep(.05,.6,y));
  vec2 q=uv_-.5; gl_FragColor.rgb=g*(1.-dot(q,q)*.16);
  #include <colorspace_fragment>
}`;
export function createPost(ctx) {
  const { renderer, scene, camera } = ctx; if (ctx.quality === 'low') return { render() { renderer.render(scene, camera); }, compile: (...a) => renderer.compileAsync(...a), stats: renderer.info.render };
  const depth = new THREE.DepthTexture(4, 4, THREE.FloatType), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: depth }), half = () => new THREE.WebGLRenderTarget(4, 4, { format: THREE.RedFormat, depthBuffer: false }), A = half(), B = half();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), s2 = new THREE.Scene(), c2 = new THREE.Camera(); quad.frustumCulled = false; s2.add(quad);
  const U = { tDepth: { value: depth }, px: { value: new THREE.Vector2() }, proj: { value: new THREE.Vector4() }, nf: { value: new THREE.Vector2() }, full: { value: new THREE.Vector2(1, 1) } };
  const mat = (fragmentShader, u = {}, toneMapped = false) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms: { ...U, ...u }, depthTest: false, depthWrite: false, toneMapped });
  const mAO = mat(AO), mX = mat(BLUR, { tAO: { value: A.texture }, dir: { value: new THREE.Vector2() } }), mY = mat(BLUR, { tAO: { value: B.texture }, dir: { value: new THREE.Vector2() } }), mOut = mat(OUT, { tColor: { value: rt.texture }, tAO: { value: A.texture }, ao: { value: 1 } }, true), v = new THREE.Vector2(), stats = { calls: 0, triangles: 0 };
  const pass = (m, t) => { quad.material = m; renderer.setRenderTarget(t); renderer.render(s2, c2); };
  return { stats, off: false,
  // shaders differ between canvas and off-screen targets: warm up the ones render() will use
  compile(...a) { renderer.setRenderTarget(this.off ? null : rt); const p = renderer.compileAsync(...a); renderer.setRenderTarget(null); return p; }, render() {
    if (this.off) { renderer.setRenderTarget(null); renderer.render(scene, camera); stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles; return; }
    renderer.getDrawingBufferSize(v); if (rt.width !== v.x || rt.height !== v.y) { rt.setSize(v.x, v.y); const w = Math.ceil(v.x / 2), h = Math.ceil(v.y / 2); A.setSize(w, h); B.setSize(w, h); }
    renderer.setRenderTarget(rt); renderer.render(scene, camera); stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles;
    const t = Math.tan(camera.fov * Math.PI / 360); U.proj.value.set(t * camera.aspect, t, 0, 0); U.nf.value.set(camera.near, camera.far); U.full.value.set(v.x, v.y); U.px.value.set(1 / A.width, 1 / A.height); mX.uniforms.dir.value.set(1.3 / A.width, 0); mY.uniforms.dir.value.set(0, 1.3 / A.height);
    const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; pass(mAO, A); pass(mX, B); pass(mY, A); pass(mOut, null); renderer.shadowMap.autoUpdate = sh;
  } };
}
