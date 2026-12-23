"""Hand readings of docs/survey/salengro.json. Seven houses are known; the other houses on the street were never seen: UNSEEN gives each a plausible
look from the street statistics (about 4 in 10 one storey, neutral vinyl, white trim, stone on about half the two-storey fronts), dealt out in street
order so that neighbours differ. It is not a record of what stands there."""
import json, os
OSM = {b['id']: b for b in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/data/buildings.json')))}
def area(p): return abs(sum(p[i] * p[(i + 3) % len(p)] - p[(i + 2) % len(p)] * p[i + 1] for i in range(0, len(p), 2))) / 2
# street order, outer (N/E) side and inner (S/W) side, from the Amiens end; (id, area) with None = surveyed below
OUTER = [672584693, 672585003, 672585643, 672584851, 672585111, 672585250, 672585704, 672585432, 672585688, 672585949, 672584912, 672585171, 672584282, 672584551, 1137238952, 1137239549, 1137239548, 1137239547, 1456804389, 1137239546, 1456804390, 1137239545, 1456804391]
INNER = [672585903, 672584376, 672584988, 672585507, 672585765, 672585965, 672584439, 672584768, 672584423, 672584297, 1456804403, 1456804395, 1456804394, 1456804393, 1456804392, 1456804387, 1456804388, 1137239543]
SEEN = {
672585111: dict(sty='bung', f=1, end=1, rs=.42, c='b8ab93', rc='4b4a49', bs='8d8172', lift=1.3, porch='portico', xg=3, win=2, shut='3b3c40', gdc='3b3c40', stone=0, low=dict(s=-1, w=6.05, drop=1.2, gab=1), dbl=1, dc=0,
    poly=[-7294.2, -1949.3, -7291.3, -1939.3, -7285.5, -1941.0, -7271.7, -1945.2, -7274.4, -1954.8]),
672585250: dict(sty='bung', f=1, end=1, rs=.4, win=4, stone=0, xg=0, porch='hood', shut=0),
672584851: dict(sty='new2', end=2, rs=.6, win=4, stone=0, xg=0, shut=0),
672585643: dict(sty='new2', end=1, rs=.55, stone=0, shut=0),
672585507: dict(sty='bung', f=1, end=2, rs=.42, stone=0, xg=0, shut=0),
672584439: dict(sty='new2', c='a39e92', rc='3f3e40', dbl=1, gar=5.6, porch='part', shut=0),
1456804390: dict(sty='new2', c='c9c3b4', rc='4a4644', dbl=1, gar=5.6, stone=0, shut=0),
}
COL = ['c4baa6', '8f9294', 'dcdad2', 'a59b8b', '6b6a69', 'cfc6b0', 'b0b2b0', '4f4e4d', 'bdb09a', '9a978f', 'e2dfd6', '7d7a74']
ODD = {9: '5c6a74', 25: '6f4038'} # a muted blue-grey and a dark red among the neutrals
ROOF = ['3f3e40', '4b4846', '5f564e', '3a3a3c', '6a5e54']
STONE = ['8a857d', '77726b', '8d8172']
HAND = dict(SEEN); n = 0
for side, shift in ((OUTER, 0), (INNER, 5)):
    ones = 0
    for k, i in enumerate(side):
        if i in SEEN: ones += SEEN[i]['sty'] == 'bung'; n += 1; continue
        a = area(OSM[i]['p']); h = (i // 7) % 97; one = ones < .4 * (k + 1) - .25 and a > 150; ones += one
        s = dict(house=1, f=1 if one else 2, sty='bung' if one else 'new2', m='vinyl', c=ODD.get(n) or COL[(k * 5 + shift) % 12], t='f0efea', rc=ROOF[(k * 2 + shift) % 5], win=4 if h % 3 else 1, shut='3a3b3e' if h % 6 == 1 else 0, end=2 if h % 5 < 2 else 1, xg=(h + k) % 3, porch=('hood', 'part', 'full', 'part')[(k + shift) % 4])
        s['rs'] = (.36 + h % 4 * .03) if one else (.52 + h % 5 * .04); s['stone'] = STONE[k % 3] if (k + shift) % (4 if one else 2) == 0 else 0
        HAND[i] = s; n += 1
AREA = [dict(name='Salengro Crescent', ids=OUTER + INNER, box=[-7400, -1980, -6930, -1630], big=1, trim='f0efea', win=4, nochim=1, plain=1, gar=.9, drv=1)]
