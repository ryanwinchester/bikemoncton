// Mini-map (heading up) and the full city map, both drawn from the same street data the world is built on.
const RC = { motorway: 5, trunk: 5, primary: 4, secondary: 3.4, tertiary: 3, residential: 2.2, unclassified: 2.2, living_street: 2.2, service: 1.2, cycleway: 1.1, footway: .7, path: .7, pedestrian: 1.6, track: 1 };
const LCOL = [[225, 228, 212], [225, 228, 212], [205, 199, 186], [122, 160, 176], [163, 190, 146], [189, 203, 177], [226, 222, 190], [181, 206, 154], [214, 213, 206], [168, 198, 142], [226, 214, 186], [232, 230, 220], [218, 215, 212], [225, 228, 212], [200, 196, 196], [186, 203, 160], [186, 205, 170]];
export function createMap(ctx) {
  const { data } = ctx, m = data.meta, lm = m.landcover;
  let base; function land() { // quarter-size land colours
    if (base) return base; const k = 2, w = lm.nx / k | 0, h = lm.nz / k | 0; base = document.createElement('canvas'); base.width = w; base.height = h; const x = base.getContext('2d'), d = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = LCOL[data.landcoverGrid[j * k * lm.nx + i * k]] || LCOL[0], o = (j * w + i) * 4; d.data[o] = c[0]; d.data[o + 1] = c[1]; d.data[o + 2] = c[2]; d.data[o + 3] = 255; } x.putImageData(d, 0, 0); return base;
  }
  const laps = data.roads.filter(r => r.lap); // the kart track of the Boardwalk
  const box = data.roads.map(r => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < r.p.length; i += 2) { a = Math.min(a, r.p[i]); b = Math.max(b, r.p[i]); c = Math.min(c, r.p[i + 1]); d = Math.max(d, r.p[i + 1]); } return [a, b, c, d]; });
  function draw(g, cx, cz, s, w, h, names) { // s = pixels per metre
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e1e4d4'; g.fillRect(0, 0, w, h); const X = x => (x - cx) * s + w / 2, Z = z => (z - cz) * s + h / 2;
    g.imageSmoothingEnabled = true; g.drawImage(land(), X(m.x0), Z(m.z0), lm.nx * lm.step * s, lm.nz * lm.step * s);
    const x0 = cx - w / 2 / s, x1 = cx + w / 2 / s, z0 = cz - h / 2 / s, z1 = cz + h / 2 / s, vis = [];
    for (let i = 0; i < box.length; i++) { const b = box[i], r = data.roads[i], k = RC[r.c.replace('_link', '')]; if (!k || b[1] < x0 || b[0] > x1 || b[3] < z0 || b[2] > z1) continue; if (s < .09 && k < 3) continue; if (s < .25 && k < 2) continue; vis.push([k, r]); }
    vis.sort((a, b) => a[0] - b[0]); g.lineCap = g.lineJoin = 'round';
    const path = r => { g.beginPath(); for (let i = 0; i < r.p.length; i += 2) g.lineTo(X(r.p[i]), Z(r.p[i + 1])); g.stroke(); };
    for (const pass of [0, 1]) for (const [k, r] of vis) { if (!r.car) { if (pass) { g.lineWidth = Math.max(1, 1.6 * s); g.strokeStyle = r.c === 'cycleway' ? '#2f7d5b' : '#a99f8c'; g.setLineDash([4, 3]); path(r); g.setLineDash([]); } continue; } const L = Math.max(r.w * s, k * Math.min(1, .35 + s)); g.lineWidth = pass ? L : L + 1.6; g.strokeStyle = pass ? (k >= 5 ? '#e8b45c' : k >= 4 ? '#f6dc96' : '#fffefa') : '#9d9a8d'; path(r); }
    if (s > .25) for (const r of laps) { g.lineWidth = Math.max(1.5, r.w * s); g.strokeStyle = '#a5938a'; path(r); }
    if (names) { // one label per street name
      g.font = `600 ${s > .5 ? 12 : 11}px "Avenir Next", "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const used = [], seen = new Map();
      for (let i = vis.length - 1; i >= 0; i--) { const [k, r] = vis[i]; if (!r.name || !r.car) continue; const c = (r.p.length >> 2) * 2, a = Math.max(0, c - 2), x = X((r.p[a] + r.p[c]) / 2), y = Z((r.p[a + 1] + r.p[c + 1]) / 2); if (x < 0 || y < 0 || x > w || y > h) continue; const tw = g.measureText(r.name).width; if (k < 3 && s < .45) continue;
        if ((seen.get(r.name) || []).some(p => Math.hypot(p[0] - x, p[1] - y) < 420) || used.some(p => Math.abs(p[0] - x) < (p[2] + tw) / 2 + 8 && Math.abs(p[1] - y) < 17)) continue; let q = Math.atan2(r.p[c + 1] - r.p[a + 1], r.p[c] - r.p[a]); if (q > 1.571) q -= Math.PI; if (q < -1.571) q += Math.PI;
        used.push([x, y, tw]); seen.set(r.name, [...(seen.get(r.name) || []), [x, y]]); g.save(); g.translate(x, y); g.rotate(q); g.lineWidth = 3; g.strokeStyle = '#fffef6'; g.strokeText(r.name, 0, 0); g.fillStyle = '#38392f'; g.fillText(r.name, 0, 0); g.restore(); }
    }
    return { X, Z };
  }
  const tile = document.createElement('canvas'), TS = 900, SP = 1.25; tile.width = tile.height = TS; let tx = 1e9, tz = 1e9;
  return { draw,
    mini(cv, x, z, heading) {
      if (Math.hypot(x - tx, z - tz) > 130) { tx = x; tz = z; draw(tile.getContext('2d'), x, z, SP, TS, TS, false); }
      const g = cv.getContext('2d'), w = cv.width, k = w / 230 / SP; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w); g.save(); g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.clip(); g.translate(w / 2, w * .62); g.rotate(-heading); g.scale(k, k); g.drawImage(tile, -TS / 2 - (x - tx) * SP, -TS / 2 - (z - tz) * SP); g.restore();
      g.translate(w / 2, w * .62); g.beginPath(); g.moveTo(0, -w * .062); g.lineTo(w * .042, w * .045); g.lineTo(0, w * .022); g.lineTo(-w * .042, w * .045); g.closePath(); g.fillStyle = '#b8402c'; g.strokeStyle = '#fff'; g.lineWidth = w * .014; g.stroke(); g.fill();
      g.setTransform(1, 0, 0, 1, 0, 0); const a = -heading - Math.PI / 2, R = w * .44; g.fillStyle = '#23322c'; g.font = `700 ${w * .075}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', w / 2 + Math.cos(a) * R, w / 2 + Math.sin(a) * R);
    } };
}
