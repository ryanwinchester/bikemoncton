// How far one can see. A light summer haze begins at `near` metres and has closed at `far`; past that nothing is drawn, built or kept in memory.
import * as THREE from 'three';
import { LEAN } from './lean.js';
export const SIGHT = { near: 250, far: 1700, clear: false };
export const HAZE = [.651, .80, .949]; // the haze and the foot of the sky are one colour, so there is no edge where the land ends
export function setSight(ctx, q) {
  const low = ctx.quality === 'low';
  if (LEAN.tier > 1) Object.assign(SIGHT, { near: 110, far: 750 }); else if (low) Object.assign(SIGHT, { near: 160, far: 1050 });
  if (q.has('clear')) Object.assign(SIGHT, { near: 1e5, far: 2e5, clear: true }); // for looking at the map from above: ?clear
  ctx.camera.far = SIGHT.clear ? 9000 : SIGHT.far + 30; ctx.camera.updateProjectionMatrix();
  // haze by true distance, not by depth, so that it does not breathe at the sides of the picture when the rider looks around
  const C = THREE.ShaderChunk; C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vFogP;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\n vFogP = mvPosition.xyz;\n#endif';
  C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; uniform float fogNear, fogFar; varying vec3 vFogP;\n#endif';
  C.fog_fragment = '#ifdef USE_FOG\n { float f = clamp((length(vFogP) - fogNear) / (fogFar - fogNear), 0., 1.); vec3 c = gl_FragColor.rgb; if (!(c.x + c.y + c.z >= 0.)) c = fogColor * .3; gl_FragColor.rgb = f > .999 ? fogColor : mix(c, fogColor, f * f * (3. - 2. * f)); }\n#endif';
}
// Without the off-screen picture (phones) the haze is mixed in after the film curve, so its colour has to go through that curve first
export function hazeColour(renderer, low) {
  let c = HAZE; if (low) { const m = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), e = renderer.toneMappingExposure / .6;
    let v = m([[.59719, .35458, .04823], [.076, .90834, .01566], [.0284, .13383, .83777]], c.map(x => x * e)); v = v.map(x => (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .432951) + .238081));
    c = m([[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]], v).map(x => Math.min(1, Math.max(0, x))); }
  return new THREE.Color().setRGB(...c);
}
