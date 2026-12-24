import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// City bike and rider. Local frame: -Z forward, +X right, y = 0 at the tyre contact.
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), WR = .345, BB = V(0, .285, 0), REAR = V(0, WR, .44), FRONT = V(0, WR, -.625), CR = .17;
const nz = g => { if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); return g; };
function rod(a, b, r1, r2 = r1, seg = 12) { const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r2, r1, L, seg, 1); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate(a.x, a.y, a.z); return nz(g); }
const ball = (p, r, sx = 1, sy = 1, sz = 1) => nz(new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(p.x, p.y, p.z));
const tube = (pts, r, n = 24) => nz(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 7));
// Loft of elliptical sections: [center, halfWidthX, halfDepth, superellipse exponent]
function loft(S, n = 20) {
  const P = [], I = [], m = S.length;
  for (let i = 0; i < m; i++) {
    const [c, a, b, e = 2] = S[i], t = S[Math.min(i + 1, m - 1)][0].clone().sub(S[Math.max(i - 1, 0)][0]).normalize(), X = V(1, 0, 0).addScaledVector(t, -t.x).normalize(), Y = t.clone().cross(X);
    for (let j = 0; j < n; j++) { const w = j / n * Math.PI * 2, C = Math.cos(w), D = Math.sin(w), q = c.clone().addScaledVector(X, a * Math.sign(C) * Math.abs(C) ** (2 / e)).addScaledVector(Y, b * Math.sign(D) * Math.abs(D) ** (2 / e)); P.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; I.push(a, b, c, b, d, c); }
  for (const e of [0, m - 1]) { const c = S[e][0], k = P.length / 3; P.push(c.x, c.y, c.z); for (let j = 0; j < n; j++) { const a = e * n + j, b = e * n + (j + 1) % n; e ? I.push(a, b, k) : I.push(b, a, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const limb = (rows, n = 16) => loft(rows.map(([y, a, b = a, z = 0]) => [V(0, y, z), a, b]), n);

function cloth(hex, scale) { // woven fabric: colour plus fine bump
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), d = x.createImageData(64, 64);
  for (let i = 0; i < 4096; i++) { const v = 128 + ((i % 64 & 1) ^ ((i >> 6) & 1) ? 26 : -26) + (Math.random() - .5) * 40; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0);
  const m = new THREE.MeshStandardMaterial({ color: hex, roughness: .92 }); m.userData.t = c; return m;
}

export function createBike() {
  const root = new THREE.Group(), lean = new THREE.Group(); root.add(lean); root.rotation.order = 'YXZ';
  const M = {
    paint: new THREE.MeshPhysicalMaterial({ color: 0x0c4a4e, roughness: .38, metalness: .25, clearcoat: 1, clearcoatRoughness: .08 }),
    black: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: .5, metalness: .3 }), rubber: new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: .92 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: .28, metalness: .95 }), tan: new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: .7 }),
    skin: new THREE.MeshPhysicalMaterial({ color: 0xc58f6d, roughness: .58, sheen: .3, sheenRoughness: .5, sheenColor: 0xff8866 }), shirt: cloth(0xb8402c), shorts: cloth(0x2f3a45), pack: cloth(0x5e6448),
    hair: new THREE.MeshStandardMaterial({ color: 0x2c1e15, roughness: .85 }), white: new THREE.MeshStandardMaterial({ color: 0xdedcd4, roughness: .45 }), sole: new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: .8 }), shoe: cloth(0x33383d),
    red: new THREE.MeshStandardMaterial({ color: 0x880808, emissive: 0xff1808, emissiveIntensity: 1.6, roughness: .3 }), lamp: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d8, emissiveIntensity: 1.2, roughness: .2 }),
  };
  const add = (parent, mat, ...gs) => { const m = new THREE.Mesh(gs.length > 1 ? mergeGeometries(gs.map(g => { g = nz(g); return g; })) : gs[0], M[mat]); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

  // frame
  const ST = V(0, .80, .165), HT = V(0, .875, -.425), HB = V(0, .735, -.472), SP = V(0, .945, .21);
  const stay = s => [rod(V(.035 * s, .285, .05), V(.066 * s, WR, .44), .010, .008), rod(V(.022 * s, .765, .155), V(.066 * s, WR, .44), .0085, .007)];
  add(lean, 'paint', rod(BB, ST, .0165), rod(BB, V(0, .765, -.462), .022, .021), rod(V(0, .775, .158), V(0, .845, -.434), .017, .018), rod(HB, HT, .024), rod(V(-.035, .285, 0), V(.035, .285, 0), .024), ...stay(1), ...stay(-1), ball(ST, .018));
  add(lean, 'black', rod(ST, SP, .0135), rod(V(0, .785, .16), V(0, .81, .168), .021), rod(V(-.02, .29, .02), V(.02, .29, .02), .02));
  const sad = loft([[V(0, .955, .345), .03, .012], [V(0, .966, .33), .072, .022], [V(0, .968, .27), .078, .026], [V(0, .966, .2), .058, .025], [V(0, .964, .12), .026, .02], [V(0, .96, .06), .016, .014], [V(0, .955, .05), .006, .006]]); add(lean, 'tan', sad);
  add(lean, 'steel', tube([V(.02, .945, .1), V(.024, .93, .2), V(.03, .95, .3)], .0035), tube([V(-.02, .945, .1), V(-.024, .93, .2), V(-.03, .95, .3)], .0035));
  // rack, rear light, bottle, mudguards
  const guard = (c, a0, a1, r = .372) => { const g = new THREE.TorusGeometry(r, .026, 6, 40, a1 - a0); g.scale(1, 1, .9); g.rotateZ(a0); g.rotateY(Math.PI / 2); g.translate(c.x, c.y, c.z); return g; };
  add(lean, 'black', guard(REAR, .1, 2.5)); // over the rear wheel
  add(lean, 'black', rod(V(.06, .755, .18), V(.06, .765, .60), .005), rod(V(-.06, .755, .18), V(-.06, .765, .60), .005), rod(V(-.06, .765, .6), V(.06, .765, .6), .005), rod(V(-.06, .76, .4), V(.06, .76, .4), .004), rod(V(.075, WR, .44), V(.06, .762, .46), .005), rod(V(-.075, WR, .44), V(-.06, .762, .46), .005));
  add(lean, 'red', nz(new THREE.BoxGeometry(.05, .026, .016).translate(0, .735, .612)));
  add(lean, 'steel', rod(V(0, .43, -.155), V(0, .60, -.315), .035, .035, 18), rod(V(0, .60, -.315), V(0, .625, -.338), .02, .018));
  // drivetrain (right side)
  const crank = new THREE.Group(); crank.position.copy(BB); lean.add(crank);
  const teeth = []; for (let i = 0; i < 42; i++) { const a = i / 42 * Math.PI * 2; teeth.push(nz(new THREE.BoxGeometry(.003, .008, .006).translate(0, .087, 0).rotateX(a).translate(.047, 0, 0))); }
  const ring = nz(new THREE.RingGeometry(.066, .085, 48).rotateY(Math.PI / 2).translate(.0485, 0, 0)), ring2 = nz(new THREE.RingGeometry(.066, .085, 48).rotateY(-Math.PI / 2).translate(.0455, 0, 0));
  const spider = [0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.283; return rod(V(.047, 0, 0), V(.047, Math.cos(a) * .07, Math.sin(a) * .07), .008, .005, 6); });
  add(crank, 'steel', ring, ring2, ...teeth, rod(V(-.06, 0, 0), V(.062, 0, 0), .012)); add(crank, 'black', ...spider, rod(V(.066, 0, 0), V(.074, CR, 0), .013, .010), rod(V(-.066, 0, 0), V(-.074, -CR, 0), .013, .010));
  const pedals = [1, -1].map(s => { const p = new THREE.Group(); p.position.set(.074 * s, CR * s, 0); add(p, 'black', nz(new THREE.BoxGeometry(.095, .016, .085).translate(.062 * s, 0, 0)), rod(V(0, 0, 0), V(.1 * s, 0, 0), .006)); crank.add(p); return p; });
  const c1 = .0865, c2 = .034, zc = .44, yc = WR - .285, chain = [];
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 - .1 - i / 12 * Math.PI; chain.push(V(.047, .285 + Math.sin(-a) * -c1 * -1, Math.cos(a) * c1)); }
  add(lean, 'steel', rod(V(.047, .285 + c1, 0), V(.047, WR + c2, zc), .0035, .0035, 5), rod(V(.047, .285 - c1, 0), V(.047, .235, .47), .0035, .0035, 5), rod(V(.047, .235, .47), V(.047, WR - c2, zc), .0035, .0035, 5), nz(new THREE.CylinderGeometry(.042, .034, .03, 24).rotateZ(-Math.PI / 2).translate(.05, WR, zc)));
  add(lean, 'black', rod(V(.055, .325, .45), V(.055, .235, .475), .012, .009, 8));

  // wheels
  const wheel = parent => {
    const w = new THREE.Group(); parent.add(w);
    const tyre = new THREE.TorusGeometry(WR - .019, .019, 12, 72).rotateY(Math.PI / 2), wall = [-1, 1].map(s => new THREE.TorusGeometry(WR - .031, .0045, 6, 64).rotateY(Math.PI / 2).translate(.0135 * s, 0, 0));
    add(w, 'rubber', tyre); add(w, 'tan', ...wall);
    const rim = new THREE.LatheGeometry([[.296, 0], [.3, .009], [.314, .012], [.317, .008]].flatMap(([r, x]) => [new THREE.Vector2(r, x)]).concat([[.317, -.008], [.314, -.012], [.3, -.009], [.296, 0]].map(([r, x]) => new THREE.Vector2(r, x))), 64).rotateZ(Math.PI / 2); add(w, 'black', rim).material.side = THREE.DoubleSide;
    const sp = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, s = i % 2 ? 1 : -1, o = a + (i % 4 < 2 ? .9 : -.9); sp.push(rod(V(.028 * s, Math.cos(o) * .022, Math.sin(o) * .022), V(0, Math.cos(a) * .3, Math.sin(a) * .3), .0011, .0011, 3)); }
    add(w, 'steel', ...sp, rod(V(-.05, 0, 0), V(.05, 0, 0), .014), rod(V(-.03, 0, 0), V(-.026, 0, 0), .024), rod(V(.026, 0, 0), V(.03, 0, 0), .024), nz(new THREE.RingGeometry(.055, .08, 40).rotateY(Math.PI / 2).translate(-.038, 0, 0)), nz(new THREE.RingGeometry(.055, .08, 40).rotateY(-Math.PI / 2).translate(-.0395, 0, 0)));
    return w;
  };
  const rearW = wheel(lean); rearW.position.copy(REAR);
  // steering assembly rotates about the head tube
  const axis = HT.clone().sub(HB).normalize(), steer = new THREE.Group(); steer.position.copy(HB); lean.add(steer); const o = p => p.clone().sub(HB);
  const frontW = wheel(steer); frontW.position.copy(o(FRONT));
  add(steer, 'paint', ...[1, -1].flatMap(s => [rod(o(V(.05 * s, .715, -.478)), o(V(.055 * s, .5, -.55)), .014, .012), rod(o(V(.055 * s, .5, -.55)), o(V(.055 * s, WR, -.625)), .012, .008)]), rod(o(V(-.055, .718, -.478)), o(V(.055, .718, -.478)), .016));
  const gf = guard(FRONT, 1.05, 2.75); add(steer, 'black', gf.translate(-HB.x, -HB.y, -HB.z));
  const barY = .985, barZ = -.475;
  add(steer, 'black', rod(o(HT), o(V(0, .93, -.407)), .018), rod(o(V(0, .925, -.41)), o(V(0, barY, barZ)), .017, .016), tube([V(-.31, barY + .012, barZ + .055), V(-.17, barY + .012, barZ + .015), V(-.05, barY, barZ), V(.05, barY, barZ), V(.17, barY + .012, barZ + .015), V(.31, barY + .012, barZ + .055)].map(o), .0125, 40), ...[1, -1].flatMap(s => [tube([V(.17 * s, barY + .004, barZ + .002), V(.18 * s, barY - .012, barZ - .035), V(.27 * s, barY - .015, barZ - .015)].map(o), .005), rod(o(V(.165 * s, barY + .01, barZ + .012)), o(V(.18 * s, barY + .011, barZ + .017)), .018)]));
  add(steer, 'tan', ...[1, -1].map(s => rod(o(V(.195 * s, barY + .012, barZ + .022)), o(V(.315 * s, barY + .012, barZ + .056)), .0165, .0165)));
  add(steer, 'black', tube([V(.17, barY, barZ - .01), V(.12, barY - .03, barZ - .10), V(.05, barY - .16, barZ - .05), V(.06, .72, -.49), V(.06, .45, -.57)].map(o), .0025), tube([V(-.17, barY, barZ - .01), V(-.12, barY - .03, barZ - .10), V(-.03, barY - .15, barZ - .02), V(-.02, .8, -.45)].map(o), .0025), rod(o(V(0, .955, -.52)), o(V(0, .955, -.585)), .024, .03));
  add(steer, 'lamp', nz(new THREE.CircleGeometry(.026, 20).rotateY(Math.PI)).translate(0, .955 - HB.y, -.586 - HB.z));
  add(steer, 'steel', ball(o(V(-.12, barY + .035, barZ + .008)), .022, 1, .7, 1));

  // ---------- rider ----------
  const rider = new THREE.Group(); lean.add(rider); const upper = new THREE.Group(); upper.position.set(0, 1.0, .19); rider.add(upper); // origin at the hips
  const body = add(upper, 'shirt', loft([[V(0, .0, .012), .142, .102, 2.3], [V(0, .05, -.005), .158, .118, 2.3], [V(0, .15, -.06), .15, .11, 2.3], [V(0, .26, -.125), .163, .118, 2.4], [V(0, .36, -.19), .182, .118, 2.5], [V(0, .425, -.235), .165, .098, 2.3], [V(0, .463, -.257), .108, .082], [V(0, .484, -.268), .073, .068], [V(0, .497, -.274), .066, .062], [V(0, .494, -.273), .06, .056], [V(0, .47, -.262), .056, .052]], 28));
  add(upper, 'skin', loft([[V(0, .43, -.238), .066, .062], [V(0, .475, -.262), .061, .059], [V(0, .515, -.276), .055, .056], [V(0, .555, -.282), .053, .055], [V(0, .6, -.283), .052, .054]], 20)); // the neck grows out of the collar and stays with the shoulders; the head turns on top of it
  add(rider, 'shorts', loft([[V(0, .945, .225), .12, .09], [V(0, .965, .215), .165, .125, 2.4], [V(0, 1.03, .19), .165, .125, 2.4], [V(0, 1.075, .17), .155, .117, 2.3]], 26));
  const head = new THREE.Group(); head.position.set(0, .49, -.285); upper.add(head);
  add(head, 'skin', loft([[V(0, .035, -.045), .03, .035], [V(0, .055, -.045), .052, .066], [V(0, .1, -.03), .069, .088], [V(0, .15, -.02), .076, .098], [V(0, .2, -.015), .075, .098], [V(0, .25, -.012), .05, .066], [V(0, .268, -.012), .01, .012]], 24), ball(V(.077, .135, .0), .02, .5, 1.2, .8), ball(V(-.077, .135, .0), .02, .5, 1.2, .8), loft([[V(0, .106, -.11), .011, .011], [V(0, .114, -.121), .0145, .016], [V(0, .124, -.122), .0125, .014], [V(0, .142, -.116), .0085, .01], [V(0, .162, -.11), .006, .007]], 14));
  add(head, 'hair', loft([[V(0, .075, .045), .052, .03], [V(0, .12, .035), .07, .055], [V(0, .19, .022), .08, .076], [V(0, .23, .01), .07, .07]], 20));
  // helmet with vents
  const hel = new THREE.SphereGeometry(.118, 40, 20, 0, 6.2832, 0, 1.68), hp = hel.attributes.position; for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), rib = Math.sin(x * 95) > .25 && y > .035 && Math.abs(z) < .09 ? .955 : 1; hp.setXYZ(i, x * .86 * rib, y * .86 * rib, z * 1.18 * rib); } hel.computeVertexNormals(); hel.translate(0, .185, -.008); add(head, 'white', hel);
  add(head, 'black', tube([V(.083, .19, -.03), V(.077, .1, -.045), V(.03, .032, -.06), V(-.03, .032, -.06), V(-.077, .1, -.045), V(-.083, .19, -.03)], .004), ...[-.045, 0, .045].map(x => ball(V(x, .268 - x * x * 9, .0), .011, 1, .5, 5.2)));
  // roll-top backpack
  const pk = new THREE.Group(); pk.position.set(0, .235, .005); pk.rotation.x = -.5; upper.add(pk);
  add(pk, 'pack', loft([[V(0, -.19, .03), .11, .05, 4], [V(0, -.175, .035), .135, .072, 4], [V(0, 0, .045), .138, .082, 4], [V(0, .15, .035), .13, .07, 4], [V(0, .185, .03), .12, .03, 3], [V(0, .2, .03), .118, .024, 3]], 28)); add(pk, 'black', nz(new THREE.BoxGeometry(.2, .1, .02).translate(0, -.08, .127)), rod(V(-.12, .2, .03), V(.12, .2, .03), .019), rod(V(.0, .19, .06), V(0, .02, .128), .006));
  add(upper, 'black', ...[1, -1].map(s => tube([V(.075 * s, .43, -.155), V(.095 * s, .455, -.235), V(.1 * s, .38, -.31), V(.115 * s, .26, -.235), V(.13 * s, .14, -.06)], .013)));

  const bone = (mat, rows) => { const g = new THREE.Group(); add(g, mat, limb(rows)); rider.add(g); return g; };
  const TH = .435, SHN = .43, UA = .29, FA = .265, sides = [1, -1].map(s => {
    const L = { s, thigh: bone('skin', [[0, .072, .078], [.1, .076, .082], [.25, .066, .07], [.38, .052, .056], [TH, .05, .053]]), shin: bone('skin', [[-.015, .046, .048], [.05, .05, .05], [.13, .053, .06, .012], [.24, .042, .046, .006], [.36, .03, .034], [SHN, .031, .036]]), foot: new THREE.Group(), arm: bone('skin', [[0, .043, .046], [.12, .041, .044], [.24, .035, .037], [UA, .036, .036]]), fore: bone('skin', [[-.01, .035, .036], [.07, .038, .036], [.17, .029, .027], [FA, .022, .02]]), hand: new THREE.Group() };
    add(L.thigh, 'shorts', limb([[-.05, .085, .09], [.05, .092, .096], [.18, .09, .092], [.285, .084, .084], [.29, .078, .078]]));
    add(L.arm, 'shirt', limb([[-.035, .045, .05], [0, .06, .064], [.06, .06, .062], [.16, .056, .056], [.165, .048, .048]]));
    add(L.shin, 'white', limb([[.34, .036, .04], [.345, .038, .042], [SHN + .02, .038, .044]]));
    add(L.foot, 'shoe', loft([[V(0, -.035, .075), .028, .025], [V(0, -.022, .068), .036, .042, 2.5], [V(0, -.018, .02), .04, .05, 2.5], [V(0, -.035, -.05), .043, .034, 2.5], [V(0, -.045, -.12), .046, .025, 2.5], [V(0, -.05, -.165), .034, .018, 2.4], [V(0, -.052, -.182), .012, .01]], 18)); add(L.foot, 'sole', loft([[V(0, -.07, .082), .03, .012, 3], [V(0, -.07, .0), .042, .013, 3], [V(0, -.072, -.11), .048, .013, 3], [V(0, -.07, -.182), .022, .011, 3]], 16)); rider.add(L.foot);
    add(L.hand, 'skin', ball(V(0, .01, .005), .03, 1.35, .75, 1), ...[0, 1, 2, 3].map(i => tube([V((-.032 + i * .021), .02, -.005), V((-.032 + i * .021), .016, -.034), V((-.032 + i * .021), -.012, -.034)], .0095, 6)), tube([V(-.04 * s, .008, .012), V(-.052 * s, -.004, -.012)], .0105, 4)); rider.add(L.hand);
    return L;
  });

  const a = V(), b = V(), c = V(), d = V(), e = V(), q = new THREE.Quaternion(), mx = new THREE.Matrix4(), X = V(), Z = V();
  const point = (g, from, to, hint) => { g.position.copy(from); d.subVectors(to, from).normalize(); X.copy(hint).addScaledVector(d, -hint.dot(d)).normalize(); Z.crossVectors(X, d); mx.makeBasis(X, d, Z); g.quaternion.setFromRotationMatrix(mx); };
  const ik = (from, to, l1, l2, pole, out) => { e.subVectors(to, from); let L = e.length(); const m = (l1 + l2) * .999; if (L > m) { e.multiplyScalar(m / L); L = m; to.copy(from).add(e); } e.divideScalar(L); const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); X.copy(pole).addScaledVector(e, -pole.dot(e)).normalize(); return out.copy(from).addScaledVector(e, k).addScaledVector(X, h); };
  const RX = V(1, 0, 0), Pk = V(), Pe = V(), qs = new THREE.Quaternion();

  // s: {crank, wheel, steer, lean, effort 0..1, stand 0..1, look, foot (one foot down 0..1)}
  function pose(s) {
    crank.rotation.x = -s.crank; for (const p of pedals) p.rotation.x = s.crank + .1; rearW.rotation.x = -s.wheel; frontW.rotation.x = -s.wheel;
    steer.quaternion.setFromAxisAngle(axis, -s.steer); lean.rotation.z = -s.lean;
    const bob = Math.sin(s.crank * 2) * .006 * s.effort, sway = Math.sin(s.crank) * (.012 + .03 * s.stand) * s.effort;
    upper.position.set(sway * .4, 1.0 + bob + s.stand * .07, .19 - s.stand * .1); upper.rotation.set(-.12 * s.effort - .1 * s.stand, 0, -sway * .8 + s.lean * .12); head.rotation.set(.22 + .16 * s.effort + .1 * s.stand, -s.look, s.lean * .55);
    upper.updateMatrix();
    for (const L of sides) {
      const k = L.s, ang = -s.crank + (k > 0 ? 0 : Math.PI);
      a.set(.092 * k, 1.0 + s.stand * .06, .19 - s.stand * .1); const py = BB.y + Math.cos(ang) * CR, pz = BB.z + Math.sin(ang) * CR, tip = .18 + .2 * Math.max(0, -Math.cos(ang - .5)) - .08 * Math.cos(ang);
      b.set(.13 * k, py + .098 + Math.sin(tip) * .06, pz + .065);
      if (s.foot && k < 0) b.lerp(d.set(-.26, .085 + .0, -.02), s.foot);
      Pk.set(.12 * k + (s.foot && k < 0 ? -.4 * s.foot : 0), .25, -1); ik(a, b, TH, SHN, Pk, c); point(L.thigh, a, c, RX); point(L.shin, c, b, RX);
      L.foot.position.copy(b); L.foot.rotation.set(-tip * (s.foot && k < 0 ? 1 - s.foot : 1) + .05, 0, 0); L.foot.rotation.y = -.06 * k;
      a.set(.178 * k, .40, -.225).applyMatrix4(upper.matrix); b.set(.262 * k, barY + .03, barZ + .05).sub(HB).applyQuaternion(steer.quaternion).add(HB); L.hand.position.copy(b); L.hand.quaternion.copy(steer.quaternion); qs.setFromAxisAngle(RX, .35); L.hand.quaternion.multiply(qs); L.hand.rotation.y -= .28 * k * 0;
      d.copy(b).add(e.set(.0, .012, .035)); b.copy(d); Pe.set(.75 * k, -.75, .25); ik(a, b, UA, FA, Pe, c); point(L.arm, a, c, RX); point(L.fore, c, b, RX);
    }
  }
  pose({ crank: .6, wheel: 0, steer: 0, lean: 0, effort: .4, stand: 0, look: 0, foot: 0 });
  return { root, lean, pose, WR, wheelbase: 1.065, eye: V(0, 1.55, .13), setFirstPerson(f) { head.visible = !f; body.visible = !f; pk.visible = !f; upper.visible = !f; for (const L of sides) L.arm.visible = !f; } };
}
