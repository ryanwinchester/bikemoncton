"""Hand readings of docs/survey/dieppe.json: Acadie, Amirault, Gauvin, Dieppe Boulevard, Chartersville, Adelard-Savoie, Industrielle and the other major streets of Dieppe.
The places people know are modelled in src/buildings/landmarks-dieppe*.js. Houses: house() reads the survey's own fields; b(), flats() are set by hand.
Corrections to the survey: UNIplex has a footprint (865465244); the aquatic centre is 324586344, not 672754079 (kept as a plain building)."""
import json, math, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SV = json.load(open(ROOT+'/docs/survey/dieppe.json'))['buildings']; BL = {q['id']: q for q in json.load(open(ROOT+'/public/data/buildings.json'))}; RD = json.load(open(ROOT+'/public/data/roads.json'))
W, K = 'f0f0ec', '1c1d1f'; HAND, OBJECTS, AREA = {}, [], []
_js = ''.join(open(ROOT+f'/src/buildings/landmarks-dieppe{s}.js').read() for s in ('', '-b', '-c', '-d'))
LANDMARK = {b['osm']: b.get('name') or 'by hand' for b in SV if str(b['osm']) in _js and b['osm'] != 672754079}; LANDMARK[865465244] = 'UNIplex'; LANDMARK[324586344] = 'Aquatic centre'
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
    if b_['osm'] in BL and b_['osm'] not in LANDMARK and re.search('house|bungalow|cottage|split|cape|farm|foursquare', b_['type'], re.I) and not re.search('residence|old station|service station|forge|petrol|apartments|office|café', b_['type'], re.I): house(b_)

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
def bx(cx, cz, yaw, u, v, hl, hw, y, hh, c):
    a = math.radians(yaw); nx, nz = math.sin(a), -math.cos(a); dx, dz = nz, -nx; OBJECTS.append(dict(k='box', x=round(cx+dx*u+nx*v, 2), z=round(cz+dz*u+nz*v, 2), yaw=round(yaw, 1), hl=hl, hw=hw, y=y, h=hh, c=c))
def canopy(x, z, yaw, hl, hw, c, line_, n=3):
    bx(x, z, yaw, 0, 0, hl, hw, 4.6, .8, c); bx(x, z, yaw, 0, 0, hl+.03, hw+.03, 4.72, .22, line_)
    for k in range(n):
        u = (k-(n-1)/2)*(2*hl-4)/max(1, n-1); bx(x, z, yaw, u, 0, .2, .2, -.4, 5, W); bx(x, z, yaw, u, 0, 1.9, .5, -.3, .48, 'b9b7b0'); bx(x, z, yaw, u-.9, 0, .4, .28, .18, 1.7, 'e6e8e8'); bx(x, z, yaw, u+.9, 0, .4, .28, .18, 1.7, 'e6e8e8')
def amber(name, x, z, half):
    for s in (1, -1):
        X, Z, y = beside(name, x, z, 0.01); a = math.radians(y); nx, nz = -math.cos(a)*s, -math.sin(a)*s; ux, uz = math.sin(a), -math.cos(a); px, pz = X+ux*3.2*s, Z+uz*3.2*s; OBJECTS.append(dict(k='pedarm', x=round(px+nx*(half+1), 2), z=round(pz+nz*(half+1), 2), x2=round(px+nx*(half-4.2), 2), z2=round(pz+nz*(half-4.2), 2)))
for x, z in ((-1531, 2375), (-1690, 2505), (-2615, 2850), (-3200, 3040)): amber('Coverdale Road', x, z, 8.6)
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
SG = lambda k=2, bay=3.6, **q: dict(w='sashw', wo=dict(bay=bay, k=k, gap=.12, ww=.85, wh=1.35, sill=.9), **q)
# the three-winged building on Rue Aucoin (not seen; not the aquatic centre) and the newer blocks of flats nobody photographed: plain
flats(672754079, 6.4, 2, 'cfc6b2', 'W', 'brick', 4, par=.3)
for i, f in ((332788980, 5), (1305331651, 4), (1576409956, 6), (1576409957, 6), (1576409958, 6), (1576464752, 6), (1576934150, 6), (1153476726, 6), (1153476727, 6), (1153476728, 6), (1577293879, 6), (1577293880, 6), (1134187347, 6), (1576409960, 4)):
    if i in BL: flats(i, f*3.05+.5, f, ('d9dbda', 'cfd0cc', 'd6d2c8')[i % 3], 'S', 'smooth', 4, t='3a3d40', par=.5, cop='8d9294', z=[dict(s=q, a=a_, b=a_+.12, c='6b7075') for q in 'NSEW' for a_ in (.18, .7)], x=[['balc', 'A', 3, 1, 3, '3a3d40', 1]])

# ---------- Acadie Avenue and the west end
b(295039152, 3.4, 'd9bd8c', 'E', 'vinyl', w='sashw', wo=dict(bay=3, ww=1, wh=1.6, sill=.8), p=.8, t='efeee8', o=dict(p=.6), par=0, r=gab('e27d8e', .95, .45, seam=1, att=1), x=[['can', 'N', .5, 6, 2.6, 2.6, .3, 'e27d8e', 4, 'efeee8'], ['can', 'S', .5, 5, 3, .5, .15, '9a7a55', 4, '8a6a48'], T('E', .5, 3, 4, .5, 'CAFÉ ARCHIBALD', '7a2f3a', 'efe6d0')])
b(556786958, 10.3, '4b4f56', 'N', 'board', 3, w='wide', wo=dict(bay=5, ww=3, wh=2, sill=.6, glass=90), p=.9, t='1f2123', o=dict(p=.7), g=dict(k='win', h=3.4, m='stone', mc='77787a', w='wide', c='1f2123', wo=dict(bay=5, ww=3, wh=2, sill=.6)), gs='A', par=.4, cop='2b2d30', hv=2, x=[P('N', .4, .6, 3.4, 10.6, '8c8f92', .5), ['glazed', 'N', .42, .58, 3.8, 10], P('N', .42, .58, 6.4, 7, 'a9612e', .62), ['glazed', 'N', .43, .57, .1, 2.8], ['can', 'N', .5, 5, 1.8, 3, .3, 'a9612e'], T('N', .5, 6.7, 2, .5, '434', K, None, .66), ['balc', 'N', 3, 0, 3.4, '55595c', 1], ['balc', 'N', 3, 2, 3.4, '55595c', 1]])
b(556786957, 11.4, '9aa4ad', 'E', 'vinyl', 4, w='sashw', wo=dict(bay=3, ww=.95, wh=1.4, sill=.9), p=1, t='eeeeea', o=dict(p=1), par=0, r=gab('6b6b6b', .16, .4), x=[P('S', .7, 1, -.4, 4, 'e9ebec', 1.2, 'vinyl'), T('S', .85, 2.8, 6, .6, 'RÉSIDENCE STE-THÉRÈSE', K, None, 1.24), T('S', .85, 3.5, 1.6, .5, '450', K, None, 1.24)])
b(556816499, 3.8, 'e4e4e0', 'W', 'vinyl', w='sashw', wo=dict(bay=4), p=.5, t=W, o=dict(p=.4), par=0, r=gab('6b6b6b', .28, .5), x=[['glazed', 'W', .42, .58, .1, 2.4]])
flats(553355386, 9.2, 3, 'c4c8cc', 'S', 'vinyl', 3.6, par=0, r=gab('4f4e50', .38, .5), x=[['balc', 'S', 99, 0, 3, '7a5638', 1], ['balc', 'S', 99, 1, 3, '7a5638', 1], P('S', .46, .54, 0, 2.3, '4a3a30'), ['can', 'S', .5, 2.6, 1.2, 2.6, .25, W]], **SG())
b(221346554, 3.4, 'b5632f', 'S', 'board', w='sashw', wo=dict(bay=3.2, ww=1.2, wh=1.4, sill=.9), p=.8, t='efece4', o=dict(p=.6), par=0, r=gab('33584a', .75, .5), x=[['gabs', 'S', 1, 5, 2.4, '33584a', 'b5632f'], ['can', 'S', .5, 3, 1.8, 2.6, .25, 'efece4', 2, 'efece4'], T('S', .5, 3.1, 4.4, .5, "HOFER'S BAKERY", 'efece4', '33584a')])
b(121292653, 4.6, 'a7a99f', 'S', 'smooth', g=shop('3a3d40', 3.2), gs='SW', par=.5, cop='d8d8d0', o=dict(p=0), hv=5, b=[band(3.4, 1.2, 'd8d8d0', 'SW', .16)], x=[P('S', .02, .2, 3.2, 5.2, '1f7a45', .3), T('S', .11, 4.2, 2.4, 1.5, 'TD', W, None, .34), T('S', .5, 4, 5, .8, 'SUBWAY', '1f7a3a', None, .2), T('S', .8, 4, 6, .7, 'MARITIME BEAUTY', '2b2d2f', None, .2)])
flats(556816370, 8.8, 3, '54433d', 'N', 'brick', 3.6, w='slider', wo=SL(3.6), z=[dict(s='A', a=0, b=1)], tp=dict(m='smooth', c='cbc2a6'), par=0, r=hip('8d7a5e', .2, 1))
flats(121292654, 9.6, 3, 'c3baa3', 'W', 'smooth', 3.9, w='hotel', wo=dict(bay=3.9, ww=1.8, wh=1.5, sill=.8), g=dict(k='win', h=3.2, m='brick', mc='4f3d38', w='hotel', c='d8d2c4', wo=dict(bay=3.9, ww=1.8, wh=1.5, sill=.8)), gs='A', par=0, r=gab('c2343a', .22, .5, seam=1), x=[['can', 'N', .5, 4, 2, 2.7, .7, 'c2343a', 2, W], T('N', .5, 3.05, 3.4, .5, 'COASTAL INN', W, None, 2.05), ['can', 'W', .5, 7, 4, 3, .6, 'c2343a', 4, W], T('W', .5, 3.3, 5, .5, 'COASTAL INN', W, None, 4.05)])
b(180004827, 3.6, '4d4f55', 'S', 'brick', g=shop('4d4f55', 2.9), gs='SE', par=0, o=dict(p=0), r=hip('a7b3b5', .4, 1.4), b=[band(2.9, .8, 'a9b9bf', 'SE', .5)], x=[P('S', .2, .4, 3.05, 3.6, W, .56), P('S', .6, .8, 3.05, 3.6, '2456a6', .56), P('E', .35, .65, 3.05, 3.6, W, .56)])
flats(332801585, 8.8, 3, '4e3d3a', 'N', 'brick', 3.6, par=.45, cop='eeeeea', **SG())
b(168585792, 4.4, '8d8a84', 'W', 'smooth', g=shop('26282b', 3), gs='WN', par=.6, cop='2b2d30', o=dict(p=.2), hv=4, b=[band(3.2, 1.1, '26282b', 'WN', .14)], x=[T('W', .5, 3.75, 7.4, .8, 'ST. LOUIS BAR & GRILL', W, None, .18), T('N', .5, 3.75, 7.4, .8, 'ST. LOUIS BAR & GRILL', W, None, .18)])
HAND[553355391] = dict(only=1, f=1, H=3.9, m='brick', c='a3794f', front='E', g=None, gs='', w='square', wo=dict(bay=4.4, ww=1.2, wh=1.3, sill=1), p=.7, o=dict(p=.6), t='5a4030', sg=[], par=0, r=gab('6a5a50', .34, .8), x=[['gabs', 'E', 2, 9, 2.6, '6a5a50', '7c3f22'], ['gabs', 'N', 2, 9, 2.6, '6a5a50', '7c3f22'], ['can', 'E', .5, 6, 3, 2.9, .4, '7c3f22', 2, 'a3794f']])
b(556816661, 4.8, 'e6e1d3', 'W', 'vinyl', 1, w='square', wo=dict(bay=4, ww=1, wh=1), p=.5, t='4d3f3b', o=dict(p=.4), par=0, r=gab('4b4144', 1.05, .5, seam=1), x=[P('W', .02, .1, 0, 4.8, '4d3f3b'), P('W', .9, .98, 0, 4.8, '4d3f3b'), P('W', .43, .57, 0, 2.3, '4d3f3b'), ['can', 'N', .35, 9, 2, 2.6, .3, 'e6e1d3', 4, 'e6e1d3'], P('S', .5, .53, 0, 8.4, '7a5342', .9, 'brick')])
b(556787049, 6, 'f0f1ef', 'N', 'vinyl', 2, w='square', wo=dict(bay=4.6, ww=.9, wh=.9, sill=1.1), p=.5, t='3a3d40', o=dict(p=.6), par=0, r=gab('8a8c8e', .3, .3), x=[['escape', 'W', .55, 2, '9a7a55']])
b(332794035, 5.4, 'e6e6e4', 'S', 'metal', w='none', t='cf3a44', o=dict(p=0), par=0, r=gab('2c3036', .25, .5, seam=1), b=[band(4.9, .55, 'cf3a44')], x=[P('S', .3, .5, 0, 4, 'b9bfc0'), P('E', .4, .6, 0, 4, 'b9bfc0')])
b(555584908, 11.4, 'd6d3ca', 'W', 'smooth', 3, w='slot', wo=dict(bay=2.7, ww=1.2, wh=1.8, sill=.9, glass=90), p=1, t='2b2d30', o=dict(p=1), g=shop('2b2d30', 3.8), gs='WSE', par=.5, cop='35373c', rf='c5c9cc', hv=4, z=[dict(s='W', a=0, b=1, c='35373c')], x=[['awn', q, a_, a_+.14, 3.3, c_, .9, .6] for q in 'ES' for a_, c_ in ((.08, 'b8322d'), (.42, '2f6b45'), (.76, 'b8322d'))])

# ---------- Gauvin Road
for i in (330296788, 330296787, 330296789, 330296791): b(i, 5.7, 'e9e9e6', 'E', 'vinyl', 2, w='sashw', wo=dict(bay=3, ww=.85, wh=1.2, sill=1), p=.85, t='f4f4f1', o=dict(p=.85), par=0, r=gab('40484a', .36, .5), x=[['gabs', 'E', 4, 5, 2, '40484a', 'e9e9e6'], ['gabs', 'W', 4, 5, 2, '40484a', 'e9e9e6'], *[['escape', q, a_, 2, 'f0f0ec'] for q in 'EW' for a_ in (.125, .375, .625, .875)]])
b(332788976, 5.2, 'a9adb0', 'N', 'rib', w='none', t='eceeee', o=dict(p=.1, w='square'), par=0, r=gab('b3b6b8', .1, .5, seam=1), x=[*[P('N', .08+j*.17, .08+j*.17+.12, -.1, 4.1, W, .08) for j in range(4)], *[['glazed', 'N', .085+j*.17, .195+j*.17, 1.1, 3.4] for j in range(4)], ['bays', 'N', [.88], 7, 1.6, 0, 3.6, dict(w='none', c='8d9294')], ['glazed', 'N', .8, .96, .2, 3]])
b(556816268, 6.6, '7f4128', 'N', 'brick', 2, w='wide', wo=dict(bay=4.2, ww=2.6, wh=1.5, sill=.9), p=.9, t='26282b', o=dict(p=.6), g=shop('2b2d30', 3.3), gs='NW', par=0, r=gab('4a4c50', .34, .5), x=[P('N', .02, .22, -.3, 8.2, '34373d', .4), T('N', .12, 6, 3.4, .8, 'YOGA', W, None, .44), *[P('W', .05+j*.24, .21+j*.24, 3.1, 3.7, W, .5) for j in range(4)]])
flats(332794006, 9, 3, '4a4b52', 'N', 'vinyl', 3.6, g=dict(k='shop', h=3, c='2b2d30', m='stone', mc='b3aea6'), gs='N', par=0, r=hip('77797d', .3, .6), x=[P('N', .05, .7, 2.9, 3.6, '2f6fd0', .2)], **SG())
flats(332802432, 9.6, 3, '8e9196', 'S', 'vinyl', 3.8, par=0, r=gab('77797d', .4, .5), x=[['gabs', 'S', 2, 8, 3, '77797d', '8e9196'], ['balc', 'S', 5, 1, 3.4, W, 1], ['can', 'S', .5, 3, 1.4, 2.7, .3, W, 2, W]], **SG())
flats(582043633, 8.6, 3, '565b5f', 'N', 'vinyl', 3.8, par=0, r=hip('77797d', .34, .6), x=[['balc', 'N', 99, 0, 3, W, 1], ['balc', 'S', 99, 0, 3, W, 1], ['can', 'N', .5, 3, 1.4, 2.7, .3, W, 2, W]], **SG())
b(332794024, 3, 'aab0b4', 'N', 'vinyl', w='picture', p=.8, t=W, o=dict(p=.6), par=0, r=gab('77797d', .7, .5), x=[['gabs', 'N', 2, 5, 3, '77797d', 'aab0b4'], ['can', 'N', .5, 2.4, 1.2, 2.4, .25, W, 2, W]])
flats(672754766, 5.6, 2, 'a4a2a4', 'N', 'vinyl', 3.8, par=0, r=gab('8d8f94', .34, .5))

# ---------- Amirault Street
b(673021855, 6.8, 'b39a72', 'E', 'board', 2, w='none', t='1c1d1f', o=dict(p=.2, w='wide'), par=.5, cop='e4e4e0', hv=4, z=[dict(s='N', a=0, b=1, c='2f2927', m='smooth')], x=[*[['glazed', 'E', .06+j*.115, .12+j*.115, .8, 3.8] for j in range(5)], P('E', .29, .35, 3.8, 7.2, '9aa0a4', .1, 'metal'), ['bays', 'E', [.78], 11, 1.5, 3.4, 8.1, dict(w='none', c='c9ccce', m='smooth', p=0)], P('E', .7, .76, 3.6, 7.8, 'a9adb0', 1.54), ['glazed', 'E', .68, .88, .1, 3.2], P('E', .91, .98, -.3, 7.8, '2f2927', .5), T('N', .5, 5.4, 5, .9, 'NOVA CLINIC', W, None, .1), T('E', .8, 5.8, 5.4, .9, 'NOVA CLINIC', K, None, 1.6), T('E', .4, 5.6, 5, .8, 'SUBWAY', '1f7a3a', None, .1)])
b(673022262, 6.4, 'c2ac82', 'E', 'smooth', 2, w='sashw', wo=dict(bay=3, ww=1, wh=1.6, sill=.8), p=1, t='e4dccb', o=dict(p=.6), par=.7, cop='e4dccb', x=[['box', 0, 0, 5, 3.4, 1.4, 'c2ac82', 'smooth'], ['box', 0, 0, 5.3, 3.7, .5, '3a3635', 'smooth'], P('E', 0, .06, 0, 7.6, 'e4dccb', .2), P('E', .94, 1, 0, 7.6, 'e4dccb', .2), ['glazed', 'E', .44, .56, .1, 2.6]])
b(673022101, 4, '4e3f36', 'N', 'brick', g=shop('4e3f36', 3), gs='NE', par=.4, cop='b9a98a', o=dict(p=0), hv=4, b=[band(3, .9, 'b9a98a', 'NE', .3)], x=[T('N', .3, 3.45, 5, .5, 'À LOUER / FOR RENT', '2b2d2f', W, .34)])
b(673021982, 4.4, 'e3e4e2', 'W', 'smooth', g=shop('3a3d40', 3), gs='W', par=.35, cop='c9cdd0', hv=2, b=[band(3.2, 1, 'c9cdd0', 'A', .14)], x=[T('W', .35, 3.7, 4.6, .8, 'IRVING', '22409a', None, .18), T('W', .72, 3.7, 4, .7, 'CIRCLE K', 'b3262a', None, .18)])
b(673021845, 4.8, '8c8a84', 'W', 'smooth', w='none', t='d8d8d4', o=dict(p=0), par=.4, cop='c23b35', z=[dict(s='N', a=0, b=1, g=dict(k='dock', h=3.6, c='d9dbda')), dict(s='S', a=0, b=1, g=dict(k='dock', h=3.6, c='d9dbda'))], x=[T('W', .5, 3.9, 8, .8, 'RUBBER DUCK CAR WASH', W, 'c23b35', .14)])
b(371807853, 3.6, 'a39a8b', 'E', 'smooth', w='none', t='efece2', o=dict(p=.4, w='sashw'), par=0, r=hip('37353a', .7, 1), x=[T('E', .5, 2.5, 7, .7, 'CHARTERSVILLE', '3a3634', None, .08), ['can', 'N', .5, 7, 4, 3, .6, 'efece2', 4, 'efece2'], ['glazed', 'N', .42, .58, .1, 2.6]])
b(371807856, 3.2, 'b8aa93', 'E', 'vinyl', w='sashw', wo=dict(bay=3.4), p=.9, t='f0ede4', o=dict(p=.7), par=0, r=gab('3d3634', .42, .6), x=[['gabs', 'E', 2, 5, 2.2, '3d3634', 'b8aa93'], ['can', 'E', .3, 3.4, 1.8, 2.6, .3, 'f0ede4', 2, 'f0ede4']])
flats(672760334, 8, 3, '7d8274', 'S', 'vinyl', 3.6, par=0, r=gab('3d3b3c', .55, .6), x=[['bays', 'S', [.22, .78], 6, 1.4, 0, 8, dict(c='e3d7ac', m='vinyl', w='sashw', wo=dict(bay=3, k=2, gap=.12, ww=.85, wh=1.35, sill=.9), g=0)], ['balc', 'S', 2, 1, 3, '3a3634', 1], ['gabs', 'S', 2, 6.4, 3.4, '3d3b3c', 'e3d7ac']], **SG())
b(672760320, 3.6, '5c6b60', 'S', 'vinyl', w='sashw', wo=dict(bay=5), p=.6, t=W, o=dict(p=.2), par=0, r=gab('3c3a3a', .4, .5))
flats(672760614, 5.9, 2, 'a59a88', 'E', 'vinyl', 3.2, w='sashw', wo=dict(bay=3.2, ww=.95, wh=1.4, sill=.9), par=0, r=gab('7b7772', .3, .5), z=[dict(s='S', a=0, b=1, c='efe2b0'), dict(s='N', a=0, b=1, c='efe2b0')], x=[['can', 'E', .5, 3.4, 2, 2.6, .35, 'f2efe6', 2, 'f2efe6']])
b(548858871, 4, 'd9d5cb', 'N', 'smooth', g=shop('3a3d40', 2.9), gs='N', par=.3, cop='c4232a', b=[band(3, .9, 'd9d5cb', 'A', .1), band(3.75, .3, 'c4232a', 'A', .14)], x=[T('N', .5, 3.4, 3, .6, 'ESSO', 'c4232a', W, .14)])
flats(672759717, 5.6, 2, 'e6e7e3', 'S', 'vinyl', 4, w='wide', wo=dict(bay=4, ww=2, wh=1.2, sill=1), g=dict(k='win', h=2.8, m='brick', mc='7a4a3c', w='wide', c=W, wo=dict(bay=4, ww=2, wh=1.2, sill=.9)), gs='A', par=0, r=gab('4b4540', .3, .6))
flats(672760008, 5.6, 2, '5a3a31', 'S', 'brick', 4, w='wide', wo=dict(bay=4, ww=2, wh=1.2, sill=1), par=0, r=gab('4b3e39', .3, .6))
flats(672760275, 5.6, 2, 'a88f73', 'S', 'brick', 3.8, par=0, r=gab('55504c', .32, .5), x=[['can', 'S', .5, 12, 1.7, 2.6, .35, '55504c', 5, W]])
flats(672760319, 5.8, 2, 'd5d0c4', 'S', 'vinyl', 3.6, par=0, r=gab('6a6562', .35, .5))
b(672759578, 3, 'e0d29c', 'W', 'vinyl', w='sashw', p=.9, t=W, o=dict(p=.7), par=0, r=gab('4a3a34', .7, .4), x=[['gabs', 'W', 2, 6.4, 5, '4a3a34', 'e0d29c']])
b(672759804, 6.2, 'e4e0d4', 'W', 'vinyl', 2, w='sashw', wo=dict(bay=5, ww=1, wh=1.7, sill=.7), p=1, t='f0eee6', g=dict(k='shop', h=3.1, c='f0eee6'), gs='W', o=dict(p=.3), par=.7, cop='f0eee6', rf='4a4644', hv=0, b=[band(6.5, .35, 'f0eee6', 'W', .3)], x=[T('W', .5, 3.35, 6, .5, 'AMIRAULT VARIETY', 'a8262c', W, .14)])
b(672780719, 3.7, 'e3e3df', 'N', 'smooth', w='six', wo=dict(bay=4.4, ww=2.6, wh=1.6, sill=.9, glass=30), p=1, t='6b7072', o=dict(p=.6), par=.5, cop='c9c9c4', x=[['up', 'N', .5, 7, .9, 'curve', 'c9c9c4'], ['can', 'N', .85, 5, 1.5, 2.9, .22, 'e3e3df'], P('W', .3, .7, -.2, 3, '8d9294')])
b(673022044, 3, 'e2d6ad', 'E', 'vinyl', w='arch', wo=dict(bay=2.6, ww=1, wh=2, sill=.6), p=.9, t='f4f2ea', o=dict(p=.6, w='sashw'), par=0, r=gab('2e2d30', .95, .4, att=1), x=[['gabs', 'E', 1, 4.4, 2.6, '2e2d30', 'e2d6ad'], ['can', 'E', .5, 5, 2, .5, .15, '4a3428', 3, '4a3428']])

# ---------- Dieppe Boulevard, Englehart, Adelard-Savoie
b(324250283, 5.4, 'd9d3b8', 'W', 'smooth', g=shop('6b6462', 3.4), gs='W', t='a08a62', o=dict(p=0), par=.8, cop='a08a62', hv=12, z=[dict(s='W', a=.46, b=.54, c='a9b0b8')], b=[[-.4, 1.8, .06, '6b6462', 'NSE']], x=[['fins', 'W', 9, 1.4, .5, 'a08a62', 0, 6.2], ['up', 'W', .5, 16, 2.6, 'curve', 'a9b0b8'], *[P('W', .06+j*.098-.02, .06+j*.098+.02, 4.1, 4.9, c_, .18) for j, c_ in enumerate(('b3262a', '2456a6', '24407e', '8a2f2c', '1f6b45', '2b2d2f', '7a4a2c', '2456a6', '5a5d60', '4a3326'))], *[T('W', .06+j*.098, 4.5, 6, .6, t_, W, None, .2) for j, t_ in ((0, 'ALTIMAXX'), (2, 'SHERWIN-WILLIAMS'), (3, 'MAGNACHARGE'), (4, 'AKHURST'))]])
b(529284226, 4.4, '3a3432', 'W', 'rib', w='none', t='b01f24', o=dict(p=0), par=.5, cop='26221f', hv=3, b=[[-.4, 1, .1, '6f6a66', 'A']], x=[['glazed', 'W', .05, .9, .6, 3], ['glazed', 'S', .3, .95, .6, 3], P('W', .9, .99, -.4, 6.4, 'b01f24', .9), P('S', 0, .1, -.4, 6.4, 'b01f24', .9), T('W', .45, 3.75, 5, .8, "MCDONALD'S", W, None, .1), T('S', .6, 3.75, 5, .8, "MCDONALD'S", W, None, .1)])
b(173976266, 4.4, '7a4a38', 'S', 'brick', g=win('3a2c26', 3), gs='SW', t='e4d6b8', o=dict(p=.3), par=.5, cop='c9b48c', hv=2, b=[band(3.1, 1.2, 'e4d6b8', 'SW', .16)], x=[T('S', .5, 3.7, 5.4, .8, 'TIM HORTONS', 'a8202c', None, .2), T('W', .5, 3.7, 5.4, .8, 'TIM HORTONS', 'a8202c', None, .2)])
b(529284670, 3.8, '6b4632', 'S', 'board', g=shop('4a3326', 2.9), gs='S', par=0, o=dict(p=.2), r=gab('6f7276', .5, .7), x=[['gabs', 'S', 2, 7, 4.4, '6f7276', '6b4632'], T('S', .5, 3.3, 4, .6, 'SHELL', 'b3262a', 'f0c22c', .2)])
b(324264310, 9.6, 'dccb95', 'W', 'smooth', 3, w='hotel', wo=dict(bay=3.8, ww=1.7, wh=1.4, sill=.8), p=1, t='efe6cc', o=dict(p=1), par=0, r=hip('4d4a48', .42, .7), b=[band(3.1, .3, 'efe6cc'), band(9.2, .4, 'efe6cc')], x=[['tower', 'SW', 7.4, 1.6, 'cone', 4.6, '4d4a48', dict(m='smooth', c='dccb95', w='hotel', wo=dict(bay=3, ww=1.4, wh=1.4, sill=.8), round=1, cc='efe6cc')], ['gabs', 'W', 1, 14, 4.6, '4d4a48', 'dccb95'], T('W', .5, 10.8, 5, 1, 'QUALITY INN', W, '2f7a45', .7), ['can', 'W', .5, 9, 5, 3.2, .6, 'efe6cc', 4, 'efe6cc']])
b(386209189, 3.8, 'c2ad8a', 'E', 'smooth', w='sashw', wo=dict(bay=3.6, ww=1, wh=1.6), p=.8, t='efece2', o=dict(p=.6), par=0, r=gab('5b4338', .5, .6), x=[['tower', 'NE', 4.4, 2.6, 'pyr', 2.6, '5b4338', dict(m='brick', c='7a4335', w='none', gm='brick', gc='7a4335', cc='efece2')]])
b(672752145, 4.4, 'e2e2e0', 'S', 'smooth', w='slot', wo=dict(bay=3, ww=1.3, wh=2.4, sill=.7, glass=90), p=1, t='2b2d30', o=dict(p=1), par=.5, cop='bdbfc0', hv=5, b=[[-.4, .9, .06, 'bdbfc0', 'A']], x=[T('S', .2, 3.9, 2, .9, 'EY', '2b2d2f')])
b(672752334, 5.6, 'd8d0b8', 'S', 'smooth', g=shop('41454b', 3.4), gs='SE', o=dict(p=0), par=.8, cop='c79a4e', hv=9, b=[band(3.6, 1.4, '41454b', 'SE', .14)], x=[['fins', 'S', 9, 1.8, .4, 'd8d0b8', 0, 6.4], ['bays', 'N', [.06], 9, .8, 0, 8.2, dict(deep=8, w='none', c='c79a4e', m='smooth')], T('N', .06, 6.6, 7, 1.2, 'GOODLIFE FITNESS', 'b3262a', '5a5d60', .9), T('S', .3, 4.3, 5, .8, 'MASSAGE', W, None, .2), T('S', .6, 4.3, 5, .8, "PAPA JOHN'S", W, '1f6b45', .2), T('S', .85, 4.3, 6, .8, 'GOODLIFE FITNESS', 'e2463c', None, .2)])
b(672754872, 5.2, 'cfc6ad', 'S', 'smooth', g=shop('5a5d60', 3.4), gs='SW', o=dict(p=0), par=.7, cop='8d7a5e', hv=9, b=[band(3.6, 1.5, 'cfc6ad', 'SW', .14)], x=[P('S', .06, .36, 3.6, 6.6, '1f6b44', .3), T('S', .21, 5, 9, 1.5, 'DOLLARAMA', 'f0c92c', None, .34), T('S', .7, 4.4, 7, .9, 'PIZZA DELIGHT', 'b3262a', None, .2)])
HAND[324988887] = dict(only=1, canopy='e3b04a')
b(324988886, 6, 'a7adb0', 'N', 'smooth', w='none', t='2456a6', o=dict(p=0), par=.8, cop='7d8488', hv=10, x=[['glazed', 'N', .3, .7, .2, 3.4], ['can', 'N', .5, 30, 3, 3.5, .5, '7d8488', 6, 'c9cdcd'], ['gabs', 'N', 1, 16, 4, '7d8488', 'c9cdcd'], T('N', .5, 5.2, 9, 1.4, 'CO-OP', '2456a6', None, .7), P('N', .06, .24, 1, 3, '5a6b78'), P('N', .76, .94, 1, 3, '5a6b78')])
b(672751954, 7.4, 'cdb98c', 'S', 'smooth', 2, w='square', wo=dict(bay=6, ww=2, wh=1.6, sill=.9), p=1, t='2b2d30', g=shop('3a2f2b', 3.6), gs='SW', o=dict(p=.4), par=.5, cop='6b3a30', hv=2, z=[dict(s='S', a=0, b=.12, c='6b3a30', m='brick'), dict(s='S', a=.88, b=1, c='6b3a30', m='brick')], x=[T('S', .5, 4, 9, 1, 'JEAN COUTU', 'c0262b', None, .12), T('W', .5, 4, 9, 1, 'JEAN COUTU', 'c0262b', None, .12)])
b(386369255, 6.4, 'd8c9a0', 'S', 'smooth', 2, w='slot', wo=dict(bay=2.5, ww=1, wh=1.6, sill=.9), p=1, t='2b2d30', g=dict(k='blank', h=3.4), gs='S', o=dict(p=.1), par=.5, cop='a89a78', hv=3, x=[['glazed', 'S', .2, .3, .1, 2.6], ['glazed', 'S', .7, .8, .1, 2.6], ['awn', 'S', .19, .31, 3.3, '24407e', 1.2, .8], ['awn', 'S', .69, .81, 3.3, '24407e', 1.2, .8], T('S', .5, 3.7, 9, .6, 'NATIONAL ENERGY EQUIPMENT', '24407e')])
b(386369242, 6.4, '4b5a66', 'S', 'rib', 2, w='square', wo=dict(bay=6, ww=1.4, wh=1.4, sill=.9), p=.8, t=W, g=dict(k='blank', h=3.2), gs='SE', o=dict(p=.1), par=.4, cop=W, hv=3, x=[['glazed', 'S', .35, .6, .5, 2.7], ['glazed', 'E', .3, .7, .5, 2.7], P('S', .74, .96, 3.2, 4.8, W, .14), T('S', .85, 4, 5.4, .8, 'GUILLEVIN', '24407e', None, .18)])
b(386369269, 6.4, '7a4a33', 'N', 'brick', 2, w='wide', wo=dict(bay=5, ww=1.8, wh=1.3, sill=1), p=.7, t='3a3d40', o=dict(p=.1), par=.4, cop='5a3a2c', hv=3, x=[['glazed', 'N', .42, .54, .1, 2.7]])
b(386369258, 7, 'd3d6d9', 'S', 'smooth', 2, w='square', wo=dict(bay=4, ww=1, wh=1, sill=1.2), p=1, t='3a3d40', g=dict(k='blank', h=3.4, mc='8d9296'), gs='A', o=dict(p=1), par=.4, cop='8d9296', hv=6, x=[['glazed', 'S', .3, .36, .1, 2.7], ['glazed', 'S', .7, .76, .1, 2.7]])
for j, i in enumerate((386369250, 386369244, 386369256, 386369253, 386369264, 386369268, 386369263, 386369266)): b(i, 2.8, 'dcd6c4', 'N', 'smooth', w='doors', wo=dict(bay=3.2, ww=2.7, wh=2.2, sill=.05, tint='c4552b'), p=1, t='c4552b', gs='', o=dict(p=1), par=0, r=gab('c9ccd0', .22, .3, seam=1), z=[dict(s=q, a=0, b=1, w='none') for q in 'NS'], x=[*[P(q, .012+k*.049, .012+k*.049+.036, -.05, 2.25, 'c4552b', .05, 'rib') for q in 'EW' for k in range(20)], T('N', .5, 2.2, 1, .8, str(j+1), '7a2a20', None, .05)]+([T('N', .5, 1.2, 5, .8, 'STORAGE', '7a2a20', None, .05)] if j == 7 else []))
b(386369260, 3.2, '5c4a42', 'S', 'brick', w='sashw', wo=dict(bay=2.8), p=1, t='efeeea', o=dict(p=.8), par=0, r=hip('c9ccd0', .35, .8))
b(657661115, 7.2, 'cfc8a6', 'S', 'rib', w='none', t='2f6b43', o=dict(p=0), par=.5, cop='2f6b43', hv=10, z=[dict(s='W', a=0, b=.0001, w='none')], b=[[-.4, 2.6, .05, 'b3a68f', 'A']], x=[*[q for s_ in 'W' for q in (['bays', s_, [.5], 26, 2, 0, 9.4, dict(deep=6, w='none', c='2f6b43', m='smooth')], T(s_, .5, 7, 12, 2.6, 'KENT', 'f0c92c', None, 2.1))], P('W', .42, .48, 0, 3.4, '26343c', 2.06), P('W', .52, .58, 0, 3.4, '26343c', 2.06)])

# ---------- Industrielle
b(386213826, 6, 'a7a9ad', 'E', 'rib', 2, w='slider', wo=dict(bay=4.4, ww=1.4, wh=1, sill=1.1), p=1, t='eceeee', o=dict(p=.1), par=.4, cop='8b8d90', hv=2, x=[P('N', .3, .45, -.1, 3.6, 'e6e8e6'), P('N', .55, .7, -.1, 3.6, 'e6e8e6'), T('E', .5, 3.2, 7, .7, 'PARTS & TOOLS', W, 'b3262a')])
b(386213796, 7, 'b9bbbd', 'E', 'rib', w='none', t='23262c', o=dict(p=.1), par=.4, cop='23262c', hv=2, x=[*[P('E', a_, a_+.17, -.1, 4.4, 'e6e8e6') for a_ in (.42, .62, .81)], ['bays', 'E', [.18], 9, 4, 0, 3.8, dict(w='none', c='23262c', m='smooth')], ['glazed', 'E', .06, .3, .4, 2.8]])
b(386213824, 4.4, 'c3c5c6', 'E', 'rib', g=shop('27456f', 3), gs='E', o=dict(p=0), par=.4, cop='27456f', b=[band(3.2, 1.2, '27456f', 'A', .1)], x=[T('E', .5, 3.8, 6, .7, 'CANADIAN', W, None, .14)])
b(386213801, 4.2, '2f3338', 'W', 'smooth', w='none', t='c23b35', o=dict(p=.1), par=.4, cop='1f2226', hv=2, x=[['glazed', 'W', .1, .4, .4, 2.8], *[P('W', a_, a_+.13, -.1, 3.2, 'dfe1df') for a_ in (.5, .68, .84)], T('W', .3, 3.6, 7, .7, 'FIX AUTO COLLISION', W, 'b3262a', .14)])
b(386213799, 4, '6f5a52', 'W', 'brick', w='wide', wo=dict(bay=5, ww=3, wh=1.7, sill=.8), p=.9, t='f0f0ec', o=dict(p=.5), par=.4, cop='8d8a84', hv=2)
b(386209177, 4, 'dcdcda', 'E', 'smooth', w='wide', wo=dict(bay=5, ww=2.4, wh=1.3, sill=1), p=.8, t='3a3d40', o=dict(p=.4), par=.4, cop='b9bbb9', hv=2, x=[['glazed', 'E', .42, .58, .1, 2.6]])
h(672779448, 'cfcfca', 'N', 'gable', 1, rs=.6, dorm='gable', shut='7a2f2c')

# ---------- schools
b(321392240, 8.4, 'a4503c', 'S', 'brick', 2, w='ribbon', wo=dict(bay=6, ww=5.2, wh=1.7, sill=1.1, glass=90), p=1, t='e6e4dc', o=dict(p=.8), par=.5, cop='eceeec', hv=12, b=[band(y_, .12, 'cf9a82', 'A', .02) for y_ in (1, 2, 3, 4.1, 5, 6, 7)], x=[['glazed', 'S', .55, .68, .1, 8], ['gabs', 'S', 1, 9, 4.6, 'cfd2d3', '6f8f9a'], ['can', 'S', .6, 9, 4, 3.4, .35, 'f0f1ef', 4, 'e6e8e6'], T('S', .2, 7.2, 16, .9, 'ÉCOLE SAINTE-THÉRÈSE', 'e6dcc8', None, .06), T('S', .5, 4.6, 2.4, .9, '500', 'e6dcc8', None, .06)])
b(722368924, 8, '7d5b49', 'W', 'brick', 2, w='wide', wo=dict(bay=5, ww=3.2, wh=1.7, sill=1), p=.9, t='8d9294', o=dict(p=.8), par=.5, cop='8d9294', hv=12, b=[band(3.9, .5, '2f5f9f', 'A', .05)], x=[['glazed', 'W', .44, .56, .1, 3.2], ['can', 'W', .5, 9, 3, 3.3, .5, '2f5f9f', 4, '8d9294'], T('W', .5, 5.9, 13, .8, 'ÉCOLE ANTONINE-MAILLET', 'efece2', None, .08)])

# ---------- signs beside the roads
aca = lambda x, z, w, H, pn, off=4, **k: sign(*beside('Acadie Avenue', x, z, off), w, H, pn, **k)
ami = lambda x, z, w, H, pn, off=4, **k: sign(*beside('Rue Amirault', x, z, off), w, H, pn, **k)
bd = lambda x, z, w, H, pn, off=6, **k: sign(*beside('Boulevard Dieppe', x, z, off), w, H, pn, **k)
aca(2068, -845, 7, 8.6, [[3.6, '2b56b0']], posts=1, pc='6b6f72', pw=.4); aca(3000, -290, 7, 7, [[3.4, 'd9dcda']], off=9, posts=3, pc='6a5a48', pw=.3); aca(1926, -930, 1.6, 2, [[1, '1f2f5a', one('450', W)]], off=6, pc=W)
ami(3478, 340, 2.4, 6.4, [[.9, K, one('309', W)], [1, K, one('SUBWAY', 'f0c22c')], [1, K, one('NOVA CLINIC', W)], [.8, K, one('OUVERT · OPEN', 'e2463c', 'led', .5)]], pc=K); ami(3440, 240, 2.6, 4.4, [[1.3, '8d9294', one('MAGASIN ÉCONOMIQUE', W, 'sans', .34)], [1, 'f0c22c']], pc='8d9294'); ami(3365, 175, 3, 8, [[2, W], [1.4, 'b3262a'], [1.4, 'b3262a']], pc='8d9294'); ami(3372, 185, 2.4, 6.6, [[1.6, '2456a6'], [1.6, W]], pc='8d9294')
ami(3420, 215, 2.6, 6.4, [[1.6, '22409a', one('IRVING', W)], [1.3, W, one('149.9', 'b3262a', 'led', .6)]], pc=W); ami(3508, 455, 2, 2.6, [[1.5, '2f2927', one('371', W)]], pc=W); ami(7490, 3790, 2.6, 6, [[1.6, W, one('ESSO', 'c4232a')], [1.2, K, one('151.4', W, 'led', .6)]], pc=W)
ami(4405, 1952, 3.4, 3.2, [[1.5, '2456a6', ['Melanson', W, .7, .3, 'sans'], ['Amirault', W, .3, .3, 'sans']]], pc='8d9294'); ami(5650, 2775, 3, 3, [[1.9, 'f3efe2', one('FOX CREEK', '2f6b45', 'serif', .3)]], pc='7a5a40', top='half', topc='e8b32e')
bd(5519, -1650, 2.6, 7, [[2.4, '2f7a45', one('QUALITY INN', W, 'sans', .34)]], pc='2f7a45'); bd(5470, -1900, 3, 9, [[2.6, 'b3262a', one("MCDONALD'S", 'f0c22c', 'sans', .28)]], posts=1, pc='8d9290'); bd(6060, -1130, 3.2, 9, [[1.7, '1f6b44', one('DOLLARAMA', 'f0c92c', 'sans', .4)], [1.2, W], [1.2, W, one('PIZZA DELIGHT', 'b3262a')]], pc=K); bd(6010, -975, 2.8, 8, [[2, 'f0c22c', one('SHELL', 'b3262a')], [1.4, W, one('150.4', K, 'led', .6)]], pc=W); bd(6000, -985, 3, 8, [[2.4, '2456a6', one('CO-OP', W)], [1.2, W]], off=12, pc=W)
sign(5640, -1390, 220, 2, 4, [[3, 'b9bec0', one('ENGLEHART 30', K, 'sans', .2)]], pc='b9bec0'); sign(*beside('Boulevard Adélard-Savoie', 5436, -2200, 5), 2.8, 9, [[2, W, one('SHELL', 'b3262a')], [1.2, W, one('150.4', K, 'led', .6)]], pc=W); sign(*beside('Rue Industrielle', 3780, -1529, 3), 2.4, 6, [[2, W, one('CANADIAN', '2b2d2f', 'sans', .34)]], pc='2f7a4a')
sign(1943, -1003, 65, 2.2, 2.6, [[1.4, '2f62b0']], pc='2f62b0', top='half', topc='2f62b0')
canopy(6028, -999, 210, 9, 5, 'e3b04a', 'c23b35'); canopy(5436, -2200, 163, 8, 4.4, 'e0a33a', 'd9562b'); canopy(3452, 262, 60, 8, 4.4, W, 'c9cdd0'); canopy(7475.7, 3735.1, 330, 8, 4.4, W, 'c4232a')
# painted concrete barriers before the small shops at the marsh end of Amirault
for j, c_ in enumerate(('b8322d', 'e8b32e', '24407e', '2f7a4a', 'e08aa8', '8fbad6')): x_, z_, y_ = beside('Rue Amirault', 3375+j*4.4, 150+j*6.4, 5.2); bx(x_, z_, y_+90, 0, 0, 1.45, .28, -.1, .85, c_)
# overhead amber pedestrian signals
for n_, x, z, hw_ in (('Acadie Avenue', 1945, -957, 5.2), ('Rue Amirault', 3595, 610, 7.2), ('Rue Amirault', 3925, 1290, 6), ('Rue Amirault', 5050, 2645, 5.4), ('Route Gauvin', 3515, -1066, 5.2)): amber(n_, x, z, hw_)

# ---------- unseen houses: shares counted by the survey, street by street (Thomas, Pascal, Centrale, Bourque, Fox Creek, Melanson, Keith carried over from their neighbours, as the survey says)
CH = dict(side=[['eceeec', 10], ['c9c0ac', 3], ['a9adaf', 3], ['93503f', 3], ['8fa9bd', 1]], roof=[['4a4c50', 6], ['6b5a4e', 3], ['8a8c8e', 1]], sty=[['bung', 60], ['split', 18], ['cape', 17], ['gable', 5]], end=[[1, 3], [2, 1]], porch=.2, gar=.25, pitch=[.35, .55])
GA = dict(side=[['eceeec', 11], ['a9adaf', 4], ['93503f', 3], ['e6dfb8', 1], ['c9b08a', 1]], roof=[['4a4c50', 6], ['6b5a4e', 3], ['8a8c8e', 1]], sty=[['bung', 45], ['split', 27], ['cape', 14], ['gable', 8], ['new2', 6]], end=[[1, 3], [2, 1]], porch=.2, gar=.25, pitch=[.35, .55])
AM = dict(side=[['eceeec', 42], ['9ba4a8', 14], ['8a9a90', 10], ['8a4a3a', 17], ['d3c49c', 12], ['4f4540', 5]], roof=[['3f4144', 6], ['5d4a40', 3], ['8a9296', 1]], sty=[['bung', 40], ['cape', 33], ['gable', 17], ['new2', 10]], end=[[1, 5], [2, 1]], porch=.35, gar=.25, pitch=[.45, .9])
AREA += [
 dict(BASE, ids=near('Acadie Avenue|Avenue Acadie', 60), side=[['f0f1ee', 60], ['8fa4b4', 20], ['a8564a', 10], ['c9b08a', 10]], roof=[['7a7c7e', 5], ['5d4a40', 4]], sty=[['gable', 60], ['cape', 25], ['bung', 15]], end=[[1, 6], [2, 1]], porch=.5, gar=.05, pitch=[.75, 1.1]),
 dict(BASE, ids=near('Rue Amirault', 65), **AM), dict(BASE, ids=near('Chemin Melanson|Melanson Road', 60), **AM), dict(BASE, ids=near('Fox Creek Road|Chemin Fox Creek', 60), **AM),
 dict(BASE, ids=near('Chemin Chartersville|Chartersville Road', 60), **CH), dict(BASE, ids=near('Rue Centrale|Rue Bourque|Chemin Bourque|Keith Road|Chemin Keith', 60), **{**CH, 'sty': [['split', 40], ['bung', 30], ['new2', 22], ['gable', 8]], 'gar': .35}),
 dict(BASE, ids=near('Route Gauvin|Gauvin Road|Rue Thomas|Avenue Pascal', 60), **GA),
 dict(BASE, ids=near('Chemin Dover|Dover Road', 110), side=[['eceeec', 6], ['e6dfb8', 2], ['8a9a84', 2], ['c9b394', 2]], roof=[['4a4c50', 5], ['5d4a40', 3]], sty=[['bung', 5], ['cape', 4], ['gable', 2], ['new2', 2]], end=[[1, 1]], porch=.35, gar=.3, pitch=[.5, .9])]
