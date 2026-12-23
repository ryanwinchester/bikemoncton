import { CHARGES } from './boost.js';
// Thumb controls: steering pad on the left; sprint / pedal / brake on the right (slide between them without lifting), boost beside them.
export function createTouch(ui, press) {
  const T = { x: 0, go: 0, brake: 0, sprint: 0 }, el = document.createElement('div'); el.id = 'touch';
  el.innerHTML = '<div id="steer"><i></i></div><div id="legs"><b data-k="sprint">Sprint</b><b data-k="go">Pedal</b><b data-k="brake">Brake</b></div><div id="kick"><b>Boost</b>' + CHARGES + '</div><nav><button data-c="KeyM">Map</button><button data-c="KeyC">View</button><button data-c="KeyB">Bell</button><button data-c="KeyR">Reset</button></nav>';
  ui.querySelector('#hud').append(el); const steer = el.querySelector('#steer'), knob = steer.firstChild, legs = el.querySelector('#legs');
  const track = (pad, move, end) => { let id = null; const stop = e => { if (e.pointerId === id) { id = null; end(); } };
    pad.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; pad.setPointerCapture(id); move(e, true); }); pad.addEventListener('pointermove', e => { if (e.pointerId === id) move(e, false); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, stop); return () => { id = null; end(); }; };
  let x0 = 0; const setX = d => { const r = 58, v = Math.max(-1, Math.min(1, d / r)); T.x = Math.sign(v) * Math.abs(v) ** 1.4; knob.style.transform = `translateX(${v * r}px)`; };
  const r1 = track(steer, (e, first) => { if (first) { const b = steer.getBoundingClientRect(), c = b.left + b.width / 2; x0 = Math.abs(e.clientX - c) < 34 ? e.clientX : c; } setX(e.clientX - x0); }, () => setX(0));
  const zone = k => { T.go = k === 'go' || k === 'sprint' ? 1 : 0; T.sprint = k === 'sprint' ? 1 : 0; T.brake = k === 'brake' ? 1 : 0; for (const b of legs.children) b.classList.toggle('on', b.dataset.k === k); };
  // Boost: tap it with any finger, or slide the pedalling thumb over it; each visit spends one charge and the legs keep going
  const kick = el.querySelector('#kick'); let over = false;
  const boost = e => { const r = kick.getBoundingClientRect(), m = over ? 10 : 0, on = e.clientX < r.right + m && e.clientY > r.top - 14 - m && e.clientY < r.bottom + 14 + m; if (on && !over) { press('KeyE'); if (!T.go) zone('go'); } return over = on; };
  kick.addEventListener('pointerdown', e => { e.preventDefault(); if (T.go || T.brake) press('KeyE'); else legs.dispatchEvent(new PointerEvent('pointerdown', e)); }); // a free thumb landing here starts pedalling too
  const r2 = track(legs, (e, first) => { if (first) over = false; if (boost(e)) return; let best = null, bd = 1e9; for (const b of legs.children) { const r = b.getBoundingClientRect(), d = Math.max(r.top - e.clientY, e.clientY - r.bottom, 0); if (d < bd) { bd = d; best = b.dataset.k; } } zone(best); }, () => zone(null));
  el.querySelector('nav').addEventListener('click', e => { const c = e.target.dataset.c; if (c) press(c); });
  const on = () => document.body.classList.add('touch'); if (matchMedia('(pointer:coarse)').matches) on(); addEventListener('touchstart', on, { once: true, passive: true });
  // The page itself never zooms: a stray double tap or pinch used to leave the game enlarged with no easy way back. (The city map has its own
  // pinch, which works on.) style.css forbids it with touch-action; iPhones need telling here as well.
  for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
  let tap = 0; document.addEventListener('touchend', e => { const twice = e.timeStamp - tap < 350; tap = e.timeStamp; if (twice && e.cancelable && !e.target.closest?.('button,a')) e.preventDefault(); }, { passive: false });
  addEventListener('contextmenu', e => { if (document.body.classList.contains('touch')) e.preventDefault(); });
  T.release = () => { r1(); r2(); }; return T;
}
