import * as THREE from 'three';
import { createBike } from './bike.js';
import { createSound } from './sound.js';
import { createMap } from './map.js';
import { createTouch } from './touch.js';
import { createMenu } from './menu.js';
import { createBoost } from './boost.js';
// Riding, cameras and interface.
const G = 9.81, MASS = 86, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), damp = (k, dt) => 1 - Math.exp(-k * dt);
const ROUGH = { road: 0, sidewalk: .12, path: .1, gravel: .6, grass: .8, dirt: .7, sand: 1, mud: 1.2, water: 1.5 }, ROLL = { road: .006, sidewalk: .007, path: .008, gravel: .016, grass: .032, dirt: .024, sand: .07, mud: .11, water: .3 };
export const PLACES = [
  ['Main Street', 'From Steadman Street through downtown', 494, -275, 242, 'Main'], ['Riverfront Park', 'Along the chocolate river', 588, -196, 39], ['Victoria Park', 'Old maples and grand houses', -931.5, -650.5, 164],
  ['Gunningsville Bridge', 'Across to Riverview', -589, 1245, 153, 'Gunningsville'], ['Université de Moncton', 'Campus loop', -518, -1588, 352, 'Université'], ['Centennial Park', 'Lake, woods and trails', -3030, 8.5, 186], ['Downtown Dieppe', 'Town square and city hall', 2362, -812, 200], ['Magnetic Hill Wharf Village', '', -8555, -5360, 350]];

export function createGame(ctx, q) {
  const { camera, player, shot } = ctx, ui = document.getElementById('ui'), bike = createBike(), sound = createSound(), key = {}; ctx.scene.add(bike.root);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, map: (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.scale(1, 2); const r = g.createRadialGradient(32, 32, 0, 32, 32, 31); r.addColorStop(0, 'rgba(10,12,16,.55)'); r.addColorStop(.35, 'rgba(10,12,16,.25)'); r.addColorStop(1, 'rgba(10,12,16,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })() })); shade.scale.set(.35, 1, .95); bike.root.add(shade);
  const S = { v: 0, yaw: 0, steer: 0, lean: 0, pitch: 0, y: 0, vy: 0, air: false, crank: .6, wheel: 0, effort: 0, stand: 0, foot: 1, type: 'road', jolt: 0, jv: 0, wet: 0 }, cam = { mode: 0, yaw: 0, pitch: 0, idle: 9, pos: new THREE.Vector3(), h: 0, dist: 3.7, init: false }, safe = { x: 0, z: 0, yaw: 0, t: 0 };
  let playing = false, mapOpen = false, map, miniT = 0, nameT = 0, odo = 0, orbit = 0, demo = q.has('demo');

  ui.innerHTML = `<div id="hud" hidden><div id="blade"><b></b><span></span></div><div id="speed"><b>0</b><span>km/h</span></div><button id="menuBtn" type="button" aria-label="Pause and open the menu" title="Menu (Esc)"><canvas id="mini" width="380" height="380"></canvas><i></i></button><div id="hint"></div></div>
  <div id="start"><div class="sign"><h1>Moncton <br>by bike</h1><p id="load">Unfolding the map</p><div id="bar"><i></i></div><div id="places" hidden></div></div>
  <dl id="keys"><dt>Esc</dt><dd>pause and menu</dd><dt>W A S D or arrows</dt><dd>pedal, brake, steer</dd><dt>Shift</dt><dd>sprint</dd><dt>E</dt><dd>boost, three charges that refill</dd><dt>Space</dt><dd>hard brake</dd><dt>C</dt><dd>rider's eye or chase view</dd><dt>M</dt><dd>city map</dd><dt>B</dt><dd>bell</dd><dt>R</dt><dd>back to the road</dd></dl><p id="thumbs">Left thumb steers. Right thumb pedals: slide up to sprint, down to brake, left to boost. Drag the view to look around. Tap the small map for this menu.</p><small id="credit"></small></div>
  <div id="map" hidden><canvas></canvas><p>Pick a street to ride from there. <span class="mouse">Drag to move, scroll to zoom, M or Esc to close.</span></p><button>Close</button></div>`;
  const $ = s => ui.querySelector(s), hud = $('#hud'), start = $('#start'), blade = $('#blade'), mapEl = $('#map'), mapCv = $('#map canvas'), hint = $('#hint'); let hintT = 0;
  const say = (t, d = 3) => { hint.textContent = t; hint.classList.add('on'); hintT = d; };
  const boost = createBoost(hud, sound, say);
  if (shot && !q.has('ui')) ui.style.display = 'none';

  // ---------- placing the bike ----------
  function placeAt(x, z, deg, street) { const n = ctx.data.nearestRoad(x, z, 160, r => (!street || r.car && r.name?.includes(street)) && (r.car || ['cycleway', 'path', 'footway'].includes(r.c)) && !r.tunnel && r.service !== 'driveway'); let yaw = (deg || 0) * Math.PI / 180;
    if (n) { const p = n.road.p, i = n.seg * 2, dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1]; let a = Math.atan2(dx, -dz); if (!n.road.one && Math.abs(wrap(a - yaw)) > Math.PI / 2) a += Math.PI; yaw = a; const off = n.road.car ? (n.road.one ? n.road.w / 2 - .9 : Math.max(.7, n.road.w / 2 - 1.0)) : 0; x = n.px + Math.cos(yaw) * off; z = n.pz + Math.sin(yaw) * off; } spawn(x, z, yaw); }
  function spawn(x, z, yaw) { boost.reset(); const y = ctx.terrain.groundAt(x, z).y; player.pos.set(x, y, z); Object.assign(S, { v: 0, rate: 0, tx: 0, yaw, y, vy: 0, steer: 0, lean: 0, pitch: 0, air: false, wet: 0 }); Object.assign(safe, { x, z, yaw, t: 0 }); cam.init = false; cam.yaw = cam.pitch = 0; player.heading = yaw; pose(0); }

  // ---------- riding ----------
  const pad = () => { for (const p of navigator.getGamepads?.() || []) if (p) return p; return null; };
  const axes = { x: 0, go: 0, brake: 0, hard: 0, sprint: 0 };
  function input() { const p = pad(); axes.x = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0); axes.go = key.KeyW || key.ArrowUp ? 1 : 0; axes.brake = key.KeyS || key.ArrowDown ? 1 : 0; axes.hard = key.Space ? 1 : 0; axes.sprint = key.ShiftLeft || key.ShiftRight ? 1 : 0;
    if (touch.x) axes.x = touch.x; axes.go = Math.max(axes.go, touch.go); axes.brake = Math.max(axes.brake, touch.brake); axes.sprint = Math.max(axes.sprint, touch.sprint);
    if (p) { if (Math.abs(p.axes[0]) > .12) axes.x = p.axes[0]; axes.go = Math.max(axes.go, p.buttons[7]?.value || 0); axes.brake = Math.max(axes.brake, p.buttons[6]?.value || 0); if (p.buttons[0]?.pressed) axes.sprint = 1; if (p.buttons[1]?.pressed) axes.hard = 1; boost.pad(p.buttons[2]?.pressed); } if (demo) { axes.go = 1; axes.x = 0; } }
  const wheelY = (x, z, y) => { const g = ctx.terrain.groundAt(x, z, y); S.g = g; return g.y - S.y > .62 ? S.y : g.y; };
  function ride(dt) {
    const n = Math.min(8, Math.ceil(Math.abs(S.v) * dt / .25)); if (n > 1) { for (let i = 0; i < n; i++) ride(dt / n); return; } // never move further than walls and parapets are thick
    input(); if (boost.update(dt, S.v, axes.brake || axes.hard)) axes.go = axes.sprint = 1; const fx = Math.sin(S.yaw), fz = -Math.cos(S.yaw), P = player.pos; let v = S.v;
    const yf = wheelY(P.x + fx * .625, P.z + fz * .625, S.y), yr = wheelY(P.x - fx * .44, P.z - fz * .44, S.y), type = S.g.type; S.type = type;
    const target = Math.atan2(yf - yr, 1.065), gy = (yf * .44 + yr * .625) / 1.065, grade = S.air ? 0 : clamp(target, -.35, .35);
    // power from the legs: strong from standstill, limited by watts at speed
    const watts = axes.sprint ? 620 : 270, push = S.air ? 0 : axes.go * Math.min(watts / Math.max(v, .6), axes.sprint ? 260 : 190);
    let f = push + (S.air ? 0 : boost.push(v)) - MASS * G * Math.sin(grade) - .26 * v * Math.abs(v); const roll = MASS * G * (ROLL[type] ?? .01) + (axes.hard ? 520 : axes.brake && v > .05 ? 300 : 0);
    v += f / MASS * dt; const r = roll / MASS * dt; if (!S.air) v = Math.abs(v) < r ? (axes.brake && !axes.go ? v : 0) : v - Math.sign(v) * r;
    if (axes.brake && !axes.go && v < .05) v += (-1.1 - v) * damp(4, dt); // walk it backwards
    else if (v < 0 && !axes.brake) v = Math.abs(f) < 200 && !axes.go ? 0 : v; v = clamp(v, -1.3, 22);
    // steering: bars at low speed, lean at high speed
    // The tightest turn is a circle of 1.3 m at walking pace, 3.5 m at 22 km/h, 6 m at 32 km/h (a street corner at cruising speed), 15 m at 54 km/h;
    // a little wider while sprinting, tighter with the hard brake on. Keys wind the bars on within a fifth of a second, so a tap only corrects.
    const full = axes.x, held = Math.abs(full) > .99; S.tx = S.tx || 0; if (held && Math.abs(S.tx) < 1 || S.tx * full < 0) S.tx = clamp(S.tx + Math.sign(full) * (S.tx * full < 0 ? 14 : 5) * dt, -1, 1); else S.tx = held ? full : Math.abs(full) < Math.abs(S.tx) ? S.tx + (full - S.tx) * damp(16, dt) : full;
    const tight = (1.3 + .06 * v * v) * (axes.hard ? .75 : axes.sprint && v > 6 ? 1.15 : 1), want = S.tx * v / tight; S.rate = (S.rate || 0) + (want - (S.rate || 0)) * damp(11, dt); S.yaw = wrap(S.yaw + S.rate * dt);
    S.steer += (clamp(S.rate * 1.065 / Math.max(1.2, Math.abs(v)), -.72, .72) - S.steer) * damp(10, dt);
    let nx = P.x + Math.sin(S.yaw) * v * dt, nzz = P.z - Math.cos(S.yaw) * v * dt; const m = ctx.data.meta; nx = clamp(nx, m.x0 + 25, m.x1 - 25); nzz = clamp(nzz, m.z0 + 25, m.z1 - 25);
    // steep faces and walls
    const high = (a, d) => ctx.terrain.groundAt(nx + Math.sin(a) * d, nzz - Math.cos(a) * d, S.y).y - S.y > .62, dir = S.yaw + (v < 0 ? Math.PI : 0);
    if (high(dir, .66)) { // glance off along the wall, or stop when square on
      const L = !high(dir - .7, .9), Rr = !high(dir + .7, .9); if (L !== Rr) { S.yaw = wrap(S.yaw + (L ? -1 : 1) * 3.2 * dt); v *= 1 - 1.2 * dt; } else { if (Math.abs(v) > 1) sound.bump(v); v *= -.15; } nx = P.x; nzz = P.z; }
    for (const s of [1, -1]) if (high(S.yaw + s * Math.PI / 2, .32)) { nx -= Math.cos(S.yaw) * s * .04; nzz -= Math.sin(S.yaw) * s * .04; }
    for (const o of [.45, -.35]) for (const src of ['buildings', 'trees', 'cars', 'people']) { const h = ctx[src].collide(nx + Math.sin(S.yaw) * o, nzz - Math.cos(S.yaw) * o, .3, S.y); if (h) { nx += h.nx * h.depth; nzz += h.nz * h.depth; const into = -(Math.sin(S.yaw) * h.nx - Math.cos(S.yaw) * h.nz) * Math.sign(v || 1); if (into > .1) { if (Math.abs(v) * into > 1.2) { sound.bump(Math.abs(v) * into); S.jv -= Math.min(2, Math.abs(v) * into * .3); if (src === 'cars' && Math.abs(v) > 3) say('Watch the traffic'); } v *= Math.max(0, 1 - into * 1.15); } } }
    P.x = nx; P.z = nzz; S.v = v;
    // vertical: follow the ground, or fly
    const slopeV = v * Math.tan(clamp(target, -.6, .6)); if (S.air) { S.vy -= G * dt; S.y += S.vy * dt; if (S.y <= gy) { sound.bump(-S.vy * 1.3); S.jv += S.vy * .35; S.y = gy; S.air = false; } }
    else if (gy < S.y - .07 - Math.abs(v) * .012 && S.y - gy > .16) { S.air = true; S.vy = Math.min(S.lastVy || 0, 2.5); } else { const dy = gy - S.y; if (dy > .05 && v > 1.5) S.jv -= Math.min(1, dy * v * .5); S.y += dy * damp(28, dt); S.lastVy = slopeV; }
    S.pitch += ((S.air ? S.pitch * .98 : target) - S.pitch) * damp(16, dt); const rough = ROUGH[type] ?? 0; S.jv += (-S.jolt * 260 - S.jv * 22) * dt + (Math.random() - .5) * rough * Math.min(Math.abs(v), 8) * .05; S.jolt = clamp(S.jolt + S.jv * dt, -.09, .06);
    // water and mud
    S.wet = type === 'water' ? S.wet + dt : 0; if (S.wet > .7) { say('The Petitcodiac wins. Back on the road.'); spawn(safe.x, safe.z, safe.yaw); return; } if ((type === 'road' || type === 'path') && (safe.t += dt) > 2) Object.assign(safe, { x: P.x, z: P.z, yaw: S.yaw, t: 0 });
    // legs
    const pedal = axes.go && !S.air, cad = Math.min(11.5, Math.abs(v) / (v < 4 ? 1.0 : v < 7 ? 1.05 + (v - 4) * .1 : 1.35)); S.cad = (S.cad || 0) + ((pedal ? Math.max(2.2, cad) : 0) - (S.cad || 0)) * damp(pedal ? 6 : 9, dt); S.crank += S.cad * dt; S.wheel += v * dt / bike.WR;
    S.effort += (((pedal ? .55 + .45 * axes.sprint + clamp(grade * 4, 0, .5) : 0)) - S.effort) * damp(4, dt); S.stand += ((pedal && (axes.sprint && v < 9 || grade > .07 || boost.left) ? 1 : 0) - S.stand) * damp(3.5, dt); S.foot += ((Math.abs(v) < .35 && !axes.go ? 1 : 0) - S.foot) * damp(7, dt);
    S.lean += (.72 * Math.tanh(Math.atan(Math.abs(v) * S.rate / G) / .72) /* never flat on the road */ * (v < 0 ? 0 : 1) - S.foot * .15 - S.lean) * damp(8, dt); odo += Math.abs(v) * dt; player.speed = v; player.heading = S.yaw; P.y = S.y;
    sound.update(dt, { speed: Math.abs(v), rough, coasting: !pedal && !S.air, traffic: Math.min(1, (ctx.cars.nearbyVehicles?.(P.x, P.z, 60)?.length || 0) / 12) });
  }
  function pose() { bike.root.position.set(player.pos.x, S.y + S.jolt * .3, player.pos.z); bike.root.rotation.set(S.pitch, -S.yaw, 0); bike.pose({ crank: S.crank, wheel: S.wheel, steer: S.steer, lean: S.lean, effort: S.effort, stand: S.stand, look: clamp((S.rate || 0) * .5, -.5, .5), foot: S.foot }); }

  // ---------- cameras ----------
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  // The camera looks down on the rider, and through a tilted lens everything upright leans outwards: riding past a wood, tree after tree seemed to fall
  // over. So, as with an architect's camera, it is held level and the lens is shifted down instead: what is upright stays upright all over the picture.
  const eul = new THREE.Euler(0, 0, 0, 'YXZ');
  function level() { eul.setFromQuaternion(camera.quaternion, 'YXZ'); const s = clamp(eul.x, -.36, .36); eul.x -= s; camera.quaternion.setFromEuler(eul); shift(-Math.tan(s) / (2 * Math.tan(camera.fov * Math.PI / 360))); }
  function shift(y) { camera.view = { enabled: y !== 0, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: y, width: 1, height: 1 }; camera.updateProjectionMatrix(); } // (setViewOffset would also set the aspect)
  function follow(dt) {
    const fast = clamp(Math.abs(S.v) / 14, 0, 1); cam.idle += dt; if (cam.idle > 2.2 && Math.abs(S.v) > 1.5) { cam.yaw += -cam.yaw * damp(2, dt); cam.pitch += -cam.pitch * damp(2, dt); } bike.setFirstPerson(cam.mode === 1);
    if (cam.mode === 1) { bike.root.updateMatrixWorld(); v1.copy(bike.eye); v1.y += S.stand * .06 + Math.sin(S.crank * 2) * .008 * S.effort; bike.lean.localToWorld(v1); camera.position.copy(v1); camera.position.y += S.jolt * .35; camera.rotation.set(S.pitch * .6 - .25 + cam.pitch, -S.yaw - clamp((S.rate || 0) * .2, -.28, .28) + cam.yaw, -S.lean * .5, 'YXZ'); }
    else {
      if (!cam.init) cam.h = S.yaw; cam.h = wrap(cam.h + wrap(S.yaw - cam.h) * damp(5 + fast * 1.5, dt)); const a = cam.h - cam.yaw, up = .27 - cam.pitch, D = cam.dist + fast * .7 + boost.level * .35, tx = player.pos.x, tz = player.pos.z, ty = S.y + 1.28; let d = D;
      const dx = -Math.sin(a) * Math.cos(up), dz = Math.cos(a) * Math.cos(up), dy = Math.sin(up); for (let k = 1.2; k <= D; k += .35) if (ctx.buildings.collide(tx + dx * k, tz + dz * k, .25, ty + dy * k)) { d = Math.max(1.1, k - .4); break; } cam.d = cam.init ? cam.d + (d - cam.d) * damp(d < cam.d ? 14 : 3, dt) : d;
      v1.set(tx + dx * cam.d, ty + dy * cam.d, tz + dz * cam.d); const g = ctx.terrain.groundAt(v1.x, v1.z, S.y + .3).y + .35; if (v1.y < g) v1.y = g; cam.sy = cam.init ? cam.sy + (v1.y - cam.sy) * damp(14, dt) : v1.y; camera.position.set(v1.x, cam.sy, v1.z); v2.set(tx + Math.sin(a) * 2.2, S.y + 1.22, tz - Math.cos(a) * 2.2); camera.up.set(0, 1, 0); camera.lookAt(v2); camera.rotateZ(-S.lean * .05); cam.init = true;
    }
    const f = (cam.mode ? 74 : 60) + fast * 9 + boost.level * 8 + clamp(1 - camera.aspect, 0, .5) * 26; if (Math.abs(camera.fov - f) > .05) { camera.fov += (f - camera.fov) * damp(3, dt); } level(); camera.updateMatrixWorld();
  }
  function hudUpdate(dt) { boost.draw();
    if ((nameT -= dt) < 0) { nameT = .25; const P = player.pos, n = ctx.data.nearestRoad(P.x, P.z, 40, r => r.name), c = ctx.data.nearestRoad(P.x, P.z, 60, r => r.name && r.car && r.name !== n?.road.name); blade.classList.toggle('on', !!n); if (n) { blade.firstChild.textContent = n.road.name; blade.lastChild.textContent = c ? 'near ' + c.road.name : ''; } $('#speed b').textContent = Math.round(Math.abs(S.v) * 3.6); }
    if ((miniT -= dt) < 0) { miniT = .05; map.mini($('#mini'), player.pos.x, player.pos.z, S.yaw); } if (hintT > 0 && (hintT -= dt) <= 0) hint.classList.remove('on');
  }

  // ---------- city map ----------
  const mv = { x: 0, z: 0, s: .5 }; function mapDraw() { const r = Math.min(devicePixelRatio, 2), w = innerWidth, h = innerHeight; mapCv.width = w * r; mapCv.height = h * r; const g = mapCv.getContext('2d'); const o = map.draw(g, mv.x, mv.z, mv.s * r, w * r, h * r, true), P = player.pos; g.save(); g.translate(o.X(P.x), o.Z(P.z)); g.rotate(S.yaw); g.scale(r, r); g.beginPath(); g.moveTo(0, -14); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#b8402c'; g.fill(); g.restore(); }
  function openMap(o) { mapOpen = o; mapEl.hidden = !o; if (o) { letGo(); fingers.clear(); document.exitPointerLock?.(); mv.x = player.pos.x; mv.z = player.pos.z; mapDraw(); } menu.sync(); }
  const zoomAt = (px, py, k) => { const dx = (px - innerWidth / 2) / mv.s, dz = (py - innerHeight / 2) / mv.s, s = clamp(mv.s * k, .06, 3); mv.x += dx - dx * mv.s / s; mv.z += dz - dz * mv.s / s; mv.s = s; redraw(); };
  let queued = false; const redraw = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; if (mapOpen) mapDraw(); }); } };
  const fingers = new Map(); let moved = 0; // one finger or the mouse drags, two pinch, a tap picks a street
  mapCv.addEventListener('pointerdown', e => { if (!fingers.size) moved = 0; fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size > 1) moved = 99; mapCv.setPointerCapture(e.pointerId); });
  mapCv.addEventListener('pointermove', e => { const p = fingers.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1], n = fingers.size; moved += Math.abs(dx) + Math.abs(dy); if (moved < 9) { p[0] = e.clientX; p[1] = e.clientY; return; }
    const o = n === 2 && [...fingers].find(f => f[0] !== e.pointerId)[1], d0 = o && Math.hypot(p[0] - o[0], p[1] - o[1]); p[0] = e.clientX; p[1] = e.clientY; if (n < 3) { mv.x -= dx / n / mv.s; mv.z -= dy / n / mv.s; } if (o && d0 > 10) zoomAt((p[0] + o[0]) / 2, (p[1] + o[1]) / 2, Math.hypot(p[0] - o[0], p[1] - o[1]) / d0); redraw(); });
  mapCv.addEventListener('pointercancel', e => { fingers.delete(e.pointerId); moved = 99; });
  mapCv.addEventListener('pointerup', e => { const had = fingers.delete(e.pointerId); if (!had || fingers.size || moved >= 9) return; const x = mv.x + (e.clientX - innerWidth / 2) / mv.s, z = mv.z + (e.clientY - innerHeight / 2) / mv.s; if (ctx.data.nearestRoad(x, z, 120)) { openMap(false); go(x, z, 0); } });
  mapCv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0015)); }, { passive: false });
  let settleAll = async () => {}; async function go(x, z, deg, street) { menu.travel(true); placeAt(x, z, deg, street); start.hidden = false; start.classList.add('busy'); $('#load').textContent = 'Riding over'; await new Promise(r => setTimeout(r, 40)); await settleAll(); start.classList.remove('busy'); hud.hidden = false; playing = true; miniT = nameT = 0; pose(); follow(0); hudUpdate(.001); menu.travel(false); }

  const press = c => { if (!playing) return; if (c === 'KeyM') openMap(!mapOpen); else if (c === 'KeyC') { cam.mode ^= 1; cam.init = false; cam.yaw = cam.pitch = 0; } else if (c === 'KeyB') sound.bell(); else if (c === 'KeyE') { if (!mapOpen) boost.use(); } else if (c === 'KeyR') placeAt(player.pos.x, player.pos.z, S.yaw * 180 / Math.PI); else if (c === 'KeyH') hud.classList.toggle('off'); else if (c === 'KeyN') say(sound.toggle() ? 'Sound on' : 'Sound off', 1.5); };
  const touch = createTouch(ui, press); $('#map button').addEventListener('click', () => openMap(false));
  const letGo = () => { touch.release(); look = null; for (const k in key) key[k] = false; };
  const menu = createMenu(ui, sound, { playing: () => playing, mapOpen: () => mapOpen, openMap, letGo, where: () => ctx.data.nearestRoad(player.pos.x, player.pos.z, 40, r => r.name)?.road.name });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey) return; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && playing) e.preventDefault(); if (e.repeat) return; key[e.code] = true; press(e.code); });
  addEventListener('keyup', e => { key[e.code] = false; }); addEventListener('blur', () => { for (const k in key) key[k] = false; });
  const cv = document.getElementById('view'); let look = null; cv.addEventListener('pointerdown', e => { if (playing && !look) { look = [e.clientX, e.clientY, e.pointerId]; cv.setPointerCapture(e.pointerId); } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (look?.[2] === e.pointerId) look = null; }); cv.addEventListener('pointermove', e => { if (look?.[2] !== e.pointerId) return; const s = cam.mode ? .0032 : .005; cam.yaw = wrap(cam.yaw - (e.clientX - look[0]) * s); cam.pitch = clamp(cam.pitch - (e.clientY - look[1]) * s * .7, -.95, .7); look = [e.clientX, e.clientY, look[2]]; cam.idle = 0; }); cv.addEventListener('wheel', e => { cam.dist = clamp(cam.dist * Math.exp(e.deltaY * .001), 2.2, 9); }, { passive: true });

  return {
    progress(p, t) { $('#load').textContent = `${t}, ${Math.round(p * 100)}%`; $('#bar i').style.transform = `scaleX(${p})`; }, fail(e) { menu.fail(); $('#load').textContent = 'Could not load: ' + e.message; },
    async start(settle) {
      settleAll = settle; map = createMap(ctx); ctx.say = say; $('#credit').textContent = 'Map data © OpenStreetMap contributors (ODbL). Elevation: Terrain Tiles, Mapzen and NRCan. Tree cover: © ESA WorldCover 2021. Measured with aerial photos and park and tree data of the City of Moncton. Contains information licensed under the Open Government Licence – New Brunswick.'; const p0 = PLACES[0]; placeAt(...p0.slice(2));
      if (shot) { spawn(player.pos.x, player.pos.z, 0); return; }
      this.progress(.92, 'Opening the streets'); await new Promise(r => setTimeout(r, 20)); await settle(true); /* the skyline follows while the list of places is up */ $('#bar').hidden = true;
      const L = $('#places'); L.hidden = false; L.innerHTML = PLACES.map((p, i) => `<button data-i="${i}"><b>${p[0]}</b><span>${p[1]}</span>${i ? '' : '<em>Start here</em>'}</button>`).join(''); menu.ready(); L.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sound.start(); b.blur(); const p = PLACES[b.dataset.i]; go(...p.slice(2)); }); if (demo || q.has('go')) go(+q.get('x') || PLACES[0][2], +q.get('z') || PLACES[0][3], +q.get('yaw') || PLACES[0][4]);
    },
    update(dt) { if (shot) { if (S.shotRide) { ride(dt); pose(); follow(dt); hudUpdate(dt); } return; } if (mapOpen) return; if (playing) { ride(dt); pose(); follow(dt); hudUpdate(dt); } else if (ctx.terrain) { orbit += dt; pose(); const P = player.pos, f = 4.6, sd = -1.7 + Math.sin(orbit * .12) * .7, X = Math.sin(S.yaw), Z = -Math.cos(S.yaw); camera.position.set(P.x - X * f - Z * sd, P.y + 1.75, P.z - Z * f + X * sd); camera.fov = 55; shift(0); camera.lookAt(P.x + X * 8 + Z * 3.4, P.y + 1.7, P.z + Z * 8 - X * 3.4); camera.updateMatrixWorld(); } },
    // screenshots: {ride:1} shows the bike with the game camera; keys:{KeyW:1} are held during t seconds
    freeCam(c) {
      if (c.ride) { if (!S.shotRide || c.fresh !== 0) { if (!c._p) { placeAt(c.x, c.z, c.yaw); c._p = 1; cam.mode = c.first ? 1 : 0; for (const k in key) key[k] = false; Object.assign(key, c.keys || {}); S.v = c.v || 0; S.shotRide = true; pose(); follow(1); } } bike.root.visible = true; return; }
      S.shotRide = false; bike.root.visible = false; camera.position.set(c.x, (c.y ?? player.pos.y + c.h), c.z); camera.rotation.set(c.pitch * Math.PI / 180, -c.yaw * Math.PI / 180, 0, 'YXZ'); camera.fov = c.fov; shift(0); camera.updateMatrixWorld();
    }, state: S, spawn, placeAt, key, menu, boost, get riding() { return playing; },
  };
}
