// Thumb controls: steering pad on the left; sprint / pedal / brake on the right (slide between them without lifting).
export function createTouch(ui, press) {
  const T = { x: 0, go: 0, brake: 0, sprint: 0 }, el = document.createElement('div'); el.id = 'touch';
  el.innerHTML = '<div id="steer"><i></i></div><div id="legs"><b data-k="sprint">Sprint</b><b data-k="go">Pedal</b><b data-k="brake">Brake</b></div><nav><button data-c="KeyM">Map</button><button data-c="KeyC">View</button><button data-c="KeyB">Bell</button><button data-c="KeyR">Reset</button></nav>';
  ui.querySelector('#hud').append(el); const steer = el.querySelector('#steer'), knob = steer.firstChild, legs = el.querySelector('#legs');
  const track = (pad, move, end) => { let id = null; const stop = e => { if (e.pointerId === id) { id = null; end(); } };
    pad.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; pad.setPointerCapture(id); move(e, true); }); pad.addEventListener('pointermove', e => { if (e.pointerId === id) move(e, false); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, stop); return () => { id = null; end(); }; };
  let x0 = 0; const setX = d => { const r = 58, v = Math.max(-1, Math.min(1, d / r)); T.x = Math.sign(v) * Math.abs(v) ** 1.4; knob.style.transform = `translateX(${v * r}px)`; };
  const r1 = track(steer, (e, first) => { if (first) { const b = steer.getBoundingClientRect(), c = b.left + b.width / 2; x0 = Math.abs(e.clientX - c) < 34 ? e.clientX : c; } setX(e.clientX - x0); }, () => setX(0));
  const zone = k => { T.go = k === 'go' || k === 'sprint' ? 1 : 0; T.sprint = k === 'sprint' ? 1 : 0; T.brake = k === 'brake' ? 1 : 0; for (const b of legs.children) b.classList.toggle('on', b.dataset.k === k); };
  const r2 = track(legs, e => { let best = null, bd = 1e9; for (const b of legs.children) { const r = b.getBoundingClientRect(), d = Math.max(r.top - e.clientY, e.clientY - r.bottom, 0); if (d < bd) { bd = d; best = b.dataset.k; } } zone(best); }, () => zone(null));
  el.querySelector('nav').addEventListener('click', e => { const c = e.target.dataset.c; if (c) press(c); });
  const on = () => document.body.classList.add('touch'); if (matchMedia('(pointer:coarse)').matches) on(); addEventListener('touchstart', on, { once: true, passive: true });
  addEventListener('contextmenu', e => { if (document.body.classList.contains('touch')) e.preventDefault(); });
  T.release = () => { r1(); r2(); }; return T;
}
