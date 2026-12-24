# Stand map of Irishtown Nature Park from LiDAR canopy height (GeoNB, 2015-18, 2 m) and colour statistics of the City photo of spring 2026
# (4 m cells, leaves off: evergreen = green). Raw grids live in /tmp/irw and are not kept. Writes /tmp/irw/stands.json; called before irishtown.py.
import sys, json; sys.path.insert(0, '/tmp/irw')
from base import *
import cv2, shapely
from scipy import ndimage as nd
N = np.load('/tmp/irw/ndem.npy'); T = np.load('/tmp/irw/ndsm.npy'); cN = np.load('/tmp/irw/colN.npy').astype(np.float32); cW = np.load('/tmp/irw/colW.npy').astype(np.float32); cM = COL.astype(np.float32)
x0, z0, x1, z1, g = -1252, -9760, 3148, -5252, 8; nx, nz = (x1-x0)//g, (z1-z0)//g
gx, gz = np.meshgrid(x0+g/2+np.arange(nx)*g, z0+g/2+np.arange(nz)*g)
def samp(k):  # colour channel at cell centres, 4 m source averaged to 8 m
    A = np.full((nz*2, nx*2), np.nan, np.float32); A[0:216, 0:1100] = cN[k]; A[215:215+400, 0:200] = cW[k]
    A[215:, 200:200+888] = cM[k][:A.shape[0]-215]; return A.reshape(nz, 2, nx, 2).mean((1, 3))
RGB = [samp(k) for k in range(3)]; GR = samp(3)
near = (gx > X0+2) & (gx < X0+4196) & (gz > Z0+2); H = np.zeros((nz, nx)); cov = np.zeros((nz, nx)); cov1 = cov.copy()
CC = cv2.blur((C > 3).astype(np.float32), (4, 4)); C1 = cv2.blur((C > .8).astype(np.float32), (4, 4)); CM = cv2.dilate(C.astype(np.float32), np.ones((4, 4)))
H[near] = smp(CM, gx[near], gz[near]); cov[near] = smp(CC, gx[near], gz[near]); cov1[near] = smp(C1, gx[near], gz[near])
u = np.clip(((gx[~near]+9420.1)/10).round().astype(int), 0, 1701); v = np.clip(((gz[~near]+12025.25)/10).round().astype(int), 0, 419); c = np.clip(T-N, 0, 30); H[~near] = c[v, u]; cov[~near] = (c[v, u] > 2.5); cov1[~near] = c[v, u] > .8
f = lambda a, s=5: cv2.blur(np.nan_to_num(a).astype(np.float32), (s, s))
h, cv, c1_, gr = f(H), f(cov), f(cov1), f(GR); bright = f(sum(RGB)/3, 3)
lake = shapely.contains_xy(LAKE, gx, gz); ponds = unary_union([Polygon(w['g'][0], w['g'][1:]).buffer(0) for w in c2['Water_Bodies'] if w['a'].get('NAME') != 'Irishtown Reservoir']); pond = shapely.contains_xy(ponds, gx, gz)
wet = unary_union([Polygon(w['g'][0]).buffer(0) for w in c2['Wetlands']]); wetm = shapely.contains_xy(wet.buffer(6), gx, gz)
K = np.zeros((nz, nx), np.uint8)  # 0 open
names = {1: 'water', 2: 'marsh', 3: 'bog scrub', 4: 'conifer', 5: 'mixed, mostly conifer', 6: 'mixed, mostly broadleaf', 7: 'broadleaf', 8: 'young or low wood', 9: 'open ground'}
wood = cv > .45; tall = h > 7
K[:] = 9; K[~wood & (c1_ > .25) & (cv > .15)] = 8; K[wood & ~tall] = 8
K[wood & tall & (gr >= 105)] = 4; K[wood & tall & (gr < 105)] = 5; K[wood & tall & (gr < 62)] = 6; K[wood & tall & (gr < 32)] = 7
K[wetm & (cv < .5) & (h < 6)] = 3; K[wetm & (cv < .18)] = 2; K[lake | pond] = 1
# mode filter
for _ in range(2):
    best = np.stack([cv2.blur((K == k).astype(np.float32), (5, 5)) + (K == k)*.02 for k in range(1, 10)]); K2 = best.argmax(0)+1; K2[lake | pond] = 1; K2[(K2 == 1) & ~(lake | pond)] = 9; K = K2.astype(np.uint8)
line = unary_union([LineString(l) for L in TR.values() for l in L]); shore = LAKE.exterior; zone = line.union(shore).buffer(80); shapely.prepare(zone)
out = []
for k in range(2, 10):
    m = (K == k).astype(np.uint8); lab, n = nd.label(m)
    sz = nd.sum(m, lab, range(1, n+1)); inz = nd.maximum(shapely.contains_xy(zone, gx, gz), lab, range(1, n+1))
    keep = np.zeros(n+1, bool)
    for i in range(n): keep[i+1] = sz[i]*64 > (1200 if inz[i] else 8000)
    m = keep[lab].astype(np.uint8); big = cv2.resize(m, None, fx=4, fy=4, interpolation=cv2.INTER_NEAREST); big = (cv2.GaussianBlur(big.astype(np.float32), (0, 0), 3) > .5).astype(np.uint8)
    cs, hi = cv2.findContours(big, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); polys = {}
    def ring(c): return [(x0+(p[0][0]+.5)*2, z0+(p[0][1]+.5)*2) for p in c]
    for i, c_ in enumerate(cs):
        if len(c_) < 4: continue
        if hi[0][i][3] < 0: polys.setdefault(i, [None, []])[0] = ring(c_)
        else: polys.setdefault(hi[0][i][3], [None, []])[1].append(ring(c_))
    for o, hs in polys.values():
        if o is None: continue
        P = Polygon(o, [r for r in hs if len(r) > 3 and Polygon(r).area > 900]).buffer(0).simplify(4)
        for q in getattr(P, 'geoms', [P]):
            if q.is_empty or q.area < 900: continue
            q = q.buffer(0)
            for q in getattr(q, 'geoms', [q]):
                if q.area < 900: continue
                mk = shapely.contains_xy(q, gx, gz); mk = mk if mk.sum() > 3 else shapely.contains_xy(q.buffer(8), gx, gz)
                out.append({'type': names[k], 'poly': q, 'h': H[mk], 'cov': cov[mk], 'gr': GR[mk], 'c': [float(np.nanmean(RGB[t][mk])) for t in range(3)]})
import pickle; pickle.dump(out, open('/tmp/irw/stands.pkl', 'wb')); np.save('/tmp/irw/K.npy', K)
import collections; ar = collections.Counter(); ct = collections.Counter()
for o in out: ar[o['type']] += o['poly'].area/1e4; ct[o['type']] += 1
print({k: (round(v), ct[k]) for k, v in ar.items()}, 'points', sum(len(o['poly'].exterior.coords)+sum(len(r.coords) for r in o['poly'].interiors) for o in out))
from PIL import Image
pal = np.array([[0, 0, 0], [60, 90, 160], [220, 205, 140], [180, 150, 90], [20, 80, 40], [70, 125, 60], [150, 170, 80], [205, 150, 70], [190, 215, 150], [240, 235, 225]], np.uint8); im = Image.fromarray(pal[K]).resize((nx*2, nz*2), 0)
from PIL import ImageDraw; d = ImageDraw.Draw(im)
for L in TR.values():
    for l in L: d.line([((p[0]-x0)/4, (p[1]-z0)/4) for p in l], fill=(255, 0, 0))
im.save('/tmp/irw/stands.png')
