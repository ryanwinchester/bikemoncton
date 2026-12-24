"""Works out the ground, water and trails of Centennial Park -> src/core/centennial-map.js.
Input: docs/survey/src/centennial-open.json (City of Moncton open data: 1 m contour lines, trails, water bodies; Open Data Terms of Use) and the
survey's own measurements (docs/survey/src/centennial_*.py). Run again only if public/terrain/height.binz or the survey changes: python3 tools/centennial-ground.py"""
import json, zlib, os, sys, math, importlib.util, numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sl
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
def mod(n):
    s = importlib.util.spec_from_file_location(n, R + 'docs/survey/src/' + n + '.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
A, B = mod('centennial_areas'), mod('centennial_bowl')
O = json.load(open(R + 'docs/survey/src/centennial-open.json'))
M = json.load(open(R + 'public/data/meta.json')); H = M['height']; X0, Z0, NX, NZ = M['x0'], M['z0'], H['nx'], H['nz']
S = 2.5; BX = (-4320, -480, -2540, 600); nx = int((BX[2] - BX[0]) / S) + 1; nz = int((BX[3] - BX[1]) / S) + 1
LAKE = 9.6

# ---------- 1. fine ground from the contour lines: the smoothest surface through them
def fine():
    W = np.zeros((nz, nx)); V = np.zeros((nz, nx))
    def put(x, z, e, k=1.):
        i = np.round((np.asarray(x) - BX[0]) / S).astype(int); j = np.round((np.asarray(z) - BX[1]) / S).astype(int); ok = (i >= 0) & (j >= 0) & (i < nx) & (j < nz); np.add.at(W, (j[ok], i[ok]), k); np.add.at(V, (j[ok], i[ok]), k * e)
    # places rebuilt since the lines were drawn: the pool ground of 2020
    gx, gz = np.meshgrid(np.arange(nx) * S + BX[0], np.arange(nz) * S + BX[1]); pool = inside([v for q in [[-3046, 290], [-2972, 290], [-2968, 352], [-3006, 384], [-3032, 384], [-3046, 356]] for v in q], gx, gz)
    for e, p in O['contours']:
        for (ax, az), (bx, bz) in zip(p, p[1:]):
            n = max(1, int(math.hypot(bx - ax, bz - az))); t = np.arange(n + 1) / n; put(ax + (bx - ax) * t, az + (bz - az) * t, e)
    W[pool] = 0; V[pool] = 0
    for x in np.arange(-3036, -2984, 5):
        for z in np.arange(300, 366, 5):
            if inside([v for q in [[-3015, 298], [-2981, 345], [-3009, 361], [-3014, 367], [-3022, 366], [-3030, 350], [-3038, 337], [-3036, 329], [-3027, 323], [-3029, 312]] for v in q], np.array([x]), np.array([z]))[0]: put([x], [z], 17.7)
    w = np.minimum(W, 1.) * 4; t = np.where(W > 0, V / np.maximum(W, 1e-9), 0)
    def d2(n): m = sp.diags([np.ones(n - 1), -2 * np.ones(n), np.ones(n - 1)], [-1, 0, 1]).tolil(); m[0, 0] = m[-1, -1] = -1; return m
    L = (sp.kron(sp.eye(nz), d2(nx)) + sp.kron(d2(nz), sp.eye(nx))).tocsr(); return sl.spsolve((L.T @ L - .02 * L + sp.diags(w.ravel())).tocsc(), (w * t).ravel()).reshape(nz, nx)
def inside(p, x, z):
    c = np.zeros(np.shape(x), bool); n = len(p)
    for i in range(0, n, 2):
        j = (i - 2) % n; a, b = p[i + 1], p[j + 1]
        if a == b: continue
        c ^= ((a > z) != (b > z)) & (x < (p[j] - p[i]) * (z - a) / (b - a) + p[i])
    return c
h = fine()
def at(x, z, g=None):
    g = h if g is None else g; fx = min(max((x - BX[0]) / S, 0), nx - 1.001); fz = min(max((z - BX[1]) / S, 0), nz - 1.001); i, j = int(fx), int(fz); u, v = fx - i, fz - j
    return (g[j, i] * (1 - u) + g[j, i + 1] * u) * (1 - v) + (g[j + 1, i] * (1 - u) + g[j + 1, i + 1] * u) * v

# ---------- 2. what has to be added to the game's own 10 m grid, fading out round the edge of the lines
q = np.frombuffer(zlib.decompress(open(R + 'public/terrain/height.binz', 'rb').read()), np.int16).astype(float).reshape(NZ, NX); T = np.cumsum(np.cumsum(q, 0), 1) * .02
OUT = 420; i0 = int((BX[0] - OUT - X0) / 10); i1 = int((BX[2] + OUT - X0) / 10); j0 = int((BX[1] - OUT - Z0) / 10); j1 = int((BX[3] + 260 - Z0) / 10); w, hh = i1 - i0 + 1, j1 - j0 + 1
want = np.zeros((hh, w)); known = np.zeros((hh, w), bool)
from scipy.ndimage import gaussian_filter, distance_transform_edt, spline_filter
hs = gaussian_filter(h, 1.2)
for j in range(hh):
    for i in range(w):
        x, z = X0 + (i0 + i) * 10, Z0 + (j0 + j) * 10
        if BX[0] + 20 <= x <= BX[2] - 20 and BX[1] + 20 <= z <= BX[3] - 20: known[j, i] = True; want[j, i] = at(x, z, hs)
TT = T[j0:j1 + 1, i0:i1 + 1]
dist, near = distance_transform_edt(~known, return_indices=True); D0 = np.where(known, want - TT, 0); D0 = D0[near[0], near[1]]; sm = gaussian_filter(D0, 4); D0 = np.where(known, D0, D0 + (sm - D0) * np.minimum(1, dist / 5))
XX = X0 + (i0 + np.arange(w)) * 10; ZZ = Z0 + (j0 + np.arange(hh)) * 10; GX, GZ = np.meshgrid(XX, ZZ)
st = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
fade = 1 - st(0, 38, dist)
jones = st(395, 470, GZ + (GX + 2800) * .30) * st(-2960, -2900, GX)  # Jones Lake keeps the level it has: only its north bank rises to the boulevard
fade *= 1 - jones
D = D0 * fade; D[0] = D[-1] = 0; D[:, 0] = D[:, -1] = 0
new = TT + D
# the game draws a smooth curve over the grid that rounds everything off: sharpen first, so that the curve itself passes through the true heights
coef = spline_filter(new, order=3, mode='mirror'); near2 = st(0, 6, distance_transform_edt(known)); D = np.where(known, D + (coef - new) * near2, D); D = np.clip(np.round(D / .02), -2000, 2000).astype(int)
print('grid', w, hh, 'added', D.min() * .02, D.max() * .02)
def spl(g, x, z):  # what the game will show
    fx, fz = (x - X0) / 10 - i0, (z - Z0) / 10 - j0; i, j = int(fx), int(fz); u, v = fx - i, fz - j; b = lambda u: np.array([(1 - u) ** 3, 4 - 6 * u * u + 3 * u ** 3, 1 + 3 * u + 3 * u * u - 3 * u ** 3, u ** 3]) / 6; return b(v) @ g[j - 1:j + 3, i - 1:i + 3] @ b(u)
G = TT + D * .02; e = [spl(G, x, z) - at(x, z) for x in np.arange(-3600, -2620, 23) for z in np.arange(-380, 500, 23)]; print('against the lines: mean %.2f rms %.2f worst %.2f' % (np.mean(e), np.std(e), np.max(np.abs(e))))
ch = ''.join(chr(c) for c in range(35, 127) if chr(c) not in '\\`$'); BASE = len(ch)
ZERO = BASE * BASE // 2; grid = ''.join(ch[(int(v) + ZERO) // BASE] + ch[(int(v) + ZERO) % BASE] for v in D.ravel())

# ---------- 3. water
def dp(p, eps):
    if len(p) < 3: return p
    k = [False] * len(p); k[0] = k[-1] = True; stack = [(0, len(p) - 1)]
    while stack:
        a, b = stack.pop(); m, mi = 0, -1; dx, dz = p[b][0] - p[a][0], p[b][1] - p[a][1]; l2 = dx * dx + dz * dz
        for i in range(a + 1, b):
            t = max(0, min(1, ((p[i][0] - p[a][0]) * dx + (p[i][1] - p[a][1]) * dz) / l2)) if l2 else 0; d = math.hypot(p[i][0] - p[a][0] - t * dx, p[i][1] - p[a][1] - t * dz)
            if d > m: m, mi = d, i
        if m > eps: k[mi] = True; stack += [(a, mi), (mi, b)]
    return [q for q, f in zip(p, k) if f]
pairs = lambda f: [(f[i], f[i + 1]) for i in range(0, len(f), 2)]; r1 = lambda v: round(v + 0., 1)
def ring(f, eps):
    p = pairs(f)
    if p[0] == p[-1]: p = p[:-1]
    k = max(range(len(p)), key=lambda i: math.dist(p[0], p[i])); return [c for c in dp(p[:k + 1], eps)[:-1] + dp(p[k:] + p[:1], eps)[:-1]]
fl = lambda p: [r1(v) for c in p for v in c]
WS = []
for wb in O['water']:
    p = wb['p'][0]; X = p[::2]
    if wb['e'] == 9 or max(X) < BX[0]: continue
    island = [fl(A.LAKE['island'])] if len(p) > 600 and wb['e'] == 10 else []; pts = ring(p, .5)
    if wb['e'] == 11:  # the creek above the park road falls 8 m, so its level follows the valley floor
        lv = [[r1(x), r1(z), at(x, z, hs) - .55] for x, z in pts[::4] if x > BX[0] + 5]
        low = [min(o[2] for o in lv if math.dist(o[:2], q[:2]) < 28) for q in lv]
        for q, v in zip(lv, low): q[2] = v
        for _ in range(3):
            v = [float(np.mean([o[2] for o in lv if math.dist(o[:2], q[:2]) < 45])) for q in lv]
            for q, k in zip(lv, v): q[2] = k
        for q in lv: q[2] = round(q[2], 2)
    else: lv = LAKE if wb['e'] == 10 else round(wb['e'] - .45, 2)
    WS.append({'n': 'Centennial Lake' if island else 'Jonathan Creek', 'l': lv, 'p': fl(pts), 'h': island})
WS.append({'n': 'Jonathan Creek', 'l': 9.8, 'p': fl(A.WETLAND['side_pond']), 'h': []})

# ---------- 4. paths: [name, width, surface, points]
P = []; add = lambda n, w, s, p: P.append(dict(n=n, w=w, s=s, p=[tuple(map(float, c[:2])) for c in p])); rd = 'compacted_red'
LK = {'Colvert': ('Colvert', 3.1, 'asphalt'), 'Carcajou': ('Carcajou', 3.2, rd), 'Martre': ('Martre', 3.2, rd), 'Lynx': ('Lynx', 3.2, rd), 'Porc-Épic': ('Porc-Épic', 3.2, rd), 'Écureuil': ('Écureuil', 3, rd), 'Hibou': ('Hibou', 3, rd), 'Lapin': ('Lapin', 3, rd), 'Muskrat': ('Muskrat', 3.4, 'compacted'), 'Orignal': ('Orignal', 3.5, rd), 'Viceroy': ('Viceroy', 5, rd), 'Viceroy Access': ('Viceroy', 4, rd), 'Lynx Access': ('Lynx', 2.4, rd), 'Firebreak Access': ('', 4, rd), 'Rotary Lodge Access': ('', 3, rd), 'Colvert Access': ('', 2.6, 'compacted')}
bowl = lambda a: -3245 < a[0] < -3025 and -60 < a[1] < 95
for t in O['trails']:
    if t['pk'] != 'CENTENNIAL' or t['n'] not in LK: continue
    for f in t['p']:
        p = pairs(f); n, w_, s = LK[t['n']]
        if t['n'] != 'Colvert' and bowl(p[0]) and bowl(p[-1]) or t['n'] == 'Colvert Access' and (p[0][0] < -2950 and p[-1][1] < 60 or p[0][0] > -2800) or t['n'] == 'Firebreak Access' and p[0][1] > 300: continue
        if n == 'Viceroy' and t['s'] == 'TAILINGS' or t['n'] == 'Viceroy Access' and p[0][1] > 400: s = 'compacted'
        add(n, w_, s, p)
BD = B.BRIDGE['deck']
for p in B.BOWL['paths']: add('', p['w'], 'asphalt' if 'asphalt' in p.get('surface', '') else 'crushed', p['p'] + (p['p'][:1] if p.get('closed') else []))
PW = A.PICNIC_WOOD; add('', 2.6, 'asphalt', A.RAMP['path']); add('', 5, rd, PW['lane']['p']); add('', 4, rd, PW['lane_S'] + [[-2824, 160]]); add('', 2, 'concrete_red', PW['red_walk']['p']); add('', 5, 'asphalt', A.MONUMENTS['path']['p'][:-1] + [[-2713.5, 331.4]]); add('', 2.4, 'asphalt', [[-2713.5, 331.4], [-2711, 335.6], [-2704.8, 339.3], [-2694.5, 336.2], [-2686.5, 332.2]]); add('', 3, 'asphalt', A.MONUMENTS['link'] + [[-2731, 351.5]])
add('', 2.6, 'asphalt', A.SOUTH_WALL['link_E']); add('', 3, 'asphalt', [[-3050, 348], [-3054, 335], [-3053, 322], [-3045, 309], [-3031, 299], [-3028, 288]]); add('', 3, 'asphalt', [[-3050, 321], [-3038, 331]]); add('', 3, 'concrete', [[-3042, 362], [-3036, 371], [-3030, 378], [-3022, 382], [-3015, 376], [-3013, 366]]); add('', 5, 'concrete', [[-3042, 358], [-3030, 350]])
add('', 3, 'asphalt', [[-2999.5, 33.5], [-3022, 33.5], [-3031, 28]]); add('Grand Trunk', 3, 'gravel', [[-2796.6, -139.8], [-2798, -134.5]]); add('Grand Trunk', 3, 'gravel', [[-2802, -116.8], [-2812, -95]])
add('', 2, 'compacted', [[-2934, -113], [-2927.5, -98], [-2926, -84], [-2929.5, -70], [-2924, -61], [-2905, -53]])
for q in ([[-2852.6, 85.8], [-2847.5, 83.5], [-2843.4, 84.3]], [[-2870.8, 98.4], [-2872.8, 99.6]], [[-3035.6, 126.6], [-3036.2, 133], [-3037, 141]], [[-3035, 106.6], [-3034.5, 101.5]]): add('', 2, 'compacted', q)  # stair landings
# bridges and stairs: cut out of the paths and made decks of their own (kind, half width, ends)
BR = A.BRIDGES; DECKS = [('truss', 1.5, BD), ('timber', 1.25, BR['lynx_east']['p']), ('walk', 1.5, BR['lynx_boardwalk']['p']), ('timber', 1.25, BR['porc_epic']['p']), ('timber', 1.5, BR['grand_trunk']['p']), ('stairs', 1, [[-2853, 86], [-2859, 88.5], [-2864.4, 96.2], [-2870.5, 98.2]]), ('stairs', 1, [[-3035.5, 126], [-3035, 107]])]
seg = lambda p: sum(math.dist(a, b) for a, b in zip(p, p[1:]))
def dseg(c, a, b): dx, dz = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dz * dz or 1; t = max(0, min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / l2)); q = (a[0] + dx * t, a[1] + dz * t); return math.dist(c, q), t, q
for p in P:
    k = [p['p'][0]]
    for c in p['p'][1:]:
        if math.dist(c, k[-1]) > .4: k.append(c)
    p['p'] = k
Q = []
for p in P:
    parts = [p['p']]
    for kind, hw, d in DECKS:
        if kind == 'stairs': continue
        nxt = []
        for pp in parts:
            a, b = tuple(d[0]), tuple(d[-1]); best = [min(range(len(pp) - 1), key=lambda i: dseg(e_, pp[i], pp[i + 1])[0]) for e_ in (a, b)]; da, db = dseg(a, pp[best[0]], pp[best[0] + 1]), dseg(b, pp[best[1]], pp[best[1] + 1])
            if da[0] < 6 and db[0] < 6 and (best[0], da[1]) != (best[1], db[1]):
                if (best[0], da[1]) > (best[1], db[1]): best, a, b = best[::-1], b, a
                nxt += [pp[:best[0] + 1] + [a], [b] + pp[best[1] + 1:]]
            else: nxt.append(pp)
        parts = nxt
    for pp in parts:
        if len(pp) > 1 and seg(pp) > 1.5: Q.append({**p, 'p': pp})
P = Q
for p in P:  # the trail meets the eastern Lynx bridge straight on at both ends
    q = p['p']
    if q[0] == (-3758., -344.2): p['p'] = [q[0], (-3756.7, -345.4), (-3754.6, -345.3), (-3752.8, -343.2)] + [c for c in q[1:] if math.dist(c, q[0]) > 6]
    if q[-1] == (-3767.6, -334.1): p['p'] = [c for c in q[:-1] if math.dist(c, q[-1]) > 2.5] + [q[-1]]
for it in range(2):  # an end near another path becomes a point of that path
    for i, p in enumerate(P):
        for e_ in (0, -1):
            c = p['p'][e_]; best = None
            for j, o in enumerate(P):
                for k in range(len(o['p']) - 1):
                    if j == i and (k == 0 if e_ == 0 else k == len(o['p']) - 2): continue
                    d, t, q2 = dseg(c, o['p'][k], o['p'][k + 1])
                    if d < 2.2 + o['w'] / 2 and (not best or d < best[0]) and not (j == i and seg(o['p']) < 12): best = (d, j, k, t, q2)
            if best and best[0] > 1e-6:
                d, j, k, t, q2 = best; o = P[j]['p']; l = math.dist(o[k], o[k + 1])
                if t * l < 1.2: q2 = o[k]
                elif (1 - t) * l < 1.2: q2 = o[k + 1]
                else: o.insert(k + 1, q2)
                p['p'][e_] = q2
# heights along the paths, smoothed over the whole network
N = {}; key = lambda c: (round(c[0], 2), round(c[1], 2)); FIX = [((-3035.3, 69.3), 11.0), ((-3035.6, 84.3), 11.0)]
for p in P:
    f = [p['p'][0]]
    for a, b in zip(p['p'], p['p'][1:]):
        n = max(1, round(math.dist(a, b) / 4)); f += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n)] + [b]
    p['f'] = f = [c for i, c in enumerate(f) if i == 0 or key(c) != key(f[i - 1])]
    for c in f: N.setdefault(key(c), [at(*c) if BX[0] + 20 < c[0] < BX[2] - 20 and BX[1] + 20 < c[1] else float(spl(G, *c)), set()])
    for a, b in zip(f, f[1:]): N[key(a)][1].add(key(b)); N[key(b)][1].add(key(a))
fixed = {k: y for k in N for c, y in FIX if math.dist(k, c) < 2}
for k in N:  # never below the water's edge
    for wb in WS:
        lv = wb['l'] if not isinstance(wb['l'], list) else min(wb['l'], key=lambda q: math.dist(q[:2], k))[2]; pr = pairs(wb['p'])
        if any(dseg(k, a, b)[0] < 9 for a, b in zip(pr, pr[1:] + pr[:1])): N[k][0] = max(N[k][0], lv + .65)
Y = {k: v[0] for k, v in N.items()}
for it in range(40): Y = {k: fixed.get(k, (N[k][0] * .22 + sum(Y[o] for o in N[k][1]) / max(1, len(N[k][1]))) / 1.22) for k in N}
print('steepest paths', sorted(((round(float(abs(Y[a] - Y[b]) / math.dist(a, b)), 2), a) for a in N for b in N[a][1] if a < b), reverse=True)[:12])
PATHS = []
for p in P:
    f = p['f']; k3 = [(c[0], c[1], Y[key(c)]) for c in f]; keep = [0]
    for i in range(1, len(k3) - 1):  # drop points in a straight line of even slope
        a, c, b = k3[keep[-1]], k3[i], k3[i + 1]; d = dseg(c[:2], a[:2], b[:2])
        if len(N[key(f[i])][1]) > 2 or d[0] > .12 or abs(a[2] + (b[2] - a[2]) * d[1] - c[2]) > .06 or math.dist(a[:2], b[:2]) > 24: keep.append(i)
    keep.append(len(k3) - 1); PATHS.append([p['n'], p['w'], p['s'], [round(v, 2) if i % 3 == 2 else r1(v) for k in keep for i, v in enumerate(k3[k])]])
print('paths', len(PATHS), 'points', sum(len(p[3]) // 3 for p in PATHS), 'km %.1f' % (sum(seg(p['p']) for p in P) / 1000))
js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(R + 'src/core/centennial-map.js', 'w').write('// Generated by tools/centennial-ground.py: do not edit. Ground, water and trails of Centennial Park, measured from City of Moncton open data (contour lines, trails, water bodies; Open Data Terms of Use) and its aerial photos.\n'
  + f'export const LAKE = {LAKE}, GRID = {js({"i0": i0, "j0": j0, "w": w, "h": hh})};\n' + '// metres to add to the 10 m height grid, in steps of 2 cm, two characters each\n' + f'export const ADD = {js(grid)}, CH = {js(ch)};\n'
  + '// water: level (or [x, z, level] along the creek), outline, islands\nexport const WATERS = [\n  ' + ',\n  '.join(js(v) for v in WS) + '];\n' + '// [name, width, surface, x, z, height ...]\nexport const PATHS = [\n  ' + ',\n  '.join(js(v) for v in PATHS) + '];\n' + '// decks over water and stairs: kind, half width, points\nexport const DECKS = ' + js([[k, hw, fl(d)] for k, hw, d in DECKS]) + ';\n')
if len(sys.argv) > 1: np.save(sys.argv[1], h)
if len(sys.argv) > 1: print('worst spots', sorted(((round(spl(G, x, z) - at(x, z), 1), int(x), int(z)) for x in np.arange(-3600, -2620, 23) for z in np.arange(-380, 500, 23)), key=lambda q: -abs(q[0]))[:14])
