// Outline of the Chateau Moncton hotel's terrace and low wing (missing on the map) and the trees along its street wall; measured on the City's aerial photo of 2026.
const O = [915, -460];
export const UX = .9263, UZ = -.3766, D = 16.4, LEN = 78.9; // u runs east along the river wall, d inland from it
export const cp = (u, d) => [O[0] + u * UX + d * UZ, O[1] + u * UZ - d * UX];
export const flat = q => q.flatMap(p => cp(...p));
export const TERRACE = [[0, 0], [5.7, -9], [22.9, -9.7], [22.9, 0]], WING = [[74.3, 0], [74.6, -7.7], [84.4, -7.7], [84.4, 8.8], [81.7, 8.8], [81.7, 2.2], [78.7, 2.2], [78.6, 0]];
export const CHATEAU_NEW = [{ id: 9750020, p: flat(TERRACE) }, { id: 9750021, p: flat(WING) }], CHATEAU_TREES = [[77, 18.6], [66.1, 18.5], [54.4, 18.5], [31, 18.5], [19, 18.5]].map(p => cp(...p));
// low white sign walls on the lawn at the street corner: points and height of each piece
export const SIGN_WALLS = [[[[914, -495.6], [917.6, -492.9], [918.7, -492.3], [919.8, -492]], [.9, 1.15, 1.5]], [[[901, -487.2], [899.6, -485.4], [898.9, -483.2], [899.2, -481]], [1.5, 1.1, .8]]];
export const UNDERCROFT = flat([[11.4, 16], [11.4, 21.6], [-6.4, 21.6], [-6.4, 4.6], [0, 4.6], [4.9, 6]]);
