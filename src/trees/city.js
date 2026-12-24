// The City of Moncton's own trees (open data, layer "Trees"; made by tools/city-trees.py): the right kind and size where the City keeps a record.
// What it does not list says nothing: no other tree is removed for its sake except those standing on the same spot.
const SP = ['norway', 'crimson', 'sugar', 'redmaple', 'silver', 'elm', 'linden', 'birch', 'ash', 'oak', 'crab', 'young', 'aspen', 'bluespruce', 'whitespruce', 'redspruce', 'fir', 'pine', 'tamarack', 'cedar', 'yew'], X0 = -10240, Z0 = -8960, NONE = [];
export function createCity(buf, chunk, own = () => false) { // own: places planted tree by tree from photographs keep their planting
  const by = new Map(); if (buf) { const v = new DataView(buf); for (let i = 0; i + 6 <= buf.byteLength; i += 6) { const x = v.getUint16(i, true) / 4 + X0, z = v.getUint16(i + 2, true) / 4 + Z0, k = Math.floor(x / chunk) + ',' + Math.floor(z / chunk); if (own(x, z)) continue; let l = by.get(k); if (!l) by.set(k, l = []); l.push([x, z, SP[v.getUint8(i + 4)], v.getUint8(i + 5) / 4]); } }
  // City trees within d metres of a place (stops counting at max)
  const count = (x, z, d, max = 1) => { let n = 0; for (let a = Math.floor((x - d) / chunk); a <= Math.floor((x + d) / chunk); a++) for (let b = Math.floor((z - d) / chunk); b <= Math.floor((z + d) / chunk); b++) for (const t of by.get(a + ',' + b) || NONE) if ((t[0] - x) ** 2 + (t[1] - z) ** 2 < d * d && ++n >= max) return n; return n; };
  return { at: (a, b) => by.get(a + ',' + b) || NONE, count };
}
