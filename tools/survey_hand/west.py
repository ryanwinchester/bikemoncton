"""Hand readings of docs/survey/west.json (Wheeler Boulevard, Trinity, Plaza, Carson, Edinburgh, Horsman, Evergreen, Hennessey, Ayer, Baig, Granite, Price). The big stores, the cinema,
NBCC, Crandall University, 555 Edinburgh, Acklands-Grainger, Horsman Plaza and the Baig halls are modelled in src/buildings/landmarks-west*.js. Houses: h(...); other buildings: b(...)."""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
_R = json.load(open(ROOT + '/public/data/roads.json')); _B = {q['id']: q for q in json.load(open(ROOT + '/public/data/buildings.json'))}
W, K = 'f0f0ec', '1c1d1f'
def h(c, front, sty='bung', f=1, m='vinyl', rc='4c4d4e', t='efefea', porch='stoop', **k): return {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, front=front, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
def b(H, c, m, front, g=None, **k): return {**dict(only=1, f=1, H=H, m=m, c=c, front=front, g=g, gs='F', o=dict(p=.12), w='none', sg=[]), **k}
def shop(c, h, **k): return dict(k='shop', c=c, h=h, **k)
def T(s, f, y, w, h, t, fg=W, bg=None, d=.1): return ['txt', s, f, y, w, h, t, '#'+fg, bg and '#'+bg, d]
gab = lambda c, sl=.25, ea=.4, **k: dict(k='gable', c=c, sl=sl, ea=ea, **k)
hip = lambda c, sl=.4, ea=.7, **k: dict(k='hip', c=c, sl=sl, ea=ea, **k)
dock = lambda h=3.6, c='d9d9d4': dict(k='dock', h=h, c=c)
slid = dict(w='slider', wo=dict(bay=6, ww=1.8, wh=1.1, sill=1.2))
LANDMARK = {96778292: 'Wheeler Park', 458327921: 'south strip', 458327920: 'cinema', 96778170: 'Kent', 96778172: 'The Brick', 96778171: 'U-Haul', 96772847: 'Walmart', 555587250: 'Nissan', 330169916: 'NBCC', 243281152: 'Murray Hall', 243281153: 'Stultz Hall', 120632739: 'Birchmount',
 615091027: '555', 615091023: 'Acklands', 1489007722: 'Horsman Plaza', 655629430: 'Baig', 655629431: 'Baig', 655629432: 'Baig', 655629433: 'Baig'}
HAND = {
# ---- Trinity Drive and Plaza Boulevard
96778488: b(6, 'b9967b', 'smooth', 'N', shop('3a302c', 3.6), gs='NW', par=.6, cop='cdb79f', cor='thin', hv=5, b=[[-.4, 1.3, .08, '5a4440', 'A'], [5.7, .5, .2, 'cdb79f', 'A']], x=[['up', 'S', .3, 11, 1.4, 'rect', 'cdb79f'], ['up', 'S', .78, 9, .9, 'rect', 'cdb79f'], *[['pan', 'S', a, a+.13, 3.7, 5.1, 'c7a68c', .08] for a in (.08, .32, .56, .8)], *[['pan', 'S', a, a+.03, 0, 2.2, '8d8f90', .07] for a in (.2, .5, .74)], T('S', .14, 4.4, 7.6, .8, 'SELLOFFVACATIONS', '27509c'), ['pan', 'W', .1, .34, -.4, 6.6, 'd9742c', .5], T('W', .66, 4.9, 6, 1, 'KELSEYS', W), T('N', .8, 4.9, 6, 1, 'KELSEYS', W)]),
96778487: b(5.4, 'c4c6c6', 'smooth', 'E', None, gs='', par=.5, cop='c1272d', hv=2, b=[[4.3, 1.2, .16, 'c1272d', 'ENS']], x=[['glazed', 'E', .06, .4, .3, 4.1], ['glazed', 'E', .6, .94, .3, 4.1], ['glazed', 'S', .1, .9, .3, 4.1], T('E', .5, 4.9, 8, .8, 'SCOTIABANK', W, None, .2), T('S', .5, 4.9, 5.4, .8, 'SCOTIABANK', W, None, .2), ['can', 'W', .5, 11, 5.4, 4, .9, 'c1272d', 2, 'c1272d']]),
96778486: b(5.4, '4a3b3c', 'smooth', 'S', None, gs='', w='square', wo=dict(bay=3.4, ww=2, wh=2, sill=.9, glass=60), o=dict(p=.7), p=.9, par=.6, cop='8d2028', hv=4, b=[[3.7, .25, .1, '8d2028', 'A']], x=[*[['pan', s, .2, .8, 4, 5.2, 'e9e4d8', .1] for s in 'SE'], T('S', .5, 4.6, 9, .9, "EAST SIDE MARIO'S", '8d2028', None, .13), T('E', .5, 4.6, 8, .9, "EAST SIDE MARIO'S", '8d2028', None, .13), ['awn', 'S', .1, .9, 3.5, '8d2028', 1.1, .6]]),
121475445: b(6.2, '6d6f70', 'smooth', 'W', shop('4a4c4d', 3.8), gs='WN', par=.5, cop='4a4c4d', hv=6, b=[[-.4, .8, .1, '8a7a68', 'WN'], [3.8, .3, .1, 'c3beb1', 'WN']], x=[['up', 'W', .3, 13, 1.6, 'lean', '4a4c4d'], ['pan', 'W', .1, .62, 4.2, 6.1, 'c3beb1', .1], T('W', .36, 5.15, 11, 1.5, 'SHERWIN-WILLIAMS PAINTS', W, '24509a', .16), ['pan', 'N', .2, .8, 4.2, 6.1, 'c3beb1', .1], T('N', .5, 5.15, 9, 1.4, 'SHERWIN-WILLIAMS PAINTS', W, '24509a', .16)]),
96772636: b(7, 'cdbf9f', 'smooth', 'S', shop('3a3d40', 3.6), gs='F', par=.6, cop='ded3b8', hv=12, b=[[-.4, 1, .06, 'a89a7c', 'A'], [6.6, .4, .14, 'ded3b8', 'F']], x=[['up', '', [-4076, -2905], 24, 1.7, 'rect', 'ded3b8'], T('', [-4154, -2852], 5.3, 20, 1.3, 'GREAT CANADIAN DOLLAR STORE', W, 'b3262a', .14), ['up', '', [-4102, -2889], 26, 1.9, 'rect', 'ded3b8'], T('', [-4102, -2889], 6.2, 12, 2, 'MICHAELS', '8e1f2a', None, .16), T('', [-4060, -2919], 5.8, 12, 1.7, 'WINNERS', '8e1f2a', None, .16), T('', [-4124, -2871], 5.4, 9, 1.4, 'BULK BARN', '8e1f2a', None, .16)]),
96772637: b(5.4, 'c9bfa8', 'smooth', 'E', shop('2a2c2e', 3.3), gs='EFSN', par=.6, cop='d8d0bd', hv=4, b=[[3.4, .2, .1, 'd8d0bd', 'EFSN'], [-.4, .9, .06, 'a89c84', 'A']], x=[T('', [-4114.5, -2800], 4.4, 6, .9, 'LOLE', '6a6c6e'), T('', [-4108, -2792], 4.4, 7, .9, 'SALLY BEAUTY', 'b3262a'), T('S', .28, 4.4, 6.4, .8, 'SPARTAN FITNESS', K), T('S', .75, 4.4, 5, .9, 'EB GAMES', 'b3262a')]),
96753802: b(7.6, '4c5562', 'smooth', 'N', None, gs='', par=.5, cop='3a424d', hv=8, b=[[-.4, 1.2, .06, '6d747d', 'A']], x=[['portal', '', [-3998, -2745.5], 15, 9.4, 1.4, '2b4f9e', None, 9, 4.4], T('', [-3998, -2745.5], 7, 11, 2, 'BEST BUY', 'f2d21f', None, 1.46)]),
121475903: b(5, 'b9b4aa', 'smooth', 'S', shop('2b4f9e', 3.4), gs='SW', par=.5, cop='8d8a82', hv=3, x=[T('S', .5, 4.3, 5, 1.1, 'BELL', '2b4f9e')]),
121475901: b(4.4, 'dfe2dd', 'vinyl', 'W', shop('33302c', 3.1), gs='WNS', par=.3, cop='a8aba6', hv=1, b=[[3.4, .9, .35, 'e2632b', 'A']], x=[T('W', .5, 3.85, 3.4, .8, 'A&W', W, None, .4), T('N', .5, 3.85, 3.4, .8, 'A&W', W, None, .4), ['can', 'W', .5, 3.6, 1.8, 2.7, .2, '2b2d2f']]),
# ---- Carson Drive
96775166: b(8.2, 'd9dad6', 'rib', 'S', None, gs='', par=.4, cop='c3c4c0', hv=4, x=[*[['pan', s, a, c, -.5, 3.1, 'b9a477', .35, 'stone'] for s, a, c in (('S', 0, .4), ('W', .55, 1))], T('', [-3524, -2957], 5.2, 11, 1.4, 'LONG & McQUADE', W, '8e2430', .2), T('', [-3510, -2958.5], 5.2, 9, 1.4, "FRANK'S MUSIC", '8e2430', W, .2), ['glazed', 'S', .42, .62, .2, 3], *[['pan', 'W', a, a+.05, 0, 2.2, '8f9294', .07] for a in (.15, .4)], ['bays', '', [[-3495, -2980]], 20, .3, 0, 10.4, dict(deep=9)]]),
323720211: b(5.2, '6b5b4d', 'smooth', 'S', dict(k='win', h=3.6, w='wide', c='2a2622', wo=dict(bay=3.6, ww=2.4, wh=1.8, sill=.8)), gs='SE', par=.5, cop='b5272d', hv=4, b=[[3.9, .25, .1, 'b5272d', 'A']], x=[T('S', .5, 4.7, 7, .9, 'ST-HUBERT', W, 'b5272d', .14)]),
121475447: b(6.4, '9a9b99', 'metal', 'S', None, gs='', par=.5, cop='6b6d6c', hv=5, x=[*[['glazed', '', p, None, .3, 4.2] for p in ()], ['glazed', 'S', 0, .4, .3, 4.2], ['glazed', 'S', .62, 1, .3, 4.2], ['pan', 'S', 0, 1, 4.4, 5.9, '1f4f9c', .3], ['portal', 'S', .5, 9.4, 7.4, 1, 'eceeee', None, 5, 4.4], T('S', .2, 5.15, 8, 1, 'HYUNDAI', W, None, .34), ['pan', 'E', .2, .95, 5.2, 6, '3a4750', .06], *[['pan', 'E', a, a+.13, 0, 3.6, 'c9ccca', .06] for a in (.25, .45, .65)]]),
865451601: b(6.4, 'eceeee', 'smooth', 'W', None, gs='', par=.4, cop='c9cccc', hv=4, x=[['glazed', 'W', .08, .92, .2, 3.6], T('W', .5, 5, 7, 1.1, 'INFINITI', '55595c'), *[['pan', 'E', a, a+.14, 0, 3.6, 'c9ccca', .06] for a in (.2, .5)]]),
507314782: dict(only=1, f=4, H=12.6, m='smooth', c='5a5552', t=W, front='W', w='sashw', wo=dict(bay=3, k=2, gap=.12, ww=.8, wh=1.5, sill=.8), sg=[], tp=dict(m='vinyl', c='8d8a86'), o=dict(p=.9), r=hip('5d5650', .35, .7), hv=0, bb=3, x=[['balc', 'A', 4, 2, 2.6, W, 1], ['gabs', 'A', 8, 6, 2.2, '5d5650', '8d8a86']]),
507314783: dict(only=1, f=4, H=12.6, m='smooth', c='5a5552', t=W, front='W', w='sashw', wo=dict(bay=3, k=2, gap=.12, ww=.8, wh=1.5, sill=.8), sg=[], tp=dict(m='vinyl', c='8d8a86'), o=dict(p=.9), r=hip('5d5650', .35, .7), hv=0, bb=3, x=[['balc', 'A', 4, 2, 2.6, W, 1], ['gabs', 'A', 8, 6, 2.2, '5d5650', '8d8a86']]),
121475442: b(6, 'd8d2c0', 'rib', 'W', dock(4, 'e9e6da'), gs='W', par=0, r=gab('b9b8ae', .16), b=[[4.8, .5, .06, 'f0b81e', 'A']], x=[T('W', .5, 5.05, 8, .8, 'THE CAT RENTAL STORE', K, 'f0b81e', .1)]),
1086233478: b(6, '4b4a48', 'smooth', 'S', dict(k='win', h=3.6, w='wide', c='1f2122', wo=dict(bay=3.6, ww=2.6, wh=2, sill=.6)), gs='SEW', par=.6, cop='2b2c2d', hv=3, x=[T('S', .5, 4.9, 7, 1, 'MILESTONES', W)]),
# ---- Gorge Road, Front Mountain Road
572748254: b(6, 'd2cfc0', 'rib', 'E', None, gs='', w='slider', wo=dict(bay=8, ww=1.8, wh=1.1, sill=1.4), p=.4, o=dict(p=.4), par=0, r=gab('c9c8c0', .22, .4, seam=1), t='3a3c3c', x=[T('S', .5, 4.4, 16, 1.3, 'CITY IMPACT CHURCH', '3a3c3c'), T('E', .5, 4.4, 9, .9, 'CITY IMPACT CHURCH', '3a3c3c'), ['glazed', 'E', .4, .6, .1, 2.8]]),
673256554: b(6.4, 'e6dfc4', 'board', 'S', None, gs='', w='six', wo=dict(bay=3.4), p=.7, o=dict(p=.5), t='f2efe4', par=0, r=gab('8b9094', .95, .5), x=[['tower', 'SE', 4.6, 5.6, 'pyr', 3, '8b9094', dict(m='board', c='e6dfc4', w='six', cc='f2efe4')]]),
673256785: h('d9b45e', 'S', 'gable', f=2, rc='8b9094', rs=.9, attic=1, porch='full'),
# ---- Edinburgh Drive, east side from the north
655633704: b(4.6, 'e6e8e4', 'board', 'S', dock(3.6, 'f1f1ee'), gs='F', par=0, r=gab('b9c4b8', .3, .4, seam=1), b=[[3.9, .3, .06, 'c23b2e', 'F']], x=[['gabs', 'F', 1, 9, 3.6, 'b9c4b8', 'e6e8e4', 1, 1.6], *[['pan', 'F', a, a+.03, 0, 2.2, 'd2552c', .08] for a in (.04, .12)]]),
615091033: b(8.4, 'e4e6e6', 'metal', 'S', None, f=2, gs='', w='ribbon', wo=dict(bay=6, ww=5.9, wh=1.5, sill=1.1, glass=60), par=.6, cop='c3c6c6', hv=7, o=dict(p=.25), x=[['tower', 'SW', 3.4, 2, 'flat', 0, 'b32a30', dict(m='smooth', c='b32a30', w='none', gm='smooth', gc='2b4f8a', cc='8c1f25')], T('F', .5, 8.7, 6, .7, 'MIDLAND', 'b32a30')]),
673979510: b(3.4, '3f5a4a', 'vinyl', 'S', dict(k='win', h=3.2, w='sashw', c=W, wo=dict(bay=3, ww=1.1, wh=1.4, sill=1)), gs='A', t=W, r=hip('5a5c5a', .4, .8), b=[[-.4, 1.4, .1, 'b9b4a4', 'A']]),
655633705: b(4.4, 'c6a55c', 'rib', 'S', None, gs='', p=.8, par=.2, cop='8a6f3a', b=[[4.1, .35, .08, '8a6f3a', 'A']], **slid, x=[['can', 'F', .5, 3, 1.6, 2.6, .2, '8a6f3a'], ['glazed', 'F', .46, .54, .05, 2.4]]),
615091028: b(5, 'c6a55c', 'rib', 'S', None, gs='', p=.5, par=.2, cop='8a6f3a', b=[[4.6, .4, .08, '8a6f3a', 'A']], hv=3, **slid, x=[*[['pan', 'F', a, a+.07, 0, 3.4, 'd9d3bd', .07] for a in (.62, .75, .88)]]),
615091026: b(3.6, '4f5b63', 'vinyl', 'S', dict(k='win', h=3.3, w='wide', c=W, wo=dict(bay=4.2, ww=2.4, wh=1.6, sill=.8)), gs='F', t='e8e8e4', r=gab('5b5d5c', .3, .9), x=[['gabs', 'F', 3, 6, 2, '5b5d5c', 'e8e8e4'], *[['pan', 'F', a, a+.03, 0, 2.2, '8c3030', .08] for a in (.17, .5, .83)]]),
615091021: b(4.4, '6f8396', 'rib', 'W', dock(3.4), gs='F', par=0, r=gab('c9ccca', .2, .3, seam=1)),
71075035: b(4.6, '9fb0bf', 'rib', 'W', dock(3.6, 'e9ebea'), gs='F', par=0, r=gab('c4c7c6', .14, .3, seam=1), b=[[4.2, .35, .06, '5b6d80', 'A']], x=[['glazed', 'F', .02, .1, .6, 2.6]]),
615091019: b(6, '4a3f36', 'rib', 'W', None, gs='', par=.2, cop='2f2822', hv=2, x=[['bays', 'F', [.5], 26, 7, 0, 4, dict(m='brick', c='b08f5e', w='slot', wo=dict(bay=2.8, ww=1.9, wh=2.4, sill=.4, glass=60), g=0, cc='8a6f48')], T('F', .5, 5, 8, .8, 'BIRD STAIRS', W, None, .1)]),
615091017: b(6.6, '8a4433', 'brick', 'W', None, f=2, gs='', w='slot', wo=dict(bay=4.6, ww=.7, wh=1.9, sill=.9, glass=40), p=.7, par=.6, cop='3c3d3d', hv=4, x=[T('F', .3, 5.4, 5, 1.3, 'GCR', 'b3262a', W, .12), ['glazed', 'F', .44, .56, .05, 2.8]]),
615091018: b(4.6, 'cbb67f', 'smooth', 'W', dock(3.4, 'e9e5d6'), gs='F', par=.3, cop='3f3f3d', b=[[3.6, 1.1, .2, '3f3f3d', 'A']]),
615091014: b(7.2, '9da3a8', 'rib', 'W', None, gs='', par=.4, cop='b8282c', hv=3, b=[[-.4, 2, .06, '24386e', 'A']], z=[dict(s='S', a=0, b=1, c='24386e')], x=[['glazed', 'W', .6, .97, .2, 4.2], ['glazed', 'S', .03, .4, .2, 4.2], ['pan', 'S', .4, 1, 4.6, 5, 'b8282c', .1], ['pan', 'S', .4, 1, 5.1, 5.4, W, .1], ['can', 'W', .8, 9, 1.8, 4.3, .4, 'b8282c'], *[['pan', 'W', a, a+.03, -.4, 7.4, 'b8282c', .3] for a in (.57, .97)], T('W', .3, 5.6, 8, 1.5, 'TRACTION', 'e6c12c', '24509a', .14), T('S', .72, 6.3, 8, 1.2, 'TRACTION', 'e6c12c', '24509a', .14)]),
71075036: b(6.4, '2c3a5e', 'rib', 'W', None, gs='', par=.3, cop='d9b52c', hv=9, b=[[5.7, .5, .08, 'd9b52c', 'A']], x=[['glazed', 'F', .78, .94, .2, 3], ['pan', 'F', .76, .96, 3.3, 5, 'd9b52c', .12], T('F', .86, 4.15, 10, 1.1, 'NAPA AUTO PARTS', '24386e', None, .15), *[['pan', 'F', a, a+.05, 0, 3.8, 'c3c7cc', .07] for a in (.1, .2, .3, .4)]]),
655633684: b(4.4, 'cfc49a', 'block', 'E', dock(3.4), gs='F', par=.4, cop='8d8468'),
# west side
655633692: b(5, 'c9cbc8', 'rib', 'E', dock(3.8), gs='F', par=0, r=gab('b9bbb8', .16, .3, seam=1)),
615091034: b(5.4, 'a9adab', 'metal', 'E', dock(3.8, 'e9ebea'), gs='F', par=.5, cop='d8dad8', hv=3, x=[['glazed', 'N', .1, .5, 1, 2.6], ['pan', 'N', .08, .52, 2.7, 2.9, W, .1]]),
615091032: b(5.4, '8f9698', 'rib', 'N', dock(3.6), gs='F', par=0, r=gab('9da3a3', .16, .3, seam=1)),
615091030: b(5.2, 'b9bdbb', 'rib', 'N', None, gs='', p=.7, par=.4, cop='8d9290', hv=3, **slid, x=[['glazed', 'F', .44, .56, .05, 2.8], ['can', 'F', .5, 5, 1.8, 2.9, .25, '3a3d40']]),
615091029: b(6.4, 'c7c2b0', 'precast', 'N', None, f=2, gs='', w='square', wo=dict(bay=3.6, ww=1.6, wh=1.5, sill=.9), par=.5, cop='a9a492', hv=4, o=dict(p=.6), x=[['grid', 'F', 3.6, .5, .35, 'd6d1bf', 0, 6.4]]),
655633708: b(4, 'd6d3c6', 'block', 'N', dock(3, 'e9e9e4'), gs='F', par=.3, cop='2f55a5', b=[[3.1, 1, .3, '2f55a5', 'F']], x=[T('F', .5, 3.6, 3.4, .7, 'MPS', W, None, .34)]),
615091024: b(7.4, 'e3e5e3', 'rib', 'E', None, gs='', par=.4, cop='34383b', hv=6, z=[dict(s='F', a=0, b=1, c='34383b', m='smooth')], x=[['pan', 'F', .3, .7, 4.4, 7.7, '8e2a33', .3], ['pan', 'F', .36, .64, 5.3, 6.7, W, .36], ['glazed', 'F', .1, .28, .8, 2.8], ['glazed', 'F', .34, .66, .1, 3.2], ['glazed', 'F', .72, .9, .8, 2.8], *[['pan', 'S', a, a+.06, .8, 4, 'c3c7c5', .07] for a in (.4, .5, .6, .7, .8)]]),
615091022: b(6, '6d869c', 'vinyl', 'E', None, f=2, gs='', w='sashw', wo=dict(bay=3.4, k=2, gap=.12, ww=.75, wh=1.4, sill=.9), t=W, r=hip('55595c', .3, .6), o=dict(p=.3), z=[dict(s='F', a=0, b=1, c='7d5a4c', m='brick')], x=[['portico', 'F', .5, 4, 2.4, 3, 2, W]]),
615091020: b(5.4, '8296a4', 'rib', 'E', dock(3.8), gs='F', par=0, r=gab('8b979e', .16, .3, seam=1)),
71075003: b(5.4, '5c7a80', 'rib', 'E', dock(3.8, 'c9d1d1'), gs='F', par=0, r=gab('6b8078', .1, .3, seam=1), b=[[5, .4, .08, '3f6b63', 'A']], x=[['glazed', 'F', .02, .12, .8, 2.8], T('F', .2, 4.2, 6, 1, 'WESCO', '2f6b45', W, .1)]),
71074993: b(10.4, 'c3c8c7', 'rib', 'E', None, gs='', par=.3, cop='8b9290', hv=0, b=[[6.8, 2.8, .05, 'dfe6e2', 'A'], [6.6, .16, .08, '8b9290', 'A']], x=[*[['pan', 'S', a, a+.05, .8, 4.4, 'a3a9a8', .08] for a in (.2, .32, .44, .56, .68)], ['glazed', 'F', .06, .14, .1, 2.8]]),
# ---- English Drive, Price Street, Granite Drive
71074995: b(7.4, '3f4347', 'rib', 'E', None, f=2, gs='', w='slot', wo=dict(bay=4.4, ww=.9, wh=2.2, sill=.8, glass=60), t='2b2d2f', o=dict(p=.4), par=.5, cop='23262a', hv=8, b=[[3.2, .9, .05, 'a8262c', 'E'], [6.7, .9, .2, '2b2e32', 'A']], x=[['fins', 'E', 8.8, .8, .3, 'b9b8b2', 0, 7], ['can', 'E', .3, 4, 1.6, 2.8, .3, 'a8262c'], ['can', 'E', .7, 4, 1.6, 2.8, .3, 'a8262c']]),
321981804: b(9.4, 'eceeed', 'rib', 'S', dock(4.6, 'c3c8ca'), gs='F', par=.4, cop='c3c8ca', rf='e8eaea', hv=14),
}
def granite(front, names, gs): return b(5.6, '2e3236', 'metal', front, dict(k='win', h=3.7, w='wide', c='c3c7c9', wo=dict(bay=3.6, ww=3.1, wh=2.6, sill=.9, glass=90)), gs=gs, par=.4, cop='1f2225', rf='dfe2e2', hv=7, b=[[-.4, 1.3, .08, 'b9b7b1', 'A'], [3.8, .5, .3, '1b1d1f', 'F']], z=[dict(s='F', a=.2, b=.42, c='85807b', m='vinyl'), dict(s='F', a=.58, b=.8, c='85807b', m='vinyl')], x=[*[['up', 'F', f, 9, 1, 'rect', '1b1d1f'] for f in (.1, .5, .9)], *[T('F', f, 5, 6.4, .8, n) for f, n in names]])
HAND[865459036] = granite('S', [(.17, 'SIMPLY FOR LIFE'), (.5, 'NOMADI'), (.83, 'THE TRAIL SHOP')], 'F'); HAND[1427742271] = granite('S', [(.12, 'PIZZERIA BROS'), (.5, 'V NAILS'), (.88, 'BOARD MINIATURES')], 'F'); HAND[865459035] = granite('N', [(.8, 'STARBUCKS'), (.25, 'BONE AND BISCUIT')], 'F')
# ---- houses: Evergreen Drive near Mountain Road, Hennessey Road, Ayer Avenue
GR = '58585a'
HAND.update({
673970233: h('93a3b1', 'W', 'gable', rc='4c4d4e', rs=.5, gar=0), 673971737: h('c9bfa6', 'W', 'split', f=1.5, brickf='7a4a3a', shut='3a302a', rs=.42), 673970672: h('8fa08c', 'W', 'split', f=1.5, rs=.42), 673972868: h('eceeea', 'W', 'split', f=1.5, rs=.4), 673971112: h('b3bec8', 'W', rs=.4, chim=1), 673973835: h('5f7892', 'W', 'split', f=1.5, rs=.42),
673971675: h('d9d0b4', 'W', 'split', f=1.5, rs=.42, shut='4a3a30'), 673972733: h('eceeea', 'W', 'gable', rs=.5), 673971240: h('4c5054', 'W', 'split', f=1.5, rs=.42), 673973225: h('857a6c', 'W', 'gable', rs=.45, brickf='7a4a3a', porch='part'), 673971458: h('e2dca9', 'W', 'split', f=1.5, rs=.42, shut=K, porch='hood'), 673971602: h('a9b8c0', 'W', 'gable', rs=.5), 673972548: h('e6e0c6', 'W', 'split', f=1.5, rs=.42), 673973284: h('cfc5ac', 'E', 'split', f=1.5, rs=.42, shut='3a302a'),
674015464: h('c2c9cd', 'N', 'gable', f=2, rc=GR, rs=.6), 674015083: h('8fa2b3', 'N', 'gable', f=2, rc=GR, rs=.6, porch='full'), 674014981: h('aba79a', 'N', 'gable', f=2, rc=GR, rs=.6, porch='full'), 674015647: h('b3a88f', 'N', 'cape', f=1.5, rc=GR, rs=.9, attic=1, dorm=0), 674015287: h('eceeea', 'N', 'new2', f=2, rc=GR, gar=5.6, porch='part'), 674015351: h('8b9298', 'N', 'new2', f=2, rc=GR, brickf='6e4a3c'),
674014851: h('cdc3a4', 'N', rc=GR, rs=.42, shut='3a302a'), 674015538: h('5c5a52', 'N', 'cape', f=1.5, rc='3f3d3a', rs=1.3, attic=1, dorm=0), 674015591: h('e9ebe8', 'N', 'gable', f=2, rc=GR, rs=.6, brickf='6a4a3a', shut='2b2d2f'), 674014860: h('e9ebe8', 'N', 'gable', f=2, rc=GR, rs=.6, porch='full'), 674015633: h('e9ebe8', 'N', 'new2', f=2, rc=GR, gar=5.6), 674014978: h('a3a6a3', 'N', rc=GR, rs=.5), 674014693: h('eceeea', 'N', 'gable', f=2, rc=GR, rs=.6, shut=K),
674015706: h('d8cfb4', 'N', 'cape', f=1.5, m='smooth', rc='6a5a4c', rs=1.1, dorm=2, chim=1), 674014900: h('e9ebe8', 'N', rc=GR, rs=.4), 674014753: h('eceeea', 'N', 'split', f=1.5, rc=GR, rs=.42),
673982165: h('b07c42', 'W', m='brick', rs=.42, porch='hood'), 673983249: h('a7b1b8', 'W', rs=.42, chim=1), 673982266: h('8f979c', 'E', rs=.4, end=2, brickf='7a4034', chim=1)})

# ---------- roadside signs and small things. yaw = compass direction a board faces (both faces are lettered)
OBJECTS = []
def sign(x, z, yaw, w, H, panels, posts=2, pc='5a5d60', **k):
    y0, pn = H, []
    for hh, c, *l in panels: pn.append([round(y0-hh, 2), round(y0, 2), c, [list(q) for q in l]]); y0 -= hh+.1
    OBJECTS.append(dict(k='mast', x=round(x, 2), z=round(z, 2), yaw=round(yaw, 1), w=w, h=H, posts=posts, pc=pc, pn=pn, **k))
one = lambda t, fg=W, f='sans', s=.5: [t, fg, .5, s, f]
def beside(name, x, z, off, s=0): # off metres outside the kerb of the named road on the side of (x, z), moved s metres along it: x, z, direction of the road
    b = (1e9,)
    for r in _R:
        if (r.get('name') or '') != name: continue
        p = r['p']
        for i in range(0, len(p)-2, 2):
            dx, dz = p[i+2]-p[i], p[i+3]-p[i+1]; l = math.hypot(dx, dz) or 1; t = max(0, min(1, ((x-p[i])*dx+(z-p[i+1])*dz)/l/l)); X, Z = p[i]+dx*t, p[i+1]+dz*t; q = math.hypot(X-x, Z-z)
            if q < b[0]: b = (q, X, Z, dx/l, dz/l)
    q, X, Z, ux, uz = b; X += ux*s; Z += uz*s; sd = 1 if ux*(z-Z)-uz*(x-X) > 0 else -1; d = sd*off; return X-uz*d, Z+ux*d, math.degrees(math.atan2(ux, -uz)) % 360
def centre(i): p = _B[i]['p']; n = len(p)//2; return sum(p[::2])/n, sum(p[1::2])/n
ED = 'Edinburgh Drive'
def ed(i, s, w, H, panels, off=9, **k): x, z = centre(i); a = beside(ED, x, z, off, s); sign(*a, w, H, panels, **k)
# Trinity Drive
sign(-3942, -3238, 117, 4, 9, [[1.3, 'b5272d', one('WHEELER PARK POWER CENTRE', W, 'sans', .3)], [.95, '1f7a55', one('KENT')], [.8, '5d2230', one('HOMESENSE')], [.8, '8e2027', one('STAPLES')], [.8, 'b3262a', one('BOUCLAIR HOME')], [.8, '1f3a66', one('THE SHOE COMPANY')], [.8, '1d5a35', one('DOLLARAMA', 'f0d23a')], [.8, W, one('ARDENE', 'b3262a')], [.8, W, one('SCOTIABANK', 'c1272d')]], pc=W, slab=W, top='half', topc='b5272d')
sign(-4118, -3150, 117, 3.4, 8, [[1.6, '1f3f8a', one('CINEPLEX')], *[[.9, c] for c in (W, 'c0282d', W, K, W)]], pc=W, slab=W)
sign(-4500, -2972, 135, 3.6, 6, [[1.5, 'b3262a', one('STAPLES')], [1, '5d2230', one('HOMESENSE')], [1.1, '24305c', one('OLD NAVY')]], pc='6b6e70')
# Plaza Boulevard
sign(-3790, -2890, 105, 3.6, 15, [[3.2, '24407e', one('WALMART', W, 'sans', .3)]], pc='24305c', slab='24305c')
sign(-4010, -2832, 130, 3.8, 9.6, [[1.5, K, one('WINNERS')], *[[.8, c] for c in ('8e1f2a', 'e6c12c', W, '1f4f96', 'b3262a', W, '2f6b46', 'd9742c')]], pc=K)
sign(-3950, -2800, 130, 3.6, 7, [[2.4, 'f2d21f', one('BEST BUY', K, 'black', .4)]], pc=W)
sign(-3752, -2866, 105, 2.4, 6.4, [[1.8, 'e2632b', one('A&W', W, 'black', .45)], [1.2, W]], posts=1, pc='6b6e70')
# Carson Drive
sign(-3440, -2950, 95, 2.6, 6, [[.6, 'e6b92c'], [2, 'b5272d', one('ST-HUBERT', W, 'sans', .3)]], posts=1, pc='5a4a40')
sign(-3385, -2912, 95, 3, 5, [[2.2, 'f0b81e', ['CAT RENTAL', K, .68, .26, 'sans'], ['STORE', K, .3, .26, 'sans']]], posts=1, pc='b3262a')
sign(-3365, -3040, 0, 1.9, 7, [[1.7, '1f4f9c', one('HYUNDAI', W, 'sans', .3)]], pc='eceeee', slab='eceeee')
sign(-3287, -3052, 20, 1.9, 7, [[1.7, 'c41f2f', one('NISSAN', W, 'sans', .3)]], pc='d4d7d8', slab='d4d7d8')
# Edinburgh Drive
ed(655633705, 14, 3, 1.9, [[1.3, W, ['IRVING', '27327a', .66, .36, 'sans'], ['535 EDINBURGH DRIVE', '3a3d40', .24, .18, 'sans']]], base='9a8f7e')
ed(615091026, -22, 2.4, 4.4, [[1, 'a9c4dc'], [.7, W], [.7, W]], pc='a9c4dc', cap='6f93b5', caph=.8)
ed(615091019, 20, 3, 2.4, [[1.6, '1f5a3f', ['425', W, .7, .36, 'sans'], ['BIRD STAIRS', W, .28, .26, 'sans']]], pc='8d9290')
ed(615091017, -24, 2.6, 6.6, [[1.5, 'b3262a', one('GCR')], [1.2, W], [1.2, W]], pc='6b6e70')
ed(615091014, -16, 2.2, 5.6, [[2.2, '24509a', one('TRACTION', 'e6c12c', 'auto', .3)]], pc=W, slab=W)
ed(71075036, -30, 3.4, 3.4, [[1.9, '24509a', one('NAPA AUTO PARTS', 'f0c92c', 'sans', .3)]], pc='8d9290')
ed(71075003, 26, 2.8, 3, [[1.5, W, one('WESCO', '2f6b45')]], pc='8d9290'); ed(71074993, -30, 2.4, 3, [[1.4, W, one('400', K)]], pc='8d9290', cap='6b6e70', caph=.6)
ed(615091030, 10, 2.4, 2.8, [[1.6, W, ['G', K, .66, .5, 'serif'], ['ENTER', '6b6e70', .2, .2, 'sans']]], pc='3a3d40'); ed(655633708, 12, 2.2, 2.8, [[1.3, W, one('MPS', '2f55a5')]], pc='8d9290')
sign(*beside(ED, -4692, 145, 7, 14), 3.4, 6.4, [[1.6, W, one('IRVING', '27327a')], [1.2, W, one('24', 'b3262a')]], pc=W)
# card-lock station: dark blue canopy on grey posts, four pumps, no shop
def bx(u, v, hl, hw, y, hh, c): a = math.radians(17.4); ux, uz = math.sin(a), math.cos(a); OBJECTS.append(dict(k='box', x=round(-4681+ux*u+uz*v, 2), z=round(141+uz*u-ux*v, 2), yaw=287.4, hl=hl, hw=hw, y=y, h=hh, c=c))
bx(0, 0, 15, 5, 4.6, .95, '24305c')
for u in (-11, 0, 11):
    for v in (-3, 3): bx(u, v, .15, .15, -.4, 5.1, '9aa0a2')
for u in (-11, -3.7, 3.7, 11): bx(u, 0, 1.6, .55, -.3, .5, 'b9b7b0'); bx(u, 0, .45, .3, .2, 1.7, 'e6e8e8')
# level crossing: a mast on each side of the track, arm over the road
for s, a in ((11, 180), (-11, 0)):
    x, z, y = beside(ED, -5222 + (12 if s > 0 else -12), -607, 7.2, 0); OBJECTS.append(dict(k='xing', x=round(x, 2), z=round(z + s, 2), yaw=round((y + a) % 360, 1), w=7))
# Berry Mills Road: billboards on the south side, warning board
for x0 in (-6100, -5480): x, z, y = beside('Berry Mills Road', x0, -900, 17); sign(x, z, y + 25, 7.4, 7, [[3.4, 'dfe2e0']], posts=3, pc='5a5048', pw=.3)
x, z, y = beside('Berry Mills Road', -6990, -1180, 4.5); sign(x, z, y, .9, 3, [[.9, 'e6b012', one('60', K, 'sans', .6)]], posts=1, pc='9aa0a2', pw=.08)
