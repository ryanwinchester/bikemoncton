#!/usr/bin/env python3
"""Continue the map 1,700 m north of z -8025.25 so that Irishtown Nature Park is whole, and lay LiDAR heights under the park.

    python3 tools/extend-north.py OLD_DATA_DIR      (public/data as it was before; writes public/data)

Input besides the old data: docs/survey/src/irishtown-*.{json,binz} and docs/survey/irishtown.json.
Heights: GeoNB / Service New Brunswick (Open Government Licence - New Brunswick). Roads, buildings, land use: OpenStreetMap (ODbL).
Brooks, ponds, wetlands, some building outlines: City of Moncton open data. Woods: stand map of the survey."""
import json, os, sys, zlib, math
import cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OLD, OUT, S = sys.argv[1], f'{ROOT}/public/data', f'{ROOT}/docs/survey/src/irishtown'
J = lambda f: json.load(open(f)); raw = lambda f, t: np.frombuffer(zlib.decompress(open(f, 'rb').read()), t)
m, X = J(f'{OLD}/meta.json'), J(f'{S}-extension.json'); irish = J(f'{ROOT}/docs/survey/irishtown.json'); assert m['height']['nz'] == 1334, 'old data expected'
NR = 170; x0, z0 = m['x0'], m['z0']; nx, nz = m['height']['nx'], m['height']['nz']; edge = z0
# ---- heights: LiDAR exactly in strip and park; the old ground around them is bent to meet it over 400 m
H = raw(f'{OLD}/height.binz', '<i2').reshape(nz, nx).astype('f8') / 100; N = raw(f'{S}-height-north.binz', '<i2').reshape(NR, nx) / 100.; K = raw(f'{S}-height-park.binz', '<i2').reshape(250, 412) / 100.
C0, C1, R1, F = 887, 1299, 250, 40
ease = lambda t: 1 - np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
sm = lambda v, s=6: cv2.GaussianBlur(np.pad(v, 40, 'edge').reshape(1, -1), (0, 0), s)[0, 40:-40]
A = H.copy(); dW, dE, dS = sm(K[:, 0] - H[:R1, C0]), sm(K[:, -1] - H[:R1, C1 - 1]), sm(K[-1] - H[R1 - 1, C0:C1])
for i in range(1, F + 1):
    w = ease(i / F); A[:R1, C0 - i] += dW * w; A[:R1, C1 - 1 + i] += dE * w; A[R1 - 1 + i, C0:C1] += dS * w
    for j in range(1, F + 1):  # the two southern corners
        c = ease(math.hypot(i, j) / F); A[R1 - 1 + j, C0 - i] += dS[0] * c; A[R1 - 1 + j, C1 - 1 + i] += dS[-1] * c
A[:R1, C0:C1] = K
q = A[0] - N[-1]; d = sm(q, 4); q = q - d; q[C0:C1] = d[C0:C1] = 0; k = np.arange(NR, 0, -1) - 1; T = N + d[None] * ease(k / F)[:, None] + q[None] * ease(k / 14)[:, None]
G = np.vstack([T, A]); G8 = np.round(G * 100).astype('<i2')
# ---- vectors
r1 = lambda v: round(v, 1); names = ['roads', 'rails', 'lines', 'points', 'areas', 'buildings', 'parts']; D = {k: J(f'{OLD}/{k}.json') for k in names}
import re
src = open(f'{ROOT}/tools/build-data.py').read(); ns = {}; exec(src[src.index('W = dict('):src.index('roads, rails, lines, points')], ns); road, num, CARS = ns['road'], ns['num'], ns['CARS']
node = {}
for r in D['roads']:
    if min(r['p'][1::2]) < edge + 60:
        for q, n in enumerate(r['n']): node[(round(r['p'][2 * q] * 5), round(r['p'][2 * q + 1] * 5))] = n
nid = [99000000000]
def ref(x, z):
    a, b = round(x * 5), round(z * 5)
    for da in (0, -1, 1):
        for db in (0, -1, 1):
            if (a + da, b + db) in node: return node[(a + da, b + db)]
    nid[0] += 1; node[(a, b)] = nid[0]; return nid[0]
KEEP = ('name', 'ref', 'surface', 'maxspeed', 'service', 'junction', 'turn:lanes', 'sidewalk', 'cycleway', 'footway', 'lit', 'lanes:forward', 'lanes:backward', 'access')
joined = added = 0
for w in X['osm']['ways']:
    t, p = w['t'], [(w['p'][i], w['p'][i + 1]) for i in range(0, len(w['p']), 2)]; hw = t.get('highway'); wd = road(t) if hw else None
    if not wd: continue
    if t.get('oneway') == '-1': p = p[::-1]
    old = [r for r in D['roads'] if r['id'] == w['id']] if not w['whole'] else []
    p = [q for q in p if q[1] < edge + .3] if old else p
    if old:
        e = [(math.hypot(r['p'][i] - q[0], r['p'][i + 1] - q[1]), k, front, r) for k, r in enumerate(old) for front, i in ((1, 0), (0, len(r['p']) - 2)) for q in (p[0], p[-1])]; dist, _, front, r = min(e, key=lambda v: v[0]); end = (r['p'][0], r['p'][1]) if front else tuple(r['p'][-2:])
        if math.dist(end, p[0]) > math.dist(end, p[-1]): p = p[::-1]
        q = [v for v in p if math.dist(v, end) > .5]; fl = [r1(c) for v in q for c in v]; ids = [ref(*v) for v in q]
        if front: r['p'] = [c for v in reversed(q) for c in (r1(v[0]), r1(v[1]))] + r['p']; r['n'] = ids[::-1] + r['n']
        else: r['p'] += fl; r['n'] += ids
        joined += 1; continue
    rec = dict(id=w['id'], p=[r1(c) for v in p for c in v], c=hw, w=r1(wd[0]), l=wd[1], n=[ref(*v) for v in p], car=int(hw in CARS))
    if t.get('oneway') in ('yes', '1', '-1') or t.get('junction') == 'roundabout': rec['one'] = 1
    if t.get('bridge', 'no') != 'no': rec['bridge'] = 1
    if t.get('tunnel', 'no') != 'no': rec['tunnel'] = 1
    if t.get('layer'): rec['layer'] = int(num(t['layer'], 0))
    rec.update({k: t[k] for k in KEEP if k in t}); D['roads'].append(rec); added += 1
for l in X['osm']['lines']:
    if 'waterway' not in l['t']: D['lines'].append(dict(id=l['id'], p=l['p'], t=l['t']))
i = 9836000
for l in X['city']['watercourses']:
    if min(l['p'][1::2]) < edge: D['lines'].append(dict(id=i, p=l['p'], t={'waterway': 'stream', 'source': 'City of Moncton'})); i += 1
D['points'] += [q for q in X['osm']['points'] if q['z'] < edge]
area = lambda p: abs(sum(p[k] * p[(k + 3) % len(p)] - p[(k + 2) % len(p)] * p[k + 1] for k in range(0, len(p), 2))) / 2
for a in X['osm']['areas']:
    if a['t'].get('natural') not in ('water', 'wetland', 'wood') and a['t'].get('landuse') not in ('forest', 'reservoir', 'basin'): D['areas'].append(a)
i = 9837000
for a, t in [(a, {'natural': 'water', 'water': 'pond'}) for a in X['city']['ponds']] + [(a, {'natural': 'wetland', 'wetland': a.get('kind', 'marsh')}) for a in X['city']['wetlands']]:
    if min(a['p'][1::2]) < edge: D['areas'].append(dict(id=i, a=round(area(a['p'])), p=a['p'], t=t)); i += 1
D['areas'].sort(key=lambda a: -a.get('a', 0))
cen = lambda p: (sum(p[::2]) * 2 / len(p), sum(p[1::2]) * 2 / len(p)); C = []; have = {b['id'] for b in D['buildings']}
for b in X['osm']['buildings']:
    c = cen(b['p'])
    if b['id'] not in have: D['buildings'].append(dict(id=b['id'], p=b['p'], t=b['t']))
    C.append(c)
i = 9835000
for b in X['city']['building_outlines']:
    c = cen(b['p'])
    if c[1] < edge and area(b['p']) > 12 and all(math.dist(c, q) > 9 for q in C): D['buildings'].append(dict(id=i, p=b['p'], t={'building': 'house' if 60 < area(b['p']) < 400 else 'yes', 'source': 'City of Moncton'})); i += 1
# ---- land cover: 425 more rows of 4 m. Inside the surveyed box from the stand map, outside it the wood pattern south of the edge is mirrored
lm = m['landcover']; lx, lz, ST = lm['nx'], lm['nz'], lm['step']; CL = lm['classes']; NL = NR * 10 // ST; L = raw(f'{OLD}/landcover.binz', 'u1').reshape(lz, lx); Z0 = z0 - NR * 10
M = L[:NL][::-1].copy(); M[~np.isin(M, [CL['wood'], CL['wetland'], CL['farmland'], CL['scrub']])] = CL['open']
P = lambda p, z=Z0: np.round(np.array([[(p[k] - x0) / ST, (p[k + 1] - z) / ST] for k in range(0, len(p), 2)]) * 16).astype('i4')
a, b = int((-1250 - x0) / ST), int((3150 - x0) / ST); M[:, a:b] = CL['open']; TY = {'conifer': 4, 'mixed, mostly conifer': 4, 'mixed, mostly broadleaf': 4, 'broadleaf': 4, 'young or low wood': 4, 'bog scrub': 15, 'marsh': 5, 'open ground': 0}
sb = [min(min(s['p'][::2]) for s in J(f'{S}-stands.json')['stands']), max(max(s['p'][::2]) for s in J(f'{S}-stands.json')['stands'])]; ia, ib = int((sb[0] - x0) / ST), int((sb[1] - x0) / ST); mir = L[:NL][::-1]; M[:, a:ia] = np.where(mir[:, a:ia] == 4, 4, 0); M[:, ib:b] = np.where(mir[:, ib:b] == 4, 4, 0)
def fill(p, c, holes=()):
    k = np.zeros(M.shape, 'u1'); cv2.fillPoly(k, [P(p)] + [P(h) for h in holes], 1, shift=4); M[k > 0] = c
for s in sorted(J(f'{S}-stands.json')['stands'], key=lambda s: -area(s['p'])):
    if min(s['p'][1::2]) < edge: fill(s['p'], TY[s['type']], s.get('h', []))
cls = lambda t: 11 if t.get('landuse') == 'residential' else 6 if t.get('landuse') in ('farmland', 'meadow', 'farmyard') else 7 if t.get('leisure') in ('golf_course', 'playground') or t.get('landuse') == 'grass' else 8 if t.get('amenity') == 'parking' or t.get('aeroway') else 9 if t.get('leisure') == 'pitch' else None
for q in sorted(X['osm']['areas'], key=lambda q: -q['a']):
    c = cls(q['t'])
    if c is None: continue
    k = np.zeros(M.shape, 'u1'); cv2.fillPoly(k, [P(q['p'])] + [P(h) for h in q.get('h', [])], 1, shift=4); k = (k > 0) & ((M != 4) if c in (11, 7, 6) else True); M[k] = c
for q in X['city']['wetlands']: fill(q['p'], 5)
for q in X['city']['ponds']: fill(q['p'], 3)
lake = irish['lake']; lo = next(lake[k] for k in ('outline', 'p', 'shore') if k in lake); lo = lo['p'] if isinstance(lo, dict) else lo; lo = [c for v in lo for c in v] if isinstance(lo[0], (list, tuple)) else lo; fill(lo, 3)
for l in X['city']['watercourses']: cv2.polylines(M, [P(l['p'])], False, 3, 1, shift=4)
for pas in (0, 1):
    for r in D['roads']:
        if r['car'] == pas and min(r['p'][1::2]) < edge and not r.get('tunnel') and not (r.get('bridge') and not pas): cv2.polylines(M, [P(r['p'])], False, 1 if pas else 13, max(1, round(r['w'] / ST)), shift=4)
for q in D['buildings']:
    if min(q['p'][1::2]) < edge: cv2.fillPoly(M, [P(q['p'])], 2, shift=4)
L2 = np.vstack([M, L])
# ---- write
m['z0'] = Z0; m['height'].update(nz=nz + NR, min=float(G.min()), max=float(G.max())); m['landcover']['nz'] = lz + NL
m['attribution'] += '; park and north strip: LiDAR heights © GeoNB / Service New Brunswick (Open Government Licence - New Brunswick), brooks and ponds © City of Moncton'
def put(f, b):
    p = f'{OUT}/{f}'
    if os.path.exists(p): os.chmod(p, 0o644)
    open(p, 'wb').write(b)
for k in names: put(k + '.json', json.dumps(D[k], separators=(',', ':'), ensure_ascii=False).encode())
put('meta.json', json.dumps(m, separators=(',', ':'), ensure_ascii=False).encode()); put('height.binz', zlib.compress(G8.tobytes(), 9)); put('landcover.binz', zlib.compress(L2.tobytes(), 9))
print('roads joined', joined, 'added', added, 'buildings', len(D['buildings']), 'height', G8.shape, 'cover', L2.shape, 'step at old edge max %.1f m' % np.abs(np.diff(G, axis=0))[NR - 1].max(), 'park sides', np.abs(dW).max(), np.abs(dE).max(), np.abs(dS).max())
