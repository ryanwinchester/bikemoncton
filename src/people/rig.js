// The human skeleton and every movement, baked once into a small texture of bone matrices.
// Model space: metres for a 1.75 m adult, -Z forward, +X the person's right, y = 0 at the soles.
import * as THREE from 'three';
export const FR = 64, NB = 20; // frames per loop, bones
export const B = { root: 0, pelvis: 1, spine: 2, chest: 3, neck: 4, head: 5, armR: 6, foreR: 7, handR: 8, armL: 9, foreL: 10, handL: 11, thighR: 12, shinR: 13, footR: 14, toeR: 15, thighL: 16, shinL: 17, footL: 18, toeL: 19 };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const UA = .282, FA = .25, TH = .415, SH = .415, ARM = V(.12, -1, 0).normalize();
const arm = s => { const a = V(.17 * s, 1.432, .012), d = V(ARM.x * s, ARM.y, 0), e = a.clone().addScaledVector(d, UA), w = e.clone().addScaledVector(d, FA); return [a, e, w]; };
export const J = []; { J[0] = V(); J[1] = V(0, .95, 0); J[2] = V(0, 1.06, .005); J[3] = V(0, 1.2, .01); J[4] = V(0, 1.475, .02); J[5] = V(0, 1.555, .008); [J[6], J[7], J[8]] = arm(1); [J[9], J[10], J[11]] = arm(-1); for (const [k, s] of [[12, 1], [16, -1]]) { J[k] = V(.09 * s, .915, 0); J[k + 1] = V(.09 * s, .5, 0); J[k + 2] = V(.09 * s, .085, 0); J[k + 3] = V(.09 * s, .022, -.115); } }

const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), m0 = new THREE.Matrix4(), m1 = new THREE.Matrix4(), va = V(), vb = V(), vc = V(), vd = V(), ve = V(), X = V(), Z = V();
const quat = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(eu.set(x, y, z, 'YXZ'));
// rotation that takes a limb's rest direction to `dir`, its hinge staying near `hinge`
function aim(rest, dir, hinge) { X.copy(hinge).addScaledVector(dir, -hinge.dot(dir)).normalize(); Z.crossVectors(X, dir); m1.makeBasis(X, dir, Z); q1.setFromRotationMatrix(m1); vd.set(1, 0, 0).addScaledVector(rest, -rest.x).normalize(); ve.crossVectors(vd, rest); m0.makeBasis(vd, rest, ve); return q0.setFromRotationMatrix(m0).invert().premultiply(q1); }
function ik(from, to, l1, l2, pole, mid) { va.subVectors(to, from); let L = va.length(); const M = (l1 + l2) * .9985; if (L > M) { va.multiplyScalar(M / L); L = M; to.copy(from).add(va); } va.divideScalar(L); const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); vb.copy(pole).addScaledVector(va, -pole.dot(va)).normalize(); return mid.copy(from).addScaledVector(va, k).addScaledVector(vb, h); }

class Pose {
  constructor() { this.p = J.map(v => v.clone()); this.q = J.map(() => new THREE.Quaternion()); }
  // spine: each bone turns relative to the one below
  trunk(px, py, pz, pel, sp, ch, ne, he) { const { p, q } = this; p[1].set(px, py, pz); q[1].copy(pel); const next = (i, k, r) => { p[i].subVectors(J[i], J[k]).applyQuaternion(q[k]).add(p[k]); q[i].copy(q[k]).multiply(r); }; next(2, 1, sp); next(3, 2, ch); next(4, 3, ne); next(5, 4, he); for (const i of [6, 9]) p[i].subVectors(J[i], J[3]).applyQuaternion(q[3]).add(p[3]); for (const i of [12, 16]) p[i].subVectors(J[i], J[1]).applyQuaternion(q[1]).add(p[1]); }
  leg(k, ax, ay, az, pitch, yaw = 0, toe = 0, out = .12) { const { p, q } = this, s = k === 12 ? 1 : -1; p[k + 2].set(ax, ay, az); const mid = ik(p[k], p[k + 2], TH, SH, V(out * s * .5 + yaw, 0, -1), vc); p[k + 1].copy(mid); const D = V(0, -1, 0), H = V(1, 0, out * s * .5 + yaw); q[k].copy(aim(D, V().subVectors(p[k + 1], p[k]).normalize(), H)); q[k + 1].copy(aim(D, V().subVectors(p[k + 2], p[k + 1]).normalize(), H)); q[k + 2].copy(quat(pitch, -yaw, 0)); p[k + 3].subVectors(J[k + 3], J[k + 2]).applyQuaternion(q[k + 2]).add(p[k + 2]); q[k + 3].copy(q[k + 2]).multiply(quat(toe)); }
  // arm from angles in chest space: fwd swing, out from the side, elbow bend, twist (positive brings the forearm across the body)
  arm(k, fwd, out, elbow, twist = .25, hand = 0) { const { p, q } = this, s = k === 6 ? 1 : -1, D = V(ARM.x * s, ARM.y, 0), R = q[3].clone().multiply(quat(fwd, 0, (out - .1) * s)).multiply(new THREE.Quaternion().setFromAxisAngle(D.clone().negate(), twist * s)); q[k].copy(R); p[k + 1].copy(D).multiplyScalar(UA).applyQuaternion(R).add(p[k]); q[k + 1].copy(R).multiply(quat(elbow)); p[k + 2].copy(D).multiplyScalar(FA).applyQuaternion(q[k + 1]).add(p[k + 1]); q[k + 2].copy(q[k + 1]).multiply(quat(hand)); }
  // arm reaching for a wrist position in chest space (offset from the chest joint); palm: the direction the hand points; roll about it
  reach(k, x, y, z, dir, pole, back) { const { p, q } = this, s = k === 6 ? 1 : -1, D = V(ARM.x * s, ARM.y, 0); const t = V(x * s, y, z).applyQuaternion(q[3]).add(p[3]), P = V(pole[0] * s, pole[1], pole[2]).applyQuaternion(q[3]), mid = ik(p[k], t, UA, FA, P, V()); p[k + 1].copy(mid); p[k + 2].copy(t); const a = V().subVectors(mid, p[k]).normalize(), b = V().subVectors(t, mid).normalize(), H = V().crossVectors(a, b); if (H.lengthSq() < 1e-6) H.set(1, 0, 0); H.normalize(); q[k].copy(aim(D, a, H)); q[k + 1].copy(aim(D, b, H)); const d = V(dir[0] * s, dir[1], dir[2]).normalize().applyQuaternion(q[3]), h = V(back[0], back[1] * s, back[2] * s).applyQuaternion(q[3]); q[k + 2].copy(aim(D, d, h)); } // back: where the back of the hand faces
}

// ------------------------------------------------------------------ gait
function foot(f, G) { // f: 0 = heel strike of this foot. -> z, y, pitch, toe
  f -= Math.floor(f); const S = G.S, st = G.st, mid = G.mid, flat = u => S * (u - mid); const HEEL = [-.08, .05], BALL = [-.066, -.115];
  const stance = u => { let th = 0, pv = BALL; if (u < G.land) { th = G.up * (1 - ease(u / G.land)); pv = HEEL; } else if (u > G.rise) th = -G.off * Math.pow((u - G.rise) / (st - G.rise), 1.45); const c = cos(th), s = sin(th), y = pv[0], z = pv[1]; return [flat(u) + z - (y * s + z * c), .085 + y - (y * c - z * s), th]; }; // foot turns about the heel, then about the ball
  if (f <= st) { const [z, y, th] = stance(f); return [z, y, th, th < 0 ? -th * .8 : 0]; }
  const u = (f - st) / (1 - st), a = stance(st), b = stance(0), w = 1 - st, v = S * w, h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u;
  const z = h00 * a[0] + h10 * v * 1 + h01 * b[0] + h11 * v * .35, y = lerp(a[1], b[1], ease(u)) + G.lift * sin(Math.PI * Math.pow(u, .8)) ** 1.6 - G.dip * sin(Math.PI * u) ** 2, th = u < .6 ? lerp(a[2], G.midp, ease(u / .6)) : lerp(G.midp, b[2], ease((u - .6) / .4)); return [z, y, th, a[2] < 0 ? -a[2] * .8 * (1 - ease(u * 3)) : 0];
}
export const GAIT = {
  walk: { S: 1.34, st: .61, mid: .25, land: .10, rise: .35, up: .34, off: .98, midp: -.12, lift: .035, dip: .02, H: .872, bob: .018, sway: .019, yaw: .085, list: .055, lean: .035, w: .052, arm: .36, el: .3 },
  slow: { S: 1.02, st: .64, mid: .3, land: .11, rise: .40, up: .2, off: .66, midp: -.06, lift: .022, dip: .012, H: .868, bob: .010, sway: .026, yaw: .05, list: .04, lean: .10, w: .068, arm: .19, el: .34 },
  jog: { S: 2.25, st: .37, mid: .14, land: .07, rise: .15, up: .12, off: .95, midp: -.5, lift: .24, dip: 0, H: .845, bob: .034, sway: .010, yaw: .10, list: .05, lean: .12, w: .04, arm: .62, el: 1.5 } };
function gait(G, t, P, style) {
  const a = PI2 * t, jog = G === GAIT.jog, hip = G.H + (jog ? -G.bob * cos(2 * (a - PI2 * .165)) : G.bob * cos(2 * (a - PI2 * .3))), k = cos(a + .15);
  const roll = G.list * cos(a - PI2 * .14), yw = G.yaw * k; P.trunk(G.sway * cos(a - PI2 * .3), hip + .035, 0, quat(-G.lean * .3, yw, roll), quat(-G.lean * .4, -yw * .6, -roll * .7), quat(-G.lean * .4 + .01 * cos(2 * a), -yw * 1.35, -roll * .5), quat(G.lean * .5, yw * .55, roll * .1), quat(G.lean * .3 + (jog ? 0 : -.01 * cos(2 * a + 1)), yw * .35, roll * .1));
  for (const [q, f, s] of [[12, t, 1], [16, t + .5, -1]]) { const [z, y, th, toe] = foot(f, G); P.leg(q, G.w * s + G.sway * .15 * cos(a - PI2 * .3), y, z, th, .09 * s, toe, .1); }
  arms(style, P, t, { swing: G.arm, el: G.el, k, a, slow: G === GAIT.slow });
}
// arm styles shared by walking, standing and sitting: 0 free, 1 phone in the right hand and a cup in the left, 2 both hands on a stroller, 3 leash in the right hand, left in the pocket, 4 right hand on a strap, left carrying a bag, 5 talking, 6 crossed
export const STY = { free: 0, phone: 1, push: 2, leash: 3, carry: 4, talk: 5, cross: 6 };
function arms(style, P, t, o) {
  const { swing: A = 0, el = .2, k = 0, a = 0 } = o, l = 2 * a;
  if (style === 0) { if (el > 1) { for (const [q, s] of [[6, -1], [9, 1]]) { const f = A * s * k; P.arm(q, f - .12, .16, el + .22 * s * k, .5); } return; } for (const [q, s] of [[6, -1], [9, 1]]) { const f = A * s * cos(a + .02); P.arm(q, f + (A ? -.03 : .04), .13 + (A ? 0 : .05), el * (A ? .75 : 1) + (A ? .42 * Math.max(0, s * cos(a - .35)) * A / .36 : 0), .34, .05); } return; }
  const j = A ? .006 * cos(l) : 0, sw = A ? .02 * k : 0;
  if (style === 1) { P.reach(6, .06 + sw * .4, .075 + j, -.31, [-.35, .62, -.62], [.75, -1, .25], [0, -.6, -.75]); P.reach(9, .10 - sw * .4, .02 + j, -.27, [-.45, .05, -.9], [.55, -1, .35], [1, 0, -.35]); }
  else if (style === 2) { for (const q of [6, 9]) P.reach(q, .2, -.10 + j, -.405 + .008 * cos(l), [-.1, -.25, -1], [.55, -1, .5], [0, 1, -.2]); }
  else if (style === 3) { P.reach(6, .2 + sw * .3, -.10 + j, -.24 - sw, [-.05, -.45, -1], [.5, -.9, .6], [1, 0, 0]); P.arm(9, -.18 + .10 * k * (A ? 1 : 0), .3, .72, .75, -.2); }
  else if (style === 4) { P.reach(6, .10 + sw * .2, .10 + j, -.155, [-.5, .75, .15], [.9, -1, -.15], [.2, .2, -1]); P.arm(9, .02 + A * .28 * cos(a), .13, .10, .3, 0); }
  else if (style === 5) { const g = sin(PI2 * t * 5) * .5 + sin(PI2 * t * 8 + 1) * .3, on = ease(sin(PI2 * t) * 2.2 + .4), on2 = ease(sin(PI2 * t + 2.4) * 2.2); P.reach(6, lerp(.2, .19 + .05 * g, on), lerp(-.27, .0 + .05 * g, on), lerp(-.10, -.30, on), [lerp(-.1, -.3, on), lerp(-1, .28, on), lerp(-.3, -1, on)], [.6, -1, .4], [1, -.6 * on, 0]); P.reach(9, lerp(.21, .17 - .04 * g, on2), lerp(-.28, -.05 - .04 * g, on2), lerp(-.07, -.28, on2), [lerp(-.1, -.3, on2), lerp(-1, .1, on2), lerp(-.3, -1, on2)], [.6, -1, .4], [1, -.6 * on2, 0]); }
  else if (style === 6) { P.reach(6, -.07, .035, -.185, [-1, .06, -.12], [.9, -.75, .1], [0, .2, -1]); P.reach(9, -.06, -.005, -.215, [-1, .12, .1], [.9, -.75, .1], [0, .2, -1]); }
}
function stand(t, P, style) { // weight drifts from one leg to the other; the feet stay put
  const a = PI2 * t, w = Math.tanh(2.6 * sin(a)), br = sin(a * 3) * .008, x = .036 * w, r = .055 * w, stoop = style === 1 ? .06 : 0;
  const look = style === 0 ? .34 * Math.tanh(1.8 * sin(a + 1.1)) + .1 * sin(2 * a) : style === 5 || style === 6 ? .10 * sin(2 * a + .5) : style === 1 ? .03 * sin(2 * a) : .16 * sin(a + 2), nod = style === 1 ? -.52 : style === 5 || style === 6 ? .05 * sin(a * 4) - .03 : .03 * sin(2 * a) - .02;
  P.trunk(x, .944 - .006 * Math.abs(w), .004, quat(.03, .05 * w, r), quat(-.05 - stoop, -.03 * w, -r * .8), quat(.03 + br - stoop, -.03 * w, -r * .55), quat(-.03 + nod * .45, look * .45, r * .2), quat(.02 + nod * .55, look * .55, r * .15));
  P.leg(12, .105, .085, -.02, 0, .22, 0, .18); P.leg(16, -.115, .085, .03, 0, -.26, 0, .2); arms(style, P, t, { el: .24 });
}
function sit(t, P, style) {
  const a = PI2 * t, br = sin(a * 3) * .008, nod = style === 1 ? -.5 : .04 * sin(a * 3), look = style === 0 ? .45 * Math.tanh(1.5 * sin(a)) : style === 5 ? .1 * sin(2 * a) : .02;
  P.trunk(.0, .585, .0, quat(.2, 0, 0), quat(-.08, 0, .01 * sin(a)), quat(-.1 + br, 0, 0), quat(-.02 + nod * .45, look * .45, 0), quat(.03 + nod * .55, look * .55, 0)); P.leg(12, .13, .085, -.44, 0, .16, 0, .25); P.leg(16, -.12, .085, -.36, 0, -.2, 0, .3);
  if (style === 1) arms(1, P, t, {}); else if (style === 5) { P.reach(9, .15, -.30, -.26, [-.2, -.2, -1], [.7, -.8, .4], [.15, 1, 0]); const g = sin(a * 5) * .5 + sin(a * 8 + 1) * .3, on = ease(sin(a) * 2.2 + .5); P.reach(6, .18 + .04 * g * on, lerp(-.29, -.02 + .05 * g, on), lerp(-.26, -.31, on), [-.25, lerp(-.2, .3, on), -1], [.7, -.9, .4], [.8, .3, 0]); } else for (const q of [6, 9]) P.reach(q, .14, -.295, -.27, [-.25, -.2, -1], [.75, -.8, .4], [.15, 1, 0]);
}
export const BIKE = { WR: .34, rear: [.34, .44], front: [.34, -.6], bb: [.285, 0], crank: .17, bar: [1.0, -.43], ped: .11 };
function cycle(t, P) { const a = PI2 * t, sw = .010 * sin(a); P.trunk(sw, 1.02, .2, quat(-.42, 0, sw * 1.5), quat(-.1, 0, -sw), quat(-.06, 0, -sw), quat(.2, 0, 0), quat(.34, 0, 0));
  for (const [q, s] of [[12, 1], [16, -1]]) { const an = -a + (s > 0 ? 0 : Math.PI), py = BIKE.bb[0] + cos(an) * BIKE.crank, pz = BIKE.bb[1] + sin(an) * BIKE.crank, tip = .16 + .2 * Math.max(0, -cos(an - .5)); P.leg(q, BIKE.ped * s, py + .10 + sin(tip) * .06, pz + .095, -tip, .03 * s, tip * .4, .06); }
  for (const q of [6, 9]) { const s = q === 6 ? 1 : -1, w = V(.265 * s, BIKE.bar[0] + .035, BIKE.bar[1] + .075).sub(P.p[3]).applyQuaternion(P.q[3].clone().invert()); P.reach(q, w.x * s, w.y, w.z, [-.05, .05, -1], [.7, -1, .4], [.1, 1, .5]); } }

// ------------------------------------------------------------------ dog, and wheels
// dog bones: 1 body, 2 head, 3 tail, 4..11 legs (upper, lower) x front right, front left, rear right, rear left
export const DOG = { hipY: .40, up: .2, lo: .2, x: .075, fz: -.24, rz: .2, headY: .52, headZ: -.3, tailY: .5, tailZ: .3 };
const DJ = [V(), V(0, .45, 0), V(0, DOG.headY, DOG.headZ), V(0, DOG.tailY, DOG.tailZ)]; for (const [z, s] of [[DOG.fz, 1], [DOG.fz, -1], [DOG.rz, 1], [DOG.rz, -1]]) DJ.push(V(DOG.x * s, DOG.hipY, z), V(DOG.x * s, DOG.hipY - DOG.up, z + (z > 0 ? .03 : .0)));
function dog(t, P, move) { const a = PI2 * t, M = move; P.p[1].copy(DJ[1]); P.p[1].y += M * .012 * cos(2 * a) + (1 - M) * .003 * sin(3 * a); P.q[1].copy(quat(M * .02 * sin(2 * a), M * .04 * sin(a), 0)); P.p[2].copy(DJ[2]); P.p[2].y += M * .014 * cos(2 * a + .8); P.q[2].copy(quat(M * .05 * sin(2 * a) + (1 - M) * .14 * sin(a), (1 - M) * .6 * Math.tanh(1.5 * sin(a + 1)), 0)); P.p[3].copy(DJ[3]); P.p[3].y += M * .012 * cos(2 * a); P.q[3].copy(quat(.1 * sin(a), .5 * sin(a * (M ? 3 : 6)), 0));
  [.0, .5, .75, .25].forEach((o, i) => { const f = PI2 * (t * 2 + o), sw = M * .42 * sin(f), bend = M * .75 * Math.max(0, cos(f)) ** 1.5, r = i > 1, k = 4 + i * 2; P.p[k].copy(DJ[k]); P.p[k].y += M * .012 * cos(2 * a); P.q[k].copy(quat(sw + (r ? -.12 * M : 0))); P.p[k + 1].subVectors(DJ[k + 1], DJ[k]).applyQuaternion(P.q[k]).add(P.p[k]); P.q[k + 1].copy(P.q[k]).multiply(quat(r ? bend * .8 : -bend)); }); }
// wheels: 1 front, 2 rear, 3 crank, 4 5 pedals (bicycle); 6 front, 7 rear (stroller)
export const STROLL = { r: .125, fz: -1.02, rz: -.42 };
const WJ = [V(), V(0, BIKE.front[0], BIKE.front[1]), V(0, BIKE.rear[0], BIKE.rear[1]), V(0, BIKE.bb[0], BIKE.bb[1]), V(0, BIKE.bb[0] + BIKE.crank, 0), V(0, BIKE.bb[0] - BIKE.crank, 0), V(0, STROLL.r, STROLL.fz), V(0, STROLL.r, STROLL.rz)];
function wheels(t, P) { const a = PI2 * t; for (let i = 1; i < 8; i++) { P.p[i].copy(WJ[i]); P.q[i].identity(); } for (const i of [1, 2]) P.q[i].copy(quat(-a * 2)); for (const i of [6, 7]) P.q[i].copy(quat(-a * 2)); P.q[3].copy(quat(-a)); for (const [i, s] of [[4, 1], [5, -1]]) P.p[i].set(0, BIKE.bb[0] + s * cos(-a) * BIKE.crank, s * sin(-a) * BIKE.crank); }

// ------------------------------------------------------------------ bake
export const CLIP = {}; // name -> first row
export function bake() {
  const L = [], add = (n, f, rest = J) => { CLIP[n] = L.length * (FR + 1); L.push([f, rest]); };
  for (const g of ['walk', 'slow']) for (let s = 0; s < 5; s++) add(g + s, (t, P) => gait(GAIT[g], t, P, s)); add('jog0', (t, P) => gait(GAIT.jog, t, P, 0));
  for (let s = 0; s < 7; s++) add('stand' + s, (t, P) => stand(t, P, s)); for (const s of [0, 1, 5]) add('sit' + s, (t, P) => sit(t, P, s)); add('cycle0', cycle); add('dog1', (t, P) => dog(t, P, 1), DJ); add('dog0', (t, P) => dog(t, P, 0), DJ); add('wheels', wheels, WJ);
  const W = NB * 3, H = L.length * (FR + 1), A = new Uint16Array(W * H * 4), h = THREE.DataUtils.toHalfFloat, P = new Pose(), M = new THREE.Matrix4(), T = new THREE.Matrix4(); let o = 0;
  for (const [f, rest] of L) for (let i = 0; i <= FR; i++) { for (let b = 0; b < NB; b++) { P.p[b].copy(rest[b] || J[0]); P.q[b].identity(); } f(i % FR / FR, P); for (let b = 0; b < NB; b++) { M.makeRotationFromQuaternion(P.q[b]).setPosition(P.p[b]); const r = rest[b] || J[0]; M.multiply(T.makeTranslation(-r.x, -r.y, -r.z)); const e = M.elements; for (let k = 0; k < 3; k++) for (let c = 0; c < 4; c++) A[o++] = h(e[c * 4 + k]); } }
  const t = new THREE.DataTexture(A, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export { DJ, WJ };
