// Shop signs as a sign maker would build them. design() gives every business one consistent sign: a typeface with the right feel, colours, a kind of
// sign (channel letters, halo-lit letters, light box, painted board, carved and gilded board), perhaps a second line. draw() paints its face at true
// proportions and hang() builds the hardware. Type is generic; nothing copies a logo or a brand's own lettering.
// Artwork somebody has the right to use can be dropped in: public/signs/index.json maps an OpenStreetMap id to an image file (see README).
import { h01 } from './shopkit.js';
const CSS = { black: 'sans-serif', cond: 'Impact, sans-serif', geo: 'sans-serif', round: 'Verdana, sans-serif', slab: 'Rockwell, Georgia, serif', serif: 'Georgia, serif', book: '"Bookman Old Style", Georgia, serif', adv: '"Century Gothic", sans-serif', script: '"Brush Script MT", cursive', narrow: '"Arial Narrow", sans-serif', light: 'sans-serif' };
const SIZE = { black: .98, cond: 1.02, geo: 1, round: 1, slab: 1.02, serif: 1.2, book: 1, adv: 1, script: 1.36, narrow: 1.08, light: 1, stencil: 1.02 }, CAPS = { cond: 1, adv: 1, stencil: 1 };
const face = f => `MbbSign-${f === 'stencil' ? 'cond' : f}, ${CSS[f] || CSS.cond}`, ART = new Map();
export async function loadSigns() {
  const base = import.meta.env.BASE_URL + 'signs/';
  await Promise.all(Object.keys(CSS).map(k => new FontFace('MbbSign-' + k, `url(${base}fonts/${k}.woff)`).load().then(f => document.fonts.add(f)).catch(() => {})));
  const list = await fetch(base + 'index.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
  await Promise.all(Object.entries(list).map(async ([id, v]) => { try { const im = new Image(); im.src = base + (v.file || v); await im.decode(); ART.set(String(id), im); } catch { console.warn('[signs] cannot read artwork for', id); } }));
}
export const seedOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 8) & 0xffff; };

// what suits a trade: typefaces, kinds of sign, [board, lettering] colours, second lines
const STYLE = {
  cafe: { f: ['script', 'round', 'book', 'slab', 'serif'], t: ['board', 'gild', 'channel', 'board'], c: [['#2c211b', '#f3e6cc'], ['#f1e9d6', '#5a3220'], ['#24443b', '#f4ecd6'], ['#7a2a20', '#fbeed6']], s: ['CAFÉ · BISTRO', 'Café · Pâtisserie · Lunch', 'ESPRESSO · THÉ · TEA'] },
  restaurant: { f: ['serif', 'slab', 'cond', 'script', 'adv', 'book'], t: ['channel', 'halo', 'board', 'gild', 'channel'], c: [['#1c1d1f', '#f2e7cf'], ['#5a1b1a', '#f6e3bd'], ['#1e3040', '#f3ead8'], ['#efe7d5', '#6a1f1a']], s: ['RESTAURANT', 'CUISINE · BAR', 'Déjeuner · Dîner · Souper'] },
  bar: { f: ['cond', 'slab', 'stencil', 'serif', 'black'], t: ['gild', 'halo', 'gild', 'channel'], c: [['#17181a', '#d9b25f'], ['#18301f', '#e2c274'], ['#1b2438', '#ecdcb0'], ['#3c1512', '#e7c37a']], s: ['PUB · GRILL', 'BIÈRES LOCALES · CRAFT BEER', 'BAR · MUSIQUE'] },
  fast: { f: ['round', 'black', 'cond', 'geo'], t: ['box', 'channel', 'box'], c: [['#f4f1e8', '#b3261e'], ['#c4391f', '#fff6e0'], ['#22613d', '#fdf3da'], ['#f0b72b', '#3a1a10']], s: ['À EMPORTER · TAKE-OUT', 'Sur place ou à emporter'] },
  bank: { f: ['geo', 'narrow', 'adv'], t: ['channel', 'box'], c: [['#1c3f66', '#ffffff'], ['#f3f3f0', '#23405f'], ['#6b1a1e', '#ffffff']], s: ['BANQUE · BANK'] },
  office: { f: ['geo', 'light', 'narrow', 'serif'], t: ['board', 'halo', 'channel', 'board'], c: [['#ecebe5', '#24343f'], ['#2a343c', '#eef0ee'], ['#dfe3e1', '#2b4c5e'], ['#24303a', '#d9c69a']], s: [''] },
  clinic: { f: ['geo', 'light', 'round'], t: ['channel', 'board', 'box'], c: [['#f3f5f2', '#1f6b74'], ['#1f5662', '#ffffff'], ['#eef2ec', '#3a6a45']], s: ['CLINIQUE · CLINIC'] },
  theatre: { f: ['cond', 'book', 'serif'], t: ['channel', 'gild'], c: [['#4a1416', '#f2d48a'], ['#1b1c20', '#f0dcae']], s: ['SPECTACLES · SHOWS'] },
  gym: { f: ['adv', 'stencil', 'light', 'black'], t: ['channel', 'halo'], c: [['#20282b', '#eef2ee'], ['#efeee8', '#2f4f4a']], s: ['STUDIO'] },
  barber: { f: ['slab', 'cond', 'script'], t: ['board', 'gild'], c: [['#1b2a44', '#f4efe2'], ['#f1ece0', '#8a1f1f'], ['#1b1c1e', '#e6cf9b']], s: ['COUPE · RASAGE'] },
  books: { f: ['serif', 'book', 'slab'], t: ['board', 'gild', 'board'], c: [['#21392f', '#eadcb6'], ['#efe6d0', '#3b2a1e'], ['#4b2224', '#f0dfbe']], s: ['LIVRES · CADEAUX'] },
  wine: { f: ['serif', 'script', 'adv'], t: ['gild', 'halo'], c: [['#2a1418', '#e0bd78'], ['#1c1c1d', '#e9dcc0']], s: ['VIN · COCKTAILS'] },
  goods: { f: ['black', 'cond', 'round', 'narrow'], t: ['box', 'board', 'box'], c: [['#f2f0ea', '#1f4a86'], ['#1f3f6d', '#ffffff'], ['#a3271f', '#fff3dd'], ['#f0c437', '#222222']], s: ['', 'OUVERT TARD · OPEN LATE'] },
  clothes: { f: ['adv', 'serif', 'light', 'script'], t: ['halo', 'channel', 'board'], c: [['#1d1d1f', '#f1ece2'], ['#ece6da', '#2a2627'], ['#3f4a4c', '#f3efe6']], s: ['BOUTIQUE', 'MODE · FASHION'] },
  gallery: { f: ['light', 'serif', 'adv'], t: ['halo', 'board'], c: [['#e9e6de', '#26282a'], ['#24282b', '#efece4']], s: [''] },
  florist: { f: ['script', 'book'], t: ['board', 'gild'], c: [['#e7ecdc', '#3e5a35'], ['#2f4a35', '#f3e7d2']], s: ['BOUQUETS · PLANTES'] },
};
STYLE.vacant = STYLE.office;
const CUISINE = { mexican: 'CUISINE MEXICAINE', vietnamese: 'CUISINE VIETNAMIENNE', ramen: 'RAMEN · SUSHI', japanese: 'CUISINE JAPONAISE', seafood: 'FRUITS DE MER · SEAFOOD', steak_house: 'STEAK · FRUITS DE MER', salad: 'SALADES · BOLS', asian: 'CUISINE ASIATIQUE', coffee_shop: 'CAFÉ · COFFEE', pizza: 'PIZZA · PÂTES', indian: 'CUISINE INDIENNE', chinese: 'METS CHINOIS', italian: 'CUCINA ITALIANA', burger: 'BURGERS · FRITES', mediterranean: 'CUISINE MÉDITERRANÉENNE', lebanese: 'CUISINE LIBANAISE', american: 'RESTAURANT · BAR' };
// what the street survey says about signs on particular fronts (general colours and build only), by building
const SEEN = {
  560099481: { t: 'box', c: ['#f3c321', '#ab1f1a'] }, 560099475: { t: 'channel', f: 'script', fg: '#f4f3ee' }, 560099476: { t: 'channel', f: 'geo', fg: '#f6f6f3' }, 97912543: { c: ['#17181a', '#e3cf9f'], blade: 'round' }, 758461998: { t: 'channel', f: 'adv', fg: '#f3e8d2' }, 97909053: { t: 'board', c: ['#a3231f', '#ffffff'] },
  758461993: { t: 'channel', fg: '#f6f5f0' }, 97912545: { c: ['#1b1c1d', '#efe6cf'] }, 758459948: { t: 'channel', c: ['#eceeee', '#1f3154'] }, 97912540: { t: 'channel', c: ['#f1f0eb', '#1d4a8c'] }, 758462312: { t: 'channel', fg: '#f2ead6' }, 1579117593: { t: 'channel', fg: '#ffffff' }, 332928228: { t: 'gild', c: ['#4a1a1b', '#efdcb2'] }, 97908260: { t: 'board', c: ['#efeee8', '#2a3136'] },
};
export const KIND = t => { const a = t.amenity, s = t.shop; if (s === 'vacant') return 'vacant'; if (a === 'cafe' || s === 'bakery' || s === 'coffee' || s === 'tea') return 'cafe'; if (a === 'restaurant') return 'restaurant'; if (a === 'fast_food' || s === 'deli') return 'fast'; if (/^(bar|pub|nightclub)$/.test(a)) return 'bar'; if (a === 'bank') return 'bank'; if (/^(clinic|dentist|doctors|pharmacy|veterinary)$/.test(a) || t.healthcare || s === 'optician' || s === 'chemist') return 'clinic'; if (/^(theatre|arts_centre|cinema)$/.test(a)) return 'theatre'; if (t.leisure) return 'gym'; if (/hairdresser|beauty|massage|tattoo/.test(s || '')) return 'barber'; if (s === 'florist') return 'florist'; if (/books|stationery|music|games|toys|art|gift|craft/.test(s || '')) return 'books'; if (/wine|alcohol/.test(s || '')) return 'wine'; if (/variety|tobacco|convenience|cannabis|supermarket|e-cigarette|electronics|mobile_phone|hardware|bicycle|sports|furniture/.test(s || '')) return 'goods'; if (s) return 'clothes'; return 'office'; };
const clean = s => s.replace(/\s*[-–]\s*(Moncton|Dieppe|Riverview).*$/i, '').replace(/ (Inc|Ltd)\.?$/i, '');
const designs = new Map();
// biz: {id, name, kind, t: osm tags, trade}; bid = building id
export function design(biz, bid) {
  const key = biz.name + '|' + (biz.id ?? '') + '|' + bid; let D = designs.get(key); if (D) return D; const s = seedOf(biz.name), S = STYLE[biz.kind] || STYLE.office, V = SEEN[bid] || {}, h = k => h01(s, k), pick = (a, k) => a[Math.floor(h(k) * a.length)], t = biz.t || {};
  let name = clean(biz.name), sub = ''; const fr = t['name:fr'], en = t['name:en'];
  if (/ · /.test(name)) { const p = name.split(' · '); if (name.length > 17) { name = p[0]; sub = p.slice(1).join(' · '); } } else if (fr && clean(fr) !== name) sub = clean(fr); else if (en && clean(en) !== name) sub = clean(en); else if (/^(.{4,}?)\s+(Family Restaurant|Dinner Theatre|Gastropub|Seafood Bar|Lobster Bar|Wine & Martinis|Law Office|Community Policing)$/i.test(name)) { sub = RegExp.$2.toUpperCase(); name = RegExp.$1; }
  else if (!biz.trade && !t.brand && h(5) < .62) { const c = (t.cuisine || '').split(';').map(q => CUISINE[q]).find(Boolean); sub = c || pick(S.s, 6); const w = sub.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').split(' '), n = name.toLowerCase().normalize('NFD'); if (w.some(q => q.length > 2 && n.includes(q))) sub = ''; }
  const f = V.f || pick(S.f, 1), c = V.c || pick(S.c, 3); D = { key, s, f, t: V.t || pick(S.t, 2), bg: c[0], fg: V.fg || c[1], free: !V.c, name: CAPS[f] ? name.toUpperCase() : name, sub, border: Math.floor(h(4) * 4), blade: V.blade || pick(['rect', 'round', 'rect', 'shield'], 7), art: ART.get(String(biz.id)) || ART.get(String(bid)) || null }; if (biz.kind === 'bank' && !V.t && bid) D.t = 'channel';
  D.ratio = D.art ? D.art.width / D.art.height : lineW(D.name, f) / (sub ? 1 : .98); D.subR = sub ? lineW(sub, 'narrow') : 0; designs.set(key, D); return D;
}
let mg = null; const cap = f => CAPS[f] ? 1 : 1.16; // room for descenders
export function lineW(t, f) { mg ||= document.createElement('canvas').getContext('2d'); mg.font = `100px ${face(f)}`; try { mg.letterSpacing = CAPS[f] ? '4px' : '0px'; } catch { } return mg.measureText(t).width / 100 * SIZE[f]; } // width of a line whose capitals are about .72 high per 1 em

// size of the lettering block for a sign area W x H metres: {w, h, em, sub}
export function fit(D, W, H) { if (D.art) { const h = Math.min(H, W / D.ratio); return { w: h * D.ratio, h }; } const k = D.sub ? .60 : .80; let em = H * k / (.78 * cap(D.f)); em = Math.min(em, W * .97 / D.ratio); let se = D.sub ? Math.min(em * .36, W * .97 / D.subR) : 0; if (se && se < .085) se = 0; const w = Math.max(D.ratio * em, se * D.subR) + em * .12, h = em * .80 * cap(D.f) + (se ? se * 1.25 : 0) + em * .06; return { w, h, em, se }; }
// paint the lettering into w x h pixels (F = fit() in metres). mode: face, soft (blurred white silhouette for shadow or halo), wash (face with board)
export function draw(g, w, h, D, F, mode = 'face') {
  const k = h / F.h; if (D.art) { if (mode === 'face') g.drawImage(D.art, 0, 0, w, h); return; } const em = F.em * k * SIZE[D.f], y = F.em * k * .80 * cap(D.f) * (cap(D.f) > 1 ? .47 : .53) + F.em * k * .03, soft = mode === 'soft';
  g.save(); if (soft) { try { g.filter = `blur(${Math.max(1, h * .055)}px)`; } catch { } } g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.font = `${em}px ${face(D.f)}`; try { g.letterSpacing = CAPS[D.f] ? `${em * .04}px` : '0px'; } catch { }
  const base = y + em * (D.f === 'script' ? .26 : .355), fill = soft ? '#fff' : D.fg; if (D.f === 'round' || D.f === 'script') { g.strokeStyle = fill; g.lineWidth = em * (D.f === 'script' ? .035 : .03); g.strokeText(D.name, w / 2, base); }
  if (D.t === 'gild' && !soft) { g.strokeStyle = 'rgba(20,12,4,.75)'; g.lineWidth = em * .085; g.strokeText(D.name, w / 2 + em * .012, base + em * .02); const r = g.createLinearGradient(0, base - em * .75, 0, base + em * .1); r.addColorStop(0, '#fff3cf'); r.addColorStop(.42, D.fg); r.addColorStop(.55, '#a87b32'); r.addColorStop(1, '#f2d995'); g.fillStyle = r; } else g.fillStyle = fill;
  g.fillText(D.name, w / 2, base); if (D.f === 'stencil') { g.globalCompositeOperation = 'destination-out'; const n = Math.round(w / (em * .47)); for (let i = 0; i < n; i++) g.fillRect((i + .5) * w / n - em * .018, base - em, em * .036, em * 1.2); g.globalCompositeOperation = 'source-over'; }
  if (F.se) { try { g.letterSpacing = `${F.se * k * .06}px`; } catch { } g.font = `${F.se * k * SIZE.narrow}px ${face('narrow')}`; g.fillStyle = fill; g.fillText(D.sub, w / 2, h - F.se * k * .26); } g.restore();
}
const mix = (c, k) => { const n = parseInt(c.slice(1), 16), a = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k)))); return (a[0] << 16) | (a[1] << 8) | a[2]; };
const lum = c => { const n = parseInt(c.slice(1), 16); return (((n >> 16) & 255) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255; };

/* Build one sign on a wall. bx(u0,u1,v0,v1,d0,d1) writes a box in the current B.mat colour, u along the wall, v up, d out.
   put({u, v, d, w, h, mode, tint, glow}) lays a printed quad. on = wall colour behind the letters (css), sun = {u, v}: shadow slope or null in the shade. */
export function hang(B, bx, put, D, F, u, v, d, on, sun, L) {
  const w = F.w, h = F.h, dark = on ? lum(on) < .45 : true, q = (dd, mode, tint = [1, 1, 1], glow = 0, du = 0, dv = 0, g = 1) => put({ u: u + du, v: v + dv, d: d + dd, w: w * g, h: h * g, mode, tint, glow });
  const shade = (dep, a = .62) => q(.004, 'soft', [0, 0, 0], 0, sun ? Math.max(-.16, Math.min(.16, sun.u * dep)) : 0, sun ? Math.max(-.2, -sun.v * dep) : -.02), stack = (d0, d1, n, c) => { for (let i = 0; i < n; i++) q(d0 + (d1 - d0) * i / n, 'face', [c, c, c]); };
  if (D.art) { B.mat(L.METAL, 0x8d9295); bx(u - w / 2 - .04, u + w / 2 + .04, v - h / 2 - .04, v + h / 2 + .04, d, d + .07); q(.076, 'face', [1, 1, 1], .1); return; }
  const pw = Math.min(.28, h * .5), W2 = w / 2 + pw, H2 = h / 2 + Math.min(.09, h * .16), board = (c, d1) => { B.mat(0, parseInt(c.slice(1), 16)); bx(u - W2, u + W2, v - H2, v + H2, d, d + d1); }, rim = (c, t, d0, d1, inn = 0, m = 0) => { B.mat(m, c); const a = W2 - inn, b = H2 - inn; bx(u - a, u + a, v + b - t, v + b, d + d0, d + d1); bx(u - a, u + a, v - b, v - b + t, d + d0, d + d1); bx(u - a, u - a + t, v - b + t, v + b - t, d + d0, d + d1); bx(u + a - t, u + a, v - b + t, v + b - t, d + d0, d + d1); };
  if (D.t === 'channel') { if (!D.free) board(D.bg, .025); const o = D.free ? 0 : .025; d += o; if (h01(D.s, 9) < .4) { B.mat(0, on ? mix(on, .8) : 0x33363a); bx(u - w / 2 + .05, u + w / 2 - .05, v - h * .12, v + h * .1, d, d + .03); } shade(.11); stack(.035, .095, 6, .34); q(.098, 'face', [1, 1, 1], .22); } // raised letters with returns
  else if (D.t === 'halo') { q(.006, 'soft', [1, .84, .58], 1.1, 0, 0, 1.02); stack(.045, .085, 5, .28); q(.088, 'face', dark ? [1, 1, 1] : [.9, .9, .9], .06); }
  else if (D.t === 'box') { board(D.bg, .15); rim(0x9ea3a6, .035, .148, .172, 0, L.METAL); q(.154, 'face', [1, 1, 1], .34); }
  else if (D.t === 'gild') { board(D.bg, .045); rim(0x8c6a34, .018, .044, .056, .035); rim(mix(D.bg, 1.5), .03, .03, .07); shade(.07); stack(.048, .07, 3, .42); q(.072, 'face', [1, 1, 1], .07); }
  else { board(D.bg, .035); if (D.border) rim(D.border === 1 ? parseInt(D.fg.slice(1), 16) : mix(D.bg, D.border === 2 ? .6 : 1.35), D.border === 1 ? .014 : .028, .03, D.border === 1 ? .04 : .06, D.border === 1 ? .03 : 0); q(.041, 'face'); }
}
// how much room the hardware needs round the lettering
export const pad = (D, h) => D.t === 'channel' && D.free || D.t === 'halo' || D.art ? [.1, .02] : [Math.min(.28, h * .5) * 2, Math.min(.18, h * .32)];
