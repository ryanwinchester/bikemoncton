"""Hand readings of docs/survey/twinoaks.json (Twin Oaks Drive). Seen from Maplehurst Drive to Evergreen Drive, both sides, June 2015. North of Maplehurst Drive and between Maplehurst
and Tanglewood Drive on the north-east side nobody could see the houses: they get the shares of the seen ones. The YMCA is modelled in src/buildings/landmarks-twinoaks.js.
SEEN is also what docs/survey/src/twinoaks.py writes the survey from."""
import json, math, os, glob
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = [-7601.4, -3777.8, -7588.3, -3768.6, -7544.9, -3718.4, -7486.8, -3651.3, -7450.2, -3609, -7322.5, -3474.6, -7297.5, -3435.5, -7284.1, -3414.5, -7187, -3298.6, -7140.3, -3250.1, -7054.6, -3201.8, -7020.1, -3172, -7016, -3168.6, -6977.2, -3136.6, -6963.8, -3117.9, -6951.3, -3097.2, -6932, -3041.6, -6928.8, -3034.7, -6911.9, -2997.1, -6885.9, -2957.6, -6841.4, -2902.1, -6785.9, -2832.9, -6733.5, -2774.1, -6676, -2722.6, -6641.2, -2683.7, -6629.9, -2667.8, -6613, -2644, -6586.9, -2608.7, -6582.4, -2602.4, -6576.8, -2594.3, -6542.7, -2544.4, -6535.8, -2515.2, -6533.3, -2489.4, -6538, -2460.1]
P = list(zip(P[::2], P[1::2]))
def side(x, z):
    o = (1e9, 0, 0)
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        dx, dz = bx-ax, bz-az; k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))); h = math.hypot(ax+dx*k-x, az+dz*k-z)
        if h < o[0]: o = (h, 1 if dx*(z-az)-dz*(x-ax) > 0 else -1, ax+dx*k)
    return o
LANDMARK = {864292886: 'YMCA Moncton North'}
def h(c, sty='new2', rc='46474a', porch='stoop', gar=0, **k):
    f = 1 if sty in ('bung', 'cape') else 2
    return {**dict(house=1, only=1, sty=sty, f=f, m='vinyl', c=c, t='f2f1ec', rc=rc, porch=porch, gar=gar, stone='', brickf='', shut='', win=1, end=1, chim=0, xg=0, rs={'bung': .5, 'split': .5, 'cape': .95, 'new2': .6}[sty], gambrel=0), **k}
S, N = 'Mapillary 2015-06-17, south-eastbound', 'Mapillary 2015-06-17, north-westbound'
GDK = '33373c'
SEEN = {
# south-west side, Maplehurst Drive to the wood
672585755: (h('b4bcc4', 'bung', '6b4a40', 'stoop', 3.4, xg=1), 1, 'bungalow with garage', S, 'high', 'garage under a steep front gable with a fan-shaped vent'),
672585634: (h('a9b5c1', 'bung', '474b52', 'part', xg=1), 1, 'bungalow', S, 'high', 'white porch at the north end, small front gable'),
672585894: (h('c0bbad', 'bung', '3f3d3e', 'hood', chim=1), 1, 'bungalow', S, 'high', 'gabled portico on posts, steel chimney pipe'),
672584366: (h('d9d9d2', 'split', '6a5040', 'hood'), 1, 'raised bungalow', S, 'high', 'tall white portico, brown roof'),
672584635: (h('eae8dc', 'bung', '3d4640', 'stoop', shut='2f3a36'), 1, 'bungalow', S, 'high', 'side wall to the neighbour, dark shutters'),
672585880: (h('e6dfc4', 'new2', '4a4a45', 'full', xg=2, shut='4a5560', win=4), 2, 'two-storey house', S, 'high', 'two gables over the upper windows, veranda with white rail'),
672584491: (h('c3c5c3', 'split', '5a5047', 'hood', win=4), 1, 'raised bungalow', S, 'high', 'last house before the wood'),
# south-west side, wood to Blackstone Drive
672584837: (h('b5b1a4', 'cape', '3a3437', 'part', dorm='gable'), 1.5, 'house', S, 'high', 'very large dark roof with dormers, garden shed towards the wood'),
672584560: (h('cdc9ba', 'bung', '42434a', 'hood', 5.6, xg=1, lift=1.1, win=4), 1, 'raised bungalow with garage wing', S, 'high', 'portico, grid windows, garage at the south end of the picture'),
672584905: (h('e6e6e0', 'new2', '4b4b4e', 'full', 3.4, shut='4c5a63'), 2, 'two-storey house', S, 'high', 'shuttered, veranda'),
672585165: (h('e6dcbf', 'cape', '6c4e38', 'part', 3.4, dorm='gable'), 1.5, 'house', S, 'high', 'steep brown roof'),
672585424: (h('a5adae', 'new2', '484549', 'full', 3.4, xg=1, win=4), 2, 'two-storey house', S, 'high', 'arched window in the front gable, dark porch'),
672585305: (h('c4c4ba', 'bung', '403f43', 'stoop', xg=1, win=4), 1, 'bungalow', S, 'high', 'arched light over a brown door'),
672584964: (h('dad9cb', 'bung', '4b4b4b', 'hood', xg=1, shut=GDK), 1, 'bungalow', S, 'high', ''),
672585225: (h('e4d9b8', 'split', '5d5144', 'stoop', 3.4), 2, 'split-entry house with garage', S, 'high', 'corner of Blackstone Drive, board fence'),
# south-west side, Blackstone Drive to Evergreen Drive
672585485: (h('e6d8b4', 'bung', '484a4a', 'hood', xg=1, lift=.9, win=4), 1, 'raised bungalow', S, 'high', 'corner of Blackstone Drive, dark red maple in front'),
672585088: (h('e2dbc2', 'new2', '58523f', 'part', xg=1, win=4, rs=.95), 2, 'two-storey house', S, 'high', 'steep front gable'),
672585348: (h('e0d9c4', 'bung', '4d5153', 'hood'), 1, 'bungalow', S, 'high', ''),
672585471: (h('ebeae1', 'new2', '484643', 'part', 3.4, xg=1), 2, 'two-storey house with garage', S, 'high', 'cream side wall'),
672584685: (h('97a2ac', 'new2', '464a51', 'full', 3.4, xg=1, shut='2f343b'), 2, 'two-storey house with garage', S, 'high', 'grey-blue'),
672585715: (h('e2d6b2', 'new2', '6a4b38', 'full', 3.4, win=4), 2, 'two-storey house with garage', S, 'high', 'brown roof, bay window'),
672585976: (h('8c9296', 'cape', '54463f', 'full', dorm='gable', shut='4a5058'), 1.5, 'house', S, 'high', 'dark veranda'),
672584449: (h('f1f1ec', 'new2', '35363a', 'stoop', shut='2c2e31', grp=0), 2, 'white house with columns', S, 'high', 'portico on four columns two storeys high, the one everybody notices'),
672585458: (h('b6b5ae', 'new2', '3d3e42', 'full', 5.6, xg=1, shut='33373c', win=4), 2, 'two-storey house with double garage', S, 'high', 'veranda with white rail, gable field over the garage'),
672584579: (h('8d8f8c', 'bung', '47474b', 'hood', 3.4, xg=2, win=4, stone='7b7872', rs=.75), 1, 'bungalow with stone front', S, 'high', 'arched window in a stone gable, birches'),
672585046: (h('99a3aa', 'cape', '3f4246', 'part', 5.6), 1.5, 'house', S, 'medium', 'half hidden by tall trees'),
672585564: (h('7a3b33', 'bung', '3d3e41', 'hood', 3.4, xg=1, m='brick'), 1, 'brick bungalow with garage', S, 'high', 'dark red brick, grey gables'),
672585443: (h('eae9e3', 'new2', '4a4a4d', 'hood', shut='3a3f45'), 2, 'two-storey house', S, 'high', ''),
# north-east side, Evergreen Drive to Greenhaven Drive
672585167: (h('d8cba2', 'new2', '3f4247', 'full', 5.6), 2, 'two-storey house with garage', N, 'high', 'corner of Evergreen Drive, high board fence with lattice'),
672584434: (h('a7a392', 'new2', '44464a', 'part', 3.4, win=4), 2, 'two-storey house with garage', N, 'medium', 'corner of Slayton Court'),
672585699: (h('33435a', 'new2', '4b5054', 'full', 5.6, xg=2, win=4), 2, 'two-storey house with double garage', N, 'high', 'navy blue, oval window between two gables, white veranda'),
672585308: (h('efeee8', 'new2', '3b3c3e', 'stoop', 3.4, xg=2, shut='2a2c2e'), 2, 'two-storey house with garage', N, 'high', 'white with dark shutters, bay window on the side'),
672585324: (h('dfd8c0', 'new2', '4f4640', 'full', 3.4, xg=1, shut='4a4038'), 2, 'two-storey house with garage', N, 'high', ''),
672585061: (h('cfc7ad', 'new2', '534b43', 'stoop', 3.4, shut='54402f', ww=.95), 2, 'two-storey house with garage', N, 'high', 'plain colonial front, a row of shuttered windows'),
672584308: (h('b9b198', 'new2', '4b4946', 'part', 3.4, xg=2), 2, 'two-storey house with garage', N, 'high', ''),
672585198: (h('d8cfb4', 'new2', '4a4642', 'full', 3.4, xg=1), 2, 'two-storey house with garage', N, 'high', ''),
672584594: (h('c8ba93', 'new2', '4b4947', 'full', 5.6, xg=1), 2, 'two-storey house with garage', N, 'high', 'three shuttered windows over a full veranda'),
672584790: (h('ebe8dc', 'new2', '3f3f42', 'full', 3.4, xg=1, shut='5a5040'), 2, 'two-storey house with garage', N, 'high', 'gabled garage with a star, flag on the porch'),
672584546: (h('bdae8c', 'split', '3a3a3c', 'stoop'), 1, 'raised bungalow', N, 'high', 'corner of Greenhaven Drive, small red balcony'),
# north-east side, Greenhaven Drive to Shannon Drive
672584277: (h('ece6d0', 'new2', '4c4947', 'full', shut='2e3338'), 2, 'two-storey house', N, 'high', 'corner of Greenhaven Drive, dark veranda round the corner'),
672585211: (h('e7e4d8', 'bung', '5a564f', 'hood', xg=2, win=4), 1, 'bungalow', N, 'high', 'arched window, a tall single pine in front'),
672584951: (h('ecece8', 'split', '43383a', 'stoop', shut='6f2a34'), 1, 'raised bungalow', N, 'high', 'maroon shutters'),
672584607: (h('e9e3ce', 'bung', '5a5048', 'hood', xg=2), 1, 'bungalow', N, 'medium', 'behind birches'),
672584336: (h('d5d3c9', 'new2', '594a41', 'full', 3.4, xg=2, win=4), 2, 'two-storey house with garage', N, 'high', ''),
672584730: (h('ccc5ad', 'new2', '44464a', 'part', 5.6, xg=1, rs=.95), 2, 'two-storey house with garage', N, 'high', 'steep gable beside a gabled garage'),
672584416: (h('4d555c', 'new2', '3b3d42', 'full', 3.4, xg=2), 2, 'two-storey house with garage', N, 'high', 'charcoal, white veranda'),
672585942: (h('56635f', 'new2', '403f43', 'full', 3.4, xg=2), 2, 'two-storey house with garage', N, 'high', 'green-grey sides, straw-coloured front'),
672585806: (h('8d9396', 'new2', '46474b', 'part', 3.4), 2, 'house', N, 'low', 'behind trees and a board fence'),
672585290: (h('b7c3cc', 'cape', '55585c', 'full', dorm='gable'), 1.5, 'house', N, 'medium', 'corner of Shannon Drive, board fence, tall trees'),
# north-east side, Shannon Drive to Tanglewood Drive
672584347: (h('e4e4df', 'new2', '4b4a4a', 'full', 3.4), 2, 'two-storey house with garage', N, 'medium', 'behind big maples'),
672586015: (h('87919a', 'new2', '43464b', 'part', 3.4, xg=1, win=4), 2, 'two-storey house with garage', N, 'high', 'arched window in the gable'),
672585737: (h('ecece8', 'new2', '574a42', 'part', 5.6, xg=1, rs=.95), 2, 'two-storey house with garage', N, 'high', 'white, steep roof'),
672585481: (h('cfc7ae', 'new2', '4c4b4b', 'full', 3.4, xg=1, end=2), 2, 'two-storey house with garage', N, 'high', ''),
672585876: (h('dddeda', 'bung', '4a4c50', 'stoop', 3.4, xg=1), 1, 'bungalow with garage', N, 'high', 'birch clump in front'),
672585358: (h('8a8c89', 'bung', '46484c', 'hood', 3.4), 1, 'bungalow', N, 'low', 'a wall behind three maples, corner of Tanglewood Drive'),
}
HAND = {i: v[0] for i, v in SEEN.items()}
def frac(i, s): return ((i*2654435761 ^ s*97531) % 1000003)/1000003
def pick(i, s, a):
    r = frac(i, s)*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
OTHER = {q.get('osm') for f in glob.glob(ROOT+'/docs/survey/*.json') if not f.endswith('/twinoaks.json') for q in json.load(open(f)).get('buildings', [])}; STATS = []
COL = [('e8e6dc', 30), ('dcd3ba', 20), ('c6c0ae', 14), ('b6bec4', 12), ('99a2a8', 8), ('a9a08c', 8), ('56616a', 5), ('cdbd98', 3)]
for q in json.load(open(ROOT+'/public/data/buildings.json')):
    i, p = q['id'], q['p']; n = len(p)//2; x, z = sum(p[::2])/n, sum(p[1::2])/n
    if i in SEEN or i in LANDMARK or i in OTHER or not (-7640 < x < -6490 and -3840 < z < -2450) or not set(q['t']) <= {'building', 'addr:city', 'addr:street', 'addr:housenumber'}: continue
    d = min(side(p[2*k], p[2*k+1])[0] for k in range(n)); a = abs(sum(p[2*j]*p[(2*j+3) % (2*n)]-p[(2*j+2) % (2*n)]*p[2*j+1] for j in range(n)))/2
    if not 60 < a < 340 or d > 27: continue
    STATS.append(i); row = x < -7190 # rows of small gabled houses north of Maplehurst Drive
    ty = 'new2' if a > 185 else pick(i, 1, [('bung', 50), ('split', 38), ('new2', 12)] if row or x < -7020 else [('new2', 65), ('bung', 25), ('split', 10)])
    HAND[i] = h(pick(i, 2, COL), ty, pick(i, 3, [('46474a', 45), ('3b3c3f', 25), ('5b4d43', 22), ('5c5f61', 8)]), pick(i, 4, [('hood', 5), ('part', 3), ('stoop', 2)]), (5.6 if a > 180 else 3.4) if frac(i, 5) < (.6 if ty == 'new2' else .3) else 0, xg=1 if ty == 'split' or frac(i, 6) < .7 else 2, shut=GDK if frac(i, 7) < .25 else '', win=4 if frac(i, 8) < .4 else 1)
# the apartment building by the school (map: "apartments", no picture found): six plain storeys, a guess from the site plan offered in 2023
HAND[1488730926] = dict(only=1, f=6, H=18.6, m='vinyl', c='c9cac6', t='3a3d40', w='slider', wo=dict(bay=4.4, ww=2.1, wh=1.5, sill=.8, glass=80), o={}, gs='', front='E', bb=4.4, par=.5, cop='3a3d40', z=[dict(s=s, a=k, b=k+.12, c='4d5154', p=1) for s in ('E', 'W') for k in (.08, .44, .8)], x=[['balc', 'E', 3, 1, 3.2, '3a3d40', 1], ['balc', 'W', 3, 1, 3.2, '3a3d40', 1], ['can', 'E', .5, 5, 2.4, 3, .35, '3a3d40', 2, '3a3d40']])
AREA = []
# ---- the white house's columns: a portico two storeys high against its front wall
OBJECTS = []
BL = {q['id']: q for q in json.load(open(ROOT+'/public/data/buildings.json'))}
def frontwall(i): # longest wall that looks at the road
    p = BL[i]['p']; n = len(p)//2; cx, cz = sum(p[::2])/n, sum(p[1::2])/n; best = None
    for k in range(n):
        ax, az, bx, bz = p[2*k], p[2*k+1], p[(2*k+2) % (2*n)], p[(2*k+3) % (2*n)]; l = math.hypot(bx-ax, bz-az)
        if l < 3: continue
        nx, nz = (bz-az)/l, -(bx-ax)/l; mx, mz = (ax+bx)/2, (az+bz)/2
        if nx*(mx-cx)+nz*(mz-cz) < 0: nx, nz = -nx, -nz
        d0, d1 = side(mx, mz)[0], side(mx+nx*3, mz+nz*3)[0]; s = l+(d0-d1)*3-d0*.4
        if d0-d1 > 2 and (best is None or s > best[0]): best = (s, mx, mz, math.degrees(math.atan2(nx, -nz)) % 360, l)
    return best[1:]
x, z, y, l = frontwall(672584449); a = math.radians(y); nx, nz = math.sin(a), -math.cos(a); dx, dz = nz, -nx; W = min(l, 6.6)
def bx(u, d, hl, hw, y0, hh, c, m='smooth'): OBJECTS.append(dict(k='box', x=round(x+dx*u+nx*d, 2), z=round(z+dz*u+nz*d, 2), yaw=round(y, 1), hl=hl, hw=hw, y=y0, h=hh, c=c, m=m))
bx(0, .95, W/2, .95, -.4, .75, 'b5b2aa', 'precast'); bx(0, .95, W/2, .95, 5.6, .5, 'f4f4f0')
for k in (-1, -.34, .34, 1): bx(k*(W/2-.25), 1.65, .17, .17, .3, 5.35, 'f4f4f0')
bx(0, .05, .85, .08, .3, 2.6, 'f4f4f0'); bx(0, .1, .5, .08, .3, 2.2, '2c2e31')  # front door in a white frame
