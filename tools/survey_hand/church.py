"""Church Street and Queen Street: the readings themselves, one row per building seen (queen.py hands the Queen Street half to survey-build.py).
docs/survey/src/church.py turns the rows into docs/survey/church.json and queen.json. Houses nobody saw get the shares of the neighbouring streets, fixed by the building's id.
Sides: compass letters, F = the front given by `front`. Keys: src/buildings/spec.js."""
import json, math, os, glob
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BL = {b['id']: b for b in json.load(open(ROOT+'/public/data/buildings.json'))}; PTS = json.load(open(ROOT+'/public/data/points.json'))
CH = dict(HAND={}, ROWS={}, LANDMARK={}, STATS=[]); QU = dict(HAND={}, ROWS={}, LANDMARK={}, STATS=[])
M14, M19, HP, CO, KV = 'Mapillary (May 2014)', 'Mapillary (Jun 2019)', 'historicplaces.ca', 'Wikimedia Commons (2020-2022)', 'KartaView (2017, 2019)'
def row(S, i, note, conf, src, f=2, mat='siding', col='888888', kind='building'): S['ROWS'][i] = dict(note=note, conf=conf, src=src, f=f, mat=mat, col=col, kind=kind)
def lm(S, i, *a, **k): S['LANDMARK'][i] = 1; row(S, i, *a, **k)
def h(S, i, c, front, note='', conf='medium', src='', sty='gable', f=2, m='vinyl', rc='3a393b', t='ecebe4', porch='stoop', **k):
    S['HAND'][i] = {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, front=front, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
    if note: row(S, i, note, conf, src, f, m, c, 'house')
def b(S, i, H, c, front, note, conf, src, m='smooth', f=1, g=None, **k):
    S['HAND'][i] = {**dict(only=1, f=f, H=H, m=m, c=c, front=front, g=g, gs='F', o=dict(p=.5), w='punch'), **k}; row(S, i, note, conf, src, f, m, c)
def flats(S, i, H, f, c, front, note, conf, src, m='brick', bay=3.7, **k):
    S['HAND'][i] = {**dict(only=1, f=f, H=H, m=m, c=c, front=front, g=None, gs='', w='sashw', wo=dict(bay=bay, ww=1.05, wh=1.6, sill=.9), o=dict(p=.75), bb=bay, t='e6e5df', par=.35, cop='d9d8d2'), **k}; row(S, i, note, conf, src, f, m, c)
def hexed(x): return x

# ==== modelled by hand (src/buildings/landmarks-church.js)
lm(CH, 360438590, 'First Moncton United Baptist: brown sandstone, bell tower in the south-east corner between a gable with one great window (Queen) and one with three tall lights (Church), side door gable on Queen, flat school wing to the west, copper edges, dark red doors', 'high', f'{HP} 5494, {CO}, {M14}', f=3, mat='stone', col='6b463a', kind='church')
lm(CH, 360438591, "St. George's Anglican: olive-brown stone on a white-painted base, tower at Church and Queen, west gable with traceried window and small porch, white stairs, cross-gabled hall to the east", 'high', f'{HP} 5257, {CO}, {M14}', f=1, mat='stone', col='6d5f46', kind='church')
lm(QU, 360438592, 'Central United: soot-black rock-faced sandstone, crow-stepped gables, two gabled porches with stone stairs on Church Street, tower at the north-west corner', 'high', f'{HP} 4948, {M14}', f=1, mat='stone', col='574d40', kind='church')
lm(QU, 553292029, 'Masonic Temple, 115 Queen: red-brown brick, round windows in stone rings above, sashes under blind arches below, columned porch with balustrade, front to Queen Street', 'high', f'{HP} 4013, {CO}, {M14}', f=2, mat='brick', col='8a432f', kind='lodge')
lm(QU, 559786235, "St. Bernard's rectory: tan-brown stone, castle tower on the Queen Street corner, stepped gable, arched porch; faces Botsford Street", 'high', CO, f=2, mat='stone', col='7a6a4c', kind='rectory')
lm(QU, 560099356, '201 Queen: white house, round corner turret with pointed cap, steep gables, glazed porches; hotel parking around it', 'high', f'{HP} 9643', f=2, mat='siding', col='eeede8', kind='house')
lm(CH, 247729197, 'Community Peace Centre: five storeys, grey block below, ribbed taupe metal and dark window bands above, low concrete wall by the entrance', 'high', M14, f=5, mat='metal', col='898378')
lm(CH, 321473989, 'Parkade: concrete frame, brick aprons, gabled brick stair tower with green metal roof and round parking sign at the south-west corner', 'high', M14, f=3, mat='concrete', col='9c968a', kind='parking')
lm(CH, 561022963, '134 Church: Arts and Crafts house of 1911, fieldstone below, red shingles above, clipped gables, veranda on fieldstone pillars', 'high', f'{HP} 5523', f=2, mat='stone', col='a39a8b', kind='house')
lm(CH, 553292010, '88 Church: white Queen Anne house with columned veranda, two-storey bay, pedimented wing; long low annexe behind', 'high', f'{HP} 12931', f=2, mat='siding', col='e9e8e3', kind='house')
lm(CH, 553292006, '89 Church: blue Second Empire house, curved mansard, bracketed eaves, round-topped dormers, veranda round the corner', 'high', f'{HP} 9667', f=2, mat='clapboard', col='71898f', kind='house')
lm(CH, 561022968, '140 Church: white cottage, columned portico with curved pediment, cross gable with paired arched windows, two dormers, black shutters', 'high', f'{HP} 9642', f=1, mat='siding', col='eceae4', kind='house')

# ==== Church Street, Main to Queen
b(CH, 758461996, 11.2, '7c3b2c', 'E', "14 Church (St. James' Gate): three-storey red brick, low gabled parapet with green copper, dark red shopfront, large multi-pane windows, roofed patio on the pavement", 'high', f'{HP} 5629, {M14}', m='brick', f=3, g=dict(k='shop', c='6e1d22', h=3.9), t='4b3a34', w='six', wo=dict(bay=2.9, ww=2, wh=2.1, sill=.8), o=dict(p=.35), par=.5, cop='6f9c8b', cor='thin', cc='6f9c8b', x=[['up', 'F', .5, 6.4, 1.1, 'tri', '6f9c8b'], ['can', 'F', .5, 6.6, 2.6, 2.9, .16, '2a2c2e', 4, '1c1e20']])
b(CH, 758461997, 10.6, '713729', 'E', '16 Church (former Salvation Army Citadel): red brick, stepped parapet with a small centre gable, few windows, brown awnings over three doors, raised steps', 'high', f'{HP} 5606, {M14}', m='brick', f=2, g=dict(k='win', h=4.6, w='sash', mc='713729', c='d9d3c4', p=.45, wo=dict(bay=5, ww=1.15, wh=1.5, sill=1.9)), t='cfc8b8', w='sash', wo=dict(bay=5, ww=1.3, wh=1.6, sill=1.5), p=1, o=dict(p=.6), par=.8, cop='3f3a36', cor='corbel', cc='4a3a32', gs='E', x=[['up', 'F', .5, 5, 1.6, 'tri', '4a3a32'], ['up', 'F', .12, 2.4, .7, 'rect', '4a3a32'], ['up', 'F', .88, 2.4, .7, 'rect', '4a3a32'], ['awn', 'F', .32, .68, 3.7, '3b2a24', 1.2], ['awn', 'F', .05, .2, 3.4, '3b2a24', 1], ['awn', 'F', .8, .95, 3.4, '3b2a24', 1], ['pan', 'F', .3, .7, 4.5, 5.2, '2f6068', .1], ['can', 'F', .5, 4.4, 1.5, -.5, .85, '9c978c']])
b(CH, 560099269, 3, '85402f', 'W', 'low brick building beside the parkade stair, hipped green metal roof', 'high', M14, m='brick', r=dict(k='hip', c='8db3a2', sl=.5, seam=1), g=dict(k='dock', h=2.7, c='dedfda'), w='none')
flats(CH, 360438732, 10.4, 3, '7f4033', 'W', 'Glenn Abbey, 31 Church: three-storey red brick, white sash windows in pairs, flat roof with raised corners, door up a short stair', 'high', M14, wo=dict(bay=3.4, ww=.95, wh=1.6, sill=.9, k=2, gap=.3), cor='corbel', cc='6a3529', par=.7, cop='5b3a30', x=[['bays', 'F', [.22, .78], 3, .7, 0, 10.4, {}], ['can', 'F', .5, 2.4, 1.2, 3, .25, '7a5a48', 2, '5b3a30']])
# ==== Queen Street between Robinson and Alma
h(QU, 559786231, '5f7382', 'N', 'corner of Church: blue-grey two-storey house, hipped charcoal roof, white trim, cars in front', 'high', M14, sty='four', end=2, rs=.5, dorm=0, ww=1, wh=1.6, porch='stoop', t='f1f0ec', rc='43464b')
h(QU, 559786230, '2c4788', 'N', 'corner of Alma: bright blue foursquare, hipped roof with dormer, cream-trimmed front porch', 'high', M14, sty='four', end=2, rs=.7, dorm='hip', porch='full', wh=1.6, t='efe6c4', rc='5a5c60')
b(QU, 674109644, 7.2, 'd8bb84', 'N', '154 Queen, manse of Central United: cream stucco on red stone, hipped roof with dormers, two-storey veranda with white columns and balusters on the west half', 'high', f'{HP} 5411, {M14}', f=2, t='f0ede2', w='sashw', wo=dict(bay=3.4, ww=1.2, wh=1.7, sill=.9), r=dict(k='hip', c='55575c', sl=.55, ea=.7), o=dict(p=.7), gs='', b=[[0, .9, .1, '7c3b34', 'A']], x=[['gabs', 'N', 1, 3.2, 1.2, '55575c', 'efece2'], ['pavilion', 'F', .72, 8, 2.8, 3.5, 'f0ede2', 'open'], ['can', 'F', .72, 8.4, 3, 6.9, .3, 'f0ede2', 4, 'f0ede2'], ['balc', 'F', 1, 1, 2.9, 'f0ede2']])
flats(QU, 560099268, 9.4, 3, '4f7e96', 'N', 'three-storey siding block, teal blue with white trim, flat roof', 'medium', M14, m='vinyl', cor='bracket', cc='f0eee8', bay=3.4)
flats(QU, 321476693, 9, 3, 'c6c4ba', 'N', 'three-storey grey-white siding block seen from the north-east', 'low', M14, m='vinyl', bay=3.6)
# ==== Queen Street, Lester Avenue to Steadman Street
h(QU, 553292566, 'eae9e3', 'S', 'low white house with dark roof and shutters behind the parking lot', 'medium', M19, sty='bung', f=1, rs=.55, shut='2a2c2e', porch='stoop')
b(QU, 553292550, 7.4, '7a3526', 'S', 'red brick foursquare, hipped brown roof, white two-storey galleries at the street corner', 'high', M19, m='brick', f=2, t='e9e6dc', w='sashw', wo=dict(bay=3.3, ww=1, wh=1.7, sill=.9), r=dict(k='hip', c='5a4440', sl=.62, ea=.6), o=dict(p=.7), gs='', x=[['can', 'F', .78, 4.2, 2, 3.4, .25, 'eceae2', 3, 'eceae2'], ['can', 'F', .78, 4.2, 2, 6.8, .3, 'eceae2', 3, 'eceae2']])
flats(QU, 553292549, 9.6, 3, 'a09b86', 'S', 'three-storey block in olive-grey siding, white galleries on every floor', 'high', M19, m='vinyl', x=[['balc', 'F', 1, 0, 3.4, 'ecebe4']])
h(QU, 553292548, 'e9e8e2', 'S', 'white house, dark roof, red chimney', 'medium', M19, rs=.8, chim=1, attic=1)
h(QU, 553292568, '4b4038', 'N', 'dark brown shingled house, gable to the west, wooden stairs outside', 'high', M19, m='cedar', rs=.75, attic=1, rc='4a413c', t='6b5f52')
flats(QU, 553292569, 9.4, 3, 'e6e6e1', 'W', 'white three-storey house with low gabled roof, galleries on the east side', 'high', M19, m='vinyl', par=0, r=dict(k='gable', c='77787a', sl=.25), x=[['balc', 'E', 2, 0, 3.2, 'd8d6ce']])
flats(QU, 559786243, 6.6, 2, 'ab9f86', 'S', 'taupe siding apartments with wooden galleries under a low brown gable roof', 'high', M19, m='vinyl', par=0, r=dict(k='gable', c='5b4a40', sl=.28), x=[['balc', 'N', 1, 0, 3.4, '6b5a48'], ['balc', 'S', 1, 0, 3.4, '6b5a48']])
# ==== Church Street north of Mountain Road
for i, fr in ((553292093, 'W'), (553292091, 'S')):
    flats(CH, i, 10.6, 4, 'bdb8ad', fr, 'Hester and Church apartments: three and a half storeys, grey siding with burnt orange and charcoal gabled bays, white-railed balconies', 'medium', "owner's rental page", m='vinyl', par=0, r=dict(k='gable', c='6f675e', sl=.42, ea=.5), wo=dict(bay=3.6, ww=1.6, wh=1.5, sill=.9), w='slider', z=[dict(s='F', a=.1, b=.24, c='b8512b'), dict(s='F', a=.42, b=.58, c='3f4145'), dict(s='F', a=.76, b=.9, c='b8512b'), dict(s='B', a=.2, b=.34, c='3f4145'), dict(s='B', a=.66, b=.8, c='b8512b')], x=[['gabs', 'F', 3, 5.2, 2.2, '6f675e', 'b8512b'], ['gabs', 'B', 2, 5.2, 2.2, '6f675e', '3f4145'], ['balc', 'F', 3, 1, 3, 'eeeeea']])
h(CH, 553355488, 'dcdad2', 'E', '186-190 Church: two-storey fourplex, steel roof (listing text only)', 'low', 'listing text', rs=.6, rc='6b7073', wh=1.4)
h(CH, 561022977, 'd9cfb4', 'W', '173 Church: tall Victorian house of three floors, garage behind (listing text only)', 'low', 'listing text', rs=1.05, attic=1, wh=1.6, porch='part')

# ==== houses nobody saw: shares of St. George Street and its neighbours
def frac(i, k): return ((i*2654435761+k*40503*7919) % 4294967296)/4294967296
def pick(i, k, a):
    r = frac(i, k)*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
COLS = [('ebe9e2', 32), ('d9d9d3', 14), ('9b9d99', 12), ('c8bfa7', 12), ('e2cda2', 6), ('8b7a55', 5), ('2c553d', 4), ('6f8a9c', 6), ('7a3a2c', 5), ('a19a88', 4)]
OTHER = set()
for f_ in glob.glob(ROOT+'/docs/survey/*.json'):
    if os.path.basename(f_) not in ('church.json', 'queen.json'): OTHER |= {q.get('osm') for q in json.load(open(f_)).get('buildings', [])}
def seg(L, x, z):
    o = (1e9, 0, 0)
    for (ax, az), (bx, bz) in zip(L, L[1:]):
        dx, dz = bx-ax, bz-az; k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))); X, Z = ax+dx*k-x, az+dz*k-z; d = math.hypot(X, Z)
        if d < o[0]: o = (d, X, Z)
    return o
LC = [(-19.7, -204.1), (-58, -327.6), (-92.2, -442.7), (-110.9, -503.6), (-124, -545.2), (-147.7, -625.3), (-158.6, -662), (-180.4, -741.6), (-182.1, -760.7), (-169.2, -824.4), (-152.3, -897.5), (-128, -1001.2), (-116.7, -1051.5), (-94, -1149.6), (-78.3, -1228.7), (-54, -1358), (-10.2, -1433), (21, -1484)]
LQ = [(-384.7, -130.6), (-331.3, -119.2), (-306.4, -117.4), (-201, -149), (-142.7, -166.6), (-19.7, -204.1), (144, -254.9), (295.4, -300.6), (366.3, -322.9), (393, -337), (439.9, -359)]
for i, q in BL.items():
    p, t = q['p'], q['t']
    if i in OTHER or any(i in S['ROWS'] for S in (CH, QU)) or not set(t) <= {'building', 'addr:city', 'addr:street', 'addr:housenumber', 'addr:postcode', 'addr:province', 'building:levels'} or t.get('building') not in ('yes', 'house', 'detached', 'residential'): continue
    n = len(p)//2; x, z = sum(p[::2])/n, sum(p[1::2])/n; a = abs(sum(p[2*j]*p[(2*j+3) % (2*n)]-p[(2*j+2) % (2*n)]*p[2*j+1] for j in range(n)))/2
    if not 48 < a < 320 or int(t.get('building:levels', 2)) > 3: continue
    c, k = seg(LC, x, z), seg(LQ, x, z); S, d = (CH, c) if c[0] < k[0] else (QU, k)
    if d[0] > 46 or any(math.hypot(v['x']-x, v['z']-z) < 14 and ('shop' in v['t'] or 'amenity' in v['t'] and 'name' in v['t']) for v in PTS): continue
    fr = ('E' if d[1] > 0 else 'W') if abs(d[1]) > abs(d[2]) else ('S' if d[2] > 0 else 'N'); S['STATS'].append(i); col = pick(i, 1, COLS)
    o = dict(rc=pick(i, 4, [('35363a', 6), ('4a4c4f', 4), ('5a463c', 1)]), porch=pick(i, 5, [('full', 4), ('part', 3), ('stoop', 3)]), m='brick' if col == '7a3a2c' else 'cedar' if col == 'a19a88' else 'vinyl', chim=int(frac(i, 7) < .3))
    ty = 'cape' if a < 75 else pick(i, 2, [('tall', 45), ('hip', 27), ('cape', 28)])
    if ty == 'hip': h(S, i, col, fr, sty='four', end=2, rs=.72, dorm='hip' if frac(i, 8) < .5 else 0, **o)
    elif ty == 'tall': h(S, i, col, fr, rs=1, attic=1, wh=1.6, ww=.95, dorm=pick(i, 9, [('gable', 4), (0, 6)]), **o)
    else: h(S, i, col, fr, sty='cape', f=1, rs=.95, attic=1, dorm=pick(i, 9, [('gable', 5), (0, 5)]), **o)
HAND, ROWS, LANDMARK, AREA, OBJECTS = CH['HAND'], CH['ROWS'], CH['LANDMARK'], [], []
