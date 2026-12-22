#!/usr/bin/env python3
"""Terrain preprocessing: public/data -> public/terrain (height.binz, net.binz, drive.binz, meta.json).

    pip install numpy scipy shapely && python3 tools/terrain-build.py

- Removes DEM terracing, fills the old too-wide river, solves one smooth height profile for the whole road and rail
  network (bridges clear what they cross, underpasses dip, level crossings are level), and pulls the ground towards it.
- Decides kerbs, sidewalks and paved frontage for every road sample, and gives each house a driveway.
Sampling rule shared with src/terrain/net.js: each original segment is cut in ceil(len/10) equal pieces.
"""
import json, math, os, zlib, collections
import numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sl, shapely
from scipy.ndimage import gaussian_filter
from shapely import STRtree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = f'{ROOT}/public/data'; OUT = f'{ROOT}/public/terrain'
L = lambda n: json.load(open(f'{D}/{n}.json'))
M, roads, rails, lines, areas, blds = L('meta'), L('roads'), L('rails'), L('lines'), L('areas'), L('buildings')
hm = M['height']; NX, NZ, ST = hm['nx'], hm['nz'], 10; X0, Z0 = M['x0'], M['z0']
H = np.frombuffer(zlib.decompress(open(f'{D}/height.binz', 'rb').read()), '<i2').reshape(NZ, NX).astype(np.float64)/100
RIVER_Y = 2.6; MARSH = 6.4
xy = lambda p: np.asarray(p, float).reshape(-1, 2)
gx, gz = np.meshgrid(X0+np.arange(NX)*ST, Z0+np.arange(NZ)*ST)
def grid(T, x, z):
    fx = np.clip((np.asarray(x)-X0)/ST, 0, NX-1.001); fz = np.clip((np.asarray(z)-Z0)/ST, 0, NZ-1.001); i, j = fx.astype(int), fz.astype(int); u, v = fx-i, fz-j
    return (T[j, i]*(1-u)+T[j, i+1]*u)*(1-v)+(T[j+1, i]*(1-u)+T[j+1, i+1]*u)*v

# ---------- water ----------
def poly(a): g = shapely.Polygon(xy(a['p']), [xy(h) for h in a.get('h', [])]); return g if g.is_valid else g.buffer(0)
waters = []
for k, a in enumerate(areas):
    t = a['t']
    if t.get('natural') == 'water' or t.get('landuse') in ('basin', 'reservoir'):
        g = poly(a)
        if g.is_empty: continue
        b = np.array([p for q in getattr(g, 'geoms', [g]) for p in q.exterior.segmentize(20).coords]); hb = grid(H, b[:, 0], b[:, 1])
        tidal = t.get('water') == 'river' or (np.percentile(hb, 50) < 7.5 and t.get('water') in ('stream', None, 'canal') and a['a'] > 5000)
        waters.append(dict(k=k, g=g, tidal=bool(tidal), y=RIVER_Y if tidal else float(np.percentile(hb, 12)-.45), p50=float(np.percentile(hb, 50)), p5=float(np.percentile(hb, 5)), p95=float(np.percentile(hb, 95)), a=a['a']))
river = shapely.unary_union([w['g'] for w in waters if w['tidal']]); shapely.prepare(river)
rm = shapely.contains_xy(river.buffer(6), gx, gz)
print('waters', len(waters)); print([(areas[w['k']]['id'], w['tidal'], w['a'], round(w['p5'], 1), round(w['p50'], 1), round(w['p95'], 1)) for w in waters if w['tidal'] or w['a'] > 8000])

# ---------- ground: normalised blur without the river ----------
land = np.maximum(H, MARSH-.6)
wt = (~rm).astype(float)
def nblur(a, s): q = gaussian_filter(wt, s); return gaussian_filter(a*wt, s)/np.maximum(q, 1e-6), q
T, q = nblur(land, 2.2); T2, q2 = nblur(land, 12); T = np.where(q > .02, T, np.where(q2 > 1e-4, T2, MARSH))
T = np.where(rm, np.minimum(T, MARSH+.8), T)

# ---------- road and rail samples ----------
key = {}; PX, PZ, seqs = [], [], []
def pt(k, x, z):
    if k is not None and k in key: return key[k]
    PX.append(x); PZ.append(z)
    if k is not None: key[k] = len(PX)-1
    return len(PX)-1
def cut(p, ks):
    ids = [pt(ks[0], *p[0])]
    for i in range(len(p)-1):
        n = max(1, math.ceil(math.hypot(*(p[i+1]-p[i]))/10-1e-9))
        for j in range(1, n): ids.append(pt(None, *(p[i]+(p[i+1]-p[i])*j/n)))
        ids.append(pt(ks[i+1], *p[i+1]))
    return np.array(ids)
LAM = dict(motorway=60, trunk=50, motorway_link=40, trunk_link=40, primary=38, secondary=38, tertiary=32, service=14)
at = {}; R1 = lambda q: (round(q[0], 1), round(q[1], 1))
for r in roads:
    if not r['car']: seqs.append(None); continue
    p = xy(r['p']); ids = cut(p, r['n'])
    for n, q in zip(r['n'], p): at[R1(q)] = key[n]
    seqs.append(dict(ids=ids, c=r['c'], lam=LAM.get(r['c'], 26), br=bool(r.get('bridge')), lv=r.get('layer', 1 if r.get('bridge') else 0), w=r['w'], tun=bool(r.get('tunnel')), rail=False))
nroad = len(seqs)
for r in rails:
    if r['t']['railway'] not in ('rail', 'disused'): seqs.append(None); continue
    p = xy(r['p']); ids = cut(p, [('x', at[R1(q)]) if R1(q) in at else ('r', *R1(q)) for q in p])
    seqs.append(dict(ids=ids, c='rail', lam=80, br='bridge' in r['t'], lv=int(float(r['t'].get('layer', 0))), w=3.4, tun='tunnel' in r['t'], rail=True))
PX, PZ = np.array(PX), np.array(PZ); N = len(PX); print('samples', N)
eq = [(v, k[1]) for k, v in key.items() if isinstance(k, tuple) and k[0] == 'x']; print('level crossings', len(eq))
T_ = grid(T, PX, PZ); rows, cols, vals, rhs = [], [], [], []; ne = 0
def add(c, v, b):
    global ne
    rows.extend([ne]*len(c)); cols.extend(c); vals.extend(v); rhs.append(b); ne += 1
arms = collections.defaultdict(list); br_pt = np.zeros(N, bool)
for s in seqs:
    if not s: continue
    ids = s['ids']; x, z = PX[ids], PZ[ids]; ds = np.maximum(np.hypot(np.diff(x), np.diff(z)), .5); s['ds'] = ds
    if s['br']: br_pt[ids[1:-1]] = True
    for i in range(len(ids)):
        w = (ds[i-1] if i else 0)/2+(ds[i] if i < len(ds) else 0)/2; wd = math.sqrt(w)*(.03 if s['br'] and 0 < i < len(ids)-1 else 1)*(2 if s['rail'] else 1)
        add([ids[i]], [wd], wd*T_[ids[i]])
    for i in range(1, len(ids)-1):
        a, b = ds[i-1], ds[i]; w = math.sqrt((a+b)/2)*s['lam']**2*2; add([ids[i-1], ids[i], ids[i+1]], [w/(a*(a+b)), -w/(a*b), w/(b*(a+b))], 0)
    for e, f in ((0, 1), (-1, -2)): arms[ids[e]].append((ids[f], ds[e], s['lam'], x[f]-x[e], z[f]-z[e]))
for n, A in arms.items():   # carry the grade through way joints: straightest pairs
    best = sorted((((a[3]*b[3]+a[4]*b[4])/(a[1]*b[1]), i, j) for i, a in enumerate(A) for j, b in enumerate(A) if i < j)); used = set()
    for c, i, j in best:
        if c > -.75 or i in used or j in used: continue
        used |= {i, j}; a, b = A[i][1], A[j][1]; w = math.sqrt((a+b)/2)*min(A[i][2], A[j][2])**2*2; add([A[i][0], n, A[j][0]], [w/(a*(a+b)), -w/(a*b), w/(b*(a+b))], 0)
for a, b in eq: add([a, b], [60, -60], 0)
# neighbours side by side share a level (ramps, dual carriageways, frontage lanes)
segA, segB, own = [], [], []
for k, s in enumerate(seqs):
    if s and not s['tun']: segA.append(s['ids'][:-1]); segB.append(s['ids'][1:]); own.append(np.full(len(s['ids'])-1, k))
segA, segB, own = map(np.concatenate, (segA, segB, own)); G = shapely.linestrings(np.stack([np.stack([PX[segA], PZ[segA]], -1), np.stack([PX[segB], PZ[segB]], -1)], 1)); tree = STRtree(G)
sbr = np.array([bool(s and s['br']) for s in seqs]); sw_ = np.array([s['w'] if s else 0 for s in seqs]); P = shapely.points(PX, PZ); powner = np.zeros(N, int)-1
for k, s in enumerate(seqs):
    if s: powner[s['ids']] = k
i, j = tree.query(P, predicate='dwithin', distance=14); ok = (own[j] != powner[i]) & (segA[j] != i) & (segB[j] != i) & (sbr[own[j]] == br_pt[i]) & (powner[i] >= 0); i, j = i[ok], j[ok]
d = shapely.distance(P[i], G[j]); ok = d < (sw_[powner[i]]+sw_[own[j]])/2+3; i, j, d = i[ok], j[ok], d[ok]; seen = {}
for a, b, dd in zip(i, j, d):
    k = (a, own[b])
    if k not in seen or dd < seen[k][1]: seen[k] = (b, dd)
for (a, _), (b, dd) in seen.items():
    t = shapely.line_locate_point(G[b], P[a], normalized=True); add([a, segA[b], segB[b]], [2.2, -2.2*(1-t), -2.2*t], 0)
print('ties', len(seen))
# crossings: upper must clear lower
cr = []; bi = np.nonzero(sbr[own])[0]; i, j = tree.query(G[bi], predicate='crosses'); i = bi[i]
for a, b in zip(i, j):
    U, V = seqs[own[a]], seqs[own[b]]
    if own[a] == own[b] or (V['br'] and V['lv'] >= U['lv']) or {segA[a], segB[a]} & {segA[b], segB[b]}: continue
    q = shapely.intersection(G[a], G[b])
    if q.geom_type != 'Point': continue
    t, u = shapely.line_locate_point(G[a], q, normalized=True), shapely.line_locate_point(G[b], q, normalized=True); cr.append((a, b, t, u, 7.6 if V['rail'] else 5.5 if U['rail'] else 6.4))
print('crossings', len(cr))
low = [k for k in np.nonzero(br_pt)[0] if river.contains(P[k])]   # over tidal water: well clear of high water
A0 = sp.csr_matrix((vals, (rows, cols)), (ne, N)); b0 = np.array(rhs); act, lact = {}, {}
for it in range(10):
    r_, c_, v_, bb = [], [], [], []; n = 0
    for k in act: a, b, t, u, cl = cr[k]; r_ += [n]*4; c_ += [segA[a], segB[a], segA[b], segB[b]]; v_ += [300*(1-t), 300*t, -300*(1-u), -300*u]; bb.append(300*cl); n += 1
    for k in lact: r_.append(n); c_.append(k); v_.append(200); bb.append(200*lact[k]); n += 1
    A = sp.vstack([A0, sp.csr_matrix((v_, (r_, c_)), (n, N))]) if n else A0; b = np.concatenate([b0, bb]); h = sl.spsolve((A.T@A).tocsc(), A.T@b); ch = 0
    for k, (a, b_, t, u, cl) in enumerate(cr):
        g = h[segA[a]]*(1-t)+h[segB[a]]*t-h[segA[b_]]*(1-u)-h[segB[b_]]*u
        if g < cl-.02 and k not in act: act[k] = 1; ch += 1
    for k in low:
        big = seqs[powner[k]]['ds'].sum() > 150; lim = 11. if big else 8.2
        if h[k] < lim-.02 and k not in lact: lact[k] = lim; ch += 1
    print(' pass', it, 'active', len(act), len(lact), 'new', ch, flush=True)
    if not ch: break
gr = np.concatenate([np.abs(np.diff(h[s['ids']]))/s['ds'] for s in seqs if s and not s['tun'] and s['c'] != 'service']); print('road grade p50 p95 p99 max', *np.round(np.percentile(gr, [50, 95, 99, 100]), 3))
for k, s in enumerate(seqs):
    if s and (np.hypot(PX[s['ids']]+252, PZ[s['ids']]-28) < 25).any(): print('subway', s['c'], s['br'], np.round(h[s['ids']], 1)[:14], np.round(T_[s['ids']], 1)[:14])

# ---------- pull the ground to the network ----------
dl = h-T_; use = np.zeros(N, bool)
for s in seqs:
    if s and not s['br'] and not s['tun']: use[s['ids']] = True
use &= dl > -1.2   # deep cuts keep their banks or walls
cw = np.zeros((NZ, NX)); cd = np.zeros((NZ, NX)); ii = np.clip(np.round((PX-X0)/ST).astype(int), 0, NX-1); jj = np.clip(np.round((PZ-Z0)/ST).astype(int), 0, NZ-1)
np.add.at(cw, (jj[use], ii[use]), 1); np.add.at(cd, (jj[use], ii[use]), dl[use]); a, b = gaussian_filter(cd, 1.6), gaussian_filter(cw, 1.6); T = T+a/np.maximum(b, .02)
q = np.round(T*50).astype(np.int32); q[:, 1:] = np.diff(q, axis=1); q[1:] = np.diff(q, axis=0)   # planar prediction
def binz(n, *arrs): z = zlib.compress(b''.join(x.tobytes() for x in arrs), 9); open(f'{OUT}/{n}.binz', 'wb').write(z); print(n, len(z)//1024, 'KB', flush=True)
os.makedirs(OUT, exist_ok=True); binz('height', q.astype('<i2'))

# ---------- water level and bank width, 10 m grids, plus merged outlines ----------
from scipy.ndimage import distance_transform_edt, maximum_filter
wl = np.zeros((NZ, NX)); wn = np.zeros((NZ, NX)); inr = np.zeros((NZ, NX))
for w in waters:
    g = w['g'].buffer(45); x0, z0, x1, z1 = g.bounds; i0, i1 = max(0, int((x0-X0)/ST)), min(NX, int((x1-X0)/ST)+2); j0, j1 = max(0, int((z0-Z0)/ST)), min(NZ, int((z1-Z0)/ST)+2); s_ = np.s_[j0:j1, i0:i1]
    shapely.prepare(w['g']); d = shapely.distance(w['g'], shapely.points(gx[s_], gz[s_])); m = d < 45; ww = np.where(m, 1/(1+(d/6)**4), 0); creek = areas[w['k']]['t'].get('water') == 'stream' and not w['tidal']
    y = np.maximum(RIVER_Y, np.minimum(RIVER_Y+1.25*np.maximum(0, T[s_]-MARSH), T[s_]-1.5)) if creek else w['y']; r = 2*w['g'].area/w['g'].length
    wl[s_] += ww*y; wn[s_] += ww; inr[s_] += ww*(np.clip(r*.45, 2.2, 18) if w['tidal'] or creek else 3.)
wl = np.where(wn > 0, wl/np.maximum(wn, 1e-9), 0); inr = np.where(wn > 0, inr/np.maximum(wn, 1e-9), 0)
binz('water', np.round(wl*100).astype('<i2'), np.round(inr*10).astype('u1'))
u = shapely.unary_union([w['g'] for w in waters]); wp = [[[round(c*10) for q in r.coords[:-1] for c in q] for r in (g.exterior, *g.interiors)] for g in getattr(u, 'geoms', [u])]
json.dump(wp, open(f'{OUT}/water.json', 'w'), separators=(',', ':'))

# ---------- kerbs (1), sidewalks right 2 / left 4, paved frontage right 8 / left 16 ----------
bp = np.array([shapely.Polygon(xy(b['p'])) for b in blds]); bt = STRtree(bp); bc = shapely.centroid(bp); ct = STRtree(bc); ba = shapely.area(bp)
ft = STRtree([shapely.LineString(xy(r['p'])) for r in roads if r.get('footway') == 'sidewalk'])
i, j = ct.query(P, predicate='dwithin', distance=75); dens = np.bincount(i, minlength=N); big = STRtree(bp[ba > 170]); out = []
stre = [k for k, s in enumerate(seqs[:nroad]) if s and s['c'] != 'service']; ss = np.isin(own, stre); stree = STRtree(G[ss]); sown = own[ss]
for k, s in enumerate(seqs):
    if not s: continue
    ids = s['ids']; n = len(ids); f = np.zeros(n, np.uint8)
    if not s['rail'] and s['c'] not in ('service', 'motorway', 'trunk', 'motorway_link', 'trunk_link', 'construction') and not s['tun']:
        r = roads[k]; x, z = PX[ids], PZ[ids]; tx, tz = np.gradient(x), np.gradient(z); l = np.hypot(tx, tz)+1e-9; nx_, nz_ = -tz/l, tx/l   # right-hand normal (z south)
        tag = r.get('sidewalk'); down = -950 < x.mean() < 650 and -480 < z.mean() < 520
        side = np.zeros(n, bool)
        for sd in (1, -1): side[ft.query(shapely.points(x+nx_*sd*(r['w']/2+3), z+nz_*sd*(r['w']/2+3)), predicate='dwithin', distance=4.5)[0]] = True
        close = np.zeros(n, bool); close[bt.query(P[ids], predicate='dwithin', distance=45)[0]] = True; core = math.hypot(x.mean()+300, z.mean()) < 3200
        if np.mean(dens[ids] >= 4) > .4 or np.mean(side) > .3 or (core and np.mean(close) > .5) or tag in ('both', 'left', 'right'):
            f |= 1; has = []
            for sd in (1, -1):
                o = r['w']/2+3.2; m = np.zeros(n, bool); m[ft.query(shapely.points(x+nx_*sd*o, z+nz_*sd*o), predicate='dwithin', distance=4.2)[0]] = True; has.append(m)
                if down and (s['c'] != 'residential' or r.get('name') in ('Rue Botsford Street', 'Rue Orange Lane', 'Rue Downing Street')):
                    o = r['w']/2+6.2; u = np.zeros(n); u[big.query(shapely.points(x+nx_*sd*o, z+nz_*sd*o), predicate='dwithin', distance=3.6)[0]] = 1
                    f[np.convolve(np.pad(u, 2, 'edge'), np.ones(5)/5, 'valid') > .45] |= 8 if sd == 1 else 16
            hs = zlib.crc32((r.get('name') or str(r['id'])).encode()); both = s['c'] in ('primary', 'secondary') or tag == 'both'
            for sd, m, bit in ((1, has[0], 2), (-1, has[1], 4)):
                want = both or tag == ('right' if sd == 1 else 'left') or (tag is None and s['c'] in ('residential', 'tertiary', 'unclassified', 'living_street') and bool(hs & 1) == (sd == 1))
                if want and tag != 'no' and np.mean(has[0] | has[1]) < .3:   # not where another street runs alongside
                    o = r['w']/2+2.2; a, b = stree.query(shapely.points(x+nx_*sd*o, z+nz_*sd*o), predicate='dwithin', distance=4.5); e = np.zeros(n, bool); e[a[sown[b] != k]] = True
                    e[:2] = e[-2:] = False; f[~m & ~e] |= bit
    out.append((h[ids], f))
hh = np.concatenate([np.diff(np.concatenate([[0], np.round(a*200)])) for a, _ in out]).astype('<i4')
binz('net', hh, np.concatenate([f for _, f in out]))
json.dump(dict(samples=int(len(hh)), riverY=RIVER_Y, marsh=MARSH, waters=[[w['k'], round(w['y'], 2), int(w['tidal'])] for w in waters]), open(f'{OUT}/meta.json', 'w'), separators=(',', ':'))

# ---------- driveways ----------
cand = [k for k in stre if seqs[k]['c'] in ('residential', 'tertiary', 'unclassified', 'secondary', 'living_street', 'primary')]; m = np.isin(own, cand); Gc = G[m]; oc = own[m]; t3 = STRtree(Gc)
sv = STRtree([shapely.LineString(xy(r['p'])) for r in roads if r['c'] == 'service']); lots = STRtree([poly(a) for a in areas if a['t'].get('amenity') == 'parking'])
hs = [k for k in range(len(bp)) if 55 < ba[k] < 330 and blds[k]['t'].get('building') not in ('garage', 'garages', 'shed', 'commercial', 'retail', 'industrial', 'church', 'school', 'roof')]
JP = (-7620, -2650, -6700, -1600)
(qi, qj) = t3.query_nearest(bc[hs], max_distance=48, all_matches=False); dr = []
for a, b in zip(qi, qj):
    k = hs[a]; r = roads[oc[b]]; c = bc[k]; q = shapely.line_interpolate_point(Gc[b], shapely.line_locate_point(Gc[b], c)); n = np.array([c.x-q.x, c.y-q.y]); l = math.hypot(*n)
    if l < r['w']/2+4: continue
    n /= l; t = np.array([-n[1], n[0]]); e = np.asarray(bp[k].exterior.coords)-[q.x, q.y]; u, v = e@t, e@n; front = v.min(); depth = v.max()-front; base = np.array([q.x, q.y])
    if front < r['w']/2+1.5: continue
    if JP[0] < c.x < JP[2] and JP[1] < c.y < JP[3] and blds[k]['id'] % 100 < 88: # Jonathan Park (street survey): wide drives run straight up to a garage door in the front wall
        E = [(u[i], u[i+1], v[i], v[i+1]) for i in range(len(u)-1)]; E = [(min(x[0], x[1]), max(x[0], x[1]), (x[2]+x[3])/2) for x in E if abs(x[2]-x[3]) < .35*abs(x[0]-x[1]) and abs(x[0]-x[1]) > 3.6 and (x[2]+x[3])/2 < front+3.5]
        if E:
            u0, u1, ve = min(E, key=lambda x: x[2]-.12*min(x[1]-x[0], 8)); W_ = u1-u0; g2 = (blds[k]['id'] // 7 % 10 < 6 and W_ > 8.8) or 5.4 < W_ < 7.2; w = 5.4 if g2 else 3.2; gw = w+.4
            off = (u0+u1)/2 if W_ < gw+3.4 else (u1-gw/2-.2 if blds[k]['id'] % 2 else u0+gw/2+.2); dr.append((*(base+t*off+n*(r['w']/2-1.)), *(n*(ve-.1-r['w']/2+1.)), w)); continue
    best = None; flip = 1 if (blds[k]['id'] % 2) else -1; w = 5.4 if blds[k]['id'] % 7 == 0 else 3.0
    for sd in (flip, -flip):
        off = (u.max()+w/2+.5) if sd > 0 else (u.min()-w/2-.5)
        for D_ in (min(depth*.75, 8), min(3., depth*.4), -.4):
            p0 = base+t*off+n*(r['w']/2-1.); p1 = base+t*off+n*(front+D_)
            if math.hypot(*(p1-p0)) < 5: continue
            if len(bt.query(shapely.LineString([p0, p1]).buffer(w/2, cap_style='flat'), predicate='intersects')) == 0: best = (p0, p1); break
        if best: break
    if not best: best = (base+t*(u.min()+w/2)+n*(r['w']/2-1.), base+t*(u.min()+w/2)+n*(front-.3))
    g = shapely.LineString(best)
    if g.length < 4 or len(sv.query(g, predicate='dwithin', distance=2.5)) or len(lots.query(g, predicate='intersects')): continue
    dr.append((*best[0], *(best[1]-best[0]), w))
dr = np.array(dr); o = np.lexsort((dr[:, 0], np.floor(dr[:, 1]/50))); dr = dr[o]; print('driveways', len(dr))
binz('drive', np.round((dr[:, 0]-X0)*3.5).astype('<u2'), np.round((dr[:, 1]-Z0)*3.5).astype('<u2'), np.round(dr[:, 2:4]*3).clip(-127, 127).astype('i1'), (dr[:, 4]*20).astype('u1'))
