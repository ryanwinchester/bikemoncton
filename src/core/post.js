import * as THREE from 'three';
// High quality only: soft contact shading (ambient occlusion from the depth buffer, half size) and a gentle colour grade.
const VS = 'varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }';
// Everything here works from one half-size picture of the distance to the camera (the same depth texels the shading was always taken
// from), so the many samples below read a small single-channel texture instead of the full-size depth buffer.
const NEAR = `varying vec2 uv_; uniform highp sampler2D tDepth; uniform vec2 nf;
void main(){ float d=texelFetch(tDepth,min(ivec2(gl_FragCoord.xy)*2+1,textureSize(tDepth,0)-1),0).x; gl_FragColor=vec4(nf.x*nf.y/(nf.y-d*(nf.y-nf.x))); }`;
const AO = `varying vec2 uv_; uniform highp sampler2D tZ; uniform vec4 proj; uniform vec2 px;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
ivec2 top; vec3 P(ivec2 i){ float z=texelFetch(tZ,clamp(i,ivec2(0),top),0).x; return vec3(((vec2(i)*2.+1.5)*px*.5*2.-1.+proj.zw)*proj.xy*z,-z); }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy); float z=texelFetch(tZ,c,0).x; if(z>150.){ gl_FragColor=vec4(1.,z,0.,1.); return; } top=textureSize(tZ,0)-1;
  vec3 p=P(c), r=P(c+ivec2(1,0))-p, l=p-P(c-ivec2(1,0)), u=P(c+ivec2(0,1))-p, d=p-P(c-ivec2(0,1));
  vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l, abs(u.z)<abs(d.z)?u:d));
  float a=ign(gl_FragCoord.xy)*6.2832, occ=0.;
  for(int i=0;i<14;i++){ float k=(float(i)+.5)/14., R=mix(.10,2.4,k*k), t=a+float(i)*2.39996;
    vec2 o=vec2(cos(t),sin(t))*R/(z*proj.xy)*.5/px; if(dot(o,o)<1.) o=normalize(o)*1.2; vec3 v=P(ivec2(floor(gl_FragCoord.xy+o)))-p; float q=dot(v,v);
    occ+=max(0.,dot(v,n)-.015-z*.0022)/(q+.02)*sqrt(q)*smoothstep(R*3.2+.3,R*.8,sqrt(q)); }
  float A=clamp(1.-occ/14.*3.6,0.,1.); gl_FragColor=vec4(mix(A,1.,smoothstep(70.,150.,z)),z,0.,1.); }`;
const BLUR = `varying vec2 uv_; uniform highp sampler2D tAO; uniform vec2 dir;
void main(){ vec2 c=texture2D(tAO,uv_).xy; float z=c.y, s=c.x, w=1., k=9./(1.+z*.12); if(z<=152.) for(int i=-3;i<=3;i++){ if(i==0) continue; vec2 v=texture2D(tAO,uv_+dir*float(i)).xy; float q=max(0.,1.-abs(v.y-z)*k)*(1.-abs(float(i))*.18); s+=v.x*q; w+=q; } gl_FragColor=vec4(s/w,z,0.,1.); }`;
const OUT = `varying vec2 uv_; uniform sampler2D tColor,tAO; uniform float ao;
void main(){ vec3 c=texture2D(tColor,uv_).rgb; float a=mix(1.,texture2D(tAO,uv_).x,ao), L=dot(c,vec3(.2126,.7152,.0722));
  a=mix(a,1.,smoothstep(.35,1.6,L)*.65); c*=mix(vec3(a),vec3(1.),vec3(.10,.03,0.)*(1.-a)); gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  vec3 g=gl_FragColor.rgb; float y=dot(g,vec3(.2126,.7152,.0722)); g=mix(vec3(y),g,1.10); g=mix(g,g*g*(3.-2.*g),.16); g*=mix(vec3(.985,1.,1.03),vec3(1.03,1.005,.965),smoothstep(.05,.6,y));
  vec2 q=uv_-.5; gl_FragColor.rgb=g*(1.-dot(q,q)*.16);
  #include <colorspace_fragment>
}`;
export function createPost(ctx) {
  const { renderer, scene, camera } = ctx; if (ctx.quality === 'low') return { render() { renderer.render(scene, camera); }, compile: (...a) => renderer.compileAsync(...a), stats: renderer.info.render };
  const depth = new THREE.DepthTexture(4, 4, THREE.FloatType), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: depth }), half = (format, type, f = THREE.LinearFilter) => new THREE.WebGLRenderTarget(4, 4, { format, type, minFilter: f, magFilter: f, depthBuffer: false }), D = half(THREE.RedFormat, THREE.FloatType, THREE.NearestFilter), A = half(THREE.RGFormat, THREE.HalfFloatType), B = half(THREE.RGFormat, THREE.HalfFloatType);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), s2 = new THREE.Scene(), c2 = new THREE.Camera(); quad.frustumCulled = false; s2.add(quad);
  const U = { tDepth: { value: depth }, tZ: { value: D.texture }, px: { value: new THREE.Vector2() }, proj: { value: new THREE.Vector4() }, nf: { value: new THREE.Vector2() } };
  const mat = (fragmentShader, u = {}, toneMapped = false) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms: { ...U, ...u }, depthTest: false, depthWrite: false, toneMapped });
  const mD = mat(NEAR), mAO = mat(AO), mX = mat(BLUR, { tAO: { value: A.texture }, dir: { value: new THREE.Vector2() } }), mY = mat(BLUR, { tAO: { value: B.texture }, dir: { value: new THREE.Vector2() } }), mOut = mat(OUT, { tColor: { value: rt.texture }, tAO: { value: A.texture }, ao: { value: 1 } }, true), v = new THREE.Vector2(), stats = { calls: 0, triangles: 0 };
  const pass = (m, t) => { quad.material = m; renderer.setRenderTarget(t); renderer.render(s2, c2); };
  return { stats, off: false,
  // shaders differ between canvas and off-screen targets: warm up the ones render() will use
  compile(...a) { renderer.setRenderTarget(this.off ? null : rt); const p = renderer.compileAsync(...a); renderer.setRenderTarget(null); return p; }, render() {
    if (this.off) { renderer.setRenderTarget(null); renderer.render(scene, camera); stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles; return; }
    renderer.getDrawingBufferSize(v); if (rt.width !== v.x || rt.height !== v.y) { rt.setSize(v.x, v.y); const w = Math.ceil(v.x / 2), h = Math.ceil(v.y / 2); D.setSize(w, h); A.setSize(w, h); B.setSize(w, h); }
    renderer.setRenderTarget(rt); renderer.render(scene, camera); stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles;
    const t = Math.tan(camera.fov * Math.PI / 360); U.proj.value.set(t * camera.aspect, t, camera.projectionMatrix.elements[8], camera.projectionMatrix.elements[9]); U.nf.value.set(camera.near, camera.far); U.px.value.set(1 / A.width, 1 / A.height); mX.uniforms.dir.value.set(1.3 / A.width, 0); mY.uniforms.dir.value.set(0, 1.3 / A.height);
    const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; pass(mD, D); pass(mAO, A); pass(mX, B); pass(mY, A); pass(mOut, null); renderer.shadowMap.autoUpdate = sh;
  } };
}
