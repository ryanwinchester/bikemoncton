// The menu over a paused ride. Esc, the minimap or gamepad Start opens it. It reuses the start screen, adds "Keep riding", and
// owns the answer to "is the game paused?", which main.js uses to stop stepping and drawing the world.
// host: { playing(), mapOpen(), openMap(bool), letGo(), where() } from game.js.
export function createMenu(ui, sound, host) {
  const $ = s => ui.querySelector(s), start = $('#start'), hud = $('#hud'), mini = $('#menuBtn'), load = $('#load'), box = document.createElement('div');
  box.id = 'pause'; box.hidden = true; box.innerHTML = '<button type="button" data-do="ride">Keep riding</button><button type="button" data-do="map">City map</button><button type="button" data-do="sound"></button>'; load.after(box);
  const title = document.createElement('h2'), list = $('#places'), sign = $('.sign'); title.id = 'pick'; load.before(title); load.setAttribute('role', 'status');
  const [bRide, bMap, bSound] = box.children;
  let open = false, busy = false, dirty = true, loaded = false;
  const paused = () => open || busy || host.mapOpen();
  const mode = () => busy ? 'busy' : host.mapOpen() ? 'map' : open ? 'menu' : host.playing() ? 'ride' : 'start';
  const label = () => { bSound.textContent = 'Sound: ' + (sound.on ? 'on' : 'off'); };
  function sync() { // make the page match the state
    const p = host.playing(), m = host.mapOpen(), was = start.hidden; start.hidden = p && !busy && (!open || m); start.classList.toggle('paused', open); start.classList.toggle('ready', loaded); title.textContent = open ? 'Or ride somewhere else' : loaded ? 'Choose where to start' : 'Loading the city'; box.hidden = !open; hud.inert = paused(); sound.hush(p && paused()); dirty = true;
    if (open) { start.setAttribute('role', 'dialog'); start.setAttribute('aria-modal', 'true'); start.setAttribute('aria-label', 'Menu'); } else for (const a of ['role', 'aria-modal', 'aria-label']) start.removeAttribute(a);
    if (open && was && !start.hidden) { start.scrollTop = 0; (fromMap ? bMap : bRide).focus({ preventScroll: true }); fromMap = false; }
  }
  let fromMap = false;
  function show() { if (mode() !== 'ride') return; host.letGo(); open = true; const w = host.where(); load.textContent = w ? 'Paused on ' + w : 'Paused'; label(); sync(); }
  function hide() { if (mode() !== 'menu') return; document.activeElement?.blur(); host.letGo(); open = false; sync(); }
  const toMap = () => { fromMap = true; host.openMap(true); }, flip = () => { sound.toggle(); label(); };
  const back = () => { const m = mode(); if (m === 'map') host.openMap(false); else if (m === 'menu') hide(); else show(); };
  box.addEventListener('click', e => { const d = e.target.dataset.do; if (d === 'ride') hide(); else if (d === 'map') toMap(); else if (d === 'sound') flip(); });

  // Before the first ride: a press on the background or a riding key points at the list instead of doing nothing.
  function point() { sign.classList.remove('nudge'); void sign.offsetWidth; sign.classList.add('nudge'); if (!list.contains(document.activeElement)) list.firstChild.focus({ preventScroll: true }); list.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  start.addEventListener('click', e => { if (mode() === 'start' && loaded && !e.target.closest('button')) point(); });

  // ---------- keys: caught before the game sees them ----------
  const DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  function move([dx, dy]) { // focus the nearest button that way
    const all = [...start.querySelectorAll('button')].filter(b => b.offsetParent), at = document.activeElement; if (!all.includes(at)) return all[0]?.focus();
    const a = at.getBoundingClientRect(); let best = null, bd = 1e9;
    for (const b of all) { if (b === at) continue; const r = b.getBoundingClientRect(), cx = r.left + r.width / 2 - a.left - a.width / 2, cy = r.top + r.height / 2 - a.top - a.height / 2, along = cx * dx + cy * dy; if (along < 6) continue;
      const gap = dx ? Math.max(r.top - a.bottom, a.top - r.bottom, 0) : Math.max(r.left - a.right, a.left - r.right, 0); if (dx && gap > 0) continue; const d = along + gap * 4 + Math.abs(dx ? cy : cx) * .05; if (d < bd) { bd = d; best = b; } }
    if (best) best.focus(); else if (mode() === 'start' && dy < 0) point();
  }
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const m = mode(), c = e.code;
    if (c === 'Escape') { e.stopPropagation(); if (!e.repeat && m !== 'start' && m !== 'busy') { e.preventDefault(); back(); } return; }
    if (m === 'ride') { if (e.target === mini && (c === 'Space' || c === 'Enter')) e.stopPropagation(); return; } // let the button work, don't brake
    if (c === 'KeyF') return; // frame rate, in main.js
    if (m === 'map' && c === 'KeyM') return; e.stopPropagation();
    if (m === 'busy') { if (DIR[c] || c === 'Space') e.preventDefault(); return; }
    if (m === 'map') return;
    if (m === 'start' && !loaded) return;
    if (DIR[c]) { e.preventDefault(); move(DIR[c]); } else if (m === 'start') { if (!e.repeat && (/^(Key[WASDE]|Shift(Left|Right))$/.test(c) || c === 'Space' && !e.target.closest?.('button'))) point(); } else if (m === 'menu' && !e.repeat) { if (c === 'KeyM') toMap(); else if (c === 'KeyN') flip(); }
  }, true);

  // ---------- the minimap as a button ----------
  // Pointer events, because browsers send no click for a second finger while the first one steers. A drag is not a press.
  let down = null, last = -1e9;
  mini.addEventListener('pointerdown', e => { if (down || e.button) return; down = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false }; mini.setPointerCapture(e.pointerId); });
  mini.addEventListener('pointermove', e => { if (down?.id === e.pointerId && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down.far = true; });
  mini.addEventListener('pointercancel', e => { if (down?.id === e.pointerId) { down = null; last = e.timeStamp; } });
  mini.addEventListener('pointerup', e => { if (down?.id !== e.pointerId) return; const far = down.far; down = null; last = e.timeStamp; if (!far) show(); });
  mini.addEventListener('touchend', e => e.preventDefault(), { passive: false }); // or the tap also lands on the menu that just opened
  mini.addEventListener('click', e => { if (e.timeStamp - last > 500) show(); }); // keyboard and screen readers

  // ---------- gamepad: Start opens and closes, D-pad moves, A picks ----------
  let held = 0; const PAD = { 9: back, 12: () => move(DIR.ArrowUp), 13: () => move(DIR.ArrowDown), 14: () => move(DIR.ArrowLeft), 15: () => move(DIR.ArrowRight), 0: () => { if (start.contains(document.activeElement)) document.activeElement.click(); } };
  function poll() { let now = 0; for (const p of navigator.getGamepads?.() || []) if (p) for (const b in PAD) if (p.buttons[b]?.pressed) now |= 1 << b; const fresh = now & ~held; held = now; if (fresh && mode() === 'start' && loaded && !list.contains(document.activeElement)) return point(); if (fresh) for (const b in PAD) if (fresh >> b & 1 && (b === '9' ? mode() !== 'busy' : mode() === 'menu' || mode() === 'start' && loaded)) { PAD[b](); break; } }

  document.addEventListener('visibilitychange', () => { if (document.hidden) show(); dirty = true; });
  addEventListener('resize', () => { dirty = true; }); document.getElementById('view').addEventListener('webglcontextrestored', () => { dirty = true; });
  sync();
  return {
    get paused() { return paused(); }, sync, poll,
    ready() { loaded = true; sync(); list.firstChild.focus({ preventScroll: true }); sign.classList.add('nudge'); }, fail() { title.textContent = 'That did not work'; },
    redraw() { if (!dirty || host.mapOpen()) return false; dirty = false; return true; }, // while paused: does the still picture need drawing again?
    travel(on) { busy = on; if (on) { open = fromMap = false; host.letGo(); } sync(); if (!on && document.hidden) show(); },
  };
}
