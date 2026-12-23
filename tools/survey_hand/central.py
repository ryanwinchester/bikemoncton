"""Central side streets (Lutz, Botsford, Highfield, Archibald, John, Connaught, Weldon, Robinson, High; ends of Collishaw, Albert, Canada, Foundry): specs for the game.
house() turns the fields of docs/survey/central.json into a house; everything that is not a plain house, and the houses people know, are written out below. Houses nobody saw get
the shares of their own street (or of its neighbour), fixed by the building's id. Sides: compass letters, F = the front. Keys: src/buildings/spec.js.
Modelled by hand: src/buildings/landmarks-central.js, landmarks-central-b.js."""
import json, math, os, re, glob
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BL = {b['id']: b for b in json.load(open(ROOT+'/public/data/buildings.json'))}; PTS = json.load(open(ROOT+'/public/data/points.json')); RD = json.load(open(ROOT+'/public/data/roads.json')); SV = json.load(open(ROOT+'/docs/survey/central.json'))['buildings']
LANDMARK = {i: 1 for i in (906173861, 560099368, 560099367, 560099249, 564446752, 553355491, 553292164, 559772679, 559772678, 477156308, 553292089, 553355496, 674107934, 575772450, 999594528, 560099451, 1301640922, 906171827, 601853692)}
HAND, OBJECTS, AREA = {}, [], []
hx = lambda c: (c or '').lstrip('#').lower() or None
SHUT = [('navy', '22304f'), ('blue-grey', '3a4a5c'), ('grey-green', '5c6f62'), ('burgundy', '6a2430'), ('brown-red', '6a2f28'), ('green', '2f5a48'), ('black', '23272e'), ('dark', '2b2e33')]
def walls(p):
    n = len(p)//2; a = sum(p[2*i]*p[(2*i+3) % (2*n)]-p[(2*i+2) % (2*n)]*p[2*i+1] for i in range(n))/2; E = []
    for i in range(n):
        x0, z0, x1, z1 = p[2*i], p[2*i+1], p[(2*i+2) % (2*n)], p[(2*i+3) % (2*n)]; l = math.hypot(x1-x0, z1-z0)
        if l > .2: dx, dz = (x1-x0)/l, (z1-z0)/l; E.append(((dz, -dx) if a > 0 else (-dz, dx))+(l, (x0+x1)/2, (z0+z1)/2))
    return abs(a), E
def h(i, c, front, sty='gable', f=2, m='vinyl', rc='3a393b', t='f0efea', porch='stoop', **k):
    HAND[i] = {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, front=front, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
def tall(i, c, fr, **k): h(i, c, fr, **{'rs': 1.05, 'attic': 1, 'wh': 1.6, 'ww': .95, **k})
def hip(i, c, fr, **k): h(i, c, fr, **{'sty': 'four', 'end': 2, 'rs': .72, 'dorm': 0, **k})
def cape(i, c, fr, **k): h(i, c, fr, **{'sty': 'cape', 'f': 1, 'extra': .5, 'rs': .95, 'dorm': 0, 'attic': 1, **k})
def bung(i, c, fr, **k): h(i, c, fr, **{'sty': 'bung', 'f': 1, 'rs': .38, 'win': 2, 'ww': 1.4, 'wh': 1.15, **k})
def house(b):
    ro, cl = b.get('roof') or {}, b.get('cladding') or {}; form = (ro.get('form') or '').lower(); txt = ' '.join([b.get('windows') or '', b.get('entrance') or '', b.get('note') or '', *(b.get('features') or [])]).lower(); f = b['storeys']; mt = cl['main']['mat'].lower()
    k = dict(m='brick' if 'brick' in mt else 'cedar' if re.search('shingle|cedar', mt) else 'vinyl', rc=hx(ro.get('col')) or '3a393b', t=hx((cl.get('trim') or {}).get('col')) or 'f0efea', chim=int('chimney' in txt+form))
    k['porch'] = 'full' if re.search(r'porch(es)? (right )?across|across the front|full-width|verandah|deep open porch|porch wrapping|wraparound|two-storey (glazed|open)? ?porch|open porch|glazed (white )?(front )?porch', txt) else 'part' if 'porch' in txt else 'hood' if re.search('hood|canop', txt) else 'stoop'
    if 'shutter' in txt: k['shut'] = next((c for w, c in SHUT if re.search(w+r'[a-z -]* shutters', txt)), '2b2e33')
    g = cl.get('ground floor') or {}
    if g.get('col') and 'brick' in (g.get('mat') or ''): k['brickf'] = hx(g['col'])
    d = 'hip' if re.search('hipped( [a-z-]+)? dormer|hipped dormer', form) else 'gable' if 'dormer' in form else 0; c = hx(cl['main']['col'])
    if 'gambrel' in form: tall(b['osm'], c, b['front'], **{**k, 'gambrel': 1, 'rs': .95})
    elif f == 1: bung(b['osm'], c, b['front'], **{**k, 'end': 2 if 'hip' in form else 1})
    elif re.search('hip|pyramid', form) and 'cross' not in form: (hip(b['osm'], c, b['front'], **{**k, 'dorm': 'hip' if d else 0, 'extra': .5 if f == 2.5 else 0, 'rs': .4 if 'low' in form else .72}) if f > 1.5 else hip(b['osm'], c, b['front'], **{**k, 'f': 1, 'extra': .4, 'rs': .6, 'dorm': 'hip' if d else 0}))
    elif f == 1.5: cape(b['osm'], c, b['front'], **{**k, 'dorm': 'gable' if d or 'cross' in form else 0, 'rs': 1.15 if 'steep' in form else .95})
    else: tall(b['osm'], c, b['front'], **{**k, 'dorm': 'gable' if d or 'cross' in form else 0, 'rs': 1.2 if 'steep' in form else .6 if 'low' in form else 1.0 if f == 2.5 else .85})
for b_ in SV:
    if b_['osm'] in BL and b_['osm'] not in LANDMARK and b_['storeys'] and re.search('house|bungalow|semi|duplex|inn|breakfast', b_['type']): house(b_)

def b(i, H, c, front, m='smooth', f=1, g=None, **k): HAND[i] = {**dict(only=1, f=f, H=H, m=m, c=c, front=front, g=g, gs='F', o=dict(p=.4), w='punch'), **k}
def flats(i, H, f, c, front, m='brick', bay=3.8, **k): HAND[i] = {**dict(only=1, f=f, H=H, m=m, c=c, front=front, g=None, gs='', w='slider', wo=dict(bay=bay, ww=1.7, wh=1.3, sill=.95), o=dict(p=.8), bb=bay, t='eeede7', par=.35, cop='d9d8d2'), **k}
def shop(c='26292b', H=3.6, **k): return dict(k='shop', c=c, h=H, **k)
def glass(c='2c2f31', H=3.4, **k): return dict(k='glass', c=c, h=H, **k)
def dock(c='d8d8d4', H=3.8): return dict(k='win', h=H, w='doors', c=c, wo=dict(bay=4.4, ww=3.3, wh=3, sill=.05))
def band(y, hh, c, s='FLR', d=.14): return [y, hh, d, c, s]
def gab(c, sl=.35, **k): return dict(k='gable', c=c, sl=sl, **k)
def hp(c, sl=.35, **k): return dict(k='hip', c=c, sl=sl, **k)
def txt(s, f, y, w, hh, t, fg, bg=None): return ['txt', s, f, y, w, hh, t, '#'+fg, '#'+bg if bg else None]

# ==== Archibald Street
flats(553355296, 6.6, 2, 'cfcbbf', 'E', 'vinyl', b=[band(6.3, .35, 'eeece6', 'A', .2)], z=[dict(s=q, a=a_, b=a_+.08, c='5a4438', m='metal', w='none') for q in 'NSEW' for a_ in (.18, .7)], x=[['balc', 'N', 5, 0, 3, '7a5236']], g=dict(k='win', h=3.3, w='slider', c='eeede7', wo=dict(bay=3.8, ww=1.7, wh=1.3, sill=.95)), gs='A')
b(564446776, 3.3, 'eceeea', 'E', 'vinyl', w='none', t='efeee8', g=shop('e6e4dc', 3), gs='E', r=gab('4a4a4c', .4, ea=.05), o=dict(p=.4, w='sashw'), x=[['pan', 'E', 0, 1, 2.9, 4.3, 'eceeea', .22, 'vinyl'], ['pan', 'E', .16, .84, 4.3, 4.95, 'eceeea', .22, 'vinyl'], ['pan', 'E', .34, .66, 4.95, 5.55, 'eceeea', .22, 'vinyl'], ['pan', 'E', 0, .16, 4.3, 4.4, 'c9c6bb', .3], ['pan', 'E', .84, 1, 4.3, 4.4, 'c9c6bb', .3], ['pan', 'E', .16, .34, 4.95, 5.05, 'c9c6bb', .3], ['pan', 'E', .66, .84, 4.95, 5.05, 'c9c6bb', .3], ['pan', 'E', .34, .66, 5.55, 5.66, 'c9c6bb', .3], ['pan', 'E', .06, .94, 3.15, 3.85, '9a958a', .28, 'board']])
flats(360439406, 12.2, 4, 'e9e9e4', 'W', 'vinyl', 4.1, w='six', wo=dict(bay=4.1, ww=.95, wh=1.5, sill=.85, k=2, gap=.12), g=dict(k='win', h=3.2, m='brick', mc='7a5a45', w='six', c='eeede7', wo=dict(bay=4.1, ww=.95, wh=1.5, sill=.85, k=2, gap=.12)), gs='A', o=dict(p=1), b=[band(11.8, .5, 'f2f1ec', 'A', .5)], x=[['balc', 'A', 2, 1, 2.9, 'f2f1ec'], ['up', '', [-334.7, -253.6], 8, 3, 'tri', 'f2f1ec'], ['can', '', [-334.7, -253.6], 5.4, 3.2, 3, .35, 'f2f1ec', 2, 'f2f1ec']])
flats(97337951, 12, 4, 'b7afa8', 'E', 'vinyl', 4, w='sashw', wo=dict(bay=4, ww=1, wh=1.4, sill=.9, k=2, gap=.1), par=0, r=hp('5a5a5c', .28, ea=.7), o=dict(p=.9), x=[['balc', 'A', 3, 1, 3.4, 'f1f0eb'], ['gabs', 'A', 9, 4.6, 1.7, '5a5a5c', 'e9e7e0'], ['can', 'E', .4, 4, 2.4, 2.9, .3, '2f4a3c', 2]])
hip(564814124, '7c3b28', 'E', m='brick', rc='4a4644', rs=.3, dorm='hip', chim=1, porch='hood', t='efeee8')
tall(561022913, '2f4560', 'W', rc='3b3b42', t='f2f2ee', dorm='gable', porch='part', rs=.75); tall(561022911, 'bd8726', 'W', rc='4a4340', t='f2f2ee', dorm='gable', rs=.8)
hip(564821988, 'b5a68e', 'E', rc='2f3036', dorm='hip', extra=.5, porch='full', chim=1, pl=dict(s=1, d=2, w=1.8, l=5)); tall(564446777, '7f9684', 'E', rc='3a3d40', t='e2dfb8', dorm='gable', rs=1.25, porch='part'); cape(561022880, '7d746b', 'W', m='cedar', rc='7a5a3c', t='3f4a42', dorm='gable', rs=1.2, porch='full')

# ==== Botsford Street
h(553292079, '7e2f2c', 'E', sty='cape', f=1, extra=.5, rs=.8, attic=1, dorm='gable', rc='55504e', porch='full', pl=dict(s=1, d=2.2, w=1.8, l=7))
b(502764700, 6.6, '7a3b33', 'W', 'brick', w='none', g=None, gs='', par=.4, cop='cfcdc4', hv=9, o=dict(p=0, w='none'), z=[dict(s='W', a=0, b=.35, w='wide', p=1, wo=dict(bay=7, ww=2, wh=1, sill=4)), dict(s='A', a=[100, -987.5], b=70, m='block', c='a98a66', w='none'), dict(s='A', a=[76, -901], b=19, m='block', c='4d5154', w='none'), dict(s='A', a=[122, -902], b=42, m='block', c='4d5154', w='none')], x=[['fins', 'W', 6.5, .5, .12, '65302a', 0, 6.6], ['box', .1, .1, 8, 5, 3.4, '9aa0a0'], ['box', -.5, -.2, 4, 3, 2.6, 'b5b9b8'], ['box', .5, .4, 3, 3, 4.8, 'c9cdcb']])
b(553292218, 5.6, '3a3f46', 'E', 'metal', w='none', t='6d7378', g=dict(k='win', h=4, w='doors', mc='6d7378', m='metal', c='c9cfd0', wo=dict(bay=7.4, ww=4, wh=3.4, sill=.05, glass=80)), gs='E', par=.35, cop='23262a', o=dict(p=.4, w='wide', wo=dict(bay=5, ww=2.2, wh=.8, sill=4)))
b(553292220, 11, '777063', 'E', 'brick', 3, w='sashw', wo=dict(bay=2.9, ww=1.15, wh=2.1, sill=.8), t='e6e4da', o=dict(p=1), g=dict(k='win', h=3.7, w='sashw', mc='777063', c='5b2f28', wo=dict(bay=2.9, ww=1.15, wh=2.1, sill=.7, glass=0)), gs='A', par=.3, cor='bracket', ca=1, cc='4a4744', cop='4a4744', z=[dict(s='N', a=.45, b=.58, g=glass('4a3a34', 3.2)), dict(s='S', a=.1, b=.3, c='93a08d'), dict(s='N', a=.7, b=.9, c='98a391')], x=[['pan', 'S', .9, .97, 4.2, 10, 'ecebe4', .5], ['pan', 'N', .84, .95, 7.6, 9.4, '7a3f7a', .12], ['pan', 'N', .84, .95, 7.6, 8.4, 'd07a35', .13], ['pavilion', 'E', .5, 14, 2, .9, '6f5a44', 1]])
tall(1582527444, '9b8f80', 'W', rc='4a4038', end=2, rs=.7, porch='full', sty='four', dorm='hip'); hip(553292204, 'e8e3ae', 'W', rc='3f4245', dorm='hip', extra=.4, porch='full')
tall(553292166, 'e9eae6', 'W', rc='8a4038', dorm='gable', rs=1.1, porch='hood', xg=2); tall(553292168, 'b0532f', 'W', t='d8c78c', rc='6b6d70', rs=1.15, porch='full'); tall(553292170, 'e6dba6', 'W', rc='55382f', rs=1.2, porch='full', chim=1); cape(559786295, '7a6bb0', 'W', t='9385c6', rc='4a4a50', rs=1.0, dorm='gable', xg=1, porch='part')
tall(553292450, '23262d', 'E', t='f4f4f2', rc='3a3b3f', rs=1.1, porch='full', xg=1)
b(559786222, 4, 'b5c59c', 'E', 'vinyl', f=1, w='sashw', t='f2efdc', wo=dict(bay=2.6, ww=1.1, wh=1.9, sill=.7), r=dict(k='mans', h=3, c='2f4a3a', t='f2efdc', bay=2.9, dw=1.3, arch=1, dc='f0ede0'), par=0, o=dict(p=1), z=[dict(s='E', a=.3, b=.7, w='sashw', wo=dict(bay=1.5, ww=1.2, wh=1.7, sill=.8))], x=[['can', 'E', .5, 2.4, 1.2, 2.8, .25, 'f2efdc', 2]])
b(553292457, 6.4, '58626f', 'E', 'vinyl', 2, w='sashw', t='f3f4f4', wo=dict(bay=3.4, ww=1.2, wh=2, sill=.7), r=hp('3a3b40', .35, ea=.9), par=0, cor='bracket', ca=1, cc='f3f4f4', o=dict(p=.9), x=[['can', 'E', .5, 14, 2.4, 2.9, .4, 'f3f4f4', 6, 'f3f4f4'], *[['pan', q, a_, a_+.03, 0, 6.3, 'f3f4f4', .08] for q in 'NSEW' for a_ in (0, .97)]])

# ==== Connaught Avenue
flats(674022664, 10.8, 4, '7c3c2f', 'S', bay=3.6, b=[band(10.3, .95, 'f2f1ed', 'A', .45)], g=dict(k='win', h=1.9, w='slider', c='eeede7', wo=dict(bay=3.6, ww=1.5, wh=.8, sill=.9)), gs='A', z=[dict(s='S', a=.45, b=.55, w='curtain', c='4f7f86', wo=dict(bay=1.4, ww=1.2, wh=2.4, sill=.2))], x=[['can', 'S', .5, 3, 1.6, 2.6, .2, 'f2f1ed', 2]])
flats(674009071, 9.8, 4, '7a4a32', 'W', bay=3.7, o=dict(p=1, c='a8713f', wo=dict(bay=4.2, ww=1.2, wh=1, sill=1.1)), g=dict(k='win', h=1.9, w='slider', c='eeede7', wo=dict(bay=3.7, ww=1.3, wh=.8, sill=.9)), gs='A', x=[['balc', 'W', 2, 0, 2.8, '3a3230']])
flats(674020040, 6.6, 2, 'e6e6de', 'W', 'vinyl', 3.8, par=0, r=hp('2b3a55', .3, seam=1, ea=.7), g=dict(k='win', h=3.2, m='brick', mc='5a2f2a', w='slider', c='eeede7', wo=dict(bay=3.8, ww=1.7, wh=1.2, sill=.95)), gs='A', x=[['can', 'W', .5, 2.6, 1.3, 2.7, .2, 'f2f1ed'], ['pan', 'W', .47, .53, 0, 2.3, 'efeee9', .1], ['pan', 'W', .47, .53, 3.3, 5.2, '3b4a52', .1]])
b(674020140, 2.9, '6f5a4c', 'S', 'brick', w='slider', wo=dict(bay=4, ww=1.6, wh=1.2, sill=.9), t='eeede7', par=0, r=gab('4a4543', .35, ea=.6), o=dict(p=.6))
bung(674020131, '7a5a4a', 'S', m='brick', end=2, rc='7a6455', chim=1, gar=3.4); cape(674020490, '7fa3b8', 'S', end=2, rc='8a6a50', rs=.75, dorm='hip', porch='part'); hip(674020539, 'eceef0', 'S', rc='a9a9a3', porch='full')

# ==== Highfield Street
flats(674018680, 9.4, 3, '7a4034', 'E', x=[['balc', 'S', 2, 0, 3, 'f0efea']])
tall(553355300, 'efefe9', 'W', m='cedar', rc='3b3d42', t='efe9c8', rs=.95, porch='full', xg=2)
b(565847180, 6.2, '7d828a', 'E', 'vinyl', 2, w='sashw', t='f4f5f5', wo=dict(bay=2.9, ww=1.05, wh=1.7, sill=.8), r=hp('30353f', .7, seam=1, ea=.5), par=0, o=dict(p=.9), x=[['gabs', 'E', 1, 4.6, 2.2, '30353f', 'f4f5f5', 1], ['can', 'E', .5, 11, 2.1, 2.8, .35, 'f4f5f5', 6, 'f4f5f5'], txt('S', .7, 2.6, 3, .5, 'FAMILY DENTAL', '2b3a55', 'f1f2f0')])
flats(1383553368, 18.8, 6, 'c9c7c2', 'W', 'vinyl', 3.9, t='3a3d40', wo=dict(bay=3.9, ww=1.6, wh=1.6, sill=.8), g=dict(k='win', h=3.4, m='brick', mc='6a625a', w='wide', c='2c2f31', wo=dict(bay=3.9, ww=2.4, wh=1.9, sill=.7)), gs='A', cop='3a3d40', o=dict(p=1), x=[['balc', 'A', 3, 1, 3.2, '3a3d40']])
hip(560099361, 'f0f1ee', 'W', rc='6d747b', rs=.35, porch='full', ww=1.05, wh=1.7); tall(564446755, 'eeeeea', 'W', rc='a8323a', rs=1.15, porch='full', dorm='gable')

# ==== John Street
h(575772562, 'e8e3cf', 'S', sty='four', end=2, rs=.55, rc='6b2f33', dorm='gable', porch='full', win=1, ww=.95, wh=1.6)
flats(566441681, 9, 3, 'd9d2c0', 'N', 'vinyl', 3.8, w='sashw', wo=dict(bay=3.8, ww=1, wh=1.4, sill=.9), par=0, r=hp('4d4b49', .3), x=[['balc', 'E', 1, 0, 3.6, '8b8a86']])
flats(674107933, 8.8, 3, 'c7ccce', 'S', 'vinyl', 2.9, w='sashw', wo=dict(bay=2.9, ww=1, wh=1.5, sill=.8), par=0, r=gab('33363b', .75), z=[dict(s='S', a=0, b=1, w='six', wo=dict(bay=2.3, ww=2, wh=1.7, sill=.7))], x=[['gabs', 'S', 3, 2.6, 1.7, '33363b', 'c7ccce']])
flats(674107935, 9, 3, 'bfc3c6', 'S', 'vinyl', 3.2, w='sashw', wo=dict(bay=3.2, ww=1.05, wh=1.5, sill=.8), par=0, r=gab('4b4d50', .7), g=shop('26282a', 3.2, m='brick', mc='5a4038'), gs='S', x=[['pan', 'S', 0, 1, 3.1, 4.5, '9aa0a2', .7, 'metal']])
hip(575994971, '8a6a48', 'S', m='brick', rc='7fa593', t='d9d8d0', dorm='hip', extra=.5, porch='full')
for i_, c_ in ((575994972, '6e3a2d'), (575994973, '6e3a2d'), (575994974, '6a352b')): tall(i_, c_, 'S', m='brick', rc='3c3c3e', dorm='gable', porch='full', chim=1, rs=.8)
cape(566443945, '5a5a42', 'N', m='cedar', rc='3b3b3c', t='e2ddcc', dorm='gable', rs=.85, porch='full', eave=.7); tall(566443944, '39506e', 'N', rc='5a5552', rs=.9, porch='full', xg=1)
b(575772460, 3.6, 'eeeeea', 'S', 'vinyl', w='none', t='d8d8d4', g=dict(k='win', h=3.4, w='doors', c='9a9d9e', wo=dict(bay=9, ww=3, wh=2.9, sill=.05)), par=0, r=hp('3e4043', .3), o=dict(p=.3, w='slider'), x=[txt('S', .5, 3.35, 3.4, .5, 'AUTO REPAIR', 'f2f2ee', 'a32a27')])
b(561660888, 5.2, 'e6e6df', 'N', 'block', w='none', g=None, gs='', o=dict(p=0, w='none'), par=.3, cop='2f6b4d', b=[band(2.9, 2.5, '2f6b4d', 'A', .12)], z=[dict(s='N', a=.72, b=.86, g=dict(k='glass', c='8c2a28', h=2.6))], x=[['pan', 'A', 0, 1, 0, .6, '8f8778', .06, 'stone']], hv=2)
b(564446824, 3.6, 'e9e9e4', 'E', 'vinyl', g=shop('4a4d50', 3, m='brick', mc='7a4a38'), par=.3)
b(561660895, 4.2, '7a3f30', 'N', 'brick', w='none', g=shop('2c2f31', 3), gs='N', par=.5, b=[band(3, 1.2, 'e4e4e0', 'N', .3)], o=dict(p=.3, w='wide'), hv=3)
b(561659292, 8.4, 'd6cdb6', 'N', 'smooth', 2, w='square', t='3a3a38', wo=dict(bay=4.2, ww=1.4, wh=1.4, sill=1.3), g=dict(k='win', h=4, w='punch', c='3a3a38', wo=dict(bay=4.2, ww=1.5, wh=2, sill=.8)), gs='A', o=dict(p=1), par=.5, cor='plain', ca=1, cc='e0d8c4', cop='e0d8c4', b=[band(.3, .6, 'bfb193', 'A', .06), band(4.4, .7, 'bfb193', 'A', .05)], hv=5, x=[['portal', 'N', .5, 6, 10, 1.5, '3b3d3f', None, 4, 6.5], ['pan', 'N', .46, .54, 6.8, 7.8, 'c0703a', 1.56]])
b(71495381, 6.2, 'c9a878', 'N', 'brick', 2, w='sashw', t='eee6d0', wo=dict(bay=3.5, ww=.85, wh=1.4, sill=.85, k=2, gap=.1), r=dict(k='gable', c='45464a', sl=.5, ea=.6), par=0, o=dict(p=1), b=[band(3, .3, 'e6dcc0', 'A', .06)], x=[['gabs', 'N', 3, 6, 2.6, '45464a', 'e6dcc0'], ['can', 'E', .3, 5, 3, 5.6, .4, 'f0ede4', 4]])
hip(575772556, 'a9b0b8', 'S', rc='2f3238', dorm='hip', extra=.5, porch='full'); tall(575772557, 'ecebe6', 'S', rc='5a3a34', brickf='5a332c', dorm='gable', rs=.95); tall(575772464, '355a58', 'S', rc='26282b', rs=1.1, porch='full', f=1, extra=.5, sty='cape')

# ==== Lutz Street
flats(553355458, 8.6, 3, '7d6552', 'W', bay=4, w='sashw', wo=dict(bay=4, ww=1, wh=1.3, sill=.9, k=2, gap=.05), par=0, r=gab('4a3632', .35), z=[dict(s='W', a=.2, b=.32, m='vinyl', c='dcd6b8'), dict(s='W', a=.68, b=.8, m='vinyl', c='dcd6b8')], x=[['gabs', 'W', 2, 7, 2, '4a3632', '7d6552']])
flats(561022892, 8.8, 3, 'a8967c', 'E', 'vinyl', 3.6, w='six', wo=dict(bay=3.6, ww=1.5, wh=1.3, sill=.9), par=0, r=gab('3a3a3c', .5), x=[['gabs', 'E', 2, 5.4, 2.4, '3a3a3c', 'a8967c'], ['can', 'E', .5, 2, 1.1, 2.6, .2, '3a3a3c']])
flats(561022871, 6.4, 2, '8b6650', 'E', bay=4.4, w='picture', wo=dict(bay=4.4, ww=2.6, wh=1.5, sill=.8), b=[band(6.1, .45, 'f0efea', 'A', .4)], z=[dict(s='E', a=.44, b=.56, w='none')], x=[['can', 'E', .5, 2, 1, 2.5, .15, 'f0efea'], ['pan', 'E', .46, .54, 0, 2.3, 'efeee9', .1]])
flats(561022934, 6.4, 2, 'eceeeb', 'W', 'vinyl', 3, w='sashw', wo=dict(bay=3, ww=1, wh=1.5, sill=.8), g=dict(k='win', h=3.2, m='brick', mc='8a3f34', w='sashw', c='eeede7', wo=dict(bay=3, ww=1, wh=1.5, sill=.8)), gs='A', b=[band(6.1, .45, 'f0efea', 'A', .4)], x=[['pan', 'W', .44, .56, 0, 2.3, 'efeee9', .1]])
flats(561022927, 6.4, 2, '8a3f34', 'W', bay=3, w='sashw', wo=dict(bay=3, ww=1, wh=1.5, sill=.8), b=[band(6.1, .4, 'f0efea', 'A', .35)], x=[['portal', 'W', .25, 2.6, 2.8, 1.4, 'efeee9', None, 0]])
b(561022872, 6, 'd3c199', 'E', 'vinyl', 2, w='slider', t='4a3a30', wo=dict(bay=4.5, ww=1.2, wh=1, sill=1), p=.6, par=0, r=gab('3d3330', .75), o=dict(p=.6), z=[dict(s='N', a=.24, b=.28, c='5b4030', w='none'), dict(s='N', a=.5, b=.54, c='5b4030', w='none'), dict(s='N', a=.76, b=.8, c='5b4030', w='none')])
b(560099337, 4, '9a9c98', 'E', 'brick', w='none', g=glass('2f5f8f', 3.2), gs='N', par=.4, o=dict(p=.3, w='wide'))
tall(561022901, 'cbb469', 'E', rc='33363b', rs=1.05, porch='full', dorm=0); tall(561022920, 'dfe3d8', 'W', rc='38393c', t='b9d3bd', rs=1.05, porch='full'); tall(553355444, '4a3a33', 'W', m='cedar', f=3, rc='33343a', rs=1.15, porch='part'); hip(561022868, 'e4e4de', 'E', rc='4a3f3c', brickf='8c3a38', dorm='hip', extra=.5, porch='part')
tall(561022897, 'dcdedd', 'E', gambrel=1, rs=.95, rc='3c3e42', shut='23272e', porch='full', t='efeee8')

# ==== Robinson and Weldon Street
b(560099270, 11, 'a44a35', 'E', 'brick', 3, w='sash', t='cbb79a', wo=dict(bay=2.3, ww=1, wh=1.9, sill=.8), g=shop('1c1d1f', 4), gs='E', par=.4, cor='plain', cc='cbb79a', o=dict(p=.3), b=[band(9.9, .4, 'cbb79a', 'E', .08)], x=[['pan', 'E', 0, .05, 0, 10.8, 'c9b48e', .08, 'brick'], ['pan', 'E', .95, 1, 0, 10.8, 'c9b48e', .08, 'brick']])
tall(561022945, 'ecece8', 'W', rc='5a5a5c', rs=.9, porch='full'); cape(561022933, '1f4f78', 'E', rc='3a3a3c', t='d8dadb', rs=1.2, porch='full'); tall(561022932, 'd9cc78', 'E', rc='5b5a58', t='f2f0e2', rs=.95, porch='full'); hip(561022935, '8fa38c', 'E', rc='4b4a48', dorm='hip', extra=.5, porch='full')
b(553355307, 7.8, '8a8178', 'W', 'board', 2, w='curtain', t='23282b', wo=dict(bay=1.8, ww=1.6, wh=3, sill=.3, glass=200), g=dict(k='glass', c='23282b', h=3.7, rec=1.5, cs=12, cw=.5, cc='8a8178', gl=200), gs='W', z=[dict(s='S', a=0, b=.33, w='square', wo=dict(bay=2.6, ww=.9, wh=.9, sill=2)), dict(s='S', a=.33, b=1, w='ribbon', wo=dict(bay=4, wh=1.8, sill=.9, glass=190))], o=dict(p=.6, w='square'), b=[band(3.7, .7, 'd9cba9', 'W', .1)], par=.4, cop='2b2d2f', x=[['pan', 'A', 0, 1, 0, .7, 'b5ab99', .07, 'stone']], hv=2)
flats(553355313, 10.9, 4, '7a3127', 'W', bay=3.4, w='six', wo=dict(bay=3.4, ww=1.3, wh=1.45, sill=.8), g=dict(k='win', h=1.9, w='slider', c='eeede7', wo=dict(bay=3.4, ww=1.2, wh=.7, sill=.95)), gs='A', o=dict(p=1), b=[band(-.2, .7, 'e6e4dc', 'A', .06)], x=[['portal', 'W', .66, 3, 4.6, 1, '7a3127', None, 0], ['pan', 'W', .54, .78, 2.3, 2.75, '17181a', 1.05], txt('W', .66, 2.52, 2.5, .3, 'APARTMENTS', 'f2f1ea')])
flats(559772712, 12, 4, 'd8cbb8', 'E', 'vinyl', 4, par=0, r=gab('6b655f', .4, ea=.6), g=dict(k='win', h=2.8, m='brick', mc='c2ad86', w='slider', c='eeede7', wo=dict(bay=4, ww=1.6, wh=1, sill=1.1)), gs='A', x=[['balc', 'E', 2, 0, 3.4, 'f1f0eb'], ['gabs', 'E', 4, 4.4, 1.8, '6b655f', 'd8cbb8']])
hip(560099442, 'cfd3d4', 'E', rc='3b3e42', extra=.3, porch='part', dorm=0); tall(560099440, 'a9bccb', 'E', rc='33363c', rs=1.15, porch='full', dorm='gable'); cape(560099441, 'a9c4d6', 'E', rc='a3a7a8', rs=1.1, dorm='gable', porch='part'); tall(560099236, 'b9bec2', 'W', rc='5a4238', rs=1.0, porch='full'); tall(560099240, 'f0f1ee', 'W', rc='2f353d', rs=1.2, porch='full')
tall(560099443, 'eeede8', 'E', rc='55585b', rs=1.25, porch='full', dorm='gable', xg=1) # 86 Weldon: one forum post says it came down in summer 2026; no second source, so it stands, as the register's photograph shows it
if 559772713 in BL: flats(559772713, 9.6, 3, 'b5b1a8', 'E' , 'vinyl', 4, o=dict(p=1))
tall(560099238, 'd5d2c8', 'W', rc='4a4c50', rs=.95, porch='part')

# ==== houses nobody saw: shares of the street's own seen houses (north of Mountain Road and on High Street those of the nearest surveyed neighbour)
def frac(i, salt): return ((i*2654435761 ^ salt*97531) % 1000003)/1000003
def pick(i, salt, a):
    r = frac(i, salt)*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
LUTZ = dict(ty=[('cape', 29), ('tall', 45), ('hip', 18), ('gam', 4)], c=[('ebebe6', 40), ('e3dcc4', 18), ('8a4030', 9), ('4a3a33', 6), ('d3bf78', 4), ('a9adab', 8), ('c5cbbd', 5)], por=.75)
BOTS = dict(ty=[('cape', 38), ('tall', 42), ('hip', 20)], c=[('e9e9e4', 30), ('e6dba6', 14), ('b4b7b8', 15), ('b9c4a8', 13), ('7e2f2c', 5), ('6f7d8c', 5)], por=.75)
JOHN = dict(ty=[('hip', 50), ('tall', 30), ('cape', 20)], c=[('7a4636', 20), ('eceae4', 28), ('a9b0b8', 20), ('41566c', 8), ('6b6a50', 6), ('d6c98a', 4), ('8a3f38', 6)], por=.8)
ARCH = dict(ty=[('tall', 46), ('hip', 34), ('cape', 26)], c=[('e9e9e6', 26), ('d9cfae', 20), ('b9babc', 20), ('8fa9bd', 11), ('8b9a80', 6), ('4a3b34', 5), ('7c3b28', 5)], por=.85)
CONN = dict(ty=[('bung', 60), ('cape', 28), ('hip', 12)], c=[('7a5344', 40), ('e9e9e4', 32), ('93a3ac', 15), ('cfc6a4', 7)], por=.25)
HIGHF = dict(ty=[('tall', 45), ('hip', 40), ('cape', 15)], c=[('ebebe6', 34), ('a9acac', 15), ('8a4436', 20), ('b9ccb8', 8), ('6f8ba3', 12), ('d8cfae', 8)], por=.7)
STREET = [('Lutz', LUTZ), ('Botsford', BOTS), ('John', JOHN), ('Archibald', ARCH), ('Connaught', CONN), ('Highfield', HIGHF), ('Weldon', ARCH), ('Robinson', LUTZ), ('High', JOHN), ('Collishaw', CONN), ('Albert', LUTZ)]
SEGS = {}
for r in RD:
    m_ = re.match(r'^(?:Rue|Avenue) (\w+) (?:Street|Avenue)$', r.get('name') or '')
    if r.get('car') and m_ and m_[1] in dict(STREET):
        for j in range(0, len(r['p'])-2, 2): SEGS.setdefault(m_[1], []).append(r['p'][j:j+4])
OTHER = {q.get('osm') for f_ in glob.glob(ROOT+'/docs/survey/*.json') for q in json.load(open(f_)).get('buildings', [])}
TAGS = {'building', 'addr:city', 'addr:street', 'addr:housenumber', 'addr:postcode', 'addr:province', 'building:levels'}
STATS = []
def near(x, z):
    best = (99, None, 0, 0)
    for n, L in SEGS.items():
        for ax, az, bx, bz in L:
            if min(ax, bx)-45 > x or max(ax, bx)+45 < x or min(az, bz)-45 > z or max(az, bz)+45 < z: continue
            dx, dz = bx-ax, bz-az; l2 = dx*dx+dz*dz or 1; t = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/l2)); d = math.hypot(ax+dx*t-x, az+dz*t-z)
            if d < best[0]: best = (d, n, ax+dx*t, az+dz*t)
    return best
for q_ in BL.values():
    i, p_ = q_['id'], q_['p']
    if i in OTHER or i in HAND or i in LANDMARK or i >= 9000000000 or not (-3100 < p_[0] < 230 and -2150 < p_[1] < 900) or not set(q_['t']) <= TAGS or q_['t'].get('building') not in ('yes', 'house', 'detached', 'residential'): continue
    n = len(p_)//2; x, z = sum(p_[::2])/n, sum(p_[1::2])/n; a, E = walls(p_)
    if not 58 < a < 260: continue
    d, st, px, pz = near(x, z)
    if d > 32 or st in ('Highfield', 'Weldon', 'Robinson', 'Archibald', 'Lutz', 'Botsford', 'High') and z > -130: continue
    if any(abs(v['x']-x) < 13 and abs(v['z']-z) < 13 and v['t'].get('name') for v in PTS): continue
    vx, vz = (px-x)/(d or 1), (pz-z)/(d or 1); e = max(E, key=lambda e: (e[0]*vx+e[1]*vz)*10+min(e[2], 12)*.4+(e[3]*vx+e[4]*vz)*.12); fr = ('S' if e[1] > 0 else 'N') if abs(e[1]) > abs(e[0]) else 'E' if e[0] > 0 else 'W'
    S = dict(STREET)[st]
    if st == 'High' and z < -1400: S = CONN
    STATS.append(i); c = pick(i, 1, S['c']); br = c in ('8a4030', '7a4636', '7c3b28', '7a5344', '8a4436'); k = dict(m='brick' if br else 'cedar' if c in ('4a3a33', '4a3b34') else 'vinyl', rc=pick(i, 4, [('3a3a3d', 7), ('4a4b4e', 5), ('5a463c', 2), ('6b6a68', 1)]), porch=pick(i, 5, [('full', 6), ('part', 3)]) if frac(i, 6) < S['por'] else 'stoop', chim=int(frac(i, 7) < .4), shut='23272e' if frac(i, 11) < .12 and not br else ''); ty = pick(i, 2, S['ty'])
    if ty == 'hip': hip(i, c, fr, **{**k, 'extra': .5 if frac(i, 8) < .5 else 0, 'dorm': 'hip' if frac(i, 8) < .6 else 0})
    elif ty in ('tall', 'gam'): tall(i, c, fr, **{**k, 'dorm': pick(i, 9, [('gable', 3), (0, 7)]), **({'gambrel': 1, 'rs': .95} if ty == 'gam' else {})})
    elif ty == 'bung': bung(i, c, fr, **{**k, 'porch': 'hood' if k['porch'] != 'stoop' else 'stoop', 'end': 2 if frac(i, 8) < .5 else 1})
    else: cape(i, c, fr, **{**k, 'dorm': pick(i, 9, [('gable', 5), (0, 5)])})

# ==== signs by the road
W_, K_ = 'f1efe8', '1b1c1e'
def sign(x, z, yaw, w, H, pn, posts=2, pc='5a5d60', **k): OBJECTS.append(dict(k='mast', x=x, z=z, yaw=yaw, w=w, h=H, posts=posts, pc=pc, pn=pn, **k))
sign(27.5, -944, 195, 5.6, 8, [[5.8, 7.9, '17181a', [['SPEEDY GLASS', W_, .55, .5, 'sans']]]], 1, '3a3d40'); sign(-736.4, -220.6, 163, 3, 7, [[0, 7, '1f2c4e', [['CREDIT UNION', W_, .85, .08, 'sans'], ['ADVANCE SAVINGS', W_, .75, .07, 'sans'], ['ATM', W_, .5, .07, 'sans']]]], 2, '1f2c4e', slab='1f2c4e')
sign(68.2, -1053.5, 12, 2, 4.4, [[2.2, 4.4, W_, [['BOTSFORD', K_, .75, .22, 'sans'], ['SERVICES', K_, .4, .2, 'sans']]]], 2, '26282a'); sign(-1076.5, -600.5, 90, 2.2, 5.6, [[3.4, 5.6, '1f4a38']], 1, '1f4a38'); sign(-1204, -588.5, 90, 2, 6, [[4.6, 6, W_], [3.6, 4.5, W_, [['AUTO REPAIR', '27487f', .5, .5, 'sans']]]], 1, '2f5a9a')
sign(-709.6, -64.5, 163, 1.6, 2.6, [[.3, 2.6, '17181a', [['90', W_, .75, .3, 'sans'], ['punch', W_, .4, .22, 'sans']]]], 2, '17181a'); sign(-1160, -579, 75, 2.4, 5, [[1.6, 5, '17181a']], 2, '17181a')
print('central: houses by shares', len(STATS), {s: sum(1 for i in STATS if near(BL[i]['p'][0], BL[i]['p'][1])[1] == s) for s, _ in STREET}) if __name__ == '__main__' else None
