"""Hand readings of docs/survey/shediac.json. Ten buildings are modelled in src/buildings/landmarks-shediac.js. Houses near the road that no picture shows get
the shares of the houses seen: one set west of Harrisville Boulevard, plain country houses beyond."""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = []
for r in sorted([r for r in json.load(open(ROOT+'/public/data/roads.json')) if r['c'] == 'primary' and 'Shediac Road' in (r.get('name') or '')], key=lambda r: r['p'][0]):
    for i in range(0, len(r['p']), 2):
        q = (r['p'][i], r['p'][i+1])
        if not P or math.dist(P[-1], q) > .01: P.append(q)
def place(x, z): # t from Lewisville Road, d to the right going east (+ = south side)
    best = (1e9,); s = 0
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        dx, dz = bx-ax, bz-az; l = math.hypot(dx, dz); k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/l/l)); e = math.hypot(x-ax-dx*k, z-az-dz*k)
        if e < best[0]: best = (e, s+l*k, e*(1 if dx*(z-az)-dz*(x-ax) > 0 else -1))
        s += l
    return best[1:]
def at(t, d): # x, z, compass direction of travel east
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        l = math.dist((ax, az), (bx, bz))
        if t <= l or (bx, bz) == P[-1]: ux, uz = (bx-ax)/l, (bz-az)/l; return round(ax+ux*t-uz*d, 2), round(az+uz*t+ux*d, 2), math.degrees(math.atan2(ux, -uz)) % 360
        t -= l
def pick(i, salt, a):
    r = ((i*2654435761+salt*40503*7919) % 4294967296)/4294967296*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
def frac(i, salt): return ((i*2654435761 ^ salt*97531) % 1000003)/1000003
SV = json.load(open(ROOT+'/docs/survey/shediac.json'))['buildings']; seen = {b['osm'] for b in SV}; HAND = {}; UNSEEN = 0
SID = [(('vinyl', 'efeee9'), 32), (('vinyl', 'cfd0cc'), 8), (('vinyl', '9a9e9c'), 14), (('vinyl', '6a737c'), 7), (('vinyl', 'c9bb9c'), 12), (('brick', '84473a'), 17), (('brick', '9a7450'), 6), (('stone', '8a7f70'), 4)]
RSID = [(('vinyl', 'efeee9'), 50), (('vinyl', 'cfc5ac'), 18), (('vinyl', '9aa0a0'), 16), (('vinyl', '8397a6'), 8), (('cedar', '8b7a62'), 8)]
ROOF = [('77797a', 30), ('55585a', 26), ('6b5a50', 26), ('4a4c50', 14), ('8a3f3a', 4)]; STY = [('bung', 54), ('cape', 20), ('gable', 9), ('new2', 9), ('split', 8)]; RSTY = [('bung', 62), ('cape', 24), ('gable', 14)]
for b in json.load(open(ROOT+'/public/data/buildings.json')):
    p = b['p']; n = len(p)//2
    if not (1040 < p[0] < 6720 and -5120 < p[1] < -1600) or b['id'] in seen or not set(b['t']) <= {'addr:city', 'building', 'addr:housenumber', 'addr:street', 'addr:province', 'addr:country', 'addr:postcode', 'source'}: continue
    x, z = sum(p[::2])/n, sum(p[1::2])/n; t, d = place(x, z); a = abs(sum(p[2*k]*p[(2*k+3) % (2*n)]-p[(2*k+2) % (2*n)]*p[2*k+1] for k in range(n)))/2
    if abs(d) > 62 or not 76 < a < 420 or b['t'].get('building') not in ('yes', 'house'): continue
    i = b['id']; far = t > 4470; sty = pick(i, 2, RSTY if far else STY); m, c = pick(i, 3, RSID if far else SID); UNSEEN += 1
    HAND[i] = dict(house=1, sty=sty, f=2 if sty in ('gable', 'new2') else 1, m=m, c=c, t='efeee9', rc=pick(i, 4, ROOF), rs=round((.42 if sty == 'bung' else .85 if sty == 'cape' else .62)+.1*frac(i, 5), 2), chim=1 if frac(i, 6) < .4 else 0, dorm='gable' if sty == 'cape' and frac(i, 7) < .5 else 0)
def h(i, **k): HAND[i] = {**HAND.get(i, {}), **k}
# what the notes say about porches, shutters, garages, chimneys
for b in SV:
    ty = b['type']
    if not any(w in ty for w in ('house', 'bungalow')): continue
    s = ' '.join(b.get('features', [])+[b.get('note', '')]).lower(); k = {}
    if 'chimney' in s: k['chim'] = 1
    else: k['chim'] = 0
    if 'black shutters' in s or 'dark shutters' in s: k['shut'] = '26282b'
    if 'red shutters' in s: k['shut'] = '5a2430'
    if 'brown shutters' in s: k['shut'] = '5a4030'
    if 'green shutters' in s: k['shut'] = '3f5a44'
    k['porch'] = 'full' if ('across' in s or 'long porch' in s or 'long front porch' in s or 'two sides' in s or 'deep porch' in s or 'columns' in s) else 'hood' if ('hood' in s or 'columned door' in s) else 'stoop' if ('stoop' in s or 'steps' in s or 'stairs' in s) else 'part' if 'porch' in s else 'stoop'
    k['gar'] = 5.2 if 'garage' in s and 'beside' not in s else 0
    st = b['storeys']; k['rs'] = .95 if st == 1.5 else .42 if st == 1 and 'steep' not in b['roof']['form'] else .85 if 'steep' in b['roof']['form'] else .55
    if 'dormer' in s: k['dorm'] = 'gable'
    elif st == 1.5: k['dorm'] = 0
    h(b['osm'], **k)
for i, c in ((557428999, '8a8274'), (557428793, '8a8274'), (559509316, '8f8568'), (657626680, '9a8a70')): h(i, stone=c)
for i, c in ((657626714, '7a4034'), (674010479, '7a4538'), (657355106, '5a3f38'), (657651734, '7a4a3a'), (657626623, '7a4a3a')): h(i, brickf=c)
h(657626695, sty='gable', f=2, gambrel=1, rs=1.1); h(657626710, sty='cape', dorm='gable', end=1); h(657651753, sty='cape', dorm='gable', rs=1.05); h(657651790, xg=1, rs=1.15); h(566439735, xg=1, rs=1.0); h(566439733, xg=1); h(674010467, xg=1, rs=.8); h(657651835, xg=1); h(657651733, xg=1, rs=.95); h(657651759, end=2, win=5, ww=1); h(657737133, sty='gable', f=2, rs=.7); h(657626686, sty='cape', dorm=0); h(566439739, win=3)
def box(i, H, c, m, **k): HAND[i] = {**dict(only=1, f=1, H=H, m=m, c=c, g=None, gs='', o={}, w='none'), **k}
APT = dict(f=3, H=8.7, m='brick', c='6b3a2e', only=1, w='slider', wo=dict(bay=4.1, ww=1.9, wh=1.35, sill=.9), g=None, gs='', o={}, t='e6e4dc', r=dict(k='hip', c='5a4a42', sl=.2, ea=.6), z=[dict(s='S', a=a, b=a+.13, c='b39a72') for a in (.14, .43, .72)])
HAND[556816424] = dict(APT); HAND[556816425] = {**APT, 'c': '6f4032'} # the second one stands behind trees and was not seen: taken for a twin
for i, c, rc in ((556816419, 'ecebe6', '5c5a57'), (657651756, '8a939a', '4f5254'), (657651825, 'eeeeea', '5c5e60'), (657396252, 'dfe3e6', '77797a')): box(i, 2.9, c, 'vinyl', w='doors', wo=dict(bay=3.8, ww=2.7, wh=2.2, sill=.03), o=dict(w='none'), gs='', r=dict(k='gable', c=rc, sl=.45, ea=.35), front='S' if i in (556816419,) else 'N')
LANDMARK = {i: 1 for i in (556816427, 556816426, 71368967, 657626698, 657626646, 545082056, 657355104, 1296122602, 657396223, 657396233, 657742759)}
# ---- signs, signals, fences
OBJECTS = []
def add(k, t, d, yaw=0, **o): x, z, a = at(t, d); OBJECTS.append(dict(k=k, x=x, z=z, yaw=round((a+yaw) % 360, 1), **o)) # yaw relative to the way east
half = lambda t: 7 if t < 2229 else 5.4 if t < 3011 else 4.9
W, K = 'f0f0ec', '1c1d1f'
add('pylon', 152, 11.5, 0, w=2, h=6.6, posts=2, pw=.2, pc='d9dbda', pn=[[5, 6.6, 'e9b41d', 'SHELL', 'b8231c'], [3.6, 4.9, 'f0f0ec', 'Needs', '1f7a4a'], [2.2, 3.5, '1c1d1f']])
add('pylon', 252, 13, 0, w=4.6, h=4, posts=2, pw=.18, pc='2b2d2f', pn=[[1.2, 4, 'f0f1f0', 'McBuns Plaza', '24365c', 4.4]])
add('pylon', 906, -11.5, 0, w=2.4, h=5.4, posts=2, pw=.16, pc='5a4a3e', pn=[[3.7, 5.4, 'e0b52a', "Five O's Variety", '7c1f1b'], [2, 3.6, 'f0f0ec', 'ICE · LAIT · MILK', '23262a']])
add('pylon', 2966, 10.5, 0, w=3.2, h=5, posts=2, pw=.2, pc='a5302b', pn=[[2.7, 4.9, 'f2f2ee', "Stirling's Farm Market", '2f5a3a'], [1.5, 2.6, 'f2f2ee', 'OPEN · OUVERT', '23262a']]); add('box', 2966, 10.5, 90, hl=1.9, hw=.8, h=.95, c='8a6a48', m='board')
add('pylon', 4127, -13.5, 0, w=2.8, h=7.4, posts=2, pw=.26, pc='3a2f30', cap='5a2f33', caph=.4, pn=[[6.4, 7.3, '5a2f33', 'Harrisville Plaza', 'f0ead8']]+[[6.2-.72*i, 6.2-.72*i+.62, 'e9eae6']+(['Pharmacy', '2b2d2f'] if i == 1 else ['Dental Center', '2b2d2f'] if i == 2 else []) for i in range(1, 7)])
add('pylon', 4252, -13, 0, w=2.8, h=2.7, posts=2, pw=.16, pc='7a6a58', cap='4a4a4b', caph=.3, pn=[[1, 2.6, 'f0f0ec', 'Harrisville United Church', '3a4a5c', 2.5]])
add('pylon', 5984, -9.5, 0, w=2.6, h=7, posts=2, pw=.26, pc='1c2c4a', pn=[[5.2, 7, '1e2f78', "Fen's Market", 'f4f2ea'], [3.8, 5.1, 'f0f0ec', 'McBuns Bakery', '6a3a1e'], [2.5, 3.7, 'b3231f']])
def cross(t): # overhead pedestrian signals either side of a crosswalk, walk signs under them
    for s in (-1, 1):
        x, z, a = at(t+s*-2.6, s*(half(t)+1)); x2, z2, _ = at(t+s*-2.6, s*1.6); OBJECTS.append(dict(k='pedarm', x=x, z=z, yaw=round(a), x2=x2, z2=z2)); add('walksign', t+s*-3.1, s*(half(t)+.75), 180 if s > 0 else 0)
for t in (205, 1206, 1940, 3000): cross(t)
for t in (470, 800, 1085, 1275, 1590, 1810, 2070, 2230, 2640, 2790): add('bikesign', t, half(t)+.75, 180); add('bikesign', t+60, -(half(t)+.75), 0)
def run(k, t0, t1, d, **o):
    n = max(1, round((t1-t0)/24)); q = [at(t0+(t1-t0)*i/n, d) for i in range(n+1)]
    for a, b in zip(q, q[1:]): OBJECTS.append(dict(k=k, x=a[0], z=a[1], x2=b[0], z2=b[1], **o))
run('fence', 3062, 3079, -11.8, h=1.75, c='8f8a80'); run('fence', 3084, 3168, -11.8, h=1.75, c='8f8a80'); run('fence', 894, 926, 10.8, h=1.5, c='8a7d6c'); run('iron', 1898, 1925, 13.5, h=1.6); run('rail', 3300, 3345, 11.8, h=1.1, c='e9e8e2')
add('hut', 3081, -12.6, 180, w=3.4, h=2.5, m='vinyl', c='dfd9b8', rc='55585a'); OBJECTS[-1]['d'] = 3
for t in (2209, 2219): x, z, a = at(t, 10.8); OBJECTS.append(dict(k='box', x=x, z=z, yaw=round(a), hl=.6, hw=.6, h=2.1, c='8f7f68', m='stone')); OBJECTS.append(dict(k='box', x=x, z=z, yaw=round(a), hl=.75, hw=.75, y=1.65, h=.2, c='b0a591', m='precast'))
for t, d in ((796, 10.8), (809, 10.8), (1586, 11), (1597, 11)): add('box', t, d, 90, hl=2.6, hw=.3, h=1.2, c='7a4034', m='brick') # low brick walls at two drives
for k in range(8): add('box', 1652+k*4, -11.2, 90, hl=2.05, hw=.18, h=1.05, c='a9a496', m='precast') # terrace wall before the brick office
