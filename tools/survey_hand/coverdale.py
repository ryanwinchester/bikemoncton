"""Hand readings of docs/survey/coverdale.json. The old houses, the flats at 705, 727 and 771, number 754 and the dairy farm are modelled in src/buildings/landmarks-coverdale*.js.
Houses known only from above get their measured ridge height, storeys and roof colour; their walls follow the shares counted on Hillsborough Road. Signs stand on the measured edge of the road."""
import glob, importlib.util, json, math, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
_s = importlib.util.spec_from_file_location('riv_tools', ROOT+'/tools/survey_hand/riverview.py'); R = importlib.util.module_from_spec(_s); _s.loader.exec_module(R) # its helpers, in a copy of our own
D = json.load(open(ROOT+'/docs/survey/coverdale.json')); M = json.load(open(ROOT+'/docs/survey/src/coverdale-measured.json')); BL = R.BL; W, K = R.W, R.K
_js = ''.join(open(f).read() for f in glob.glob(ROOT+'/src/buildings/landmarks-coverdale*.js')+glob.glob(ROOT+'/src/buildings/landmarks-riverview*.js'))
LANDMARK = {b['osm']: b.get('name') or 'by hand' for b in D['buildings'] if str(b['osm']) in _js}
HAND, OBJECTS, AREA = {}, [], []
b, flats, shop, dock, win, band, gab, hip, T, P, SL, one = R.b, R.flats, R.shop, R.dock, R.win, R.band, R.gab, R.hip, R.T, R.P, R.SL, R.one
R.HAND = {}; R.OBJECTS = OBJECTS

# ---------- the measured road (table EDGE of src/core/coverdale.js)
EDGE = json.loads(re.search(r'export const EDGE = (\[\[.*?\]\]);', open(ROOT+'/src/core/coverdale.js').read()).group(1))
def edge(x, k):
    for a, c in zip(EDGE, EDGE[1:]):
        if c[0] <= x: t = max(0, (a[0]-x)/(a[0]-c[0])); return a[k]+(c[k]-a[k])*t
    return EDGE[-1][k]
LN = sorted({(r['p'][i], r['p'][i+1]) for r in R.RD if r.get('car') and (r.get('name') or '').startswith('Coverdale Road') for i in range(0, len(r['p']), 2)}, reverse=True)
def at(x, o=0): # o metres south of the map's line: x, z, normal to the south
    for a, c in zip(LN, LN[1:]):
        if c[0] <= x or c is LN[-1]:
            dx, dz = c[0]-a[0], c[1]-a[1]; l = math.hypot(dx, dz)
            if l < .05: continue
            t = (a[0]-x)/(a[0]-c[0]); nx, nz = dz/l, -dx/l; return a[0]+dx*t+nx*o, a[1]+dz*t+nz*o, nx, nz
def road(x, side, off): # off metres outside the kerb: x, z, heading of the road
    k = edge(x, 2)+off if side == 'S' else edge(x, 1)-off; X, Z, nx, nz = at(x, k); return X, Z, math.degrees(math.atan2(nz, nx)) % 360
def sgn(x, side, off, w, H, pn, turn=0, **k): X, Z, y = road(x, side, off); R.sign(X, Z, (y+turn) % 360, w, H, pn, **k)

# ---------- buildings
b(332980803, 4.4, 'eceeea', 'N', 'block', g=dock(3.4, 'd9dcda'), gs='E', t='2b2d2f', par=.4, cop='b32a2e', rf='7f8f94', b=[band(3.6, .9, 'b32a2e', 'A', .22)], z=[dict(s='N', a=0, b=.3, g=shop('2b2d2f', 3.3)), dict(s='N', a=.7, b=1, g=shop('2b2d2f', 3.3))], x=[T('N', .5, 4.05, 6, .6, '330 COVERDALE', W, None, .26)])
b(658461465, 4.4, '8a5a40', 'N', 'brick', w='none', t='b98a58', gs='', o=dict(p=0), par=.5, cop='3a2c26', hv=5, z=[dict(s='N', a=.02, b=.9, w='none')], x=[*[P('N', .04+i*.16, .15+i*.16, .3, 3.6, 'b98a58', .06) for i in range(5)], ['glazed', 'N', .4, .55, .1, 2.7], ['glazed', 'E', .2, .8, .1, 2.7], T('N', .15, 3.9, 5, .7, 'SUBWAY', 'f0c22c', K, .14), T('N', .48, 3.9, 5, .7, 'CIRCLE K', W, 'b3262a', .14)])
b(343578998, 4.6, 'c9c7bf', 'N', 'smooth', w='none', t='1f78c8', o=dict(p=0), par=.4, cop='b9b7af', rf='eef0ee', hv=2, x=[['glazed', 'N', .35, 1, .2, 3], ['glazed', 'W', 0, .5, .2, 3], P('N', .35, 1.0, 3.2, 5.2, '1f78c8', .5), P('W', 0, .4, 3.2, 5.2, '1f78c8', .5), T('N', .68, 4.2, 4, 1.3, 'BMO', W, None, .54), T('W', .2, 4.2, 3.4, 1.2, 'BMO', W, None, .54)])
b(332979093, 4.2, 'd4d1c8', 'N', 'smooth', g=shop('8f3a34', 3), gs='F', par=.4, cop='8d8a82', rf='5d6a72', b=[band(3.05, .95, 'c8322e', 'FEW')], x=[T('F', .5, 3.52, 5, .7, 'CIRCLE K', W, 'c8322e', .17)])
R.HAND[658461449] = dict(only=1, canopy='2a2f6e')
b(658461448, 3.1, 'eef0ec', 'N', 'vinyl', w='sashw', wo=dict(bay=3.3, ww=1, wh=1.75, sill=.6), p=.9, t=W, o=dict(p=.95), par=0, r=hip('3a3634', .55, .7), x=[*[P('W', (i+.5)/5+s*.055-.012, (i+.5)/5+s*.055+.012, .6, 2.4, '1d2023', .05) for i in range(5) for s in (-1, 1)], ['can', 'F', .5, 2.4, 1.2, 2.6, .25, '2f2a28', 2, W]])
b(284161337, 3.7, '1f4f3c', 'S', 'rib', g=dock(3.3, 'd9dbd8'), gs='F', par=0, t='d9dbd8', r=gab('b4bab8', .2, .4, seam=1), x=[['glazed', 'F', .02, .16, .9, 2.6], T('F', .5, 3.5, 8, .6, 'WONDER AUTO & TIRE', W, '1f4f3c')])
b(180421422, 6, '2f5a48', 'E', 'rib', w='none', t='2f5a48', o=dict(p=0), par=.35, cop='255541', rf='76787a', hv=10, b=[[-.4, 2.8, .05, 'b3a184', 'A']], z=[dict(s='S', a=0, b=1, c='b3a184', m='brick'), dict(s='F', a=.02, b=.2, c='b3a184', m='brick')], x=[P('E', .42, .72, 3.4, 5.4, 'a9b0a6', .2), ['glazed', 'E', .45, .53, .1, 3], ['glazed', 'E', .6, .68, .1, 3], ['can', 'E', .56, 22, 2.4, 3.1, .35, '255541', 4, '255541']]) # empty since 2024: a blank board where the name was
b(674007547, 6.6, '73403a', 'N', 'brick', 2, w='sashw', wo=dict(bay=3.4, k=2, gap=.12, ww=.8, wh=1.4, sill=.9), p=1, g=win(W, 3.2, 'sashw'), gs='F', o=dict(p=.6), par=.4, cop='6b7a8a', rf='cfd3d0', b=[band(3.3, 3.6, '8d9cac', 'A', .02)], tp=dict(m='smooth', c='8d9cac'), x=[P('E', .44, .56, .8, 5.6, W, .05), P('E', .455, .545, 1, 5.3, '27303a', .08), ['can', 'F', .5, 3, 1.4, 2.6, .25, W, 2, W]])
b(280669380, 3.9, '8a6a55', 'N', 'brick', g=shop('22305a', 3), gs='F', par=.4, cop='22305a', rf='3d4146', hv=3, b=[band(3, 1, '22305a', 'FEW', .45)], x=[T('F', .24, 3.5, 7, .62, "WALTON'S BAKE SHOP", K, 'e8c23a', .48), T('F', .74, 3.5, 6.6, .62, 'DAMASCUS COFFEE', K, 'e8c23a', .48)])
flats(638300787, 9.3, 3, 'b9ad97', 'E', 'vinyl', 4, w='sashw', wo=dict(bay=4, k=2, gap=.12, ww=.8, wh=1.25, sill=.9), t='eceee8', g=dict(k='win', h=2.9, m='brick', mc='6d4035', w='sashw', c='eceee8', wo=dict(bay=4, k=2, gap=.12, ww=.8, wh=1.25, sill=.9)), gs='A', z=[dict(s=q, a=a_, b=a_+.09, c='6d4035', m='brick') for q in 'EW' for a_ in (.0, .3, .6, .91)], par=0, r=hip('5a4c42', .42, .7), x=[['balc', 'A', 3, 1, 3, W, 1], ['gabs', 'A', 5, 5, 1.9, '5a4c42', W]])
flats(674008013, 5.9, 2, 'eceeec', 'S', 'vinyl', 3.4, par=0, r=gab('b9c1c5', .3, .5), t='f2f2ee', b=[[-.6, 1.5, .06, '8a6a50', 'A']])
b(674007718, 3.6, '6a4a40', 'S', 'brick', g=win(W, 3), gs='SW', t=W, o=dict(p=.2), par=.4, cop='4a3a34', rf='6d6f6e', b=[band(3, .75, '24459a', 'SW', .6), band(3.3, .14, 'e8c23a', 'SW', .63)], x=[['box', 0, 0, 9, 8, .6, '8f9698'], T('F', .3, 3.52, 4, .4, "DOOLY'S", W, None, .68), T('F', .75, 3.52, 5, .4, 'FRENCH FRIES', W, None, .68)])
b(638305078, 3.9, 'eceeec', 'S', 'vinyl', w='none', t='f0f0ec', o=dict(w='square', wo=dict(bay=4.4), p=.6), par=0, r=gab('3f4246', .84, .4), x=[['can', 'F', .4, 3, 1.3, 2.6, .5, W], P('F', .345, .455, 0, 2.2, '8b9296'), T('F', .4, 3.35, 5, .5, 'LIONS COMMUNITY CENTRE', '24459a', W, .1), P('F', .58, .66, 2.5, 3.9, '24459a', .09), P('F', .595, .645, 2.75, 3.65, 'e8c23a', .11)])
b(674007528, 3.4, '8f9490', 'S', 'vinyl', g=win(W, 2.8), gs='F', t=W, o=dict(p=.3), par=0, r=gab('a5a9a9', .34, .5, seam=1), x=[T('F', .5, 3.7, 5.6, .7, 'OLD TIME MEAT MARKET', W, 'b3262a', .12), T('F', .2, 2.95, 2.6, .45, 'FRESH MEAT', W, 'b3262a', .12), T('F', .8, 2.95, 2.6, .45, 'DELI', W, 'b3262a', .12)])
b(638305073, 3.6, 'cfd0c8', 'W', 'rib', g=dock(3, 'e6e8e6'), gs='F', par=0, r=gab('9aa09c', .3, .4, seam=1), t=W)
b(638305067, 3.6, 'd9cba8', 'S', 'smooth', g=shop('3a4a58', 2.8), gs='FE', par=0, r=hip('a39479', .42, .8), b=[band(2.75, .75, '2f6fa8', 'FE')], x=[T('F', .5, 3.13, 7, .55, 'VOGUE OPTICAL', W, None, .18), T('E', .3, 3.13, 7, .55, 'VOGUE OPTICAL', W, None, .18)])
b(280670798, 3.6, 'b9884a', 'S', 'smooth', g=win('4a352a', 3), gs='F', t='7a4a36', o=dict(p=.5, w='wide', wo=dict(bay=4.4, ww=1.8, wh=1.4, sill=.9)), par=0, r=hip('b9c4c8', .5, .7), b=[[-.4, 1.2, .08, '7a4a36', 'A']], x=[['can', 'F', .5, 3.4, 1.6, 2.7, .4, '7a4a36', 2, '7a4a36'], T('F', .5, 3.25, 5, .5, '721', W, None, .12)])
b(139540473, 5.4, 'e9e4d8', 'N', 'brick', w='slot', wo=dict(bay=5.4, ww=2.6, wh=.7, sill=2.3), p=.8, t='26282a', g=None, gs='', o=dict(p=.6), par=.5, cop='1c1d1f', rf='c3c9c9', hv=5, b=[band(3.2, 2.7, '8b8982', 'A', .08)], x=[*[['glazed', q, a_, a_+.12, .1, 2.8] for q in 'NE' for a_ in (.03, .85)], *[['fins', q, 26, .5, 1.1, 'aab0b4', -.2, 6.3] for q in 'NE'], T('N', .5, 4.4, 9, .8, "KING'S KROWN BARBERSHOP", W, '26282a', .14), T('E', .5, 4.4, 5, .8, '720', W, None, .14)])
b(673261465, 3.3, 'f0f1ee', 'S', 'vinyl', w='sashw', p=.8, t=W, g=win(W, 2.7, 'sashw'), gs='F', o=dict(p=.7), par=0, r=gab('4b4f52', .95, .4), x=[T('F', .5, 3.1, 5, .5, 'KANG MOTORS', 'e07a26', '1c1d1f', .1)])
flats(656311681, 5.3, 2, '7a3d32', 'N', 'brick', 4, par=0, r=hip('7a6d62', .15, .8), t=W, z=[dict(s='F', a=.46, b=.54, w='wide', wo=dict(bay=3, ww=2.2, wh=1.8, sill=.4))], x=[['can', 'F', .5, 3, 1.4, 2.7, .25, W]]) # 6.9 m to the ridge (LiDAR): two low storeys, not three
b(673260617, 3.1, 'cfccc2', 'N', 'vinyl', w='sashw', wo=dict(bay=3.4, k=2, gap=.1, ww=.8, wh=1.3, sill=.8), p=.95, t=W, o=dict(p=.85), par=0, r=hip('55585a', .5, .6), x=[['gabs', 'F', 1, 6, 2.6, '55585a', 'cfccc2'], ['can', 'F', .5, 4, 2.4, 2.6, .4, W, 2, W]])
b(673260373, 3, 'cfccc2', 'S', 'vinyl', w='slider', wo=dict(bay=4, ww=1.6, wh=1.2, sill=.9), p=.9, t=W, o=dict(p=.8), par=0, r=gab('7d6a5a', .42, .6), x=[['gabs', 'S', 3, 9, 3.2, '7d6a5a', 'cfccc2']])
R.HAND[549151084] = dict(only=1, canopy='f2f2ee')
b(549151086, 4.1, 'cfccc2', 'S', 'smooth', g=shop('c9a21c', 3), gs='F', par=.5, cop='b9b6ac', rf='8a8580', hv=2, b=[band(3.1, .8, 'f2f2ee', 'FE'), band(3.45, .16, 'c9a21c', 'FE', .18)], x=[T('F', .5, 3.35, 4, .5, 'SHELL', 'b3262a', None, .2)])
b(656361619, 4.4, 'cfd2ce', 'S', 'metal', g=dock(3.8, 'b9bdb8'), gs='F', par=0, r=gab('dcdcd6', .4, .4, seam=1))
def h(i, c, fr, sty, f, rc, **k): R.HAND[i] = {**dict(house=1, only=1, sty=sty, f=f, m='vinyl', c=c, t='f0f0ec', rc=rc, porch='stoop', front=fr, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
h(673260334, 'd9d8d2', 'W', 'bung', 1, 'a9b1b5', end=2, rs=.3, semi=1, porch='hood')
h(673261842, 'a3978a', 'S', 'new2', 2, '8a8079', rs=.45, porch='hood', gar=3.5, stone='8a5a4c')
h(659550407, 'eceee9', 'S', 'bung', 1, '77787a', rs=.42, end=2, porch='part', chim=1)
HAND.update(R.HAND)

# ---------- everything measured from the air only
from random import Random
SIDE = [('eceeec', 30), ('bfae92', 7), ('a58f74', 6), ('8d7560', 5), ('e6dfb8', 8), ('e3d8bc', 8), ('9ba1a4', 10), ('83898c', 6), ('9db0bf', 6), ('8d9b86', 5), ('8f4a3e', 4), ('4f6376', 3), ('cfd3cf', 2)]
def pick(r, L): t = r.random()*sum(w for _, w in L); return next(v for v, w in [(v, sum(q[1] for q in L[:i+1])) for i, (v, _) in enumerate(L)] if t <= w)
def rich(c): # the photo's roof colours are washed out by haze: a little darker, a little stronger
    v = [int(c[i:i+2], 16) for i in (1, 3, 5)]; m = sum(v)/3; return ''.join(f'{max(0, min(255, int((m+(q-m)*1.15)*.9))):02x}' for q in v)
KNOWN = {q['osm'] for q in D['buildings']}
for k, q in M.items():
    i = int(k); ty = BL.get(i, {}).get('t', {}).get('building')
    if i in KNOWN or i in HAND or i not in BL or q.get('gone') or str(i) in _js or ty in ('roof', 'garage', 'shed', 'barn', 'silo', 'apartments', 'retail', 'commercial', 'church') or not q.get('ridge_m') or q['area'] < 48 or q['area'] > 330 or not q.get('roof'): continue
    r = Random(i); a, l = R.walls(BL[i]['p']); lo, hi = sorted(q['size']); hw = lo/2; fr = R.front(dict(osm=i, front='N' if q['side'] == 'S' else 'S')); rc = rich(q['roof']); rg = q['ridge_m']
    if ty == 'static_caravan' or lo < 5.8 and hi > 11: h(i, pick(r, SIDE), fr, 'bung', 1, rc, rs=max(.18, min(.4, (rg-3.1)/hw)), eave=.2, lift=.45); continue
    f = 1 if rg < 6.8 else 1.5 if rg < 8.7 else 2; end = 2 if r.random() < .15 else 1; g = 5.6 if hi > 15 and r.random() < .6 else 3.5 if hi > 12.5 and r.random() < .5 else 0
    sty = 'bung' if f == 1 else ('cape' if r.random() < .55 and lo < 9.5 else 'split') if f == 1.5 else 'four' if end == 2 and hi/lo < 1.35 else 'gable' if lo < 8.5 else 'new2'
    wall = {'bung': 3.3, 'cape': 3.9, 'split': 4.6, 'four': 6, 'gable': 6, 'new2': 6}[sty]; rs = max(.3, min(1.1 if sty in ('cape', 'gable') else .75, (rg-wall-.3)/hw))
    h(i, pick(r, SIDE), fr, sty, f, rc, m='vinyl' if r.random() > .06 else 'brick', rs=round(rs, 2), end=end, gar=g, chim=int(r.random() < .35), porch=r.choice(['stoop', 'stoop', 'hood', 'hood', 'part', 'full']), shut='23272e' if r.random() < .12 else '', dorm='gable' if sty == 'cape' and r.random() < .4 else 0)
    HAND[i] = R.HAND[i]

# ---------- signs at the road
sgn(-1008, 'S', 4.2, 1.8, 2.4, [[1.1, '2b2d2f', one('MINDFIT', W)]], turn=0); sgn(-985, 'S', 3.6, 2.6, 3.2, [[1.1, W, one("BOB'S", '1f6b45')], [1, K, one('BIKES · REPAIRS', 'f0a02c', 'led', .3)]], pc='2b2d2f')
sgn(-861, 'S', 5, 2.4, 2.6, [[1.3, '1f4a38', one('GOLF CLUB', 'e8d9a0', 'serif', .34)]], pc='3a3028'); sgn(-838, 'S', 5, 2.6, 2.2, [[1.4, K, one('BELLA CASA', 'd8b65a', 'serif', .36)]], pc='1c1d1f', turn=75, base='8a8274')
sgn(-1118, 'S', 4, 2.8, 6.2, [[1.7, 'c4302e', one('GRILL & CHILL', W, 'sans', .34)], [1.3, K, one('BLIZZARD SEASON', W, 'read', .34)]], posts=1, pc='1c1d1f'); R.sign(-1181, 2166, road(-1181, 'S', 4)[2], 2, 5.8, [[1.2, 'c8322e', one('CIRCLE K', W, 'sans', .34)], [1, W, one('151.9', K, 'led', .6)], [1.2, '2a2f6e', one('IRVING', W)]], pc=W)
sgn(-1269, 'S', 4, 1.6, 4.4, [[1.6, 'e3b52f', one('TIRES', K, 'sans', .34)]], posts=1, pc='8d9290'); R.sign(-1281, 2217.5, road(-1281, 'S', 4)[2]+90, 3.6, 2.4, [[1.5, '1f4a38', ['LIFETIME', W, .68, .3, 'sans'], ['TAX SERVICES', W, .3, .24, 'sans']]], pc=W)
sgn(-1342, 'S', 4, 2.2, 1.8, [[1, W, one('MARKET', '7a3b33', 'sans', .4)]], pc=W); sgn(-1352, 'S', 4, 1.8, 1.9, [[1.1, W, one('350', '1f4a38')]], pc=W); sgn(-1362, 'S', 4.5, 1.7, 1.7, [[.9, '1f4a38', one('OFFICE', W, 'sans', .4)]], pc='3a3028')
sgn(-1420, 'S', 4, 2, 4.2, [[1, '24508f', one('HOMESTEAD', W, 'serif', .34)], [.9, W, one('BREAKFAST', '24508f', 'sans', .34)]], posts=1, pc='8d9290'); sgn(-1444, 'S', 4, 3, 2.2, [[1.2, '26282a', one("STEVE'S DINER", 'd8443c', 'sans', .4)]], pc='26282a')
sgn(-1484, 'S', 3, 3, 1.7, [[1, 'e4dfd2', one('378', '5f564e')]], pc='5f564e'); sgn(-1492, 'S', 3.4, 1.7, 3.2, [[1.5, '17181a', one("KWONG'S", W, 'sans', .3)]], posts=1, pc='17181a'); sgn(-1575, 'S', 4.5, 2.2, 1.8, [[1, W, one('406', '2b2d2f')]], pc=W)
sgn(-1516, 'N', 4.6, 3.2, 6.4, [[1.6, 'b0302c', one('CHOCOLATE RIVER', W, 'serif', .34)], [.75, W, one('HOLY WHALE', K, 'sans', .5)], [.75, W, one('RISTORANTE', K, 'sans', .5)], [.75, W, one('GIFTS', K, 'sans', .5)]], pc='b0302c')
sgn(-1655, 'N', 4.5, 3, 3.4, [[1.6, W, ['WONDER', '1f4f3c', .7, .34, 'sans'], ['AUTO & TIRE', '1f4f3c', .3, .28, 'sans']]], pc='1f4f3c'); sgn(-1712, 'S', 5, 2.2, 6.2, [[2, 'b3262a', one("MCDONALD'S", 'f0c22c', 'sans', .3)]], posts=1, pc='8d9290')
sgn(-1628, 'S', 5, 2.4, 6.6, [[1.4, W, one('IRVING', '2a2f6e')], [1.2, 'c8322e', one('CIRCLE K', W)], [1, K, one('SUBWAY', 'f0c22c')]], pc=W, slab=W); sgn(-1688, 'S', 6, 3.2, 7.4, [[1.6, '1f6b44', one('DOLLARAMA', 'f0c92c', 'sans', .4)], [.8, W, one('CIBC', '8a1f2b')], [.8, W, one('H&R BLOCK', '1f7a3a')], [.8, W]], pc='6a4f3c')
sgn(-1752, 'S', 5, 3, 7.4, [[1.2, 'a8202c', one('TIM HORTONS', W, 'sans', .5)], [1.1, 'b3262a', one('DRIVE THRU', W, 'sans', .4)]], pc='8d9290', top='half', topc='e8d9b0'); sgn(-1780, 'S', 6, 3.2, 7.6, [[2, 'b3262a', one("WENDY'S", W, 'sans', .4)], [1.2, W, one('FRESH NEVER FROZEN', K, 'read', .34)]], pc='b3262a')
sgn(-1858, 'S', 6, 6, 8, [[2, 'f0c62c', ['JEAN COUTU', 'b3262a', .64, .4, 'sans'], ['PHARMACY', 'b3262a', .24, .22, 'sans']]], pc='5a3c2c', pw=.7); sgn(-2182, 'S', 6, 2.4, 9, [[4, 'b3272d', ['SHOPPERS', W, .66, .13, 'sans'], ['DRUG MART', W, .44, .13, 'sans']]], pc=W)
sgn(-2300, 'S', 6, 2.4, 5.4, [[1.4, 'c22f33', one('GAS BAR', W)], [1.2, W, one('151.9', K, 'led', .6)]], pc=W); sgn(-2460, 'S', 6, 3, 7, [[1, '3a3d40', one('620', W, 'sans', .6)], *[[.55, W, one(t, K, 'sans', .55)] for t in ("READ'S", 'BARBER', 'TAILOR', 'OPTICIAN', 'TRAVEL', 'TAX', 'CLINIC', 'FLORIST')]], pc='8d9290')
sgn(-2614, 'S', 4, 1.9, 2.9, [[1.2, '4a2f6a', one('SILVERY MOON', W, 'serif', .28)]], pc='4a2f6a'); sgn(-2655, 'S', 3.6, 1.8, 2.4, [[1, W, one('GIFTS', '2f6b45', 'serif', .4)]], pc=W); sgn(-2750, 'S', 4.4, 2.2, 2.4, [[1.1, '2a5fa8', one('OFFICES', W, 'sans', .4)]], pc=W); sgn(-2820, 'S', 4, 1.8, 3, [[1.4, W, one('710', '22305a')]], pc=W)
R.sign(-2779, 2893, road(-2779, 'N', 5)[2], 2.2, 5, [[1.6, W, one('LIONS CLUB', '24459a', 'sans', .28)], [1.1, W, one('BINGO TUESDAY', K, 'read', .28)]], clad='24459a', pc='24459a'); sgn(-2945, 'N', 5, 1.8, 3.8, [[1.6, 'b3262a', one('MEAT MARKET', W, 'sans', .24)]], posts=1)
sgn(-2984, 'N', 5, 3, 6.4, [[1.2, W, one('VOGUE PLAZA', '2f6fa8', 'sans', .5)], *[[.7, W] for _ in range(4)]], pc=W, cap='f0f0ec'); sgn(-3066, 'N', 5, 2.4, 4.6, [[2, W, one('721', '2a5fa8', 'sans', .5)]], pc=W); sgn(-3180, 'S', 6, 2.6, 6.6, [[1.7, 'c5282f', one('PETRO', W, 'sans', .4)], [1.3, W, one('151.9', K, 'led', .6)], [.9, 'a8202c', one('TIM HORTONS', W)]], pc=W)
sgn(-3260, 'N', 5, 2.6, 4.4, [[1.6, K, one('KANG MOTORS', 'e07a26', 'sans', .34)]], posts=1); sgn(-3400, 'N', 5, 1.4, 1.6, [[.8, '45474b', one('771', W)]], pc='45474b'); R.sign(-5328, 4452, 90, 2.2, 6, [[1.6, 'e8c02a', one('SHELL', 'b3262a', 'sans', .34)], [1.3, W, one('151.9', K, 'led', .6)]], pc=W)
R.oval(-1245.5, 2159, 60); R.oval(-2990.5, 2952, 160)
# canopies: coloured lines, the islands at 414
def lines(i, y, hh, c): # a line round the edge of the canopy with footprint i
    p = BL[i]['p']; n = len(p)//2
    for k in range(n):
        x0, z0, x1, z1 = p[2*k], p[2*k+1], p[(2*k+2) % (2*n)], p[(2*k+3) % (2*n)]; OBJECTS.append(dict(k='box', x=round((x0+x1)/2, 2), z=round((z0+z1)/2, 2), yaw=round(math.degrees(math.atan2(z1-z0, x1-x0)) % 360, 1), hl=round(math.hypot(x1-x0, z1-z0)/2+.06, 2), hw=.06, y=y, h=hh, c=c))
lines(658461449, 4.42, .14, 'c2265c'); lines(549151084, 4.5, .3, 'c9a21c'); R.canopy(-2284, 2762, 343, 9, 4, W, 'c22f33'); R.canopy(-1622, 2496, 323, 9, 4.4, W, 'd2502c', n=3)
def pumps(x, z, yaw, us, vs=(0,)): # islands with two pumps each under a mapped canopy: metres along and across its axis
    for u in us:
        for v in vs: R.bx(x, z, yaw, u, v, 1.9, .5, -.3, .48, 'b9b7b0'); R.bx(x, z, yaw, u-.9, v, .4, .28, .18, 1.7, 'e6e8e8'); R.bx(x, z, yaw, u+.9, v, .4, .28, .18, 1.7, 'e6e8e8'); R.bx(x, z, yaw, u-.9, v, .42, .3, 1.88, .2, '2a2f6e'); R.bx(x, z, yaw, u+.9, v, .42, .3, 1.88, .2, '2a2f6e')
_p = BL[658461449]['p']; _e = max(R.walls(_p)[1], key=lambda e: e[2]); pumps(sum(_p[::2])/(len(_p)//2), sum(_p[1::2])/(len(_p)//2), math.degrees(math.atan2(_e[0], -_e[1])) % 360, (-5, 0, 5))
_p = BL[549151084]['p']; pumps(sum(_p[::2])/(len(_p)//2), sum(_p[1::2])/(len(_p)//2), 268, (-3.5, 3.5))
# amber boxes over the four crossings outside signals; masts behind the kerbs
for x in (-880, -1533, -1691, -2643):
    for side, k in (('S', -1), ('N', 1)) if x == -880 else (('S', 1), ('N', -1)): # Golf Club Road joins just east of the first
        a = road(x+3.4*k, side, 2.3 if side == 'S' or -3600 < x < -1433 else 1); c = at(x+3.4*k, (edge(x, 2)-4.2) if side == 'S' else edge(x, 1)+4.2); OBJECTS.append(dict(k='pedarm', x=round(a[0], 2), z=round(a[1], 2), x2=round(c[0], 2), z2=round(c[1], 2)))
