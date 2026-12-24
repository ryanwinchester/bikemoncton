// Everything modelled for Coverdale Road, one list for landmarks.js
import { COVERDALE_EAST } from './landmarks-coverdale.js';
import { COVERDALE_SHOPS } from './landmarks-coverdale-shops.js';
import { COVERDALE_MID } from './landmarks-coverdale-mid.js';
import { COVERDALE_WEST } from './landmarks-coverdale-west.js';
// neighbours are drawn together: every entry costs draw calls of its own
const join = (name, L) => ({ name, ids: L.flatMap(l => l.ids), x: Math.round(L.reduce((s, l) => s + l.x, 0) / L.length), z: Math.round(L.reduce((s, l) => s + l.z, 0) / L.length), build: T => { for (const l of L) l.build(T); } });
const [BANK, BANK2, BOB, WILMOT, KWONG] = COVERDALE_EAST, [SUPER, HOME] = COVERDALE_SHOPS;
export const COVERDALE = [join('Houses on the bank', [BANK, BANK2]), join('Old shops of Coverdale Road', [BOB, WILMOT, HOME, KWONG]), SUPER, ...COVERDALE_MID, ...COVERDALE_WEST];
