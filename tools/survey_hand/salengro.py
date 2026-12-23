"""Hand readings of docs/survey/salengro.json. The west half (Amiens Drive to about x -7110) and 46, 121 are known; the east leg was never seen: the loop below gives each a plausible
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
# ---- the west half, seen in street photographs, matched house by house
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import amiens as A
_road = A.ROAD; _dr = dict(A.DRIVES); A.ROAD = next(r for r in json.load(open(A.ROOT + '/public/data/roads.json')) if r.get('name') == 'Salengro Crescent')['p']; A.DRIVES.clear()
one, two, base, F = A.one, A.two, A.base, A.Frame
STREET = {
# north side, going east from Amiens Drive
672584693: base('8c7a5d', '463e38', sty='bung', f=1, end=2, rs=.5, lift=1, porch='portico', bs='8c7a5d', wd=2, win=4),
672585003: two(672585003, 'a1967f', '463e38', (-1.4, 7.6, 14.2, 25.8), (-10.2, -1, 13.7, 24.3), doors=1, nc=3, dc=0, wu=2, rs=.95, grise=3.4, gend=1, gb=[(3.4, 7.4, 4.2, 'v')]),
672585643: two(672585643, 'aaa69d', '4b443e', (.1, 6.1, 16.6, 28.5), (-7, .4, 13.9, 23.6), doors=1, end=1, nc=3, dc=1, wu=1, rs=.6, grise=2.6, gend=1, gb=[(4, 4, 3, 'w')]),
672584851: two(672584851, '57524c', '47423f', (-3.5, 7.4, 14.6, 25.4), (-10.3, -3.4, 15.2, 23.7), doors=1, end=1, nc=3, dc=0, wu=2, rs=.62, gdc='2a2826', gb=[(5, 4.8, 3, 'v')]),
672585250: one(672585250, '8d8980', '4a3f37', (5.9, 13.4), (-1.2, 18.2), [(5.9, 13.4, 7.9, 3.7, 'v'), (-1.2, 18.2, 4.4, 2.3, 'w'), (-6.6, 19.4, 3.6, 1.8, 'w')], rs=.5, gdc='d8d0bd', shut=0, xg=0),
672585704: one(672585704, '4b413a', '35322f', (1.9, 15.9), (-3.6, 18.7), [(1.9, 15.9, 8.2, 3.4, 'v')], rs=.5, end=2, gst='6d6257', wd=2),
672585432: one(672585432, 'ddd5c3', '37342f', (5.5, 15.7), (-2.4, 20.3), [(5.5, 15.7, 7.8, 3.3, 'v'), (.2, 19.5, 2.8, 1.8, 0), (-6, 20, 5, 2.4, 'w')], rs=.52, gdc='242325', gst='ddd5c3', wd=2),
672585688: two(672585688, '8b8984', '46403b', (-6.1, 4.7, 17.6, 28.2), (2.1, 8.8, 16.9, 27.8), doors=2, gdc='3a3531', nc=3, dc=1, wu=3, rs=.66, gb=[(-4, 3.6, 2.7, 'v'), (-.4, 3.4, 2.6, 'w'), (3.2, 2.4, 1.8, 'w')], grise=2.8, gend=1),
672585949: one(672585949, '7e8263', '463d36', (4.6, 15.6), (-1, 18), [(4.6, 15.6, 7, 3.5, 'v'), (-1, 18, 3.2, 2.1, 0), (-5.6, 18, 5.2, 3, 'w')], rs=.56, gdc='3b352f', wd=2),
# south side, going east from Amiens Drive
672585903: two(672585903, '877b6b', '4b3e38', (-6.2, 6.6, 20.6, 31), (-9, -.2, 16.8, 25), doors=2, gdc='332c28', nc=4, dc=2, wu=2, rs=.5, gb=[(4.4, 4, 2.2, 'v')]),
672584376: two(672584376, '263330', '403a36', (-6, 2.9, 17.7, 29.5), (2.6, 9.6, 21.4, 29.4), doors=1, nc=3, dc=2, wu=2, wd=2, rs=.5, gb=[(-3.3, 4.4, 2.4, 'w')]),
672584988: base('7f806f', '4a423c', sty='new2', f=2, end=2, rs=.56, lift=.8, porch='full', pl=dict(s=-1, d=1.9, w=1.9, l=4), poly=F(672584988).poly((-6, 22.6), (-6, 34.3), (5.6, 34.3), (5.6, 29.8), (7.8, 29.8), (7.8, 22.6)), fr=F(672584988).at(-1.5, 22.6), ga=F(672584988).at(7.8, 26), gd=2, gb=[[*F(672584988).at(2.6, 22.6), 5, 3.2, 'v']], nc=4, dc=2, fw=3),
672585507: two(672585507, '4c4643', '40383a', (-8.6, 1.2, 17.8, 28.2), (1, 7.8, 19.8, 28), doors=1, end=1, nc=4, dc=1, wu=2, wd=2, rs=.56, cs='a39277', gb=[(-2.2, 3.2, 1.9, 'w'), (-6.4, 3.4, 1.8, 0)]),
672585765: one(672585765, '74747a', '3b3938', (5.4, 18.2), (-.4, 24.8), [(5.4, 18.2, 8.4, 3.9, 'v'), (-7.6, 23, 5, 2.6, 'w')], rs=.56, wd=2),
672585965: two(672585965, '4f4d43', '3a3836', (-6.4, 7.6, 20.4, 30.2), (7.2, 12.5, 20.6, 30.4), doors=1, wrap=1.6, leg=4, nc=3, dc=1, wu=2, wd=2, rs=.66, stone='6b6256', gb=[(-3.4, 4.6, 2.8, 'w'), (4.4, 4.2, 2.9, 'w')]),
672584439: two(672584439, '93826a', '4b4340', (-1.8, 6.6, 17.6, 27.3), (-8.6, -1.6, 17.9, 25), doors=1, end=1, nc=3, dc=0, wu=2, rs=.6, cs='c3ab80', gb=[(4.4, 3.8, 2.2, 'v')]),
672584768: two(672584768, '413f40', '343335', (-1, 9.4, 16.7, 25), (-8.7, -.8, 17.3, 25), doors=1, porch=0, end=1, wu=5, wd=4, nc=5, dc=2, rs=.6, cs='bda985', gend=1, grise=2.8, lift=.7),
672584423: base('8b8171', '3f3c3a', sty='new2', f=2, end=1, rs=.5, lift=.3, H=5.8, porch='hood', ga=F(672584423).at(-7, 17.2), gd=2, gdc='3a342e', stone=0, fr=F(672584423).at(-.9, 16.1), gb=[[*F(672584423).at(4, 17.2), 5.6, 2.5, 0], [*F(672584423).at(-.9, 16.1), 4.2, 1.7, 0], [*F(672584423).at(-6, 17.2), 3.6, 1.8, 0], [*F(672584423).at(-8.8, 17.2), 2.6, 1.2, 0]], fw=4, wu=4),
672584297: base('d9d8d2', '5d5b58', sty='bung', f=1, end=1, rs=.46, lift=1, porch='hood', win=4),
}
STREET[672584768]['porch'] = 'hood'
A.drive(672584423, -7, 17.2, 6.2); _f = F(672584988); A.DRIVES[672584988] = [*_f.at(22, 26), *_f.at(7.9, 26), 6] # the last one opens on Renoir Street
SAL_DRIVES = dict(A.DRIVES); A.ROAD = _road; A.DRIVES.clear(); A.DRIVES.update(_dr)
for s_ in STREET.values():
    for k_ in [k_ for k_, v_ in s_.items() if v_ is None]: del s_[k_]
HAND.update(STREET)
AREA = [dict(name='Salengro Crescent', ids=OUTER + INNER, box=[-7400, -1980, -6930, -1630], big=1, trim='f0efea', win=4, nochim=1, plain=1, gar=.9, drv=1)]

if __name__ == '__main__': # driveways up to the garage doors of the houses in STREET: [house x, z, road end x, z, door x, z, width]
    c_ = lambda i: [round(sum(OSM[i]['p'][k::2]) / (len(OSM[i]['p']) // 2), 1) for k in (0, 1)]
    open(A.ROOT + '/src/core/salengro-drives.js', 'w').write('// Driveways of Salengro Crescent, west half. Written by tools/survey_hand/salengro.py: [house x, z, road end x, z, door x, z, width].\nexport const SALENGRO = [\n' + ',\n'.join('  ' + json.dumps(c_(i) + [round(v, 2) for v in d], separators=(',', ':')) for i, d in SAL_DRIVES.items()) + '];\n')
