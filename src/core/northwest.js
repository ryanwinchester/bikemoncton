// The water tower beside the Northwest Trail and the grounds of Northrop Frye School: what the map lacks.
export const TOWER = [-7028, -3086];
const CLEAR = [-7038, -3052, -7088, -3102, -7046, -3131, -7027, -3118, -7012, -3103, -7012, -3066, -7020, -3052]; // mown clearing, out to the trail and the side path
const FENCE = [-7043, -3065, -7077, -3101, -7046, -3121, -7031, -3111, -7017, -3098, -7016, -3074, -7026, -3063, -7043, -3065];
const SCHOOL = [-8436, -3992, -8240, -3992, -8232, -3960, -8226, -3912, -8240, -3866, -8436, -3866];
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
export function fixNorthwest(d) {
  const m = d.meta, lm = m.landcover, C = lm.classes, G = d.landcoverGrid;
  const mow = (p, from) => { const X = p.filter((_, i) => !(i & 1)), Z = p.filter((_, i) => i & 1), at = (v, o) => Math.floor((v - o) / lm.step);
    for (let j = at(Math.min(...Z), m.z0); j <= at(Math.max(...Z), m.z0); j++) for (let i = at(Math.min(...X), m.x0); i <= at(Math.max(...X), m.x0); i++) { const k = j * lm.nx + i; if (from.includes(G[k]) && inside(p, m.x0 + (i + .5) * lm.step, m.z0 + (j + .5) * lm.step)) G[k] = C.pitch; } }; // 'pitch' = mown grass that nothing grows on
  mow(CLEAR, [C.wood, C.open, C.scrub, C.residential, C.park]); mow(SCHOOL, [C.open, C.scrub, C.park]);
  mow([-6472, -2872, -6452, -2895, -6372, -2873, -6352, -2873, -6352, -2862, -6400, -2850, -6440, -2806, -6462, -2782], [C.open, C.scrub, C.park]); // Evergreen Park School's lawn
  mow([-7470, -3128, -7476, -3084, -7450, -3060, -7440, -2970, -7280, -2990, -7240, -3080, -7240, -3160, -7300, -3124, -7400, -3110], [C.open, C.scrub, C.park]); // Maplehurst Middle School
  mow([-8357, -4376, -8308, -4391, -8286, -4386, -8280, -4392, -8298, -4442, -8326, -4444, -8344, -4418, -8366, -4400], [C.open, C.scrub, C.park, C.wood]); // Kingswood Academy
  d.lines.push({ id: 9100002, p: [-6470, -2766, -6458, -2777, -6442, -2797, -6440, -2802], t: { barrier: 'fence', fence_type: 'chain_link', height: '1.4' } });
  mow([-181, -755, -152, -763, -92, -760, -92, -768, -151, -772, -160, -793, -167, -826, -175, -800], [C.open, C.scrub, C.park, C.residential]); // open lawn of the old Moncton High School
  mow([-652, -864, -620, -858, -613, -872, -606, -868, -600, -846, -616, -836, -634, -834, -650, -840], [C.open, C.scrub, C.park, C.residential]); // the front lawn of Mary's Home
  d.points.push({ id: 9100200, x: -162.5, z: -781, t: { natural: 'tree' } });
  d.lines.push({ id: 9100001, p: FENCE, t: { barrier: 'fence', fence_type: 'chain_link', height: '1.8' } });
  // young staked trees along the school's drive and frontage
  [[-8322, -3908], [-8336, -3907.5], [-8306, -3908], [-8368, -3906.5], [-8384, -3906.5], [-8400, -3906.5], [-8252, -3903], [-8247, -3935], [-8252, -3957], [-8259, -3978], [-8240, -3882], [-8262, -3884], [-8309, -3884], [-8322, -3883], [-6417, -2838], [-6421, -2834], [-6415, -2832], [-6434, -2868], [-6449, -2890], [-6441, -2888]].forEach(([x, z], i) => d.points.push({ id: 9100100 + i, x, z, t: { natural: 'tree' } }));
}
