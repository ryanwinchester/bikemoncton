"""Hand readings of docs/survey/hildegard.json. Houses nobody could see within 75 m of the road get the survey's shares for their stretch
(types, siding, roofs), chosen by building id, never by chance. Vogue Optical, 1612 Mountain Road and Starbucks belong to Mountain Road."""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = [(-5262.6, -2281), (-5264.9, -2288.2), (-5288.2, -2340.7), (-5350.7, -2446.3), (-5355.8, -2452.2), (-5393.3, -2516.3), (-5406.1, -2549), (-5407.7, -2573), (-5401.3, -2599.2), (-5388.8, -2622.5), (-5316.7, -2706.2), (-5305.9, -2717.4), (-5183.1, -2855.4), (-5128.3, -2916.9), (-5023.1, -3035.1), (-5010.4, -3048.4), (-4916.1, -3153.7), (-4863, -3212.9), (-4852.6, -3224.2), (-4806.9, -3273.8)]
def place(x, z): # t along the road from Ryan Street, d to its right (+ = east), direction
    best = (1e9,); s = 0
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        dx, dz = bx-ax, bz-az; l = math.hypot(dx, dz); k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/l/l)); e = math.hypot(x-ax-dx*k, z-az-dz*k)
        if e < best[0]: best = (e, s+l*k, e*(1 if dx*(z-az)-dz*(x-ax) > 0 else -1), dx/l, dz/l)
        s += l
    return best[1:]
def at(t, d):
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        l = math.hypot(bx-ax, bz-az)
        if t <= l or (bx, bz) == P[-1]: ux, uz = (bx-ax)/l, (bz-az)/l; return round(ax+ux*t-uz*d, 2), round(az+uz*t+ux*d, 2), math.degrees(math.atan2(ux, -uz))
        t -= l
def pick(i, salt, a): # weighted choice fixed by the building's id
    r = ((i*2654435761+salt*40503*7919) % 4294967296)/4294967296*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
def frac(i, salt): return ((i*2654435761 ^ salt*97531) % 1000003)/1000003
RENNICK, MAILHOT, IVY, LAFORGE = 187.7, 492.8, 933.7, 1173.
PLAIN = dict(stone='', brickf='', shut='', gar=0, m='vinyl', dorm=0)
WHITE = ['f0f0ec', 'eceae2', 'e6e6e2']; CREAM = ['efe8d2', 'eae3bf']; BEIGE = ['cbbfa3', 'b9b19c']; GREY = ['c3c2bd', '9da2a2']; BLUE = ['a9bac6', '8d9aa6']
SIDE = [(WHITE, 45), (CREAM, 20), (BEIGE, 15), (GREY, 10), (BLUE, 5)]; SIDE_E = [(WHITE, 55), (GREY, 28), (BLUE, 17)] # Barrieau Road: white, grey or pale blue
ROOF_E = [('4a4b4a', 35), ('54565a', 30), ('6a5040', 20), ('75604c', 15)]; ROOF_W = [('6a5040', 30), ('6b5a4b', 20), ('4b4a49', 30), ('8b8a84', 20)]
def bung(i, **k): return {**PLAIN, 'sty': 'bung', 'rs': round(.42+.11*frac(i, 3), 2), 'porch': 'stoop', 'chim': .25, **k} # 22-28 degrees
def two(i, **k): return {**PLAIN, 'sty': 'new2', 'rs': round(.55+.12*frac(i, 3), 2), 'chim': .2, 'attic': 0, **k}
SKIP = {279927434, 673973505, 654333674}; seen = {b['osm']: b for b in json.load(open(ROOT+'/docs/survey/hildegard.json'))['buildings']}; HAND = {}
for b in json.load(open(ROOT+'/public/data/buildings.json')):
    p = b['p']
    if not (-5480 < p[0] < -4780 and -3300 < p[1] < -2225): continue
    n = len(p)//2; x, z = sum(p[::2])/n, sum(p[1::2])/n; t, d, _, _ = place(x, z); i = b['id']; a = abs(sum(p[2*k]*p[(2*k+3) % (2*n)]-p[(2*k+2) % (2*n)]*p[2*k+1] for k in range(n)))/2
    if i in SKIP or not (i in seen or abs(d) < 75 and 60 < a < 330 and set(b['t']) <= {'addr:city', 'building'}): continue
    e = d > 0; back = e and MAILHOT < t < LAFORGE
    front = ('E' if back else 'W') if t > MAILHOT else None
    if i in seen: # what was seen stays; only the shape words are settled here
        s = seen[i]; hip = 'hip' in s['roof']['form'].lower()
        if s['type'] in ('house', 'raised bungalow'): HAND[i] = bung(i) if s['storeys'] == 1 else two(i, end=2 if hip else 1)
        elif 'split' in s['type']: HAND[i] = {**PLAIN, 'sty': 'split'}
        else: continue
    else:
        one = 1. if back else 0. if not e and 300 < t < MAILHOT-20 else .65 if t > MAILHOT else .6 # shares by stretch; behind the spruce wall and south of Rennick the south end's mix
        f1 = back or frac(i, 1) < one; sd = pick(i, 2, SIDE_E if back else SIDE); hip = not back and frac(i, 5) < .5
        HAND[i] = {**(bung(i) if f1 else two(i)), 'house': 1, 'f': 1 if f1 else 2, 'c': sd[int(frac(i, 6)*len(sd))], 't': 'f0efea', 'rc': pick(i, 4, ROOF_E if back else ROOF_W), 'end': 2 if hip else 1}
    if front: HAND[i]['front'] = front
def h(i, **k): HAND[i] = {**HAND.get(i, {}), **k}
# ---- read from the notes
h(673973832, front='S', end=2, rs=.8, xg=3, stone='8d8a84', porch='hood', win=4, chim=0) # dark red, white muntins, grey stone by the entrance
h(673971291, front='N', end=2, rs=.95, xg=3, porch='full', win=4, ww=.95, wh=1.6, shut='1c1d1f', chim=0)
h(673971724, front='S', shut='2a2c2e', xg=2, lift=-.95); h(673973342, front='S', shut='2a2c2e', porch='hood')
h(673970720, front='W', win=1, ww=.7, wh=1.55, sill=.7); h(673973479, front='W', win=1, ww=.7, wh=1.2)
h(673972916, front='W', win=4, ww=.9, wh=1.2, porch='stoop', rs=.6); h(673972502, front='W', win=2, ww=1.9); h(673971830, front='W', porch='part'); h(673972191, front='W')
h(673973798, front='W', c='b9b6b0', brickf='a39c94', win=4); h(673970413, end=2); h(673970669, front='E')
h(673971360, front='E', lift=1.5, end=2, rs=.4, ww=1.8); h(673970838, front='S', end=2, rs=.42, gar=5.6, gdc='3d2a20', win=4, ww=1.5); h(673972988, end=2)
h(673970260, front='E', brickf='7c4536', porch='part'); h(673972480, rs=.9); h(673973021, rs=.55); h(673971390, rs=.45)
h(673972215, stone=''); h(673970417, chim=1); h(673971651, front='E')
h(477156306, H=4.8, m='brick', c='8a4a3c', w='punch', p=.25, g=None, gs='', o={}, r=None, par=.7, cop='b9b2a0') # only a low reddish wall was seen: no doors invented
h(673972014, H=3.7, m='vinyl', c='f1ecd9', t='f0efea', w='wide', wo=dict(bay=5.8, ww=3.3, wh=2.3, sill=.6), g=None, gs='', o={}, p=1, r=dict(k='hip', c='7b7060', sl=.42, ea=1.5),
  x=[['pan', s, k-.02, k+.02, -.4, 3.68, '7c4536', .3, 'brick'] for s in 'FBLR' for k in (.03, .34, .66, .97)] + [['can', 'F', .5, 6, 3.4, 2.95, .35, '7b7060', 2, '7c4536'], ['box', 0, 0, 1.1, 1.1, 4.3, '7b7060', 'vinyl']])
h(673973576, H=6, m='vinyl', c='cbbfa3', t='f0efea', w='six', wo=dict(bay=3.4, ww=1.7, wh=1.35, sill=.9), g=None, gs='', o={}, p=.9, r=dict(k='hip', c='6e6352', sl=.32, ea=.6), z=[dict(s='S', c='7d7565')],
  x=[['pan', 'A', 0, 1, -.4, .65, '8d8270', .07, 'stone'], ['can', 'F', .8, 4.4, 2.2, 3, .35, 'f0efea', 3, 'f0efea']])
LANDMARK = {601348706: 'St. Andrew\'s'}
# ---- signs, fences, signals. Survey points are camera places, so each is carried to its side of the road
def on(x, z, d): return at(place(x, z)[0], d)
W_WALK = -(3.5+.15+1.7) # back edge of the west sidewalk
OBJECTS = []
def add(k, t_, d_, yaw=0, **o): x, z, h_ = at(t_, d_); OBJECTS.append(dict(k=k, x=x, z=z, yaw=round((h_+yaw) % 360, 1), **o)) # yaw relative to the way north
def run(k, t0, t1, d, **o): # follows the road in straight stretches
    n = max(1, round((t1-t0)/24)); q = [at(t0+(t1-t0)*i/n, d) for i in range(n+1)]
    for a, b in zip(q, q[1:]): OBJECTS.append(dict(k=k, x=a[0], z=a[1], x2=b[0], z2=b[1], **o))
BIKE = [(-5356, -2461), (-5368, -2483), (-5396, -2535), (-5320, -2690), (-5250, -2768), (-5208, -2822), (-5110, -2926), (-5040, -3003), (-5018, -3029), (-4972, -3079), (-4875, -3193)]
for k, (x, z) in enumerate(BIKE): add('bikesign', place(x, z)[0]+(9 if k == 8 else 0), 4.35, 180, **(dict(ends=1) if k == 10 else {}))
for d, y in ((4.35, 180), (W_WALK-.35, 0)): add('walksign', IVY+(6.4 if d > 0 else 11.6), d, y)
add('enginesign', 524, 4.5, 180)
add('firesignal', 539.3, 4.7, 180, w=5.4); add('firesignal', 601.3, W_WALK-.5, 0, w=7.2)
OBJECTS += [dict(k='iron', x=-5418, z=-2560, x2=-5417.6, z2=-2583), dict(k='iron', x=-5417.6, z=-2583, x2=-5412, z2=-2605)]
E_YARD = 8.6 # the 2017 pictures had these board fences on the west sidewalk; a local says they stand on the east side (Dec 2026)
run('fence', IVY+36, 1020, E_YARD, h=1.55, c='8b867c'); run('fence', 1020, 1147, E_YARD, h=1.55, c='4a3527')
add('box', 1147.4, E_YARD, 0, hl=.12, hw=.12, h=2.5, c='efe6c8')
OBJECTS += [dict(k='fence', x=-5360, z=-2490, x2=-5378, z2=-2511.5, h=1.55, c='b7a07c')]
run('rail', LAFORGE+12, LAFORGE+48, 7.4)
a, b = at(914, -9), at(923, -9); OBJECTS.append(dict(k='fence', x=a[0], z=a[1], x2=b[0], z2=b[1], h=1.55, c='7a4030')); add('oval', 918.5, -8.75, 90, w=1.3, h=1.3, y=.55, rim='c98a8e', c='efeeea', bc='7a4030')
add('pylon', 668.7, -9.6, 90, w=2.2, h=2.7, posts=2, pw=.16, t=.2, pc='2a2622', pn=[[1.7, 2.6, 'efe6c8', "St. Andrew's", '2a3a5a'], [.8, 1.6, '27508f']])
add('box', 662, -7.6, 90, hl=.55, hw=.06, h=1.6, y=-.3, c='2f5fa8') # small coloured panel at the sidewalk
for k, c in ((-.32, 'd8b52a'), (.32, 'b23a34')): add('box', 662+k, -7.55, 90, hl=.16, hw=.05, h=.8, y=.35, c=c)
# porches and the arched window
OBJECTS += [dict(k='porch', x=-5357.7, z=-2417.5, yaw=58.5, w=6.6, rc='3f4140', y=.5), dict(k='porch', x=-5361.45, z=-2419.5, yaw=328.7, w=4, rc='3f4140', y=.5),
  dict(k='porch', x=-5325.35, z=-2453.8, yaw=250.1, w=5.1, d=2.2, rc='f4f5f4', seam=1, rail=.16, y=.42, top=2.95),
  dict(k='pane', x=-5319.05, z=-2733.85, yaw=221.3, w=1.9, h=2.5, y=3.45, arch=1, nx=4, ny=5, bg=[4.2, 2.75, '8c2a2c'])]
# buildings the photos show and the map lacks; gambrel sheds in about every third yard on the east side
add('hut', 868.3, -21, 90, w=8, d=11.5, h=2.75, c='eeede6', rc='a08a68', rs=.48, win=1, lift=.45)
add('hut', 1068, -22.5, 90, w=6.2, d=7.5, h=2.5, c='8f9ba3', rc='6d7072', rs=.5)
rows = sorted((place(sum(b['p'][::2])/(len(b['p'])//2), sum(b['p'][1::2])/(len(b['p'])//2))[0], b['id']) for b in json.load(open(ROOT+'/public/data/buildings.json')) if b['id'] in HAND and HAND[b['id']].get('front') == 'E' and HAND[b['id']]['sty'] == 'bung' and place(b['p'][0], b['p'][1])[1] > 15)
for k, (t, i) in enumerate(rows):
    if k % 3 == 1 and abs(t+8-IVY) > 14: add('hut', t+8, 22.6, 90 if i % 2 else 270, w=2.6, d=3.2, h=1.9, c=GREY[i % 2] if i % 3 else '8a6a50', rc='54565a', gambrel=1, rs=.95, m='board')
