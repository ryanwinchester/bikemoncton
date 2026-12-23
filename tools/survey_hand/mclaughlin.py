"""Hand readings of docs/survey/mclaughlin.json. Houses within 40 m of the road that no picture shows get the shares of the 45 houses seen between Morton
Avenue and Hennessey Road, chosen by building id; south of Morton Avenue (older Sunny Brae, nearly unseen) the planner's own guess stays."""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
R = json.load(open(ROOT+'/public/data/roads.json')); R = sorted([r for r in R if r.get('name') == 'McLaughlin Drive'], key=lambda r: -r['p'][1]); P = []
for r in R:
    for i in range(0, len(r['p']), 2):
        q = (r['p'][i], r['p'][i+1])
        if not P or math.dist(P[-1], q) > .01: P.append(q)
def place(x, z): # t from Elmwood Drive, d to the right going north (+ = east side)
    best = (1e9,); s = 0
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        dx, dz = bx-ax, bz-az; l = math.hypot(dx, dz); k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/l/l)); e = math.hypot(x-ax-dx*k, z-az-dz*k)
        if e < best[0]: best = (e, s+l*k, e*(1 if dx*(z-az)-dz*(x-ax) > 0 else -1))
        s += l
    return best[1:]
def at(t, d):
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        l = math.dist((ax, az), (bx, bz))
        if t <= l or (bx, bz) == P[-1]: ux, uz = (bx-ax)/l, (bz-az)/l; return round(ax+ux*t-uz*d, 2), round(az+uz*t+ux*d, 2), math.degrees(math.atan2(ux, -uz))
        t -= l
def pick(i, salt, a):
    r = ((i*2654435761+salt*40503*7919) % 4294967296)/4294967296*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
def frac(i, salt): return ((i*2654435761 ^ salt*97531) % 1000003)/1000003
FLAT = dict(g=None, gs='', o={})
SID = [(('vinyl', 'efefea'), 27), (('vinyl', 'e6dfc8'), 12), (('vinyl', 'cfc5ac'), 14), (('vinyl', 'b9bab6'), 13), (('vinyl', '8397a6'), 7), (('vinyl', '7f8f70'), 6), (('brick', '7a4034'), 14), (('brick', '9a7450'), 7)]
ROOF = [('4c4d4e', 40), ('66625c', 30), ('6b4b40', 18), ('7b7d7e', 12)]; STY = [('bung', 58), ('cape', 16), ('gable', 8), ('new2', 10), ('split', 8)]
seen = {b['osm'] for b in json.load(open(ROOT+'/docs/survey/mclaughlin.json'))['buildings']}; HAND = {}; UNSEEN = 0
for b in json.load(open(ROOT+'/public/data/buildings.json')):
    p = b['p']; n = len(p)//2
    if not (-2300 < p[0] < 320 and -7480 < p[1] < -2630) or b['id'] in seen: continue
    x, z = sum(p[::2])/n, sum(p[1::2])/n; t, d = place(x, z); a = abs(sum(p[2*k]*p[(2*k+3) % (2*n)]-p[(2*k+2) % (2*n)]*p[2*k+1] for k in range(n)))/2
    if abs(d) > 40 or not 60 < a < 330 or not set(b['t']) <= {'addr:city', 'building', 'addr:housenumber', 'addr:street'}: continue
    i = b['id']; sty = pick(i, 2, STY); m, c = pick(i, 3, SID); UNSEEN += 1
    HAND[i] = dict(house=1, sty=sty, f=2 if sty in ('gable', 'new2') else 1, m=m, c=c, t='efeee9', rc=pick(i, 4, ROOF), rs=round((.42 if sty == 'bung' else .8 if sty == 'cape' else .6)+.1*frac(i, 5), 2), chim=1 if frac(i, 6) < .4 else 0, dorm='gable' if sty == 'cape' and frac(i, 7) < .5 else 0)
def h(i, **k): HAND[i] = {**HAND.get(i, {}), **k}
# ---- shops and halls
h(309148203, H=4.2, m='vinyl', c='2b62a0', t='e8e8e4', w='none', g=dict(k='shop', h=3.3, c='e8e8e4'), gs='E', o=dict(p=.1), r=dict(k='gable', c='3f6f9c', sl=.3, seam=1, ea=.6), x=[['gabs', 'E', 3, 9, 2.2, '3f6f9c', 'eceae4', 1], ['txt', 'E', .5, 3.75, 11, .75, "MacArthur's Nurseries", '#f4f4f0']])
h(319649499, H=4.6, m='brick', c='6b3a2e', w='none', g=dict(k='shop', h=3, c='23282a'), gs='SW', o=dict(p=0), par=.3, x=[['pan', s, 0, 1, 3.1, 4.5, '167a4c', .18] for s in 'SW']+[['txt', 'S', .62, 3.8, 3.6, .9, 'Needs', '#f2f4ee', None, .24], ['txt', 'S', .28, 3.8, 6, .6, 'convenience', '#f2f4ee', None, .24], ['txt', 'W', .5, 3.8, 3.4, .85, 'Needs', '#f2f4ee', None, .24]])
h(556882894, H=5, m='brick', c='5d3a30', w='none', g=dict(k='shop', h=3.2, c='26292b'), gs='NEW', o=dict(p=0), par=.4, cop='2c2e2f', x=[['tower', 'NE', 5.2, 1.6, 'flat', 0, '5f6a66', dict(w='none', gm='smooth', gc='5f6a66', m='smooth', c='5f6a66', cc='3a4040')], ['txt', 'E', .62, 4.1, 4.2, .8, 'Subway', '#f0e9c8'], ['txt', 'N', .4, 4.1, 4.2, .8, 'Subway', '#f0e9c8']])
PLZ = dict(w='none', o=dict(p=0), par=.5, cop='6f7274')
h(556882893, **PLZ, H=5, m='smooth', c='b9b9b4', g=dict(k='shop', h=3.4, c='2f3436'), gs='NEW', x=[['fins', 'N', 9, .7, .3, '8a8d8c', 0, 5.4], ['txt', 'N', .14, 4.3, 5.4, .8, "Domino's", '#f4f4f0', '2c4f7c'], ['txt', 'N', .5, 4.3, 5.4, .8, 'Indish', '#f4f4f0', '7a2622'], ['txt', 'N', .84, 4.3, 5.8, .8, 'Guacamole', '#f4f4f0', '3f6a3a']])
h(556882889, **PLZ, H=5, m='smooth', c='a9aaa8', g=dict(k='shop', h=3.4, c='2f3436'), gs='NEW', x=[['fins', 'N', 7, .9, .35, '4b3a34', 0, 5.4], ['up', 'N', .5, 9, 1.4, 'rect', '6f7274'], ['can', 'N', .5, 8, 2, 3.3, .4, 'dcdcd8', 2]])
h(319657780, H=5, m='brick', c='8a5a45', w='none', g=dict(k='shop', h=3.2, c='33383a'), gs='NE', o=dict(p=.15), par=.4, x=[['txt', 'E', .5, 4.2, 6, .7, 'Sunny Brae Laundry', '#f2f2ee', '2d5a8a']], f=1) # known from the map only
h(319657364, H=6.2, f=2, m='vinyl', c='b8b2a2', w='sashw', g=dict(k='shop', h=3.2, c='3a2c28'), gs='W', o={}, par=.3, x=[['awn', 'W', .1, .9, 3.3, '5a1f22', 1.2], ['txt', 'W', .5, 3.75, 6, .6, "Tony's Bistro & Pâtisserie", '#f2ead2', '3a2c28']]) # known from the map only
h(674022820, H=3.4, m='vinyl', w='sashw', wo=dict(bay=3.4, ww=1, wh=1.6, sill=.9), p=.8, t='3d4246', r=dict(k='gable', c='6a6b6b', sl=.42, ea=.4), **FLAT)
h(674022730, H=4, w='square', p=.4, t='e4e4de', r=dict(k='gable', c='4a4c50', sl=.35, ea=.5), g=None, gs='', o={}, x=[['awn', 'E', .35, .65, 3, '2f7a55', 1.4]])
h(674022653, H=4, w='square', p=.6, g=None, gs='', o={}, r=dict(k='gable', c='5c5d5e', sl=.55, ea=.4), z=[dict(s='S', w='doors', a=.55, b=.95, wo=dict(bay=5, ww=3, wh=2.6, sill=.05))])
h(674022700, H=4, m='smooth', w='none', g=dict(k='win', h=3.6, w='square', p=.5), r=dict(k='gable', c='77787a', sl=.25, ea=.4))
h(674022724, H=3.1, m='vinyl', w='six', wo=dict(bay=3.4, ww=1.2, wh=1.4, sill=.8), p=.9, r=dict(k='gable', c='5b6066', sl=.85, ea=.6), g=None, gs='', o={}, x=[['gabs', s, 3, 6.5, 3, '5b6066', '6f7f86'] for s in 'NW']+[['can', 'S', .2, 6, 2.4, 2.8, .3, 'eceae4', 3]])
# ---- apartments
SL = dict(w='sashw', wo=dict(bay=3.6, ww=1.5, wh=1.35, sill=.85), g=None, gs='', o={}, t='efeeea')
def apt(i, f, c, rc, m='vinyl', sl=.32, k='gable', **o): h(i, f=f, H=round(2.75*f, 1), m=m, c=c, r=dict(k=k, c=rc, sl=sl, ea=.6), **{**SL, **o})
for i in (319657359, 319657358): apt(i, 4, '8a8883', '4c4a49', tp=None, x=[['balc', 'E', 4, 0, 3, 'eeeeea', 1], ['can', 'E', .5, 3.4, 2, 2.7, .4, 'eeeeea', 2], ['gabs', 'E', 1, 7, 2.6, '4c4a49', '8a8883']], bb=3.6)
apt(319657365, 2, 'a5a49b', '6b5a4b', k='hip', sl=.4); HAND[319657365]['H'] = 6
for i in (319657361, 319657362, 319657363, 319657360): apt(i, 4 if i != 319657363 else 3, '9d9b94', '4c4a49', b=[[0, 1.6, .06, '8b8375', 'A']], x=[['gabs', 'A', 6, 5, 2, '4c4a49', '9d9b94']])
apt(674022593, 4, 'b3ae9f', '6b665e', k='hip'); apt(674022626, 3, '5c6b7c', '4c4e52', w='slider'); apt(674022698, 3, '9c9484', '5f5b55', bb=3.6, x=[['gabs', 'W', 1, 9, 2.8, '5f5b55', '9c9484'], ['balc', 'N', 3, 1, 2.8, 'e6e6e0', 1]])
apt(674022702, 4, 'cfc4aa', '8a877f', bb=3.6, b=[[8.05, .35, .06, 'f0efea', 'A']], x=[['balc', 'E', 2, 1, 3.2, 'f0efea', 1], ['portal', 'E', .25, 4, 2.7, 2.6, 'd6cbb2', None, 0], ['txt', 'E', .25, 2, 1.1, .5, '300', '#2a2a2a', None, 2.7]])
for i in (674022619, 674022851): apt(i, 3, 'a86a42', '6a4038', m='brick', x=[['pan', s, a-.045, a+.045, .3, 8, 'eceae2', .035] for s in 'EW' for a in (.22, .5, .78)]+[['can', 'E', .5, 2.6, 1.6, 2.6, .3, 'f0efea', 2]])
for i, c, q in ((674022821, '8a6a45', '6e3530'), (674022723, '6e3530', '8a6a45'), (674022781, '8a6a45', '6e3530')): apt(i, 4, c, '6a4438', m='brick', k='hip', sl=.22, w='slider', wo=dict(bay=4.2, ww=1.5, wh=1.1, sill=1), bb=4.2, z=[dict(s='N', a=a, b=a+.12, c=q) for a in (.12, .44, .76)], x=[['balc', 'E', 1, 0, 3.4, 'b98f5a', 1]])
for i, c, rc in ((674022810, '8d8272', '55514b'), (674022894, '7d7467', '4f4c48')): apt(i, 4, c, rc, b=[[-.4, 3.1, .05, '7a6552', 'A']], bb=3.7, w='six', wo=dict(bay=3.7, ww=1.2, wh=1.5, sill=.8), x=[['balc', 'S', 3, 1, 2.8, '1f2122', 1], ['balc', 'N', 3, 1, 2.8, '1f2122', 1], ['portal', 'E', .4, 5, 2.9, 3, '7a6a58', None, 0]])
for i in (674022810, 674022894): HAND[i]['b'] = [[2.85, .22, .06, '5b5348', 'A']]; HAND[i]['g'] = dict(k='win', h=2.75, w='six', m='block', mc='7f6b57', c='efeeea', wo=dict(bay=3.7, ww=1.2, wh=1.3, sill=.9)); HAND[i]['gs'] = 'A'
# ---- houses
h(574487717, dorm='gable', rs=1.05, chim=1, win=1, shut='', brickf=''); h(574487716, sty='gable', f=2, brickf='7d3f33', porch='hood', rs=.6); h(674022843, sty='gable', f=2, shut='2a3350', porch='full', chim=1, rs=1.0); h(674022871, rs=1.0, porch='stoop', dorm=0)
h(674022751, sty='gable', f=2, porch='full', rs=.9); h(674022599, sty='gable', f=2, porch='full', rs=.95, attic=1); h(674022683, sty='gable', f=2, porch='full', rs=1.0); h(674022784, chim=1); h(674022827, sty='cape', porch='full', shut='2a3350', dorm=0, rs=1.05)
h(674022799, sty='bung', t='2f6b4c', shut='2f6b4c', rs=.4); h(674022682, sty='gable', porch='hood', rs=.55); h(674022903, sty='bung', xg=1, rs=.5, chim=0); h(674022876, end=2, rs=.4, win=3, ww=2.2, bay=4); h(674022630, sty='gable', f=2, porch='full', chim=1, rs=.95)
h(674022860, sty='bung', brickf='7a4538', chim=1, rs=.42, win=2, ww=1.8); h(674022833, sty='bung', end=2, brickf='7c4a3c', chim=1, rs=.42); h(674022733, dorm='gable', shut='2c3036', rs=1.05); h(674022602, sty='bung', end=2, brickf='8a5648', win=4, ww=1.9, rs=.42); h(674022711, sty='new2', f=2)
h(674015545, sty='bung', shut='1d1f21', rs=.42, porch='stoop'); h(674015599, sty='bung', gar=5.4, shut='6a5468', rs=.42); h(674015363, sty='new2', f=2, brickf='4a332c', porch='full', rs=.5); h(674014734, sty='bung', rs=.42); h(674015441, sty='split', shut='4a5048', rs=.42)
h(674015628, sty='bung', chim=1, shut='6f7f84', rs=.42); h(674015392, sty='cape', xg=1, dorm=0, rs=.8); h(674014936, sty='new2', f=2, gar=5, rs=.5)
h(674022877, sty='bung', shut='2f3f5c', rs=.42); h(674022778, sty='bung', rs=.42); h(674022823, sty='new2', f=2, brickf='4f3128', porch='full', shut='26282b', chim=1, rs=.6); h(674022710, sty='bung', rs=.5); h(674022705, sty='new2', f=2, shut='5a2430', porch='hood', rs=.6)
h(674022855, sty='bung', end=2, rs=.42); h(674022804, sty='bung', end=2, chim=1, rs=.42); h(674014895, sty='bung', rs=.42, porch='stoop'); h(674015485, sty='bung', rs=.55); h(674015130, sty='cape', f=1, gambrel=1, dorm=0, attic=1, rs=1.15); h(674015426, sty='bung', xg=1, rs=.5); h(674015503, sty='cape', attic=1, dorm=0, rs=1.0); h(674015417, sty='cape', m='cedar', c='8b8272', dorm=0, rs=1.0)
h(566439160, sty='cape', m='cedar', c='8f8168', porch='full', dorm=0, rs=1.3, chim=1); h(674015327, sty='gable', f=2, porch='full', rs=1.0, chim=0)
for i, q in HAND.items(): # a garage door only where one was seen; the planner's guess stays for unseen houses
    if i in seen and ('sty' in q) and 'gar' not in q: q['gar'] = 0
LANDMARK = {i: 1 for i in (71368959, 319649476, 673253513, 1119283681, 1119283682, 319696193, 1417645606, 319696196, 674022596)}
# ---- signs, fences, signals. E = kerb line east (d > 0)
OBJECTS = []
def add(k, t, d, yaw=0, **o): x, z, a = at(t, d); OBJECTS.append(dict(k=k, x=x, z=z, yaw=round((a+yaw) % 360, 1), **o)) # yaw relative to the way north
def T(x, z): return place(x, z)[0]
KERB = 5.4
add('pylon', T(-207, -2744), -(KERB+6.2), 0, w=3.6, h=6.4, posts=2, pw=.32, pc='26344c', pn=[[4.6, 6.4, 'f0f0ec', "MacArthur's Nurseries Inc.", '2a4a94'], [2.7, 4.3, '1c1f26', 'Garden Centre', 'f0a8d0', 3.1]])
add('pylon', T(-124.5, -2660), KERB+5.4, 66, w=3, h=7.4, posts=2, pc='1d6a45', pn=[[5.4, 7.4, '1d7a4c', 'Needs', 'f2f4ee'], [4, 5.3, '6cb43f'], [2.7, 3.9, 'f0f0ec', 'ATM', '23262a']])
add('pylon', T(-466, -3213), KERB+5.2, 0, w=2.3, h=6.6, posts=2, pw=.2, pc='17191b', pn=[[4.9, 6.6, 'e9eae6', 'IRVING', '24468c'], [3.6, 4.8, '17191b', 'A & C Convenience', 'f0f0ec'], [2.3, 3.5, '17191b', 'Self Serve', 'f0f0ec'], [1.2, 2.2, '17191b', 'Open 7 Days', 'f0f0ec']])
add('pylon', T(-478, -3190), -(KERB+8.5), 0, w=3.2, h=3.2, posts=2, pw=.24, pc='c9c2b2', cap='c9c2b2', caph=.35, pn=[[.9, 3, '1f2f4e', 'Netco Electric Ltd.', 'e6e9ee', 2.7]])
add('pylon', T(-250, -2868), KERB+4.6, 0, w=1.5, h=5.6, posts=2, pw=.14, pc='17191b', pn=[[4.4, 5.6, '17191b'], [2.9, 4.3, 'eceae4']])
OBJECTS.append(dict(k='pylon', x=-181, z=-2572, yaw=60, w=2.8, h=8.6, posts=2, pw=.35, pc='1e2022', pn=[[7.6, 8.6, '1e2022', 'McLaughlin Place', 'e9e9e4']]+[[7.4-1.05*i, 7.4-1.05*i+.92, 'e4e5e0' if i % 2 else 'cfd6cf'] for i in range(1, 6)]))
OBJECTS.append(dict(k='pylon', x=-2016, z=-5916, yaw=180, w=2.6, h=3.6, posts=1, pw=1.5, pc='5a2f22', pn=[[1.7, 3.6, 'eeeeea', 'Cherryfield Baptist Church', '4a2a22']]))
for i in range(9): # long flower bed with stone edging before the nursery's car park
    add('box', T(-207, -2744)+7+i*4.6, -(KERB+5.6), 90, hl=2.3, hw=1.1, h=.6, c='8a7a66', m='stone'); add('box', T(-207, -2744)+7+i*4.6, -(KERB+5.6), 90, hl=2.15, hw=.95, y=0, h=.27, c='3f3024')
add('letters', T(-960, -3990)-0, -(KERB+7), 90, w=6.4, h=.55, y=.45, s='École Le Mascaret', c='e8eae8', bc='7a4034')
add('pedarm', T(-660, -3520), -(KERB+1), x2=0, z2=0); add('pedarm', T(-657, -3515), KERB+1, x2=0, z2=0)
for o, s in ((OBJECTS[-2], -1), (OBJECTS[-1], 1)): o['x2'], o['z2'], _ = at(place(o['x'], o['z'])[0], s*1.4)
for x, z in ((-506.8, -3265.4), (-660, -3519.5)): t = T(x, z); add('walksign', t+3, KERB+.7, 180); add('walksign', t-3, -(KERB+.7), 0)
for k, t in enumerate(range(1010, 2020, 130)): add('bikesign', t+20, KERB+.75, 180); add('bikesign', t+70, -(KERB+.75), 0)
def run(k, t0, t1, d, **o):
    n = max(1, round((t1-t0)/24)); q = [at(t0+(t1-t0)*i/n, d) for i in range(n+1)]
    for a, b in zip(q, q[1:]): OBJECTS.append(dict(k=k, x=a[0], z=a[1], x2=b[0], z2=b[1], **o))
run('fence', T(-466, -3183), T(-476, -3177), -31, h=1.2, c='f0f0ec'); run('iron', T(-478, -3196)+4, T(-491, -3214)-2, -9.4, h=1.1, c='2f6b4c'); run('fence', T(-437, -3140)-22, T(-437, -3140)-6, -24, h=1.4, c='efefea')
run('rail', T(-330, -2990)-16, T(-330, -2990)+4, 9.6, h=1.1, c='6d7274')
