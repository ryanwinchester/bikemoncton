"""Hand readings of docs/survey/mapleton.json. Houses: h(colour, front, style, ...); other buildings: b(height, colour, material, front, ground floor, ...). at(z, d) = the frame of src/core/mapleton.js, d > 0 = east side."""
import glob, json, math, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
_v = [float(q) for q in re.search(r'const P = \[([^\]]+)\]', open(ROOT+'/src/core/mapleton.js').read()).group(1).split(',')]; P = list(zip(_v[::2], _v[1::2]))
def at(z, d):
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        if bz <= z <= az: l = math.hypot(bx-ax, bz-az); ux, uz = (bx-ax)/l, (bz-az)/l; k = (z-az)/(bz-az); return ax+(bx-ax)*k-uz*d, z+ux*d, math.degrees(math.atan2(ux, -uz)) % 360
W, K = 'f0f0ec', '1c1d1f'
def h(c, front, sty='bung', f=1, m='vinyl', rc='3f4043', t='f3f2ee', porch='stoop', **k): return {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, front=front, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
def b(H, c, m, front, g=None, **k): return {**dict(only=1, f=1, H=H, m=m, c=c, front=front, g=g, gs='F', o=dict(p=.12), w='none', sg=[]), **k}
def shop(c, h, **k): return dict(k='shop', c=c, h=h, **k)
def T(s, f, y, w, h, t, fg=W, bg=None, d=.1): return ['txt', s, f, y, w, h, t, '#'+fg, bg and '#'+bg, d]
gab = lambda c, sl=.4, ea=.5, **k: dict(k='gable', c=c, sl=sl, ea=ea, **k)
hip = lambda c, sl=.4, ea=.7, **k: dict(k='hip', c=c, sl=sl, ea=ea, **k)
LANDMARK = {323720979: '585', 96775072: "Montana's", 441779660: 'Hampton Inn', 175822477: '500', 341434520: "Moxie's", 341440094: 'Sleep Country', 673971345: '30 Wyse', 71270405: '555'}
HAND = {
# ---- west side from Mountain Road
96667398: b(5.4, '7c3f31', 'brick', 'E', dict(k='win', h=3.6, w='wide', c='24453f', wo=dict(bay=5, ww=2.4, wh=1.8, sill=.9)), gs='EN', par=.6, cop='3a3d40', hv=4, b=[[3.9, .5, .08, '24453f', 'ENS']], x=[['tower', 'SE', 5.6, 1.5, 'pyr', 2.6, '3f7a68', dict(m='smooth', c='24453f', w='none', gm='brick', gc='7c3f31', cc='c9c0a8')], T('E', .5, 4.7, 7, .9, "ROSSANO'S", W), T('S', .3, 4.7, 6, .9, "ROSSANO'S", W)]),
96667399: b(8.2, 'b3a68c', 'smooth', 'E', None, gs='', par=.7, cop='8d8270', hv=8, z=[dict(s='N', a=.25, b=1, g=shop('3a3d40', 3.6))], b=[[-.4, 1, .06, '8d8270', 'A']], x=[['pan', 'E', .1, .9, 5.7, 6.9, 'c3b79e', .05], T('E', .5, 3.4, 5.4, 2.7, 'HOME HEALTH CARE', W, '3f86b8', .12), T('E', .8, 6.7, 6.5, 1.5, 'LAWTONS DRUGS', 'b3262a', W, .14), T('N', .6, 5.6, 9, 1.4, 'LAWTONS DRUGS', 'b3262a', W, .14), T('S', .3, 3.6, 4.6, 2.2, 'HOME HEALTH CARE', W, '3f86b8', .12), *[['glazed', 'E', a, a+.06, 5.7, 6.9] for a in (.08, .2, .32, .44)]]),
121481477: b(4, 'cfc3a8', 'smooth', 'E', shop('27407a', 3.1), gs='EN', par=.5, cop='27407a', b=[[3.1, 1, .12, '27407a', 'EN']], x=[T('E', .5, 3.6, 7, .7, 'CONVENIENCE', W)]),
# ---- east side: small houses, many with a shop sign
121476850: h('e6d8ae', 'W', rc='3c3d40', rs=.5, end=2, chim=1), 121476856: h('6f5648', 'W', 'cape', f=1.5, rc='7d8583', rs=1, attic=1, dorm=0, porch='full', t='e8e4da'), 121476843: h('ece7d3', 'W', 'cape', f=1.5, rc='35373a', rs=1.25, attic=1, dorm=0, porch='hood'),
121476835: h('efeee9', 'W', 'gable', f=2, rc='35373a', rs=.9, attic=1, porch='full'), 121476836: h('e9e2c4', 'W', 'gable', f=2, rc='4a3a36', rs=1, attic=1, porch='stoop', t='8a7a4c'), 121476844: h('d9d6cc', 'W', 'cape', f=1.5, rc='4b4a49', rs=.9, attic=1, dorm=0), 121476846: h('a9b2c0', 'W', 'cape', f=1.5, rc='5f6664', rs=1, attic=1, dorm=0, porch='hood', chim=1),
121476840: b(8.6, 'a99c82', 'brick', 'W', dict(k='win', h=2.7, w='slider', c='efeee9', wo=dict(bay=4, ww=2.2, wh=1.1, sill=.7)), f=3, gs='A', w='slider', wo=dict(bay=4, ww=2.1, wh=1.25, sill=.9), t='efeee9', o=dict(p=.45), r=hip('5a4336', .3, .7), z=[dict(s='S', a=.4, b=.62, c='7a5232')], bb=4, x=[['balc', 'W', 2, 0, 3, '6b6055'], ['pan', 'W', .42, .58, 0, 8.4, '7a5232', .06]]),
121476837: h('bcc5c6', 'W', 'cape', f=1.5, rc='54443b', rs=1, attic=1, dorm=0, porch='full'), 121476852: h('a3937c', 'W', rc='5a463c', rs=.55, chim=1, t=W, brickf=''), 121476841: h('e6ddbb', 'W', rc='4b4c4e', rs=.45), 121476847: h('8fa3b5', 'W', rc='4a4c4f', rs=.5, chim=1), 121476842: h('c3c8c6', 'W', rc='4a4c4f', rs=.45),
121476849: h('b3a996', 'W', rc='3f4043', rs=.5, chim=1), 121476845: h('cfccbf', 'W', rc='4a4b4d', rs=.45, shut='4a4038'), 121476838: h('6d8094', 'W', rc='55585a', rs=.5, chim=1), 121476853: h('c9d8c9', 'W', rc='35373a', rs=.45, chim=1, porch='part'), 121476839: h('e6ddb8', 'W', rc='3a3b3d', rs=.45, chim=1, shut='5e3a30'),
121476848: h('ebeae5', 'W', rc='35373a', rs=.42, chim=1, porch='part', shut='26282b'), 121476854: h('ebe9e2', 'W', rc='3a3b3d', rs=.45),
121476833: b(3.7, 'a8845c', 'smooth', 'W', None, w='slot', wo=dict(bay=5, ww=1.1, wh=2, sill=.9, glass=90), t='3f2f28', gs='', o=dict(p=1), r=hip('5b4a40', .34, 1.1), b=[[-.4, 1.8, .06, '7a3f30', 'A'], [1.4, .14, .1, '5a2f26', 'A']], x=[['cupola', .3, 4.6, 'a8845c', '5b4a40'], ['can', 'W', .55, 5, 2.6, 2.7, .3, '5b4a40', 2, '5a2f26']]),
121476855: b(3.3, '8096a6', 'vinyl', 'W', dict(k='win', h=2.9, w='wide', c=W, wo=dict(bay=4.5, ww=2.2, wh=1.4, sill=.9)), gs='SW', t=W, r=gab('9a3230', .42, .6), x=[T('S', .3, 2.7, 4, .6, 'QUICK MART', W, 'b3262a'), T('W', .5, 2.7, 4, .6, 'QUICK MART', W, 'b3262a')]),
673972165: dict(only=1, sg=[], canopy='e6b012'),
121476834: b(4.2, '5b4f48', 'brick', 'W', dict(k='dock', h=3.3, c='d9d9d4'), gs='W', r=gab('2f5f86', .4, .5, seam=1), t='e6c12c', b=[[3.4, .85, .14, 'e6c12c', 'A']], x=[T('W', .5, 3.85, 10, .7, 'CAR WASH', '24367a')]), 673972991: b(4.4, 'e6c12c', 'smooth', 'W', shop('24367a', 3), gs='WS', r=gab('2f5f86', .6, .4, seam=1)),
673971551: b(3.4, 'a8977c', 'smooth', 'W', dict(k='win', h=3, w='wide', c=W, wo=dict(bay=3.4, ww=1.6, wh=1.4, sill=.9)), gs='A', t=W, r=hip('b8443c', .5, 1, seam=1), hv=0, b=[[-.4, 1, .06, '6e4a38', 'A']], x=[['pan', 'W', .02, .98, 2.7, 3.2, 'b3322c', .12], T('S', .5, 2.95, 6, .5, "SKIPPER JACK'S", W, 'b3322c', .16)]),
# ---- Plaza Boulevard
121475904: dict(only=1, sg=[], canopy='c4262c'), 121475906: b(5, '6e4636', 'brick', 'E', dict(k='glass', h=3.2, c='4a2a20'), gs='NES', par=.7, cop='4a2a20', b=[[3.4, 1, .12, 'c9b48a', 'A']], x=[T('E', .5, 3.95, 7, .9, 'TIM HORTONS', 'a8222c'), T('N', .5, 3.95, 6, .9, 'TIM HORTONS', 'a8222c')]),
96774828: b(8.4, 'a9adae', 'rib', 'W', shop('3a3d40', 3.8), gs='S', par=.5, cop='3a3d40', hv=8, b=[[-.5, 4, .1, '55585c', 'ENW']], x=[T('E', .5, 6.3, 9, 2.4, 'VALUE VILLAGE', W, 'a3243a', .14), T('E', .25, 3.2, 7, 1.3, 'DONATE HERE', W, '5f8a3a', .16), T('N', .5, 6.3, 9, 2.4, 'VALUE VILLAGE', W, 'a3243a', .14), ['portal', 'S', .5, 13, 9.6, 1.4, 'a3243a', None, 8, 4], T('S', .5, 6.8, 10, 1.5, 'VALUE VILLAGE', W, None, 1.46)]),
96774827: b(8, 'c3c1ba', 'metal', 'W', None, gs='', par=.4, cop='3a3d40', hv=6, b=[[-.5, 2.2, .08, '6a6c6e', 'A']], x=[T('E', .5, 5.6, 16, 2, "RITCHIE'S FLOORING", W, '2f4a78', .14), ['portal', 'W', .5, 12, 8.8, 1.4, '2f4a78', None, 7, 4], T('W', .5, 6.8, 10, 1.3, "RITCHIE'S", W, None, 1.46)]),
96772847: b(8, 'b9b0a0', 'smooth', 'E', None, gs='', par=.6, cop='8d8778', hv=24, x=[['portal', 'E', .25, 18, 10, 1.4, '1f5fae', None, 9, 4.4], ['portal', 'E', .75, 18, 10, 1.4, '1f5fae', None, 9, 4.4], T('E', .5, 5.8, 18, 2.8, 'WALMART', W, '1f5fae', .3), ['pan', 'A', 0, 1, -.4, 1.2, '8d8778', .06]]),
96775073: b(8.2, 'd9d6cc', 'precast', 'E', None, gs='', par=.5, cop='ff7a14', rf='b9b6ae', hv=16, b=[[7.6, .5, .1, 'ff7a14', 'A']], x=[['portal', '', [-3606, -3072], 20, 10.6, 3, 'ff7a14', 'd9d6cc', 11, 4.6], T('', [-3606, -3072], 7.6, 16, 2, 'THE HOME DEPOT', W, None, 3.06), *[['pan', 'W', a, a+.05, 0, 3.9, '9a9c9a', .08] for a in (.3, .62)], *[['pan', 'W', a, a+.006, 0, 7.6, 'c9c6bc', .12] for a in (.1, .2, .4, .5, .7, .8, .9)]]),
121475908: b(4.6, 'd9d6cd', 'smooth', 'E', shop('b3262a', 3.3), gs='E', par=.6, cop='b3262a', b=[[3.4, 1.1, .14, 'b3262a', 'E']], x=[T('E', .5, 3.95, 7, .8, 'CONVENIENCE STORE', W)]), 121475902: b(4.4, 'd9d6cd', 'block', 'S', dict(k='dock', h=3.3, c='d9d9d4'), gs='S', par=.5, cop='b3262a'),
# ---- north of Wheeler Boulevard
96778171: b(10, 'dfe0dd', 'rib', 'S', None, gs='', par=.4, cop='c9cac7', rf='c9c8c3', hv=22, b=[[7.5, .5, .06, 'b9383a', 'A'], [-.5, 1.1, .08, 'b5b6b3', 'A']], x=[['portal', '', [-3918, -3319], 17, 11.4, 2.6, 'dfe0dd', 'c2602a', 11, 5.2], T('', [-3918, -3319], 8.4, 12, 2.1, 'U-HAUL', '26282b', None, 2.66), T('E', .88, 8.9, 13, 2, 'U-HAUL', '26282b', None, .1), T('N', .2, 8.9, 13, 2, 'U-HAUL', '26282b', None, .1), *[['pan', 'E', a, a+.012, 0, 2.3, '55585c', .1] for a in (.3, .52, .8)]]),
321709656: b(6.4, '8b8e8e', 'smooth', 'E', shop('2b2d2f', 4), gs='E', par=.6, cop='4a4c4e', hv=10, b=[[-.4, .9, .06, '6a6c6c', 'A']], x=[*[['pan', 'W', a, a+.09, .5, 6.4, 'bca77e', .05] for a in (.1, .4, .7)], ['up', 'E', .2, 14, 1.8, 'rect', '4a4c4e'], ['up', 'E', .75, 14, 1.8, 'rect', '4a4c4e'], T('E', .2, 6.4, 11, 1.5, 'GOLF TOWN', W, '26282b', .14), T('E', .5, 5.3, 9, 1.1, 'OCEAN TRAIL', '26282b'), T('E', .75, 6.4, 11, 1.5, "CLEVE'S", W, '24489a', .14)]),
863217560: b(5.6, '3a3d40', 'smooth', 'W', dict(k='glass', h=3.6, c='26282b'), gs='WS', par=.6, cop='26282b', x=[T('W', .5, 4.7, 9, 1, 'CANNABIS NB', W), T('S', .5, 4.7, 9, 1, 'CANNABIS NB', W)]),
341418537: b(6, 'c9c3b4', 'smooth', 'N', shop('2b2d2f', 4), gs='NW', par=.7, cop='3a3d40', hv=5, x=[T('N', .2, 5.2, 7, 1.2, 'CAA', W, '24489a', .12), T('N', .8, 5.2, 8, 1.1, 'LINDT', 'd9b25a', '2b2d2f', .12)]),
175822498: b(6.4, 'c3b89e', 'smooth', 'N', shop('2b2d2f', 4), gs='N', par=.7, cop='3a3d40', hv=10, x=[['up', 'N', .12, 16, 1.8, 'rect', '3a3d40'], ['up', 'N', .5, 18, 1.8, 'rect', '3a3d40'], ['up', 'N', .88, 16, 1.8, 'rect', '3a3d40'], T('N', .12, 6.6, 12, 1.2, 'UNDER ARMOUR', W, '26282b', .14), T('N', .5, 6.6, 12, 1.2, 'BANANA REPUBLIC', '26282b'), T('N', .88, 6.6, 9, 1.2, "CARTER'S", '3f7ab0')]),
341430795: b(7.6, 'b9ad94', 'smooth', 'S', shop('2b2d2f', 4.2), gs='S', par=.7, cop='3a3d40', hv=20, x=[*[['up', 'S', f, 20, 2, 'rect', '3a3d40'] for f in (.1, .3, .5, .7, .9)], *[T('S', f, 7.5, 13, 1.5, s, W, c, .14) for f, s, c in ((.1, 'MEC', '2f6b45'), (.3, 'ASHLEY', '3a3d40'), (.5, 'PARTY CITY', 'b3262a'), (.7, 'DSW', '1c1d1f'), (.9, 'PETSMART', '24489a'))]]),
96778170: b(8, 'bdb5a4', 'smooth', 'S', None, gs='', par=.5, cop='6a6c6e', hv=14, b=[[-.4, 1.4, .08, '7d776b', 'A']], x=[['portal', 'S', .5, 16, 10, 1.6, '4a5a6a', None, 9, 4.6], T('S', .5, 7.4, 13, 1.4, 'COMMERCIAL SUPPLIES', W, None, 1.66)]), 96778172: b(7.6, '8a4a3a', 'brick', 'S', shop('2b2d2f', 4), gs='S', par=.7, cop='3a3d40', hv=8, x=[['portal', 'S', .5, 15, 10, 1.6, 'a8262c', None, 9, 4.6], T('S', .5, 7.4, 12, 1.6, 'THE BRICK', W, None, 1.66)]), 96778485: b(6.4, 'b3ab9a', 'smooth', 'E', shop('3a3d40', 3.8), gs='E', par=.5, cop='6a6c6e', hv=4),
323720981: b(4, '8d8173', 'vinyl', 'S', None, gs='', w='wide', wo=dict(bay=4.4, ww=2.4, wh=1.6, sill=.8), p=.8, o=dict(p=.7), t=W, r=hip('4f4c49', .42, .7), b=[[-.4, 1.1, .08, '8a7a66', 'A']], x=[['gabs', 'S', 1, 5, 2, '4f4c49', '8d8173'], T('S', .5, 3.3, 7, .6, 'THE OAKS VETERINARY', W)]),
323720980: b(15, '9c9a93', 'smooth', 'W', dict(k='win', h=4, w='wide', c='2b2d2f', m='stone', mc='7d7468', wo=dict(bay=4, ww=2.6, wh=2.4, sill=.6)), f=4, gs='A', w='hotel', wo=dict(bay=3.8, ww=1.7, wh=1.6, sill=.8), t='3a3d40', o=dict(p=1), par=.8, cop='6a6c6e', hv=6, z=[dict(s='W', a=.42, b=.6, c='b0222c', w='none', par=2.4), dict(s='W', a=.14, b=.24, c='b0222c', w='none', par=1.4), dict(s='W', a=.78, b=.88, c='b0222c', w='none', par=1.4)], x=[T('W', .51, 15.6, 10, 1.3, 'FOUR POINTS', W), ['can', 'W', .51, 13, 7, 4, .7, '3a3d40', 2]]),
673973011: b(5, '7a2c30', 'brick', 'S', shop('5a2024', 3.4), gs='SW', par=.6, cop='5a2024', z=[dict(s='S', a=.5, b=1, c='cdc6b2', m='smooth')], x=[T('S', .26, 4.2, 9, 1, 'TIM HORTONS', W), T('W', .5, 4.2, 8, 1, 'TIM HORTONS', W), T('S', .76, 4.3, 4, .9, 'CIRCLE K', W, 'b3262a')]), 673971381: dict(only=1, sg=[], canopy='27327a'),
673970629: dict(only=1, sg=[], canopy='1f4a9a'), 673972284: b(4.6, 'cfc3a2', 'smooth', 'S', shop('1f4a9a', 3.2), gs='SE', par=.6, cop='1f4a9a', b=[[3.3, 1.1, .16, '1f4a9a', 'SE']], x=[T('S', .3, 3.85, 6, .8, 'ULTRAMAR', 'f0a02c'), T('S', .7, 3.85, 6, .8, 'CORNER STORE', W), T('E', .5, 3.85, 6, .8, 'ULTRAMAR', 'f0a02c')]),
389110357: b(8, 'd9dbd9', 'rib', 'S', None, gs='', par=.4, cop='24489a', hv=8, b=[[6.7, .8, .08, '24489a', 'A']], x=[['portal', 'S', .5, 15, 9.6, 2, '24489a', None, 8, 4.4], T('S', .5, 7.3, 12, 1.5, 'PRINCESS AUTO', W, None, 2.06), T('E', .5, 4.6, 12, 1.8, 'PRINCESS AUTO', '24489a')]),
1105642941: b(8.6, 'c9cbc8', 'rib', 'W', None, gs='', par=.5, cop='24489a', hv=14, b=[[7.4, .8, .08, '24489a', 'A']], x=[['portal', 'W', .5, 17, 10.4, 2, '24489a', None, 9, 4.6], T('W', .5, 7.7, 13, 2, 'KENT', 'f0c22c', None, 2.06), T('S', .5, 5.4, 14, 2.2, 'KENT', '24489a')]),
# ---- beyond the Trans-Canada
441779661: b(3.2, 'e3e0d6', 'vinyl', 'E', dict(k='win', h=3, w='slider', c=W, m='vinyl', mc='8d8478', wo=dict(bay=5, ww=1.7, wh=1.3, sill=.8)), gs='E', w='slider', wo=dict(bay=5, ww=1.6, wh=1.2, sill=.9), o=dict(p=.6), t=W, r=gab('6e3a36', .42, .9), x=[T('S', .5, 2.7, 8, .6, 'MAPLETON SUITES', '6e3a36')]),
610234822: b(15, '3c4654', 'smooth', 'W', dict(k='win', h=4, w='wide', c='23272b', m='stone', mc='8d8276', wo=dict(bay=4.2, ww=2.8, wh=2.4, sill=.6)), f=4, gs='A', w='hotel', wo=dict(bay=3.9, ww=1.8, wh=1.7, sill=.8), t='d9d6cc', o=dict(p=1), par=.8, cop='23272b', hv=6, z=[dict(s='F', a=.4, b=.6, c='cfc6b2', par=2), dict(s='B', a=.4, b=.6, c='cfc6b2', par=2), dict(s='L', c='cfc6b2'), dict(s='R', c='cfc6b2')], x=[T('F', .5, 15.8, 12, 1.3, 'HOLIDAY INN EXPRESS', W, '2f6b45', .14), T('L', .5, 13.6, 9, 1.2, 'HOLIDAY INN EXPRESS', W, '2f6b45', .14), T('R', .5, 13.6, 9, 1.2, 'HOLIDAY INN EXPRESS', W, '2f6b45', .14), ['can', 'F', .5, 12, 7, 4, .7, 'cfc6b2', 2]]),
673255028: h('bdb29c', 'W', 'split', m='cedar', rc='4b4a49', rs=.5, porch='hood', stone=''),
}
# the white apartment houses with dark green roofs, shutters, stairs and balconies between 150 and 200 Mapleton Road and on Fairlane Drive
for i in (121478607, 121478611, 121478603, 121478593, 121478599, 121477444, 121478601, 121481479, 121481476, 121481480):
    HAND[i] = b(5.8, 'e9eae5', 'vinyl', 'E', None, f=2, gs='', w='sashw', wo=dict(bay=3.4, ww=1.5, wh=1.25, sill=1), t='2f5a4a', o=dict(p=.75), r=gab('33473f', .42, .6), bb=3.4, x=[['gabs', 'E', 2, 7, 2.6, '33473f', 'e9eae5'], ['gabs', 'W', 2, 7, 2.6, '33473f', 'e9eae5'], ['balc', 'E', 4, 1, 3, '2f5a4a'], ['balc', 'N', 4, 1, 3, '2f5a4a'], ['balc', 'S', 4, 1, 3, '2f5a4a']])
# ---- unseen houses of the upper road: the city's usual low houses, no particular claims
SEEN = set(HAND) | set(LANDMARK); OTHER = {q.get('osm') for f in glob.glob(ROOT+'/docs/survey/*.json') if not f.endswith('/mapleton.json') for q in json.load(open(f)).get('buildings', [])}; STATS = []
def frac(i, s): return ((i*2654435761+s*40503*7919) >> 7) % 1000/1000
def pick(i, s, a):
    r = frac(i, s)*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
def side(x, z):
    m = (1e9, 0)
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        dx, dz = bx-ax, bz-az; t = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))); u, v = x-ax-dx*t, z-az-dz*t; e = math.hypot(u, v)
        if e < m[0]: m = (e, 1 if dx*v-dz*u > 0 else -1)
    return m
for q in json.load(open(ROOT+'/public/data/buildings.json')):
    i, p = q['id'], q['p']; n = len(p)//2; x, z = sum(p[::2])/n, sum(p[1::2])/n
    if i in SEEN or i in OTHER or not (-4760 < x < -4200 and -5990 < z < -4840) or q['t'].get('name'): continue
    a = abs(sum(p[2*j]*p[(2*j+3) % (2*n)]-p[(2*j+2) % (2*n)]*p[2*j+1] for j in range(n)))/2; d, s = side(x, z)
    if not 60 < a < 360 or d > 55: continue
    STATS.append(i); ty = pick(i, 1, [('bung', 60), ('split', 18), ('cape', 14), ('gable', 8)])
    HAND[i] = h(pick(i, 2, [('eceae4', 40), ('e3dac0', 16), ('c6c2b4', 16), ('b3bcc0', 12), ('a5a398', 10), ('8a5a44', 6)]), 'W' if s > 0 else 'E', ty, f=2 if ty == 'gable' else 1, rc=pick(i, 3, [('3c3d40', 55), ('57585a', 25), ('5b463a', 20)]), rs={'bung': .45, 'split': .45, 'cape': .95, 'gable': .75}[ty], chim=int(frac(i, 5) < .35), porch=pick(i, 6, [('stoop', 6), ('part', 3), ('hood', 1)]), dorm=0)
AREA = []
OBJECTS = []
def sign(z, d, w, H, panels, posts=2, pc='5a5d60', **k):
    X, Z, y = at(z, d); y0, pn = H, []
    for hh, c, *l in panels: pn.append([round(y0-hh, 2), round(y0, 2), c, [list(q) for q in l]]); y0 -= hh+.1
    OBJECTS.append(dict(k='mast', x=round(X, 2), z=round(Z, 2), yaw=round(y, 1), w=w, h=H, posts=posts, pc=pc, pn=pn, **k))
one = lambda t, fg=W, f='sans', s=.5: [t, fg, .5, s, f]
sign(-2036, -12, 2.6, 6.4, [[1.9, '1f4a45', one('SUBMARINE', 'e6c12c', 'black', .24)]], pc=K)
sign(-2112, 9.6, 1.9, 4.2, [[1.6, 'c6d83a', one('E-JUICE', K, 'black', .3)], [.8, W]], posts=1, pc=K)
sign(-2146, 9.8, 2.2, 5.6, [[2.2, 'd6b52c', ['WINDOW TINT', K, .84, .13, 'black'], ['PAINT PROTECTION', K, .3, .1, 'read']], [1, 'e6cf3a', one('FILM', K, 'read', .4)]], posts=1, pc=K)
sign(-2285, -17, 3.4, 9.4, [[1.2, 'cfc6a8', one('PLAZA', '2f7a4a', 'sans', .5)], [.8, W, one('GIANT TIGER', K, 'sans', .5)], [.8, 'e0b92c', one('DOLLARAMA', '2f7a4a', 'sans', .5)], [.7, K, one('PLANET FITNESS', 'e6c12c', 'sans', .5)], [.7, 'a8262c', one('THRIFT STORE', W, 'sans', .5)], [.7, W], [.9, K]], pc='26463a', cap='2f7a4a', caph=1.1)
sign(-2331, -12.5, 5, 3, [[2.3, K, ['PLAZA SHOPS', 'e6e23a', .72, .2, 'read'], ['OPEN DAILY', 'e6e23a', .34, .2, 'read']]], pc=K)
sign(-2447, -13, 3, 3, [[1.5, W, one('LEASING OFFICE', 'b3262a', 'sans', .3)]], pc=W)
sign(-2520, -15, 3.4, 3.2, [[1.5, '24352c', one('SIRA', 'e6b83a', 'serif', .55)]], pc='6b4a34', base='8a7a66')
sign(-2656, 13, 3, 6.2, [[2.2, W, one('SHELL', 'c4262c', 'black', .4)], [1.1, K, one('119.9', 'e83a2c', 'led', .5)], [.8, W, one('FOOD STORE', K, 'sans', .4)]], pc='d9dbd9')
sign(-2672, 14.5, 2.6, 5.4, [[2.2, 'e6c12c', one('SHELL', 'c4262c', 'black', .3)]], pc='d9dbd9')
sign(-2700, 24, 3, 4.6, [[2.4, '2f4a78', one('CAR WASH', 'e6c12c', 'black', .3)]], pc='5a5d60')
sign(-2850, 13.5, 3.6, 6.4, [[2.3, 'e9e6d6', ["SKIPPER JACK'S", 'b3262a', .56, .3, 'heavy'], ['SEAFOOD & GRILLHOUSE', K, .16, .1, 'sans']], [1.1, W, one('FRESH AND LOCAL', K, 'read', .3)], [.9, 'b3262a', one('GOLDEN FRIES', W, 'sans', .5)]], pc='3a2a24')
sign(-2976, 14, 4.2, 9, [[5.6, 'ff7a14', ['THE', W, .84, .16, 'heavy'], ['HOME', W, .58, .26, 'heavy'], ['DEPOT', W, .26, .26, 'heavy']], [1.4, W, one('PRO SAVINGS EVENT', K, 'read', .3)]], pc='dcdedc', clad='dcdedc')
sign(-3152, 14.6, 4.6, 7.6, [[5, 'ff7a14', ['THE', W, .84, .16, 'heavy'], ['HOME', W, .58, .26, 'heavy'], ['DEPOT', W, .26, .26, 'heavy']], [1.4, W, one('ASK ABOUT OUR LOANS', K, 'read', .3)]], pc='dcdedc', clad='dcdedc')
sign(-3012, -23, 5.6, 8.6, [[1.8, '8a2438', one('VALUE VILLAGE', W, 'sans', .5)], [1.3, '3f7a45']], pc='6a2030')
sign(-2984, -15, 2.8, 7.4, [[1.6, W, one('ESSO', 'c4262c', 'sans', .6)], [1, '24489a', one('119.9', 'e83a2c', 'led', .5)], [1, '24489a', one('129.9', 'e83a2c', 'led', .5)], [.9, 'e6c12c', one('CIRCLE K', K, 'sans', .4)]], pc=W, slab=W)
sign(-2934, -17, 3.2, 3, [[1.8, W, one('NOW HIRING', 'a8222c', 'read', .3)]], pc='4a2a20')
sign(-3539, -17.5, 5.6, 5, [[3, K, one('MONCTON', 'f0a02c', 'led', .4)]], posts=1, pc='2b2d2f', pw=.4)
sign(-3603, -15, 4.2, 3, [[2, W, one('AVAILABLE · À LOUER', '2f5f86', 'sans', .2)]], pc=W)
sign(-3695, -18, 3.6, 10, [[1.3, 'd0d4d4', one('500 MAPLETON', '4a6f8a', 'sans', .5)], [2.2, K, one('OPEN', '6fb0e0', 'led', .4)], [.9, W, one('DOCBRACES', '4f97b8', 'sans', .5)], [.9, W, one('CORA', 'b8862c', 'sans', .5)], [.9, W, one('GUARDIAN', '3a6a45', 'sans', .5)]], pc='c9cdcd', slab='c9cdcd')
sign(-3749, 18, 3.6, 9.4, [[2.6, W, ["MOXIE'S", K, .7, .26, 'sans'], ['GOODLIFE FITNESS', 'b3262a', .24, .2, 'sans']], [.8, '2f3f78', one('ASHLEY', W, 'sans', .5)], [.8, W, one('PARTY CITY', 'c4262c', 'sans', .5)], [.8, W, one('CAA', '24489a', 'sans', .5)], [.8, W], [.8, W, one('MEC', '2f6b45', 'sans', .5)]], pc='7d838f', slab='7d838f')
sign(-3812, 26, 7, 8, [[3.4, '24489a', one('CROSSROADS', W, 'sans', .3)]], posts=1, pc='5a5d60', pw=.4)
sign(-3830, 17, 3.4, 3.2, [[2, W, one('FOR SALE · À VENDRE', '24489a', 'sans', .2)]], pc=W)
sign(-4036, 14, 3.6, 3.4, [[1.6, W, ['THE OAKS VET', '3f7a8a', .62, .34, 'serif'], ['854-OAKS', '6a8a3a', .2, .2, 'sans']], [1.2, '3a2a26', one('565', W, 'sans', .5)]], pc='3a2a26')
sign(-4184, 14.4, 2.8, 8, [[2, W, one('IRVING', '27327a', 'sans', .44)], [2.6, '27327a', ['119.9', 'e83a2c', .74, .3, 'led'], ['129.9', '3ae05a', .28, .3, 'led']], [1.2, 'a8222c', one('TIM HORTONS', W, 'sans', .3)]], pc=W, slab=W)
sign(-4372, -16, 2.8, 7.4, [[2.7, '1f4a9a', one('ULTRAMAR', 'f0a02c', 'sans', .24)], [2, K, ['119.9', 'e83a2c', .74, .3, 'led'], ['129.9', '3ae05a', .28, .3, 'led']], [1.4, '1f4a9a', one('CORNER STORE', 'e83a2c', 'sans', .24)]], pc='1f4a9a', slab='1f4a9a')
sign(-4330, -16.5, 4, 2.8, [[1.8, '2f6b45', one('MAPLETON', W, 'sans', .4)]], pc=K)
sign(-4344, -14, 2.8, 5.4, [[3.6, W, one('PLAN', 'c2602a', 'sans', .2)]], pc=W)
for z, d in ((-4446, 13.5), (-4508, 12), (-4560, -12)): sign(z, d, 3.4, 4.8, [[2.8, '1f6b45', ['2 WEST · OUEST', W, .72, .16, 'sans'], ['Saint John', W, .46, .14, 'sans'], ['Fredericton', W, .2, .14, 'sans']]], pc='9aa0a3')
sign(-4636, -15, 3.2, 5, [[2.8, '1f6b45', ['Moncton', W, .7, .14, 'sans'], ['Mapleton', W, .4, .14, 'sans']]], pc='9aa0a3')
sign(-4712, -30, 3, 3.4, [[1.8, '24489a', one('HAMPTON', W, 'serif', .4)]], pc='5a5d60')
# guardrails behind the east sidewalk above the lower shops and at the creek; iron fences and stacks of building material beside the Home Depot
def line(k, z0, z1, d, **o): a, c = at(z0, d), at(z1, d); OBJECTS.append(dict(k=k, x=round(a[0], 2), z=round(a[1], 2), x2=round(c[0], 2), z2=round(c[1], 2), **o))
def guard(z0, z1, d): p = [c for i in range(int(abs(z1-z0)/4)+1) for c in at(z0+(4*i if z1 > z0 else -4*i), d)[:2]]; OBJECTS.append(dict(k='guard', x=round(p[0], 2), z=round(p[1], 2), p=[round(v, 2) for v in p]))
guard(-3332, -3472, 13.2); guard(-3542, -3590, 13.2); guard(-3610, -3684, 13.2); guard(-3826, -3868, 14); guard(-3830, -3898, -14.4); guard(-4372, -4462, -14.6); guard(-3086, -3150, 13.4)
for z0, z1, d in ((-3088, -3148, 15), (-3836, -3896, -16), (-4378, -4456, -18.5), (-3822, -3866, 16)):
    n = max(1, round(abs(z1-z0)/30))
    for i in range(n): line('iron', z0+(z1-z0)*i/n, z0+(z1-z0)*(i+1)/n, d, h=1.8)
for i in range(9):
    X, Z, y = at(-3002-i*9, 17.6+(i % 2)*.6); OBJECTS.append(dict(k='box', x=round(X, 2), z=round(Z, 2), yaw=round(y, 1), hl=1.3, hw=3.2, h=2.4+(i*7 % 3)*.7, c=('dfe1de', 'd3d6d4', 'e6e4da')[i % 3], m='smooth'))
