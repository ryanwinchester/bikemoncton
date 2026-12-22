// Boost: three charges that refill one after another. Spending one adds about three seconds of hard extra push on top of a sprint.
// Everything runs on dt from ride(), so it stands still whenever the game does.
export const BOOST = { max: 3, refill: 7.5, time: 3, top: 17.5 };
const damp = (k, dt) => 1 - Math.exp(-k * dt);
// Chevrons, like the ones on a sharp-curve sign. Any .charges element in the display is kept up to date.
export const CHARGES = `<i class="charges">${'<i><i></i></i>'.repeat(BOOST.max)}</i>`;

export function createBoost(hud, sound, say) {
  const B = { charges: BOOST.max, fill: 0, left: 0, level: 0 }; let last = 0, padWas = false, seen = '', denied = 0;
  const rush = document.createElement('div'); rush.id = 'rush'; hud.prepend(rush);
  const plate = document.createElement('div'); plate.id = 'boost'; plate.innerHTML = CHARGES; hud.querySelector('#speed').append(plate);

  // spend a charge; pressing again while boosting adds time, not force
  B.use = () => {
    if (!B.charges) { sound.empty(); denied = .35; say('Boost is recharging', 1.2); return false; }
    B.charges--; B.left += BOOST.time; sound.surge(); return true;
  };
  B.pad = down => { if (down && !padWas) B.use(); padWas = !!down; };
  // returns true while the rider should be pedalling flat out
  B.update = (dt, v, braking) => {
    if (B.charges < BOOST.max && (B.fill += dt / BOOST.refill) >= 1) { B.charges++; B.fill = B.charges < BOOST.max ? B.fill - 1 : 0; sound.ready(); }
    if (last - v > 2.5) B.left = B.level = 0; // hit something, or moved elsewhere
    last = v; B.left = Math.max(0, B.left - dt); denied = Math.max(0, denied - dt);
    const go = B.left > 0 && !braking; B.level += ((go ? 1 : 0) - B.level) * damp(go ? 5 : braking ? 14 : 2.6, dt); if (!go && B.level < .01) B.level = 0;
    sound.rush(B.level, Math.abs(v)); return go;
  };
  // newtons: gentle off the line, fading out towards top speed so hills and descents behave
  B.push = v => B.level * (130 + 190 * Math.min(1, Math.max(0, v) / 5)) * Math.min(1, Math.max(0, (BOOST.top - v) / 4));
  B.reset = () => { B.left = B.level = 0; };
  B.draw = () => {
    const f = Math.round(B.fill * 40), k = `${B.charges},${f},${B.left > 0},${denied > 0}`; rush.style.opacity = (B.level * .9).toFixed(2); if (k === seen) return; seen = k;
    for (const c of hud.querySelectorAll('.charges')) [...c.children].forEach((e, i) => { e.classList.toggle('full', i < B.charges); e.firstChild.style.width = i < B.charges ? '100%' : i === B.charges ? f * 2.5 + '%' : '0'; });
    hud.classList.toggle('boosting', B.left > 0); hud.classList.toggle('noboost', !B.charges); hud.classList.toggle('denied', denied > 0);
  };
  return B;
}
