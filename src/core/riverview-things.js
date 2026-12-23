// The street lamps of Riverview for the shared furniture batch (trees/furniture.js). k = its kit; +z looks towards the street.
export function rivThings() {
  const TEAL = 0x1f3f45, GREEN = 0x24443a, BLACK = 0x17191b, GREY = 0xa3a9ab, GLOW = 0xf1efe2;
  // drop-shaped lantern under a scroll arm
  const drop = (k, y, z) => { k.lathe([[.03, y + .5], [.05, y + .36], [.17, y + .28], [.22, y + .12], [.2, y + .06]], BLACK, 10, 0, z); k.lathe([[.19, y + .06], [.17, y - .14], [.1, y - .3], [.02, y - .36]], GLOW, 10, 0, z); };
  const scroll = (k, y, s) => { k.rod([[0, y - .5, 0], [0, y + .05, s * .16], [0, y + .42, s * .55], [0, y + .5, s * 1], [0, y + .36, s * 1.32], [0, y + .16, s * 1.38]], .034, BLACK, 5); const p = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * 5.4, r = .17 * (1 - i / 14); p.push([0, y + .12 + Math.sin(a) * r, s * (.5 + Math.cos(a) * r)]); } k.rod(p, .017, BLACK, 4); };
  const post = (k, h) => { k.lathe([[.24, -.2], [.24, .3], [.2, .42], [.13, .62], [.12, 1.3], [.085, 1.45], [.06, h]], BLACK, 10); k.lathe([[.06, h], [.09, h + .05], [.03, h + .16], [.005, h + .3]], BLACK, 8); };
  const P = {
    rvtown(k) { k.lathe([[.23, -.2], [.23, .12], [.17, .22], [.15, .75], [.09, .95], [.075, 1.2], [.055, 5.75], [.08, 5.8], [.03, 5.95], [.005, 6.08]], TEAL, 10); k.rod([[0, 5.3, 0], [0, 5.72, .22], [0, 5.78, .55], [0, 5.66, .82]], .026, TEAL, 5); k.rod([[0, 5.05, 0], [0, 5.35, .3], [0, 5.72, .42]], .014, TEAL, 4); // bell lantern on a short arm, banner beside the post
      k.lathe([[.03, 5.68], [.08, 5.58], [.15, 5.44], [.29, 5.26], [.3, 5.2]], TEAL, 11, 0, .82); k.lathe([[.18, 5.22], [.16, 5.06], [.04, 4.96]], GLOW, 9, 0, .82); for (const y of [3.3, 4.62]) k.rod([[0, y, 0], [0, y, -.72]], .013, TEAL, 4); k.bx(-.008, 3.32, -.68, .008, 4.6, -.12, 0x2f6f9e); k.bx(-.011, 3.32, -.68, .011, 3.68, -.12, 0x3f8a58); k.bx(-.012, 3.9, -.56, .012, 4.02, -.24, 0xf0f2ee); },
    rvhook(k) { k.lathe([[.17, -.2], [.17, .1], [.08, .2], [.05, 4.2]], GREEN, 9); const p = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; p.push([0, 4.2 + Math.sin(a) * .62, .5 - Math.cos(a) * .5]); } k.rod(p, .042, GREEN, 6); k.rod([[0, 4.2, 1], [0, 4.02, 1]], .03, GREEN, 5); k.lathe([[.04, 4.06], [.1, 3.98], [.2, 3.8], [.34, 3.66], [.35, 3.6]], GREEN, 11, 0, 1); k.lathe([[.2, 3.63], [.15, 3.5], [.02, 3.45]], GLOW, 8, 0, 1); },
    rvone(k) { post(k, 8.5); scroll(k, 8, 1); drop(k, 7.75, 1.38); },
    rvtwo(k) { post(k, 8.5); for (const s of [-1, 1]) { scroll(k, 8, s); drop(k, 7.75, s * 1.38); } },
    rvlow(k) { post(k, 4.6); for (const s of [-1, 1]) { k.rod([[0, 4.2, 0], [0, 4.5, s * .25], [0, 4.55, s * .6]], .03, BLACK, 5); drop(k, 4, s * .6); } },
    rvmast(k) { k.lathe([[.42, -.3], [.42, .3], [.26, .36], [.2, 10], [.11, 24]], GREY, 10); k.lathe([[.62, 23.9], [.66, 24], [.62, 24.1]], GREY, 12); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.2832 + .4, c = Math.cos(a), s = Math.sin(a); k.rod([[0, 24, 0], [c * .9, 24.05, s * .9]], .04, GREY, 4); k.lathe([[.1, 24.2], [.34, 23.92], [.34, 23.8]], 0x8a9092, 9, c * 1.05, s * 1.05); k.lathe([[.3, 23.8], [.02, 23.74]], GLOW, 8, c * 1.05, s * 1.05); } } };
  return { P, RANGE: { rvtown: 2.9, rvhook: 2.6, rvone: 3.6, rvtwo: 3.8, rvlow: 2.6, rvmast: 7 }, SOLID: { rvtown: .2, rvhook: .16, rvone: .22, rvtwo: .22, rvlow: .22, rvmast: .42 } };
}
