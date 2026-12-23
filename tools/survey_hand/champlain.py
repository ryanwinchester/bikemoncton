"""Hand readings of docs/survey/champlain.json. Positions given as [x, z] pick the wall nearest that spot."""
HAND = {
71368943: dict(H=7.3, f=1, m='smooth', c='a89c88', w='none', g=None, gs='', o=dict(p=0), par=.55, cop='cbc5b8', rf='a5a29b', hv=40, sg=[],
  x=[['pan', 'A', 0, 1, -.4, 2.3, '8f8574', .04], ['pan', 'E', 0, 1, -.4, .16, 'd9b21f', .5],
     ['portal', 'E', [1471, -925], 18, 10.2, 3.2, 'b9ae9a', 'a99d88', 8, 5.6], ['txt', 'E', [1471, -925], 8.2, 9, 1, 'Place Champlain', '#3a3632', None, 3.22],
     ['portal', 'E', [1515, -788], 18, 10.2, 3.2, 'b9ae9a', 'a99d88', 8, 5.6],
     ['portal', 'E', [1409, -1043], 18, 10.6, .7, '1f5fae', None, 0], ['txt', 'E', [1409, -1043], 7.6, 11, 2.2, 'Walmart', '#ffffff', None, .75],
     ['pan', 'S', [1321, -799], 78, .1, 7.7, 'd9d2c2', .07], *[['pan', 'S', [1321, -799], 78, y, y + .28, 'f2efe8', .1] for y in (2.4, 3.7, 5, 6.3)],
     ['portal', 'S', [1322, -799], 15, 11.8, 2.6, 'e6e0d2', 'd8d0bf', 5, 6.4], ['pan', 'S', [1250, -820], 11, 3.4, 4.9, 'b3262a', .3],
     ['portal', 'N', [1222, -1010], 20, 9.4, .6, '232324', None, 0], ['txt', 'N', [1222, -1010], 7, 13, 1.7, 'Sport Chek', '#f6f6f4', None, .65],
     ['portal', '', [1282, -1006], 14, 9.6, 2.2, 'c4b9a4', '7f7364', 7, 5.4], ['pan', 'W', [1141, -832], 62, -.4, 7.8, '6e675e', .06], ['txt', 'W', [1141, -832], 6, 12, 1.9, 'Sobeys', '#3f8f4a', None, .1]]),
# Bass Pro Shops and Chapters share this footprint. Bass Pro's log front is modelled in src/buildings/landmarks-champlain.js after its engineers' photograph; no open picture of Chapters: a plain glass entrance, a placeholder.
96674488: dict(sg=[], H=9.6, f=1, m='smooth', c='b5ab9a', w='none', g=dict(k='plain', h=1.1, c='7d7468', m='block'), gs='', o={}, par=.6, hv=12, x=[['portal', 'S', [1200, -1147], 17, 10.6, 1.4, '3c4246', 'e4e4e0', 11, 5]]),
458330650: dict(H=11.6, f=1, m='metal', c='58554f', w='none', g=None, gs='', o={}, par=.5, z=[dict(s='S', m='smooth', c='c4aa78')], hv=12, x=[['portal', 'S', [1108, -1110], 13, 13, 1.6, 'dfe3e4', 'eef0f0', 10, 10]]),
121292121: dict(H=4.4, f=1, m='brick', c='7a4a3a', w='none', g=dict(k='glass', h=3.2, c='6a4034'), gs='NEWS', r=dict(k='hip', c='6fa08b', seam=1, sl=.38, ea=.5), b=[[3.2, 1.2, .18, 'd8c9a4', 'A']], x=[['pan', 'E', .4, .6, 0, 3.2, 'a82a26', .3]]),
121292122: dict(H=8.4, f=2, m='smooth', c='c8681f', t='3a3d40', front='E', w='square', wo=dict(bay=3.4, ww=1.4, wh=1.5, sill=1), g=dict(k='shop', h=4.4, c='e9e7e0', m='smooth', mc='c9bfae'), gs='E', o=dict(p=.3, c='b5a58c'), par=.4,
  x=[['can', 'E', .5, 88, 3, 3.6, .25, '8f8a92', 16, 'c8681f'], ['awn', 'E', 0, 1, 6, '8f8a92', 3.4, 1.8], ['tower', 'SE', 7, 2.2, 'pyr', 3, '8f989c', dict(m='smooth', c='b23324', w='none', gm='smooth', gc='b23324', cc='8a2a1e')]]),
121292125: dict(H=4.4, f=1, w='none', m='smooth', g=dict(k='shop', h=3.6, c='5a2a28'), gs='E', front='E', o=dict(p=.1), r=dict(k='hip', c='7c3230', sl=.4, ea=.8)),
121292120: dict(H=3.5, f=1, m='smooth', c='d9d4c8', w='none', g=dict(k='glass', h=2.9, c='e6e4dc'), gs='NWSE', r=dict(k='mans', h=1.7, **{'in': .7}, c='1f5a9a', seam=1, t='e9e6dc'), sg=[], x=[['txt', 'W', .5, 4.2, 14, 1.2, 'Deluxe French Fries', '#f4c81f', None, .05], ['txt', 'N', .5, 4.2, 14, 1.2, 'Deluxe French Fries', '#f4c81f', None, .05]]),
121292655: dict(H=6, f=1, m='brick', c='6d4a3b', w='none', g=None, gs='', o={}, b=[[4.1, 2.3, .06, 'c9c2b0', 'A'], [3.8, .35, .1, '54525e', 'A']], x=[['portal', 'S', .5, 10, 7.4, 1.4, 'cbbd9c', None, 7, 4]]),
121292652: dict(H=7, f=1, m='brick', c='8a5240', w='none', g=None, gs='', o={}, b=[[5.2, .5, .06, 'c2a683', 'A'], [2.6, .4, .06, 'c2a683', 'A']], x=[['portal', 'S', .5, 14, 8.6, 1.5, 'c2a683', None, 9, 4.4]], hv=8),
168521985: dict(H=4.6, f=1, m='smooth', c='c9bfae', w='none', g=dict(k='glass', h=3.2, c='6a4a38'), gs='NEW', b=[[3.5, .9, .1, 'd8641f', 'NW']]),
97338701: dict(H=5, f=1, m='smooth', c='d5d0c4', w='none', g=dict(k='glass', h=3.4, c='33383c'), gs='NW', z=[dict(s='N', c='1f63b0')], o=dict(p=.2)),
97338533: dict(H=5, f=1, m='smooth', c='c9c0ae', w='none', g=dict(k='shop', h=3.9, c='b5281f'), gs='SE', o=dict(p=0), b=[[3.6, 1.1, .15, 'b5281f', 'SE']]),
123743690: dict(H=7.6, f=1, m='smooth', c='a9987d', w='none', g=None, gs='', o={}, cop='3a3632', x=[['portal', 'S', .5, 14, 8.6, 1.2, 'c4b490', None, 8, 4.2]]),
}
OBJECTS = [
dict(k='letters', wall=1, x=1200.65, z=-1145.55, yaw=157.5, w=9, h=1.7, y=7, s='Chapters', c='f4f2ea'),
dict(k='pylon', x=1690, z=-821, yaw=65, w=3.2, h=9.3, posts=2, pc='3a3d40', cap='3a3d40', pn=[[1.6+i*.8, 2.3+i*.8, c] for i, c in enumerate(['e9e7e0', 'c4362c', 'e9e7e0', '2f5f9a', 'e9e7e0', 'd8b23a', 'e9e7e0', '3f7f4a', 'e9e7e0'])]),
dict(k='pylon', x=1672, z=-985, yaw=250, w=3.4, h=8.5, posts=2, pc='d9dad6', pn=[[5, 8.5, 'f2f1ec'], [6.4, 7.6, 'c4262c', None, None, 2.4]]),
dict(k='pylon', x=1300, z=-611, yaw=160, w=3.2, h=8, posts=2, pc='2f6b45', cap='2f6b45', pn=[[4.8, 7.8, 'b5281f'], [3.4, 4.6, 'f1efe8'], [2, 3.2, 'f1efe8']]),
dict(k='gantry', x=1225, z=-576, yaw=103, w=27, y=6.3, pn=[[.3, 6.5, 2.6, '1f6b45', ['Moncton', 'Dieppe']], [.68, 6.5, 2.6, '1f6b45', ['Wheeler', 'Boulevard']]]),
]

# ---------------------------------------------------------------- Champlain Street from the mall to the airport (docs/survey/champlain.md, part 2)
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = []
for q in sorted(([(r['p'][i], r['p'][i+1]) for i in range(0, len(r['p']), 2)][::1 if r['p'][0] < r['p'][-2] else -1] for r in json.load(open(ROOT+'/public/data/roads.json')) if 'Champlain' in (r.get('name') or '') and r.get('car')), key=lambda q: q[0][0]):
    for a in q:
        if not P or P[-1] != a: P.append(a)
def at(x, d): # beside the road at east coordinate x, d metres south (minus = north), and the compass direction of traffic going east
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        if ax <= x <= bx: l = math.hypot(bx-ax, bz-az); ux, uz = (bx-ax)/l, (bz-az)/l; k = (x-ax)/(bx-ax); return ax+(bx-ax)*k-uz*d, az+(bz-az)*k+ux*d, math.degrees(math.atan2(ux, -uz)) % 360
LANDMARK = {97042285: 'City Hall', 1576177692: 'City Hall', 295039150: 'Banque Nationale', 555584910: 'Place Champlain corner', 555584909: 'black office', 556816652: 'RBC', 295040280: 'Jean Coutu', 1576409943: 'Lumina Place', 889975285: '304', 889975286: '296', 324367304: 'blue glass offices', 1577293892: 'white church'}
W, K = 'f0f0ec', '1c1d1f'
def h(c, front, sty='gable', f=2, m='vinyl', rc='4b4a49', t='f3f2ee', porch='stoop', **k): return {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, front=front, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
def b(H, c, m, front, g=None, **k): return {**dict(only=1, f=1, H=H, m=m, c=c, front=front, g=g, gs='F', o=dict(p=.12), w='none'), **k}
def shop(c, h, **k): return dict(k='shop', c=c, h=h, **k)
def T(s, f, y, w, h, t, fg=W, bg=None, d=.1): return ['txt', s, f, y, w, h, t, '#'+fg, bg and '#'+bg, d]
gab = lambda c, sl=.4, ea=.4: dict(k='gable', c=c, sl=sl, ea=ea)
hip = lambda c, sl=.4, ea=.6: dict(k='hip', c=c, sl=sl, ea=ea)
two = dict(f=2, w='punch', o=dict(p=.7), t='efeee9')
HAND.update({
# --- mall to Acadie Avenue
555585963: b(5.6, '55585b', 'smooth', 'N', shop('2b2d2f', 3.6), gs='NEW', par=.6, cop='2b2d2f', x=[['up', 'N', .3, 8, 1.2, 'rect', '2b2d2f'], T('N', .3, 5, 5, .9, 'Pita Pit', 'a8c84a')]),
1186542553: b(5, 'e2b92e', 'smooth', 'S', dict(k='dock', h=3.4, c='23262a'), gs='SE', r=dict(k='mans', h=1.4, c='1f4fb0', t='1f4fb0', seam=1, **{'in': .5}), x=[T('S', .5, 4.2, 6, .9, 'MR. LUBE', '1f3f94', 'f0cf2e')]),
1186542554: b(4.2, 'dcdad3', 'smooth', 'S', shop('b3262a', 3.1), par=.5, x=[T('S', .5, 3.7, 5, .7, 'Esso', W, 'b3262a')]), 1186542555: dict(only=1, canopy='b9262b'), 321619292: dict(only=1, canopy='2a3f94'),
168521987: b(4.4, 'd9d6cd', 'smooth', 'N', shop('b3262a', 3.2), gs='NW', par=.6, x=[T('N', .5, 3.9, 8, .8, 'Circle K', W, 'b3262a')]),
295040019: b(4.8, '6e5c4e', 'brick', 'S', dict(k='glass', h=3, c='3a332e'), gs='SEW', par=.7, cop='3a3d40', z=[dict(s='S', a=.6, b=.75, c='a8242a', m='smooth', par=1.8)], x=[T('S', .3, 4.4, 8, .9, "McDonald's", W, '2b2d2f'), T('E', .5, 4.4, 7, .8, "McDonald's", W, '2b2d2f')]),
556787105: b(4, '9aa3a8', 'vinyl', 'S', shop('3a5f8a', 3), par=.5, x=[T('S', .5, 3.6, 7, .8, 'Vogue Optical', W, '3f86bd')]),
556787104: b(7, 'b9b393', 'rib', 'S', shop('5a4a3c', 3.2), f=2, gs='S', w='square', wo=dict(bay=5, ww=1.2, wh=1.2, sill=1), o=dict(p=.5), t='efeee6', r=dict(k='gable', c='c8c9c0', sl=.12, ea=.1, seam=1), z=[dict(s='S', a=0, b=1, m='smooth', c='dcbf76')], x=[T('S', .5, 4, 5, .9, 'Pizza Pizza', W, 'c8591f')]),
556787102: b(3.6, 'b5b09c', 'vinyl', 'S', shop('ecebe2', 2.9), gs='SW', r=gab('2f5d48', .5, .5), x=[['awn', 'S', .05, .95, 3.2, '5c4038', 1.1, .8], ['awn', 'W', .05, .7, 3.2, '5c4038', 1.1, .8]]),
555585582: b(4.6, '3b3230', 'brick', 'N', dict(k='win', h=3.2, w='wide', c='2b2523', wo=dict(bay=5, ww=3, wh=1.8, sill=.8)), gs='NEW', par=.7, z=[dict(s='W', a=0, b=.5, c='c8581e', m='smooth')], x=[['awn', 'N', .1, .9, 3.4, 'c8581e', 1.1, .8], T('N', .25, 4.4, 5, .9, "HARVEY'S", 'e98a2c'), T('N', .75, 4.4, 6, .8, 'SWISS CHALET', W, 'a8242a')]),
556786960: h('6b352c', 'N', 'cape', f=1.5, m='brick', rc='3d3b3a', rs=1.15, attic=1, dorm=0, chim=1), 557058904: h('6e3a30', 'N', 'cape', f=1.5, m='brick', rc='3d3b3a', rs=1.1, attic=1, dorm='gable'),
557058905: h('5f3831', 'N', 'cape', f=1.5, m='brick', rc='38383a', rs=1, attic=1, dorm=0, porch='hood'), 557058906: h('c9ccca', 'N', 'gable', rs=.9),
557058908: h('8d9396', 'N', 'four', rc='4a4b4d', t=W, end=2, rs=.8, dorm='hip', porch='full', chim=1), 557058907: h('e6e5df', 'N', 'bung', f=1),
556787022: b(3.6, 'ecebe5', 'vinyl', 'N', None, w='punch', wo=dict(bay=3, ww=1.1, wh=1.5, sill=.8), p=.8, o=dict(p=.6), t='3b3d3f', r=gab('3b3d3f', .6), x=[['cupola', 0, 1.6, 'f0f0ec', '3b3d3f']]),
556787018: h('9fa7ad', 'N', 'gable', rc='4a4b4d', rs=1.05, attic=1, porch='hood'), 556787020: h('e9e8e2', 'N', 'bung', f=1),
295040062: b(5.2, '8b8e8f', 'smooth', 'N', shop('2f3234', 3.4), gs='NWE', par=.7, cop='5a5d5f', hv=8, o=dict(p=0), z=[dict(s='N', a=0, b=.3, m='brick', c='6e5443')], x=[['up', 'N', .36, 9, 2, 'rect', '5a5d5f'], ['up', 'N', .6, 12, 1.6, 'tri', '5a5d5f'], ['up', 'N', .88, 9, 2, 'rect', '5a5d5f'], T('N', .88, 5.8, 7.6, 1.2, 'CHAMPLAIN', 'e9e8e3'), T('N', .6, 4.6, 6, .8, 'Scrubs', W, '3a3d40')]),
295040023: b(4.8, '8a6a52', 'brick', 'S', shop('2b2d2f', 3.3), gs='SW', par=.5, cop='3a3d40', z=[dict(s='S', a=.66, b=.9, c='55585b', m='smooth', par=1.6), dict(s='S', a=.1, b=.3, c='55585b', m='smooth', par=1.6)], b=[[3.5, .9, .12, '4a4540', 'SW']]),
295040022: b(3.8, '4a3a31', 'board', 'S', None, o=dict(p=0), r=hip('4f4038', .45, 1), x=[['pavilion', 'S', .5, 6, 2.6, 2.7, '4f4038', 'open'], ['pan', 'S', .46, .54, 0, 2.3, '2b2422', .07], T('S', .8, 3, 6, .8, "Angie's", 'e85a8c', '241a1c')]),
295040021: b(4.4, '8a4232', 'brick', 'S', shop('3a2e2a', 3.1), gs='S', par=.6, cop='4a322a', b=[[3.3, 1, .15, '5e2e26', 'S']], x=[T('S', .2, 3.8, 5, .7, 'TAPIS', W, '2b2d2f'), T('S', .5, 3.8, 5, .7, 'SALON', W, '7a2430'), T('S', .8, 3.8, 5, .7, 'TATTOO', W, '2b2d2f')]),
556816651: b(8, 'b88a52', 'brick', 'S', dict(k='win', h=4, w='ribbon', m='block', mc='4a4c4f', c='23262a', wo=dict(bay=6, ww=5.2, wh=2.4, sill=.7)), f=2, gs='SWE', w='ribbon', wo=dict(bay=6, ww=5, wh=1.7, sill=.7), t='23262a', o=dict(p=.6), par=.5, cop='3a3d40', z=[dict(s='W', c='4a4c4f', m='block', p=.4), dict(s='S', a=0, b=.12, c='4a4c4f', m='block', w='none')], x=[T('S', .3, 7.4, 8, .8, 'CENTRE DE SANTÉ', '3a3d40'), T('W', .5, 5.2, 7, 1, 'Vidocteurs', W)]),
332802082: b(6.6, '8f9484', 'vinyl', 'S', dict(k='win', h=3.2, w='wide', m='brick', mc='7d6a58', c='efeee6', wo=dict(bay=4.4, ww=2.6, wh=1.7, sill=.7)), f=2, gs='A', w='punch', wo=dict(bay=4.4, ww=1.8, wh=1.4, sill=.8), o={}, t='efeee6', r=hip('4b4c4d', .42), x=[['gabs', 'S', 2, 5.5, 2, '4b4c4d', '8f9484'], ['gabs', 'E', 2, 6, 2.2, '4b4c4d', '8f9484'], T('S', .5, 3.5, 3.6, .8, 'UNI', W, '2458a8')]),
332802098: h('efeeea', 'S', 'gable', rc='3a3b3d', rs=1, attic=1, porch='hood', shut='23262a'),
332802119: b(7.6, 'cfc3a6', 'smooth', 'S', dict(k='win', h=3.6, w='wide', m='brick', mc='8f6a4c', c='efe9d8', wo=dict(bay=4.6, ww=2.4, wh=1.9, sill=.8)), f=2, gs='A', w='punch', wo=dict(bay=4.6, ww=1.5, wh=1.8, sill=.7), o={}, t='4a4038', r=hip('6f6250', .45, .7), x=[['gabs', 'S', 3, 7, 2.6, '6f6250', 'cfc3a6'], ['portal', 'S', .75, 4.6, 4.4, 2.2, 'cfc3a6', '8f6a4c', 2.6, 3], T('S', .25, 5.2, 4.4, 1, '299', '3a322c'), T('W', .5, 5.2, 5, .8, '299 CHAMPLAIN', '3a322c')]),
332802113: h('8b9080', 'N', 'cape', f=1.5, rc='4f5a4c', rs=.95, attic=1, porch='full'), 332802109: h('e2dfd3', 'N', 'bung', f=1),
556816585: b(4.6, '7a5240', 'brick', 'S', dict(k='glass', h=3.1, c='2b2d2f'), gs='SE', par=.7, cop='2b2d2f', z=[dict(s='S', a=.3, b=1, c='4a4d50', m='smooth')], x=[T('S', .62, 4.2, 8, 1, "Domino's", W), T('E', .3, 4.2, 5, .9, "Domino's", W, '4a4d50'), ['awn', 'E', .1, .5, 3.1, 'c42a3a', 1, .7]]),
332798625: h('efeee9', 'S', 'bung', f=1, rc='6f6e6b', shut='4a4b4d'),
332795939: b(7.6, '8a4836', 'brick', 'N', shop('2b2422', 3.4), f=2, gs='N', w='wide', wo=dict(bay=4.5, ww=2.2, wh=2, sill=.7), t='23262a', o=dict(p=.6), par=.6, cop='4a2e26', z=[dict(s='W', a=0, b=.3, c='2b2d2f', m='smooth', w='none')], x=[T('N', .5, 3.7, 3, .8, '312', W, '2b2d2f')]),
332795936: h('ddd3b8', 'N', 'cape', f=1.5, rc='55524e', rs=.95, attic=1, dorm='gable', porch='full'), 332795941: h('a9b0b0', 'N', 'cape', f=1.5, rc='5a5c5e', rs=.8, end=2, dorm='hip'), 332795933: h('ecebe6', 'N', 'bung', f=1, rc='4b4a49'),
332798596: b(4, '6e4f3e', 'brick', 'S', shop('4a3a30', 3), gs='S', r=gab('5a4a3e', .4), x=[['gabs', 'S', 3, 7, 2.4, '5a4a3e', 'cfc6b0'], T('S', .5, 3.5, 9, .8, 'Acadia Veterinary Hospital', W, '3a5a34')]),
332795946: b(6.2, '2f2d2c', 'board', 'N', dict(k='win', h=3.2, w='wide', c='b98a4a', wo=dict(bay=4, ww=2, wh=1.4, sill=1)), f=2, gs='NW', w='wide', wo=dict(bay=4, ww=1.8, wh=1.2, sill=.9), t='c9b48a', o=dict(p=.6), par=.4, cop='23262a', x=[['pavilion', 'W', .5, 9, 2.6, 2.8, '2f2d2c', 'open'], T('N', .5, 3.7, 5.4, .8, "MOM'S RESTAURANT", 'e6c62e', '2f2d2c')]),
332795951: h('b59a72', 'N', 'cape', f=1.5, rc='4b4a49', rs=.95, attic=1, dorm=0, porch='full'),
# --- Gauvin Road to the DQ corner
332798614: b(4.8, '6b3f30', 'brick', 'S', dict(k='glass', h=3.1, c='1f2224'), gs='SW', par=.7, cop='1f2224', b=[[3.1, .5, .12, '1f2224', 'SW']], x=[T('S', .45, 4.4, 8, .8, 'STARBUCKS COFFEE', W), T('W', .5, 4.4, 7, .8, 'STARBUCKS COFFEE', W)]),
332798617: h('e3e6da', 'S', 'cape', f=1, rc='a3b7a0', t='7f9a78', rs=.8, porch='full', attic=1, dorm=0), 332794026: h('eceae3', 'N', 'cape', f=1.5, rc='77756f', rs=1, attic=1, dorm=0, chim=1), 332794010: h('efeee9', 'N', 'cape', f=1.5, rc='4b4a49', rs=1.05, attic=1, porch='full'),
332794025: h('e3ddd2', 'N', 'bung', f=1, rc='8c2f34', rs=.5), 332794023: h('e8dcd4', 'N', 'cape', f=1.5, rc='8c2f34', rs=.9), 332794013: h('e3ddd2', 'N', 'bung', f=1),
332798603: h('8f938d', 'S', 'bung', f=1, m='stone', rc='3e4042', end=2, rs=.5), 332798630: h('d9d8d0', 'S', 'gable', rc='4b4a49', rs=.8), 332798620: h('e0d3a4', 'S', 'four', rc='4f4a48', end=2, rs=.6, porch='full'), 332798601: h('dcd5c2', 'S', 'split', rc='5e4236', shut='5e4236', rs=.6, dorm=0),
332795955: b(7.4, 'd6cfbf', 'vinyl', 'N', None, **{**two, 'r': hip('5a4a40', .4)}), 556816517: h('c9c2b0', 'N', 'gable', rc='55524e', rs=.6),
332802425: b(4.2, 'dfe1df', 'metal', 'S', shop('3a3d40', 2.8), gs='S', par=0, z=[dict(s='E', p=.3, w='square', wo=dict(bay=7, ww=1, wh=1, sill=1.6))], r=dict(k='gable', c='c9cbca', sl=.12, ea=.2, seam=1), b=[[3.3, .9, .3, '8c2a2e', 'S']]),
332794034: b(12.2, '4a4d53', 'vinyl', 'N', dict(k='win', h=3.2, w='wide', m='stone', mc='7d7468', c='2b2d2f', wo=dict(bay=3.4, ww=2, wh=1.8, sill=.7)), f=4, gs='A', w='slider', wo=dict(bay=3.4, ww=1.4, wh=1.5, sill=.8), t='f0f0ec', o={}, bb=3.4, r=hip('3f4144', .4, .6), z=[dict(s='N', a=.36, b=.64, m='stone', c='7d7468')], x=[['gabs', 'N', 1, 6.4, 2.6, '3f4144', '7d7468', 0, .3], ['can', 'N', .5, 4, 1.6, 3, .35, '2b2d2f', 2], T('N', .5, 3.9, 2.6, 1, '400', W)]),
556816521: h('e9e8e3', 'N', 'gable', rs=.8), 556816522: h('e6e4dc', 'N', 'gable', rc='6d3a36', rs=.7), 556816520: h('d9d5c6', 'N', 'cape', f=1.5, rs=.9), 556816518: h('e9e8e3', 'N', 'bung', f=1),
556816584: b(7.4, 'a08a62', 'brick', 'S', dict(k='win', h=3.6, w='wide', c='2b2622', wo=dict(bay=4.4, ww=2.2, wh=2, sill=.7)), f=2, gs='A', w='wide', wo=dict(bay=4.4, ww=2, wh=1.7, sill=.8), t='3a3330', o={}, r=hip('5b554c', .45, .5), b=[[7, .4, .15, 'd8cba6', 'A']], x=[['gabs', 'S', 2, 7, 2.6, '5b554c', 'd8cba6'], T('S', .4, 5.4, 3, 1, 'SFL', '2b3f8c')]),
556816583: b(4.8, 'd6c6a0', 'smooth', 'S', dict(k='win', h=4.1, w='punch', m='smooth', mc='d6c6a0', c='7a3a30', wo=dict(bay=2.6, ww=1.5, wh=1.7, sill=1.5)), gs='A', o={}, par=.6, cop='b9a884', z=[dict(s='S', a=.62, b=.78, g=dict(k='glass', c='a83a30'))], b=[[0, 1.2, .1, '8a4a38', 'A']], x=[['tower', 'SE', 5.5, .8, 'pyr', 2.4, 'b0382e', dict(m='smooth', c='d6c6a0', w='none', gm='smooth', gc='a83a30', cc='b0382e')]]),
556816536: h('efeee9', 'N', 'cape', f=1.5, rc='55524e', rs=.8), 556816535: h('ecebe6', 'N', 'gable', rc='a8343a', rs=.5), 556816534: h('f0efea', 'N', 'gable', rc='6a6c6e', rs=1.2, attic=1, xg=1, porch='full'),
556816533: h('dfe0dc', 'N', 'cape', f=1.5, rs=.9), 556816532: h('4a4846', 'N', 'cape', f=1.5, m='stone', rc='3a3b3d', rs=1.1, attic=1, porch='hood'), 556816531: h('cbd9de', 'N', 'gable', rc='5c5f62', rs=.9, attic=1, porch='hood'), 556816530: h('e6e5df', 'N', 'bung', f=1),
441817317: b(4, 'd3c4a2', 'smooth', 'S', shop('8a7a5c', 3), gs='SW', r=gab('5a3f34', .4, .5), b=[[3, .7, .25, '1f6b3a', 'SW']], x=[T('S', .4, 3.35, 6, .6, 'enterprise', W), T('W', .7, 3.35, 5, .6, 'enterprise', W)]),
556816529: b(5.2, '2e3033', 'metal', 'N', shop('b5a58c', 3.2), gs='N', par=.4, cop='23262a', o=dict(p=.1), x=[['up', 'N', .5, 14, 1.8, 'rect', '23262a']]),
556816582: b(4.6, '9aa3a6', 'metal', 'S', dict(k='win', h=3.2, w='wide', c='e9e9e4', wo=dict(bay=6, ww=2.4, wh=1.5, sill=.9)), gs='SW', o=dict(p=0), r=dict(k='gable', c='38475e', sl=.18, ea=.4, seam=1), z=[dict(s='E', a=0, b=.4, m='brick', c='8a6a52')], x=[T('S', .5, 3.8, 7, .8, 'MEUBLES', W, '24407a')]),
556816581: b(12, '87847d', 'stone', 'S', dict(k='win', h=3, w='slider', m='stone', mc='87847d', c='efeee9', wo=dict(bay=3.8, ww=1.5, wh=1.4, sill=.8)), f=4, gs='A', w='slider', wo=dict(bay=3.8, ww=1.5, wh=1.4, sill=.8), t='f0f0ec', o={}, bb=3.8, tp=dict(m='vinyl', c='6b7076'), r=hip('4c4e51', .35, .5), z=[dict(s='E', a=.35, b=.65, m='vinyl', c='55585c')], x=[['balc', 'S', 2, 0, 3, 'e6e6e2'], ['balc', 'W', 2, 0, 3, 'e6e6e2'], ['pavilion', 'E', .5, 4.4, 2.4, 3, '7d7468', 'open']]),
556816550: h('8d9194', 'N', 'gable', rc='55585a', rs=.7, porch='full'), 556816551: h('8d9396', 'N', 'cape', f=1.5, rc='5a5c5e', rs=.8, dorm='shed', porch='full'), 556816552: h('b0b3ae', 'N', 'bung', f=1, rc='5a5c5e'), 556816558: h('e6e5df', 'N', 'bung', f=1, rc='a8343a'), 556816564: h('efeee9', 'N', 'cape', f=1, rc='b0383c', rs=.7, attic=1, dorm=0),
332802428: h('efeeea', 'N', 'cape', f=1, rc='b4393c', rs=.75, attic=1, dorm=0, porch='hood'), 332802439: h('d9d2c0', 'N', 'gable', rc='6d3a36', rs=.6, shut='6d3a36', porch='full'), 556816579: h('d3cdbd', 'N', 'bung', f=1, rc='5a4a40', end=2),
332802434: b(3.4, '7c5a45', 'brick', 'N', shop('4a3830', 2.9), gs='NEW', r=dict(k='mans', h=1.8, c='5e4638', t='c9b48a', **{'in': 1}), x=[T('N', .3, 4.2, 5.4, .8, 'Mimziz Macaron', W, '7a2f5a'), T('W', .7, 4.2, 6, .8, 'PLACE DIEPPE', W, '8c2a2e')]),
# --- DQ to Industrial
295040058: b(4.8, 'd8cbaa', 'smooth', 'S', dict(k='glass', h=3, c='5a4a40'), gs='SW', par=.5, z=[dict(s='S', a=0, b=.62, c='a8322c', m='smooth')], x=[T('S', .3, 4.2, 5.4, 1, 'DQ Grill & Chill', W, 'a8262a'), T('W', .6, 4.2, 6, 1, 'DQ Grill & Chill', W, 'a8262a')]),
332802437: b(5.8, 'ded8c8', 'vinyl', 'N', None, **{**two, 'r': gab('6a6c6e', .4)}), 332802438: h('efeee9', 'N', 'gable', rc='5c5f62', rs=1.05, attic=1), 332802427: h('dfe5e8', 'N', 'cape', f=1.5, rc='5c6f82', rs=.9, dorm='gable'), 332802431: h('c9c8c0', 'N', 'bung', f=1), 332802430: h('dcdad2', 'N', 'bung', f=1),
332802436: h('5f6864', 'N', 'gable', rc='3f4246', rs=.45, dorm=0),
574151855: b(5.4, 'c99a52', 'vinyl', 'S', shop('efe6d0', 2.9), f=2, gs='S', w='punch', o=dict(p=.4), t='efe6d0', r=gab('4f4038', .5)), 574151856: h('d6c9a0', 'S', 'gable', rc='4f4a48', rs=.7), 574151857: h('e9e6dc', 'S', 'bung', f=1, rc='5a4a40'), 574151858: h('e6e4dc', 'S', 'bung', f=1), 574151859: h('b9b3a2', 'S', 'cape', f=1.5, rc='5a4a40', rs=.9), 574151862: h('f0efea', 'S', 'bung', f=1, rc='5b382e', shut='23262a', rs=.45, chim=1),
180004824: b(4.6, '6f372c', 'brick', 'N', dict(k='glass', h=3, c='2b2422'), gs='NEW', par=.6, cop='3a2a26', b=[[3.1, .6, .2, 'b0262c', 'NW']], x=[T('N', .5, 4.2, 6, .9, 'Tim Hortons', 'f0d9a4', '6f372c')]),
386209203: b(5, '7c8a98', 'metal', 'N', shop('2b2f33', 3.6), gs='NW', par=.6, cop='4a5561', o=dict(p=.15), hv=4, x=[T('N', .4, 4.5, 7, .8, 'AUTO', W, '4a5561')]),
386209196: b(6.4, 'c9bfa4', 'smooth', 'N', shop('2b2f33', 4.4), gs='NW', par=.6, cop='4a4d50', o=dict(p=.1), hv=5, x=[['portal', 'N', .35, 9, 8, 2, 'b8a47c', '8a7a5c', 5, 5], ['up', 'N', .35, 9, 2.4, 'tri', '8a7a5c']]),
386209181: b(4, '8b9094', 'vinyl', 'N', shop('2b2f33', 3), gs='NW', r=hip('45484c', .5, .8)),
672754455: h('e9e8e2', 'N', 'bung', f=1, rc='3b3c3e', end=2, rs=.5), 672755416: h('e6e3d8', 'N', 'bung', f=1, rc='3b3c3e', end=2, rs=.5, porch='part'),
386209205: b(6.8, '6d543a', 'brick', 'N', dict(k='win', h=3.3, w='wide', c='23211f', wo=dict(bay=3.8, ww=1.9, wh=1.9, sill=.7)), f=2, gs='A', w='wide', wo=dict(bay=3.8, ww=1.8, wh=1.8, sill=.7), t='23211f', o={}, r=hip('343537', .42, .9), x=[['gabs', 'N', 1, 7, 2.8, '343537', '4a3a2c'], ['pavilion', 'N', .5, 6, 2.4, 3, '4a3a2c', 'open']]),
386209206: b(6.6, '9c8262', 'brick', 'N', dict(k='win', h=3.2, w='wide', c='4a3a2c', wo=dict(bay=4, ww=2.2, wh=1.8, sill=.7)), f=2, gs='A', w='wide', wo=dict(bay=4, ww=2, wh=1.5, sill=.8), t='4a3a2c', o={}, tp=dict(m='smooth', c='b09a74'), r=hip('37383a', .42, .8)),
386209207: b(5.4, '6f8388', 'metal', 'S', dict(k='dock', h=3.6, c='c9cfd0'), gs='E', par=.4, o=dict(p=.1), cop='55656a'),
386209185: b(8.4, 'dedfdc', 'metal', 'S', shop('6a6e70', 3.6), gs='', par=.5, cop='b9bbb8', o=dict(p=0), hv=12, z=[dict(s='S', a=.35, b=.7, g=shop('5a5d60', 3.6))], x=[['pan', 'S', 0, 1, 4.4, 4.9, '8d9092', .1], T('S', .85, 6.6, 15, 2, 'BONTÉ', 'b3262a', 'ecece8'), ['can', 'S', .5, 30, 3, 3.8, .4, '8d9092', 0]]),
# --- Industrial to Collishaw: commercial north side, houses and small apartments south
386209174: b(5.6, 'b5b0a2', 'block', 'S', shop('3a3d40', 3.2), gs='SW', par=.5, hv=5, o=dict(p=.1), x=[T('S', .5, 4.6, 9, .9, 'Clinique · Clinic', W, '24407a')]),
672754944: h('8a9080', 'N', 'bung', f=1, rc='4a4b4c', rs=.5, xg=1), 672754605: h('8f9484', 'N', 'bung', f=1, rc='4a4b4c', rs=.5, end=2, porch='part'),
672752707: h('e8dfc6', 'N', 'gable', rc='6a6c6e', rs=.5, xg=1, porch='full'), 672754288: b(8.6, 'e8dfc6', 'vinyl', 'N', None, f=3, w='wide', wo=dict(bay=4, ww=2, wh=1.4, sill=.8), o=dict(p=.7), t='f3f2ea', r=gab('6a6c6e', .3)),
672753730: b(4, '70705f', 'vinyl', 'N', dict(k='win', h=3.4, w='wide', c='efeee6', wo=dict(bay=4, ww=2.2, wh=1.8, sill=.7)), gs='NW', o=dict(p=.5), w='punch', t='efeee6', r=gab('4a4b4c', .5), x=[['gabs', 'N', 2, 6, 2.6, '4a4b4c', '70705f'], ['gabs', 'W', 2, 6, 2.6, '4a4b4c', '70705f']]),
386209183: b(3.6, 'c9b998', 'vinyl', 'N', None, w='wide', wo=dict(bay=4, ww=1.8, wh=1.4, sill=.9), p=.8, o=dict(p=.6), t='efeee6', r=hip('55524e', .45)), 672754400: h('f0efea', 'N', 'gable', rc='4b4a49', rs=.9, attic=1, chim=1),
386209186: b(5.2, '8f8f8a', 'block', 'S', shop('3a3d40', 3.2), gs='S', par=.5, hv=4, o=dict(p=.1)), 386209167: b(6.6, 'a8aaa4', 'metal', 'S', dict(k='win', h=3.4, w='wide', c='3a3d40', p=.6, wo=dict(bay=7, ww=2.6, wh=1.5, sill=1)), gs='S', o=dict(p=.05), par=.5, hv=6, z=[dict(s='S', a=.4, b=.52, g=shop('3a3d40', 3.4))], x=[T('S', .46, 5.2, 9, .9, 'Spitfire Muay Thai', W, '2b2d2f')]),
672756246: h('e6e1d2', 'N', 'cape', f=1.5, rc='5a4a40', rs=.9), 386209193: h('9fb3c8', 'N', 'cape', f=1.5, rc='55606c', t=W, rs=1, dorm='gable', porch='full'), 672753113: h('d9d8d0', 'N', 'bung', f=1),
**{i: b(6, 'd3ccb4', 'rib', 'N', None, f=2, w='slider', wo=dict(bay=3.6, ww=1.5, wh=1.1, sill=1), p=.8, o=dict(p=.8), t='3a3733', r=gab('5d5853', .3), z=[dict(s='N', a=.2, b=.34, c='3a3733', w='none'), dict(s='N', a=.66, b=.8, c='3a3733', w='none')], x=[['pan', 'N', .46, .54, 0, 5.2, '3a3733', .1]]) for i in (386209208, 386209191)},
386209202: b(4, '8d8f8c', 'vinyl', 'N', shop('d9d6cc', 2.9), gs='N', r=gab('6a6b6c', .4), x=[['gabs', 'N', 1, 9, 3, '6a6b6c', '8d8f8c']]),
672752253: h('efeee9', 'N', 'cape', f=1.5, rc='7a2f2c', rs=.9, attic=1, porch='hood'), 672752105: h('ecebe5', 'N', 'bung', f=1, rc='6b6058', end=2, rs=.55, porch='full'), 672751978: h('efeeea', 'N', 'cape', f=1.5, rc='4b4c4e', rs=1.05, attic=1, chim=1), 672755226: h('c3ced3', 'N', 'cape', f=1, rc='5a5c5e', rs=.75, porch='part'),
672752442: h('dfd8c4', 'N', 'bung', f=1, rc='3f4043', rs=.6), 672756289: h('8a7a6c', 'N', 'bung', f=1, rc='5c463c', rs=.35), 386209204: b(3.2, 'a08d7a', 'vinyl', 'N', None, w='square', p=.8, o=dict(p=.6), t='efeee9', r=gab('5c463c', .35)),
386213849: b(5.4, '3f5566', 'metal', 'S', dict(k='win', h=3.4, w='wide', c='d9dcdc', wo=dict(bay=6.5, ww=2.6, wh=1.7, sill=.8), p=.6), gs='SW', o=dict(p=.1), r=dict(k='gable', c='6f7a80', sl=.14, ea=.3, seam=1), z=[dict(s='S', a=.45, b=.58, g=shop('d9dcdc', 3))]),
386213813: b(5, 'd0ba88', 'metal', 'S', dict(k='win', h=3.2, w='wide', c='6a3a2e', wo=dict(bay=5, ww=2, wh=1.4, sill=.9), p=.6), gs='S', r=dict(k='gable', c='8a3a30', sl=.3, ea=.5, seam=1)),
386213807: b(7.4, '8a3f34', 'brick', 'S', dict(k='win', h=3.6, w='ribbon', c='2b2d2f', wo=dict(bay=5, ww=4, wh=1.8, sill=.8)), f=2, gs='SEW', w='ribbon', wo=dict(bay=5, ww=4, wh=1.5, sill=.7), t='2b2d2f', o=dict(p=.6), par=.5, cop='3a3d40', b=[[3.4, .8, .15, '3a3d40', 'SW'], [6.8, .9, .2, '3a3d40', 'SW']]),
386213811: b(5.6, '7d8a8f', 'metal', 'S', dict(k='win', h=3.4, w='ribbon', c='3a3d40', m='brick', mc='7a6552', wo=dict(bay=6, ww=4.6, wh=1.6, sill=.9)), gs='SE', o=dict(p=.1), par=.5),
386213848: b(6.8, '8b8478', 'precast', 'S', dict(k='win', h=3.4, w='ribbon', c='2b2d2f', wo=dict(bay=6, ww=5, wh=1.6, sill=.9)), f=2, gs='SEW', w='ribbon', wo=dict(bay=6, ww=5, wh=1.4, sill=.8), o=dict(p=.5), par=.6),
672752428: h('d9d4c4', 'N', 'bung', f=1), 386209171: b(3.6, '8c9078', 'vinyl', 'N', dict(k='win', h=3.1, w='wide', c='efeee6', wo=dict(bay=4.4, ww=2.4, wh=1.6, sill=.8)), gs='NE', o=dict(p=.6), t='efeee6', r=hip('5e5c58', .5, .7)),
672751799: b(5.6, '8f9496', 'block', 'N', None, gs='', o=dict(p=0), par=.5, cop='4a4d50', hv=10, z=[dict(s='N', a=0, b=.62, m='rib', c='9da2a4'), dict(s='N', a=.28, b=.42, g=shop('17181a', 3.8)), dict(s='N', a=.62, b=1, c='2f3236', m='metal', g=shop('17181a', 3.6))], x=[['portal', 'N', .35, 9, 7.2, 1.4, '1b1c1e', None, 7, 5.4], ['pan', 'N', .08, .1, 0, 5.4, '1b1c1e', .5], ['pan', 'N', .18, .2, 0, 5.4, '1b1c1e', .5], ['pan', 'N', .52, .54, 0, 5.4, '1b1c1e', .5], T('N', .35, 6.4, 6, .9, 'MOTO', W), T('N', .8, 4.7, 9, .9, 'MOTORCYCLES · BOATS', W)]),
324261363: b(7, 'dcdcd6', 'metal', 'S', dict(k='dock', h=4, c='b9bcba'), gs='S', par=.4, hv=8, o=dict(p=0)),
672753292: b(9.6, '6e5540', 'board', 'N', dict(k='win', h=3.4, w='wide', c='2b2622', wo=dict(bay=4, ww=2.4, wh=1.9, sill=.7)), f=3, gs='A', w='wide', wo=dict(bay=4, ww=2, wh=1.5, sill=.8), t='2b2622', o={}, r=hip('38383a', .3, 1)),
672754175: h('5d7080', 'N', 'bung', f=1, rc='4a5054', rs=.5, win=2), 386209178: b(4, '7d929c', 'vinyl', 'N', shop('dfe4e4', 3), gs='NW', r=dict(k='hip', c='5f8f92', sl=.4, ea=.6, seam=1), x=[T('N', .5, 3.5, 7, .7, 'DermaEnvy Skincare', W, '3a5a62')]),
# --- Dieppe Boulevard to the airport
324250282: b(11, 'b9a685', 'precast', 'S', dict(k='win', h=3.7, w='ribbon', c='23343c', wo=dict(bay=6, ww=5.6, wh=1.8, sill=.9)), f=3, gs='A', w='ribbon', wo=dict(bay=6, ww=5.6, wh=1.8, sill=.9), t='23343c', o={}, par=.6, hv=12, x=[['glazed', 'S', .3, .7, .2, 11.4], ['glazed', 'E', .3, .55, .2, 11.4]]),
529284449: dict(only=1, canopy='2a3f94'), 529284225: b(4.8, '8a5a42', 'brick', 'S', shop('2a3f94', 3.3), gs='SW', par=.6, cop='2a3f94', b=[[3.5, .9, .2, '2a3f94', 'SW']], x=[T('S', .5, 4, 5, .7, 'Irving', W)]),
386370731: b(6.6, 'cfc48a', 'block', 'S', dict(k='win', h=3.3, w='slot', c='efeee9', wo=dict(bay=3.6, ww=1, wh=1.8, sill=.8)), f=2, gs='S', w='slot', wo=dict(bay=3.6, ww=1, wh=1.8, sill=.8), t='efeee9', o=dict(p=.4), par=.4, cop='6e5443', z=[dict(s='S', a=i/7, b=i/7+.06, m='brick', c='6e4a3a', w='none') for i in range(1, 7)], x=[T('E', .3, 5.4, 8, .9, "Money's Worth", 'f0d23a', '1f5a3a')]),
386370723: b(6, 'a49a80', 'vinyl', 'S', dict(k='win', h=3, w='punch', c='efeee6', wo=dict(bay=3.6, ww=1.3, wh=1.4, sill=.8)), f=2, gs='A', w='punch', wo=dict(bay=3.6, ww=1.3, wh=1.4, sill=.8), t='efeee6', o={}, r=gab('6b6a67', .4)),
386209179: b(7, 'd9c79a', 'smooth', 'N', shop('3a3d40', 3.5), f=2, gs='N', w='square', wo=dict(bay=4.4, ww=1.6, wh=1.5, sill=.8), t='3a3d40', o=dict(p=.4), par=.6, cop='8b8780', z=[dict(s='N', a=0, b=.2, c='c9966a'), dict(s='N', a=.2, b=.36, c='d8b04a'), dict(s='N', a=.52, b=.68, c='b0644a'), dict(s='N', a=.84, b=1, c='8d8a86')], x=[['awn', 'N', .02, .98, 3.5, '4a6a5a', 1, .6]]),
674009661: b(4, '2c5a9c', 'rib', 'S', dict(k='win', h=3.3, w='wide', c='e6c62e', wo=dict(bay=5, ww=2.4, wh=1.6, sill=.8)), gs='SE', o=dict(p=.2), t='e6c62e', r=gab('5a5c5e', .35), z=[dict(s='S', a=.38, b=.62, m='stone', c='8a7a62', g=shop('4a4038', 3))], x=[['gabs', 'S', 1, 5.4, 2.2, '5a5c5e', '8a7a62']]),
386370730: b(5.6, 'b3ab90', 'metal', 'S', dict(k='dock', h=3.8, c='e6e4dc'), gs='SW', o=dict(p=.1), r=dict(k='gable', c='a8a698', sl=.22, seam=1)),
386370733: b(6.6, 'd3d6d6', 'metal', 'S', shop('3a4a5a', 3.4), gs='S', o=dict(p=.05), par=.5, cop='8d9092', hv=5, x=[['pan', 'S', .3, .7, 3.8, 6.4, '3f5668', .1]]),
386370739: b(6.4, '7b8a92', 'metal', 'S', shop('3a3d40', 3.4), f=2, gs='S', w='ribbon', wo=dict(bay=6, ww=4, wh=1.3, sill=.9), o=dict(p=.2), par=.5, hv=5),
386209166: b(4.2, 'bfae8a', 'vinyl', 'N', dict(k='win', h=3.4, w='wide', c='efeee6', wo=dict(bay=4.4, ww=2, wh=1.6, sill=.8)), gs='NW', o=dict(p=.6), t='efeee6', r=gab('6b6258', .5), x=[['gabs', 'N', 3, 7, 3, '6b6258', 'bfae8a']]),
386209176: b(5, 'c3b390', 'vinyl', 'N', shop('efeee6', 3), gs='N', r=gab('6b6a67', .35), o=dict(p=.4), w='punch'),
386370724: b(3, '9aa39c', 'vinyl', 'S', None, w='square', r=gab('5a5c5e', .45)), 386370725: b(3, 'efeee9', 'vinyl', 'S', None, w='square', r=gab('5a5c5e', .45)),
386370727: b(5, 'e3e5e3', 'metal', 'S', dict(k='dock', h=3.6, c='b9bcba'), gs='SE', o=dict(p=0), par=.4, z=[dict(s='S', a=.6, b=1, c='4a4c4f', par=1.6, g=shop('23262a', 3)), dict(s='E', a=0, b=.4, c='4a4c4f', par=1.6, g=shop('23262a', 3))], x=[['awn', 'S', .66, .94, 3, 'c4352c', 1, .7], ['awn', 'E', .08, .32, 3, 'c4352c', 1, .7], T('S', .8, 5.2, 5.4, .9, 'CARSTAR', W), T('E', .2, 5.2, 5.4, .9, 'CARSTAR', W)]),
386209184: b(4.2, 'b5aa92', 'vinyl', 'N', shop('efeee6', 3), gs='NW', o=dict(p=.5), w='punch', t='efeee6', r=gab('5d5a55', .5), x=[['gabs', 'N', 3, 7, 3, '5d5a55', 'b5aa92'], T('N', .5, 3.5, 6, .7, 'Pharmacie', W, '2f7a3f')]),
386209175: b(3.6, 'b9ad92', 'vinyl', 'N', None, w='punch', p=.9, o=dict(p=.6), t='efeee6', r=gab('5d5a55', .45)),
674009667: h('f0efea', 'N', 'gable', rc='77756f', rs=.35, win=1, dorm=0), 674009664: h('ecebe6', 'N', 'cape', f=1.5, rc='4a6a9c', rs=.9, attic=1), 674009670: h('efeee9', 'N', 'bung', f=1, rc='6d3a36', rs=.55), 672754495: h('d3cfc2', 'N', 'bung', f=1), 672754602: h('c9c8c0', 'N', 'bung', f=1),
672754399: h('ecebe6', 'N', 'cape', f=1.5, rc='4b4a49', rs=.8), 672754013: h('5e4f43', 'N', 'cape', f=1.5, rc='46403c', rs=1.15, attic=1, dorm=0, chim=1), 672754985: h('efeee9', 'N', 'split', rc='37383a', rs=.6, brickf=''), 672752195: h('7a2c2c', 'N', 'cape', f=1.5, rc='4b4a49', rs=1, attic=1, dorm=0, gar=5.6),
672753054: h('5f2a26', 'N', 'cape', f=1.5, m='brick', rc='37383a', rs=1.05, attic=1, dorm=0, win=2), 672779815: h('e6dfc2', 'N', 'cape', f=1.5, rc='5a5c5e', rs=1, attic=1), 672779625: h('eceae4', 'N', 'cape', f=1.5, rc='c9cac8', rs=.95, attic=1, chim=1), 672779911: h('f0efea', 'N', 'bung', f=1, rc='37383a', rs=.45), 672779673: h('efeee9', 'N', 'bung', f=1, rc='37383a', rs=.5, end=2),
672779770: b(4, 'f0f0ec', 'vinyl', 'N', dict(k='win', h=3, w='wide', c='4a4d50', wo=dict(bay=5, ww=2.4, wh=1.5, sill=.8)), gs='N', par=.4), 672779455: h('a3adb4', 'N', 'cape', f=1.5, rc='45525e', t=W, rs=1.05, attic=1, xg=1), 672779833: h('a9b0b3', 'N', 'cape', f=1.5, rc='4f565c', rs=.95, attic=1),
672779739: b(8.4, '8f9598', 'vinyl', 'N', None, f=3, w='slider', wo=dict(bay=3.4, ww=1.4, wh=1.3, sill=.9), t=W, o={}, r=hip('4c4e51', .4, .5), x=[['gabs', 'N', 1, 5, 2, '4c4e51', '8f9598']]),
672779787: b(4, 'efefeb', 'smooth', 'N', shop('2a3f94', 3), gs='NE', par=.5, x=[T('N', .5, 3.5, 5, .7, 'Irving', W, '2a3f94')]), 1577293893: b(4, 'efeee9', 'vinyl', 'N', None, w='punch', p=.8, o=dict(p=.7), r=gab('4a4b4d', .5)), 672779378: h('f0efea', 'N', 'four', rc='4b4a49', end=2, rs=.6, porch='hood', chim=1, dorm=0),
})
AREA = [dict(name='Champlain Street, houses', box=[1850, -1760, 4960, -640], side=[['eceae4', 50], ['d9d3c2', 18], ['9aa1a4', 12], ['8b8f82', 8], ['b9c3c8', 6], ['6e3a30', 6]], roof=[['4b4a49', 6], ['5a4a40', 3], ['8c2f34', 1]], sty=[['cape', 45], ['bung', 35], ['gable', 20]], gar=.05, end=[[1, 3], [2, 1]], pitch=[.5, 1.0], trim='f1f0eb'),
 dict(name='Champlain Street, airport side', box=[6360, -1800, 7583, -1560], side=[['efeee9', 55], ['d3cfc2', 15], ['a3adb4', 15], ['7a2c2c', 8], ['5e4f43', 7]], roof=[['3b3c3e', 6], ['77756f', 3], ['6d3a36', 1]], sty=[['bung', 45], ['cape', 45], ['gable', 10]], gar=.25, end=[[1, 3], [2, 1]], pitch=[.45, 1.0], trim='f1f0eb')]
for v in HAND.values():
    if v.get('only') and v.get('x'): v['sg'] = v.get('sg', []) # names set by hand
def sign(x, d, w, H, panels, posts=2, pc='5a5d60', **k):
    X, Z, y = at(x, d); y0, pn = H, []
    for hh, c, *l in panels: pn.append([round(y0-hh, 2), round(y0, 2), c, [list(q) for q in l]]); y0 -= hh+.1
    OBJECTS.append(dict(k='mast', x=round(X, 2), z=round(Z, 2), yaw=round(y, 1), w=w, h=H, posts=posts, pc=pc, pn=pn, **k))
one = lambda t, fg=W, f='sans', s=.5: [t, fg, .5, s, f]
sign(1434, 12.4, 3.2, 5.4, [[1.8, 'b3262a', one('USED CARS', W, 'black', .3)]], pc='c9cbca')
sign(1526, 12.4, 2.6, 6.4, [[2.2, K, ['Pita Pit', 'a8c84a', .62, .3, 'sans']], [1.2, 'efeee9']], pc=K)
sign(1650, -12.6, 3.2, 7, [[2.4, 'f0cf2e', ['MR.', '1f3f94', .72, .34, 'black'], ['LUBE', '1f3f94', .3, .34, 'black']], [.9, W]], pc=K)
sign(1727, -12.8, 2.8, 8.6, [[2, W, one('Esso', '2458a8', 'sans', .5)], [1.2, '1f3f94'], [1.2, '2458a8'], [1.2, '2458a8'], [1.4, W, one("go!", 'b3262a', 'black', .6)]], pc='c9cbca')
sign(1702, 12.4, 2.6, 7, [[1.8, W, one('IRVING', '2a3f94', 'black', .36)], [2.4, '2a3f94'], [1.2, W, one('Circle K', 'b3262a', 'sans', .4)]], pc='c9cbca')
sign(1757, -13, 4.6, 9.4, [[1.3, 'b3262a', one("McDonald's", W, 'sans', .56)], [.8, 'b3262a'], [.8, 'b3262a']], posts=1, pc='b3262a')
sign(1783, -12.4, 3.4, 7, [[2.2, '4a94c8', ['Vogue', W, .7, .34, 'serif'], ['Optical', W, .32, .34, 'serif']]], posts=1, pc='dcdcd8')
sign(1829, -11.6, 3.2, 6.6, [[1.4, '2f8f92', one('OUVERT · OPEN', W, 'read', .34)], [1.3, '7a2430', one('Spice', W, 'script', .6)], [1, K]], pc='3a3733')
sign(1817, 12.6, 3, 7.2, [[2.6, 'b0282e', ['SWISS', W, .7, .28, 'serif'], ['CHALET', W, .4, .28, 'serif']], [1, K, one("7:31", 'e23a2a', 'led', .6)], [1.3, W, one("HARVEY'S", 'c8581e', 'black', .4)]], pc='8d9092')
sign(1902, -11, 2.8, 6.8, [[2, 'c43a22', one('Pizza Delight', 'f6d27a', 'serif', .3)], [1.6, W]], posts=1, pc=K, slab=K)
sign(1984, 11.2, 2.6, 6, [[1, '2f3a30', one('114', W, 'sans', .6)], [2.4, '2f3a30', ['dentaire', '9ac24a', .7, .2, 'sans'], ['Dental', W, .44, .3, 'sans']]], posts=2, pc='c9cbca')
sign(2004, -12, 3.4, 7.4, [[1.8, '2458a8', one('Jean Coutu', W, 'sans', .34)], [1.4, W, one('PHARMACIE', 'b3262a', 'sans', .36)]], posts=1, pc='c9cbca')
sign(2020, 11.6, 3.4, 8, [[1.2, 'ecebe6', one('CHAMPLAIN', '2b2d2f', 'sans', .5)], [.9, W], [.9, W], [.9, W], [.9, W]], pc='b5b8b8')
sign(2104, -12.8, 3, 7.4, [[2, '1f3f94', one('Ultramar', 'e9b82e', 'sans', .3)], [2, '1f3f94'], [1.2, 'c8581e']], pc='1f3f94')
sign(2284, -11.4, 2.8, 6.4, [[1, K, one('TATOUAGE · TATTOO', W, 'serif', .3)], [1.2, '3a3d40'], [1, '3f9a4a'], [.9, W]], pc=K)
sign(2389, -10.8, 2.6, 5, [[1.2, '8a9a98', one('RBC · Vidocteurs', W, 'sans', .3)], [1, W], [1, W]], pc='7d8283')
sign(2496, -11.2, 2.6, 7, [[1.8, W, one('UNI', '1f3f94', 'sans', .6)], [1.4, '2458a8', one('10:42', W, 'led', .5)]], pc=K)
sign(2714, -11, 2.8, 6.2, [[1, '9a7a50', one('ACADIA', W, 'serif', .5)], [1, W, one('Veterinary', '7a2430', 'serif', .4)], [.9, W], [.9, 'd8a23a']], pc='e9e6dc')
sign(2746, -11.4, 5, 7.6, [[2.4, 'dfe3e6', ['Affichage', '2b2d2f', .5, .3, 'black']]], posts=2, pc='3a3d40')
sign(2755, 10.6, 2.6, 6, [[3, 'e6c62e', ["MOM'S", 'b3262a', .76, .26, 'black'], ['RESTAURANT', '1f5a2a', .44, .2, 'sans']]], posts=1, pc=K)
sign(2856, -13, 2.4, 6.6, [[2.2, '1f5a42', one('Starbucks', W, 'sans', .24)], [.8, K]], posts=1, pc=K)
sign(3014, -13, 5.4, 5.4, [[2.8, 'dfe3e6']], pc=K)
sign(3077, 10.8, 3, 5.4, [[3.2, 'ecebe6']], pc=K)
sign(3168, -11, 2.6, 6, [[.8, K, one('enterprise', '3fae5a', 'sans', .5)], [2.4, '3a3d40'], [1.2, 'e9c94a']], pc=K)
sign(3284, -11.4, 2.6, 5.6, [[1.8, '24489a', one('Meubles', 'e9d44a', 'script', .4)], [1.8, K]], pc='24489a')
sign(3411, 11, 3, 7.2, [[1, W, one('DIEPPE', '2b2d2f', 'black', .5)], [1.4, '7a2f5a', one('Mimziz', W, 'script', .5)], [1.2, 'd8b23a'], [1.2, 'a8262a']], pc='c9b48a')
sign(3455, -11, 3, 8.4, [[1.7, 'b3262a', one('DQ', W, 'sans', .7)], [1.1, '4a2e26', one('Grill & Chill', 'e9b82e', 'black', .4)], [1.8, K, one('2 BURGERS', W, 'read', .22)]], posts=1, pc=K)
sign(3654, 11.4, 2.8, 7.6, [[1.4, 'b0262c', one('Tim Hortons', W, 'script', .4)], [1.4, 'e9c02c', one('DRIVE-THRU', K, 'sans', .3)]], posts=1, pc='e9c02c')
sign(3741, 11.4, 2.6, 7.6, [[1.8, '17181a', one('AUTO', W, 'sans', .4)]], pc='8d9092'); sign(3800, 12, 2.6, 6.4, [[5.4, '2a62a8', ['DEPPE', W, .8, .13, 'sans']]], pc='2a62a8', slab='2a62a8')
sign(3722, -13, 5, 7.6, [[2.4, 'dfe3e6']], pc='3a3d40'); sign(4560, -12, 5, 6.6, [[2.4, 'c85a3a']], pc='3a3d40'); sign(4696, -13, 2.4, 4.6, [[2.2, '2a62a8', one('655', W, 'sans', .4)]], pc='c9cbca')
sign(4334, 11.4, 2.4, 5, [[2, 'e6c62e', one('DÉPANNEUR', '1f5a2a', 'black', .22)]], pc=K)
sign(4966, 11.4, 2.8, 7, [[2.4, 'e6b42e', ['PIZZA', 'b3262a', .7, .34, 'black'], ['GRILL', 'b3262a', .32, .34, 'black']], [2, W]], pc='c8581e')
sign(5078, 11.4, 2.6, 7, [[2.6, 'ecefef', one('BMW', '2a62a8', 'sans', .4)], [2.2, W]], pc='c9cbca'); sign(5199, 11.4, 2.4, 6, [[.8, 'c8783a'], [.8, W], [.8, W], [.8, 'b3262a'], [.8, W]], pc='5a4a3c')
sign(5690, -12.4, 3, 6.2, [[1.8, '1f5a3a', ["MONEY'S", 'f0d23a', .7, .34, 'black'], ['WORTH', 'f0d23a', .28, .34, 'black']], [1.4, 'e6c62e'], [1, W]], pc='1f5a3a'); sign(5814, -12.4, 3, 7, [[1.6, '1f3f94', one('AUTO PARTS', 'e9c94a', 'black', .3)], [1.8, W], [.9, W]], pc='1f3f94')
sign(5655, 11.6, 2.6, 5, [[2.4, '2a4a9c', one('PLAZA', W, 'black', .3)]], pc='c9cbca'); sign(6096, 11.4, 3, 6, [[1.4, '4a9a3f', one('Pharmacie', W, 'sans', .4)], [1, K], [1, '4a9a3f']], pc='c9cbca')
sign(7363, 11.4, 3, 7, [[1.6, W, one('IRVING', '2a3f94', 'black', .4)], [1.6, 'b0262c'], [1.6, '2a3f94']], pc='c9cbca')
# green guide signs before the airport, and the stone wall in front of the brown brick offices at Industrial Street
sign(6244, -10.8, 2.2, 5, [[1.7, '1f6b45', ['Aéroport', W, .68, .26, 'sans'], ['Airport', W, .3, .26, 'sans']]], pc='8f9496'); sign(6022, 11, 2.4, 5, [[1.4, '1f6b45', one('Dieppe', W, 'sans', .36)]], posts=1, pc='8f9496')
def wall(x0, x1, d, h_, c, m, n):
    for k in range(n): X, Z, y = at(x0+(x1-x0)*(k+.5)/n, d); OBJECTS.append(dict(k='box', x=round(X, 2), z=round(Z, 2), yaw=round(y, 1), hl=.25, hw=round((x1-x0)/n*.53, 2), y=-.3, h=round(h_+.3, 2), c=c, m=m))
wall(3922, 3955, 10.2, 1.1, '77746e', 'block', 5)
