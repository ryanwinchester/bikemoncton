"""Hand readings of docs/survey/mountain.json (Mountain Road from x 400 to -7750). Houses nobody could see within 48 m of the road get the survey's
shares for old houses (east of Killam Drive) or bungalows (west), chosen by building id, never by chance. Pylon signs carry the names OpenStreetMap
has on that lot, in plain lettering on plain panels. Side letters and keys: src/buildings/spec.js (F L R B seen from the road)."""
import json, math, os, glob
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
DATA = {k: json.load(open(f'{ROOT}/public/data/{k}.json')) for k in ('roads', 'buildings', 'points')}
SEEN = {b['osm']: b for b in json.load(open(ROOT+'/docs/survey/mountain.json'))['buildings']}
BL = {b['id']: b for b in DATA['buildings']}
# ---- the road as a side/along frame: t from the downtown end, d to the right going west (+ = north side)
P = []
for q in sorted(([(r['p'][i], r['p'][i+1]) for i in range(0, len(r['p']), 2)][::1 if r['p'][0] > r['p'][-2] else -1] for r in DATA['roads'] if r['c'] == 'primary' and 'Mountain Road' in (r.get('name') or '')), key=lambda q: -q[0][0]):
    for a in q:
        if not P or P[-1] != a: P.append(a)
T = [0]
for a, b in zip(P, P[1:]): T.append(T[-1]+math.hypot(b[0]-a[0], b[1]-a[1]))
def place(x, z): # distance, t, d, foot point
    best = (1e9,)
    for (ax, az), (bx, bz), t0 in zip(P, P[1:], T):
        if min(ax, bx)-150 > x or max(ax, bx)+150 < x: continue
        dx, dz = bx-ax, bz-az; l = math.hypot(dx, dz) or 1; k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/l/l)); e = math.hypot(x-ax-dx*k, z-az-dz*k)
        if e < best[0]: best = (e, t0+l*k, e*(1 if dx*(z-az)-dz*(x-ax) > 0 else -1), ax+dx*k, az+dz*k)
    return best
def at(t, d): # point and the compass direction of the road there (going west)
    for (ax, az), (bx, bz), t0, t1 in zip(P, P[1:], T, T[1:]):
        if t <= t1 or t1 == T[-1]: l = t1-t0; ux, uz = (bx-ax)/l, (bz-az)/l; return ax+ux*(t-t0)-uz*d, az+uz*(t-t0)+ux*d, math.degrees(math.atan2(ux, -uz)) % 360
def tx(x):
    for a, b, t0, t1 in zip(P, P[1:], T, T[1:]):
        if a[0] >= x >= b[0]: return t0+(t1-t0)*(a[0]-x)/((a[0]-b[0]) or 1)
def half(x): return 4.5 if x > -545 else 6.4 if x > -3374 else 8.75 if -4370 < x < -4178 else 7
def walls(p):
    n = len(p)//2; a = sum(p[2*i]*p[(2*i+3) % (2*n)]-p[(2*i+2) % (2*n)]*p[2*i+1] for i in range(n))/2; E = []
    for i in range(n):
        x0, z0, x1, z1 = p[2*i], p[2*i+1], p[(2*i+2) % (2*n)], p[(2*i+3) % (2*n)]; l = math.hypot(x1-x0, z1-z0)
        if l > .2: dx, dz = (x1-x0)/l, (z1-z0)/l; E.append(((dz, -dx) if a > 0 else (-dz, dx))+(l, (x0+x1)/2, (z0+z1)/2))
    return abs(a), E
def front(i): # compass letter of the wall that looks at Mountain Road
    a, E = walls(BL[i]['p']); p = BL[i]['p']; n = len(p)//2; cx, cz = sum(p[::2])/n, sum(p[1::2])/n; q = place(cx, cz); vx, vz = q[3]-cx, q[4]-cz; l = math.hypot(vx, vz) or 1; vx /= l; vz /= l
    e = max(E, key=lambda e: (e[0]*vx+e[1]*vz)*10+min(e[2], 12)*.4+(e[3]*vx+e[4]*vz)*.12)
    return ('S' if e[1] > 0 else 'N') if abs(e[1]) > abs(e[0]) else 'E' if e[0] > 0 else 'W'
LANDMARK = {297192297: 'Resurgo', 71368974: "St. Augustine's", 121509304: 'church at Killam Drive'}
HAND, OBJECTS = {}, []
def h(i, c, sty='gable', f=2, m='vinyl', rc='3a393b', t='ecebe4', porch='stoop', **k): # a house; ro = steepness of the roof
    HAND[i] = {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, front=front(i), gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
def tall(i, c, **k): h(i, c, **{'rs': 1.05, 'attic': 1, 'f': 2, 'wh': 1.6, 'ww': .95, **k}) # two and a half storeys
def hip(i, c, **k): h(i, c, **{'sty': 'four', 'end': 2, 'rs': .72, 'dorm': 0, **k})
def cape(i, c, **k): h(i, c, **{'sty': 'cape', 'f': 1, 'rs': .95, 'dorm': 0, 'attic': 1, **k})
def bung(i, c, **k): h(i, c, **{'sty': 'bung', 'f': 1, 'rs': .4, 'win': 2, 'dorm': 0, 'rc': '5c5e60', **k})
def b(i, H, c, m='smooth', f=1, g=None, **k): HAND[i] = {**dict(only=1, f=f, H=H, m=m, c=c, front=front(i), g=g, gs='F', o=dict(p=.12), w='none' if f == 1 else 'punch'), **k}
def flats(i, H, f, c, m='brick', bay=3.9, **k): HAND[i] = {**dict(only=1, f=f, H=H, m=m, c=c, front=front(i), g=None, gs='', w='slider', wo=dict(bay=bay, ww=1.7, wh=1.3, sill=.95), o=dict(p=.75), bb=bay, t='e6e5df', par=.35, cop='d9d8d2'), **k}
def shop(c='26292b', H=3.6, **k): return dict(k='shop', c=c, h=H, **k)
def glass(c='2c2f31', H=3.4, **k): return dict(k='glass', c=c, h=H, **k)
def band(y, hh, c, s='FLR', d=.14): return [y, hh, d, c, s]
def canopy(i, c): HAND[i] = dict(only=1, canopy=c)
def mans(h_, c, **k): return dict(k='mans', h=h_, c=c, **k)
def gab(c, sl=.3, **k): return dict(k='gable', c=c, sl=sl, **k)
def hp(c, sl=.3, **k): return dict(k='hip', c=c, sl=sl, **k)
# ==== 1 downtown end
hip(553292359, 'a8784a', t='eadfc4', rc='4b4440', porch='hood', win=1, ww=1.3); hip(553292365, 'b3aea3', rc='4c4a48', porch='hood')
h(553292509, 'd9b04a', sty='bung', rs=.85, win=4, ww=1.1, wh=1.9, sill=.75, t='f3f1ea', rc='4a4541'); h(553292287, '7a4a38', sty='cape', f=1, m='cedar', rs=.8, attic=1, rc='4b4745', dorm=0)
h(559786253, 'e6e4dd', rs=1.1, attic=1, rc='2b2b2d', dorm='gable', win=1); h(553292269, 'e9e7e1', rs=.5, porch='part', rc='3a393a')
tall(553292311, '52637a', porch='full', rc='3b3d42', win=1, xg=1); tall(553292264, '6d3029', porch='hood', rc='39363a', chim=1); h(553292312, '5e6266', rc='3e3f42', shut='23262a', porch='part', rs=.9); h(553292248, 'dfdccf', rc='55504c', porch='full', rs=.75)
hip(553292195, '4d5f68', rc='3f4144', porch='hood'); tall(553292193, '4a4843', t='ece9e2', rc='36363a', win=4); h(553292216, 'e8e6e0', rc='3b3a3d', porch='full', rs=.9); h(553292214, 'e3d7a6', rc='38373b', porch='full', rs=.95, attic=1)
hip(553292202, '1f4a3a', f=2, rs=.6, t='f0efea', rc='4c5450', win=4, ww=1.35, wh=1.6, extra=.5, lift=1.1, porch='stoop', dorm='hip') # bottle green at Botsford
b(124144470, 9, '4d4038', 'stone', f=2, w='slot', wo=dict(bay=3.4, ww=.6, wh=2.7, sill=.7), t='7a6a5c', o=dict(p=.7), gs='', par=.5, cop='6a5d52', x=[['up', 'S', .08, 15, 8, 'tri', '5b4d44'], ['up', 'S', .62, 13, 7, 'tri', '5b4d44']], z=[dict(s='S', a=.8, b=1, m='brick', c='7b6046', p=0)], hv=3)
tall(561022998, '3c4250', m='cedar', rc='35343a', porch='full'); h(553355490, 'ddd6c2', rc='6b665f', rs=.6, porch='part', ww=1.7, win=1); hip(553355489, '7a3a2c', m='brick', t='e2dccd', rc='3f3c3d', extra=.5, rs=.7, porch='full', dorm='hip')
b(555592834, 5.6, 'b4a894', 'vinyl', f=2, w='sashw', wo=dict(bay=3.4, ww=1.2, wh=1.4, sill=.8), t='efede6', gs='', o=dict(p=.7), r=gab('96603f', .75, seam=1, ea=.5), x=[['gabs', 'F', 3, 7, 3.6, '96603f', 'b4a894', 1, 0]]) # walls not seen: a quiet tan
flats(168586261, 11, 4, '70352a', w='slider', x=[['pan', 'F', .2, .34, 2.8, 10.6, 'e8e7e1', .05], ['pan', 'F', .66, .8, 2.8, 10.6, 'e8e7e1', .05], ['pan', 'R', .1, .16, 2.8, 10.6, 'e8e7e1', .05], ['pan', 'R', .4, .46, 2.8, 10.6, 'e8e7e1', .05], ['pan', 'R', .7, .76, 2.8, 10.6, 'e8e7e1', .05]]); HAND[168586261].update(g=dict(k='win', h=2.7, w='slider', m='smooth', mc='7f8f9c', c='e6e5df', wo=dict(bay=3.9, ww=1.6, wh=.9, sill=1.2)), gs='A')
tall(553355549, '6e2430', t='e6e2d9', rc='35333a', end=2, rs=1.25, porch='stoop', ww=1.1); h(553355473, 'b8b0a2', t='ebe8e1', rc='5a463c', rs=.8, xg=2, brickf='7a6552', porch='part'); h(553355547, 'ddd2a0', rc='2f2f33', rs=1.0, attic=1, porch='hood')
b(553355460, 5, '6c5647', 'brick', g=shop('7c1f22', 3.6), par=0, r=hp('45433f', .3, ea=.7), x=[['pan', 'F', 0, 1, 2.75, 3.55, '7c1f22', .12], ['box', -.1, 0, .9, .9, 3.4, 'e6e4dc', 'smooth']])
b(561022918, 6.2, 'c58a35', f=1, g=dict(k='win', h=5.6, w='wide', c='1c1d1f', wo=dict(bay=4.4, ww=3, wh=1.9, sill=.8, glass=60)), par=.5, x=[['box', .1, .1, 6, 5, 2.6, '3f4042', 'metal'], ['pan', 'F', .62, .86, 0, 4.6, '7b6450', .3, 'stone'], ['gabs', 'F', 1, 5, 1.6, '7c2a28', '7b6450', 0, -1.6]], cop='4a3a2c')
h(562241602, '43454b', m='cedar', rs=.35, rc='3a3a3c'); h(562241603, '6b6a67', m='cedar', rs=.95, attic=1, rc='3b3a3c', porch='part')
b(562241604, 9.4, 'a2977f', f=3, w='sashw', t='eae4d4', wo=dict(bay=3.2, ww=1, wh=1.6, sill=.8), o=dict(p=.6), gs='', x=[['bays', 'F', [.27, .73], 2.9, .8, 0, 9.2, dict(w='sashw', wo=dict(bay=2.9, ww=.8, wh=1.6, sill=.8, k=2, gap=.12), c='eae4d4', m='board')]])
b(561022917, 4.4, '5b4a40', 'brick', g=shop('2f8a3e', 3.6)); b(562241605, 4.3, '5e231f', 'board', t='e6dcc6', g=shop('e6dcc6', 3.5))
b(562241606, 7.5, 'b9c39b', f=2, w='punch', t='efeee8', g=shop('2f4a3c', 3.9), gs='FR', cor='thin', cc='efeee8', z=[dict(s='F', a=0, b=.45, m='brick', c='6f4632')], x=[['awn', 'F', .5, .96, 3.2, 'eeede8', 1, .7], ['awn', 'R', .1, .9, 3.2, 'eeede8', 1, .7]])
b(562241607, 6.4, '6b4535', 'brick', f=2, g=shop('4a3a30'), gs='FL', r=hp('5e4538', .3, ea=.5))
# ==== 2 old houses, shops and St. Augustine's
cape(553355319, '5a5752', m='cedar', t='e9e6df', rc='4e4540', chim=1, porch='hood', rs=1.05); hip(553355320, 'b8bdc2', extra=.5, dorm='hip', rc='35353a', porch='full', rs=.8); hip(553355321, 'c9ccd0', sty='new2', rs=.4, rc='45454a')
hip(553355315, '8b7758', m='brick', rc='7c3a2c', shut='6b2626', win=1, rs=.55, porch='hood'); HAND[564821972] = dict(only=1, shed=1, H=2.8, c='54585c', rc='4a4848', rs=.4, m='board')
b(564822026, 12.5, '4b4038', 'stone', f=4, w='sashw', wo=dict(bay=2.8, ww=.85, wh=1.8, sill=.8), t='d9d2c4', gs='', o={}, r=dict(k='hip', c='39363a', sl=.95, ea=.5), x=[['gabs', 'F', 2, 6, 4.4, '39363a', '4b4038', 0, 0]])
WP = lambda s, *a: [['pan', s, u-.035, u+.035, .4, 9.9, 'e9e8e2', .06] for u in a]
flats(553355331, 12.5, 4, '6c3428', par=0, r=hp('37332f', .16, ea=1.1), x=[['balc', 'F', 2, 0, 2.9, '26282a'], ['balc', 'R', 2, 1, 2.9, '26282a'], *WP('L', .3, .7)]); flats(553355329, 9.6, 3, '6c3428', par=0, r=hp('3f3a37', .16, ea=1.1), x=[['balc', 'R', 2, 0, 2.9, 'e9e8e2']]); flats(553355330, 9.8, 3, '6c3428', par=0, r=hp('4a3a30', .16, ea=1.1), x=[['balc', 'F', 2, 0, 2.9, 'e9e8e2'], *WP('L', .5)])
cape(575772421, '692f27', m='cedar', t='ded4bf', rc='4b4643', chim=1, rs=.7, eave=.7, dorm='gable', porch='full', lift=1); cape(575772423, 'aeb5ab', rc='3c4744', dorm='gable', porch='full', chim=1, rs=.85)
hip(575772424, '6d2a2b', m='cedar', t='ece8df', rc='35353a', rs=.6, porch='stoop', brickf='5b4030'); hip(575995126, '6b6257', t='e9e3d5', rc='453f3c', extra=.5, rs=.7, dorm='hip', brickf='', stone='6f6a62', porch='hood', ww=1.1)
h(575995114, '6f7e8c', rc='3d3f43', rs=.7, porch='part'); hip(575995113, '47535f', t='e6e5df', rc='35373b', rs=.6, stone='', porch='part'); cape(674018247, 'e6e3da', rc='3b3a3c', dorm='gable', porch='full'); tall(674018860, '2f3a45', m='cedar', t='dedcd4', rc='3a3436', turret='3a3436', porch='hood')
b(575995111, 3.6, 'b9a583', 'brick', f=1, w='wide', t='e8e6dc', wo=dict(bay=4.6, ww=3, wh=2, sill=.7), g=None, gs='', o=dict(p=.8), r=mans(3.6, '3f8f7d', bay=5.6, dw=1.9, dc='eeece4', **{'in': 2.4}), x=[['gabs', 'F', 1, 6, 2.8, '3f8f7d', 'eeece4', 1, 0]])
hip(674018806, 'd8c478', t='ece8dc', rc='4b4440', porch='full', rs=.7); hip(575994994, 'e6e5df', rc='2f2e33', chim=1, rs=.75, porch='part')
b(168521100, 11.8, '532d27', 'brick', f=3, w='sashw', wo=dict(bay=3.1, ww=.95, wh=1.8, sill=.8), t='e9e7df', g=shop('4a3426', 3.9, m='board', mc='4a3426'), gs='F', cor='plain', cc='3b211c', o=dict(p=.4), z=[dict(s='F', a=.02, b=.3, g=dict(c='2f7f7c'))], x=[['pan', 'R', .3, .62, 6, 9.6, 'b9a58a', .08], ['pan', 'F', .5, .512, 4.4, 7.4, '17181a', .9]])
b(575994993, 5.2, 'b14a3c', f=2, w='sashw', p=.5, g=shop('4a3a30', 3), t='ecebe4', r=gab('6b5a4c', .85), o=dict(p=.4), x=[['awn', 'F', .03, .97, 3.1, '5f6b3a', 1.3, .8]])
b(168521099, 8, '653126', 'brick', f=2, w='sash', wo=dict(bay=2.9, ww=1.2, wh=1.8, sill=.8, glass=60), t='8b6a58', g=shop('1f2123', 3.8), gs='FL', cop='9a8a78', par=.6, x=[['up', 'F', .5, 5, 1, 'step', '9a8a78'], ['pan', 'L', .62, .95, 4.6, 7.2, 'ecebe4', .1], ['pan', 'L', .65, .92, 4.8, 7, '8d9a94', .14], ['box', 0, .2, 1.6, 1.2, 1.4, '9a9c9a']])
hip(575995012, '92543f', m='brick', rc='55392f', rs=.55, porch='hood'); hip(575995010, '6f655a', m='cedar', rc='50463f', rs=.65, porch='full')
b(575995011, 3.4, '8a4a35', 'brick', f=1, w='sashw', t='efeee9', wo=dict(bay=2.7, ww=1.3, wh=1.35, sill=.95), g=None, gs='', o=dict(p=.6), r=hp('a2382f', .75, seam=1, ea=.6), x=[['gabs', 'F', 1, 6.5, 3.6, 'a2382f', 'eceae3', 1, 0]])
b(575995009, 3.9, 'e2e2dc', f=1, g=glass('8d9092', 3.1), gs='FR', par=.5, cop='d5d5cf', x=[['box', 0, -.45, 5, 3.2, 3.6, 'dcdcd6', 'vinyl']])
canopy(168586258, 'd9dad8')
flats(168520768, 22, 7, '8a7a68', bay=4.1, w='picture', wo=dict(bay=4.1, ww=1.9, wh=1.35, sill=.85), t='eceae3', cop='c9c2b2', g=glass('17181a', 3.7, rec=2, cs=5.2, cw=.5, cm='brick', cc='8a7a68'), gs='F', o=dict(p=.5), z=[dict(s='R', p=0)], b=[[y, .22, .05, 'b9b2a2', 'A'] for y in (6.7, 9.8, 12.8, 15.9, 18.9)],
  x=[['can', 'F', .5, 34, 1.6, 3.4, .3, '17181a'], *[['pan', 'F', u-.045, u+.045, 3.9, 21.6, '4a433b', .03] for u in (.2, .5, .8)], ['balc', 'F', 5, 2, 3.5, 'e8dfc8'], ['pan', 'R', .18, .26, 6, 18, '2f6b4a', .1]])
b(168586259, 4.6, 'dcdcd8', g=shop('2b4f8f', 3.5), gs='FR', x=[['gabs', 'F', 1, 7, 1.6, '6b6f73', 'dcdcd8', 1, .2]]); b(674018851, 4, '6b7378', 'vinyl', g=shop('2b4f8f', 3.2), gs='FL', w='punch', p=.5, r=gab('9c332e', .35, seam=1))
b(674018611, 4.5, '26282b', g=glass('26282b', 3.8), gs='FR', b=[band(3.7, .7, '2f7a4a')], x=[['pan', 'F', .5, 1, 3.7, 4.4, '2b5a9a', .16]]); b(674018321, 4, '6b5243', 'brick', w='wide', p=.8)
b(674018587, 7.6, 'e6e6e2', 'vinyl', f=2, w='sashw', g=shop('6b1f2c', 3.7, m='board', mc='6b1f2c'), gs='FR', par=.5, x=[['up', 'F', .85, 2.6, .9, 'rect', 'e6e6e2']], o=dict(p=.6)); flats(674018439, 6.6, 2, '5d2f2a', w='sashw', wo=dict(bay=3.2, ww=1, wh=1.5, sill=.85))
hip(674018385, 'a59c8a', extra=.5, dorm='hip', rc='38353a', porch='full', rs=.7); b(674018597, 3.4, '8d8d86', 'vinyl', g=shop('e9e8e3', 3), r=gab('4a4a4b', .4))
b(674018408, 6.6, 'e8e6df', 'vinyl', f=2, w='six', t='f1f0eb', wo=dict(bay=3, ww=1.3, wh=1.4, sill=.9), g=dict(k='win', h=3.4, w='sashw', c='f1f0eb', wo=dict(bay=1.5, ww=.75, wh=2.1, sill=.6)), gs='FR', par=.3, cop='7a3430', b=[[6.3, .5, .3, '7a3430', 'A'], [3.2, .3, .25, '7a3430', 'FR']])
cape(674018609, 'dcdad2', rc='5d4438', dorm='gable', porch='hood', rs=.85); b(674018329, 5, '4f4741', 'brick', g=glass('2b2826', 3.2), gs='F', b=[band(3.4, 1.4, '2f2a33', 'F', .5)])
b(674018558, 5, '7a3e31', 'brick', w='slot', wo=dict(bay=3, ww=1.1, wh=1.1, sill=2.4, glass=60), g=None, gs='', o=dict(p=.9), x=[*[['pan', 'R', (k+.5)/7-.025, (k+.5)/7+.025, .5, 2.2, 'e9e8e3', .06] for k in range(7)], *[['pan', 'F', (k+.5)/4-.045, (k+.5)/4+.045, .5, 2.2, 'e9e8e3', .06] for k in range(4)], ['can', 'R', .06, 4, 2, 2.8, .4, '24385f']])
b(674018264, 8.2, '3a3f45', 'rib', f=1, o=dict(p=0), z=[dict(s='R', b=.5, a=0, g=dict(k='blank', h=3))], b=[[0, 2.9, .06, 'd9b32d', 'R']], x=[['pan', 'F', .3, .52, 2.9, 7.6, '141618', .12], ['pan', 'F', .33, .49, 0, 2.3, '1f2224', .08], ['pan', 'F', .33, .49, 5.6, 6.6, '4d9a4a', .15]]); b(674020482, 4.2, 'a7957a', g=shop('5a4a3a', 3.2), gs='F', r=gab('4e4f4c', .3), x=[['can', 'F', .2, 3.4, 1.8, 2.8, .4, '2f6b4a', 2]])
# ==== 3 mid-street strip to Killam
b(674020470, 5, 'e4e0d3', 'vinyl', g=shop('6b1f2c', 3.4, m='board', mc='e4e0d3'), gs='FR', x=[['up', 'F', .5, 17, 1.3, 'step', 'e4e0d3']], cop='c9c5b8'); b(674020803, 6.2, 'c9c8c2', 'vinyl', f=2, w='sashw', g=shop('4a4e52', 3.3), gs='F', r=gab('36343a', .55), o=dict(p=.5))
b(674020575, 3.9, '857a68', 'brick', w='wide', t='e8e6df', wo=dict(bay=2.2, ww=1.9, wh=1.8, sill=.95, glass=90), g=None, gs='', o=dict(p=.9), r=hp('6b3a32', .3, ea=.9), b=[[.3, .6, .05, 'a08a52', 'A']]); canopy(674021217, 'dedfdd')
b(674021008, 7.2, 'ddd7bd', f=2, w='punch', p=.35, g=dict(k='win', h=3.7, w='wide', c='c4642a', p=.5), gs='FR', b=[band(6.7, .6, '5b4a3d', 'A', .25)], cop='5b4a3d'); b(674020734, 5, 'bda688', w='wide', t='6a5c4a', wo=dict(bay=3.6, ww=2.1, wh=1.9, sill=.8), g=None, gs='', o=dict(p=.7), ca=1, cor='plain', cc='d3c4a8')
b(674020519, 3.2, '4b4037', 'board', g=shop('2b2622', 2.9), r=hp('3f5a47', .35, seam=1, ea=.6)); hip(674020936, '7a3a33', m='brick', t='ececea', rc='4a4042', f=1, sty='bung', rs=.7)
h(674020005, '6d6558', sty='cape', f=1, m='stone', rc='2f4a3c', rs=1.5, attic=1, dorm=0, win=8, ww=.7, wh=1.5, t='d9d2c0', chim=1, xg=1, extra=.9) # storybook fieldstone cottage
b(674019903, 4.4, 'ddd6b8', 'rib', g=shop('7c2632', 3.4), r=gab('7c2632', .22, seam=1, ea=.4), x=[['awn', 'F', .03, .97, 3.5, '7c2632', 1.5, .9]]); b(674020337, 6, 'd8d9d6', 'vinyl', f=2, w='sashw', g=shop('4a4e52', 3.2, m='board', mc='4a4e52'), r=gab('3a393d', .5), o=dict(p=.6)); b(674020214, 3.8, 'cdb67f', g=shop('c4482a', 3.2), r=gab('3a383a', .35))
b(674020948, 5.6, 'a39c88', g=dict(k='dock', c='e2e5e4', h=4.2), gs='FL', x=[['pan', 'F', 0, .5, 4.3, 5.5, '3f9a46', .15], ['pan', 'F', .5, 1, 4.3, 5.5, '24407a', .15], ['pan', 'L', 0, 1, 4.3, 5.5, '3f9a46', .15]])
b(674020850, 4.2, '9a8259', 'brick', g=glass('4a1c1f', 3), gs='FR', w='wide', r=gab('4b4038', .35, ea=.7), x=[['pan', 'F', .55, .95, 2.9, 3.9, '7c1f2a', .12]]); b(674021065, 6.6, 'a08c68', 'brick', f=2, w='wide', wo=dict(bay=3.6, ww=1.8, wh=1.4, sill=.9), g=None, gs='', o={}, r=hp('453b36', .28, ea=.6))
flats(674021168, 11.6, 4, '6a342c', w='six', bay=3.8, wo=dict(bay=3.8, ww=1.8, wh=1.35, sill=.9), t='efeee9')
b(674020557, 11.8, 'ddd3b4', f=4, w='sashw', wo=dict(bay=3.4, ww=1, wh=1.5, sill=.85), t='efeee8', g=dict(k='win', h=3.1, w='sashw', m='smooth', mc='6b2626', c='efeee8', wo=dict(bay=3.4, ww=1, wh=1.4, sill=.9)), gs='A', o=dict(p=.8), par=.3, x=[['tower', 'NW', 5.6, .8, 'flat', 0, '4a4643', dict(round=1, w='sashw', cc='4a4643')], ['escape', 'R', .55, 4, 'none']])
hip(674020353, 'e3e3df', rc='38383b', porch='full', rs=.7)
b(388719803, 12.4, '857462', 'precast', f=3, w='ribbon', wo=dict(bay=6, wh=1.7, sill=1.1, glass=150, tint='2f5a78'), t='6a5c4d', g=glass('5a5048', 3.6, rec=1.4, cs=6, cw=.8, cm='precast', cc='857462'), gs='FR', o={}, par=.6, x=[['barrel', 9, 3.2, '4f8fa3'], ['pan', 'F', .9, 1, 0, 13, '857462', .5, 'precast']])
b(674020661, 4.6, 'e6e2d6', g=dict(k='win', w='arch', h=4.4, m='smooth', mc='e6e2d6', c='3a2c22', wo=dict(bay=3.6, ww=2.6, wh=3, sill=.35, glass=40)), gs='FLR', x=[['fins', 'F', 3.6, .7, .18, '7b6f5e', 0, 3.7], ['fins', 'L', 3.6, .7, .18, '7b6f5e', 0, 3.7], ['fins', 'R', 3.6, .7, .18, '7b6f5e', 0, 3.7], ['box', 0, -.3, 6, 4, 2.4, '6f3a2e', 'brick']], b=[band(4.2, .7, '4b3a30', 'FLR', .3)])
h(121509300, '8a4a3a', sty='bung', f=1, m='brick', rs=.6, rc='4a4443'); h(121509313, '4d2b2a', m='brick', rc='35333a', chim=1, rs=.8, porch='hood'); b(121509283, 4.4, 'a9abaa', w='wide', t='efeee9', wo=dict(bay=4, ww=2.8, wh=1.3, sill=1), g=None, gs='', o=dict(p=.6), b=[band(3.6, .8, '3f4448', 'FLR')]); cape(121509297, 'cdc09a', rc='594338', dorm='gable', porch='stoop', ww=1.2)
b(121509316, 5, '7c7365', 'rib', g=shop('17181a', 3.4, m='stone', mc='8a7f6e'), gs='FL', o=dict(p=.1), z=[dict(s='R', c='24385f')], b=[band(3.5, .9, '1c1d1f', 'FL')]); flats(674020657, 6.4, 2, '6a2f2c'); b(121509315, 6.6, 'd2c37f', 'vinyl', f=2, w='sashw', p=.5, g=shop('1f1f20', 3.6), par=.2, x=[['up', 'F', .5, 8, 1.5, 'step', 'efe8c8']], cop='b9ab6c', o=dict(p=.3))
b(121509307, 5.2, 'b9a68a', 'brick', g=shop('4b4a46', 3.8), gs='F', z=[dict(s='R', m='smooth', c='e6e5df')], par=.8, x=[['pan', 'F', 0, .32, 3.7, 5, 'c0242b', .16], ['pan', 'F', .36, .98, 3.7, 4.6, 'e2dccb', .14]]); b(121509286, 3.7, '2c4a86', g=dict(k='win', w='square', c='efeee9', h=3.4, wo=dict(bay=2.6, ww=1.2, wh=1.2, sill=1.1)), gs='FLR', r=hp('4d5a60', .35, ea=.5)); hip(121509309, 'd5cdb8', rc='3b3a3d', rs=1.0, dorm='hip', porch='stoop')
hip(121509284, '3f4a58', t='e4e4e0', rc='36353a', rs=.95, porch='full', win=1, ww=1.1); b(121509302, 6, 'd9dad8', 'rib', g=shop('b8281f', 3.6), gs='R', par=.4, cop='b8281f', b=[[5.7, .3, .08, 'b8281f', 'A']], z=[dict(s='F', w='wide', p=.4)], x=[['can', 'F', .85, 7, 2.4, 3.4, .5, 'b8281f', 3, 'b8281f'], ['box', .5, 0, 10, 8, 2, 'd3d4d2', 'vinyl']])
b(121509311, 3.4, 'cfc7ae', 'vinyl', g=shop('8a2a22', 2.9), r=gab('46433f', .5)); h(121509306, '8a4034', sty='bung', f=1, m='brick', rs=.5, rc='55504c', porch='full'); b(121509295, 5.6, '9a9b98', g=shop('d9d9d4', 3.9, m='block', mc='c9c2b0'), gs='FR', b=[band(3.9, .9, 'e9e8e3', 'FR')]); b(121509310, 3.4, '5d4a3e', 'brick', g=glass('1f2224', 3), gs='FRL', r=mans(1.3, '1f5aa5', seam=1, **{'in': .8}), o=dict(p=.4, w='wide'))
b(121509296, 3.4, '6b5a46', 'brick', g=shop('3b2f26', 3), r=hp('3f5547', .35, ea=.6)); bung(121509293, '5f3632', rc='3c3a3c', rs=.6, win=1, t='ecebe6'); b(121509291, 3.5, '5b4036', 'brick', g=glass('1c1d1f', 3.1), gs='FLR', r=mans(1.7, '1f6fb0', seam=1, **{'in': 1.5}), b=[[3.2, .25, .2, 'e2b52c', 'FLR']]); hip(121509289, '5b2b27', m='brick', rc='38363a', rs=.55, porch='part')
b(121350580, 6.2, '8a5a40', 'brick', f=2, w='slot', wo=dict(bay=4.4, ww=.9, wh=1.1, sill=.8, k=2, gap=.2, glass=50), t='d9cdb8', g=None, gs='', o=dict(p=.8), par=.4, x=[['gable', 'E', '2f2f33', '8a5a40', 7, 'ecebe4']])
flats(43048489, 18, 5, '6e3329', w='ribbon', wo=dict(bay=6, wh=1.5, sill=1.05, glass=60), cop='4a231c', g=glass('8e2226', 4), gs='FR', o={}, b=[band(3.9, .9, 'b3262a', 'FR')]); canopy(121350578, '22488f'); b(121350579, 4.8, 'b3a78f', g=glass('2c2f31', 3.3), gs='FLR', b=[band(3.5, 1, '22488f', 'FLR')])
# ==== 4 fast food and motel
b(121349283, 3.8, '5a2430', 'board', w='square', g=None, gs='', o=dict(p=.5), b=[band(2.9, .8, 'e8c21f', 'A')]); bung(121349281, 'ebeae5', rc='34363a', rs=.6, win=1); b(121349262, 5.2, '2456a6', g=dict(k='dock', h=3.6, c='e2e5e4', m='brick', mc='dcdad4'), gs='FR', x=[['tower', 'E', 4, 1.6, 'flat', 0, '2456a6', dict(w='none', gm='smooth', gc='2456a6', cc='2456a6')]])
b(120912615, 5.2, '35363a', g=dict(k='win', w='wide', c='1c1d1f', h=4, wo=dict(bay=4.2, ww=3, wh=2, sill=.8, glass=60)), gs='FLR', x=[['pan', 'F', .1, .3, 0, 7.2, 'b3202a', .5], ['pan', 'F', .3, .55, 0, 5, 'b9b6ae', .2, 'stone']], b=[[5.5, .25, .15, 'c9a227', 'A']]); b(120912616, 4.6, 'd9d6cf', g=glass('6b3a2e', 3.1), gs='FLR', b=[[4.7, .4, .12, 'b3202a', 'A']], x=[['awn', 'F', .02, .98, 3.4, 'b3202a', 1, .7], ['awn', 'R', .02, .5, 3.4, 'b3202a', 1, .7]])
h(121349267, '5b2526', m='brick', t='e8e6df', rc='303135', rs=.9, attic=1, chim=1, porch='stoop'); cape(674020328, '7a7468', m='cedar', rc='3f3f42')
b(121349268, 6.2, 'd5d6d2', 'rib', g=dict(k='dock', h=4.2, c='f0f1ee'), gs='F', b=[band(4.5, 1.6, 'f0c419', 'FLR', .2)], par=.3); b(121349272, 4.8, 'dcdad5', g=dict(k='win', w='wide', h=3.4, c='1c1d1f', m='smooth', mc='8b8f92', wo=dict(bay=3.4, ww=2.8, wh=1.6, sill=.9, glass=40)), gs='FR', x=[['up', 'F', .5, 8, 1, 'rect', 'dcdad5']])
b(120912339, 7.6, 'b09a6c', 'rib', f=1, o=dict(p=0), par=.25, cop='8f7c54', b=[[0, 1.25, .1, '6a5240', 'A']], hv=5, x=[['pan', 'L', .5, .7, 0, 3, '3a3d40', .14], ['can', 'L', .6, 9, 2.6, 3.1, .5, '6a5240', 3, '6a5240']]) # tan metal bowling hall
h(121349286, 'e9e8e3', rc='38393c', rs=1, attic=1, porch='full'); b(120912340, 4.7, '5c4338', 'brick', g=dict(k='dock', h=3.6, c='dfe2e1'), gs='FL', b=[band(3.8, .9, 'b52a26', 'FLR')]); cape(121349288, 'eceae5', rc='2e2f33', rs=1.05, dorm='gable', porch='full', extra=.9)
b(121347060, 4.2, 'deddd8', 'metal', g=dict(k='win', w='wide', h=3.6, c='3a3d40', wo=dict(bay=3, ww=2.1, wh=1.4, sill=1)), gs='FR', b=[[0, .7, .06, '3a3d40', 'A'], [3.8, .35, .15, 'b3262a', 'FR']], x=[['pan', 'F', k/9, k/9+.07, 3.4, 3.8, c, .14] for k, c in enumerate(['b3262a', '24407a', 'e2b52c']*3)]); b(674020759, 4.8, 'dfe0de', g=dict(k='dock', h=3.8, c='eef1f0'), gs='FA', x=[['tower', 'NW', 4, 1, 'flat', 0, '2f6fb5', dict(round=1, w='none', cc='2f6fb5', c='2f6fb5')]])
canopy(121347059, 'c23a2e'); b(121347066, 3.4, '8a6a48', 'brick', g=dict(k='win', w='seg', h=3.2, c='2c2220', wo=dict(bay=3, ww=1.7, wh=1.9, sill=.7, glass=60)), gs='FLR', r=mans(2.2, 'a32c30', seam=1, **{'in': 1.1}), x=[['awn', 'R', .1, .5, 2.9, 'a32c30', .8, .5]])
b(121344004, 5.4, '3a3b3f', g=glass('17181a', 3.6), gs='FR', z=[dict(s='F', a=0, b=.45, c='cfc6ae', par=.1)], x=[['pan', 'F', .44, .47, 0, 6.4, '222326', .8]]); canopy(121344005, 'e6c53c'); b(34262914, 4.2, 'd8d9d4', g=shop('3f9a46', 3.4), gs='FLR')
b(121343999, 5, 'a9a8a2', 'rib', g=glass('4a4d50', 3.5), gs='R', o=dict(p=0), cop='7c1f24')
b(1693393, 6.2, 'a88c5e', 'brick', f=2, w='sashw', t='f0efe9', wo=dict(bay=4.2, ww=1.1, wh=1.8, sill=.6), g=None, gs='', o=dict(w='hotel', p=.9), r=mans(1.4, 'a8483a', **{'in': .9}), x=[['bays', 'F', [.3, .72], 2.6, .7, .4, 6, dict(w='sashw', c='f0efe9', m='board', wo=dict(bay=2.6, ww=.8, wh=1.9, sill=.5, k=2, gap=.12))], ['balc', 'R', 1, 0, 4, 'e9e8e2'], ['gabs', 'F', 2, 3, 1.7, 'a8483a', 'f0efe9', 0, 0]])
b(121343998, 6, 'b7a88a', g=glass('3a3d40', 4), gs='FR', b=[band(5.5, .6, '5a4b40', 'FLR', .25)]); b(96747001, 5.2, '6e2f2b', 'brick', f=1, w='ribbon', wo=dict(bay=6, wh=1.7, sill=1, glass=60), t='c9c2b2', g=None, gs='', o={}, par=.5, cop='c9c2b2', x=[['portal', 'F', .45, 9, 6.4, 1.6, '2c3236', '1f5fa8', 6, 3.6], ['box', .45, 0, 11, 12, 3.4, '6e2f2b', 'brick']])
b(34262913, 4.6, 'b79a80', g=glass('4a2a24', 3.2), gs='FLR', x=[['awn', 'F', .03, .97, 3.3, 'a8443c', 1, .6], ['awn', 'L', .1, .6, 3.3, 'a8443c', 1, .6]]); b(121344009, 3.9, 'b9bcb8', 'vinyl', w='slider', wo=dict(bay=4.8, ww=1.7, wh=1.2, sill=1.1), g=None, gs='', o=dict(p=.6), r=hp('33353a', .42, ea=.6), x=[['can', 'F', .5, 3.4, 1.8, 2.7, .3, 'b9bcb8', 2]])
b(121344007, 4, 'a5784f', 'brick', g=shop('3b2c25', 3.4), gs='A', r=gab('7c6a5a', .4, seam=1, ea=.9), x=[['gabs', 'S', 3, 5, 2, '7c6a5a', 'a5784f', 1, 0]]); b(121344001, 4.9, 'cfc98a', g=dict(k='win', w='six', h=3.6, c='17181a', wo=dict(bay=2.3, ww=1.5, wh=2.3, sill=.6)), gs='FR', b=[band(3.7, .8, '17181a', 'FR')], x=[['awn', 'F', .1, .9, 3.6, '2f7a45', 1, .7], ['awn', 'R', .05, .6, 3.6, '2f7a45', 1, .7]])
b(96669120, 6, 'c2c3bd', 'precast', g=glass('4a4d50', 4), gs='FR', x=[['can', 'F', .5, 14, 2.4, 4, .6, '3a3d40', 2, 'c2c3bd']]); b(96669122, 5, '5f5a52', 'brick', g=shop('2c2a28', 3.6), gs='FLR', b=[band(3.6, .9, '8f8574', 'FLR')]); b(96668400, 4.6, '33343a', g=glass('1c1d1f', 3.4), gs='FL', b=[band(3.6, 1.2, 'cbb04a', 'A', .2)])
# ==== 5 big boxes
b(96668402, 4.6, '5b4a40', 'brick', g=glass('2b2422', 3.2), gs='FLR', b=[band(3.6, .9, '7a2a26', 'FLR')]); b(96668403, 3.8, '6a7078', g=glass('2c3034', 3.1), gs='FLR', r=hp('3a3d42', .4, ea=.6), x=[['tower', 'NE', 4, 1.4, 'pyr', 1.8, '3a3d42', dict(w='none', gm='smooth', gc='6a7078', cc='e6e5df')]])
# the long front of the strip looks south over its lot
b(71270406, 6.4, 'b49a72', 'metal', g=shop('3a3d40', 4), gs='SW', par=.6, hv=12, x=[['awn', 'S', .02, .48, 4.6, '1f5fae', 2.2, 1.2], ['pan', 'S', .5, .66, 4.4, 6.4, 'e0bb2e', .16], ['pan', 'S', .67, .8, 4.4, 6.4, '2f8a4a', .16], ['pan', 'S', .82, .96, 4.4, 6.4, '26282b', .16], ['up', 'S', .58, 16, 1.6, 'rect', 'b49a72'], ['awn', 'W', .3, .95, 4.6, '1f5fae', 2.2, 1.2]])
b(96668404, 8, '3f7fae', 'rib', f=1, o=dict(p=0), r=gab('dfe3e4', .06, seam=1, ea=.2), hv=0, x=[['pavilion', 'F', .74, 22, 6, 3.6, 'f1f1ec'], ['portico', 'F', .24, 17, 3.4, 7.4, 6, 'f1f1ec'], ['pan', 'F', .55, .95, 5.4, 6.8, 'e9e8e2', .1], ['pan', 'R', .15, .45, 5, 6.6, 'e9e8e2', .1]])
b(96527727, 4.8, '2c3550', g=glass('1c2233', 3.5), gs='FLR', b=[band(3.6, .9, '2c3550', 'FLR', .2)], x=[['pan', 'F', .3, .5, 3.7, 4.4, 'd8862f', .24]]); bung(121309545, '6f463b', m='brick', rc='4a4745', end=2, chim=1)
flats(96527658, 11.8, 4, 'b59e78', 'vinyl', bay=3.8, t='efeee8', par=0, g=dict(k='win', h=3, w='slider', m='stone', mc='7b6a58', c='efeee8', wo=dict(bay=3.8, ww=1.7, wh=1.3, sill=.9)), gs='A', r=hp('5f554b', .3, ea=.7), x=[*[['bays', s, u, 5, .7, 0, 11.8, dict(m='vinyl', c='7a5a44', w='slider', wo=dict(bay=5, ww=1.8, wh=1.35, sill=.9), g=0)] for s, u in (('F', [.24, .76]), ('L', [.12, .37, .62, .87]), ('R', [.12, .37, .62, .87]))], ['gabs', 'F', 2, 6, 2.6, '5f554b', '7a5a44', 0, 0], ['gabs', 'L', 4, 6, 2.6, '5f554b', '7a5a44', 0, 0], ['gabs', 'R', 4, 6, 2.6, '5f554b', '7a5a44', 0, 0], ['balc', 'L', 3, 1, 2.8, 'f0efea'], ['balc', 'R', 3, 1, 2.8, 'f0efea'], ['balc', 'F', 3, 1, 2.8, 'f0efea']])
b(121309536, 4.6, 'a59c8e', g=dict(k='win', w='six', h=3.4, c='23402f', wo=dict(bay=3, ww=2, wh=1.9, sill=.7)), x=[['up', 'F', .5, 5, 1.6, 'curve', '8f8a80'], ['pan', 'F', .34, .66, 3.6, 5, 'c8779a', .1]]); bung(121309542, '7d8287', brickf='6f5a50', end=2, rc='45484c', chim=1)
b(124473305, 3.9, '9a8a76', 'vinyl', g=shop('4b4238', 3.2), gs='FR', r=hp('5b5048', .3, ea=1.3), x=[['gabs', 'R', 4, 5, 1.7, '5b5048', 'd8d0be', 0, 0]]); flats(121309530, 9, 3, 'e6e8df', 'vinyl', bay=4.6, wo=dict(bay=4.6, ww=2.5, wh=1.3, sill=.95), par=0, r=hp('5c5049', .28, ea=.6), b=[], x=[['pan', 'F', .05, .28, 2.45, 3.2, 'a9c2a0', .04], ['pan', 'F', .72, .95, 2.45, 3.2, 'a9c2a0', .04], ['pan', 'F', .05, .28, 5.45, 6.2, 'a9c2a0', .04], ['pan', 'F', .72, .95, 5.45, 6.2, 'a9c2a0', .04]])
bung(121309531, '6a5040', m='brick', rc='4d4642', end=2, chim=1); bung(121309532, '85898a', rc='4c4f52', rs=.45); h(121309543, 'e8e8e3', rc='45464a', rs=.6, shut='2f5a43', stone='6b6358', porch='full'); bung(121309527, 'b8ae9d', rc='6e2f2e', chim=1, porch='hood'); bung(121309528, 'eceded', rc='7fb0c4', porch='part', rs=.45)
cape(121309529, 'b59a72', rc='7c3a34', rs=1.05, porch='full'); bung(121309534, '6fa5cd', rc='34383e', end=2, porch='hood'); flats(121309539, 6.4, 2, '4a3f3a', cop='e2e2de'); b(673971034, 5.4, 'c9ccca', g=shop('3a4650', 3.8), gs='F', b=[band(3.8, 1, '7f929e', 'F')], x=[['up', 'F', .3, 9, 1.2, 'rect', 'c9ccca'], ['up', 'F', .7, 9, 1.2, 'rect', 'c9ccca'], ['pan', 'F', .22, .38, 4, 5.6, '1f5fae', .2], ['pan', 'F', .62, .78, 4, 5.6, '1f5fae', .2], ['pan', 'F', .9, 1, 3.6, 5.4, 'c2682f', .25]])
b(96744650, 5.2, 'd19a4a', g=dict(k='win', w='wide', h=4, c='7a2a22', wo=dict(bay=4.6, ww=2.8, wh=1.9, sill=.9, glass=60)), gs='FLR', cop='8c3a2c', b=[[4, .3, .15, '2f6b45', 'FLR']], x=[['up', 'F', .5, 11, 1.4, 'step', '8c3a2c'], ['up', 'R', .5, 9, 1.2, 'step', '8c3a2c']]); b(96666515, 4.8, '5d463b', 'stone', g=glass('2b2220', 3.2), gs='FLR', b=[band(3.6, .9, 'c2542f', 'FLR', .2)], x=[['up', 'F', .5, 8, .9, 'curve', 'c2542f']])
flats(121343172, 8.6, 3, '6e3329', cop='dcdbd6', z=[dict(s='F', a=.4, b=.6, m='smooth', c='b7a078')]); bung(121343169, '7b8791', rc='454a50', end=2); b(121343171, 6.2, 'd9d0b9', f=2, w='square', t='efeee9', wo=dict(bay=3, ww=1.3, wh=1.3, sill=.9), g=glass('6b2a22', 3.2), gs='FR', r=hp('b8402f', .5, seam=1, ea=.7), b=[[3.2, .5, .6, 'b8402f', 'A']])
b(96666512, 5.4, '6f665a', g=dict(k='win', w='wide', h=4.6, c='2b2826', wo=dict(bay=4.4, ww=2.6, wh=1.1, sill=2, glass=50)), gs='FLR', x=[['fins', 'F', 4.4, 1, .25, '8a7f6e', 0, 4.4], ['fins', 'L', 4.4, 1, .25, '8a7f6e', 0, 4.4], ['tower', 'E', 5, 2.4, 'flat', 0, 'd9d5c8', dict(w='none', gm='stone', gc='8a7f6e', c='6f665a', cc='d9d5c8')], ['pergola', 'F', .4, 11, 4, 2.9, '5b4636']])
b(243285595, 5.6, '3b3c3f', g=glass('2b2d2f', 4), gs='FLR', b=[band(4.3, .7, 'e9e8e3', 'FLR')], hv=4); b(96744648, 3.6, 'cdc2a6', g=shop('5a4b40', 3), gs='FR', r=hp('6a5e53', .42, ea=1.6), b=[[3.35, .35, 1.7, '9c3a2c', 'A']]); b(96744649, 3.7, 'cfc5ab', g=shop('5a3a30', 3.1), gs='AFR', r=hp('4d4540', .42, ea=1.8), b=[[3.4, .35, 1.9, '8a3a2c', 'A']], x=[['gabs', 'S', 1, 7, 2.6, '4d4540', 'cfc5ab', 0, 0], ['gabs', 'W', 2, 7, 2.6, '4d4540', 'cfc5ab', 0, 0]])
b(71270396, 7.2, 'a89a80', 'block', g=glass('3a3d40', 3.8), gs='SW', par=.7, hv=12, o=dict(p=0), x=[['pan', 'S', .1, .45, 4.6, 7.4, 'b3262a', .3], ['up', 'S', .28, 26, 2, 'rect', 'b3262a'], ['up', 'S', .72, 20, 1.8, 'tri', '8f8268'], ['pan', 'S', .6, .85, 4.6, 6.6, 'c9bd9f', .2], ['pan', 'W', .1, .3, 4.4, 6.6, 'b3262a', .3]]); b(121343168, 5, 'cfd0cc', 'rib', g=glass('4a4d50', 3.4), gs='E', b=[band(3.6, 1, 'efeee9', 'EN')], z=[dict(s='W', c='b5a78a')])
# ==== 6 Trinity, Hildegard, Upland
canopy(121475446, '27406e'); b(121475448, 5.6, '23473c', 'rib', g=dict(k='dock', h=4.2, c='dfe2e1'), gs='E', b=[[4.6, .9, .12, 'e9e8e3', 'E']]); b(325066659, 5, 'dcdedb', g=glass('4a4d50', 3.6), gs='FRE', b=[band(4.4, .3, 'b03a35', 'A')]); b(672357873, 3.9, 'dedfda', 'vinyl', g=shop('4a4d50', 3.2), gs='F', w='punch', p=.4, r=gab('6a6d6c', .3), o=dict(p=.4))
b(673971533, 4.5, '4f4640', 'brick', g=glass('26282b', 3.4), gs='EN', b=[band(3.5, .8, '26282b', 'EN')], x=[['pan', 'E', .6, .9, 3.6, 4.2, 'b3262a', .2]]); canopy(673971022, 'c03030'); b(673971440, 4.1, '5f564e', g=shop('c03030', 3.3), gs='EN')
b(175822667, 5.4, '5f3a33', 'brick', g=shop('2b2422', 3.7), gs='SW', par=.7, hv=9, b=[[3.7, .9, .35, 'cfc6b2', 'SW']], x=[['up', 'W', .16, 14, 2.4, 'rect', 'b3262a'], ['pan', 'W', .1, .22, 3.7, 8, 'b3262a', .4], ['up', 'S', .3, 12, 2.6, 'tri', '4a4644'], ['up', 'S', .72, 12, 2.6, 'tri', '4a4644'], ['up', 'W', .55, 12, 2.6, 'tri', '4a4644'], ['up', 'W', .85, 12, 2.6, 'tri', '4a4644'], ['awn', 'W', .3, .42, 3.6, 'b3262a', 1.6, .9], ['awn', 'S', .45, .56, 3.6, '2f6b45', 1.6, .9]])
b(673972122, 6, '5a665c', 'vinyl', f=2, w='slider', p=.6, g=shop('2b2d2e', 3.2), gs='EN', b=[band(3.1, .8, 'b3262a', 'EN')], o=dict(p=.5)); b(654333674, 4.6, '45413d', g=glass('1f1e1d', 3.5), gs='A', b=[band(3.7, .6, '2c2a28', 'A')], x=[['pan', 'S', .1, .9, 0, 5.2, '6b5a48', .1, 'board']]); b(673973625, 3.5, '4c4440', 'board', g=dict(k='win', w='curtain', h=3.1, c='2c2826', wo=dict(bay=1.5, sill=.8, tint='4f7f96', glass=160)), gs='EN', r=hp('3d3c3d', .42, ea=1.3))
b(673973505, 3.9, '6a4232', 'brick', g=shop('2f2622', 3.2), gs='ENW', r=gab('5a4a40', .85, ea=1.4), x=[['cupola', -.45, 1.5, 'd9d2c0', '5a4a40'], ['cupola', .45, 1.5, 'd9d2c0', '5a4a40'], ['gabs', 'E', 3, 6, 3, '5a4a40', 'c9b99a', 0, 0]])
b(673973109, 8.4, '9a4a35', 'brick', f=1, g=None, gs='', w='square', wo=dict(bay=7.5, ww=1.3, wh=1.1, sill=1.6, glass=50), o=dict(p=.4), cop='3f7a86', par=.5, b=[[8.5, .4, .1, '3f7a86', 'A']], hv=8, x=[['portal', 'W', .5, 7.5, 6, 1.4, 'c9b48c', 0, 4.4, 3.6], ['glazed', 'W', 0, .22, .4, 6.4], ['glazed', 'N', .9, 1, .4, 6.4]])
b(279927434, 7.4, '8b9094', f=2, w='wide', p=.35, g=glass('17181a', 3.7), gs='EN', b=[band(3.6, .9, '17181a', 'EN')], z=[dict(s='E', a=.68, b=1, m='smooth', c='22282c', w='curtain', wo=dict(bay=1.5, sill=0, tint='26343c', glass=200))], o=dict(p=.2)); b(673971705, 3.8, '5a463c', 'brick', w='sashw', p=.8, g=None, gs='', t='efeee9', r=hp('3c3b3c', .5, ea=.7), x=[['pavilion', 'S', .5, 24, 3, 3.3, 'f1f1ec', 'open'], ['gabs', 'S', 1, 9, 3, '3c3b3c', 'f1f1ec', 0, 0]])
b(673973459, 5.6, 'bfc4c4', g=glass('2b2d2f', 4), gs='FL', b=[band(4, 1.1, '26282b', 'F')])
for i in (673970031, 673970701): flats(i, 5.8, 2, 'b3b7a9', 'vinyl', par=0, r=gab('6b6d68', .34, ea=.6)); HAND[i]['z'] = [dict(s='F', p=0)]
b(673973156, 4.6, '49382f', 'brick', g=glass('1f1c1a', 3.2), gs='FR', b=[band(3.5, 1, '17181a', 'FLR')]); b(673972355, 5, '7d6648', 'block', g=dict(k='dock', h=3.8, c='dfe2e1'), gs='LR', x=[['up', 'F', .5, 6, 1.1, 'step', '8f7858'], ['pan', 'F', .15, .85, 3.2, 4.4, '24407a', .1], ['awn', 'F', .1, .9, 3.1, '24407a', .9, .5]])
bung(673971736, 'ecece6', rc='8b8d8b', shut='23262a', porch='part', win=1); cape(673973360, 'd6ceb8', rc='5a5552', rs=1.1)
b(490182636, 5, 'a39478', g=shop('3b2c22', 3.5), gs='ANE', par=0, r=gab('594a42', .8, ea=.9), x=[['gabs', 'E', 6, 4.6, 2.7, '594a42', 'd9cdb2', 0, 0], ['gabs', 'W', 4, 4.6, 2.7, '594a42', 'd9cdb2', 0, 0], ['tower', 'N', 4.4, 2.6, 'pyr', 4.2, '594a42', dict(w='slot', gm='smooth', gc='d9cdb2', c='d9cdb2', cc='5a4030')]])
flats(673972392, 5.9, 2, '54392f', par=0, r=mans(2.9, '473a34', bay=3.9, dw=2, dc='e6e4dc', **{'in': 1}), x=[*WP('R', .2, .5, .8), *WP('L', .2, .5, .8)]); [p.__setitem__(5, 5.7) for p in HAND[673972392]['x']]
bung(673972266, 'd9dcd8', rc='6f6f6b', end=2, porch='full'); b(599461716, 8.4, '934231', 'brick', f=2, w='wide', wo=dict(bay=4.2, ww=3, wh=1.7, sill=1, glass=60), t='e6dcc4', g=glass('2b2826', 4), gs='FAR', cor='thin', cc='e6dcc4', b=[band(3.9, .8, 'e0bb2e', 'FLR', .2), [4.7, .3, .22, '24407a', 'FLR']], o=dict(p=.7), hv=5)
b(599461715, 6, 'c3c6c2', 'rib', g=None, gs='', o=dict(p=0), r=gab('c9ccc8', .12, seam=1, ea=.3), z=[dict(s='R', w='slot', p=1, wo=dict(bay=3.4, ww=.6, wh=3.6, sill=.8))], x=[['up', 'F', .5, 20, 1.9, 'step', 'c3c6c2'], ['pan', 'F', .34, .66, 3.4, 7.4, '4d5054', .3], ['pan', 'F', .42, .58, 0, 3.2, '33424c', .1], ['can', 'F', .5, 9, 2, 3.2, .4, '4d5054', 2]])
b(673973677, 3.1, 'e6e7e3', 'metal', w='slider', p=.6, g=None, gs='', wo=dict(bay=4, ww=1.4, wh=1, sill=1.1), hv=1, par=.1); b(599461714, 4.6, '4f3e36', 'brick', g=glass('2b2422', 3.2), gs='FLR', b=[band(3.5, .9, '6b3a30', 'FLR')])
# ==== 7 suburban strip, Gorge/Evergreen, bungalows
b(711503583, 2.7, 'e3c97f', 'vinyl', t='f3f1ea', w='slider', wo=dict(bay=2, ww=1.4, wh=1.1, sill=1), g=None, gs='', o=dict(p=.5), r=gab('b9b0a0', .45, ea=.5), x=[['can', 'F', .5, 5.6, 1.6, 2.35, .25, 'f3f1ea', 3, 'f3f1ea'], ['pan', 'F', .04, .12, .8, 1.8, 'd98aa6', .12], ['pan', 'F', .88, .96, .8, 1.8, '7fb0d0', .12]]); b(673972143, 4, 'd8d8d0', 'vinyl', g=shop('4a4d50', 3.2), r=gab('2d3030', .42), o=dict(p=.3))
b(598996170, 4.6, 'b3a589', 'brick', g=shop('1c1d1f', 3.6), gs='FLR', b=[band(3.6, .8, '1c1d1f', 'FL')], x=[['awn', 'F', .03, .97, 3.5, '3f7a55', 1.1, .7], ['tower', 'SE', 4.4, .6, 'pyr', 3, '4d7f6a', dict(w='none', gm='brick', gc='b3a589', cc='efeee9')]])
b(598996167, 5, '5d4a42', 'brick', g=shop('26282b', 3.6), gs='FLR', par=.5, x=[['pan', 'F', k/7+.004, (k+1)/7-.004, 3.6, 4.6, c, .16] for k, c in enumerate(['7c2226', '26282b', 'e6e4dc', '2b2422', '7c2226', 'e6e4dc', '26282b'])]+[['up', 'F', .5, 12, 1.6, 'rect', '1c1d1f']], hv=7)
b(270468314, 4.4, '5f564c', 'board', g=shop('3a332b', 3.2, m='board', mc='5f564c'), gs='F', o=dict(p=.2, w='six'), r=gab('45403c', .55, ea=1), x=[['cupola', -.6, 1.3, '6d6458', '45403c'], ['cupola', 0, 1.3, '6d6458', '45403c'], ['cupola', .6, 1.3, '6d6458', '45403c'], ['gabs', 'F', 3, 6, 2.6, '45403c', '7a7062', 0, 0]])
b(599169851, 4.5, 'dcdcd4', g=glass('4a4640', 3.4), gs='F', r=hp('5b5046', .4, ea=1), z=[dict(s='F', a=.5, b=1, m='brick', c='b8a98d')], x=[['gabs', 'F', 2, 9, 3, '5b5046', 'efeee9', 0, 0], ['pan', 'F', .66, .9, 2.6, 4.2, '26282b', .5]])
b(673972906, 4, '6d6458', 'board', g=shop('3a332b', 3.1, m='board', mc='6d6458'), gs='FLR', r=gab('48423e', .5, ea=1.1), x=[['tower', 'NE', 4.6, 3.6, 'pyr', 3.6, 'efeee8', dict(w='six', gm='board', gc='6d6458', c='6d6458', cc='efeee8')], ['gabs', 'L', 4, 5.4, 2.4, '48423e', '7a7062', 0, 0], ['gabs', 'R', 4, 5.4, 2.4, '48423e', '7a7062', 0, 0]])
b(598996146, 4.4, 'd5d6d0', 'vinyl', g=shop('4a4d50', 3.4), gs='FLR', r=gab('4a4a48', .5, ea=1.2), x=[['gabs', 'F', 9, 6.4, 3.2, '4a4a48', 'efeee9', 0, 0], ['pan', 'F', 0, 1, -.2, .9, '7a4a3c', .06, 'brick']]); b(673973469, 4.6, '7f8b85', 'rib', g=shop('2b2d2e', 3.4), gs='F', r=gab('5a5e5c', .28, seam=1), o=dict(p=.1))
b(598996142, 4.8, 'a98864', g=dict(k='win', w='wide', h=3.6, c='4a2a20', m='smooth', mc='a98864', wo=dict(bay=3.8, ww=2.4, wh=1.8, sill=.8)), gs='FLR', b=[[-.4, 1.1, .1, '8a7a66', 'A']], x=[['awn', 'F', .05, .95, 3.4, 'd08a72', 1, .7], ['awn', 'R', .1, .9, 3.4, 'd08a72', 1, .7], ['tower', 'SE', 4.6, 1.8, 'pyr', 2, '8c4a38', dict(w='none', gm='stone', gc='8a7a66', cc='efe6d2')]]); canopy(673970734, '2b4a80')
b(673972804, 3.5, '8b735c', 'brick', w='slider', p=.8, g=None, gs='', t='efeee9', r=hp('433f3d', .45, ea=.7), x=[['gabs', 'F', 2, 7, 2.6, '433f3d', '8b735c', 0, 0]]); b(598996138, 5.6, '5b7088', g=glass('24344e', 4), gs='FLR', z=[dict(s='F', a=.62, b=1, m='brick', c='a58d6c')], x=[['bays', 'F', [.3], 9, 1.2, 0, 7.4, dict(m='smooth', c='3d5a7c', w='curtain', wo=dict(bay=1.5, sill=0, tint='3d5a7c'), g=0)], ['up', 'F', .3, 10, 2.2, 'curve', '3d5a7c']])
b(598996134, 4.6, '33507a', g=glass('1f2f48', 3.5), gs='A', b=[band(3.6, .8, '33507a', 'A', .2)]); b(673972637, 4, '8d7f70', 'brick', g=shop('3b3a3a', 3.2), gs='FLR', r=gab('5c4f48', .85, ea=.9), x=[['gabs', 'F', 4, 8.4, 4.4, '5c4f48', 'c9bda8', 0, 0]])
b(615698451, 3.5, 'cdbfa8', 'vinyl', g=shop('8a3f42', 3), r=gab('b7686a', .4, seam=1)); b(598996148, 4.3, '85786c', 'brick', g=shop('3f9a46', 3.4), gs='FLR', r=gab('3b3f40', .5, ea=.9), x=[['gabs', 'F', 2, 7, 3, '3b3f40', 'efeee9', 0, 0]]); canopy(673971016, '3f9160')
b(598996160, 3.8, 'c0b193', 'vinyl', w='slider', t='efeee9', wo=dict(bay=3.4, ww=2, wh=1.3, sill=.95), g=None, gs='', o=dict(p=.6), r=hp('44403e', .42, ea=.7), x=[['gabs', 'F', 1, 6, 2.4, '44403e', 'efeee9', 0, 0], ['can', 'F', .5, 5.6, 2.4, 2.8, .35, 'efeee9', 3, 'efeee9'], ['pan', 'F', .12, .22, 3, 3.5, 'b3262a', .12], ['pan', 'F', .76, .86, 3, 3.5, 'b3262a', .12]])
b(598996156, 3.6, 'a59b7c', 'vinyl', w='slider', t='efeee9', wo=dict(bay=3.4, ww=1.6, wh=1.3, sill=.9), g=None, gs='', o=dict(p=.8), r=gab('494540', .5, ea=.6), x=[['gabs', 'F', 2, 11, 4.6, '494540', 'a59b7c', 0, 0]])
bung(673971645, 'e8e8e2', rc='75777a', porch='full'); bung(673970644, '4e3f38', m='brick', rc='2f2e30', chim=1); bung(673972309, '8a3f38', m='brick', rc='333033', end=2, porch='hood')
b(673971221, 4.6, '6a4a3c', 'brick', w='slot', p=.25, wo=dict(bay=6, ww=.7, wh=2.4, sill=1.2), g=None, gs='', o=dict(p=.2), r=gab('584a40', .42, ea=1.1))
bung(673972469, '7a8c96', rc='5c6064', end=2, shut='23262a'); bung(673970178, '868d90', rc='66686a', end=2, gar=3.4, brickf='7a6a60'); h(673973238, '6c8194', sty='split', rc='4d5257', rs=.35, win=2, gar=3.4)
h(673970314, 'ebebe6', rs=1.35, attic=1, rc='2c2d31', win=1, ww=.8, wh=1.75, xg=1, chim=1, porch='part', extra=.3) # steep white farmhouse
bung(673971985, 'e6e7e2', rc='3c3f41', shut='1c1d1f'); bung(673972217, '8d98a0', rc='55585c', rs=.6, win=1); bung(673970996, 'e4e5e2', rc='6c6e6e', rs=.5); bung(673971415, 'ecece8', rc='75777a', porch='full'); bung(673973046, 'dcdedb', rc='6a6c6c'); h(672584611, '8f8a80', sty='new2', rs=.4, rc='55524f', brickf='5f4a40', win=2, porch='hood')
# ==== 8 woods, new apartments, hotels
NP = [['pan', s, u-.04, u+.04, 3.4, 16.6, c, .12] for s in 'LRFB' for u, c in ((.12, 'c9804a'), (.3, '4a5058'), (.5, 'c9804a'), (.7, '4a5058'), (.88, 'c9804a'))]
def slab(i, H, f, c, acc, second, base_, tower): flats(i, H, f, c, 'metal', bay=4.2, t='1f2224', wo=dict(bay=4.2, ww=2.1, wh=1.55, sill=.7, t='1f2224'), cop='2b2d2f', g=dict(k='win', h=3.3, w='slider', m='block', mc=base_, c='1f2224', wo=dict(bay=4.2, ww=2.1, wh=1.6, sill=.7)), gs='A'); HAND[i]['o'] = {}; HAND[i]['z'] = [dict(s=s, a=u, b=u+.09, c=k, m='board' if k == acc else 'metal') for s in 'NSEW' for u, k in ((.0, acc), (.18, second), (.36, acc), (.55, second), (.73, acc), (.91, second))]; HAND[i]['x'] = [['balc', 'N', 4, 1, 3, '1f2224'], ['balc', 'S', 4, 1, 3, '1f2224'], ['balc', 'E', 4, 1, 3, '1f2224'], ['balc', 'W', 4, 1, 3, '1f2224'], ['box', .8, 0, 7, 6, 1.6, acc if tower else second, 'board']]
slab(672585787, 16.4, 5, 'c9ccca', 'c9804a', '4a5058', 'c4b59b', 1); slab(1107654810, 16.4, 5, 'c9ccca', 'c9804a', '4a5058', 'c4b59b', 0); slab(1107651575, 18.6, 6, '6d7278', 'b88f55', '5a5f65', '3f4246', 0)
b(672585272, 4.2, '4f8078', 'metal', g=dict(k='dock', h=3.4, c='e9e9e4'), gs='F', o=dict(p=.1), r=gab('3f4a4a', .75, seam=1)); h(672584886, 'c9a94e', rc='5d5148', rs=1.1, attic=1, shut='23402f', porch='hood')
flats(546662601, 12, 4, '6a5a4a', 'vinyl', bay=4, par=0, r=hp('453d38', .3, ea=.7), z=[dict(s='E', a=.44, b=.56, m='stone', c='8b7b68'), dict(s='W', a=.44, b=.56, m='stone', c='8b7b68')]+[dict(s=s, a=u, b=u+.12, c='a08c6c') for s in 'EW' for u in (.12, .3, .62, .8)], x=[['gabs', 'E', 5, 8, 3, '453d38', 'a08c6c', 0, 0], ['gabs', 'W', 5, 8, 3, '453d38', 'a08c6c', 0, 0], ['balc', 'E', 3, 1, 3, 'f0efea'], ['balc', 'W', 3, 1, 3, 'f0efea'], ['can', 'W', .5, 7, 4, 3.2, .5, '6b5238', 2, '6b5238']])
for i in (672585381, 672584982, 672584860, 672584640): flats(i, 8.4, 3, 'a58a57', bay=4.2, w='hotel', wo=dict(bay=4.2, ww=2.2, wh=1.4, sill=.8), par=0, r=mans(2.2, '35608f', seam=1, **{'in': 1.6}), x=[['gabs', s, 4, 4.6, 2, '35608f', 'c9b483', 1, 0] for s in 'NSEW']); HAND[i]['o'] = {}
b(175683787, 5.8, 'b9b2a2', f=2, w='hotel', wo=dict(bay=3.9, ww=1.7, wh=1.35, sill=.85), g=None, gs='', o={}, r=hp('635b54', .32, ea=.7), x=[['gabs', 'F', 4, 5, 2, '635b54', 'd9d3c4', 0, 0], ['can', 'F', .5, 8, 5, 3.4, .6, 'd9d3c4', 2, 'd9d3c4']])

# ==== houses nobody saw: the survey's shares, fixed by the building's id
def frac(i, salt): return ((i*2654435761 ^ salt*97531) % 1000003)/1000003
def pick(i, salt, a):
    r = frac(i, salt)*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
OLD = [('e6e4dc', 20), ('efece2', 15), ('d8c78f', 12), ('8f9194', 10), ('6b6d70', 10), ('50606f', 10), ('6a2c2a', 13), ('6a5a4a', 7), ('1f4a3a', 3)]
NEWER = [('e6e7e2', 45), ('9aa3a8', 15), ('84909a', 15), ('6a4238', 20), ('d9cb98', 5)]
OTHER = set()
for f in glob.glob(ROOT+'/docs/survey/*.json'):
    if not f.endswith('mountain.json'): OTHER |= {b_.get('osm') for b_ in json.load(open(f)).get('buildings', [])}
NAMED = [(p_['x'], p_['z'], p_['t']) for p_ in DATA['points'] if p_['t'].get('name') and any(k in p_['t'] for k in ('shop', 'amenity', 'office', 'craft', 'healthcare', 'leisure', 'tourism')) and p_['t'].get('amenity') not in ('bus_station', 'parking', 'atm')]
STATS = []
for b_ in DATA['buildings']:
    i, p_ = b_['id'], b_['p']
    if i in SEEN or i in OTHER or not (-7400 < p_[0] < 420 and p_[1] < -600) or not set(b_['t']) <= {'building', 'addr:city', 'addr:street', 'addr:housenumber', 'building:levels'} or b_['t'].get('building') not in ('yes', 'house', 'detached', 'residential'): continue
    n = len(p_)//2; q = place(sum(p_[::2])/n, sum(p_[1::2])/n); a = walls(p_)[0]
    if q[0] > 52 or not 55 < a < 330 or not 60 < q[1] < tx(-7300) or any(math.hypot(x-p_[0], z-p_[1]) < 24 for x, z, _ in NAMED): continue
    STATS.append(i); old = q[3] > -2640
    if old:
        c = pick(i, 1, OLD); ty = pick(i, 2, [('cape', 60), ('tall', 35), ('bung', 5)]); ro = pick(i, 3, [('g', 60), ('h', 40)]); k = dict(rc=pick(i, 4, [('35353a', 6), ('453f3c', 3), ('5a463c', 1)]), porch=pick(i, 5, [('full', 4), ('part', 2), ('stoop', 3)]), m=pick(i, 6, [('vinyl', 70), ('brick', 15), ('cedar', 15)]), chim=int(frac(i, 7) < .3))
        if k['m'] == 'cedar' and c in ('e6e4dc', 'efece2'): k['m'] = 'vinyl' # white houses are clapboard
        if k['m'] == 'brick': c = ['7a3a2c', '6c3428', '8b5a45'][i % 3]
        if ty == 'bung': bung(i, c, **{**k, 'end': 2 if ro == 'h' else 1})
        elif ro == 'h': hip(i, c, **{**k, 'extra': .5 if ty == 'tall' else 0, 'dorm': 'hip' if ty == 'tall' else 0})
        elif ty == 'tall': tall(i, c, **k)
        else: cape(i, c, **{**k, 'dorm': pick(i, 8, [('gable', 5), (0, 5)])})
    else:
        c = pick(i, 1, NEWER); k = dict(rc=pick(i, 4, [('66686a', 5), ('4a4c4e', 3), ('2f3033', 2)]), end=2 if frac(i, 3) < .4 else 1, m='brick' if c == '6a4238' else 'vinyl', gar=3.4 if frac(i, 9) < .3 else 0, porch=pick(i, 5, [('hood', 3), ('stoop', 5), ('part', 2)]), chim=int(frac(i, 7) < .35))
        if frac(i, 2) < .75: bung(i, c, **k)
        else: h(i, c, **{**k, 'sty': 'new2', 'rs': .5, 'win': 2})

# ==== pylon signs: one per lot from St. Augustine's to Gorge Road, in the forms and colours of the survey, with the names the map has there
def shops_of(i): # names on a building, its own first
    p_ = BL[i]['p']; n = len(p_)//2; own = BL[i]['t'].get('name'); o = [own] if own else []
    for x, z, t in NAMED:
        d = min(math.hypot(p_[2*k]+(p_[(2*k+2) % (2*n)]-p_[2*k])*u-x, p_[2*k+1]+(p_[(2*k+3) % (2*n)]-p_[2*k+1])*u-z) for k in range(n) for u in (0, .25, .5, .75))
        ins = False; j = n-1
        for k in range(n):
            if (p_[2*k+1] > z) != (p_[2*j+1] > z) and x < (p_[2*j]-p_[2*k])*(z-p_[2*k+1])/(p_[2*j+1]-p_[2*k+1])+p_[2*k]: ins = not ins
            j = k
        if (ins or d < 7) and not any(t['name'][:6] == q[:6] for q in o): o.append(t['name'])
    return [q.replace(' Moncton', '') if len(q) > 24 else q for q in o]
ROADS = [r for r in DATA['roads'] if r.get('car') and 'Mountain Road' not in (r.get('name') or '')]
RSEG = [(r['p'][k], r['p'][k+1], r['p'][k+2], r['p'][k+3], r['w']/2) for r in ROADS for k in range(0, len(r['p'])-2, 2)]
RSEG = [q for q in RSEG if -7800 < q[0] < 450 and place(q[0], q[1])[0] < 110]
def sd(x, z, ax, az, bx, bz): dx, dz = bx-ax, bz-az; k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz or 1))); return math.hypot(ax+dx*k-x, az+dz*k-z)
NEARB = [b_['p'] for b_ in DATA['buildings'] if -7800 < b_['p'][0] < 450 and b_['p'][1] < -600 and place(b_['p'][0], b_['p'][1])[0] < 90]
CORNERS = [(-2151.7, -1307.9), (-1365.4, -1088.5), (-1642.8, -1183.3), (-1733.3, -1208.6), (-2600.2, -1498.5), (-2967.4, -1708.0), (-3101.5, -1805.1), (-3389.5, -2014.8), (-1767.9, -1196.7), (-1830.3, -1214.8), (-1974.8, -1254.7), (-3177.3, -1834.2)] # places inside the rounded street corners of the game's ground, found by testing every sign there
def free(x, z, r): return all(math.hypot(x-a_, z-b_) > 4.5 for a_, b_ in CORNERS) and all(sd(x, z, *q[:4]) > q[4]+r for q in RSEG if abs(q[0]-x) < 160) and all(sd(x, z, p_[k], p_[k+1], p_[(k+2) % len(p_)], p_[(k+3) % len(p_)]) > r+.4 for p_ in NEARB if abs(p_[0]-x) < 120 for k in range(0, len(p_), 2))
PYL = [] # (t, side)
def spot(t0, s, w, gap=16, reach=46):
    for j in range(0, reach, 3):
        for q in ((j,) if j == 0 else (j, -j)):
            t = t0+q; x0 = at(t, 0)[0]; d = s*(half(x0)+1.8+1.15+w/2); x, z, y = at(t, d)
            if all(abs(t-u) > gap or v != s for u, v in PYL) and free(x, z, w/2+.5): PYL.append((t, s)); return round(x, 2), round(z, 2), round(y, 1)
def sign(t0, s, w, H, panels, posts=2, pc='5a5d60', **k): # panels from the top: [height, colour, text, text colour, width]
    q = spot(t0, s, w)
    if not q: return False
    y, pn = H, []
    for hh, c, *r in panels: pn.append([round(y-hh, 2), round(y, 2), c, *r]); y -= hh+.12
    OBJECTS.append(dict(k='mast', x=q[0], z=q[1], yaw=q[2], w=w, h=round(H, 2), posts=posts, pc=pc, pn=pn, **k)); return True
W, K = 'f0f0ec', '1c1d1f'
FG = lambda c: 'f4f2ea' if sum(int(c[k:k+2], 16)*q for k, q in ((0, .3), (2, .6), (4, .1))) < 135 else '24282c'
def lot(i, w, H, cols, posts=2, pc='5a5d60', names=None, shift=0, big=1.7, **k): # sign of the lot of building i: a tall top panel, then one strip per name
    n = names if names is not None else shops_of(i); p_ = BL[i]['p']; m = len(p_)//2; q = place(sum(p_[::2])/m, sum(p_[1::2])/m); rows = []
    for j, c in enumerate(cols): t = n[j] if j < len(n) else None; rows.append([big if j == 0 else .8, c] + ([t, FG(c)] if t else []))
    return sign(q[1]+shift, 1 if q[2] > 0 else -1, w, H, rows, posts, pc, **k)

lot(674018321, 3, 6.4, [W, '3a4a5a'], pc='e9e8e3'); lot(674018597, 3.2, 4.4, [W], pc='3a2f26'); lot(674018408, 1.6, 6.2, ['b3262a', 'e0bb2e', '2f7a45'], names=['Hynes']); lot(674018329, 3, 5.4, ['b3262a', 'e0bb2e', '2f7a45', '6a3f8a'], names=[None, 'GameZilla'], big=.8, base='8a8274')
lot(674018558, 2.6, 3.6, ['24385f'], pc='e9e8e3'); lot(674020482, 2.4, 5, ['e0bb2e', W]); lot(674018264, 2.2, 6.6, [K, '4d9a4a']); lot(674020470, 2.6, 5.2, [W, '7c1f24']); lot(674020575, 2.6, 5.6, ['b3262a', W, '24407a'], posts=1, pc='e9e8e3', top='disc')
lot(674021217, 2.2, 7, ['b3262a', W, K, W], pc='e9e8e3'); lot(674021008, 2.8, 5, ['e6dcc0', 'c4642a']); lot(674020734, 2.4, 3.2, ['5a4a3a'], base='a39a88'); lot(674020519, 1.8, 4.6, ['3f5a47']); lot(674020936, 1.8, 3.6, [W]); lot(674019903, 2.6, 6.4, ['7c2632', W, '2f6b45']); lot(674020214, 2.4, 5.4, ['c4482a', W])
lot(674020948, 2.8, 8.6, ['3f9a46', '24407a', W, W]); lot(674020850, 2.4, 6, ['7c1f2a', W], posts=1); lot(674021065, 2.2, 3.4, ['4a4038']); lot(388719803, 2.2, 6.4, ['24407a', W], posts=1, pc='24407a'); lot(674020661, 2.8, 6.2, [W, 'e0bb2e'], pc=W); lot(121509297, 1.9, 4.2, ['2b5a9a', W]); lot(121509283, 2.6, 4.2, [W, '3f4448'])
lot(121509316, 4.2, 6.8, [W, '24385f'], pc=W, big=2); lot(121509315, 1.4, 6, ['b3262a', K], posts=1); lot(121509307, 2.4, 7.2, ['c0242b', W], posts=1, pc=K, shift=-14); lot(121509307, 3, 6.6, ['24407a', 'e6dcc0', W], names=['Lawtons', None], shift=16, base='9a8f7c'); lot(121509286, 2.6, 5.4, ['2c4a86', W]); lot(121509309, 2.2, 4.6, [W], pc='2b2622')
lot(121509302, 3, 7.4, [W, 'b3262a', '24407a'], shift=8); lot(121509311, 2.2, 5.2, ['e0bb2e', 'b3262a']); lot(121509306, 3, 6.6, ['e29a2b', 'b3262a'], pc='2b2622'); lot(121509295, 3.2, 8.4, ['c9c2b0', W, '2f6b45', K, W], big=1.1); lot(121509310, 2.4, 7.4, [W, '1f5aa5'], posts=1, pc=W, top='half', topc='b3262a'); lot(121509296, 2, 4.2, ['3f5547', W])
lot(121509291, 2.8, 8, [W, '1f6fb0', '1f6fb0'], names=['Deluxe', 'Fish and Chips'], pc='1f6fb0', shift=-14); lot(43048489, 2.6, 7.8, ['2f7a45', 'b3262a', W], shift=-22, names=[None, 'Shoppers Drug Mart']); lot(121350580, 2.6, 2.4, [W], names=['Parkside Baptist'], base='8a5a40'); lot(121350578, 2.4, 8.4, ['22488f', W, 'b3262a', K])
# fast food and motel
lot(121349283, 2.4, 5, ['e8c21f', W]); lot(121349262, 3, 5.8, ['2456a6', 'b3262a']); lot(120912615, 2.8, 8.2, ['7c1f24', 'e0bb2e'], posts=1, big=2.2); lot(120912616, 2.6, 8.6, ['b3262a', W], posts=1, pc=W, top='disc', topc='c9803a'); lot(121349267, 1.8, 4.6, ['e8c21f', 'b3262a']); lot(121349268, 3, 7.4, ['8f9496', W, 'f0c419']); lot(121349272, 2.4, 7.6, ['b3202a', K], posts=1)
lot(120912339, 4, 10.5, ['b3262a', K, '3a3d40', W], big=2, base='7a4a3a', names=['Fairlanes', 'NB Liquor']); lot(121349286, 3, 7.2, ['e07a2f', '5a3a6e', 'e0bb2e'], names=['House of Lamb'], shift=5); lot(120912340, 2.6, 6.6, ['e0bb2e', K], names=['Midas']); lot(121349288, 1.8, 3.4, [W]); lot(121347060, 2.8, 7.4, ['2f6b45', W], top='half', topc='c9a227'); lot(674020759, 2.4, 6.6, ['2f6fb5', W], posts=1, pc=W); sign(place(-3006, -1750)[1], 1, 2.6, 7.6, [[1.8, 'd8652a', 'Popeyes', 'f4f2ea'], [.9, W]], 1)
lot(121347059, 2.4, 9, ['c23a2e', W, K, 'c23a2e'], pc=W); lot(121347066, 3.2, 8, ['a32c30', W], posts=1, pc='5a3a30', top='half', topc='a32c30'); lot(121344004, 2.6, 6, [K, 'b3262a', W], names=['Global Pet Foods']); lot(121344005, 2.2, 8.4, ['e6c53c', W, K, 'b3262a'], pc=W); lot(121343999, 2.4, 5.6, [W, '2f6b45'], pc=K, names=["Hardy's Produce"]); lot(34262914, 2.2, 5.6, ['3f9a46', W])
lot(1693393, 3.2, 7.4, ['24305a', 'a8483a'], names=['Howard Johnson', 'Inn'], big=2); lot(121343998, 2.8, 4.8, ['b7a88a', W]); lot(96747001, 2.6, 2.6, ['24407a', 'e0bb2e'], names=['Beaverbrook', 'School'], big=1); lot(34262913, 3, 8.2, ['e0bb2e', 'b3262a'], posts=1, pc='5a3a30'); lot(121344009, 1.8, 3, [W]); lot(121344007, 2.8, 6.6, ['8c3a2c', W]); lot(121344001, 2.6, 6, ['2f7a45', 'e0d48a'])
lot(96669120, 3.4, 9.4, [K, W, 'b3262a'], names=[None, 'Jean Coutu'], shift=12); lot(96669122, 3.6, 8.8, ['b3262a', 'e0bb2e', W, W, K], shift=-6); lot(96668400, 4.6, 7.8, [W, 'e0bb2e'], pc='2b5a9a', big=2.4)
sign(place(-3530, -2140)[1], 1, 3, 9.2, [[1.6, '24407a', 'Lawtons Drugs', 'f4f2ea'], [.9, 'b3262a', "Rossano's", 'f4f2ea'], [.8, W], [.8, W]])
# big boxes
lot(96668402, 2.6, 7.4, ['7a2a26', W], posts=1); sign(place(-3608, -2200)[1], 1, 4.2, 11, [[1.2, 'c98a4a'], [1.4, W, 'Planet Fitness', '5a2f7a'], [1.2, 'b3262a', 'Salvation Army', 'f4f2ea'], [1.2, 'e0bb2e', 'Dollarama', '1c1d1f'], [1, K], [1, W]], 2, 'c9b48c', pw=.7, top='half', topc='c98a4a'); lot(96668403, 2.6, 7.8, [W, 'e0bb2e', 'b3262a'], posts=1, top='disc', topc='2f7a45'); lot(96668404, 3, 7, ['2b5a9a', W])
lot(96527727, 3, 5.4, ['2c3550', 'd8862f', W], base='e6e5df', names=['OMISTA Credit Union']); lot(121309545, 1.8, 4, ['7c2226']); lot(121309536, 2.4, 6.8, ['a8407a', K, W], pc=K); lot(124473305, 3.2, 8.6, ['2c3550', W, '2b5a9a', W, 'b3262a'], pc='2c3550', shift=18); lot(121309543, 2, 3.8, ['2f8a8a', W]); lot(121309527, 2.6, 3, [W], pc='3a2f26'); lot(121309528, 3, 4.2, [W, '2b5a9a'], pc='6a4a38'); lot(121309529, 2, 3.8, ['7c3a34', W])
lot(673971034, 3.2, 8.6, [W, '2c3550', W, 'b3262a', W], shift=-8); lot(96744650, 3, 7.6, ['b8502f', K], shift=-12, top='disc', topc='b8502f', big=1.2); lot(96744650, 2.6, 6, ['b3262a', W], names=[], shift=16); lot(96666515, 2.8, 8, [K, W], top='disc', topc='c2402f', pc=K); lot(121343169, 2.4, 2.4, [W]); lot(121343171, 2.2, 5, ['2b5a9a', W], posts=1); lot(96666512, 3, 8.8, ['b3262a', K, W], posts=1, big=2)
lot(243285595, 2.6, 8.4, ['c3c6c8', '2b2d2f', '24407a', W], names=['Moncton', 'Chrysler'], slab='d5d7d6'); lot(96744648, 2.6, 6, ['9c3a2c', W]); lot(96744649, 3.2, 8, [W, W, 'b3262a', '2f6b45', W], pc=W, cap='e9e8e3', big=1); lot(71270396, 4.6, 12, ['24305a', W, 'b3262a', K, W], names=['Northwest Centre'], pc='c9b48c', pw=.8, cap='24305a', caph=1.4, big=1.6); lot(121343168, 2.8, 6.4, ['2b5a9a', 'e0bb2e', W], pc=K)
# Trinity to Upland
sign(place(-4520, -2925)[1], 1, 3.6, 9.6, [[1.3, '2c3550', 'Sequoia', 'f4f2ea'], [.8, W, 'Sherwin-Williams', '24407a'], [.8, W, "Goji's", '7a3f8a'], [.8, K, 'Pizza Salvatoré', 'f4f2ea'], [.8, W]], 2, 'c9c2b0', pw=.5); lot(121475446, 2.6, 9, ['27406e', 'b3262a', W, K]); lot(121475448, 2.4, 6.4, [W, '2f6b45']); lot(325066659, 2.4, 9, [W, 'b03a35', W], slab='e4e5e2'); sign(place(-4622, -3040)[1], 1, 2.6, 7.6, [[1.8, 'c2642f', "Harvey's", 'f4f2ea'], [.8, W]], 1); lot(672357873, 2.6, 5.4, ['b3262a', W])
lot(673971533, 2.4, 6.2, [K, 'b3262a'], posts=1); lot(673971022, 2.4, 9.2, ['c03030', W, K, W], names=['RaceTrac', None], pc=W); lot(673971440, 2.2, 5.4, ['5a463c', 'c03030']); lot(673972122, 2.2, 5, ['b3262a', W]); lot(673973625, 3, 4.2, [W], pc='3a2f26')
lot(175822667, 4.2, 10.5, [W, 'b3262a', K, W, '2f6b45', W, K, 'e0bb2e'], names=['Shoppers Drug Mart', 'BMO', 'Expedia Cruises', 'Noodle Box', 'M&M Food Market', 'The Co-operators', 'Velo'], pc=K, cap=K, caph=1.5, big=1.5, shift=40, pw=.4); lot(673973505, 3, 7.8, ['5a4a40', W, 'e6dcc0', W], pc='5a4a40', cap='5a4a40'); lot(279927434, 2.6, 7, ['2b5a9a', W]); lot(673973109, 3, 6, [W, '2b5a9a'], names=['Lounsbury']); lot(673973459, 2.4, 6.6, ['3f6a8a', W])
lot(673973156, 2.8, 6, [W, '2b5a9a']); lot(673972355, 2.6, 6.4, [W, '24407a']); lot(490182636, 3.2, 8.2, ['4a3428', W, 'e6dcc0', W, 'e6dcc0'], names=['Jitter Bean Cafe', 'Century 21', 'SPINCO', 'Beyond 20/20 Optometry', 'SoulFlower'], pc='4a3428', cap='4a3428', big=.9, shift=-16); lot(673972392, 2, 2.2, ['3a2f2a'], base='7a4a3a')
lot(599461716, 3.2, 8.6, ['2b5a9a', W, 'e0bb2e', K], shift=-20); lot(599461715, 2.6, 7, ['7c1f2a', W], shift=10); lot(599461714, 2.6, 7.6, ['7a2a26', W], posts=1); lot(711503583, 2, 3.4, ['e3a0b8', '9ccbe0'], pc=W); lot(673972143, 2.4, 3.8, ['c9d6e2'])
# suburban strip
lot(598996170, 2.4, 6.8, ['2f7a45', 'e0bb2e', K]); lot(598996167, 3.4, 9, [K, 'e0bb2e', W, 'b3262a', W, K], names=['Sports Rock', 'Little Caesars', 'Big Fish', 'McBuns Bakery', 'Mansu BBQ & Sushi'], big=1.1, shift=20); sign(place(-5478, -3840)[1], -1, 2.6, 5.4, [[1.5, '5a1f33', 'Winexpert', 'f4f2ea'], [.8, W]]); lot(270468314, 3, 5, [W, '5f564c']); lot(599169851, 3, 6.4, ['2b5a9a', W])
lot(673972906, 2.6, 5.8, ['4a3f34', W, 'e6dcc0', W], big=.9, shift=-20); lot(673972906, 2.4, 5, ['4a3f34', W, 'e6dcc0'], big=.8, shift=16); lot(598996146, 3.6, 9, [W, '2f6b45', W, 'b3262a', K, W], names=['Pür & Simple', 'easyfinancial', "Mary Brown's", 'Pita Pit', 'Massage Addict', "Papa John's"], big=1, shift=10); lot(673973469, 2.4, 4.8, [W, K]); lot(598996142, 3, 8, ['7a1f24', W], pc=K); lot(673970734, 2.6, 9.6, ['b3262a', '27406e', W, K], names=['Circle K', 'Irving'])
lot(598996138, 2.4, 9, ['24385f'], slab='24385f', big=3); lot(673972637, 3, 7.6, [W, '2b5a9a', W], names=['Guardian']); lot(598996134, 2.4, 6, ['33507a', W], posts=1); lot(615698451, 2.4, 6, ['b7486a', 'e0bb2e']); lot(598996148, 2.4, 8.2, ['3f9a46', W, 'b3262a', K]); lot(598996160, 2.8, 7, [W, '2f7a45']); lot(598996156, 2.2, 2.6, ['6a6248'], base='8a8274'); lot(673970644, 2, 2.8, ['e6c86a']); lot(673971221, 2, 1.8, ['8a7a66'], base='6a4a3c', names=[])
lot(672585272, 2.4, 3, [W], pc='4a3a2c'); lot(175683787, 2.8, 5.8, ['b3262a', W], pc='2b2622', names=['Amsterdam Inn']); lot(672584860, 2.4, 3.2, ['35608f'], names=['Days Inn']); lot(672585787, 2.6, 2.2, ['4a5058'], names=['North Point'], base='c4b59b')
# billboards
for x, z, s, c in ((-3955, -2430, 1, 'c9d2d6'), (-4640, -3060, -1, 'd9c08a'), (-4972, -3480, 1, 'b9c6b0'), (-5150, -3600, 1, 'c6b8c9'), (-7050, -4500, -1, 'd2cdbd'), (-2372, -1360, -1, 'd6d5cf')): sign(place(x, z)[1], s, 6.4, 8.2, [[3.2, c]], 2, '6a6c6e', pw=.3)
# white boulders along Alcorn Manor's lawn, flags on the shop roof at -2113, the retaining wall at -6570
for k in range(20): x, z, y = at(tx(-592)+k*3.6, half(-600)+1.8+.9); OBJECTS.append(dict(k='box', x=round(x, 2), z=round(z, 2), yaw=round(y+k*37 % 180), hl=.38+.06*(k % 3), hw=.3, y=-.15, h=.5+.07*(k % 4), c='d5d3cb', m='stone'))
# gaps of more than 50 m beside shop lots: smaller signs in quiet colours, with a name only where the map has one that no sign carries yet
USED = {p_[3] for o in OBJECTS for p_ in o.get('pn', []) if len(p_) > 3}
SHOPS = [(place(sum(BL[i]['p'][::2])/(len(BL[i]['p'])//2), sum(BL[i]['p'][1::2])/(len(BL[i]['p'])//2)), i) for i, v in HAND.items() if not v.get('house') and v.get('f', 1) < 3]
QUIET = [('3d5a78', W), ('8c3a32', W, 'e6dcc0'), (W, '3f6b52'), ('5a4a3c', 'e6dcc0', W), (W, '8f9aa0', '3a4650'), ('c98f3a', K), ('2f4a5f', 'c9d2d6'), ('6a3040', W, W)]
for s in (1, -1):
    t, k = tx(-1300), 0
    while t < tx(-5900):
        c = [(abs(q[1]-t), i) for q, i in SHOPS if (q[2] > 0) == (s > 0) and abs(q[1]-t) < 34 and q[0] < 75]
        if c and all(v != s or abs(t-u) > 25 for u, v in PYL):
            i = min(c)[1]; nm = next((n for n in shops_of(i) if n not in USED and not any(n[:6] == (u or '')[:6] for u in USED)), None); r = frac(i, 21+k); cs = QUIET[int(frac(i, 31+k)*8)]
            if sign(t, s, round(1.8+1.3*r, 1), round(3.6+3.6*frac(i, 41+k), 1), [[1.3 if j == 0 else .7, c_] + ([nm, FG(c_)] if nm and j == 0 else []) for j, c_ in enumerate(cs)], 1 if r > .6 else 2, ['5a5d60', 'e4e4df', '2b2622'][k % 3]): USED.add(nm)
        t += 13; k += 1

# ==== how the pylon signs are built and lettered: framed cabinets, readerboards, price panels; typeface by kind of business, French line where the map has one
TAGS = {}
for q in [p_['t'] for p_ in DATA['points']]+[b_['t'] for b_ in DATA['buildings']]:
    if q.get('name'): TAGS.setdefault(q['name'], q)
def tags(n): return TAGS.get(n) or next((v for k, v in TAGS.items() if len(n) > 4 and k.startswith(n[:9])), {})
KIND = [('tyres', 'auto', 'Tires · Pneus'), ('car_repair', 'auto', 'Auto Service'), ('car', 'auto', 'Autos'), ('fast_food', 'fun', 'Drive-Thru · Service au volant'), ('ice_cream', 'fun', 'Crème glacée'), ('restaurant', 'script', 'Restaurant'), ('cafe', 'serif', 'Café'), ('bank', 'sans', 'Banque'), ('pharmacy', 'sans', 'Pharmacy · Pharmacie'), ('fuel', 'black', ''),
  ('convenience', 'black', 'Dépanneur'), ('alcohol', 'black', ''), ('furniture', 'heavy', 'Furniture · Meubles'), ('paint', 'heavy', 'Paint · Peinture'), ('pet', 'fun', 'Pet Food · Animaux'), ('hairdresser', 'serif', 'Coiffure'), ('beauty', 'serif', ''), ('butcher', 'slab', ''), ('bakery', 'slab', 'Bakery · Boulangerie'), ('gift', 'serif', 'Gifts · Cadeaux'), ('optician', 'sans', 'Eye Exams · Examens de la vue'), ('fitness_centre', 'heavy', ''), ('place_of_worship', 'serif', ''), ('hotel', 'serif', ''), ('variety_store', 'heavy', ''), ('second_hand', 'black', ''), ('childcare', 'fun', '')]
def kind(n):
    v = set(tags(n).values())
    return next(((f, w) for k, f, w in KIND if k in v), None) or (['black', 'slab', 'heavy', 'sans', 'serif'][sum(map(ord, n)) % 5], '')
GAS = [674021217, 121350578, 121347059, 121344005, 121475446, 673971022, 673970734]; GT = [place(BL[i]['p'][0], BL[i]['p'][1])[1:3] for i in GAS]
READ = [('OPEN 7 DAYS', 'OUVERT 7 JOURS'), ('WELCOME', 'BIENVENUE'), ('NOW HIRING', 'ON EMBAUCHE'), ('SUMMER HOURS', "HEURES D'ÉTÉ"), ('THANK YOU', 'MERCI')]; LOTR = [('PARKING IN REAR', 'STATIONNEMENT'), ('SPACE FOR LEASE', 'À LOUER')]
for n_, o in enumerate(OBJECTS):
    if o['k'] != 'mast' or o['w'] > 6: continue
    q = place(o['x'], o['z']); gas = any(abs(t-q[1]) < 32 and (d > 0) == (q[2] > 0) for t, d in GT); names = [r[3] for r in o['pn'] if len(r) > 3 and r[3]]; word, rd = next((kind(n)[1] for n in names if kind(n)[1]), ''), 0; pn = []
    for j, r in enumerate(o['pn']):
        y0, y1, c = r[:3]; hh = y1-y0; t = r[3] if len(r) > 3 else None
        if t: # two lines when the map has a French name of its own
            g = tags(t); fr = g.get('name:fr'); f = kind(t)[0]; a = 'RBC Royal Bank' if t.startswith('RBC') else t
            if len(a) > 13 and ' ' in a and hh > .95 and not (fr and fr != a): # long names on two lines
                v = a.split(' '); m_ = min(range(1, len(v)), key=lambda m_: abs(len(' '.join(v[:m_]))-len(' '.join(v[m_:])))); pn.append([y0, y1, c, [[' '.join(v[:m_]), r[4], .7, .4, f], [' '.join(v[m_:]), r[4], .29, .4, f]]]); continue
            pn.append([y0, y1, c, [[a, r[4], .66, .5, f], [fr, r[4], .24, .32, f]] if fr and fr != a and hh > .75 else [[a, r[4], .5, .72, f]]])
        elif gas and c == K: pn.append([y0-(.35 if j == len(o['pn'])-1 else 0), y1, '101214', [['REGULAR · ORDINAIRE', 'e9e9e4', .84, .2, 'sans'], ['149.9', 'ff4a26', .4, .56, 'led']], 'led'])
        elif c == W and not rd and names and hh > .6 and o['h'] > 4.4 and frac(n_*7919+31, 3) < .32: rd = 1; a, b_ = READ[n_ % 5]; pn.append([round(y1-1.15, 2) if j == len(o['pn'])-1 else y0, y1, 'f3f2ec', [[a, '1b1c1e', .74, .32, 'read'], [b_, '1b1c1e', .28, .32, 'read']], 'read'])
        elif c == W and not rd and not names and hh > .6 and frac(n_*7919+57, 3) < .4: rd = 1; a, b_ = LOTR[n_ % 2]; pn.append([y0, y1, 'f3f2ec', [[a, '1b1c1e', .72, .3, 'read'], [b_, '1b1c1e', .28, .3, 'read']], 'read'])
        elif word: pn.append([y0, y1, c, [[word, FG(c), .5, .5, 'sans']]]); word = ''
        else: pn.append([y0, y1, c, []])
    o['pn'] = pn; o.pop('caps', None)
    if n_ % 4 == 0 and o['w'] >= 2.4 and not o.get('slab') and not o.get('cap'): o['clad'] = ['8d9194', '6d6258', '3a3d40'][n_ % 3]
