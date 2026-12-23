// Time-sliced chunk streaming. build(cx, cz) may return an Object3D or a generator that yields often and returns one.
//   const s = new ChunkStream({ size: 250, radius: 900, build, dispose });  s.update(px, pz, budgetMs)
// main.js calls ChunkStream.frame(ms) once a frame: every stream then shares those ms, in proportion to what each asked for the
// frame before, and a stream whose last step overran sits out until it has paid the overrun back. Without frame() (screenshots,
// tools) each stream keeps its own budget.
const pool = { on: false, left: Infinity, scale: 1, asked: 0 }, MAX_DEBT = 10;
export class ChunkStream {
  static frame(ms) { pool.on = true; pool.scale = pool.asked > ms ? ms / pool.asked : 1; pool.asked = 0; pool.left = ms; }
  constructor({ size, radius, build, dispose, parent }) { Object.assign(this, { size, radius, build, parent }); this.onDispose = dispose; this.live = new Map(); this.job = null; this.debt = 0; this.dropAt = null; this.idleAt = null; this.wait = null; }
  key(a, b) { return a + ',' + b; }
  // the nearest chunk still to build. The cells in reach only change when the rider enters another cell (or a chunk is dropped), so the list is kept in between
  next(px, pz) {
    const s = this.size, ci = Math.floor(px / s), cj = Math.floor(pz / s); let L = this.wait;
    if (!L || L.ci !== ci || L.cj !== cj || L.r !== this.radius) { const R = Math.ceil(this.radius / s); L = this.wait = []; L.ci = ci; L.cj = cj; L.r = this.radius; for (let a = ci - R; a <= ci + R; a++) for (let b = cj - R; b <= cj + R; b++) if (!this.live.has(this.key(a, b))) L.push(a, b); }
    const lim = this.radius + s * .71; let best = -1, bd = lim * lim; for (let i = 0; i < L.length; i += 2) { const x = (L[i] + .5) * s - px, z = (L[i + 1] + .5) * s - pz, d = x * x + z * z; if (d < bd) { bd = d; best = i; } }
    return best < 0 ? null : [L[best], L[best + 1], best];
  }
  // has the rider moved far enough from p (or the radius changed) that dropping or loading may have something new to do?
  moved(p, px, pz) { const d = Math.min(8, this.size / 8); return !p || p.r !== this.radius || Math.abs(px - p.x) >= d || Math.abs(pz - p.z) >= d; }
  update(px, pz, budget = 3) {
    const t0 = performance.now(), free = budget >= 1e6 || !pool.on;
    if (free || this.moved(this.dropAt, px, pz)) { this.dropAt = { x: px, z: pz, r: this.radius }; for (const [k, c] of this.live) if (Math.hypot((c.a + .5) * this.size - px, (c.b + .5) * this.size - pz) > this.radius + this.size * 1.6) this.drop(k, c); }
    let n = null;
    if (!this.job) {
      const i = this.idleAt; if (!free && i && i.n === this.live.size && !this.moved(i, px, pz)) return true; // nothing to load here a moment ago
      n = this.next(px, pz); if (!n) { this.idleAt = { x: px, z: pz, r: this.radius, n: this.live.size }; return true; } this.idleAt = null;
    }
    let allow = budget;
    if (!free) { pool.asked += budget; const share = Math.min(budget * pool.scale, Math.max(0, pool.left)); allow = share - this.debt; if (allow <= 0) { this.debt = Math.max(0, this.debt - Math.max(share, .1)); return false; } }
    let idle = false;
    do { // at least one step, so a small share still makes progress; an overrun becomes debt
      if (!this.job) { if (!n) n = this.next(px, pz); if (!n) { idle = true; break; } this.wait.splice(n[2], 2); const r = this.build(n[0], n[1]); this.job = { a: n[0], b: n[1], g: r && r.next ? r : null, o: r && r.next ? null : r }; n = null; }
      const j = this.job; let o = j.o;
      if (j.g) { const q = j.g.next(); if (!q.done) continue; o = q.value; }
      this.live.set(this.key(j.a, j.b), { a: j.a, b: j.b, o }); if (o && this.parent) this.parent.add(o); this.job = null;
    } while (performance.now() - t0 < allow);
    if (!free) { const used = performance.now() - t0; pool.left -= used; this.debt = Math.min(MAX_DEBT, Math.max(0, used - allow)); }
    return idle;
  }
  drop(k, c) { this.live.delete(k); this.wait = null; if (!c.o) return; c.o.removeFromParent?.(); if (this.onDispose) this.onDispose(c.o); else c.o.traverse?.(m => m.geometry && !m.geometry.userData.shared && m.geometry.dispose()); }
  settle(px, pz) { while (!this.update(px, pz, 1e9)); }
}
