"""Hand readings of docs/survey/amiens.json (dark and blue siding a little greyer than read off the photos: the game's sky light adds blue again), and a plausible look for the houses nobody has photographed (UNSEEN: from the street statistics, dealt out by
hand in street order so that neighbours differ; not a record of what stands there). Everything is placed in each house's own frame seen from the street:
u = metres to the right along the front, v = metres back from the road's middle. Run on its own it writes the driveways to src/core/amiens-drives.js."""
import json, math, os, random
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
OSM = {b['id']: b for b in json.load(open(ROOT + '/public/data/buildings.json'))}
ROAD = next(r for r in json.load(open(ROOT + '/public/data/roads.json')) if r.get('name') == 'Amiens Drive')['p']
class Frame:
    def __init__(s, i):
        p = OSM[i]['p']; n = len(p) // 2; cx, cz = sum(p[::2]) / n, sum(p[1::2]) / n; b = None
        for k in range(0, len(ROAD) - 2, 2):
            ax, az, ex, ez = ROAD[k:k + 4]; ux, uz = ex - ax, ez - az; t = max(0, min(1, ((cx - ax) * ux + (cz - az) * uz) / (ux * ux + uz * uz))); q = (math.hypot(ax + ux * t - cx, az + uz * t - cz), ax + ux * t, az + uz * t)
            if b is None or q < b: b = q
        d, s.x, s.z = b; nx, nz = (s.x - cx) / d, (s.z - cz) / d; r = (0, nz, -nx)
        for k in range(0, len(p), 2): # the frame turns with the house's own longest front wall
            j = (k + 2) % len(p); ex, ez = p[j] - p[k], p[j + 1] - p[k + 1]; l = math.hypot(ex, ez) or 1; c = (ex * nz - ez * nx) / l
            if abs(c) > .9 and l > r[0]: r = (l, ex / l * (1 if c > 0 else -1), ez / l * (1 if c > 0 else -1))
        s.rx, s.rz = r[1:]; s.nx, s.nz = -s.rz, s.rx
    def at(s, u, v): return [round(s.x + s.rx * u - s.nx * v, 2), round(s.z + s.rz * u - s.nz * v, 2)]
    def poly(s, *uv): return [c for q in uv for c in s.at(*q)]
HW = 4.2 # half the road's mapped width
DRIVES = {}
def drive(i, u, v, w=5.4, v0=None): f = Frame(i); DRIVES[i] = [*f.at(u, HW - 1 if v0 is None else v0), *f.at(u, v - .08), w]
W, S1, S2, S3 = 'f0efea', '8f887c', '7a6a5c', '7b6f62' # white trim; ledge stones
def base(c, rc, **k): return {**dict(house=1, m='vinyl', c=c, t=W, rc=rc, win=4, chim=0, shut=0, stone=0, xg=0, low=0, brickf=0, fw=1), **k}
# two storeys: main block mb = (u0, u1, v0, v1), garage wing gw = (u0, u1, v0, v1); the porch runs from the garage to the far corner and turns it when wrap is set
def two(i, c, rc, mb, gw, wrap=0, doors=2, drw=None, porch=1, conc=0, **k):
    f = Frame(i); left = gw[0] < mb[0] + .5; s = 1 if left else -1; w = gw[1] - gw[0]; o = dict(porch='full', sty='new2', f=2, end=2, rs=.52, lift=.5, eave=.4); o.update(k)
    gu = (gw[0] + gw[1]) / 2; r = base(c, rc, poly=f.poly((mb[0], mb[2]), (mb[0], mb[3]), (mb[1], mb[3]), (mb[1], mb[2])), fr=f.at((mb[0] + mb[1]) / 2, mb[2]), wg=[*f.at(gu, (gw[2] + gw[3]) / 2), round(w / 2, 2), round((gw[3] - gw[2]) / 2, 2), o.pop('gend', 2), o.pop('grise', 1.5), doors], **o)
    if porch: r['pl'] = dict(s=s if wrap else 0, d=round(mb[2] - gw[2], 2) if mb[2] - gw[2] > 1.3 else 1.8, w=wrap or 0, l=o.get('leg', 4))
    r.pop('leg', None)
    if 'gb' in r: r['gb'] = [[*f.at(u, mb[2]), *q] for u, *q in r['gb']]
    drive(i, gu, gw[2], drw or (w - .6 if doors == 2 else 5.4)); return r
# one storey on its own outline: garage centred on ga = (u, v), front door wall at fr = (u, v), gables gb = [(u, v, width, height, face)]
def one(i, c, rc, ga, fr, gb, gd=1, drw=5.4, end=1, uv=None, wide=1, **k):
    f = Frame(i); o = dict(sty='bung', f=1, end=end, rs=.45, lift=.45, porch='hood', eave=.4); o.update(k)
    if 'gx' in o: o['gx'] = [f.at(*q) for q in o['gx']]
    r = base(c, rc, gd=gd, fr=f.at(*fr), gb=[[*f.at(u, v), *q] for u, v, *q in gb], **o)
    if uv: r['poly'] = f.poly(*uv)
    if ga: r['ga'] = f.at(*ga); drive(i, *ga, drw)
    return r
HAND = {
# ---- the nine that make the street
673257377: two(673257377, '504d4b', '4a494a', (-8, 3.4, 22.8, 34.2), (-12, -5.7, 20.9, 28.9), wrap=1.65, leg=4.2, gst=S1, drw=6.6, nc=3, dc=1, wu=3, wd=3, gb=[(-2.3, 3, 1.5, 0, '5a5b60')]),
673257379: two(673257379, '857a68', '6a6058', (-4.1, 8, 23, 33.6), (5, 11.3, 21.1, 30.5), wrap=1.55, leg=4.2, gst=S2, gdc='3b3330', drw=6.4, nc=3, dc=1, wu=3, wd=3, gb=[(1.95, 2.7, 1.25, 0, '8c8375')]),
673257383: two(673257383, '7b7f6c', 'a3805f', (-8.6, 3, 20.6, 31.6), (2.6, 10.6, 20.2, 30.2), doors=1, porch=0, sty='bung', f=1, end=1, rs=.44, lift=1.35, gend=1, grise=2.3, bs='7b7f6c', nc=3, dc=2, wd=3, gb=[(-5.4, 5.4, 2.5, 'v')]),
673257395: one(673257395, '4a4c50', '6d6f72', (-4.1, 21.6), (2, 24.4), [(-4.1, 21.6, 6.8, 2.9, 'v'), (6.2, 23.5, 4.9, 2.3, 'v')], rs=.46, nc=1, fw=0, dc=0,
    uv=[(-7.6, 21.6), (-.6, 21.6), (-.6, 24.4), (3.7, 24.4), (3.7, 23.5), (8.7, 23.5), (8.7, 35.4), (-7.6, 35.4)]),
673257392: (base('4b5152', '464648', sty='bung', f=1, end=2, rs=.46, lift=.45, porch='portico', eave=.45, win=5, stone='8a7f72', sa=1, t='3a3f42')),
1137239541: two(1137239541, 'b3a694', '48484c', (-3.4, 8.8, 21.4, 33.3), (-7.9, -1.6, 20.6, 30.2), doors=1, porch=0, wrap=0, t='2f2f31', win=5, m='smooth', gdc='4b4744', rs=.4, eave=.65, grise=1.2),
673257397: one(673257397, '3a3a3b', '525355', (-4.8, 18.75), (3, 21.6), [(-4.8, 18.7, 5.8, 2.6, 'w'), (3, 21.6, 3.2, 1.7, 0), (9.6, 20.4, 5.6, 2.6, 'w')], gd=2, gst='5b5651', cs='b5a890', rs=.62, wd=3,
    uv=[(-7.7, 18.7), (-1.9, 18.7), (-1.9, 21.6), (6.6, 21.6), (6.6, 20.4), (12.7, 20.4), (12.7, 35.3), (-7.7, 35.3)]),
673257386: one(673257386, 'd3c3a3', '80766c', (7.4, 18.1), (-1, 17.4), [(7.4, 18.1, 5.8, 2.3, 'v'), (-5.6, 17.4, 4.6, 1.9, 0)], rs=.44, wd=3),
672585126: two(672585126, '8f8872', '525357', (-6, 8.6, 21.2, 31.6), (-10.8, -4.6, 19.4, 28.6), doors=2, gst=S3, leg=0, nc=4, dc=1, wu=2, wd=3, gb=[(-.6, 2.8, 1.2, 0, '98917c')]),
# ---- the others with a record
673257382: one(673257382, 'cbc8c2', '56585c', (-6.3, 16.8), (2.2, 21.9), [(-6.3, 16.8, 6.4, 2.4, 'v'), (6.5, 21.3, 4.6, 2, 'w')], end=2, gst=S1),
673257404: one(673257404, '92959a', '7b746c', (-5.4, 16.1), (1.2, 20.2), [(-5.4, 16.1, 6.6, 2.5, 'v')], rs=.44),
673257390: one(673257390, '464a50', '464548', (7.8, 18.1), (-3, 19.2), [(-5.4, 19.2, 5, 2, 'w')], end=2, gst=S1),
672584865: two(672584865, '605f5e', '5c5d60', (-6, 7.6, 20.8, 30.6), (-10.2, -4, 19, 28.8), gst=S1, nc=4, dc=1),
1137238953: one(1137238953, 'aeafb0', '4d4d52', (4.6, 20), (-1.6, 18.8), [(-1.6, 18.8, 4, 1.6, 0)], end=2, rs=.5, drw=5.4),
672584249: one(672584249, '43474c', '303033', (4.5, 18.75), (-1.5, 25.5), [(4.5, 18.7, 7.4, 2.9, 'v'), (-6.7, 25, 6.2, 2.5, 'v')], gx=[(-6.7, 24.9)], rs=.5),
672584978: one(672584978, '8c8b85', '6b5a52', (-5.6, 16.75), (-.9, 19.9), [(-5.6, 16.8, 5.8, 3.1, 'w'), (2.7, 19.1, 4.4, 1.8, 0)], gx=[(2.9, 19.05)], rs=.5, lift=1.1,
    uv=[(-8.8, 16.8), (-2.5, 16.8), (-2.5, 20), (.7, 20), (.7, 19.1), (4.9, 19.1), (4.9, 32.8), (-7.2, 32.8), (-7.2, 24.4), (-8.8, 24.4)]),
672585540: one(672585540, '878e96', '4c4d50', (-5.9, 18), (2.4, 18.3), [(2.4, 17.8, 3, 1.5, 'w')], rs=.42, lift=1.2, bs='8d8a80', uv=[(-9, 18), (-2.9, 18), (-2.9, 18.6), (5.3, 18.6), (5.3, 28.4), (-9, 28.4)]),
}
HAND[673257383]['porch'] = HAND[1137239541]['porch'] = 'hood'
def belay(): # 673257392 turns its front to Belay Street: gables, stone and the garage at the far end look south-east
    i = 673257392; f = Frame(i); h = HAND[i]; h['front'] = 'E'; h['gb'] = [[*f.at(11.4, v), w, t, k] for v, w, t, k in ((39.9, 6, 2.6, 'v'), (31.5, 4.4, 2.2, 'w'), (21.4, 4.6, 2.4, 'w'))]; h['dc'] = 0; h['ga'] = f.at(11.4, 40)
    DRIVES[i] = [*f.at(11.4 + 14.6, 40), *f.at(11.45, 40), 5.4]
belay()
# ---- never seen, from the Ryan end to Belay Street
CH, NB, SL, GR, BG, TP, KH, CR, BE, SG, LG, RD, BR, YT = '504d4b', '3a3a3b', '4e5154', '8e8c86', '878d93', '857a68', '8f8872', 'd3c3a3', 'c4b799', '7b7f6c', 'cbc8c2', '653332', '5d4a3e', 'b59a6c'
R1, R2, R3, R4 = '46454a', '3b3b3e', '6a6058', 'a08262'
UNSEEN = {
672584636: base(TP, R3, sty='bung', f=1, end=1, rs=.42, porch='hood', stone=S3, xg=2), # turns its front to Delpech Court
672584965: base(GR, R1, sty='bung', f=1, end=1, rs=.46, porch='hood', xg=2), # to Ryan Street
672584881: one(672584881, CR, R3, (3.4, 17.25), (-2.5, 17.3), [(3.4, 17.2, 5.8, 2.3, 'v'), (-3.4, 17.3, 3.6, 1.6, 'w')], rs=.42, gst=S2),
672585402: one(672585402, GR, R1, (6.3, 18.7), (-1, 18.7), [(6.3, 18.7, 5.8, 2.4, 'v'), (-3, 18.7, 4.4, 2, 'w')], rs=.42, gst=S1),
672585240: two(672585240, SL, R1, (-3.4, 6.7, 19.4, 33.3), (-8.2, -2, 17.7, 27.6), gst=S1, nc=3, dc=0, wu=2, rs=.5, gb=[(3.3, 3.6, 1.5, 'v')]),
672585659: one(672585659, BE, R3, (5.3, 20.1), (-1, 23), [(5.3, 20.1, 6.6, 2.5, 'v'), (-5.2, 21.5, 4.4, 2, 'w')], rs=.42, gd=2),
672585142: one(672585142, CH, R2, (5.4, 21.2), (.5, 21.2), [(5.4, 21.2, 5.8, 2.4, 'v'), (-7, 24.9, 5, 2.1, 'w')], rs=.4, gst=S1, gd=2),
672585781: one(672585781, RD, R1, (4.6, 21.25), (-2.4, 23.8), [(4.6, 21.2, 5.8, 2.3, 0), (-6.5, 23.2, 4, 1.7, 'w')], rs=.42),
672585798: two(672585798, TP, R3, (-2.6, 10.4, 19.2, 29.2), (-7.3, -1, 17.6, 27.4), nc=4, dc=1, gst=S2, gdc='3b3330', gb=[(4.5, 3, 1.3, 'v')]),
672584266: two(672584266, LG, R1, (-3.4, 7, 20.9, 32.4), (-7.1, -1, 19.2, 29.6), nc=3, dc=0, doors=1, wu=2, gb=[(5.2, 3.2, 1.4, 'v')]),
672586013: one(672586013, NB, R2, (-6.6, 18.9), (.3, 21.4), [(-5.5, 18.9, 7.4, 2.8, 'v'), (3.9, 22.4, 3.6, 1.6, 'w')], rs=.42, gst=S1, gd=2),
672584535: two(672584535, KH, R1, (-7.6, 3.4, 22.9, 31.4), (.9, 7, 21.2, 29.4), nc=3, dc=1, doors=1, gst=S3),
672584471: one(672584471, BG, R1, (-3.4, 18.35), (3.4, 20.1), [(-3.4, 18.3, 5.8, 2.3, 'v'), (4.6, 20.1, 3.4, 1.6, 0)], rs=.44, lift=1.2, bs='8d8a80'),
672585266: one(672585266, CR, R3, (6.3, 21), (-.6, 27.7), [(6.3, 21, 7, 2.6, 'v')], rs=.42, gst=S2),
672584822: two(672584822, CH, R2, (-7.6, 1.6, 19.8, 28.8), (0, 6.2, 17.9, 27.4), nc=3, dc=1, gst=S1, gb=[(-5.9, 2.9, 1.3, 'v')]),
672585524: one(672585524, SG, R4, (6.4, 22.1), (-2, 20.9), [(6.4, 22.1, 5.2, 2.1, 'v'), (-6, 21.3, 3.4, 1.6, 'w')], rs=.44, lift=1.2, bs='8d8a80'),
672585466: one(672585466, YT, R3, (3.3, 18.7), (-1.6, 18.7), [(1.9, 18.7, 8, 2.9, 'v'), (-9.4, 21.7, 3.8, 1.7, 'w')], rs=.42),
672585919: two(672585919, SL, R1, (-7.2, 3.6, 20.4, 29.5), (1.6, 7.6, 18.9, 28.4), nc=3, dc=1, doors=1, wu=2),
672585723: one(672585723, LG, R1, (3.8, 18.8), (-3, 20), [(3.8, 18.8, 5.8, 2.3, 'v'), (-4.4, 20, 3.6, 1.6, 'w')], rs=.44, lift=1.2, bs='8d8a80'),
672584392: two(672584392, BR, R3, (-4.8, 5, 21.2, 30.6), (3.4, 9.6, 19.4, 29.2), nc=3, dc=1, gst=S3, gb=[(-3.1, 3, 1.3, 'v')]),
672585987: one(672585987, NB, R2, (-5.2, 18), (3.6, 19.8), [(-5.2, 18, 5.8, 2.4, 'v'), (4.6, 19.8, 3.6, 1.7, 'w')], rs=.44, gst=S1),
672584455: one(672584455, GR, R1, (-.7, 18.75), (6.4, 20), [(-.7, 18.7, 7, 2.6, 'v'), (7.6, 20, 4.4, 2, 'w')], rs=.42, gst=S1, gd=2),
672584655: one(672584655, CH, R4, (-6.7, 19.2), (2, 19.2), [(-6.7, 19.2, 5.8, 2.4, 'v'), (5.2, 19.2, 4, 1.9, 'w')], rs=.44, lift=1.2, bs='8d8a80'),
672585386: two(672585386, BG, R1, (-7.5, 3.4, 18.8, 28), (1.2, 7.3, 17, 27), nc=3, dc=1, gst=S1, wu=2),
672584516: one(672584516, KH, R3, (5.3, 18.8), (-2, 18.8), [(5.3, 18.8, 5.8, 2.4, 'v'), (-5.4, 18.8, 4.8, 2.2, 'w'), (-.4, 18.8, 2.6, 1.3, 0)], rs=.42, gst=S2),
672586075: one(672586075, NB, R2, (-7.7, 18), (-1, 18), [(-7.7, 18, 5.8, 2.4, 'v'), (4.8, 18.4, 4.2, 2, 'w')], rs=.42, gst=S1, gd=2),
672584501: two(672584501, BE, R3, (-5.4, 3, 20.8, 32.6), (1.1, 7.2, 19, 29), nc=3, dc=1, gb=[(-3.9, 2.8, 1.3, 'v')], doors=1),
673257385: two(673257385, GR, R1, (-3.6, 9, 21.6, 32), (-6.8, -.8, 19.9, 30), nc=4, dc=2, gst=S1, wu=2),
673257405: one(673257405, CR, R3, (-4.7, 21.2), (3.2, 23.4), [(-4.7, 21.2, 7, 2.6, 'v'), (3.4, 23.1, 4.6, 2, 'w')], rs=.42, gst=S2),
673257378: one(673257378, SL, R2, (-.7, 22.1), (4.6, 23.4), [(-.7, 22.1, 7, 2.6, 'v')], rs=.46, lift=1.2, bs='8d8a80'),
673257391: one(673257391, TP, R4, (-8.6, 22.7), (-2, 22.7), [(-8.6, 22.7, 5.8, 2.4, 'v'), (3, 25.2, 4.4, 2, 'w')], rs=.42, gst=S3),
673257400: base(KH, R1, sty='new2', f=2, end=2, rs=.5, porch='hood', gst=S1, low=None),
}
HAND.update(UNSEEN)
# ---- seen in street photographs, matched house by house from Salengro Crescent to Ryan Street (both sides)
STREET = {
672584655: two(672584655, '45484c', '37383b', (-4.2, 7.4, 21, 31), (-9.7, -3.6, 19.2, 28.2), nc=3, dc=1, doors=1, wu=2, rs=.6, gb=[(1.5, 5.6, 2.9, 'w')], porch=1),
672584455: one(672584455, '84796a', '4a423c', (6.6, 20), (-.4, 18.8), [(-.8, 18.8, 7, 2.6, 'v')], rs=.42, end=2, cs='d3c39f', wd=2, porch='portico'),
672585987: two(672585987, '8d8679', '48413b', (-8.1, .6, 19.2, 29), (.4, 6.6, 19.8, 27.6), nc=3, dc=2, doors=1, end=1, wu=2, rs=.62, gb=[(-3.4, 4.6, 2.6, 'w')]),
672585723: two(672585723, 'a3937a', '4a423b', (-6.6, .8, 20, 30.1), (.3, 6.9, 18.7, 28.4), nc=3, dc=1, doors=1, end=1, wu=2, rs=.62, gb=[(-1.6, 3.2, 2, 'w')]),
672585466: two(672585466, '6d6455', '443c36', (-4.6, 5.6, 20.6, 30.3), (-11.4, -4, 21.7, 30), nc=3, dc=0, doors=2, gdc='1e1f21', wrap=1.6, leg=5, wu=2, rs=.6, gb=[(-2.8, 3.4, 2, 'w'), (3, 3.6, 2, 'v')]),
672584822: two(672584822, '918b80', '4a4440', (-2.1, 6.2, 19.4, 29.6), (-8.4, -1.6, 19.8, 26.8), nc=2, dc=0, doors=1, end=1, gdc='2b2b2d', wu=2, rs=.58, gb=[(4, 3.6, 2, 'w')]),
672584471: one(672584471, '877f71', '4b433d', (-3.4, 18.35), (1.4, 20.1), [(-3.4, 18.3, 6.4, 3, 0), (4.6, 20.1, 4.6, 2.4, 'w')], rs=.56),
672586013: one(672586013, '8a7a58', '4d463f', (-5.5, 18.9), (.3, 21.4), [(-5.5, 18.9, 8, 3.6, 0), (3.9, 22.4, 3.8, 1.8, 'w')], rs=.52, gdc='2a2826'),
672585798: two(672585798, 'a3a19b', '4a4948', (-.8, 10.4, 18.2, 29.2), (-7.4, -.5, 18, 27.7), nc=2, dc=0, doors=1, porch=0, rs=.44, f=1, sty='bung', end=1, lift=1.5, bs='85786a', wd=2, gb=[(4.4, 5, 2.3, 'w', '85786a'), (8.6, 3.4, 1.6, 'v')]),
672585540: (base('958c7d', '48403a', sty='new2', f=2, end=1, rs=.5, lift=.3, H=5.3, porch='hood', ga=Frame(672585540).at(-5.3, 18), gd=1, fr=Frame(672585540).at(-1, 18.7), gb=[[*Frame(672585540).at(-5.3, 18), 7, 3.1, 'w'], [*Frame(672585540).at(2.4, 17.8), 4.6, 2, 'v']], brickf=0, stone='7c6b58', fw=2)),
672584978: one(672584978, 'b38d58', '4b423b', (-5.6, 16.75), (-.9, 19.9), [(-5.6, 16.8, 6.2, 3, 0), (2.7, 19.1, 4.6, 2.3, 'w')], rs=.52, gdc='2d2925', uv=[(-8.8, 16.8), (-2.5, 16.8), (-2.5, 20), (.7, 20), (.7, 19.1), (4.9, 19.1), (4.9, 32.8), (-7.2, 32.8), (-7.2, 24.4), (-8.8, 24.4)]),
672585240: (base('66705f', '4b4541', sty='new2', f=2, end=1, rs=.56, lift=.7, porch='hood', ga=Frame(672585240).at(-5, 18.8), gd=1, fr=Frame(672585240).at(.6, 16.7), gb=[[*Frame(672585240).at(-5.8, 18.8), 2.4, 1.3, 'v'], [*Frame(672585240).at(-2.8, 18.8), 2.4, 1.3, 'v'], [*Frame(672585240).at(.6, 16.7), 4.2, 2.6, 'v']], fw=3)),
672584881: one(672584881, 'a39d91', '46403a', (-2.8, 17.3), (1.4, 17.3), [(-2.8, 17.3, 6.4, 2.6, 'v'), (4, 17.3, 4.4, 2, 'w')], rs=.44, end=2, cs='a39d91', wd=2),
672584392: two(672584392, 'a5a6a6', '48413b', (-4.9, 3.4, 21.1, 30.6), (2.6, 9.6, 19.4, 29.6), nc=2, dc=0, doors=1, end=1, wu=2, rs=.62, gb=[(-2, 4.4, 2.6, 'w')]),
672585919: two(672585919, 'd3b06b', '4b423c', (-7.2, 1.6, 19.5, 29.5), (1.5, 7.6, 21.2, 28.5), nc=3, dc=1, doors=1, end=1, wu=2, rs=.58, gb=[(-5, 3.6, 2, 'w')]),
672585524: one(672585524, '7a2f29', '4a403b', (6.4, 22.1), (-1.6, 20.4), [(6.4, 22.1, 5.4, 2.6, 'v'), (-1.8, 20.2, 4.4, 2.2, 'w'), (-6, 21.3, 3.6, 1.8, 'w')], rs=.52, lift=1.2, bs='6d2a25'),
672585266: one(672585266, '8d897f', '4c4540', (6.3, 21), (.4, 27.7), [(6.3, 21, 7.4, 3.6, 'v')], rs=.52, wd=2),
672584535: two(672584535, '43464e', '4c423c', (-7.7, 1.6, 21.4, 31.4), (1.2, 7, 21.2, 28.4), nc=3, dc=0, doors=1, end=1, gdc='2c2a2a', wu=2, rs=.58, cs='bba985', gb=[(-5.4, 3.2, 2, 'v'), (-.8, 3.6, 2.1, 'w')]),
672584266: one(672584266, '74746f', '4a4542', None, (1.1, 19.1), [(-3.8, 19.9, 6, 3.1, 'v'), (1.1, 19.1, 3, 1.6, 0)], rs=.54, lift=1.1, bs='74746f', wd=2),
672585781: one(672585781, '51473f', '433c37', (3.7, 21.25), (-2.4, 23.8), [(3.7, 21.2, 7.6, 3.4, 0), (-6.5, 23.2, 4.2, 2, 'w')], rs=.5, gd=2, gdc='231f1d', cs='b5a78c'),
672585142: one(672585142, '564a40', '4a423c', (4, 21.2), (-1.8, 23.2), [(4, 21.2, 6, 2.7, 0), (-7, 24.9, 6, 2.8, 'v')], rs=.46, gd=2, gdc='26211e', cs='a18e63', wd=3),
672585659: one(672585659, '4a453f', '453e39', (4.6, 20.1), (-.6, 23), [(4.6, 20.1, 7, 3, 'v'), (-5.2, 21.5, 4.4, 2, 'w')], rs=.46, gd=2, gdc='221f1d', cs='a58f58'),
672585402: one(672585402, '5d564d', '4a433d', (5.8, 18.7), (-1, 18.7), [(5.8, 18.7, 6.4, 3, 0), (-3, 18.7, 4.4, 2.1, 'w')], rs=.46, cs='8a7f6a'),
}
HAND.update(STREET)
for s in HAND.values():
    for k in [k for k, v in s.items() if v is None and k != 'low']: del s[k]
    if s.get('low', 0) is None: del s['low']
# guardrails at the Ryan end, by eye in the survey: one between sidewalk and lawn on the south-east side, a short one at the stream on the other
def along(t, off): # t metres from Ryan Street, off metres to the right going in
    for k in range(0, len(ROAD) - 2, 2):
        ax, az, ex, ez = ROAD[k:k + 4]; l = math.hypot(ex - ax, ez - az)
        if t <= l or k == len(ROAD) - 4: dx, dz = (ex - ax) / l, (ez - az) / l; return [round(ax + dx * t - dz * off, 2), round(az + dz * t + dx * off, 2)]
        t -= l
OBJECTS = [dict(k='guard', p=[c for t in range(22, 80, 4) for c in along(t, -8.6)]), dict(k='guard', p=[c for t, o in ((37, 9.4), (40, 7.6), (44, 6.7), (48, 6.5), (52, 6.5), (56, 6.5), (60, 6.7)) for c in along(t, o)])]
for o in OBJECTS: o['x'], o['z'] = o['p'][len(o['p']) // 4 * 2:][:2]
_f = Frame(673257395); _p, _q = _f.at(7.75, 23.4), _f.at(7.75, 10); OBJECTS.append(dict(k='pane', x=_p[0], z=_p[1], yaw=round(math.degrees(math.atan2(_q[0] - _p[0], _p[1] - _q[1])), 1), w=1.3, h=2.3, y=1.15, arch=1)) # its arched window
# the block of birch, aspen and maple right behind the sidewalk on the east side: [x, z, kind, size]
def wood():
    r = random.Random(7); o = []; ax, az, dx, dz = -7354, -1756, .692, .721
    for k in range(150):
        t, d, q = r.uniform(-7, 27), r.uniform(9, 36), r.random(); n, s = ('wbirch', r.uniform(.6, 1)) if q < .34 else ('aspen', r.uniform(.6, 1.05)) if q < .56 else ('wmaple', r.uniform(.5, .9)) if q < .7 else ('fir', r.uniform(.35, .7)) if q < .8 else ('shrub', r.uniform(.7, 1.1))
        x, z = ax + dx * t + dz * d, az + dz * t - dx * d
        if all(math.hypot(x - a, z - b) > (1.8 if 'shrub' in (n, m) else 3.1) for a, b, m, _ in o): o.append([round(x, 1), round(z, 1), n, round(s, 2)])
    return o
AREA = []
if __name__ == '__main__':
    rows = ',\n'.join('  ' + json.dumps([round(c, 1) for c in OSM_c] + d + [1] * (i == 673257395), separators=(',', ':')) for i, d in DRIVES.items() for OSM_c in [[sum(OSM[i]['p'][::2]) / (len(OSM[i]['p']) // 2), sum(OSM[i]['p'][1::2]) / (len(OSM[i]['p']) // 2)]])
    open(ROOT + '/src/core/amiens-drives.js', 'w').write('// Driveways of Amiens Drive, each up to its surveyed garage door. Written by tools/survey_hand/amiens.py: [house x, z, road end x, z, door x, z, width, 1 = pale concrete].\nexport const AMIENS = [\n' + rows + '];\n// the one pale concrete driveway among them, as a path in place of the asphalt\nexport const PALE = ' + json.dumps([*Frame(673257395).at(-4.1, HW + .9), *Frame(673257395).at(-4.1, 21.5)]) + ';\n// the wood on the east side: [x, z, kind, size]\nexport const WOOD = ' + json.dumps(wood()) + ';\n'); print(len(DRIVES), 'driveways')
