"""Hand readings of docs/survey/riverview.json: Coverdale Road, Gunningsville and Findlay Boulevard, Hillsborough Road, Pine Glen, Trites, Whitepine, Pinewood, Buckingham and the other
roads of Riverview, with Milner Road. The places people know are modelled in src/buildings/landmarks-riverview*.js. Houses: house() reads the survey's own fields; b(), flats() are set by hand."""
import json, math, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SV = json.load(open(ROOT+'/docs/survey/riverview.json'))['buildings']; BL = {q['id']: q for q in json.load(open(ROOT+'/public/data/buildings.json'))}; RD = json.load(open(ROOT+'/public/data/roads.json'))
W, K = 'f0f0ec', '1c1d1f'; HAND, OBJECTS, AREA = {}, [], []
_js = ''.join(open(ROOT+f'/src/buildings/landmarks-riverview{s}.js').read() for s in ('', '-civic', '-shops', '-flats'))
LANDMARK = {b['osm']: b.get('name') or 'by hand' for b in SV if str(b['osm']) in _js}
hx = lambda c: (c or '').lstrip('#').lower() or None
DEG = {q: i*45 for i, q in enumerate(('N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'))}
def walls(p):
    n = len(p)//2; a = sum(p[2*i]*p[(2*i+3) % (2*n)]-p[(2*i+2) % (2*n)]*p[2*i+1] for i in range(n))/2; E = []
    for i in range(n):
        x0, z0, x1, z1 = p[2*i], p[2*i+1], p[(2*i+2) % (2*n)], p[(2*i+3) % (2*n)]; l = math.hypot(x1-x0, z1-z0)
        if l > .2: dx, dz = (x1-x0)/l, (z1-z0)/l; E.append(((dz, -dx) if a > 0 else (-dz, dx))+(l, (x0+x1)/2, (z0+z1)/2))
    return abs(a), E
def front(b): # the compass letter of the wall that looks the way the survey says, longest first
    m = re.match(r'(NNW|NNE|SSE|SSW|NW|NE|SW|SE|N|E|S|W)\b', b.get('front') or ''); d = DEG.get({'NNW': 'NW', 'NNE': 'N', 'SSE': 'S', 'SSW': 'S'}.get(m.group(1), m.group(1)) if m else 'S', 180); v = (math.sin(math.radians(d)), -math.cos(math.radians(d)))
    nx, nz, *_ = max(walls(BL[b['osm']]['p'])[1], key=lambda e: (e[0]*v[0]+e[1]*v[1])*12+min(e[2], 14)*.35); return ('S' if nz > 0 else 'N') if abs(nz) > abs(nx) else 'E' if nx > 0 else 'W'

# ---------- houses: read from the survey's fields
def h(i, c, fr, sty='gable', f=2, m='vinyl', rc='3a393b', t='f0f0ec', porch='stoop', **k):
    HAND[i] = {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, front=fr, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
def house(b):
    ro, cl = b.get('roof') or {}, b.get('cladding') or {}; form = (ro.get('form') or '').lower(); fe = ' '.join(b.get('features') or []).lower(); txt = ' '.join([b.get('windows') or '', b.get('massing') or '', b.get('note') or '', fe]).lower(); ty = b['type'].lower(); mt = cl['main']['mat'].lower(); c = hx(cl['main']['col']); a = walls(BL[b['osm']]['p'])[0]
    f = 1.5 if '1 1/2' in txt or 'dormer' in form and b['storeys'] == 1 else b['storeys']
    k = dict(m='brick' if 'brick' in mt else 'cedar' if 'shingle' in mt else 'vinyl', rc=hx(ro.get('col')) or '4a4a4c', t=hx((cl.get('trim') or {}).get('col')) or W, chim=int('chimney' in txt+form))
    k['porch'] = 'full' if re.search('porch across|across the front|verandah|round two sides|along the front', txt) else 'part' if 'porch' in txt else 'hood' if 'hood' in txt else 'stoop'
    if 'shutter' in txt: k['shut'] = '7a3a30' if 'red-brown' in txt else '5a4030' if 'brown shutters' in txt else '2f4a38' if 'green shutters' in txt else '23272e'
    if 'garage' in fe: k['gar'] = 5.6 if 'double' in fe else 3.5
    st = re.search('stone panel|faced with .*stone', txt)
    if st: k['stone'] = '857b70'
    if 'dark-framed' in txt: k['t'] = '3a3632'
    lo = .42 if 'low' in form else .5
    if 'split' in ty: h(b['osm'], c, front(b), 'split', 1.5, rs=.42, **k)
    elif f == 1.5: h(b['osm'], c, front(b), 'cape', 1.5, rs=1.0, attic=1, dorm=2 if 'dormer' in form else 0, **k)
    elif f == 1: h(b['osm'], c, front(b), 'bung', 1, rs=.95 if 'steep' in form or '45' in form else lo, **{**k, 'end': 2 if 'hip' in form else 1})
    elif 'hip' in form: h(b['osm'], c, front(b), 'four', 2, rs=.6, **{**k, 'end': 2})
    elif a > 190 and k.get('gar'): h(b['osm'], c, front(b), 'new2', 2, **k)
    else: h(b['osm'], c, front(b), 'gable', 2, rs=1.0 if re.search('steep|45|end to the road', form) else .45 if 'low' in form or 'flat' in form else .7, attic=1 if re.search('steep|45|end to the road', form) else 0, **k)
for b_ in SV:
    if b_['osm'] in BL and b_['osm'] not in LANDMARK and re.search('house|bungalow|cottage|split', b_['type'], re.I): house(b_)
HAND[658461435].update(sty='gable', f=2, rs=.8, attic=1); HAND[376911233].update(porch='full', chim=1, rs=1.05); HAND[672765000].update(rs=.12); HAND[672778415].update(rs=.7, dorm='hip', chim=1); HAND[674024424].update(porch='full'); HAND[376911208].update(porch='full')

# ---------- everything else
def b(i, H, c, fr, m='smooth', f=1, g=None, **k): HAND[i] = {**dict(only=1, f=f, H=H, m=m, c=c, front=fr, g=g, gs='F', o=dict(p=.25), w='none', sg=[]), **k}
SL = lambda bay=3.8, **k: dict(bay=bay, ww=1.7, wh=1.25, sill=.95, **k)
def flats(i, H, f, c, fr, m='brick', bay=3.8, **k): HAND[i] = {**dict(only=1, f=f, H=H, m=m, c=c, front=fr, g=None, gs='', w='slider', wo=SL(bay), o=dict(p=.85), p=1, bb=bay, t='eeeeea', par=.35, cop='d9d8d2', sg=[]), **k}
def shop(c='26292b', h=3.4, **k): return dict(k='shop', c=c, h=h, **k)
def dock(h=3.8, c='d8d8d4', **k): return dict(k='dock', h=h, c=c, **k)
def win(c='eeeeea', h=3.4, w='wide', **k): return dict(k='win', h=h, w=w, c=c, wo=dict(bay=3.8, ww=2.2, wh=1.6, sill=.85, glass=60), **k)
band = lambda y, hh, c, s='A', d=.14: [y, hh, d, c, s]
gab = lambda c, sl=.35, ea=.5, **k: dict(k='gable', c=c, sl=sl, ea=ea, **k)
hip = lambda c, sl=.4, ea=.7, **k: dict(k='hip', c=c, sl=sl, ea=ea, **k)
def T(s, f, y, w, hh, t, fg=W, bg=None, d=.12): return ['txt', s, f, y, w, hh, t, '#'+fg, bg and '#'+bg, d]
P = lambda s, a, z, y0, y1, c, d=.08, m='smooth': ['pan', s, a, z, y0, y1, c, d, m]
# schools and churches
b(71663906, 4.2, 'c9a271', 'W', 'brick', w='wide', wo=dict(bay=7, ww=3.5, wh=1.5, sill=1, glass=60), t='2b2e30', p=1, o=dict(p=.9), par=.3, cop='c9ced2', hv=9, b=[band(3.2, 1.1, 'c9ced2', 'A', .12)], x=[['fins', q, 7, 1, .06, '4a352b', 0, 3.2] for q in 'WE']+[['box', .1, 0, 13, 10, 2.2, 'c9a271', 'brick'], ['box', .1, 0, 13.1, 10.1, .4, 'c9ced2'], ['box', -.25, .3, .8, .8, 6, '8a4a3a', 'brick'], ['glazed', 'W', .44, .52, .1, 2.6]])
b(71663884, 4.2, '7d5340', 'S', 'brick', w='slot', wo=dict(bay=5.6, ww=.8, wh=1.9, sill=.9, glass=40), p=.7, t='1f2022', o=dict(p=.4), par=.35, cop='1f2022', hv=8, z=[dict(s='S', a=.55, b=1, w='none')], b=[[-.4, .7, .05, 'b5b2a8', 'A']], x=[['fins', 'S', 5.6, 1.5, .5, '8a5c46', 0, 4, 0, .55], *[P('S', .02+i*.0775, .075+i*.0775, 2.9, 4.1, 'a88a68', .1) for i in range(7)], ['bays', 'E', [.5], 30, .1, 0, 7.5, dict(deep=24, w='none', p=0)], T('E', .5, 6.4, 14, .7, 'CLAUDE D. TAYLOR SCHOOL', W, None, .16), P('E', .7, .74, 0, 2.2, '2b56b0', .16), ['can', 'S', .56, 8, 3, 2.9, .6, 'd3c6a8', 2, 'd3c6a8']])
b(672778311, 8.2, 'a34f3e', 'S', 'brick', 2, w='ribbon', wo=dict(bay=6, ww=5, wh=1.6, sill=1, glass=80), p=.8, t='2f3336', o=dict(p=.8), par=.45, cop='2f3336', hv=14, x=[*[q for s, n in (('S', 5), ('E', 4), ('W', 4)) for j in range(n) for q in [P(s, .06+j*.92/n, .06+j*.92/n+.12, 4.4, 7.9, '3f4146', .12), P(s, .075+j*.92/n, .09+j*.92/n, 4.5, 7.8, '4fa79a', .16), P(s, .1+j*.92/n, .108+j*.92/n, 4.5, 7.8, 'bcd58c', .16), P(s, .15+j*.92/n, .165+j*.92/n, 4.5, 7.8, '4fa79a', .16)]], ['tower', 'SE', 7, 3, 'flat', 0, '2f3336', dict(m='smooth', c='f0f1ee', w='wide', gm='smooth', gc='26282b', cc='2f3336')], ['can', 'E', .5, 24, 4, 3.6, .5, '4fa06a', 6, W], T('E', .5, 5.2, 12, .8, 'RIVERVIEW EAST SCHOOL', '2f8a5a', 'd9d8d0', .18)])
b(589098438, 7.6, 'eef0f0', 'W', 'smooth', par=.4, cop='b9bfc0', hv=6, w='none', o=dict(p=0), z=[dict(s='S', a=0, b=1, g=dict(k='dock', h=5, c='c9d3d6')), dict(s='N', a=0, b=1, w='none')], x=[P('W', .1, .7, 5, 7.6, '2b3a44', .1), ['glazed', 'W', .1, .7, 5, 7.6], ['up', 'W', .4, 22, 1.8, 'lean', 'b9bfc0'], T('W', .4, 8.3, 16, .8, 'RIVERVIEW OPERATIONS CENTRE', '6b7072'), ['glazed', 'W', .75, .92, .1, 3.4], ['can', 'W', .84, 8, 2.4, 3.5, .25, W, 2, W], ['fins', 'S', 6.4, .8, .15, 'eef0f0', 0, 5]])
b(330373023, 4.6, 'a39a8e', 'E', 'smooth', w='slot', wo=dict(bay=4.6, ww=1.2, wh=2.4, sill=1), p=.7, t='5c4a40', o=dict(p=.6), par=0, r=dict(k='hip', c='5f5149', sl=.62, ea=1), x=[['glazed', 'E', .3, .7, .2, 4.2], ['gabs', 'E', 1, 14, 7, '5f5149', '3a4248']])
b(633884920, 4.4, '7a4b38', 'E', 'brick', w='none', t='2f2520', o=dict(p=.2), par=0, r=gab('6d625a', .42, .9), x=[['glazed', 'E', .3, .7, .1, 4.3], ['can', 'E', .5, 6, 2.2, 2.8, .3, '2f2520', 2, '2f2520'], ['gabs', 'E', 1, 15, 4.2, '6d625a', '7a4b38']])
b(674007941, 2.7, '7a4a3c', 'N', 'brick', w='square', wo=dict(bay=3.4, ww=1.1, wh=1.1, sill=.9), p=.8, t='ecebe5', o=dict(p=.8), par=0, r=gab('5d4b41', .95, .9), x=[['glazed', 'N', .2, .8, .1, 2.7], ['cupola', .8, .3, 'ecebe5', '5d4b41']])
b(133683743, 3.3, '8d8273', 'S', 'vinyl', w='six', wo=dict(bay=3.4, ww=1.5, wh=1.5, sill=.8), p=.9, t='efeee8', o=dict(p=.7), par=0, r=gab('4b4844', .62, .6), x=[['gabs', 'S', 2, 7, 3, '4b4844', '8d8273'], ['can', 'W', .5, 8, 5.5, 3, .5, 'efeee8', 2, 'efeee8']])
b(638305078, 3.7, 'e9ebea', 'S', 'vinyl', w='none', t='d8dad8', o=dict(w='square', wo=dict(bay=4.4), p=.6), par=0, r=gab('3f4144', .8, .4), x=[['can', 'F', .5, 3, 1.3, 2.6, .5, 'd8dad8'], P('F', .455, .545, 0, 2.2, '8b9296'), P('F', .1, .36, 2, 3.2, K), T('F', .23, 2.6, 4.4, .55, 'LIONS COMMUNITY CENTRE', W, None, .1), P('F', .66, .72, 1.9, 3.1, '2a4f9a')])
b(332763997, 4.6, 'dfe2e2', 'W', 'rib', w='none', t='8a9296', o=dict(p=.2), par=0, r=gab('c5c8c8', .3, .4, seam=1), x=[['glazed', 'W', .35, .55, .1, 2.8], ['can', 'W', .45, 9, 2.6, 3, .35, '3f8a5a', 3, W], T('W', .45, 3.9, 8, .8, 'COVERDALE CENTRE', '2f6b45')])
b(1427732298, 1.5, '8b7355', 'S', 'board', w='none', par=0, rf='8d8377', hv=0, x=[['pergola', 'S', .5, 12, 5, 2.7, 'c9b48a']]); HAND[1427732298] = None
# Coverdale Road, river side
b(284161337, 4.2, '3f6b4a', 'S', 'rib', g=dock(3.6, 'd9dbd8'), gs='F', par=0, t='d9dbd8', r=gab('a9a59a', .3, .4, seam=1), x=[['glazed', 'F', .02, .16, .9, 2.6], T('F', .5, 3.95, 8, .6, 'WONDER AUTO & TIRE', W, '2f7a4a')])
b(658461462, 4.6, '4a4b4c', 'S', 'smooth', w='none', t='7a5a3c', o=dict(p=0), par=.7, cop='2b2c2e', hv=4, x=[['glazed', 'S', .05, .95, .5, 3], ['glazed', 'E', .3, .95, .5, 3], ['glazed', 'W', .5, .95, .5, 3], P('E', 0, .28, -.4, 5.3, '7a5a3c', .2, 'board'), P('S', .32, .68, 3.2, 5.9, '7a5a3c', .25, 'board'), T('S', .5, 4.6, 5.6, .9, "MCDONALD'S", W, None, .3), T('E', .6, 4, 5, .7, "MCDONALD'S", W, None, .1), ['can', 'S', .5, 15, 1.2, 3.1, .22, 'e3b32a']])
HAND[71495428] = dict(only=1, f=4, H=11.4, m='brick', c='8d4433', t='f2f2ee', front='W', w='slider', wo=SL(3.6, k=1), g=None, gs='', o=dict(p=.85), p=.95, sg=[], par=0, r=dict(k='hip', c='6f7578', sl=.3, ea=.4), bb=3.6, z=[dict(s=q, a=a_, b=a_+.018, c='aeb7bd', m='vinyl', w='none') for q in 'EW' for a_ in (.09, .19, .29, .39, .49, .59, .69, .79, .89)]+[dict(s=q, a=0, b=1, c='aeb7bd', m='vinyl', p=.4) for q in 'NS'], x=[['balc', 'E', 4, 1, 2.7, W, 1], ['balc', 'W', 4, 2, 2.7, W, 1]])
flats(431971523, 15.6, 5, 'a9b9c2', 'N', 'smooth', 4, t='e6eaec', par=.5, cop='5d676e', x=[['fins', q, 6, .7, .12, '5d676e', 0, 15.6] for q in 'NS']+[['box', 0, 0, 4, 3, 3, '9aa8b0']])
flats(431971524, 9.6, 3, '8a6a55', 'S', 'brick', 3.6, t='d9d8d2', b=[band(9.2, .5, 'd9d8d2')], x=[['can', 'S', .5, 8, 4, 3, .5, 'd9d8d2', 4, 'd9d8d2']])
b(180421422, 6, '2f6a52', 'E', 'rib', w='none', t='2f6a52', o=dict(p=0), par=.35, cop='255541', hv=10, b=[[-.4, 2.8, .05, 'b3a68f', 'A']], z=[dict(s='S', a=0, b=1, c='b3936f', m='brick'), dict(s='F', a=.02, b=.2, c='b3936f', m='brick')], x=[P('E', .42, .72, 3.4, 5.4, 'e0b92c', .2), ['glazed', 'E', .45, .53, .1, 3], ['glazed', 'E', .6, .68, .1, 3], ['can', 'E', .56, 22, 2.4, 3.1, .35, '255541', 4, '255541']])
b(278751305, 7.2, '8a6a4e', 'W', 'brick', 2, w='slot', wo=dict(bay=6, ww=1.2, wh=1.2, sill=1), p=.4, t='2c2e30', o=dict(p=.2), par=.4, cop='6d7274', hv=3, b=[band(6, 1.5, '6d7274')], x=[['glazed', 'W', .75, .98, .6, 2.6]])
b(674007718, 3.3, 'dfe1de', 'S', 'vinyl', g=win(W, 3), gs='SE', t=W, o=dict(p=.4), par=0, r=hip('6d6f70', .5, .9), b=[band(2.95, .4, '3b6fa8', 'A', .5)], x=[T('F', .3, 2.7, 4, .55, "DOOLY'S", W, '2b2d2f', .16), T('F', .75, 2.7, 5, .55, 'FRENCH FRIES', 'b3262a', W, .16)])
flats(674008013, 5.6, 2, 'e8e9e6', 'S', 'vinyl', 3.4, par=0, r=gab('46484a', .42, .5), t='f2f2ee')
b(674007528, 3.5, '8f6b4d', 'S', 'brick', g=win(W, 3.1), gs='F', t='7a5a44', o=dict(p=.3), par=0, r=hip('6a5446', .5, .9), x=[T('F', .5, 3, 6, .6, 'OLD TIME MEAT MARKET', W, 'a8282c', .16)])
b(638305067, 4.4, 'cdbb9c', 'S', 'smooth', g=shop('3a3d40', 3.1), gs='FE', par=.5, cop='3f78b5', hv=3, b=[band(3.2, 1.1, '3f78b5', 'FE')], x=[T('F', .55, 3.75, 7, .75, 'VOGUE OPTICAL', W, None, .18), ['up', 'F', .1, 6, 2, 'tri', 'e6dcc0'], P('F', .02, .18, 3.1, 4.9, 'e6dcc0', .2)])
b(280670795, 3.6, 'cfb489', 'S', 'smooth', g=win('f2f2ee', 3.1, 'wide', mc='7d4434', m='brick'), gs='F', t='9aa0a2', o=dict(p=.3), par=0, r=gab('8d9294', .42, .6), x=[['can', 'F', .5, 26, 2.2, 2.8, .3, W, 8, W], ['awn', 'F', .1, .5, 3.3, W, 1.6, .7], T('F', .3, 3.4, 8, .5, 'KINGS KROWN BARBERSHOP', '2b2d2f', W, .1), T('F', .75, 3.4, 5, .5, '719 COVERDALE', '3a3d40', W, .1)])
b(280670798, 4, '9a6a45', 'S', 'brick', g=win('4a352a', 3.2), gs='F', t='c98f5a', o=dict(p=.4), par=.7, cop='4a352a', hv=2, b=[band(3.5, 1.1, '5a3f2e', 'A', .3)], x=[['tower', 'SE', 3.6, 1.4, 'pyr', 1.8, 'b3342c', dict(m='smooth', c='c98f5a', w='none', gm='brick', gc='9a6a45', cc='4a352a')]])
b(638348247, 5.6, '2c3540', 'E', 'rib', w='none', o=dict(p=0), par=.3, cop='1f262e', hv=4, x=[['glazed', 'E', .42, .58, .1, 2.6], T('E', .5, 4.2, 6, .9, 'HOLY BOWLY', W, 'b3262a', .16), P('E', .3, .36, 3.6, 4.8, '2a4f9a')])
b(673260334, 3.2, '8d938f', 'S', 'metal', g=dock(2.9, 'b9bdb8'), gs='F', par=0, r=gab('9aa09c', .36, .3, seam=1))
# Coverdale Road, south side from Pine Glen Road
b(332979093, 4, 'd8d9d6', 'N', 'smooth', g=shop('2a4f9a', 3), gs='F', par=.4, cop='2a4f9a', b=[band(3.05, .95, '2a4f9a', 'FEW')], x=[T('F', .5, 3.5, 5, .7, 'CIRCLE K', W, 'b3262a', .17)])
HAND[658461449] = dict(only=1, canopy='22409a')
b(658461448, 3.1, 'e3e3de', 'N', 'vinyl', w='sashw', wo=dict(bay=2.6, ww=1, wh=1.7, sill=.7), p=.9, t='2f2a28', o=dict(p=.7), par=0, r=hip('4a3a34', .6, .7), x=[['can', 'F', .5, 2.4, 1.2, 2.6, .25, '2f2a28', 2, W]])
b(332980803, 4, 'e9e9e4', 'N', 'block', g=dock(3.3, 'e0b52e'), gs='NW', par=.3, cop='2b56b0', b=[band(3.35, .95, '2b56b0', 'A', .25)], x=[P('N', .8, 1, 3.3, 4.4, 'e0b52e', .3), T('N', .4, 3.82, 8, .65, 'RIVERSIDE AUTO GLASS', W, None, .28), T('W', .5, 3.82, 8, .65, 'RIVERSIDE AUTO GLASS', W, None, .28)])
b(658461404, 3.4, '7d5040', 'N', 'brick', g=win('6b4a3a', 3), gs='F', t='6f5a47', o=dict(p=.2), par=.5, cop='4f3f32', b=[band(2.9, 1.2, '6f5a47', 'A', .35)], x=[T('F', .4, 3.5, 3.6, .7, "KWONG'S", 'c0262b', W, .4)])
b(658461459, 5.9, '8c918d', 'N', 'vinyl', 2, w='sashw', wo=dict(bay=3), p=.9, t=W, g=shop('2d62ae', 3), gs='F', o=dict(p=.5), par=0, r=hip('645a53', .5, .6), b=[band(2.85, .7, '2d62ae', 'F', .25)], x=[T('F', .5, 3.2, 5, .5, 'BELL ALIANT', W, None, .28)])
b(658461460, 5.8, '4d5659', 'N', 'vinyl', 2, w='six', wo=dict(bay=3.2, k=2, gap=.12, ww=.8, wh=1.4, sill=.8), p=1, t='eeeeea', o=dict(p=.7), par=0, r=gab('2c2e31', .7, .5), x=[['can', 'F', .5, 4, 1.8, 2.7, .35, W, 2, W], T('F', .5, 3.4, 3.4, .5, 'LAW OFFICE', '2b2d2f', W, .1)])
b(658461465, 4.2, '7d5a48', 'N', 'brick', w='none', t='a5432f', gs='', o=dict(p=0), par=.5, cop='3a2c26', hv=5, z=[dict(s='N', a=.02, b=.9, w='none')], x=[*[P('N', .04+i*.16, .15+i*.16, .3, 3.6, 'a5432f', .06) for i in range(5)], ['glazed', 'N', .4, .55, .1, 2.7], ['glazed', 'E', .2, .8, .1, 2.7], T('N', .15, 3.9, 5, .7, 'SUBWAY', 'f0c22c', K, .14), T('N', .48, 3.9, 5, .7, 'CIRCLE K', W, 'b3262a', .14)])
b(343578998, 5.4, 'a3a19b', 'N', 'smooth', w='none', t='2f7fc4', o=dict(p=0), par=.4, cop='8d8b85', hv=2, x=[['glazed', 'N', .35, 1, .2, 3.2], ['glazed', 'W', 0, .5, .2, 3.2], P('N', .35, 1.0, 3.5, 5.5, '2f7fc4', .5), P('W', 0, .4, 3.5, 5.5, '2f7fc4', .5), T('N', .68, 4.5, 4, 1.3, 'BMO', W, None, .54), T('W', .2, 4.5, 3.4, 1.2, 'BMO', W, None, .54)])
b(123534214, 5.4, '6a5a52', 'N', 'brick', g=shop('3a3634', 3.4), gs='NE', t='c6b79c', o=dict(p=.1), par=.6, cop='c6b79c', hv=7, b=[band(3.7, 1.5, 'c6b79c', 'NE')], x=[['up', 'N', .28, 13, 1.3, 'rect', 'c6b79c'], ['up', 'N', .76, 11, 1.3, 'rect', 'c6b79c'], P('N', .14, .42, 3.7, 7.2, '1f6b44', .2), T('N', .28, 5.4, 10, 1.7, 'DOLLARAMA', 'f0c92c', None, .24), T('N', .76, 5, 5, 1.3, 'CIBC', '8a1f2b', None, .2), T('E', .4, 4.5, 7, .9, 'H&R BLOCK', '1f7a3a', None, .2)])
b(185852758, 4.6, '8a4a3a', 'N', 'brick', g=win('3a2c26', 3.1), gs='NEW', t='e4d6b8', o=dict(p=.3), par=.5, cop='c9b48c', hv=3, b=[band(3.25, 1.4, 'e4d6b8', 'NEW', .2)], x=[T('N', .66, 3.95, 6.4, .9, 'TIM HORTONS', 'a8202c', None, .24), T('E', .6, 3.95, 6.4, .9, 'TIM HORTONS', 'a8202c', None, .24), P('N', .02, .34, -.3, 5, 'b3262a', .35), ['up', 'N', .18, 6, 1.6, 'tri', 'b3262a'], P('N', .06, .3, .2, 3.2, '2b343b', .4), T('N', .18, 4.1, 5, .9, "WENDY'S", W, None, .4)])
b(1295023047, 5.4, '96503d', 'N', 'brick', g=shop('3a2f2b', 3.5), gs='NW', t='e6dcc4', o=dict(p=.1), par=.5, cop='e6dcc4', hv=7, b=[band(3.8, 1.6, 'e6dcc4', 'NW', .22), [-.4, 1, .1, '96503d', 'NW']], x=[['fins', 'N', 5, .9, .28, '96503d', 0, 3.8], ['fins', 'W', 5.4, .9, .28, '96503d', 0, 3.8], T('N', .5, 4.6, 10, 1.2, 'JEAN COUTU', 'c0262b', None, .26), T('W', .35, 4.6, 10, 1.2, 'JEAN COUTU', 'c0262b', None, .26), T('W', .06, 4.6, 3, .7, 'POSTES CANADA POST', W, '1f4f96', .3)])
b(180424285, 5.6, 'c3c6ba', 'N', 'smooth', w='none', t='b3272d', o=dict(p=0), par=.5, cop='8d8f86', hv=8, x=[['glazed', 'N', .06, .94, .4, 3], P('N', .3, .66, 3.6, 7.6, 'b3272d', .7), T('N', .48, 5.9, 14, 1.6, 'SHOPPERS DRUG MART', W, None, .74), *[P('W', .06+i*.15, .085+i*.15, .6, 4.4, '222a30', .06) for i in range(7)], P('W', .4, .62, 4.5, 5.9, 'b3272d', .3), T('W', .51, 5.2, 8, .9, 'SHOPPERS DRUG MART', W, None, .34), ['can', 'N', .1, 7, 2, 3.2, .3, 'b3272d']])
b(330397366, 3.6, 'e6e7e4', 'N', 'block', g=shop('c22f33', 2.9), gs='FE', par=.3, cop='c22f33', b=[band(2.95, .4, 'c22f33')], x=[T('F', .5, 3.4, 5, .5, 'GAS BAR', 'c22f33', W, .16)])
b(330397368, 4.8, 'e7e8e3', 'N', 'smooth', w='none', t='1f7a45', o=dict(p=0), par=.4, cop='1f7a45', hv=2, x=[['glazed', 'N', .1, .9, .3, 3.3], ['glazed', 'E', .5, .95, .3, 3.3], P('N', 0, 1, 3.7, 4.2, '1f7a45', .12), P('N', .02, .2, 3.4, 5.5, '1f7a45', .3), T('N', .11, 4.5, 2.4, 1.5, 'TD', W, None, .34)])
b(674007592, 5.6, 'e6e8e6', 'N', 'vinyl', 2, w='square', wo=dict(bay=3.8, ww=1, wh=1), p=.8, t=W, g=shop('3a3d40', 2.8), gs='F', o=dict(p=.4), par=.3, cop='c9c9c4', x=[P('F', .02, .98, 2.75, 3.5, 'e3b52f', .16), T('F', .28, 3.12, 5.4, .56, 'EGGROLL KING', 'a8202c', None, .2), T('F', .74, 3.12, 5.8, .56, "FREDDIE'S PIZZA", '1f5a36', None, .2), ['escape', 'E', .5, 2, '8b9296']])
b(674007994, 3.4, '6f4d40', 'N', 'brick', w='sashw', wo=dict(bay=3), p=.9, o=dict(p=.7), par=0, r=gab('4b8a6c', .9, .5, seam=1, att=1), x=[['can', 'F', .5, 2, 1.2, 2.5, .2, W, 2], T('F', .2, 2.8, 2.6, .6, 'SALON', W, 'd9772c')])
b(674007891, 3.5, '33597a', 'N', 'vinyl', w='six', wo=dict(bay=3, ww=1.05, wh=1.8, sill=.7), p=1, t=W, o=dict(p=.8), par=0, r=gab('7a5a48', .9, .6), x=[['gabs', 'F', 2, 6.4, 4.4, '7a5a48', '33597a'], ['can', 'F', .5, 7, 2, 2.6, .25, W, 4, W], P('F', .24, .31, -.4, 7.4, '8f4a38', .7, 'brick'), T('F', .55, 3.1, 3.4, .55, 'GIFTS', K, 'e3b52f', .5)])
b(280669375, 3.4, 'd8d6c8', 'N', 'vinyl', g=win(W, 3), gs='F', t=W, par=0, r=gab('7a6f66', .4, .6), x=[T('F', .16, 3.3, 5, .8, 'UNIQUE GLASS', W, '2a5fa8', .2), P('F', .7, .9, 0, 2.7, 'e6e8e6')])
b(674007547, 6.6, '8a4a3b', 'N', 'brick', 2, w='sashw', wo=dict(bay=3.4, k=2, gap=.12, ww=.8, wh=1.4, sill=.9), p=1, g=shop('2b2d2f', 3.2), gs='F', o=dict(p=.6), par=.4, cop='6b7a8a', b=[band(3.3, 3.6, '7f90a3', 'A', .02)], tp=dict(m='rib', c='7f90a3'), x=[['up', 'F', .5, 12, .6, 'lean', '7f90a3']])
b(674007805, 3.4, 'a9bccb', 'N', 'vinyl', g=shop('3a4652', 2.9), gs='F', par=.35, cop='d9dfe3', t=W)
b(280669380, 4, '5d4a40', 'N', 'brick', g=shop('26304a', 3), gs='F', par=.4, cop='26304a', hv=3, b=[band(3.05, 1.1, '26304a', 'F', .2)], x=[T('F', .24, 3.6, 7.4, .7, "WALTON'S BAKE SHOP", 'f0c92c', None, .24), T('F', .74, 3.6, 7, .7, 'DAMASCUS COFFEE', W, None, .24)])
b(139540851, 3.4, 'c3ccd6', 'N', 'vinyl', w='slider', wo=dict(bay=6), p=.6, t=W, o=dict(p=.4), par=0, r=gab('3a3f44', .75, .5), x=[T('F', .5, 3, 5, .6, 'ANDREZ PRINTING', '24407e', W, .1), ['awn', 'W', .2, .5, 2.9, '2b2d2f', .9, .6]])
b(139541019, 3.6, 'cfd4d6', 'N', 'vinyl', g=dock(3, 'f0f1ee'), gs='F', par=0, r=gab('2f3336', .5, .4), t=W, x=[T('F', .5, 3.3, 5, .6, 'DENTS AND STONES', K, 'e3b52f', .1)])
for i in (638300787, 638300789): flats(i, 8.9, 3, 'c2b196', 'E', 'vinyl', 4, w='sashw', wo=dict(bay=4, k=2, gap=.12, ww=.8, wh=1.25, sill=.9), t='eceee8', g=dict(k='win', h=2.9, m='brick', mc='8a5a48', w='sashw', c='eceee8', wo=dict(bay=4, k=2, gap=.12, ww=.8, wh=1.25, sill=.9)), gs='A', par=0, r=hip('6b5a4e', .36, .7), x=[['balc', 'A', 3, 1, 3, 'eceee8', 1], ['gabs', 'A', 5, 5, 1.9, '6b5a4e', 'c2b196']])
b(139540473, 4.8, 'd9d6cc', 'N', 'smooth', g=shop('3a3634', 3.4), gs='F', par=.5, cop='8a4b3c', hv=3, b=[[-.4, 1.1, .1, '8a4b3c', 'A']], x=[['tower', 'NE', 5, 2, 'pyr', 2.4, 'eeeeea', dict(m='smooth', c='e6e3d9', w='none', gm='brick', gc='8a4b3c', cc='eeeeea')], T('F', .4, 4.2, 10, .8, 'BROADVIEW POWER SPORTS', 'b3262a', W, .14)])
# Trites Road and Whitepine Road
b(656311680, 4, 'eceeee', 'W', 'smooth', g=dock(3.2, 'c9d3d6'), gs='F', par=0, r=gab('c23b35', .34, .5, seam=1), b=[band(3.4, .5, 'c0322f', 'A', .1)], x=[T('F', .5, 3.65, 6, .5, 'RUBBER DUCK CAR WASH', W, None, .14)])
for i, fr in ((673260575, 'E'), (656311681, 'N')): flats(i, 8.7, 3, '8a4a3a', fr, 'brick', 4, par=0, r=hip('8f3b35', .2, 1), z=[dict(s='F', a=.46, b=.54, w='wide', wo=dict(bay=3, ww=2.2, wh=1.8, sill=.4))], x=[['can', 'F', .5, 3, 1.4, 2.7, .25, W]])
b(674007942, 3.3, 'a58a6c', 'W', 'smooth', g=shop('3a2f28', 3), gs='F', t='6a5846', par=0, o=dict(p=.3), r=gab('4d3f36', .72, 1), x=[['gabs', 'W', 1, 9, 4.6, '4d3f36', 'a58a6c'], *[T('W', a_, 3.15, 5.4, .55, t_, '2b2d2f', W, .9) for a_, t_ in ((.12, 'HAIR'), (.3, 'NAILS'), (.72, 'PIZZA'), (.9, 'INSURANCE'))], T('W', .5, 4.6, 5.4, .9, '26 TRITES ROAD', W, '2f7a4a', .7)])
b(674007649, 5.8, '8f6c55', 'W', 'brick', 2, w='ribbon', wo=dict(bay=5, ww=4.2, wh=1.4, sill=1), p=1, t=W, o=dict(p=.6), par=.5, cop='5a4030', hv=3, x=[['glazed', 'W', .44, .56, .1, 2.6], T('W', .5, 3.1, 7, .7, 'VETERINARY URGENT CARE', W, '2a5fa8', .14)])
flats(673261428, 9, 3, 'e4e8e9', 'E', 'vinyl', 4.2, w='sashw', wo=dict(bay=4.2, k=2, gap=.12, ww=.85, wh=1.3, sill=.9), par=0, r=gab('2f3235', .42, .6), x=[['gabs', 'A', 3, 6, 2.6, '2f3235', 'e4e8e9'], ['balc', 'N', 2, 0, 3, W, 1], ['balc', 'E', 3, 2, 3, W, 1]])
b(674004795, 4.4, '5f5148', 'W', 'vinyl', w='slider', wo=dict(bay=6), p=.5, o=dict(p=0), t=W, par=0, r=gab('3a3634', .35, .4), x=[['glazed', 'W', .42, .58, .1, 2.5]])
b(641312151, 5.6, 'b89b74', 'N', 'board', 2, w='square', wo=dict(bay=5, ww=1, wh=.9, sill=1.3), p=.6, t=W, g=dict(k='win', h=2.8, m='smooth', mc='eef0ee', w='square', c=W, wo=dict(bay=6)), gs='A', o=dict(p=.4), par=.3, cop='dcdcd6', rf='dcdcd6', x=[P('N', .9, 1, -.3, 5.9, '2fa79c', .1), P('W', 0, .06, -.3, 5.9, '2fa79c', .1), T('N', .45, 3.3, 8, .7, 'RIVERVIEW KARATE', '23272e')])
# Pine Glen Road
for i in (658461365, 658461366, 658461367, 658461368): flats(i, 7.9, 3, '6e4238', 'W', 'brick', 3.5, w='square', wo=dict(bay=3.5, ww=1.3, wh=1.2, sill=.9), cop='eeeeea', par=.3, x=[*[P(q, .06+j*.125, .09+j*.125, 1.9, 7.2, 'd9d8d0', .03) for q in 'NS' for j in range(8)], ['escape', 'N', .5, 3, '2b2d2f'], ['can', 'W', .5, 2.4, 1.2, 2.6, .2, 'd9d8d0']])
flats(658469753, 7.4, 3, 'e5dfc9', 'W', 'vinyl', 4, par=0, r=hip('6d5747', .4, .6), wo=SL(4, k=1))
b(658469755, 6.6, 'b49f80', 'N', 'rib', w='none', o=dict(p=0), par=.3, cop='8f7d64', hv=3, b=[[-.4, 1.2, .05, 'e8e8e2', 'A']], x=[['glazed', 'N', .3, .7, .1, 2.9], P('N', .28, .72, 3, 4.2, 'e8e8e2')])
b(71495383, 5, '8a6a55', 'W', 'brick', g=shop('3a3634', 3.4), gs='WNF', t='b9b9b4', o=dict(p=.1), par=.6, cop='b9b9b4', hv=9, b=[band(3.6, 1.2, 'b9b9b4', 'WN')], x=[P('W', .02, .16, 3.4, 5.6, '1f3f8a', .2), T('W', .09, 4.5, 4, 1.2, 'RBC', 'f2cf3a', None, .24), T('W', .4, 4.2, 7, .8, "JESSY'S PIZZA", 'b3262a', None, .2), T('W', .7, 4.2, 8, .8, 'FIVE BRIDGES', '23272e', None, .2)])
b(656307617, 3.4, 'a0604a', 'E', 'brick', g=shop('5d4636', 3), gs='EN', t='5d4636', par=0, o=dict(p=.2), r=hip('6e5040', .5, 1.8), x=[['can', 'E', .5, 17, 1.7, 2.7, .3, '5d4636', 6, '5d4636']])
for i in (656307599, 656307600): flats(i, 6.7, 2, 'c9a877', 'W', 'brick', 4, w='sashw', wo=dict(bay=4, k=2, gap=.1, ww=.85, wh=1.4, sill=.8), par=0, r=dict(k='mans', h=2.7, c='5e4a40', t='eeeeea', bay=4, dw=1.7, dc='eeeeea'), z=[dict(s=q, a=a_, b=a_+.1, c='6b4634') for q in 'WE' for a_ in (.12, .4, .68)], x=[['glazed', 'W', .46, .54, .1, 2.8], ['can', 'W', .5, 3, 1.2, 2.8, .3, W]])
flats(656307616, 8.4, 3, 'b8936c', 'W', 'brick', 4, cop='5e4a40', x=[['balc', 'W', 2, 0, 3, '5e4a40', 1]])
flats(656307595, 8.7, 3, '8e8172', 'E', 'brick', 4, par=0, r=hip('76736f', .36, .7), z=[dict(s=q, a=a_, b=a_+.08, c='e8e8e2', m='vinyl') for q in 'EWNS' for a_ in (.2, .6)], x=[['balc', 'E', 3, 1, 3, 'e8e8e2', 1], ['gabs', 'E', 3, 6, 2.2, '76736f', 'e8e8e2']])
flats(656307612, 8.9, 3, 'c9d0d3', 'E', 'vinyl', 3.9, w='sashw', wo=dict(bay=3.9, ww=1.15, wh=1.5, sill=.8), par=0, r=gab('4a4e52', .42, .6), x=[['gabs', 'E', 3, 7, 3, '4a4e52', 'c9d0d3'], ['balc', 'E', 6, 0, 3, W, 1], ['balc', 'E', 99, 6, 3, W, 1], ['can', 'E', .5, 3, 1.8, 2.7, .3, W, 2, W]])
for i in (656307615, 656307614): b(i, 3.2, '8c3d31', 'E', 'brick', w='six', wo=dict(bay=3.6, ww=1.6, wh=1.4, sill=.8), p=1, t='eeeeea', o=dict(p=.9), par=0, r=hip('2f3033', .5, .7), x=[['gabs', 'E', 1, 10, 3.6, '2f3033', W], ['can', 'E', .5, 9, 3, 2.7, .4, W, 4, W]])
b(658469779, 3.8, 'cdbf9f', 'E', 'vinyl', g=win('eeeeea', 3.2), gs='F', t='7a2e3b', par=0, r=gab('7a3040', .3, .6, seam=1), x=[P('F', .8, .9, 0, 3, 'eeeeea')])
b(658469776, 5, '5a7688', 'W', 'rib', g=dock(4.2, 'dfe3e4'), gs='F', t='dfe3e4', par=0, r=gab('7f8c94', .26, .3, seam=1), o=dict(p=.4, w='square'))
b(278651966, 4.2, '7a4638', 'E', 'brick', w='wide', wo=dict(bay=4.6, ww=2.2, wh=1.3, sill=1.1), p=.8, t='3a3d40', o=dict(p=.6), par=.5, cop='c9c5b9', hv=6, x=[['glazed', 'E', .44, .56, .1, 2.8], ['can', 'E', .5, 8, 2, 3, .5, 'c9c5b9'], T('E', .5, 3.7, 4, .7, 'RCMP · GRC', '23408a', None, .1)])
b(658469788, 4.4, 'c07a50', 'N', 'block', w='square', wo=dict(bay=4.4, ww=1.6, wh=1.6, sill=1, glass=60), p=.8, t='2b2d2f', o=dict(p=.6), par=.4, cop='2e2c2b', hv=3, z=[dict(s='E', a=0, b=1, c='d5d2c8', m='smooth')], x=[['bays', 'N', [.2], 5.6, 1.2, 0, 7.8, dict(deep=5, m='metal', c='2e2c2b', w='none')], T('N', .2, 6.8, 4.8, .9, 'ANIMAL HOSPITAL', W, None, 1.24), P('N', .13, .27, .2, 5.4, '33424c', 1.24)])
b(1136716236, 5, '8494a0', 'W', 'rib', g=dock(4, 'e6e8e6'), gs='F', par=0, r=gab('7d8d9a', .24, .4, seam=1), t=W, x=[T('F', .5, 4.5, 8, .8, 'THE TRAILER STORE', W, '24407e')])
b(672767849, 4.8, 'e6e8e6', 'E', 'vinyl', g=dock(3.9, 'c9d3d6'), gs='F', t='2b2d2f', par=0, r=gab('4b4f52', .5, .4), x=[T('F', .5, 5.2, 8, 1, 'CARSTAR', W, K, .16)])
# Findlay Boulevard, Pinewood Road
HAND[549151072] = dict(only=1, canopy='1f8f4a')
b(549151070, 4.2, 'd5cdb8', 'W', 'smooth', g=shop('1f8f4a', 3.1), gs='F', par=.4, cop='1f8f4a', b=[band(3.15, .9, '1f8f4a', 'FNS')], x=[T('F', .25, 3.6, 4, .65, 'NEEDS', W, None, .18), T('F', .7, 3.6, 5.6, .65, 'TIM HORTONS', W, 'a8202c', .18)])
b(672767833, 5.6, 'c4ab86', 'W', 'smooth', w='slot', wo=dict(bay=5, ww=1, wh=2, sill=.7, glass=60), p=1, t='e9dfc6', gs='', o=dict(p=.1), par=.5, cop='3a3028', hv=4, z=[dict(s='E', a=0, b=1, g=shop('3a3028', 3.3))], b=[[-.4, 3.4, .06, '94523f', 'WNS'], [5.5, .25, .2, '3a3028', 'A']], x=[['up', 'W', .1, 9, .9, 'rect', '3a3028'], ['up', 'W', .9, 9, .9, 'rect', '3a3028'], T('W', .1, 4.6, 7.4, 1, 'LITTLE CAESARS', W, 'e07a26', .16), T('W', .5, 4.6, 6.4, .9, 'SUSHI SAPPORO', W, '2b2d2f', .16), T('W', .9, 4.6, 7.4, .9, 'ADVANCE SAVINGS', W, '24508f', .16)])
b(658469794, 5.2, 'eef0f0', 'S', 'smooth', g=shop('1c1d1f', 3.3), gs='SWE', t='66666a', o=dict(p=.1), par=.5, cop='8d8f92', hv=8, b=[[-.4, 1, .1, '66666a', 'SWE']], x=[*[P(q, a_, a_+.05, -.4, 6.7, '66666a', .3, 'block') for q in 'SWE' for a_ in (0, .32, .64, .95)], P('S', .7, .78, .6, 5.6, '8d8377', .05), *[['can', 'S', a_, 6, 1, 3.25, .22, '8d8f92'] for a_ in (.18, .5, .82)], T('S', .18, 4.4, 5, .7, 'CLINIC', '3a3d40'), T('S', .5, 4.4, 6, .7, 'PHARMACY', '2a5fa8'), T('W', .5, 4.4, 7, .8, '540 PINEWOOD', '3a3d40')])
b(139531763, 3.3, '8a8580', 'S', 'stone', w='picture', wo=dict(bay=4.6), p=.9, t='e8e8e4', o=dict(p=.6), par=0, r=hip('4b4e50', .5, .7), x=[['can', 'F', .5, 3, 1.8, 2.6, .3, 'e8e8e4', 2, 'e8e8e4'], T('F', .2, 3, 3, .5, 'DENTIST', '3a4652', W)])
b(139532163, 3.3, 'dcd5c2', 'S', 'vinyl', w='slider', wo=dict(bay=4), p=.8, t='eeeeea', o=dict(p=.6), par=0, r=gab('6a5648', .5, .5), x=[['can', 'F', .5, 3, 1.4, 2.5, .25, W, 2, W], T('F', .75, 2.8, 5, .5, 'VETERINARY CLINIC', '2f6b45', W)])
b(180413577, 6.4, 'cfcfca', 'W', 'smooth', w='none', t='c22a2e', o=dict(p=0), par=.5, cop='c22a2e', hv=9, b=[band(4.4, 1.2, 'c22a2e', 'WS'), [-.4, 1.2, .05, '9a9a95', 'A']], x=[['portal', 'W', .4, 17, 9.4, 1.2, 'f0f0ec', 'c22a2e', 9, 4], T('W', .4, 7.1, 12, 1.6, 'CANADIAN TIRE', 'c22a2e', None, 1.26), ['glazed', 'W', .6, .92, .5, 3.6], *[P('S', a_, a_+.12, 0, 3.8, 'd9dcda', .07) for a_ in (.15, .35, .55, .75)], T('S', .5, 5, 9, .9, 'AUTO SERVICE', W, None, .18)])
b(180412791, 6.6, 'b7a88e', 'N', 'smooth', w='none', t='8f4a3a', o=dict(p=0), par=.6, cop='8f4a3a', hv=12, b=[[-.4, 1.4, .1, '8f4a3a', 'A']], x=[['portal', 'W', .5, 20, 9.2, 1.4, 'c9bb9f', '2f6b45', 10, 4.2], T('W', .5, 7.2, 11, 2, 'SOBEYS', '1f6b3a', None, 1.46), ['glazed', 'W', .06, .3, 1, 3.4], ['glazed', 'W', .72, .95, 1, 3.4], ['glazed', 'N', .1, .4, 1, 3.4], T('N', .25, 5.2, 9, 1.4, 'SOBEYS', '1f6b3a'), ['up', 'N', .8, 14, 2, 'rect', '8f4a3a'], P('N', .66, .94, 4.2, 6.6, '1f7a45', .2), T('N', .8, 5.4, 11, 1.5, 'DOLLARAMA', 'f0c92c', None, .24)])
b(762668733, 6, 'b3a48c', 'W', 'smooth', g=win('3a2f2b', 3.4), gs='WE', t='8f4a3a', o=dict(p=0), par=.6, cop='8f4a3a', hv=5, b=[[-.4, 1.2, .1, '8f4a3a', 'A']], x=[*[P(q, a_, a_+.07, -.4, 6.6, '8f4a3a', .3, 'brick') for q in 'WNE' for a_ in (0, .93)], T('W', .5, 5, 9, 1.3, 'ALCOOL NB LIQUOR', W, '23408a'), T('N', .5, 5, 9, 1.3, 'ALCOOL NB LIQUOR', W, '23408a'), T('E', .5, 5, 9, 1.3, 'ALCOOL NB LIQUOR', W, '23408a')])
b(123534685, 7.2, 'd9dbd8', 'E', 'rib', g=None, gs='', w='none', o=dict(p=0), par=.4, cop='c22a2e', hv=5, b=[band(5.2, 1.6, 'c22a2e', 'NE')], x=[['glazed', 'E', .3, .6, .3, 3.2], ['can', 'E', .45, 24, 2, 3.4, .3, 'c22a2e'], T('E', .45, 6, 14, 1.2, 'HOME HARDWARE', W, None, .18), T('N', .5, 6, 14, 1.2, 'HOME HARDWARE', W, None, .18), T('E', .85, 6, 7, 1.1, 'LUMBER', W, None, .18), *[P('N', a_, a_+.1, 0, 4, 'c3c7c9') for a_ in (.2, .5, .8)]])
b(278732728, 3.6, 'c8bba2', 'N', 'vinyl', g=win(W, 3.2, 'six'), gs='F', t='efefe9', o=dict(p=.4), par=0, r=hip('2d2e30', .6, .8), x=[['gabs', 'N', 4, 6, 2.8, '2d2e30', 'c8bba2'], ['can', 'N', .5, 34, 2, 2.8, .3, 'efefe9', 9, 'efefe9']])
for i in (658469796, 658469797, 658469798, 658469800, 658469802): r_ = i < 658469798; fr = 'W' if i in (658469796, 658469797) else 'E'; flats(i, 5.9, 2, '8d2f2c' if r_ else '6d7168', fr, 'vinyl', 4.2, w='sashw', wo=dict(bay=4.2, k=2, gap=.1, ww=.85, wh=1.35, sill=.85), t='cfcac0' if r_ else 'eeeeea', par=0, r=gab('5c4a42' if r_ else '4a4642', .5, .6), x=[*[q for s_ in ('EW' if BL[i]['p'] else '') for q in (['gabs', s_, 4, 6.4, 3, '5c4a42' if r_ else '4a4642', '8d2f2c' if r_ else '6d7168'], ['balc', s_, 2, 0, 3.4, '8a7355', 1])], *[['escape', s_, .5, 2, '8a7355'] for s_ in 'EW']])
# Hillsborough Road
b(674024412, 6.4, 'eceeee', 'N', 'vinyl', 2, w='sashw', wo=dict(bay=5, k=2, gap=.12, ww=.8, wh=1.3, sill=.9), p=.7, t=W, o=dict(p=.6), par=.2, cop='8b98a4', b=[[-.6, 1.6, .06, '8b98a4', 'A']], x=[['can', 'N', .3, 3, 1.4, 2.7, .3, '8b98a4', 2, W]])
flats(674024398, 8.6, 3, '4a3a38', 'N', 'vinyl', 3.6, w='square', wo=dict(bay=3.6, ww=1.1, wh=1.1, sill=1), par=0, r=hip('4c4a49', .4, .7), x=[['balc', 'N', 2, 0, 3, '8a7355', 1]])
b(1295054160, 2.7, '5d4636', 'S', 'board', w='none', par=0, r=hip('3f3833', .6, .7), z=[dict(s=q, a=.12, b=.88, c='1f1a17', m='smooth', w='none') for q in 'NSEW'], b=[[-.3, 1.1, .1, '5d4636', 'A']])
flats(673021605, 8.4, 3, '5d6263', 'W', 'vinyl', 3.4, w='square', wo=dict(bay=3.4, ww=1, wh=1, sill=1), t=W, par=.12, cop='4a4b4c', b=[band(8.2, .3, '4a4b4c', 'A', .7)], x=[['balc', 'W', 1, 0, 3.4, W, 0], *[P('S', .15+a_*.26, .33+a_*.26, 0, 2.3, 'e6e8e6') for a_ in range(3)]])
b(332765113, 4, 'e3e3df', 'N', 'smooth', g=shop('c8262e', 3), gs='F', par=.4, cop='c8262e', b=[band(3.05, .95, 'c8262e', 'FE')], x=[T('F', .5, 3.5, 6, .65, 'NEIGHBOURS', W, None, .18), T('S', .5, 3.3, 6, .8, 'WISE GUYS', K, 'e3b52f')])
b(332972652, 3.4, 'e3dcc9', 'W', 'smooth', g=win('efeee8', 3), gs='F', t='efeee8', o=dict(p=.4), par=0, r=hip('7d6a58', .42, .8), x=[['gabs', 'F', 1, 5, 2, '7d6a58', 'e3dcc9'], T('F', .5, 3, 5, .55, "TERRY'S BAKE SHOP", 'a8262c', W, .14)])
b(332972834, 4, 'a8aba4', 'W', 'vinyl', g=dock(3.2), gs='F', par=.3, cop='8d8f88', t=W)
flats(674007438, 11.4, 4, 'c9cdca', 'E', 'vinyl', 4, w='sashw', wo=dict(bay=4, k=2, gap=.12, ww=.85, wh=1.35, sill=.85), par=0, r=hip('3f4245', .38, .6), x=[['balc', 'A', 4, 0, 3, W, 1], ['gabs', 'A', 6, 5, 2, '3f4245', 'c9cdca']])
flats(673260457, 9.4, 3, '8a6a52', 'E', 'brick', 4, t='e6e4dc', par=0, r=hip('5a5048', .32, .6))

# ---------- signs, small roofs, canopies
def beside(name, x, z, off, s=0): # off metres outside the kerb of the named road on the side of (x, z), moved s metres along it: x, z, direction of the road
    q = (1e9,)
    for r in RD:
        if not (r.get('name') or '').startswith(name): continue
        p = r['p']
        for i in range(0, len(p)-2, 2):
            dx, dz = p[i+2]-p[i], p[i+3]-p[i+1]; l = math.hypot(dx, dz) or 1; t = max(0, min(1, ((x-p[i])*dx+(z-p[i+1])*dz)/l/l)); X, Z = p[i]+dx*t, p[i+1]+dz*t; e = math.hypot(X-x, Z-z)
            if e < q[0]: q = (e, X, Z, dx/l, dz/l)
    _, X, Z, ux, uz = q; X += ux*s; Z += uz*s; sd = 1 if ux*(z-Z)-uz*(x-X) > 0 else -1; return X-uz*sd*off, Z+ux*sd*off, math.degrees(math.atan2(ux, -uz)) % 360
def sign(x, z, yaw, w, H, panels, posts=2, pc='5a5d60', **k):
    y0, pn = H, []
    for hh, c, *l in panels: pn.append([round(y0-hh, 2), round(y0, 2), c, [list(q) for q in l]]); y0 -= hh+.1
    OBJECTS.append(dict(k='mast', x=round(x, 2), z=round(z, 2), yaw=round(yaw, 1), w=w, h=H, posts=posts, pc=pc, pn=pn, **k))
one = lambda t, fg=W, f='sans', s=.5: [t, fg, .5, s, f]
def cov(x, z, w, H, panels, off=12.4, **k): sign(*beside('Coverdale Road', x, z, off), w, H, panels, **k)
cov(-1519, 2360, 3.2, 6.4, [[1.4, 'b0302c', one('CHOCOLATE RIVER STATION', W, 'serif', .34)], [.75, W, one('HOLY WHALE', K, 'sans', .5)], [.75, W, one('RISTORANTE', K, 'sans', .5)], [.75, W, one('GIFTS', K, 'sans', .5)]], pc='b0302c')
cov(-1655, 2415, 3, 3.6, [[1.7, W, ['WONDER', '2f7a4a', .7, .34, 'sans'], ['AUTO & TIRE', '2f7a4a', .3, .28, 'sans']]], pc='2f7a4a')
cov(-1712, 2495, 2.2, 6.2, [[2, 'b3262a', one("MCDONALD'S", 'f0c22c', 'sans', .3)]], posts=1, pc='8d9290')
cov(-1118, 2115, 2.8, 6.4, [[1.6, 'b3262a', one('DAIRY QUEEN', W, 'sans', .34)], [.8, '26282b', one('GRILL & CHILL', W, 'sans', .5)], [1, K, one('BLIZZARD SEASON', W, 'read', .4)]], off=11, pc='8d9290')
cov(-1190, 2160, 2, 5.6, [[1.4, '22409a', one('IRVING', W)], [1.6, W, one('CIRCLE K', 'b3262a', 'sans', .3)]], off=11, pc=W, slab=W)
cov(-1490, 2370, 2.6, 3.2, [[1.4, W, one("KWONG'S", 'c0262b', 'sans', .5)]], pc='3f6b4a')
cov(-1628, 2475, 2.4, 6.6, [[1.4, W, one('IRVING', '22409a')], [1.2, '22409a', one('CIRCLE K', W)], [1, K, one('SUBWAY', 'f0c22c')]], pc=W, slab=W)
cov(-1688, 2530, 3.2, 7.4, [[1.6, '1f6b44', one('DOLLARAMA', 'f0c92c', 'sans', .4)], [.8, W, one('CIBC', '8a1f2b')], [.8, W, one('H&R BLOCK', '1f7a3a')], [.8, W]], pc='6a4f3c')
cov(-1752, 2570, 3, 7.4, [[1.2, 'a8202c', one('TIM HORTONS', W, 'sans', .5)], [1.1, 'b3262a', one('DRIVE THRU', W, 'sans', .4)]], pc='8d9290', top='half', topc='e8d9b0')
cov(-1772, 2580, 3.2, 7.6, [[2, 'b3262a', one("WENDY'S", W, 'sans', .4)], [1.2, W, one('FRESH NEVER FROZEN', K, 'read', .34)]], pc='b3262a')
cov(-1858, 2628, 6, 8, [[2, 'f0c62c', ['JEAN COUTU', 'b3262a', .64, .4, 'sans'], ['PHARMACY', 'b3262a', .24, .22, 'sans']]], pc='5a3c2c', pw=.7)
cov(-2182, 2740, 2.4, 9, [[4, 'b3272d', ['SHOPPERS', W, .66, .13, 'sans'], ['DRUG MART', W, .44, .13, 'sans']]], pc=W)
cov(-2300, 2770, 2.4, 5.4, [[1.4, 'c22f33', one('GAS BAR', W)], [1.2, W, one('151.9', K, 'led', .6)]], pc=W)
cov(-2460, 2812, 3, 7, [[1, '3a3d40', one('620', W, 'sans', .6)], *[[.55, W, one(t, K, 'sans', .55)] for t in ("READ'S", 'BARBER', 'TAILOR', 'OPTICIAN', 'TRAVEL', 'TAX', 'CLINIC', 'FLORIST')]], pc='8d9290')
cov(-2620, 2850, 1.8, 3.4, [[1.2, '6a3f8a', one('698', W)]], posts=1, pc='8d9290'); cov(-2755, 2905, 2.2, 3, [[1.2, '2a5fa8', one('OFFICES', W, 'sans', .4)]]); cov(-2740, 2885, 3.4, 3, [[1.7, '2a4f9a', one('LIONS CLUB', W, 'sans', .3)]], off=11.4)
cov(-2945, 2935, 1.8, 3.8, [[1.6, 'a8282c', one('MEAT MARKET', W, 'sans', .24)]], posts=1, off=11); cov(-2984, 2960, 3.2, 7.4, [[1.2, '24407e', one('VOGUE PLAZA', W, 'sans', .5)], *[[.7, W] for _ in range(5)]], off=11, pc='8d9290'); cov(-3066, 2980, 2.8, 5.4, [[2.2, W, one('721', '2a5fa8', 'sans', .5)]], off=11, pc='8d9290')
cov(-3180, 3060, 2.6, 6.6, [[1.7, 'c5282f', one('PETRO', W, 'sans', .4)], [1.3, W, one('151.9', K, 'led', .6)], [.9, 'a8202c', one('TIM HORTONS', W)]], pc=W); cov(-3260, 3055, 2.6, 4.4, [[1.6, K, one('KANG MOTORS', 'e07a26', 'sans', .34)]], off=10, posts=1)
def oval(x, z, yaw, w=2.4, hh=3.2, y=1.2): OBJECTS.append(dict(k='oval', x=round(x, 2), z=round(z, 2), yaw=round(yaw, 1), w=w, h=hh, y=y, rim='e6e4d6', c='24508f', bm='stone', bc='8a8274', lines=[['TOWN OF', .7, .28, W], ['RIVERVIEW', .45, .4, W]]))
for i, fx, off, side in ((330397366, 'N', 13, 0), (332979093, 'N', 0, 0)): pass
# canopies over pumps where the map has only the shop
def bx(cx, cz, yaw, u, v, hl, hw, y, hh, c):
    a = math.radians(yaw); nx, nz = math.sin(a), -math.cos(a); dx, dz = nz, -nx; OBJECTS.append(dict(k='box', x=round(cx+dx*u+nx*v, 2), z=round(cz+dz*u+nz*v, 2), yaw=round(yaw, 1), hl=hl, hw=hw, y=y, h=hh, c=c))
def canopy(x, z, yaw, hl, hw, c, line_, n=3):
    bx(x, z, yaw, 0, 0, hl, hw, 4.6, .8, c); bx(x, z, yaw, 0, 0, hl+.03, hw+.03, 4.72, .22, line_)
    for k in range(n):
        u = (k-(n-1)/2)*(2*hl-4)/max(1, n-1); bx(x, z, yaw, u, 0, .2, .2, -.4, 5, W); bx(x, z, yaw, u, 0, 1.9, .5, -.3, .48, 'b9b7b0'); bx(x, z, yaw, u-.9, 0, .4, .28, .18, 1.7, 'e6e8e8'); bx(x, z, yaw, u+.9, 0, .4, .28, .18, 1.7, 'e6e8e8')
canopy(-2284, 2764, 343, 9, 4, W, 'c22f33'); canopy(-1622, 2496, 323, 9, 4.4, W, '22409a'); canopy(1119, 1402, 8, 11, 4, W, 'c8262e')
hil = lambda x, z, w, H, pn, off=5, **k: sign(*beside('Hillsborough Road', x, z, off), w, H, pn, **k)
hil(1095, 1395, 2.6, 6.4, [[1.7, 'c8262e', one('PETRO', W, 'sans', .4)], [1.3, W, one('151.9', K, 'led', .6)]], pc=W); hil(1290, 1415, 2.6, 4.4, [[.8, '2f7a4a', one('COVERDALE CENTRE', W, 'sans', .4)], [1.6, K, one('SKATE · SWIM · PLAY', 'f0a02c', 'led', .24)]], pc='2f7a4a', top='half', topc='2f7a4a'); hil(1940, 1712, 2, 3.4, [[.8, K, one('TERRIS', W)], [1, W]], posts=1); hil(1858, 1640, 1.8, 3, [[1, W, one('BAKE SHOP', 'a8262c')]], posts=1)
for x0 in (-306, -292): x, z, y = beside('Hillsborough Road', x0, 1668, 14); sign(x, z, y+22, 6.4, 6.4, [[3.2, 'dfe2e0' if x0 < -300 else 'c9d6dc']], posts=3, pc='5a5048', pw=.3)
x, z, y = beside('Pine Glen Road', -1250, 2230, 4.4); sign(x, z, y, 1.8, 4, [[1.3, W, one('TIRES', 'b3262a')]], posts=1)
x, z, y = beside('Findlay Boulevard', -1448, 3935, 8); sign(x, z, y, 2.6, 6.6, [[1.5, '1f8f4a', one('FAST FUEL', W, 'sans', .4)], [1.3, W, one('150.9', K, 'led', .6)], [.9, 'a8202c', one('TIM HORTONS', W)]], pc=W)
x, z, y = beside('Findlay Boulevard', -1250, 4465, 9); sign(x, z, y, 3.6, 7.6, [[2.2, '1f8a4f', one('KENT', 'f4c81f', 'sans', .6)]], pc='1f8a4f')
oval(-1245.5, 2161, 60); oval(-2990.5, 2955, 160)

# overhead amber pedestrian signals: a pole on each side, arm over the lanes
def amber(name, x, z, half):
    for s in (1, -1):
        X, Z, y = beside(name, x, z, 0.01); a = math.radians(y); nx, nz = -math.cos(a)*s, -math.sin(a)*s; ux, uz = math.sin(a), -math.cos(a); px, pz = X+ux*3.2*s, Z+uz*3.2*s; OBJECTS.append(dict(k='pedarm', x=round(px+nx*(half+1), 2), z=round(pz+nz*(half+1), 2), x2=round(px+nx*(half-4.2), 2), z2=round(pz+nz*(half-4.2), 2)))
for x, z in ((-1531, 2375), (-1690, 2505), (-2615, 2850), (-3200, 3040)): amber('Coverdale Road', x, z, 8.6)
for x, z in ((40, 1500), (1440, 1440), (1735, 1575), (2620, 2400)): amber('Hillsborough Road', x, z, 5.2)
for x, z in ((-1168, 2510), (-1181, 2660), (-1121, 3020)): amber('Pine Glen Road', x, z, 4.8)

# ---------- unseen houses: shares counted by the survey
def near(names, reach, box=None):
    S = [(p[i], p[i+1], p[i+2]-p[i], p[i+3]-p[i+1]) for r in RD if r.get('car') and re.match(names, r.get('name') or '') for p in [r['p']] for i in range(0, len(p)-2, 2)]; o = []
    for q in BL.values():
        p = q['p']; x, z = sum(p[::2])/(len(p)//2), sum(p[1::2])/(len(p)//2)
        if box and not (box[0] < x < box[2] and box[1] < z < box[3]) or q['id'] in HAND or q['id'] in LANDMARK: continue
        for ax, az, dx, dz in S:
            if abs(ax-x) > 400 and abs(ax+dx-x) > 400: continue
            t = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz or 1)))
            if math.hypot(ax+dx*t-x, az+dz*t-z) < reach: o.append(q['id']); break
    return o
BASE = dict(trim='f0f0ec', plain=1, stone=.08)
AREA += [
 dict(BASE, ids=near('Hillsborough Road', 75, (-400, 1200, 3200, 3100)), side=[['eceeec', 13], ['c9bda3', 5], ['a9977c', 3], ['e6dfb8', 7], ['9ba1a4', 7], ['7f8f7a', 3], ['9b4a3e', 3], ['2f4358', 1]], roof=[['4a4c50', 6], ['6b5a4e', 5], ['7a7672', 4]], sty=[['bung', 45], ['cape', 18], ['gable', 28], ['new2', 9]], end=[[1, 4], [2, 1]], porch=.4, gar=.25, pitch=[.45, .8]),
 dict(BASE, ids=near('Route 114', 110), side=[['eceeec', 8], ['e6e2d2', 2], ['b9b3a2', 1]], roof=[['3f4144', 5], ['5a4a42', 2]], sty=[['gable', 5], ['cape', 4], ['bung', 3]], porch=.6, gar=.2, pitch=[.6, 1]),
 dict(BASE, ids=near('Chemin Milner Road', 60), side=[['eceeec', 9], ['e3dcc8', 2], ['c3c9cb', 1]], roof=[['6b5a4e', 4], ['77787a', 4]], sty=[['cape', 6], ['bung', 5]], end=[[1, 1]], porch=.25, gar=.1, pitch=[.7, 1.05]),
 dict(BASE, ids=near('Callowhill Road', 60), side=[['5f6a62', 3], ['b9a88c', 3], ['9a9ea0', 3], ['e9ebe8', 3]], roof=[['4a4a4c', 5], ['5d534b', 3]], sty=[['split', 8], ['bung', 2]], gar=.35, porch=.1, pitch=[.35, .5]),
 dict(BASE, ids=near('Buckingham Avenue', 60), side=[['e9ebe8', 5], ['a3a8aa', 3], ['b9a88c', 3], ['a9bccb', 2]], roof=[['5d534b', 4], ['6b6d6c', 4]], sty=[['split', 5], ['bung', 5]], end=[[1, 3], [2, 1]], gar=.2, porch=.15, pitch=[.35, .5]),
 dict(BASE, ids=near('Lawson Avenue', 60), side=[['c9bda3', 4], ['a9adaf', 3], ['b39c7c', 3], ['e9ebe8', 3]], roof=[['5a524b', 5], ['5f6163', 3]], sty=[['bung', 5], ['split', 3], ['gable', 2]], gar=.1, porch=.1, pitch=[.3, .45]),
 dict(BASE, box=[-3500, 2880, -1210, 5300], side=[['e9ebe8', 7], ['c9bda3', 3], ['a3a8aa', 2], ['8fa6b8', 2], ['8a9a84', 1]], roof=[['5a524b', 5], ['5f6163', 4], ['4a4a4c', 3]], sty=[['bung', 5], ['split', 5]], end=[[1, 5], [2, 1]], gar=.25, porch=.12, pitch=[.35, .5])]
