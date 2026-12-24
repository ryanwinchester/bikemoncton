#!/usr/bin/env python3
"""Irishtown Nature Park: turns the survey (docs/survey/irishtown.json and src/irishtown-*.json) into what the game reads.

    python3 tools/survey_hand/irishtown.py        writes public/data/irishtown.binz and src/core/irishtown-map.js

irishtown.binz (zlib): uint32 length of the header, the header as JSON {name: [type, offset, count]}, then the blocks. Everything int16 is stored as differences.
Credits: City of Moncton (park data, trails, water, aerial photos 2026), GeoNB / Service New Brunswick (Open Government Licence - New Brunswick)."""
import json, math, os, zlib, struct
import numpy as np, shapely
from shapely.geometry import Polygon, LineString, Point
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); S = f'{ROOT}/docs/survey'
J = lambda f: json.load(open(f'{S}/{f}')); D, A, TR, ST, X = J('irishtown.json'), J('src/irishtown-assets.json'), J('src/irishtown-trees.json'), J('src/irishtown-stands.json'), J('src/irishtown-extension.json')
OX, OZ = 1100, -7600; LEVEL = D['lake']['level']
blocks, head, at = [], {}, 0
def block(name, arr, t, delta=False):
    global at
    a = np.asarray(arr).astype('i8')
    if delta: a = np.diff(a, prepend=0)
    lo, hi = {'i2': (-32768, 32767), 'u1': (0, 255), 'u2': (0, 65535)}[t]; assert a.min() >= lo and a.max() <= hi, (name, a.min(), a.max())
    b = a.astype('<' + t).tobytes(); b += b'\0' * (-len(b) % 4); head[name] = [t + ('d' if delta else ''), at, len(a)]; blocks.append(b); at += len(b)
dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
def proj(L, p):
    best, s = (1e9, 0, 0, 0, 0), 0
    for a, b in zip(L, L[1:]):
        dx, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dz) or 1e-9; t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l / l)); q = (a[0] + dx * t, a[1] + dz * t); e = dist(q, p)
        if e < best[0]: best = (e, s + l * t, q[0], q[1], a[2] + (b[2] - a[2]) * t)
        s += l
    return best
def cum(L): return np.concatenate([[0], np.cumsum([dist(a, b) for a, b in zip(L, L[1:])])])
def curve(L, step=2.5):
    """the same line through its points, but round where it bends: centripetal Catmull-Rom, then thinned to 6 cm"""
    P = [np.array(p[:2], float) for p in L]; Y = [p[2] for p in L]
    if len(P) < 3: return [list(p) for p in L]
    P = [2 * P[0] - P[1], *P, 2 * P[-1] - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]; k = [0]
        for u, v in ((a, b), (b, c), (c, d)): k.append(k[-1] + max(1e-3, np.linalg.norm(v - u)) ** .5)
        n = max(1, math.ceil(np.linalg.norm(c - b) / step))
        for j in range(n):
            t = k[1] + (k[2] - k[1]) * j / n; f = lambda p, q, t0, t1: (t1 - t) / (t1 - t0) * p + (t - t0) / (t1 - t0) * q
            A1, A2, A3 = f(a, b, k[0], k[1]), f(b, c, k[1], k[2]), f(c, d, k[2], k[3]); B1, B2 = f(A1, A2, k[0], k[2]), f(A2, A3, k[1], k[3]); C = f(B1, B2, k[1], k[2]); out.append([*C, Y[i - 1] + (Y[i] - Y[i - 1]) * j / n])
    out.append([*P[-2], Y[-1]]); return out
def thin(L, eps=.06, ey=.03):
    keep = {0, len(L) - 1}; st = [(0, len(L) - 1)]
    while st:
        i, j = st.pop()
        if j - i < 2: continue
        a, b = np.array(L[i]), np.array(L[j]); l = np.linalg.norm((b - a)[:2]) or 1e-9; m, k = 0, -1
        for q in range(i + 1, j):
            p = np.array(L[q]); t = np.clip(np.dot((p - a)[:2], (b - a)[:2]) / l / l, 0, 1); e = a + (b - a) * t; v = max(np.linalg.norm((p - e)[:2]) / eps, abs(p[2] - e[2]) / ey)
            if v > m: m, k = v, q
        if m > 1: keep.add(k); st += [(i, k), (k, j)]
    return [L[i] for i in sorted(keep)]
def cutline(L, s0, s1):
    c = cum(L); f = lambda s: [float(np.interp(s, c, [p[i] for p in L])) for i in range(3)]
    return [f(s0)] + [list(map(float, p)) for p, s in zip(L, c) if s0 + .05 < s < s1 - .05] + [f(s1)]

# ---------- trails and the decks in them
T = {t['id']: t for t in D['trails']}; WID = {t['id']: t['width_m'] for t in D['trails']}
line = {k: [list(map(float, p)) for p in t['line']] for k, t in T.items()}
board = [b for b in D['boardwalks'] if b['id'] == 'malcolm-boardwalk'][0]
def seam(k, e, u):  # the end e of trail k onto trail u
    q = proj(line[u], line[k][e])
    if q[0] < 3: line[k][e] = [q[2], q[3], q[4]]
for k, e, u in [('gerhardt', -1, 'dragonfly'), ('spillway', -1, 'bouctouche'), ('foret', 0, 'bouctouche'), ('caledonia', 0, 'foret'), ('bunny-hop', 0, 'dragonfly'), ('ogilvie', -1, 'spillway'), ('hawk', 0, 'spillway'), ('hawk', -1, 'bouctouche'), ('hawk-cut', -1, 'hawk'), ('hawk-cut', 0, 'spillway'), ('scout', -1, 'bouctouche'), ('john-howard', 0, 'bouctouche'), ('john-howard', -1, 'bouctouche'), ('john-howard-shore', 0, 'john-howard'), ('anguille', 0, 'bouctouche'), ('anguille', -1, 'canoe'), ('vince-elmwood', -1, 'elmwood-trail')]: seam(k, e, u)
line['john-howard-shore'] += [[1728.6, -7078.9, 46.95], [1719.4, -7072.6, 47.1]]; q = proj(line['john-howard'], [1709, -7070]); line['john-howard-shore'].append([q[2], q[3], q[4]])  # the survey: very likely joins here
line['ogilvie-w'] = [[449.6, -6012.4, 45.3], [452.3, -6009.4, 45.1]] + line['ogilvie-w']  # from the gates at the map board
line['vince-w'] = [[-107.4, -7831.4, 54.9]] + line['vince-w']
SM = {'spillway': 5, 'bouctouche': 5, 'dragonfly': 5, 'gerhardt': 4, 'foret': 5, 'caledonia': 6, 'canoe': 5, 'elmwood-trail': 5, 'spillway-access': 5}
decks = []  # id, kind, trail, s0, s1, level (number or height over the trail), half width
for b in D['bridges']:
    if b['id'].startswith('malcolm'): continue
    a, c = (proj(line[b['trail']], e)[1] for e in b['ends']); s0, s1 = min(a, c), max(a, c)
    if b['id'] == 'spillway-bridge': s0 -= .3; s1 += .2
    decks.append([b['id'], 'bridge', b['trail'], s0, s1, b['deck_y'], b['width_m'] / 2])
for b in D['boardwalks']:
    if b is board: continue
    a, c = proj(line[b['trail']], b['line'][0])[1], proj(line[b['trail']], b['line'][-1])[1]; decks.append([b['id'], 'planks', b['trail'], min(a, c), max(a, c), None, b['width_m'] / 2])
L = line['malcolm']; a, c = proj(L, board['line'][0])[1], proj(L, board['line'][-1])[1]; MB = {b['id']: (proj(L, b['ends'][0])[1], proj(L, b['ends'][1])[1], b['deck_y']) for b in D['bridges'] if b['id'].startswith('malcolm')}
decks.append([board['id'], 'board', 'malcolm', a, c, None, .75])
ease = lambda t: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, t)))
PIECES, DECKS = [], []
M = json.load(open(f'{ROOT}/public/data/meta.json')); HG = np.frombuffer(zlib.decompress(open(f'{ROOT}/public/data/height.binz', 'rb').read()), '<i2').reshape(M['height']['nz'], M['height']['nx'])
def dem(x, z): fx, fz = (x - M['x0']) / 10, (z - M['z0']) / 10; i, j = int(fx), int(fz); u, v = fx - i, fz - j; return float((HG[j, i] * (1 - u) + HG[j, i + 1] * u) * (1 - v) + (HG[j + 1, i] * (1 - u) + HG[j + 1, i + 1] * u) * v) / 100
for k, L in line.items():
    if k != 'elmwood-trail' or True: L = curve(L)
    c = cum(L); y = np.array([p[2] for p in L]); sg = SM.get(k, 2.2)  # even out what the LiDAR sampling left in the heights
    ys = np.array([np.average(y, weights=np.exp(-((c - s) / sg) ** 2 / 2) * np.gradient(c)) if 3 * sg < s < c[-1] - 3 * sg else v for s, v in zip(c, y)]); m = np.minimum(1, np.minimum(c, c[-1] - c) / (4 * sg)); y = y + (ys - y) * m
    if k == 'bouctouche':  # south of z -5535 the game keeps its older, lower ground: the trail comes down to it
        g = np.array([dem(p[0], p[1]) for p in L]); g = np.array([np.average(g, weights=np.exp(-((c - s) / 14) ** 2 / 2)) for s in c]); w = np.array([ease((p[1] + 5600) / 130) for p in L]); y = y + (g - y) * w
    mine = sorted([d for d in decks if d[2] == k], key=lambda d: d[3]); full = [[p[0], p[1], v] for p, v in zip(L, y)]
    prof = []
    for d in mine:
        n = max(2, math.ceil((d[4] - d[3]) / 1.5)); P = []
        for i in range(n + 1):
            s = d[3] + (d[4] - d[3]) * i / n; g = cutline(full, s, min(c[-1], s + .2))[0]
            if d[1] == 'bridge': h = d[5]
            elif d[1] == 'planks': h = None; P.append([g[0], g[1], g[2] + .17]); continue
            else:
                h = 52.05
                for s0, s1, yb in MB.values(): h = max(h, 52.05 + (yb - 52.05) * ease(min(s - s0 + 4, s1 + 4 - s) / 4))
                h += (cutline(full, d[4], d[4] + .2)[0][2] + .1 - h) * max(0, 1 - (d[4] - s) / 30) ** 1.5; h += (g[2] + .1 - h) * (1 - ease((s - d[3]) / 9))
            P.append([g[0], g[1], h])
        if d[1] == 'planks':
            yy = np.array([p[2] for p in P]); yy = np.convolve(np.pad(yy, 3, 'edge'), np.ones(7) / 7, 'valid')
            for p, v in zip(P, yy): p[2] = float(v)
        d.append(P); prof.append((d[3], P[0][2])); prof.append((d[4], P[-1][2]))
    # the ground rises to the ends of the decks over a few metres
    for i, p in enumerate(full):
        for s, h in prof:
            r = 9 if WID[k] > 2 else 4; q = abs(c[i] - s)
            if q < r: p[2] += (h - .02 - p[2]) * (1 - ease(q / r))
    s = 0
    for d in mine + [None]:
        e = d[3] if d else c[-1]
        if e - s > .6:
            G = cutline(full, s, e)
            if s > 0: G[0][2] = prev - .02
            if d: G[-1][2] = d[-1][0][2] - .02
            PIECES.append([k, G])
        if d: DECKS.append([d[0], d[1], k, d[6], d[-1], round(d[3], 1), round(d[4], 1)]); s = d[4]; prev = d[-1][-1][2]
# widths change along the old railway line
def split(L, at_):
    out = []; rest = L
    for f in at_:
        i = next((j for j, p in enumerate(rest) if f(p)), None)
        if i and 0 < i < len(rest) - 1: out.append(rest[:i + 1]); rest = rest[i:]
    return out + [rest]
P2 = []
for k, G in PIECES:
    if k == 'bouctouche':
        for g in split(G, [lambda p: p[1] > -6612, lambda p: p[1] > -6470, lambda p: p[1] > -6066, lambda p: p[1] > -5905]):
            z = sum(p[1] for p in g) / len(g); P2.append([k, 5 if -6612 < z < -6470 else 3.8 if z < -6000 else 3, g])
    else: P2.append([k, WID[k], G])
fmt = lambda v, n=1: ('%.*f' % (n, v)).rstrip('0').rstrip('.') if '.' in '%.*f' % (n, v) else '%.*f' % (n, v)
P2 = [[k, w, thin(g, .06, .025)] for k, w, g in P2]; xz, yy, cnt = [], [], []
for k, w, g in P2:  # where a trail ends on another one, both get the same point
    for e in (g[0], g[-1]):
        for k2, w2, g2 in P2:
            if g2 is g: continue
            q = proj(g2, e)
            if q[0] < .6 and min(dist(e, p) for p in g2) > .45: i = next(i for i, c in enumerate(cum(g2)) if c > q[1]); g2.insert(i, [e[0], e[1], q[4]])
for k, w, g in P2 + [[d[0], d[3] * 2, d[4]] for d in DECKS]: cnt.append(len(g)); xz += [(round((p[0] - OX) * 10), round((p[1] - OZ) * 10)) for p in g]; yy += [round(p[2] * 100) for p in g]
block('tx', [a for a, _ in xz], 'i2', True); block('tz', [b for _, b in xz], 'i2', True); block('ty', yy, 'i2', True); print('trail pieces', len(P2), 'decks', len(DECKS), 'points', len(xz), 'km', round(sum(cum(g)[-1] for _, _, g in P2) / 1000, 2))
steep = max((abs(b[2] - a[2]) / max(.3, dist(a, b)), k, round(a[0]), round(a[1])) for k, w, g in P2 for a, b in zip(g, g[1:])); print('steepest', steep)

# ---------- the lake: outline of the City, rounded, with the shore stretch each point belongs to
R = D['lake']['outline']; R = [list(map(float, p[:2])) for p in R] if isinstance(R[0], list) else [[R[i], R[i + 1]] for i in range(0, len(R), 2)]
if dist(R[0], R[-1]) < .1: R = R[:-1]
C = curve([[*p, 0] for p in R[-3:] + R + R[:3]], 3)
i0 = min(range(len(C)), key=lambda i: dist(C[i], R[0]) + (0 if i < len(C) // 2 else 9)); i1 = min(range(len(C)), key=lambda i: dist(C[i], R[0]) + (9 if i < len(C) // 2 else 0)); C = C[i0:i1 + 1]
W = Polygon([p[:2] for p in C]); W = W if W.is_valid else W.buffer(0); W = max(W.geoms, key=lambda g: g.area) if W.geom_type != 'Polygon' else W; # the bank of the old railway carries 5 m of gravel and its shoulders: 9 to 10 m wide at the water, on both sides of the measured middle of the trail
b_ = line['bouctouche']; s0, s1 = next(((d[3], d[4]) for d in decks if d[0] == 'red-bridge'))
for a, b, w in ((470, s0 + .6, 4.9), (s1 - .6, 640, 5)):
    c = LineString([p[:2] for p in cutline(b_, a, b)]); W = W.difference(c.buffer(w, cap_style='flat')); W = max(W.geoms, key=lambda g: g.area) if W.geom_type != 'Polygon' else W
W = W.simplify(.12); ring = list(W.exterior.coords)[:-1]
SH = D['lake']['shore']; SL = [LineString([p[:2] for p in s['line']]) for s in SH]
idx = [min(range(len(SL)), key=lambda i: SL[i].distance(Point(p))) for p in ring]
block('lx', [round((p[0] - OX) * 10) for p in ring], 'i2', True); block('lz', [round((p[1] - OZ) * 10) for p in ring], 'i2', True); block('li', idx, 'u1'); print('lake', round(W.area / 1e4, 1), 'ha,', len(ring), 'points, holes', len(W.interiors))
B = D['brooks'][0]; BR = Polygon(B['outline']).buffer(0); BR = max(BR.geoms, key=lambda g: g.area) if BR.geom_type != 'Polygon' else BR; br = [list(p) for p in BR.simplify(.15).exterior.coords][:-1]
br = [p for p in br if not (p[1] < -6176)] if False else br
block('bx', [round((p[0] - OX) * 10) for p in br], 'i2', True); block('bz', [round((p[1] - OZ) * 10) for p in br], 'i2', True)

# ---------- finer ground of the dam and the brook valley
H = X['heights']['dam']; h = np.frombuffer(zlib.decompress(open(f'{S}/src/irishtown-height-dam.binz', 'rb').read()), '<i2').reshape(H['nz'], H['nx']).astype('i8'); q = np.round(h / 4).astype('i8'); pd = q.copy(); pd[1:] -= q[:-1]; r = pd.copy(); r[:, 1:] -= pd[:, :-1]
block('dam', r.ravel(), 'i2'); print('dam grid', q.min() * .04, q.max() * .04)

# ---------- woods: 8 m raster of the stand map: kind, height of the tops (90 %), cover
KIND = ['none', 'conifer', 'mixed, mostly conifer', 'mixed, mostly broadleaf', 'broadleaf', 'young or low wood', 'bog scrub', 'marsh', 'open ground']; GX, GZ, GS, GN, GM = -456, -9744, 8, 446, 524
k_, h_, c_ = (Image.new('L', (GN, GM), 0) for _ in range(3)); dr = [ImageDraw.Draw(i) for i in (k_, h_, c_)]
HM = lambda s: s.get('height_m') or 0
for s in sorted(ST['stands'], key=lambda s: -Polygon(np.reshape(s['p'], (-1, 2))).area):
    v = (KIND.index(s['type']), min(40, round((HM(s)[1] if isinstance(HM(s), list) else HM(s)) + 1.5)), round((s.get('cover') or 0) * 10))
    f = lambda p: [((p[i] - GX) / GS - .5, (p[i + 1] - GZ) / GS - .5) for i in range(0, len(p), 2)]
    for d_, v_ in zip(dr, v): d_.polygon(f(s['p']), fill=v_)
# small sedge opening beside the pale planks of John Howard
for d_, v_ in zip(dr, (7, 3, 1)): d_.polygon(f([1592, -7202, 1610, -7189, 1640, -7188, 1651, -7205, 1640, -7228, 1612, -7236, 1594, -7222]), fill=v_)
for n, im in (('sk', k_), ('sh', h_), ('sc', c_)): block(n, np.array(im).ravel(), 'u1')
a = np.array(k_); print('stands', {KIND[i]: int((a == i).sum()) for i in range(9)})

# ---------- single trees, by 256 m squares
t = sorted(((*q[:4],) for q in TR['trees']), key=lambda q: (math.floor(q[0] / 256), math.floor(q[1] / 256), math.floor(q[0] / 16), q[1]))
block('ex', [round((q[0] - OX) * 2) for q in t], 'i2', True); block('ez', [round((q[1] - OZ) * 2) for q in t], 'i2', True); block('eh', [round(q[2] * 5) for q in t], 'u1'); block('ek', [q[3] for q in t], 'u1'); print('trees', len(t))
H_ = json.dumps(head, separators=(',', ':')).encode(); H_ += b' ' * (-(len(H_) + 4) % 4); raw = struct.pack('<I', len(H_)) + H_ + b''.join(blocks); z = zlib.compress(raw, 9); open(f'{ROOT}/public/data/irishtown.binz', 'wb').write(z); print('irishtown.binz', len(raw) // 1024, 'KB raw,', len(z) // 1024, 'KB')

# ---------- what is short enough to stand in the program
js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')); num = lambda p: [round(float(v), 1) for v in p]
def rings(L): return [[num([c for q in r for c in q]) for r in l['rings']] for l in L]
def poly(p, eps=.2): g = Polygon(np.reshape(p, (-1, 2))).buffer(0); g = max(g.geoms, key=lambda q: q.area) if g.geom_type != 'Polygon' else g; return num([c for q in list(g.simplify(eps).exterior.coords)[:-1] for c in q])
def lots():
    out = {}
    for l in A['parking_lots']:
        R_ = [Polygon(r).buffer(0) for r in l['rings']]; g = R_[0]
        for r in R_[1:]: g = g.difference(r) if g.contains(r.representative_point()) else g.union(r)
        out[l['name']] = [[num([c for q in list(e.coords)[:-1] for c in q]) for e in (p.exterior, *p.interiors)] for p in getattr(g.simplify(.15), 'geoms', [g.simplify(.15)])]
    return out
def grass():
    out = []
    for l in A['mown_grass']:
        g = Polygon()
        for r in l['rings']: g = g.symmetric_difference(Polygon(r).buffer(0))
        for p in getattr(g, 'geoms', [g]):
            if p.area > 12: out.append([num([c for q in list(e.simplify(.4).coords)[:-1] for c in q]) for e in (p.exterior, *[i for i in p.interiors if Polygon(i).area > 25])])
    return out
O = {}
for o in A['objects']:
    if o.get('outside_park') or o['kind'] in ('shelter', 'spillway'): continue
    O.setdefault(o['kind'], []).append([o['x'], o['z']] + ([o['type']] if o.get('type') else []) + ([o['at']] if o['kind'] == 'sign' and o.get('at') else []))
SHN = [[s['id'], *s['open_fringe_m'], s['trees_h'], s['tree_cover'], s['evergreen'], *list(s['bank_m'].values())] for s in SH]
out = ['// Generated by tools/survey_hand/irishtown.py from docs/survey/irishtown.json and its data files: do not edit. City of Moncton park data; GeoNB (OGL - New Brunswick).',
 f'export const OX = {OX}, OZ = {OZ}, LEVEL = {LEVEL};',
 '// pieces of trail on the ground: [trail, width, points]; their points follow each other in irishtown.binz (tx, tz, ty), then those of the decks: [id, kind, trail, half width, points, metres from the start of the trail]',
 'export const PIECES = ' + js([[k, w, len(g)] for k, w, g in P2]) + ';', 'export const DECKS = ' + js([[d[0], d[1], d[2], d[3], len(d[4]), d[5], d[6]] for d in DECKS]) + ';',
 'export const INFO = ' + js({k: [t['name'], int(t['bicycle']), t['col'], [int(i) for i in t['osm']]] for k, t in T.items()}) + ';',
 '// shore stretches: id, depth of sedge and shrubs before the trees (10, 50, 90 %), height, cover and evergreen share of the trees, bank 5, 20 and 40 m inland',
 'export const SHORE = ' + js(SHN) + ';', 'export const BROOK = ' + js(B['axis_and_level']) + ';',
 f'export const DAMG = {js(dict(x0=H["x0"], z0=H["z0"], step=H["step"], nx=H["nx"], nz=H["nz"]))}, STANDG = {js(dict(x0=GX, z0=GZ, step=GS, nx=GN, nz=GM))};',
 'export const LILY = ' + js([[*f['box'], f['patches']] for f in D['lake']['lily_fields']]) + ';',
 'export const LOTS = ' + js(lots()) + ';', 'export const GRASS = ' + js(grass()) + ';', 'export const OBJECTS = ' + js(O) + ';']
open(f'{ROOT}/src/core/irishtown-map.js', 'w').write('\n'.join(out) + '\n'); print('irishtown-map.js', os.path.getsize(f'{ROOT}/src/core/irishtown-map.js') // 1024, 'KB')
for d in DECKS: print(' ', d[0], d[1], d[2], 'y', round(d[4][0][2], 2), round(d[4][-1][2], 2), 's', d[5], d[6])
