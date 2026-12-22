// Time-sliced chunk streaming. build(cx, cz) may return an Object3D or a generator that yields often and returns one.
//   const s = new ChunkStream({ size: 250, radius: 900, build, dispose });  s.update(px, pz, budgetMs)
export class ChunkStream {
  constructor({ size, radius, build, dispose, parent }) { Object.assign(this, { size, radius, build, parent }); this.onDispose = dispose; this.live = new Map(); this.job = null; }
  key(a, b) { return a + ',' + b; }
  next(px, pz) {
    const s = this.size, R = Math.ceil(this.radius / s), ci = Math.floor(px / s), cj = Math.floor(pz / s); let best = null, bd = Infinity;
    for (let a = ci - R; a <= ci + R; a++) for (let b = cj - R; b <= cj + R; b++) {
      if (this.live.has(this.key(a, b))) continue;
      const d = Math.hypot((a + .5) * s - px, (b + .5) * s - pz); if (d < this.radius + s * .71 && d < bd) { bd = d; best = [a, b]; }
    }
    return best;
  }
  update(px, pz, budget = 3) {
    const t0 = performance.now();
    for (const [k, c] of this.live) if (Math.hypot((c.a + .5) * this.size - px, (c.b + .5) * this.size - pz) > this.radius + this.size * 1.6) this.drop(k, c);
    let idle = false;
    while (performance.now() - t0 < budget) {
      if (!this.job) { const n = this.next(px, pz); if (!n) { idle = true; break; } const r = this.build(n[0], n[1]); this.job = { a: n[0], b: n[1], g: r && r.next ? r : null, o: r && r.next ? null : r }; }
      const j = this.job; let o = j.o;
      if (j.g) { const q = j.g.next(); if (!q.done) continue; o = q.value; }
      this.live.set(this.key(j.a, j.b), { a: j.a, b: j.b, o }); if (o && this.parent) this.parent.add(o); this.job = null;
    }
    return idle;
  }
  drop(k, c) { this.live.delete(k); if (!c.o) return; c.o.removeFromParent?.(); if (this.onDispose) this.onDispose(c.o); else c.o.traverse?.(m => m.geometry && !m.geometry.userData.shared && m.geometry.dispose()); }
  settle(px, pz) { while (!this.update(px, pz, 1e9)); }
}
