"""Hand readings of docs/survey/lewisville.json (Lewisville Road, Botsford Street to Wheeler Boulevard). Seven buildings are modelled by hand in
src/buildings/landmarks-lewisville.js. Pylon signs stand where the photographs show them, plain panels with plain lettering."""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = []
for q in sorted(([(r['p'][i], r['p'][i+1]) for i in range(0, len(r['p']), 2)][::1 if r['p'][0] < r['p'][-2] else -1] for r in json.load(open(ROOT+'/public/data/roads.json')) if r.get('name') == 'Lewisville Road' and r['id'] != 573752592), key=lambda q: q[0][0]):
    for a in q:
        if not P or P[-1] != a: P.append(a)
def at(x, d): # beside the road at east coordinate x, d metres south (minus = north), and the compass direction of traffic going east
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        if ax <= x <= bx: l = math.hypot(bx-ax, bz-az); ux, uz = (bx-ax)/l, (bz-az)/l; k = (x-ax)/(bx-ax); return ax+(bx-ax)*k-uz*d, az+(bz-az)*k+ux*d, math.degrees(math.atan2(ux, -uz)) % 360
LANDMARK = {71368970: 'Taylor Ford Lincoln', 503574083: 'round-roofed garage', 123747801: 'Moncton Kia', 504285805: 'blue store', 559519078: 'apartments by the brook', 323720209: 'apartments at the bend', 323720208: 'apartments behind', 553355360: 'Iceberg Pub', 557428918: 'Best Western'}
W, K = 'f0f0ec', '1c1d1f'
def h(c, front, sty='gable', f=2, m='vinyl', rc='4b4a49', t='f3f2ee', porch='stoop', **k): return {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, front=front, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
def b(H, c, m, front, g=None, **k): return {**dict(only=1, f=1, H=H, m=m, c=c, front=front, g=g, gs='F', o=dict(p=.12), w='none'), **k}
def shop(c, h, **k): return dict(k='shop', c=c, h=h, **k)
HAND = {
321520381: b(6.6, 'a09680', 'rib', 'N', f=2, g=dict(k='win', h=2.7, w='none', m='brick', mc='6a4438', c='3a3d40'), gs='A', o={}, r=dict(k='gable', c='2f5a4a', sl=.16, ea=.25, seam=1), z=[dict(s='F', a=.06, b=.86, g=shop('3a3230', 2.7))], x=[['pan', 'F', .28, .56, 5, 5.9, 'e9ebea', .1], ['txt', 'F', .42, 5.45, 5.2, .7, 'United Rentals', '#1f3f73'], ['can', 'F', .5, 17, 1.1, 2.75, .25, '8f8674']] + [['pan', 'F', q, q+.045, 3.7, 4.7, '27333a', .07] for q in (.1, .26, .42, .58, .74, .88)]),
503568470: b(6.5, 'b5ad9c', 'metal', 'N', o=dict(p=0), z=[dict(s='F', a=.3, b=.62, g=shop('5a3f7a', 3.4))], b=[[5.6, .5, .1, '5a3f7a', 'F']], x=[['txt', 'F', .46, 4.6, 12, 1.1, 'Marshland Auto Parts & Marine', '#e9d44a', '4a3a78']]),
559550582: b(6.4, 'c3bfa9', 'vinyl', 'N', shop('efeee8', 2.9), gs='FL', w='slider', f=2, wo=dict(bay=4, ww=1.3, wh=1.1, sill=.9), o=dict(p=.6), t='efeee8', r=dict(k='gable', c='6d6a66', sl=.3, ea=.35), x=[['awn', 'F', .04, .96, 3.3, '2c4a3c', 1.5, .7], ['awn', 'L', .04, .7, 3.3, '2c4a3c', 1.5, .7], ['txt', 'F', .5, 3.75, 7, .75, 'Backyard Supplies', '#f4f2ea', '24407a']]),
559550581: b(3.6, 'a9adab', 'metal', 'N', dict(k='dock', h=3.1, c='e4e4df'), r=dict(k='gable', c='6b6e70', sl=.25)),
559550580: b(3.7, 'c9c9c2', 'metal', 'N', shop('2b2d2f', 2.6), z=[dict(s='F', a=0, b=1, par=1.5, c='8e2f2b', m='rib')], x=[['txt', 'F', .5, 4.1, 5, .85, 'VACUUM', '#f2f2ee', '24407a']]),
559550578: b(6.4, 'a08e70', 'rib', 'E', dict(k='win', h=3, w='wide', m='brick', mc='6b5140', c='2b2622', p=.75, wo=dict(bay=4, ww=1.9, wh=1.6, sill=.8)), f=2, gs='NE', o=dict(p=.15), p=0, par=.35, cop='5c4a3c', z=[dict(s='N', a=.4, b=.62, g=shop('2b2622', 3))], x=[['txt', 'N', .5, 4.2, 5.2, 1, "D'Ici & La épicerie", '#f4f2ea', '3a5a34'], ['txt', 'E', .5, 4.2, 5.2, 1, "D'Ici & La", '#f4f2ea', '3a5a34']]),
559550557: h('c9d3bd', 'N', 'four', rc='4f4d4a', t='eceee4', end=2, rs=.72, dorm=0, porch='part', ww=1, wh=1.6),
559550553: h('e4e2da', 'N', 'gable', rs=.8), 559550513: h('e9e8e2', 'N', 'gable', rc='4b4a49', porch='hood', rs=.72, wh=1.3),
559550512: b(3.4, 'ecebe6', 'vinyl', 'N', dict(k='dock', h=2.9, c='dcdcd6'), z=[dict(s='F', a=.66, b=1, g=shop('d8d8d2', 2.6))], r=dict(k='gable', c='77726c', sl=.34, ea=.4), x=[['txt', 'F', .8, 3, 4, .5, 'Joe Tire & Automotive', '#f4f2ea', '24407a']]),
323720210: b(3.4, 'cfc9b8', 'vinyl', 'N', w='slider', o=dict(p=.6), p=.8, r=dict(k='gable', c='6b4238', sl=.45, ea=.5)),
556816186: h('dfe3e6', 'E', 'gable', rc='4c4a48', rs=1.05, attic=1, wh=1.5, porch='stoop'),
553355402: b(4.4, 'b9bcb4', 'vinyl', 'S', shop('3a5f8a', 3), b=[[3.3, .8, .12, '3a5f8a', 'FLR']], w='wide', wo=dict(bay=5.4, ww=2.4, wh=1.4, sill=1), t='eeeee8', o=dict(p=.8), x=[['txt', 'F', .5, 3.7, 5, .6, 'Revati MediSpa', '#f4f2ea']]),
553355403: h('a39d92', 'S', 'four', rc='6a4e40', t='e6e4dc', end=2, rs=.75, dorm='hip', porch='hood', ww=1.1, wh=1.6),
553355404: b(9, 'e0d497', 'vinyl', 'S', f=3, w='sashw', wo=dict(bay=4.1, ww=1.15, wh=1.35, sill=.85), o={}, gs='', bb=4.1, t='efeee6', r=dict(k='hip', c='6e3630', sl=.42, ea=.5), x=[['bays', 'F', [.24, .76], 6.6, 1, 0, 9, dict(w='none', g=0)], ['gabs', 'F', 2, 7, 2.5, '6e3630', 'e0d497', 0, 0], ['gabs', 'R', 2, 7, 2.5, '6e3630', 'e0d497'], ['balc', 'R', 3, 1, 3.1, 'efeee6', 1], ['balc', 'F', 3, 1, 3.1, 'efeee6', 1], ['pavilion', 'R', .5, 3.6, 2.6, 3, '8a8072', 'open']]),
553355397: b(3.4, '8d6f4e', 'brick', 'S', shop('3a332c', 3), gs='F', par=1.5, cop='2a5f97', o=dict(p=0), b=[[3.15, 1.75, .35, '2f6fa8', 'FLR']], x=[['txt', 'F', .12, 4, 6, 1.05, 'Afro-Latina Store', '#f4f2ea', '2b2d2f'], ['txt', 'F', .5, 4, 6, 1.05, 'Lewisville Road Plaza', '#f4f2ea', '7c2430'], ['txt', 'F', .8, 4, 6.4, 1.05, 'Chez Mémère · Poutines & Râpées', '#24407a', 'f0f0ec']]),
553355350: h('eeede8', 'N', 'cape', f=1, m='vinyl', rc='55524f', rs=1, porch='hood', attic=1, dorm=0, wh=1.4), 553355349: h('edece6', 'N', 'gable', rc='55524f', rs=.85, wh=1.4), 553355352: h('e6e5df', 'N', 'bung', f=1, rc='5c5a57', rs=.4, win=2),
553355362: b(3.5, '7a6350', 'brick', 'N', dict(k='win', h=3.1, w='wide', c='3a332c', p=.45, wo=dict(bay=6, ww=3, wh=1.7, sill=.75)), gs='NEW', par=1.5, cop='4f7489', o=dict(p=0), b=[[3.2, 1.75, .3, '5b8399', 'NEW']], z=[dict(s='N', a=.28, b=.5, g=shop('2b2d2f', 3.1)), dict(s='W', a=.35, b=.6, g=shop('2b2d2f', 3.1))], x=[['txt', 'N', .4, 4.1, 7.5, 1.1, 'Maritime Source For Sports', '#f4f2ea', '2b2d2f'], ['txt', 'W', .5, 4.1, 7.5, 1.1, 'Source For Sports', '#f4f2ea', 'a8282c']]),
556816172: h('e9e8e3', 'S', 'cape', f=1, rc='5b5a58', rs=.95, dorm='shed', attic=1, porch='stoop'), 556816173: h('e6e6e2', 'S', 'gable', rc='4d4c4b', rs=.9), 556816174: h('d9dad6', 'S', 'cape', f=1, rs=.9, dorm=0, attic=1),
557428920: h('e2dcae', 'N', 'cape', f=1, rc='47474a', t='f0efe6', shut='1f2224', porch='part', rs=.95, attic=1, dorm=0, chim=1), 557428986: h('ebebe8', 'N', 'cape', f=1, rc='6b6d6c', rs=1.05, dorm='gable', attic=1, porch='hood'),
180004826: b(6, 'c9c8c4', 'smooth', 'S', f=2, w='wide', wo=dict(bay=3.9, ww=1.9, wh=1.5, sill=.75), o={}, gs='', t='55585a', r=dict(k='hip', c='33343a', sl=.26, ea=.6), z=[dict(s='S', a=.3, b=.4, c='b5342a', w='none'), dict(s='S', a=.68, b=.78, c='b5342a', w='none')], x=[['gabs', 'S', 3, 7, 2.8, '33343a', 'dedcd6'], ['can', 'W', [1111.5, -1580], 10, 8, 4, .8, 'e9e8e4', 3, 'e9e8e4'], ['can', 'W', [1111.5, -1580], 10.2, 3, 3.6, .4, 'b5342a'], ['txt', 'S', .85, 5.3, 4.4, .8, 'COMFORT INN', '#24407a', 'e9e8e4']]),
553355393: b(3.8, 'a89a82', 'brick', 'E', shop('5c4a3c', 2.8), gs='FE', r=dict(k='hip', c='5c4a3c', sl=.3, ea=.7), x=[['txt', 'F', .5, 3.3, 5, .6, 'Church Flooring', '#24407a', 'f0f0ec']]),
71368951: b(7.5, 'cfc8b8', 'metal', 'S', gs='', o=dict(p=0), par=.5, x=[['portal', 'S', .4, 16, 8.8, 1.6, 'c9c2b2', 'e0c42a', 9, 4.4], ['txt', 'S', .4, 6.4, 8, 1.7, "Leon's", '#22252a', 'e8cc2a', 1.75], ['glazed', 'S', .55, .78, .6, 3.2]]),
}
for v in HAND.values():
    for e in v.get('x', []):
        if e[0] == 'txt' and len(e) > 8 and e[8]: e[8] = '#'+e[8].lstrip('#') # the lettering's own ground needs a full colour
    if v.get('x'): v['sg'] = [] # their names are set by hand
OBJECTS = []
def sign(x, d, w, H, panels, posts=2, pc='5a5d60', **k):
    X, Z, y = at(x, d); y0, pn = H, []
    for hh, c, *l in panels: pn.append([round(y0-hh, 2), round(y0, 2), c, [[t, fg, yc, s, f] for t, fg, yc, s, f in l]]); y0 -= hh+.1
    OBJECTS.append(dict(k='mast', x=round(X, 2), z=round(Z, 2), yaw=round(y, 1), w=w, h=H, posts=posts, pc=pc, pn=pn, **k))
one = lambda t, fg=W, f='sans', s=.5: [t, fg, .5, s, f]
sign(337, 10.8, 3.6, 8.4, [[1.7, '4a3a78', ['MARSHLAND', 'e9e6f0', .72, .3, 'slab'], ['AUTO PARTS & MARINE', 'e9d44a', .3, .3, 'black']], [1.5, '24489a', ['Taylor', W, .7, .42, 'script'], ['AUTO VILLAGE', 'e9d44a', .27, .34, 'black']]])
sign(379, 11.2, 3.8, 6, [[2.1, W, ['United Rentals', '1f3f73', .62, .34, 'auto'], ['Rentals · Sales · Service', '2b2d2f', .2, .14, 'sans']]], pw=.3)
sign(395, -10.6, 2.2, 7.6, [[2.6, 'a52028', one('KIA', W, 'sans', .3)], [2.6, 'dfe1e1', ['MONCTON', 'a52028', .7, .16, 'sans']]], posts=1, slab='a52028')
sign(452, 11.6, 3, 8, [[2, '24489a', ['BACKYARD', W, .7, .3, 'slab'], ['SUPPLIES', W, .32, .3, 'slab']], [1.1, W, one('Pools · Piscines', '24489a', 'fun')]])
sign(470, 10.8, 2.8, 6.6, [[1.5, W, ['OPEN', K, .72, .26, 'read'], ['OUVERT', K, .28, .26, 'read']]], posts=1)
sign(489, 10.4, 2.6, 6, [[1.5, '24407a', ['VACUUM', W, .5, .36, 'black']], [1, W, one('SALES · SERVICE', '24407a', 'read', .36)]])
sign(541, -11.5, 3.6, 6.8, [[2.3, W, ['Plastic', '2b2d2f', .74, .24, 'black'], ['Repair', '2b2d2f', .47, .24, 'black'], ['MONCTON', '4a9a3f', .18, .16, 'sans']]], pc='5aa84a', cap='5aa84a', caph=.3)
sign(549, -11.5, 3.4, 4.6, [[2.2, '1c1d1f', ['WE REPAIR', 'e9d44a', .76, .2, 'led'], ['ALL PLASTIC', 'e9d44a', .5, .2, 'led'], ['BUMPER · ATV', 'e9d44a', .24, .2, 'led']]])
sign(596, 11.6, 3.6, 3.4, [[1.7, '24489a', ['Joe Tire', W, .7, .4, 'auto'], ['& AUTOMOTIVE', W, .26, .26, 'sans']]], pc=K)
sign(757, 12, 1.7, 2.6, [[1.8, W, ['Apartments', K, .7, .16, 'serif'], ['À LOUER', K, .4, .14, 'sans']]], pc='2b2d2f')
sign(842, -10.8, 3, 2.9, [[1.4, '3a5f8a', ['Revati MediSpa', W, .6, .34, 'serif']]], pc='e9e8e3')
sign(987, 10.6, 3, 8.4, [[.7, K, one('MARITIME', W, 'slab', .7)], [2.9, W, ['Source', 'a8282c', .66, .24, 'black'], ['FOR SPORTS', 'a8282c', .34, .18, 'black']], [1.7, 'e9e7dc', ['OPEN 7 DAYS', K, .72, .24, 'read'], ['OUVERT 7 JOURS', K, .3, .24, 'read']], [1.4, K, one('LEWISVILLE ROAD', W, 'sans', .3)]], pc=K, base='4a4744', slab='1c1d1f')
OBJECTS += [dict(k='mast', x=1073, z=-1574, yaw=110, w=3.8, h=6.4, posts=2, pc='9aa0a3', pn=[[3.2, 6.4, '24489a', [['Comfort', 'f0d23a', .66, .26, 'serif'], ['INN', W, .3, .24, 'serif']]]]),
  dict(k='mast', x=370.5, z=-1510, yaw=70, w=2.6, h=7, posts=2, pc='24489a', pn=[[3.4, 7, '24489a', [['Church', W, .7, .2, 'sans'], ['Flooring', W, .46, .2, 'sans']]]]),
  dict(k='mast', x=1192, z=-1462, yaw=138, w=4.4, h=6.2, posts=2, pc='8f9496', pn=[[2.8, 6.2, '1f6b45', [['Lewisville', W, .74, .2, 'sans'], ['Moncton', W, .46, .18, 'sans'], ['Shediac', W, .2, .18, 'sans']]]])]
# old stone wall along the bank between Germain Street and the first houses, block wall and fence at Pleasant Street
def wall(x0, x1, d, h_, c, m, n):
    for k in range(n): X, Z, y = at(x0+(x1-x0)*(k+.5)/n, d); OBJECTS.append(dict(k='box', x=round(X, 2), z=round(Z, 2), yaw=round(y, 1), hl=.22, hw=round((x1-x0)/n*.62, 2), y=-.3, h=round(h_+.3+.05*(k % 3), 2), c=c, m=m))
wall(560, 583, 9.3, .75, '6f6a62', 'stone', 9)
wall(778.5, 786, -9.4, .9, 'aba79c', 'block', 3)
# low concrete islands with a keep-right line between the two carriageways before Wheeler Boulevard
for x, z, l in ((1146, -1491.4, 3.2), (1137.5, -1497, 3.6), (1128, -1503.8, 3.6)): OBJECTS.append(dict(k='box', x=x, z=z, yaw=218, hl=l, hw=.55, y=-.2, h=.36, c='b9b5aa', m='precast'))
