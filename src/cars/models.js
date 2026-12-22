// The vehicle fleet. Generic, invented shapes; no badges. Every model: { len, wid, hgt, wheels, lod:[near, mid, far], map, mask, plate }.
import { Atlas, Builder, shell, curve, clamp, lerp, sstep } from './shell.js';

const BLK = ['#0b0c0d', 0, .6, 0], TRIM = ['#1b1c1e', 0, .62, 0], GLS = ['#0b0e11', 0, .03, 0], GAP = ['#17191b', 0, .7, 0], PNT = ['#ffffff', 1, .3, 0], CHR = ['#c4c8cc', 0, .16, 0], RED = ['#9c0c10', 0, .12, 1], DRED = ['#4e0a0c', 0, .12, 0], AMB = ['#d9780f', 0, .12, 1], WHT = ['#f1f4f7', 0, .1, 1], LENS = ['#5d656c', 0, .08, 0], SIL = ['#a9adb1', 0, .3, 0];
const crown = (h, p = 2.2) => (f, k) => h * (1 - (1 - k) ** p);

// ---------------------------------------------------------------- passenger cars, SUVs, vans and pickups
const CARS = {
  // compact crossover: tall, short overhangs, black cladding
  suvA: { L: 4.5, W: .925, H: 1.69, wb: 2.68, fo: .88, wr: .36, sill: .25, clad: .05, top: [[-2.25, 1.04], [-1.7, 1.1], [0, 1.04], [.95, 1.01], [1.7, .95], [2.25, .8]], g: { F: 1.18, R: -2.12, A1: .3, C1: -1.68, cf: .3, cr: .3 }, roof: [[0, -.08], [.25, -.03], [.6, 0], [.85, -.01], [1, -.045]], B: -.1, C: -1.03, dlo: 'suv', grille: 'mid', rails: 1, lamp: { y0: .77, y1: .9, xi: .52, back: .42 }, tail: { y0: .93, y1: 1.1, xi: .5, fwd: .3, style: 'wrap' }, spoiler: 1, plateY: .82 },
  // boxier mid-size SUV with a third side window
  suvB: { L: 4.88, W: .97, H: 1.76, wb: 2.84, fo: .93, wr: .375, sill: .27, clad: .06, top: [[-2.44, 1.1], [-1.8, 1.13], [0, 1.1], [1.1, 1.08], [1.9, 1.04], [2.44, .95]], g: { F: 1.12, R: -2.34, A1: .46, C1: -2.12, cf: .28, cr: .26 }, roof: [[0, -.09], [.25, -.025], [.6, 0], [.9, -.01], [1, -.05]], B: -.12, C: -1.12, dlo: 'long', grille: 'big', rails: 1, lamp: { y0: .86, y1: 1.0, xi: .5, back: .3 }, tail: { y0: .85, y1: 1.2, xi: .68, fwd: .16, style: 'tall' }, spoiler: 1, plateY: .95, nf: 4 },
  sedan: { L: 4.75, W: .92, H: 1.45, wb: 2.78, fo: .93, wr: .335, sill: .21, top: [[-2.375, .98], [-2.1, 1.01], [-1.5, 1.0], [0, .93], [.9, .905], [1.8, .82], [2.375, .67]], g: { F: 1.24, R: -1.92, A1: .22, C1: -.95, cf: .3, cr: .3 }, roof: [[0, -.1], [.2, -.05], [.5, -.004], [.7, 0], [.9, -.015], [1, -.05]], B: -.22, C: -1.12, dlo: 'sedan', grille: 'low', lamp: { y0: .62, y1: .74, xi: .5, back: .5 }, tail: { y0: .8, y1: .95, xi: .4, fwd: .28, style: 'wrap' }, plateY: .72, deck: 1 },
  hatch: { L: 4.28, W: .895, H: 1.46, wb: 2.63, fo: .87, wr: .32, sill: .21, top: [[-2.14, .97], [-1.6, 1.02], [0, .955], [.85, .925], [1.6, .84], [2.14, .69]], g: { F: 1.2, R: -2.0, A1: .2, C1: -1.5, cf: .3, cr: .3 }, roof: [[0, -.09], [.25, -.04], [.55, 0], [.8, -.008], [1, -.05]], B: -.2, C: -1.08, dlo: 'hatch', grille: 'low', lamp: { y0: .63, y1: .76, xi: .48, back: .44 }, tail: { y0: .84, y1: 1.0, xi: .5, fwd: .3, style: 'wrap' }, spoiler: 1, plateY: .7 },
  minivan: { L: 5.12, W: .985, H: 1.76, wb: 3.04, fo: .97, wr: .345, sill: .22, top: [[-2.56, 1.0], [-1.9, 1.06], [0, 1.02], [1.1, .99], [1.9, .92], [2.56, .76]], g: { F: 1.52, R: -2.45, A1: .46, C1: -2.16, cf: .32, cr: .28 }, roof: [[0, -.08], [.2, -.03], [.55, 0], [.8, -.015], [1, -.09]], B: .06, C: -1.05, dlo: 'long', grille: 'mid', rails: 1, lamp: { y0: .7, y1: .85, xi: .52, back: .5 }, tail: { y0: .82, y1: 1.22, xi: .7, fwd: .16, style: 'tall' }, plateY: .86, slide: 1 },
  pickup: { L: 5.86, W: 1.01, H: 1.93, wb: 3.68, fo: .96, wr: .405, sill: .42, top: [[-2.93, 1.33], [-1.25, 1.34], [-1, 1.3], [-.8, 1.23], [.9, 1.2], [1.3, 1.23], [1.9, 1.24], [2.93, 1.17]], g: { F: 1.36, R: -1.02, A1: .62, C1: -.93, cf: .24, cr: .12, tumble: .15, inset: .02 }, roof: [[0, -.03], [.3, -.005], [.65, 0], [1, -.03]], B: -.02, C: -.86, dlo: 'truck', grille: 'truck', lamp: { y0: .9, y1: 1.12, xi: .64, back: .12 }, tail: { y0: .88, y1: 1.27, xi: .86, fwd: .07, style: 'tall' }, plateY: .66, bed: 1, nf: 5, nr: 9, cfl: .3, crl: .1, flare: .04 },
  // full-height delivery van
  van: { L: 5.95, W: 1.01, H: 2.62, wb: 3.7, fo: 1.0, wr: .35, sill: .26, clad: .04, top: [[-2.975, 1.25], [0, 1.25], [1.7, 1.2], [2.3, 1.1], [2.975, .93]], g: { F: 2.34, R: -2.95, A1: 1.34, C1: -2.9, cf: .32, cr: .09, nr: 6, tumble: .1 }, roof: [[0, -.04], [.5, 0], [.8, 0], [.93, -.06], [1, -.24]], B: .62, C: -1.1, dlo: 'cargo', grille: 'mid', lamp: { y0: .82, y1: 1.06, xi: .62, back: .4 }, tail: { y0: .85, y1: 1.35, xi: .88, fwd: .07, style: 'tall' }, plateY: .72, crl: .1, nr: 7, slide: 1, gtop: 1.98 },
};

function wheelFace(A, style) {
  const { x, y, s } = A.wheel; for (const [g, m] of [[A.c, 0], [A.m, 1]]) {
    const col = (c, r) => g.fillStyle = m ? `rgb(0,${r * 255 | 0},0)` : c, disc = (R, c, r) => { col(c, r); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); };
    g.save(); g.translate(x + s / 2, y + s / 2); g.scale(s / 2, s / 2); col('#121313', .9); g.fillRect(-1, -1, 2, 2); disc(1, '#161717', .9); disc(.72, '#0b0b0c', .6); disc(.69, style === 'truck' ? '#c9cbcc' : '#94989c', .35); disc(.63, style === 'truck' ? '#8d9092' : '#131415', .5);
    if (style === 'truck') { disc(.42, '#b9bcbd', .3); disc(.2, '#707375', .4); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; col('#4a4c4d', .4); g.beginPath(); g.arc(Math.cos(a) * .32, Math.sin(a) * .32, .03, 0, 7); g.fill(); } }
    else { col('#a3a7ab', .3); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i / 5 * 6.283 + .3); for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * .03, .1); g.lineTo(e * .1, .1); g.lineTo(e * .2, .66); g.lineTo(e * .1, .66); g.fill(); } g.restore(); } disc(.15, '#8b8f93', .3); }
    g.restore();
  }
}

function buildCar(name, s, tw) {
  const hl = s.L / 2, fw = hl - s.fo, rw = fw - s.wb, H = s.H, top = curve(s.top), G = s.g, ar = s.wr + .055, clad = s.clad || 0;
  const A = new Atlas({ L: s.L + .1, H: H + .06, W: s.W + .02, f0: -hl - .05, tw });
  const rn = curve(s.roof), rise = H - .045, gb = f => top(clamp(f, G.R, G.F)) - .05, gt = f => rise + rn(clamp((f - G.R) / (G.F - G.R), 0, 1));
  const gW = s.W - (G.inset ?? .036), tum = G.tumble ?? .19, Fq = curve([[0, G.F], [.5, lerp(G.F, G.A1, .47)], [.9, lerp(G.F, G.A1, .88)], [1, G.A1 - .02]]), Rq = curve([[0, G.R], [.5, lerp(G.R, G.C1, .42)], [.88, lerp(G.R, G.C1, .84)], [1, G.C1 + .05]]), Wq = curve([[0, gW], [.4, gW - tum * .3], [.8, gW - tum * .72], [.9, gW - tum * .87], [.96, gW - tum - .025], [1, gW - tum - .085]]);
  const truck = name === 'pickup', tall = truck || name === 'suvB' || name === 'van';
  const dF = tall ? curve([[0, .1], [.12, .02], [.25, 0], [.4, .015], [.55, .03], [.85, .055], [.95, .09], [1, .17]]) : curve([[0, .13], [.1, .035], [.26, 0], [.42, .02], [.6, .06], [.82, .13], [.94, .2], [1, .31]]);
  const dR = truck ? curve([[0, .06], [.3, .03], [.9, .03], [1, .045]]) : s.deck ? curve([[0, .16], [.15, .03], [.35, 0], [.52, .015], [.6, .05], [.9, .07], [1, .12]]) : curve([[0, .14], [.12, .03], [.3, 0], [.45, .01], [.54, .05], [.9, .08], [1, .1]]);
  const base = curve(truck ? [[0, .05], [.1, .015], [.3, 0], [.62, .004], [.68, .02], [.92, .03], [.97, .045], [1, .08]] : [[0, .075], [.09, .03], [.2, .022], [.34, .03], [.5, .014], [.66, 0], [.72, .012], [.88, .03], [.95, .042], [1, .07]]);
  const dS = (q, f) => base(q) * (truck && f < G.R ? .85 : 1);
  const arches = [{ f: fw, r: ar, y: s.wr }, { f: rw, r: ar, y: s.wr }], bot = curve([[-hl, s.sill + .07], [rw - ar, s.sill + .02], [rw, s.sill], [fw, s.sill], [fw + ar, s.sill - .02], [hl, s.sill - .02]]);
  const bodyX = (f, y) => s.W * (1 - .03 * (f / hl) ** 4) - dS(clamp((y - s.sill) / (top(f) - s.sill), 0, 1), f);

  // ---- paint
  const off = G.cf * .62, Ff = G.F - G.cf * .6, Rr = G.R + G.cr * .6, ql = (f, y) => clamp((y - gb(f)) / (gt(f) - gb(f)), 0, 1), fe = y => Fq(ql(Ff, y)) - off - .035, re = y => Rq(ql(Rr, y)) + (G.cr * .6) + .05;
  const roofY = f => gt(lerp(G.R, G.F, clamp((f - Rq(.9)) / (Fq(.9) - Rq(.9)), 0, 1))), wt = f => Math.min(roofY(f) - .078, s.gtop ?? 9), wb = f => top(f) + .028;
  A.on('side');
  A.shade(A.rect(-hl - .05, 0, hl + .05, H), 0, (g, p) => { const a = p([0, H])[1], b = p([0, 0])[1], gr = g.createLinearGradient(0, a, 0, b); gr.addColorStop(0, '#fff'); gr.addColorStop(.62, '#f7f7f7'); gr.addColorStop(.85, '#d6d6d6'); gr.addColorStop(1, '#a9a9a9'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, b + 9); });
  if (clad) { // black lower cladding with arch surrounds
    A.fill([[-hl - .05, 0], [hl + .05, 0], [hl + .05, s.sill + clad + .04], [fw + ar + .1, s.sill + clad + .05], [fw - ar - .1, s.sill + clad + .02], [rw + ar + .1, s.sill + clad + .02], [rw - ar - .1, s.sill + clad + .1], [-hl - .05, s.sill + clad + .12]], TRIM, .02);
    for (const w of [fw, rw]) { const P = []; for (let i = 0; i <= 30; i++) { const t = i / 30 * Math.PI; P.push([w + Math.cos(t) * (ar + .055), s.wr + Math.sin(t) * (ar + .055)]); } A.fill([...P, [w - ar - .055, .1], [w + ar + .055, .1]], TRIM); }
  } else A.fill(A.rect(-hl - .05, 0, hl + .05, s.sill + .035), TRIM);
  for (const w of [fw, rw]) { const P = []; for (let i = 0; i < 40; i++) P.push([w + Math.cos(i / 40 * 6.283) * (ar - .004), s.wr + Math.sin(i / 40 * 6.283) * (ar - .004)]); A.fill(P, ['#070707', 0, .9, 0]); }
  wheelFace(A);
  { // copy of the wheel face into the arch, for the far model
    for (const [g, k] of [[A.c, 1], [A.m, .5]]) for (const w of [fw, rw]) { const w0 = A.wheel, c = A.px([w, s.wr]), r = s.wr * A.ch.side.s; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.arc(c[0] * k, c[1] * k, r * k, 0, 7); g.clip(); g.drawImage(g.canvas, w0.x * k, w0.y * k, w0.s * k, w0.s * k, (c[0] - r) * k, (c[1] - r) * k, r * 2 * k, r * 2 * k); g.restore(); }
  }
  // side glass: one dark opening with gasket, then pillars and what is inside
  const N = 10, dlo = (e = 0) => {
    const f0 = s.dlo === 'cargo' ? s.B + .03 : re(wb(G.R) + .06), rTop = s.dlo === 'cargo' ? s.B + .03 : re(wt(G.C1) - .03), P = [], a = fe(wb(G.F) + .02), b = fe(wt(G.A1));
    P.push([a + e * 1.5, wb(a) - e, .03]); for (let i = 0; i <= N; i++) { const f = lerp(b + e, rTop - e, i / N); P.push([f, wt(f) + e, i === 0 ? .06 : i === N ? .09 : .3]); }
    if (s.dlo === 'sedan') P.push([lerp(rTop, f0, .55) - e, lerp(wt(rTop), wb(f0), .6), .2], [f0 + .1 - e, wb(f0) - e + .012, .03]);
    else if (s.dlo === 'suv') P.push([f0 - e, wb(f0) + .1, .05], [f0 + .14, wb(f0) + .03 - e, .1]);
    else P.push([f0 - e, wb(f0) - e, .05]);
    for (let i = 1; i < 6; i++) { const f = lerp(f0 + .2, a, i / 6); P.push([f, wb(f) - e, .3]); } return P;
  };
  A.fill(dlo(.016), s.chrome ? CHR : GAP); A.fill(dlo(0), GLS);
  A.shade(dlo(0), 0, (g, p, S) => { // faint cabin: seats, far windows, dash
    const R = (f, y, w, h, c, r = .05) => { const q = p([f, y + h]); g.fillStyle = c; g.beginPath(); g.roundRect(q[0], q[1], w * S, h * S, r * S); g.fill(); };
    const y0 = top(0) - .1; const gr = g.createLinearGradient(0, p([0, H])[1], 0, p([0, y0])[1]); gr.addColorStop(.1, '#0a0c0e'); gr.addColorStop(.45, '#1c2226'); gr.addColorStop(.8, '#22292d'); gr.addColorStop(1, '#0c0e10'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, A.th);
    for (const f of [s.B - .16, s.C - .1, ...(s.dlo === 'long' ? [s.C - .85] : [])]) { R(f, y0 - .1, .17, .42, '#101214', .06); R(f + .0, y0 + .33, .13, .17, '#131517', .05); }
    R(G.A1 + .1, y0 - .1, .6, .17, '#0b0c0d');
  });
  const pil = (f, w = .075, lean = 0) => A.fill([[f - w / 2, wb(f) - .02], [f + w / 2, wb(f) - .02], [f + w / 2 + lean, wt(f) + .02], [f - w / 2 + lean, wt(f) + .02]], BLK);
  if (s.dlo !== 'cargo') { pil(s.B); pil(s.C, s.dlo === 'long' ? .1 : .06, s.dlo === 'sedan' ? .12 : .02); if (s.dlo === 'suv' || s.dlo === 'hatch') A.line([[s.C - .02, wt(s.C)], [s.C - .02, wb(s.C)]], .02, BLK); A.line([[fe(wb(G.F)) - .16, wb(1) - .02], [fe(wb(G.F)) - .2, wb(1) + .2]], .035, BLK); }
  A.shade(dlo(0), 0, (g, p) => { const a = p([0, H]), b = p([0, top(0)]); const gr = g.createLinearGradient(0, a[1], 0, b[1]); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(.4, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, A.th); });
  // panel gaps
  const sl = s.sill + (clad ? clad + .02 : .05), fd = Math.min(fw - ar - .06, fe(wb(G.F)) + .06), yb = f => top(f) + .01;
  A.seam([[fd + .02, yb(fd)], [fd, .72], [fd - .02, sl], [s.B, sl]], .08); A.seam([[s.B, yb(s.B)], [s.B - .01, sl]], .02);
  if (s.dlo !== 'cargo') { const rd = Math.max(rw + ar * .72, s.C - .02), rr = s.C - .03; A.seam([[s.B, sl], [rd + .12, sl], [rw + ar + .03, s.wr + .16], [rr + .02, s.wr + ar + .12], [rr, yb(rr)]], .12); }
  if (s.slide) A.seam([[s.C + .1, top(-1) - .16], [-hl + .3, top(-1.5) - .16]], .02, .02);
  if (s.dlo === 'cargo') { A.seam([[s.B - .1, sl], [s.B - .1, 2.2], [s.B - 1.3, 2.2], [s.B - 1.3, sl]], .1); A.seam([[-hl + .2, .75], [s.B - 1.3, .75]], .02, .012); A.seam([[-hl + .2, 1.3], [s.B - 1.3, 1.3]], .02, .008); }
  A.seam([[fd + .03, top(fd) - .05], [(fd + hl) / 2, top((fd + hl) / 2) - .055], [hl - .3, top(hl - .3) - .05]], .3); // bonnet shut line
  A.seam([[-hl + .1, s.tail.y0 - .02], [(rw - ar - hl) / 2, s.tail.y0 - .05], [rw - ar * .9, s.wr + ar * .5]], .1); // bumper joint
  if (!truck) A.line([[-hl + .25, top(-1.5) - .16], [0, top(0) - .17], [fd + .35, top(1) - .15]], .012, ['#c9c9c9', 1, .3, 0], .4);
  if (truck) { A.seam([[G.R - .03, top(-1) - .01], [G.R - .03, s.sill + .06]], .02, .02); A.line([[-hl, 1.295], [G.R - .05, 1.31]], .035, TRIM); }
  A.fill([[rw - .12, top(rw) - .13], [rw + .05, top(rw) - .13], [rw + .05, top(rw) - .3], [rw - .12, top(rw) - .3]], ['#26282a', .6, .6, 0], .04); A.fill([[rw - .113, top(rw) - .137], [rw + .043, top(rw) - .137], [rw + .043, top(rw) - .293], [rw - .113, top(rw) - .293]], PNT, .035);

  // lamps wrap from the front/rear chart round into the side chart
  const lp = s.lamp, tl = s.tail, lampPaint = (inner, x1) => {
    A.on('front'); const o = [[lp.xi, lp.y0 + .035, .02], [lp.xi + .03, lp.y1 - .012, .02], [s.W + .05, lp.y1 + .012, 0], [s.W + .05, lp.y0 + .02, 0], [s.W * .84, lp.y0, .06]]; A.fill(o, BLK); const m = (p, k) => { const c = o.reduce((a, q) => [a[0] + q[0] / 5, a[1] + q[1] / 5], [0, 0]); return [lerp(c[0], p[0], k), lerp(c[1], p[1], k), p[2]]; }; A.fill(o.map(p => m(p, .93)), LENS);
    const h = lp.y1 - lp.y0; for (const k of [.32, .62]) { const c = lerp(lp.xi, s.W, k), y = lp.y0 + h * .55; A.fill(A.rect(c - h * .3, y - h * .3, c + h * .3, y + h * .3), ['#23282c', 0, .1, 0], h * .3); A.fill(A.rect(c - h * .2, y - h * .2, c + h * .2, y + h * .2), ['#dfe6ec', 0, .05, .5], h * .2); }
    A.line([[lp.xi + .05, lp.y1 - .03], [s.W, lp.y1 - .008]], .014, WHT); A.line([[s.W * .85, lp.y0 + .03], [s.W, lp.y0 + .045]], .02, AMB);
    A.on('side'); const q = [[hl + .1, lp.y1 + .012, 0], [hl - lp.back * .75, lp.y1 + .02, .05], [hl - lp.back, lp.y1 + .005, .02], [hl - lp.back * .6, lp.y0 + .03, .06], [hl + .1, lp.y0 + .015, 0]]; A.fill(q, BLK); A.fill(q.map(([a, b, c]) => [a - (a < hl ? -.012 : 0), lerp((lp.y0 + lp.y1) / 2, b, .86), c]), LENS); A.line([[hl, lp.y1 - .01], [hl - lp.back * .75, lp.y1 - .002]], .014, WHT); A.fill(A.rect(hl - lp.back * .55, lp.y0 + .04, hl - lp.back * .3, lp.y0 + .07), AMB, .01);
  };
  lampPaint();
  const TR = (chart, pts) => { A.on(chart).fill(pts, BLK); const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; A.fill(pts.map(p => [p[0] + Math.sign(cx - p[0]) * .008, p[1] + Math.sign(cy - p[1]) * .01, p[2]]), DRED); };
  const wdt = s.W + .05, th = tl.y1 - tl.y0;
  if (tl.style === 'wrap') {
    TR('rear', [[tl.xi, tl.y0 + .05, .02], [tl.xi + .02, tl.y1 - .015, .02], [wdt, tl.y1 + .01, 0], [wdt, tl.y0, 0], [s.W * .8, tl.y0, .04]]); A.line([[tl.xi + .04, tl.y1 - .035], [wdt, tl.y1 - .018]], .03, RED); A.line([[s.W * .8, tl.y0 + .035], [wdt, tl.y0 + .03]], .035, RED); A.fill(A.rect(tl.xi + .06, tl.y0 + .06, s.W * .78, tl.y0 + .095), ['#e8eaec', 0, .1, 0], .01); A.fill(A.rect(s.W * .8, tl.y0 + .062, wdt, tl.y1 - .055), AMB, .01);
    TR('side', [[-hl - .1, tl.y0, 0], [-hl + tl.fwd * .7, tl.y0 + .03, .04], [-hl + tl.fwd, tl.y1 - .02, .02], [-hl - .1, tl.y1 + .01, 0]]); A.line([[-hl, tl.y1 - .02], [-hl + tl.fwd - .05, tl.y1 - .035]], .03, RED); A.line([[-hl, tl.y0 + .03], [-hl + tl.fwd * .6, tl.y0 + .055]], .03, RED);
  } else {
    TR('rear', [[tl.xi, tl.y0, .03], [tl.xi + .02, tl.y1, .03], [wdt, tl.y1, 0], [wdt, tl.y0, 0]]); A.fill(A.rect(tl.xi + .035, tl.y0 + th * .5, wdt, tl.y1 - .03), RED, .015); A.fill(A.rect(tl.xi + .03, tl.y0 + th * .3, wdt, tl.y0 + th * .46), AMB, .01); A.fill(A.rect(tl.xi + .03, tl.y0 + .03, wdt, tl.y0 + th * .26), ['#dfe2e4', 0, .1, 0], .01);
    TR('side', [[-hl - .1, tl.y0, 0], [-hl + tl.fwd, tl.y0 + .02, .03], [-hl + tl.fwd - .02, tl.y1 - .01, .03], [-hl - .1, tl.y1, 0]]); A.fill(A.rect(-hl - .1, tl.y0 + th * .5, -hl + tl.fwd - .03, tl.y1 - .03), RED, .01);
  }
  // front
  A.on('front'); const nose = top(hl), W = s.W, yb0 = s.sill - .02;
  A.fill(A.rect(0, 0, W + .05, yb0 + (clad ? clad + .05 : .06)), TRIM);
  const grid = (pts, r, frame, pitch = .035) => { A.fill(pts, frame, r); const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); const inn = pts.map(p => [p[0] === 0 ? 0 : p[0] - .018, p[1] + Math.sign(c[1] - p[1]) * .016, p[2]]); A.fill(inn, ['#060707', 0, .6, 0], r); A.shade(inn, r, (g, p, S) => { g.strokeStyle = '#25282a'; g.lineWidth = .009 * S; for (let y = 0; y < H; y += pitch) { const q = p([0, y]); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] + W * S, q[1]); g.stroke(); } }); };
  if (s.grille === 'low') { grid([[0, lp.y1 - .035], [lp.xi + .01, lp.y1 - .045, .01], [lp.xi - .03, lp.y0 + .03, .02], [0, lp.y0 + .015]], .01, BLK, .028); grid([[0, .5], [W * .62, .49, .05], [W * .7, .3, .06], [0, .27]], .02, BLK); }
  else if (s.grille === 'mid') { grid([[0, lp.y1 + .005], [lp.xi - .01, lp.y1 - .01, .03], [lp.xi - .1, lp.y0 - .09, .06], [0, lp.y0 - .12]], .02, SIL); grid([[0, .53], [W * .66, .52, .05], [W * .72, .34, .05], [0, .33]], .02, BLK); }
  else if (s.grille === 'big') { grid([[0, lp.y1 + .02], [lp.xi - .02, lp.y1 + .01, .04], [lp.xi - .05, .66, .05], [0, .63]], .02, SIL, .06); grid([[0, .52], [W * .6, .5, .04], [W * .66, .36, .04], [0, .36]], .02, BLK); }
  else { grid([[0, lp.y1 + .02], [lp.xi - .02, lp.y1 + .02, .05], [lp.xi - .02, .84, .05], [0, .82]], .02, ['#8f9396', 0, .25, 0], .065); A.fill(A.rect(0, .72, W + .05, .52), SIL, .02); A.fill(A.rect(0, .66, .42, .56), BLK, .02); A.fill(A.rect(.62, .67, .8, .57), LENS, .03); }
  if (!truck) { A.fill([[W * .72, .56], [W + .05, .58], [W + .05, .42], [W * .76, .4]], BLK, .02); A.fill(A.rect(W * .79, .52, W * .93, .46), LENS, .02); }
  A.seam([[0, nose + (tall ? .0 : -.0)], [lp.xi + .1, nose - .01], [W * .82, nose + .02]], .1);
  // windscreen and backlight, drawn in the front/rear projections
  const glassX = y => Wq(clamp((y - gb(0)) / (H - gb(0)), 0, 1)), scr = (chart, edge, y0, y1, r) => {
    A.on(chart); const P = [[0, y1 + .01], [glassX(y1) - edge, y1 - .02, r], [glassX(y0) - edge + .005, y0, r], [0, y0 - .01]]; A.fill(P.map(p => [p[0] ? p[0] + .018 : 0, p[1] + (p[1] > 1.2 ? .014 : -.014), p[2]]), BLK, .02); A.fill(P, GLS, .02); A.shade(P, .02, (g, p, S) => { const gr = g.createLinearGradient(0, p([0, y1])[1], 0, p([0, y0])[1]); gr.addColorStop(0, '#08090a'); gr.addColorStop(.35, '#181d21'); gr.addColorStop(.75, '#1e2427'); gr.addColorStop(1, '#0a0b0c'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, A.th); g.fillStyle = '#0d0f11'; for (const x of [.24, .5]) { const q = p([x, lerp(y0, y1, .62)]); g.beginPath(); g.roundRect(q[0], q[1], .2 * S * (x === .24 ? 1.3 : .001), .4 * S, .06 * S); g.fill(); } });
  };
  const cy0 = top(G.F) + .035, ry0 = s.dlo === 'cargo' ? 1.32 : top(G.R) + (s.deck ? .035 : truck ? .06 : .07), ry1 = gt(G.R) + (s.dlo === 'cargo' ? -.42 : -.035);
  scr('front', .075, cy0, s.gtop ? s.gtop + .08 : gt(G.F) - .015, .06); A.line([[.02, cy0 + .02], [W * .62, cy0 + .045]], .014, BLK); A.line([[W * .45, cy0 + .012], [W * .3, cy0 + .03]], .014, BLK); A.fill(A.rect(0, (s.gtop ?? gt(G.F)) , .07, (s.gtop ?? gt(G.F)) - .09), BLK, .01);
  scr('rear', s.dlo === 'cargo' ? .17 : .1, ry0, ry1, .06);
  // tail
  A.on('rear'); A.fill(A.rect(0, 0, W + .05, s.sill + (clad ? clad + .14 : .1)), TRIM); const py = s.plateY;
  if (truck) { A.seam([[W - .15, 1.32], [W - .15, .78], [0, .78]], .01); A.fill(A.rect(0, .72, W + .05, .5), SIL, .02); A.fill(A.rect(0, 1.22, .13, 1.12), BLK, .02); A.fill(A.rect(0, .74, .24, .57), BLK, .02); }
  else if (s.dlo === 'cargo') { A.seam([[.004, H], [.004, .5]], .01, .012); A.seam([[W - .13, 2.45], [W - .13, .52], [0, .52]], .05); A.fill(A.rect(.02, 1.15, .06, .95), BLK, .01); for (const y of [.75, 1.3, 2.1]) A.fill(A.rect(W - .15, y, W - .06, y + .05), BLK, .01); }
  else { const lid = s.deck ? .64 : s.sill + .34; A.seam([[W * .84, top(-hl) + .02], [W * .82, lid + .1], [W * .74, lid], [0, lid]], .06); A.fill([[0, py + .11], [.3, py + .1], [.34, py - .1], [0, py - .1]], ['#8a8a8a', 1, .4, 0], .03); A.line([[0, py + .115], [.29, py + .105]], .022, s.grille === 'low' ? BLK : CHR); A.fill(A.rect(W * .72, s.sill + .3, W * .92, s.sill + .26), ['#7d0b0e', 0, .2, 0], .01); }
  A.fill(A.rect(0, py + .075, .15, py - .075), ['#e9eaea', 0, .45, 0], .008); A.shade(A.rect(0, py + .075, .15, py - .075), 0, (g, p, S) => { g.fillStyle = '#b3242c'; const q = p([.0, py + .035]); g.fillRect(q[0], q[1], .12 * S, .07 * S); });
  if (s.spoiler) A.fill(A.rect(0, gt(G.R) + .012, .17, gt(G.R) - .006), RED, .005);
  // top view: bonnet creases, cowl, roof
  A.on('top'); A.line([[G.F + .3, W * .5], [hl - .5, W * .42]], .02, ['#e2e2e2', 1, .3, 0]); A.fill([[G.F - .6, 0], [G.F - .1, 0], [G.F - .14, W * .6], [G.F - .3, W - .14], [G.F - .6, W - .14]], BLK, .02); A.seam([[G.F + .1, W - .085], [hl - .32, W - .13]], .1, .01);
  A.fill(A.rect(G.A1 + .01, 0, G.A1 - .4 + .4, 0), BLK); if (s.dlo !== 'cargo' && !truck) A.line([[G.A1 - .1, Wq(1) - .005], [G.C1 + .1, Wq(1) - .005]], .018, BLK); if (name === 'suvB' || name === 'suvA') A.fill(A.rect(G.A1 - .2, 0, G.A1 - .95, .4), ['#0c0e10', 0, .05, 0], .05);
  if (s.deck) A.seam([[-hl + .16, W * .8], [G.R + .1, W * .74], [G.R + .08, 0]], .06);

  // ---- geometry
  const lod = d => {
    const B = new Builder(A), rows = [[0, .05, .12, .2, .3, .4, .5, .6, .67, .74, .84, .91, .95, .98, 1], [0, .15, .4, .66, .74, .93, 1], [0, .45, 1]];
    const far = d === 2; shell(B, { d, F: hl, R: -hl, W: s.W, cf: s.cfl ?? .52, cr: s.crl ?? .4, nf: s.nf ?? 2.7, nr: s.nr ?? 3.2, nc: [12, 6, 2][d], barrel: .03, sill: s.sill, bot: far ? (() => s.sill) : bot, top, dF, dR, dS, arches, flare: s.flare ?? .018, under: .3, rows, keys: [G.R, G.R + .02, G.F].map(f => f + .001), cap: (f, k) => (truck && f < G.R ? 0 : lerp(.055, .03, sstep(1, 2.4, f)) * (1 - (1 - k) ** 2.4)), capSkip: truck ? (a, b) => (a + b) / 2 < G.R - .02 && (a + b) / 2 > -hl + .06 : null });
    shell(B, { d, mode: 'scale', F: G.F, R: G.R, W: gW, cf: G.cf, cr: G.cr, nf: 2.8, nr: G.nr ?? 3, nc: [7, 4, 2][d], bot: gb, top: gt, Fq, Rq, Wq, rows: [[0, .2, .4, .6, .75, .85, .91, .95, .98, 1], [0, .45, .85, .95, 1], [0, .8, 1]], cap: crown(.05), step: [.3, .9, 2][d], split: .66 });
    // floor and inner wheel wells
    B.box([0, s.sill + .16, 0], [s.W - .3, .15, hl - .14], 'black');
    if (truck) { const a = -hl + .07, b = G.R - .03, x = s.W - .1, fl = .92, y = 1.335; // open bed
      B.quad([x, fl, a], [x, fl, b], [-x, fl, b], [-x, fl, a], 'trim'); B.mquad([x, fl, b], [x, fl, a], [x, y, a], [x, y, b], 'trim'); B.quad([-x, fl, b], [x, fl, b], [x, y, b], [-x, y, b], 'trim'); B.quad([x, fl, a], [-x, fl, a], [-x, y, a], [x, y, a], 'trim'); B.mquad([s.W - .07, y, a], [s.W - .07, y, b], [x, y, b], [x, y, a], 'trim'); if (!far) for (const w of [rw]) B.mbox([x - .1, fl + .1, w], [.1, .1, .42], 'trim'); }
    if (!far) {
      const mf = fe(wb(G.F)) - .03, my = wb(mf) + .07, mx = bodyX(mf, top(mf)); // mirrors
      if (d === 0) { for (const e of [1, -1]) { B.blob([e * (mx + .11), my + (tall ? .05 : 0), mf + .02], [.115, tall ? .115 : .078, .06], truck ? 'trim' : 'paint', 10, .62); B.box([e * (mx + .11), my + (tall ? .05 : 0), mf - .042], [.09, tall ? .095 : .06, .004], 'mirror'); B.box([e * (mx - .0), my - .055, mf + .02], [.07, .025, .035], 'trim'); } } else B.mbox([mx + .1, my + .02, mf], [.11, tall ? .11 : .07, .055], truck ? 'trim' : 'paint');
      if (d === 0) { // handles, wipers, exhaust, rails, spoiler, antenna
        const hy = top(s.B) - .14, hs = s.dlo === 'cargo' ? [s.B + .16, s.B - .25] : [s.B + .16, s.C + .13]; for (const f of hs) B.mbox([bodyX(f, hy) + .012, hy, f], [.013, .014, .085], 'paint');
        if (!truck && s.dlo !== 'cargo') { B.cyl([s.W * .62, s.sill + .06, -hl + .1], .032, .08, 'chrome', 10, 'f', 'black'); }
        if (truck) { B.box([0, .56, -hl - .02], [s.W - .06, .07, .07], 'alu'); B.mbox([s.W - .07, .4, -.05], [.06, .025, .8], 'trim'); B.cyl([.7, .42, -hl + .12], .04, .1, 'chrome', 10, 'f', 'black'); }
      }
      if (s.rails) { const x = Wq(1) - .02, a = G.C1 + .38, b = G.A1 - .25, y = H - .045; for (const e of [1, -1]) { B.box([e * x, y + .018, (a + b) / 2], [.014, .013, (b - a) / 2], 'trim'); if (d === 0) for (const f of [a, b, (a + b) / 2]) B.box([e * x, y - .005, f], [.013, .02, .05], 'trim'); } }
      if (s.spoiler) B.box([0, gt(G.R) + .012, Rq(1) + .03], [Wq(.98) * .8, .013, .12], { r: 'paint', l: 'paint', t: 'paint', b: 'trim', f: 'paint', k: 'trim' }, { tf: .9 });
    }
    if (d > 0) for (const w of [fw, rw]) for (const e of [1, -1]) far ? (e > 0 ? B.quad : B.quad).call(B, ...(e > 0 ? [[s.W - .01, 0, w - s.wr], [s.W - .01, 0, w + s.wr], [s.W - .01, s.sill + .05, w + s.wr], [s.W - .01, s.sill + .05, w - s.wr]] : [[-s.W + .01, 0, w + s.wr], [-s.W + .01, 0, w - s.wr], [-s.W + .01, s.sill + .05, w - s.wr], [-s.W + .01, s.sill + .05, w + s.wr]]), 'side') : B.cyl([e * (s.W - .135), s.wr, w], s.wr, .11, 'tyre', 14, 'x', 'wheel');
    return B.geometry(far ? 50 : 40);
  };
  return { name, len: s.L, wid: s.W * 2, hgt: H, fo: s.fo, wb: s.wb, wr: s.wr, wx: s.W - .135, ww: .115, axles: [fw, rw], steer: 1, lod: [lod(0), lod(1), lod(2)], ...A.textures(), plate: [py, -hl + (truck ? .015 : dR(clamp((py - s.sill) / (top(-hl) - s.sill), 0, 1)) - .006)], wheelType: 0 };
}

// ---------------------------------------------------------------- box truck, tractor, trailer, bus
function heavyCab(B, A, d, o) { // cab-forward body: lower shell + greenhouse
  shell(B, { d, F: o.F, R: o.R, W: o.W, cf: o.cf ?? .3, cr: .08, nf: o.nf ?? 4, nr: 8, nc: [8, 4, 2][d], sill: o.sill, bot: () => o.sill, top: o.top, dF: curve([[0, .05], [.15, 0], [.6, .03], [.9, .07], [1, .15]]), dR: () => 0, dS: curve([[0, .03], [.15, 0], [.8, .01], [.95, .03], [1, .07]]), arches: o.arches, flare: .03, under: .4, keys: [o.gF, o.gF + .02], cap: crown(.05) });
  shell(B, { d, mode: 'scale', F: o.gF, R: o.gR, W: o.W - .04, cf: .22, cr: .08, nf: 3.4, nr: 8, nc: [6, 3, 2][d], bot: f => o.top(f) - .05, top: () => o.H - .06, Fq: curve([[0, o.gF], [.9, lerp(o.gF, o.A1, .85)], [1, o.A1]]), Rq: () => o.gR, Wq: curve([[0, o.W - .04], [.8, o.W - .11], [.95, o.W - .15], [1, o.W - .22]]), rows: [[0, .3, .6, .85, .93, .97, 1], [0, .5, .9, 1], [0, .85, 1]], cap: crown(.05) });
}
function cabPaint(A, o) {
  const { F, R, W, sill, top, gF, gR, A1, H } = o, y0 = top(gF) + .02, y1 = H - .2, wf = y => lerp(gF, A1, clamp((y - top(gF)) / (H - top(gF)), 0, 1)) - .2;
  A.on('side'); const win = [[wf(y0) + .02, y0, .03], [wf(y1), y1, .08], [Math.max(gR + .12, o.win ?? -99), y1, .06], [Math.max(gR + .12, o.win ?? -99), y0, .05]]; A.line(win, .035, GAP, .05, true); A.fill(win, GLS); A.shade(win, .05, (g, p, S) => { const a = p([gR, y1]), b = p([gR, y0]), gr = g.createLinearGradient(0, a[1], 0, b[1]); gr.addColorStop(0, '#0a0c0e'); gr.addColorStop(.6, '#20272b'); gr.addColorStop(1, '#0c0e10'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, A.th); });
  const dr = Math.max(gR + .06, (o.win ?? -99) - .06), df = wf(y0) + .12; A.seam([[dr, y1 + .08], [dr, sill + .08], [df, sill + .08], [df, top(df)]], .05); A.fill(A.rect(dr + .08, top(dr) - .1, dr + .26, top(dr) - .14), BLK, .01); A.fill(A.rect(-99, 0, 99, sill + .06), TRIM);
  const L = o.lamp; A.fill([[F + .1, L.y1], [F - .28, L.y1 - .01], [F - .2, L.y0], [F + .1, L.y0]], LENS, .03); A.fill(A.rect(F - .27, L.y0 + .03, F - .18, L.y0 + .1), AMB, .01);
  A.on('front'); const P = [[0, y1 + .02], [W - .2, y1, .07], [W - .15, y0 + .02, .06], [0, y0 + .01]]; A.fill(P.map(p => [p[0] ? p[0] + .025 : 0, p[1] + (p[1] > (y0 + y1) / 2 ? .02 : -.02), p[2]]), BLK, .02); A.fill(P, GLS, .02); A.shade(P, .02, (g, p) => { const gr = g.createLinearGradient(0, p([0, y1])[1], 0, p([0, y0])[1]); gr.addColorStop(0, '#08090a'); gr.addColorStop(.5, '#1b2125'); gr.addColorStop(1, '#0a0b0c'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, A.th); });
  A.fill([[L.xi, L.y1, .02], [W + .05, L.y1], [W + .05, L.y0], [L.xi, L.y0 + .01, .03]], BLK); A.fill([[L.xi + .015, L.y1 - .015, .02], [W + .05, L.y1 - .015], [W + .05, L.y0 + .015], [L.xi + .015, L.y0 + .02, .03]], LENS); A.fill(A.rect(L.xi + .04, L.y0 + .045, L.xi + .18, L.y1 - .04), ['#e4eaef', 0, .05, .6], .03); A.fill(A.rect(W - .1, L.y0 + .03, W + .05, L.y1 - .03), AMB, .01);
  const G = o.grille; A.fill([[0, G[0]], [G[2], G[0] - .02, .06], [G[2] - .03, G[1], .06], [0, G[1]]], CHR); A.fill([[0, G[0] - .03], [G[2] - .03, G[0] - .05, .05], [G[2] - .06, G[1] + .03, .05], [0, G[1] + .03]], ['#070808', 0, .6, 0]); for (let y = G[1] + .07; y < G[0] - .06; y += .075) A.fill(A.rect(0, y, G[2] - .05, y + .022), ['#9b9fa2', 0, .25, 0]);
  A.fill(A.rect(0, sill + .27, W + .05, sill), o.bumper || TRIM, .02);
}
const marks = (A, a, b, y) => { for (let f = a; f < b; f += .6) { A.fill(A.rect(f, y, f + .3, y + .05), ['#8f1518', 0, .4, 0]); A.fill(A.rect(f + .3, y, f + .6, y + .05), ['#dcdcda', 0, .4, 0]); } }; // reflective tape
function boxPaint(A, a, b, y0, y1, W, swing, cab) {
  A.on('side'); A.fill(A.rect(a, y0, b, y1), ['#e9e9e6', 0, .45, 0]); A.shade(A.rect(a, y0, b, y1), 0, (g, p, S) => { for (let f = a; f < b; f += .6) { const q = p([f, y1]); g.fillStyle = 'rgba(60,62,64,.28)'; g.fillRect(q[0], q[1], Math.max(1, .012 * S), (y1 - y0) * S); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(q[0] + .014 * S, q[1], Math.max(.7, .008 * S), (y1 - y0) * S); } const gr = g.createLinearGradient(0, p([0, y1])[1], 0, p([0, y0])[1]); gr.addColorStop(0, 'rgba(90,85,75,.10)'); gr.addColorStop(.6, 'rgba(90,85,75,0)'); gr.addColorStop(1, 'rgba(70,64,54,.35)'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, A.th); });
  A.fill(A.rect(a, y0, b, y0 + .13), SIL); A.fill(A.rect(a, y1 - .08, b, y1), SIL); A.fill(A.rect(a, y0, a + .08, y1), SIL); A.fill(A.rect(b - .08, y0, b, y1), SIL); marks(A, a + .1, b - .4, y0 + .04); A.fill(A.rect(b - .2, y1 - .07, b - .1, y1 - .02), AMB); A.fill(A.rect(a + .1, y1 - .07, a + .2, y1 - .02), RED);
  A.on('rear'); A.fill(A.rect(0, y0, W + .1, y1), ['#e4e4e1', 0, .45, 0]); A.line([[.004, y1], [.004, y0]], .015, GAP);
  if (swing) for (const x of [.3, .62]) { A.line([[x, y1 - .1], [x, y0 + .1]], .03, SIL); A.fill(A.rect(x - .05, y0 + .55, x + .16, y0 + .6), SIL); } else for (let y = y0 + .3; y < y1 - .2; y += .42) A.line([[0, y], [W - .12, y]], .012, GAP);
  A.fill(A.rect(W - .1, y0, W + .1, y1), SIL); A.fill(A.rect(0, y1 - .16, W + .1, y1), SIL); A.fill(A.rect(0, y0, W + .1, y0 + .12), SIL); for (let x = 0; x < W; x += .3) A.fill(A.rect(x, y0 + .035, x + .15, y0 + .085), ['#8f1518', 0, .4, 0]); A.fill(A.rect(.02, y1 - .11, .1, y1 - .06), RED); A.fill(A.rect(.25, y1 - .11, .33, y1 - .06), RED); A.fill(A.rect(W - .3, y0 - .16, W - .04, y0 - .04), RED, .02); A.fill(A.rect(W - .42, y0 - .16, W - .32, y0 - .04), AMB, .02);
  if (!cab) A.on('front').fill(A.rect(0, y0, W + .1, y1), ['#dededb', 0, .5, 0]); if (!cab) A.on('top').fill(A.rect(a, 0, b, W + .1), ['#dadad6', 0, .6, 0]);
}
const wheelsOf = (B, d, list, wr) => { if (d > 0) for (const [f, x, w] of list) for (const e of [1, -1]) B.cyl([e * x, wr, f], wr, w, 'tyre', d === 1 ? 14 : 8, 'x', 'wheel'); };

function boxTruck(tw) {
  const L = 7.9, hl = L / 2, W = 1.0, BW = 1.22, H = 3.35, wr = .43, fw = hl - 1.0, rw = fw - 4.5, A = new Atlas({ L: L + .1, H: H + .05, W: BW + .05, f0: -hl - .05, tw }); wheelFace(A, 'truck');
  const c = { F: hl, R: hl - 2.55, W, sill: .42, H: 2.3, gF: hl - .95, gR: hl - 2.5, A1: hl - 1.55, top: curve([[hl - 2.6, 1.42], [hl - 1, 1.36], [hl - .3, 1.24], [hl, 1.12]]), arches: [{ f: fw, r: wr + .06, y: wr }], lamp: { y0: .86, y1: 1.08, xi: .66 }, grille: [1.08, .74, .6] };
  cabPaint(A, c); boxPaint(A, -hl, hl - 2.45, 1.0, H, BW, false, true);
  const ax = [[fw, W - .16, .12], [rw, BW - .28, .22]];
  const lod = d => { const B = new Builder(A); heavyCab(B, A, d, c); const a = -hl + .02, b = hl - 2.6; B.box([0, (1.0 + H) / 2, (a + b) / 2], [BW, (H - 1.0) / 2, (b - a) / 2], { r: 'side', l: 'side', f: 'white', k: 'rear', t: 'white', b: 'black' });
    B.box([0, .82, (a + b) / 2 + .4], [.42, .16, (b - a) / 2 + .5], 'frame'); B.box([0, .55, -hl + .06], [BW - .1, .06, .06], 'frame'); if (d < 2) { B.mbox([BW - .16, .84, -hl + .05], [.16, .1, .03], 'red'); B.mbox([.62, .62, .3], [.22, .22, .4], 'alu'); B.mbox([W + .14, 1.62, hl - 1.25], [.08, .2, .06], 'trim'); B.mbox([W + .02, 1.55, hl - 1.25], [.09, .02, .02], 'trim'); B.mbox([BW - .28, .55, rw - .62], [.22, .25, .015], 'black'); }
    wheelsOf(B, d, ax, wr); return B.geometry(40); };
  return { name: 'boxtruck', len: L, wid: BW * 2, hgt: H, fo: 1.0, wb: 4.5, wr, wx: W - .16, ww: .13, axles: [fw, rw], rwx: BW - .28, rww: .24, lod: [lod(0), lod(1), lod(2)], ...A.textures(), plate: [.68, -hl - .005], wheelType: 1 };
}
function tractor(tw) {
  const L = 7.2, hl = L / 2, W = 1.16, H = 3.55, wr = .5, fw = hl - 1.15, r1 = -hl + 1.95, r2 = r1 - 1.32, A = new Atlas({ L: L + .1, H: H + .05, W: W + .1, f0: -hl - .05, tw }); wheelFace(A, 'truck');
  const c = { F: hl, R: hl - 2.3, W: W - .08, sill: .42, H: 3.0, gF: hl - 1.95, gR: hl - 4.7, A1: hl - 2.45, top: curve([[hl - 4.8, 1.75], [hl - 2, 1.72], [hl - .6, 1.6], [hl, 1.42]]), cf: .7, nf: 2.4, arches: [{ f: fw, r: wr + .08, y: wr }], lamp: { y0: .98, y1: 1.2, xi: .74 }, grille: [1.4, .72, .56], bumper: CHR, win: hl - 3.05 };
  cabPaint(A, c);
  A.on('side'); A.seam([[hl - 3.2, 3], [hl - 3.2, .6]], .02, .015); A.fill(A.rect(hl - 4.2, 1.75, hl - 3.6, 2.15), GLS, .05); A.fill(A.rect(hl - 4.65, 2.98, hl - 4.55, 3.03), AMB);
  const lod = d => { const B = new Builder(A); heavyCab(B, A, d, c); const x = c.W;
    B.box([0, 1.1, hl - 3.5], [x, .68, 1.22], { r: 'side', l: 'side', k: 'trim', b: 'black', f: 'black', t: 'trim' }); // lower sleeper
    shell(B, { d: Math.max(1, d), mode: 'scale', F: hl - 2.5, R: hl - 4.7, W: x - .06, cf: .5, cr: .1, nf: 2.6, nr: 7, bot: () => 2.9, top: f => lerp(3.62, 3.1, sstep(hl - 3.7, hl - 2.5, f)), Fq: q => hl - 2.5 - q * .5, Rq: () => hl - 4.7, Wq: q => x - .1 - q * .12, cap: crown(.05), chartSide: 'paint', chartFront: 'paint', chartRear: 'paint', chartCap: 'paint' }); // roof fairing
    B.box([0, .82, -hl + 1.7], [.42, .14, 1.75], 'frame'); B.box([0, 1.05, r1 - .5], [.5, .06, .5], 'frame'); B.mbox([.88, .72, hl - 3.4], [.27, .28, .75], 'chrome');
    if (d < 2) { for (const f of [r1, r2]) B.mbox([.86, 1.06, f], [.28, .02, .42], 'black'); B.mbox([x + .16, 2.15, hl - 2.55], [.07, .32, .06], 'chrome'); B.mbox([x + .04, 2.3, hl - 2.55], [.1, .015, .015], 'trim'); B.mbox([x + .04, 1.95, hl - 2.55], [.1, .015, .015], 'trim'); for (const e of [1, -1]) B.cyl([e * (x - .02), 2.35, hl - 4.85], .075, 1.35, 'chrome', 10, 'y', 'black'); for (const u of [-.5, -.25, 0, .25, .5]) B.box([u, 3.1 + .04, hl - 2.62], [.05, .025, .04], 'amber'); B.mbox([.62, .82, -hl + .02], [.16, .07, .02], 'red'); }
    wheelsOf(B, d, [[fw, W - .2, .14], [r1, W - .32, .28], [r2, W - .32, .28]], wr); return B.geometry(40); };
  return { name: 'tractor', len: L, wid: W * 2, hgt: H, fo: 1.15, wb: fw - (r1 + r2) / 2, wr, wx: W - .2, ww: .15, axles: [fw, r1, r2], rwx: W - .32, rww: .3, lod: [lod(0), lod(1), lod(2)], ...A.textures(), plate: null, wheelType: 1, hitch: (r1 + r2) / 2 };
}
function trailer(tw) {
  const L = 14.6, hl = L / 2, W = 1.29, H = 4.1, y0 = 1.12, wr = .5, r1 = -hl + 2.7, r2 = r1 - 1.25, A = new Atlas({ L: L + .1, H: H + .05, W: W + .05, f0: -hl - .05, tw }); boxPaint(A, -hl, hl, y0, H, W, true); wheelFace(A, 'truck');
  const lod = d => { const B = new Builder(A); B.box([0, (y0 + H) / 2, 0], [W, (H - y0) / 2, hl], { r: 'side', l: 'side', f: 'front', k: 'rear', t: 'top', b: 'frame' }); B.box([0, .95, (r1 + r2) / 2], [.5, .17, 1.5], 'frame'); B.box([0, .55, -hl + .05], [W - .15, .05, .05], 'white'); B.mbox([.62, .8, -hl + .05], [.04, .28, .04], 'frame'); B.mbox([W - .18, .98, -hl + .03], [.15, .09, .03], 'red'); B.mbox([.6, .62, hl - 2.9], [.06, .5, .06], 'frame'); B.mbox([W - .04, .78, .6], [.012, .32, 3.3], 'white'); if (d < 2) { B.mbox([W - .3, .55, -hl + .55], [.28, .28, .015], 'black'); }
    wheelsOf(B, d, [[r1, W - .3, .28], [r2, W - .3, .28]], wr); return B.geometry(40); };
  return { name: 'trailer', len: L, wid: W * 2, hgt: H, fo: 1.2, wb: hl - 1.2 - (r1 + r2) / 2, wr, wx: W - .3, ww: .3, axles: [null, r1, r2], rwx: W - .3, rww: .3, lod: [lod(0), lod(1), lod(2)], ...A.textures(), plate: [.8, -hl - .005], wheelType: 1 };
}
function bus(tw) {
  const L = 12.2, hl = L / 2, W = 1.27, H = 3.12, wr = .48, fw = hl - 2.7, rw = fw - 6.1, A = new Atlas({ L: L + .1, H: H + .05, W: W + .05, f0: -hl - .05, tw, left: true }); wheelFace(A, 'truck');
  const TEAL = ['#1f6f8b', 0, .35, 0], y0 = 1.22, y1 = 2.42; for (const sd of ['side', 'left']) { A.on(sd); A.fill(A.rect(-99, 0, 99, H + 1), ['#eceeed', 0, .35, 0]); // white with a teal and green sweep
  A.fill([[-hl - 1, 1.12], [-hl + 3.5, 1.12], [-hl + 6, .3], [-hl - 1, .3]], TEAL, .3); A.fill([[-hl + 3.7, 1.12], [-hl + 4.5, 1.12], [-hl + 7, .3], [-hl + 6.2, .3]], ['#7fae3c', 0, .35, 0], .1); A.fill(A.rect(-99, .3, 99, .34), GAP);
  A.fill([[-hl + .5, y1, .1], [hl + .2, y1], [hl + .2, y0], [-hl + .5, y0, .1]], GLS); A.shade(A.rect(-hl + .5, y0, hl, y1), .08, (g, p, S) => { const gr = g.createLinearGradient(0, p([0, y1])[1], 0, p([0, y0])[1]); gr.addColorStop(0, '#0b0d0f'); gr.addColorStop(.5, '#232b30'); gr.addColorStop(1, '#0e1113'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, A.th); g.fillStyle = '#121619'; for (let f = -hl + 1; f < hl - 1.6; f += .78) { const q = p([f, y0 + .42]); g.fillRect(q[0], q[1], .36 * S, .5 * S); } });
  for (let f = -hl + 1.9; f < hl - 1; f += 1.42) A.line([[f, y1], [f, y0]], .05, BLK); A.line([[-hl + .6, y1 - .3], [hl - 1.5, y1 - .3]], .025, BLK);
  if (sd === 'side') for (const f of [hl - 1.35, -.6]) { A.fill(A.rect(f - .62, .36, f + .62, 2.5), BLK, .04); A.fill(A.rect(f - .57, .5, f - .03, 2.4), GLS, .03); A.fill(A.rect(f + .03, .5, f + .57, 2.4), GLS, .03); }
  for (const w of [fw, rw]) { const P = []; for (let i = 0; i < 20; i++) P.push([w + Math.cos(i / 20 * 6.283) * (wr + .1), wr + Math.sin(i / 20 * 6.283) * (wr + .1)]); A.fill(P, BLK); } A.fill(A.rect(-hl + .15, .5, -hl + .3, .62), RED); A.fill(A.rect(hl - .1, .75, hl + .1, .98), LENS); for (const f of [-3, 1, 4]) A.fill(A.rect(f, .42, f + .09, .47), AMB);
  A.fill(A.rect(hl - 3.7, 2.56, hl - 2.3, 2.76), BLK); }
  A.on('front'); A.fill(A.rect(0, 0, 9, 9), ['#eceeed', 0, .35, 0]); A.fill([[0, 2.98], [W - .08, 2.96, .12], [W - .05, 1.05, .1], [0, 1.02]], BLK); A.fill([[0, 2.55], [W - .13, 2.54, .1], [W - .1, 1.12, .1], [0, 1.1]], GLS); A.shade(A.rect(0, 1.1, W - .1, 2.55), 0, (g, p) => { const gr = g.createLinearGradient(0, p([0, 2.5])[1], 0, p([0, 1.1])[1]); gr.addColorStop(0, '#0a0c0e'); gr.addColorStop(.6, '#20272b'); gr.addColorStop(1, '#0b0d0e'); g.fillStyle = gr; g.fillRect(0, 0, A.tw, A.th); }); A.fill(A.rect(0, 2.66, .82, 2.88), ['#c98a1c', 0, .4, .8], .02); for (let x = 0; x < .8; x += .028) A.fill(A.rect(x, 2.66, x + .012, 2.88), ['#15110a', 0, .4, 0]); A.fill(A.rect(0, .98, W + .1, .9), TEAL); A.fill([[W - .5, .86, .05], [W + .1, .9], [W + .1, .64], [W - .46, .62, .05]], BLK); for (const x of [W - .36, W - .18]) { A.fill(A.rect(x - .075, .675, x + .075, .825), ['#dfe6ea', 0, .06, .7], .07); } A.fill(A.rect(W - .09, .68, W + .1, .82), AMB); A.fill(A.rect(0, .45, W + .1, .3), TRIM); A.line([[.05, 1.18], [.75, 1.32]], .03, BLK);
  A.on('rear'); A.fill(A.rect(0, 0, 9, 9), TEAL); A.fill(A.rect(0, 2.98, W - .12, 2.6), BLK, .05); A.fill(A.rect(0, 2.86, .3, 2.68), ['#c98a1c', 0, .4, .7]); A.fill(A.rect(0, 1.55, W - .3, .7), ['#175a72', 0, .5, 0], .04); for (let y = .78; y < 1.5; y += .06) A.line([[.05, y], [W - .36, y]], .014, ['#0f3f51', 0, .6, 0]); for (const [y, c] of [[1.75, RED], [1.5, RED], [1.25, AMB]]) A.fill(A.rect(W - .22, y, W - .06, y + .17), c, .08); A.fill(A.rect(0, .5, W + .1, .3), TRIM); A.on('top'); A.fill(A.rect(-99, 0, 99, 9), ['#dfe1e0', 0, .5, 0]);
  const lod = d => { const B = new Builder(A), ar = [{ f: fw, r: wr + .07, y: wr }, { f: rw, r: wr + .07, y: wr }]; shell(B, { d, F: hl, R: -hl, W, cf: .3, cr: .16, nf: 3.4, nr: 4, nc: [8, 4, 2][d], sill: .3, bot: () => .3, top: () => H - .1, dF: curve([[0, .06], [.1, 0], [.35, .02], [.8, .13], [.95, .2], [1, .3]]), dR: curve([[0, .05], [.1, 0], [.9, .03], [1, .12]]), dS: curve([[0, .03], [.08, 0], [.33, 0], [.8, .04], [.94, .075], [1, .16]]), arches: ar, under: .45, cap: crown(.06), step: [.7, 1.6, 4][d], keys: [hl - 1.98, hl - .72, -1.23, .03] });
    B.box([0, .5, 0], [W - .5, .2, hl - .3], 'black'); B.box([0, H + .08, -1.5], [.82, .14, 1.5], 'white', { tx: .85, tf: .95 }); B.box([0, H + .06, -hl + 1.3], [.9, .12, .8], 'white', { tx: .85, tf: .9 });
    if (d < 2) { B.mbox([W + .16, 2.2, hl - .1], [.07, .2, .1], 'trim'); B.mbox([W + .02, 2.48, hl - .14], [.16, .025, .025], 'trim'); B.box([0, .62, hl + .3], [.85, .015, .28], 'trim'); for (const x of [-.7, -.2, .2, .7]) B.box([x, .72, hl + .3], [.015, .1, .27], 'trim'); }
    wheelsOf(B, d, [[fw, W - .17, .14], [rw, W - .28, .25]], wr); return B.geometry(40); };
  return { name: 'bus', len: L, wid: W * 2, hgt: H + .2, fo: 2.7, wb: 6.1, wr, wx: W - .17, ww: .15, axles: [fw, rw], rwx: W - .28, rww: .27, lod: [lod(0), lod(1), lod(2)], ...A.textures(), plate: [.42, -hl - .005], wheelType: 1 };
}

export function* buildFleet(quality) {
  const tw = quality === 'low' ? 1024 : 1536;
  for (const n in CARS) yield buildCar(n, CARS[n], tw);
  yield boxTruck(tw); yield tractor(1024); yield trailer(1024); yield bus(tw);
}
// Seen on Moncton streets: lots of white, black and grey, some blue and red. [r,g,b linear, metallic 0..1, weight]
const C = (h, m, w) => { const s = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return [s(h >> 16), s(h >> 8 & 255), s(h & 255), m, w]; };
export const PAINTS = [C(0xeceded, 0, 20), C(0xe3e2dc, .15, 6), C(0x0b0c0e, .1, 17), C(0x15171a, .4, 5), C(0x3c4043, .6, 13), C(0x5d6265, .65, 8), C(0x9da1a4, .75, 12), C(0x1d3557, .5, 5), C(0x14365f, .3, 3), C(0x7a1015, .3, 4), C(0xa3151b, .05, 3), C(0x4b5a4d, .3, 1.5), C(0x74695a, .5, 1.5), C(0x27463c, .4, 1)];
export const WORK = [C(0xeeeeec, 0, 8), C(0xe9e9e6, 0, 2), C(0x9da1a4, .6, 1), C(0x1d3557, .2, 1)];
export const RIG = [C(0xe9e9e6, 0, 3), C(0x7a1015, .3, 2), C(0x14365f, .3, 2), C(0x0d0e10, .2, 2)];
