// All sound is synthesised: wind, tyres, freewheel, bell, bumps, far-off city hum.
export function createSound() {
  let ac, n = {}, on = true, tick = 0, hush = false, nap;
  const level = () => { if (ac) n.out.gain.setTargetAtTime(on && !hush ? .7 : 0, ac.currentTime, .06); };
  const noise = (len, f) => { const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l += (w - l) * f; d[i] = l; } const m = ac.sampleRate * .05 | 0; for (let i = 0; i < m; i++) d[i] = d[i] * i / m + d[d.length - m + i] * (1 - i / m); return b; };
  const layer = (buf, type, freq, q) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(n.out); s.start(); return { f, g, s }; };
  const blip = (f, dur, vol, type = 'sine', t = ac.currentTime) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(n.out); o.start(t); o.stop(t + dur); };
  return {
    start() { if (ac) return ac.resume(); ac = new (window.AudioContext || window.webkitAudioContext)(); n.out = ac.createGain(); n.out.gain.value = on && !hush ? .7 : 0; n.out.connect(ac.destination); const w = noise(4, .5), b = noise(4, .04); n.wind = layer(w, 'bandpass', 500, .6); n.tyre = layer(w, 'lowpass', 300, .5); n.city = layer(b, 'lowpass', 180, .3); n.rush = layer(w, 'bandpass', 900, .9); n.hiss = w; },
    toggle() { on = !on; level(); return on; }, get on() { return on; },
    hush(h) { if (h === hush) return; hush = h; clearTimeout(nap); if (!ac) return; if (!h) ac.resume(); level(); if (h) nap = setTimeout(() => ac.suspend(), 500); }, // fade out while paused, then stop the audio engine
    bell() { if (!ac) return; const t = ac.currentTime; for (const [d, v] of [[0, .22], [.13, .17]]) for (const [f, k] of [[2350, 1], [3920, .5], [6210, .25]]) blip(f, .9 * k + .2, v * k, 'sine', t + d); },
    bump(v) { if (!ac) return; blip(75, .16, Math.min(.5, v * .09), 'triangle'); blip(190, .06, Math.min(.2, v * .03), 'square'); },
    // boost: a rising whoosh, the air rushing past while it lasts, a dull click when empty, a small tick when a charge is back
    surge() { if (!ac) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n.hiss; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(1900, t + .45); f.frequency.exponentialRampToValueAtTime(520, t + 1.3); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.34, t + .3); g.gain.exponentialRampToValueAtTime(.0001, t + 1.3); s.connect(f).connect(g).connect(n.out); s.start(t, Math.random() * 2); s.stop(t + 1.35); },
    rush(k, v) { if (!ac) return; const t = ac.currentTime; n.rush.g.gain.setTargetAtTime(k * .09, t, .12); n.rush.f.frequency.setTargetAtTime(500 + v * 60, t, .15); },
    empty() { if (ac) blip(120, .09, .16, 'triangle'); }, ready() { if (ac) blip(1500, .06, .035); },
    update(dt, { speed, rough, coasting, traffic }) {
      if (!ac) return; const t = ac.currentTime, v = speed;
      n.wind.g.gain.setTargetAtTime(Math.min(.15, v * v * .00075), t, .15); n.wind.f.frequency.setTargetAtTime(350 + v * 45, t, .15);
      n.tyre.g.gain.setTargetAtTime(Math.min(.6, v * (.022 + rough * .07)), t, .08); n.tyre.f.frequency.setTargetAtTime(180 + v * 38 + rough * 500, t, .08);
      n.city.g.gain.setTargetAtTime(.25 + traffic * .5, t, .6);
      if (coasting && v > .8) { tick += dt * v * 11; while (tick > 1) { tick -= 1; blip(3100 + Math.random() * 500, .012, .022, 'square'); } }
    },
  };
}
