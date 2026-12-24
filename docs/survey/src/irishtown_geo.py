# Geometry of the Irishtown survey: trail lines with heights, shore, skylines, trees, stand map, map extension. Used by irishtown.py.
# Inputs (raw, not kept): /tmp/irw = LiDAR grids (GeoNB), City line layers, OSM extract, colour statistics. Outputs: docs/survey/src/irishtown-*.json/.binz
import sys, json, os, zlib; sys.path.insert(0, '/tmp/irw')
from shore import *           # P (shore every 5 m), NR, sg, FR, SH, H, Y, GRN, plus prof/los/base helpers
HERE = os.path.dirname(os.path.abspath(__file__)); GH = np.load('/tmp/irw/gameh.npy'); M = json.load(open('/home/claude/game/public/data/meta.json')); hm = M['height']
def game(x, z):
    u = np.clip((np.asarray(x, float)-M['x0'])/10, 0, hm['nx']-1.01); v = np.clip((np.asarray(z, float)-M['z0'])/10, 0, hm['nz']-1.01); i = u.astype(int); j = v.astype(int); u = u-i; v = v-j
    return (GH[j, i]*(1-u)+GH[j, i+1]*u)*(1-v)+(GH[j+1, i]*(1-u)+GH[j+1, i+1]*u)*v
def dp(p, e):
    if len(p) < 3: return [0, len(p)-1] if len(p) > 1 else [0]
    k = np.zeros(len(p), bool); k[0] = k[-1] = 1; st = [(0, len(p)-1)]
    while st:
        a, b = st.pop()
        if b-a < 2: continue
        A, B = p[a], p[b]; L = math.dist(A, B); q = p[a+1:b]; d = np.hypot(*(q-A).T) if L < 1e-6 else abs((q[:, 0]-A[0])*(B[1]-A[1])-(q[:, 1]-A[1])*(B[0]-A[0]))/L; m = d.argmax()
        if d[m] > e: k[a+1+m] = 1; st += [(a, a+1+m), (a+1+m, b)]
    return list(np.where(k)[0])
# decks: trail, centre, half length, deck heights at both ends (LiDAR shows the water or bank below, so the deck is put back by hand)
DECKS = [('Bouctouche Line', (1164.5, -6522.3), 9.3, 47.15, 47.15), ('Spillway', (708, -6212), 9.5, 47.95, 47.9), ('Ogilvie Brook', (720, -5892), 6.5, 35.0, 35.0), ('Scout', (718.9, -6292), 2.6, 47.3, 47.3), ('Scout', (745.5, -6376.5), 5.5, 47.25, 47.25), ('Scout', (829.8, -6434.5), 3.6, 46.95, 46.95),
         ('John Howard', (1115.9, -6619.6), 5.3, 47.0, 47.0), ('John Howard', (1144.1, -6634.8), 5.5, 46.95, 46.95), ('John Howard', (1493.1, -6818.2), 5.5, 47.35, 47.35), ("Vince's Walk", (-120.1, -7865), 4.8, 53.75, 53.45), ("Malcolm's Way", (-4, -8048.4), 13, 52.35, 52.35), ("Malcolm's Way", (33.8, -8072.6), 6.5, 52.2, 52.2), ("Malcolm's Way", (61.8, -8118.9), 7.5, 52.2, 52.2)]
def heights(name, q):
    y = smp(D, q[:, 0], q[:, 1]); y = np.array([np.median(y[max(0, i-2):i+3]) for i in range(len(y))]); w = np.array([1, 2, 3, 2, 1])/9; e = np.r_[[y[0]]*2, y, [y[-1]]*2]; y = np.convolve(e, w, 'valid')
    for n, c, h, a, b in DECKS:
        if n != name: continue
        d = np.hypot(q[:, 0]-c[0], q[:, 1]-c[1]); y = np.where(d <= h, np.maximum(y, (a+b)/2), y)
        near = (d > h) & (d < h+6); y = np.where(near, np.maximum(y, (a+b)/2-(d-h)*.12), y)
    if name == "Malcolm's Way": m = (q[:, 1] > -8246) & (q[:, 1] < -8034) & (q[:, 0] > -12); y = np.where(m, np.maximum(y, 52.05), y)  # boardwalk deck about 0.3 m over the marsh
    return y
def trail(name, line, maxgap=14):
    q = np.array(rs(line, 2.5)); y = heights(name, q); k = dp(q, .35); K_ = [k[0]]
    for a in k[1:]:
        while (a-K_[-1])*2.5 > maxgap+1: n = math.ceil((a-K_[-1])*2.5/maxgap); K_.append(K_[-1]+round((a-K_[-1])/n))
        if a > K_[-1]: K_.append(a)
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    return [[round(float(q[i, 0]), 1), round(float(q[i, 1]), 1), round(float(y[i]), 1)] for i in K_], float(s[-1]), q, y, s
def join(*ls):
    out = [tuple(p) for p in ls[0]]
    for l in ls[1:]:
        l = [tuple(p) for p in l]
        if math.dist(out[-1], l[0]) > math.dist(out[-1], l[-1]): l = l[::-1]
        out += l[1:] if math.dist(out[-1], l[0]) < 3 else l
    return out
C0 = lambda n, i, rev=False: TR[n][i][::-1] if rev else TR[n][i]
jhA, jhB = TR['John Howard'][0], TR['John Howard'][1]
LN = {'dragonfly': ('Dragonfly', join(C0('Dragonfly', 0, True), C0('Dragonfly', 1))), 'gerhardt': ('Gerhardt', C0('Gerhardt', 0, True)), 'bouctouche': ('Bouctouche Line', join(*TR['Bouctouche Line'])),
      'spillway': ('Spillway', join(C0('Spillway', 1, True), C0('Spillway', 0, True))), 'spillway-access': ('Spillway Access', C0('Spillway Access', 0)), 'foret': ('Forêt Acadienne', C0('Forêt Acadienne', 0)), 'caledonia': ('Caledonia', C0('Caledonia', 0)),
      'canoe': ('Canoë', join(C0('Canoë', 1), C0('Canoë', 0))), 'ogilvie-w': ('Ogilvie Brook', C0('Ogilvie Brook', 0)), 'ogilvie': ('Ogilvie Brook', C0('Ogilvie Brook', 1)), 'bunny-hop': ('Bunny Hop', C0('Bunny Hop', 0)),
      'hawk': ('Hawk', C0('Hawk', 1)), 'hawk-cut': ('Hawk', C0('Hawk', 0)), 'scout': ('Scout', C0('Scout', 0)), 'john-howard': ('John Howard', jhA), 'john-howard-shore': ('John Howard', jhB), 'anguille': ('Anguille', C0('Anguille', 0)),
      'malcolm': ("Malcolm's Way", C0("Malcolm's Way", 0, True)), 'vince-w': ("Vince's Walk", C0("Vince's Walk", 2)), 'vince-rail': ("Vince's Walk", C0("Vince's Walk", 0)), 'vince-e': ("Vince's Walk", C0("Vince's Walk", 1)), 'vince-elmwood': ("Vince's Walk", C0("Vince's Walk", 3)), 'elmwood-trail': ('Elmwood Trail', C0('Elmwood Trail', 0))}
TRL = {k: trail(n, l) for k, (n, l) in LN.items()}
def at(k, p):  # distance along trail k of the point nearest to p
    q, s = TRL[k][2], TRL[k][4]; return float(s[np.hypot(q[:, 0]-p[0], q[:, 1]-p[1]).argmin()])
KD = {'conif': 'spruce and fir', 'mix-c': 'mixed wood, mostly spruce and fir', 'mix-b': 'mixed wood, mostly maple, birch and aspen', 'broad': 'maple, birch and aspen', 'young': 'young trees and shrubs', 'marsh': 'open sedge marsh', 'bog': 'bog with scattered low spruce', 'open': 'open ground', 'water': 'water'}
def seg(k, a, b):
    q, y, s = TRL[k][2:]; m = (s >= a-1) & (s <= b+1); p = q[m]; t = np.gradient(p, axis=0); t /= np.maximum(1e-6, np.hypot(t[:, 0], t[:, 1]))[:, None]; nr = np.c_[-t[:, 1], t[:, 0]]; p, nr = p[::2], nr[::2]; o = {}
    for nm, g in (('left', -1), ('right', 1)):
        e, f, w = side(p, nr, g, 2, 8), side(p, nr, g, 8, 30), water(p, nr, g); far = side(p, nr, g, 30, 60)
        wd = [w[1], w[0]]; o[nm] = {'stand': KD[f['k']], 'h': round(max(f['h'], e['h'])), 'evergreen': round(min(1, f['gr']*1.25), 1), 'closed_from_m': 1 if e['cov'] > .85 else 3 if e['cov'] > .5 else 8, 'far': KD[far['k']]}
        if w[1] < 120: o[nm]['water_m'] = [round(w[1]), round(w[0]) if w[0] < 200 else None]
    c = over(p); yy = y[m]
    return {'from': [round(float(v), 1) for v in q[m][0]], 'to': [round(float(v), 1) for v in q[m][-1]], 'len': round(b-a), 'heading': round(math.degrees(math.atan2(q[m][-1, 0]-q[m][0, 0], q[m][0, 1]-q[m][-1, 1])) % 360), 'y': [round(float(yy[0]), 1), round(float(yy.min()), 1), round(float(yy.max()), 1), round(float(yy[-1]), 1)], 'sky': 'closed' if c > .9 else 'mostly closed, sun flecks' if c > .7 else 'half open' if c > .35 else 'open', **o}
def shore_seg(a, b):
    i = np.arange(int(a/5), int(b/5)) % len(P); g = GRN[i][:, (o_ > 10) & (o_ < 45)]; h = H[i][:, (o_ > 10) & (o_ < 45)]
    with np.errstate(all='ignore'):
        return {'line': [[round(float(P[j, 0]), 1), round(float(P[j, 1]), 1)] for j in i[::4]], 'len': round(b-a), 'open_fringe_m': [round(float(np.percentile(FR[i], v))) for v in (10, 50, 90)], 'trees_h': round(float(np.nanpercentile(np.where(h > 3, h, np.nan), 80))) if (h > 3).any() else 0, 'tree_cover': round(float(np.nanmean(h > 3)), 1), 'evergreen': round(min(1, float(g.mean())*1.25), 1), 'bank_m': {'5 m inland': round(float(np.nanmedian(Y[i][:, 3])-46.1), 1), '20 m': round(float(np.nanmedian(Y[i][:, 13])-46.1), 1), '40 m': round(float(np.nanmedian(Y[i][:, 26])-46.1), 1)}}
o_ = o
def skyline(x, z, base=None, eye=1.7, azs=range(0, 360, 10), near=25):
    out = []
    for a in azs:
        r = ray(x, z, a, eye, True, 3500, near, base)
        if r is None: continue
        ds, X_, Z_, s_, t, v = r; w = shapely.contains_xy(LAKE, X_, Z_)
        if not w.any() or ds[w.argmax()] > 60: continue
        i0 = w.argmax(); i1 = i0+np.argmax(~w[i0:]) if (~w[i0:]).any() else len(w)-1; j = i1+int(np.argmax(t[i1:])) if i1 < len(t) else i1
        k = int(np.argmax(t)) if t.argmax() >= i1 else j; e = float(green(X_[k], Z_[k]))/255 if Z_[k] > -8890 and X_[k] < 3090 else None
        out.append([a, round(float(ds[i1])), round(math.degrees(math.atan(float(t[k]))), 1), round(float(ds[k])), round(float(s_[k])-46.1), None if e is None else round(min(1, e*1.25), 1)])
    return out
def write(name, obj):
    f = os.path.join(HERE, name); json.dump(obj, open(f, 'w'), separators=(',', ':'), ensure_ascii=False); return os.path.getsize(f)
def dense(L): return [[round(float(a), 1) for a in p] for p in L]
if __name__ == '__main__':
    # ---- lake, bank and trees ----
    tr = np.array(json.load(open('/tmp/irw/trees.json'))); kc = kcls(tr[:, 0], tr[:, 1]); ev = np.where(kc == 4, tr[:, 3] > .18, tr[:, 3] > .28)
    names = [n for n in LN if n != 'elmwood-trail']; allL = [LineString(TRL[n][2]) for n in names]; U = unary_union(allL); d = np.array([U.distance(Point(t[0], t[1])) for t in tr]); ds = np.array([LAKE.exterior.distance(Point(t[0], t[1])) for t in tr])
    keep = d > .9; T_ = [[float(a[0]), float(a[1]), round(float(a[2])+ (1.5 if a[2] > 3 else 1), 1), int(e)] for a, e, k in zip(tr, ev, keep) if k]
    print('trees', len(T_), write('irishtown-trees.json', {'area': 'irishtown-trees', 'what': 'Single trees along the trails (14 m each side), along the lake shore (18 m) and at the dam, the entrance lots, Tankville School, the boardwalk, the causeway and the canoe launch.', 'method': 'Tops found in the 1 m LiDAR surface minus ground (GeoNB, flown 2015-2018, partly 2024); evergreen or leafy from the leafless City photo of spring 2026. Only trees that reach the canopy: small firs and shrubs below them are not in the list.', 'fields': ['x', 'z', 'height m (LiDAR plus 1.5 m growth)', '1 = evergreen, 0 = leafy'], 'accuracy': '1 m in plan, 1-2 m in height; evergreen mark right for about 4 of 5; trees felled or fallen since the flight may still be listed', 'crown_radius': 'evergreen 0.11 x height, leafy 0.18 x height, white pine over 21 m 0.2 x height', 'trees': T_, 'source': 'GeoNB / Service New Brunswick (Open Government Licence - New Brunswick); City of Moncton aerial photo 2026'}))
    # ---- stand map ----
    import pickle; S_ = pickle.load(open('/tmp/irw/stands.pkl', 'rb')); lim = box(-450, -9740, 3100, -5560); lines = U.union(LAKE.exterior); R = []
    for s in S_:
        q = s['poly'].intersection(lim)
        for g in getattr(q, 'geoms', [q]):
            if g.geom_type != 'Polygon' or g.area < 900: continue
            h = s['h'][s['h'] > 1.5]; wood = s['type'] in ('conifer', 'mixed, mostly conifer', 'mixed, mostly broadleaf', 'broadleaf', 'young or low wood', 'bog scrub')
            R.append({'type': s['type'], 'p': [v for c in list(g.exterior.coords)[:-1] for v in (round(c[0]), round(c[1]))], **({'h': [[v for c in list(r.coords)[:-1] for v in (round(c[0]), round(c[1]))] for r in g.interiors]} if g.interiors else {}), 'ha': round(g.area/1e4, 2), **({'height_m': [round(float(np.percentile(h, 50))), round(float(np.percentile(h, 90)))]} if wood and len(h) else {}), 'cover': round(float(s['cov'].mean()), 2) if len(s['cov']) else None, 'near_trail_or_shore': bool(g.distance(lines) < 60)})
    R.sort(key=lambda r: (not r['near_trail_or_shore'], -r['ha'])); print('stands', len(R), write('irishtown-stands.json', {'area': 'irishtown-stands', 'what': 'Stand map of the park and of the strip north of the game map: x -450..3100, z -9740..-5560. Water is left out (use the lake outline). Polygons can share edges; order: those within 60 m of a trail or the shore first.', 'types': {'conifer': 'balsam fir, red, white and black spruce, a few pines; dark, closed, stems 2-3 m apart, bare below, moss', 'mixed, mostly conifer': 'fir and spruce with red maple, paper and yellow birch', 'mixed, mostly broadleaf': 'red maple, birch, aspen with fir, spruce and white pine', 'broadleaf': 'red maple, aspen, birch, some beech, striped maple below; light, ferns', 'young or low wood': 'under 7 m: young birch, aspen, fir, alder', 'bog scrub': 'leatherleaf and sheep laurel with stunted black spruce and tamarack 2-6 m', 'marsh': 'sedge and reed grass, open water threads, single shrubs', 'open ground': 'fields, airfield, lawns, lots, roads'}, 'fields': {'p': 'outline x,z,x,z,...', 'h': 'holes', 'height_m': 'median and 90th percentile, LiDAR 2015-18; add 1-2 m', 'cover': 'share of ground under trees over 3 m'}, 'accuracy': 'borders 5-10 m; kinds from colour of the leafless photo of spring 2026; cutting after the LiDAR flight is not removed (cut strips E of x 2750, N of z -8900)', 'source': 'GeoNB LiDAR heights (OGL-NB); City of Moncton aerial photo 2026', 'stands': R}))
    # ---- heights ----
    N = np.load('/tmp/irw/ndem.npy'); GX, GZ = M['x0'], M['z0']; rows = 170; A = N[400-rows:400]  # rows z = GZ-10*rows ... GZ-10
    assert A.shape == (rows, hm['nx']); open(os.path.join(HERE, 'irishtown-height-north.binz'), 'wb').write(zlib.compress(np.round(A*100).astype('<i2').tobytes(), 9))
    ix0, ix1 = int(math.ceil((-560-GX)/10)), int((3560-GX)/10); nz = int((-5530-GZ)/10)+1; xs = GX+10*np.arange(ix0, ix1+1); zs = GZ+10*np.arange(nz); xx, zz = np.meshgrid(xs, zs)
    # mean of the 2 m grid within 10 m cell, but lake cells = 46.1 and shore cells keep land and water apart
    off = np.arange(-4, 5, 2.); B = np.mean([smp(D, xx+a, zz+b) for a in off for b in off], 0); B[shapely.contains_xy(LAKE.buffer(-3), xx, zz)] = 46.1
    open(os.path.join(HERE, 'irishtown-height-park.binz'), 'wb').write(zlib.compress(np.round(B*100).astype('<i2').tobytes(), 9)); seam = GH[0]-N[400]
    # finer patch round dam and brook valley, 2.5 m
    fx = np.arange(620, 900.1, 2.5); fz = np.arange(-6260, -5840+.1, 2.5); FXX, FZZ = np.meshgrid(fx, fz); F = smp(D, FXX, FZZ); open(os.path.join(HERE, 'irishtown-height-dam.binz'), 'wb').write(zlib.compress(np.round(F*100).astype('<i2').tobytes(), 9))
    HT = {'format': 'zlib-compressed little-endian int16, unit 0.01 m, row by row from north to south, each row west to east: the same as public/data/height.binz', 'datum': 'CGVD2013 metres (GeoNB LiDAR ground, 1 m, averaged)',
          'north': {'file': 'irishtown-height-north.binz', 'nx': int(hm['nx']), 'nz': rows, 'step': 10, 'x0': GX, 'z0': GZ-10*rows, 'z_last_row': GZ-10, 'use': 'put these rows in front of the first row of height.binz: the grid stays aligned, z0 becomes %.4f and nz %d' % (GZ-10*rows, hm['nz']+rows)},
          'park': {'file': 'irishtown-height-park.binz', 'nx': len(xs), 'nz': nz, 'step': 10, 'x0': float(xs[0]), 'z0': GZ, 'first_column_in_height_binz': ix0, 'use': 'LiDAR in place of the old heights inside the present map, columns %d to %d, rows 0 to %d; lake cells are 46.1' % (ix0, ix1, nz-1)},
          'dam': {'file': 'irishtown-height-dam.binz', 'nx': len(fx), 'nz': len(fz), 'step': 2.5, 'x0': 620, 'z0': -6260, 'use': 'finer ground for dam, spillway and brook valley'},
          'seam': {'what': 'old game height minus LiDAR along the present north edge (row z %.2f), mean per 200 m from x0' % GZ, 'values': [round(float(seam[i:i+20].mean()), 1) for i in range(0, len(seam), 20)], 'advice': 'the old ground is wrong by -17 to +7 m here. Fade the difference out: h = LiDAR + seam(x) * max(0, 1 - d/300), d = metres north of the old edge, but no fade between x -560 and 3560, where the park patch replaces the old ground as well; at the outer edges of the park patch fade over 300 m into the old heights.'}}
    for k in ('north', 'park', 'dam'): HT[k]['bytes'] = os.path.getsize(os.path.join(HERE, HT[k]['file']))
    # ---- extension: OSM and City lines north of the edge ----
    bx = box(-1250, GZ-10*rows, 3150, GZ); osmd = osm; W = {w['id']: w for w in osmd['W']}; ar, rd, ln, bl = [], [], [], []; flat = lambda c: [round(float(v), 1) for q in c for v in (q[0], q[1])]
    AK = ('natural', 'landuse', 'leisure', 'amenity', 'water', 'wetland', 'aeroway'); drop = lambda t: {k: v for k, v in t.items() if not k.startswith(('name:source', 'source', 'phone', 'email', 'fax', 'website'))}
    def addarea(i, t, G):
        G = G.buffer(0).intersection(bx)
        for g in getattr(G, 'geoms', [G]):
            if g.geom_type == 'Polygon' and g.area > 20: ar.append({'id': i, 'a': round(g.area), 'p': flat(list(g.exterior.coords)[:-1]), **({'h': [flat(list(r.coords)[:-1]) for r in g.interiors if Polygon(r).area > 20]} if g.interiors else {}), 't': drop(t)})
    skipped = []
    for w in osmd['W']:
        p = [q for q in w['p'] if q]; t = w['t']
        if len(p) < 2 or w.get('x'): continue
        l = LineString(p)
        if not l.intersects(bx): continue
        if 'highway' in t:
            if 'area' in t: continue
            g = l.intersection(bx)
            for q in (getattr(g, 'geoms', [g])):
                if q.geom_type == 'LineString' and q.length > 1: rd.append({'id': w['id'], 'p': flat(q.coords), 't': drop(t), 'whole': bool(q.length > l.length-1)})
        elif 'building' in t and len(p) > 3: bl.append({'id': w['id'], 'p': flat(p[:-1]), 't': drop(t)})
        elif any(k in t for k in AK) and p[0] == p[-1] and len(p) > 3 and w['id'] != 70809533: addarea(w['id'], t, Polygon(p))
        elif any(k in t for k in ('waterway', 'power', 'barrier', 'railway', 'abandoned:railway')):
            g = l.intersection(bx)
            for q in (getattr(g, 'geoms', [g])):
                if q.geom_type == 'LineString' and q.length > 1: ln.append({'id': w['id'], 'p': flat(q.coords), 't': drop(t)})
    from shapely.ops import polygonize
    for r in osmd['R']:
        if r['t'].get('type') != 'multipolygon' or 'note' in r: continue
        if any(m[0] not in W or None in W[m[0]]['p'] for m in r['m']): skipped.append(r['id']); continue
        out = list(polygonize(unary_union([LineString(W[m[0]]['p']) for m in r['m'] if m[1] != 'inner']))); inn = list(polygonize(unary_union([LineString(W[m[0]]['p']) for m in r['m'] if m[1] == 'inner']))) if any(m[1] == 'inner' for m in r['m']) else []
        G = unary_union(out).buffer(0).difference(unary_union(inn).buffer(0)) if inn else unary_union(out)
        if G.intersects(bx): addarea(r['id'], r['t'], G)
    pts = [{'id': n['id'], 'x': n['x'], 'z': n['z'], 't': drop(n['t'])} for n in osmd['N'] if bx.contains(Point(n['x'], n['z']))]
    cy = lambda L_: [{'p': flat(q.coords), **e} for f, e in L_ for r in f['g'] for g in [LineString(r).intersection(bx)] for q in getattr(g, 'geoms', [g]) if q.geom_type == 'LineString' and q.length > 2]
    cw = cy([(f, {}) for f in c2['Water_Courses']]); cr = cy([(f, {'name': ' '.join(str(f['a'].get(k, '')) for k in ('STNAME', 'STTYPE')).strip()}) for f in c2['Road_Centerline']])
    wa = [{'kind': 'pond' if f['a'].get('FCODE') == 'pond' else 'water', 'level': round(float(np.median(smp(D, *np.array(f['g'][0]).T))), 1) if min(q[1] for q in f['g'][0]) > -9090 else None, 'p': flat(f['g'][0][:-1])} for f in c2['Water_Bodies'] if f['a'].get('NAME') != 'Irishtown Reservoir' and Polygon(f['g'][0]).intersects(bx)]
    we = [{'kind': f['a']['FCODE'].lower(), 'p': flat(f['g'][0][:-1])} for f in c2['Wetlands'] if Polygon(f['g'][0]).buffer(0).intersects(bx)]
    cb = [{'p': flat(f['g'][0][:-1])} for f in c2['Buildings'] if f.get('g') and Polygon(f['g'][0]).buffer(0).intersects(bx)]
    ex = {'area': 'irishtown-extension', 'what': 'Everything needed to continue the map north of z %.2f to z %.2f, x -1250..3150.' % (GZ, GZ-10*rows), 'units': 'game metres, x east, z south, p = x,z,x,z,... (outlines not closed)', 'licence': {'osm': '© OpenStreetMap contributors, ODbL; OSM map API, read 24 December 2026', 'city': 'City of Moncton open data (credit the City), read 24 December 2026', 'heights': 'GeoNB / Service New Brunswick, Open Government Licence - New Brunswick'},
          'heights': HT, 'osm': {'areas': ar, 'ways': rd, 'lines': ln, 'buildings': bl, 'points': pts, 'note': 'Cut at the box. "whole" false = the way goes on beyond it, mostly into the present map: join at the edge. The lake (70809533) is left out: use the outline in irishtown.json. Big wood relations are included, cut at the box; the stand map (irishtown-stands.json) is newer and finer for the woods.'},
          'city': {'watercourses': cw, 'ponds': wa, 'wetlands': we, 'road_centrelines': cr, 'building_outlines': cb, 'note': 'City brooks, ponds and wetlands are much finer than the map (old CanVec): prefer them.'}, 'woods': 'irishtown-stands.json, all polygons with z < %.0f' % GZ, 'trails': "irishtown.json: malcolm, vince-elmwood, vince-w, vince-rail, elmwood-trail"}
    print('extension', write('irishtown-extension.json', ex), {k: len(v) for k, v in ex['osm'].items() if isinstance(v, list)}, {k: len(v) for k, v in ex['city'].items() if isinstance(v, list)}, 'skipped', skipped); print({k: HT[k]['bytes'] for k in ('north', 'park', 'dam')}, HT['park'], HT['north'])
