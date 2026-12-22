#!/usr/bin/env python3
"""Add the woods OpenStreetMap leaves out, from ESA WorldCover 2021 (10 m satellite tree cover, CC BY 4.0).

    pip install numpy opencv-python-headless && python3 tools/build-woods.py

Reads data/raw/landcover-osm.binz (made by build-data.py) and tools/worldcover-moncton.png (cropped to
data/raw/bounds.json), writes public/data/landcover.binz. Ground that is mapped as something definite stays as mapped.
"""
import json, os, sys, zlib
import cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = f'{ROOT}/public/data'
m = json.load(open(f'{D}/meta.json')); lm = m['landcover']; C = lm['classes']; nx, nz, ST = lm['nx'], lm['nz'], lm['step']
S, W, N, E = 46.040, -64.900, 46.160, -64.680  # crop of the satellite image
L = np.frombuffer(zlib.decompress(open(f'{ROOT}/data/raw/landcover-osm.binz', 'rb').read()), 'u1').reshape(nz, nx).copy()
wc = cv2.imread(f'{ROOT}/tools/worldcover-moncton.png', 0); H, Wd = wc.shape
lon = m['lon0'] + (m['x0'] + np.arange(nx) * ST) / m['kx']; lat = m['lat0'] - (m['z0'] + np.arange(nz) * ST) / m['ky']
u = ((lon - W) / (E - W) * Wd - .5).astype('f4'); v = ((N - lat) / (N - S) * H - .5).astype('f4')
tree = cv2.remap((wc == 10).astype('f4'), np.tile(u, (nz, 1)), np.tile(v[:, None], (1, nx)), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
tree = cv2.GaussianBlur(tree, (0, 0), 1.3)
# ragged natural edges instead of 10 m steps
r = np.random.default_rng(5); nse = cv2.resize(r.normal(size=(nz // 4 + 1, nx // 4 + 1)).astype('f4'), (nx, nz), interpolation=cv2.INTER_CUBIC)
tree = tree + nse * .09 > .5
far = lambda ids, d: cv2.distanceTransform((~np.isin(L, [C[i] for i in ids])).astype('u1'), cv2.DIST_L2, 5) * ST > d
free = far(['building'], 13) & far(['road', 'paved'], 6) & far(['rail'], 7) & far(['pitch', 'cemetery'], 5)
def big(mask, area):  # drop slivers: open with a small disc, then keep only patches of at least `area` m2
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)); o = cv2.morphologyEx(mask.astype('u1'), cv2.MORPH_OPEN, k)
    n, lab, st, _ = cv2.connectedComponentsWithStats(o, connectivity=4); return (st[:, 4] * ST * ST >= area)[lab] & (lab > 0)
wood = L == C['wood']
blank = np.isin(L, [C[i] for i in ('open', 'residential', 'industrial', 'farmland', 'scrub')])
add = big((blank & tree & free) | wood, 700) & blank & tree & free
add |= big((L == C['park']) & tree & free, 3000)                                       # wooded parts of parks and golf courses
add |= big(((L == C['wetland']) & tree & free) | wood | add, 2500) & (L == C['wetland']) & tree & free  # treed swamp
L[add] = C['wood']
open(f'{D}/landcover.binz', 'wb').write(zlib.compress(L.tobytes(), 9))
print('woods %.1f%% -> %.1f%% of the map; satellite tree cover %.1f%%' % (100 * wood.mean(), 100 * (L == C['wood']).mean(), 100 * tree.mean()))
if '--png' in sys.argv:
    pal = np.array([[235,225,120],[60,60,60],[170,80,60],[70,120,190],[30,100,40],[120,150,120],[220,200,120],[130,190,90],[130,130,130],[90,170,90],[230,210,160],[215,210,200],[190,180,200],[160,140,120],[90,70,90],[130,150,80],[150,180,150]], 'u1')
    im = pal[L]; im[add] = [90, 200, 60]; cv2.imwrite(sys.argv[sys.argv.index('--png') + 1], cv2.resize(im[..., ::-1], (nx // 2, nz // 2), interpolation=cv2.INTER_AREA)); i, j = int((-8800-m['x0'])/ST), int((-5000-m['z0'])/ST); cv2.imwrite(sys.argv[sys.argv.index('--png') + 1].replace('.png', '-ryan.png'), im[j:j+1000, i:i+1125, ::-1])
