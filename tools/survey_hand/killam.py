"""Hand readings of docs/survey/killam.json (Killam Drive, Wheeler Boulevard to Mountain Road). The Coliseum, the blue steel works with Metalium and Cook's Home Hardware are
modelled in src/buildings/landmarks-killam.js. SEEN is also what docs/survey/src/killam.py writes the survey from. Houses nobody could see get the street's shares, chosen by building id."""
import json, math, os, glob
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = [-4597, -727, -4557.5, -731.8, -4543.5, -734.1, -4506.1, -737.9, -4463.8, -739, -4416.1, -738.7, -4379.4, -735.4, -4304.2, -725.8, -4254, -718.9, -4228.4, -715.1, -4216.9, -713.3, -4103.7, -700.7, -4043.6, -699, -4036.5, -699.8, -4004.4, -703.5, -3971.8, -709.3, -3955.7, -713.8, -3899.1, -731.1, -3843.6, -748, -3712.2, -802.5, -3634.3, -838.8, -3571, -867.7, -3501.2, -899.6, -3427.6, -933.6, -3354.8, -967.2, -3282.6, -1000.4, -3188.7, -1042.9, -3156, -1058, -3038.8, -1123, -3019.6, -1136.3, -2982.4, -1162.3, -2965.7, -1173.7, -2941.1, -1191.3, -2915.4, -1208.8, -2877, -1235.7, -2863.2, -1244.1, -2810, -1278.3, -2741.9, -1320.9, -2677.7, -1360.3, -2607.7, -1404, -2590.9, -1414.3, -2564.2, -1427.9, -2519.6, -1448.4]
P = list(zip(P[::2], P[1::2]))
def at(x, d): # beside the road at east coordinate x, d metres south (minus = north), and the direction of travel east
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        if ax <= x <= bx: l = math.hypot(bx-ax, bz-az); ux, uz = (bx-ax)/l, (bz-az)/l; k = (x-ax)/(bx-ax); return ax+(bx-ax)*k-uz*d, az+(bz-az)*k+ux*d, math.degrees(math.atan2(ux, -uz)) % 360
def side(x, z):
    o = (1e9, 0, 0)
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        dx, dz = bx-ax, bz-az; k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))); h = math.hypot(ax+dx*k-x, az+dz*k-z)
        if h < o[0]: o = (h, 1 if dx*(z-az)-dz*(x-ax) > 0 else -1, ax+dx*k)
    return o
LANDMARK = {9365803: 'Moncton Coliseum', 71270402: 'blue steel works', 673982410: 'Metalium', 674020526: "Cook's Home Hardware"}
W, K = 'f0f0ec', '1c1d1f'
def h(c, sty='gable', f=2, m='vinyl', rc='3f4042', t='f3f2ee', porch='stoop', **k): return {**dict(house=1, only=1, sty=sty, f=f, m=m, c=c, t=t, rc=rc, porch=porch, gar=0, stone='', brickf='', shut='', win=1, end=1, chim=0, gambrel=0), **k}
def b(H, c, m, front, g=None, **k): return {**dict(only=1, f=1, H=H, m=m, c=c, front=front, g=g, gs='F', o=dict(p=.12), w='none'), **k}
def shop(c, hh, **k): return dict(k='shop', c=c, h=hh, **k)
E, S_ = 'KartaView 162366/', 'KartaView 162418/'
# id: (hand entry, storeys, type, source, confidence, note)
SEEN = {
# north side, Mountain Road to the roundabout
674020493: (b(6.3, 'cdb27c', 'vinyl', 'S', dict(k='win', h=3.2, w='none', c='f0efea'), f=2, w='sashw', t='f3f2ee', gs='', o=dict(p=.7), p=.8, r=dict(k='hip', c='37383b', sl=.5, ea=.6), z=[dict(s='F', a=0, b=.62, g=dict(k='shop', c='6e4634', h=3.1, m='brick', mc='8a6248'))], x=[['can', 'F', .32, 8, 1.5, 3.1, 1.1, 'f1f0ea'], ['txt', 'F', .32, 3.65, 6.4, .7, 'Indian Restaurant', '#5a1c34', None, 1.62]]), 2.5, 'restaurant', E+'339', 'high', 'tan house with a brick shopfront, red curtains, white sign board; hipped dormer on the roof'),
674021104: (h('eeede6', 'four', rc='2f3033', end=2, rs=.72, dorm='hip', chim=1, porch='stoop', wh=1.6), 2, 'four-square house', E+'339', 'high', 'bushes hide the front'),
674020896: (h('efe9da', 'gable', rc='303134', t='6b3f30', shut='4a2f28', rs=1, attic=1, porch='full'), 2, 'house', E+'339', 'medium', 'brown trim, covered porch'),
674020174: (h('eeeeea', 'cape', f=1, rc='77776f', rs=1, attic=1, porch='part', dorm=0), 1.5, 'house', E+'341', 'high', 'flat-roofed porch wing with rust-red posts'),
674019965: (h('6f8890', 'four', rc='4b4e50', end=2, rs=.72, dorm='hip', chim=1, porch='part', wh=1.55), 2, 'four-square house', E+'341', 'high', 'white corner porch'),
674021026: (h('e6e6e0', 'bung', f=1, rc='55575a', rs=.45), 1, 'bungalow', E+'342', 'low', 'only an eave behind cedars'),
674020904: (h('6a4a38', 'cape', f=1, rc='48494c', end=2, rs=.85, dorm='hip', extra=.6, porch='part', wh=1.6), 1.5, 'house', E+'342', 'high', 'brown siding, white trim, several dormers'),
674020182: (h('e6dcc0', 'gable', rc='6b3a34', rs=.6, porch='full', win=4, ww=1, wh=1.5), 2, 'house with a small business', E+'343', 'high', 'dark red porch roof, white stairs, hanging sign'),
674019974: (h('e2e2dc', 'gable', rc='3a3b3e', end=2, rs=.7), 2, 'house', E+'343', 'low', 'dark hipped roof behind a large tree'),
674020592: (h('eae6d8', 'bung', f=1, rc='57483f', rs=.5, porch='part'), 1, 'house', E+'343', 'low', ''),
674020605: (h('e8dcae', 'gable', rc='8a3a3c', end=2, rs=.4), 2, 'house', E+'343', 'low', 'yellow with a red roof line, far off'),
674019985: (h('d6cdb2', 'bung', f=1, m='brick', rc='2c2b2d', rs=.42, win=2, chim=1, gar=5.6, lift=.3), 1, 'brick bungalow with carport', E+'348', 'high', 'pale brick, chain-link fence at the corner'),
674020404: (h('8f928f', 'gable', m='cedar', rc='35363a', rs=1.1, attic=1, porch='stoop'), 2, 'house', E+'349', 'medium', 'behind a tree'),
674021123: (h('ece4c6', 'cape', f=1, rc='5b463a', rs=.72, porch='stoop', dorm=0, chim=1), 1.5, 'house', E+'348,349', 'high', 'low cream house, red-painted base and fence'),
674020834: (h('93948a', 'four', rc='6e1f2a', end=2, rs=.78, dorm='hip', porch='part', wh=1.5), 2, 'four-square house', E+'349', 'high', 'dark red metal roof'),
674020221: (h('f1f1ec', 'gable', rc='85867f', rs=.55, shut='7a7c74', porch='full', chim=0, wh=1.4), 2, 'house with glazed veranda', E+'350,351', 'high', 'grey metal roof, long veranda with windows, corner of Atkinson Avenue'),
674020430: (h('d5d6cf', 'cape', f=1, rc='6f726c', rs=1.15, attic=1, porch='hood', dorm=0), 1.5, 'house', E+'351', 'high', 'steep gable'),
674020323: (b(5.9, 'd9d8ce', 'vinyl', 'S', dict(k='win', h=2.9, w='none', c='e8e8e2'), f=2, w='sashw', p=.5, gs='', o=dict(p=.4), t='f0efea', r=dict(k='gable', c='3b3c3f', sl=.55, ea=.35), z=[dict(s='F', a=.05, b=.75, g=dict(k='shop', c='e8e8e2', h=2.8))], x=[['awn', 'F', 0, .8, 3.7, '3b3c3f', 2.2, .7], ['txt', 'F', .42, 4.3, 5, 1, "Chubby's Variety", '#b3262a', '#efe9cf', .5]]), 2, 'corner shop', E+'351-353', 'high', "Chubby's Variety: low shop front under a lean-to roof, sign board on it"),
674020318: (h('4c4b46', 'cape', f=1, rc='5d5347', t='f1f0eb', rs=1.05, attic=1, porch='stoop', dorm=0, chim=1), 1.5, 'house used as a shop', E+'352,353', 'high', 'dark grey with white trim, green cross signs (HBB Medical in 2017)'),
# north side, roundabout to Coliseum
674020929: (h('eeeeea', 'bung', f=1, rc='5f625f', rs=.42, porch='part'), 1, 'bungalow', E+'359', 'medium', 'behind a big spruce'),
673982942: (h('f0f0ec', 'bung', f=1, rc='63665f', rs=.45, porch='part'), 1, 'bungalow', E+'359', 'high', 'white rail, hedge'),
673983035: (h('9fb0bb', 'bung', f=1, rc='5b615e', rs=.3, end=2, porch='stoop', win=2), 1, 'bungalow', E+'361', 'high', 'pale blue'),
673982867: (h('d3cbb0', 'split', rc='6a4630', rs=.45, gar=3.4, porch='hood', lift=.1), 1, 'raised bungalow with garage', E+'361', 'high', 'brown roof, white steps'),
673982295: (h('e3ddc2', 'gable', rc='2f3033', rs=.7, chim=1), 2, 'house', E+'361', 'medium', 'behind young maples'),
673982822: (h('ddd2ac', 'cape', f=1, rc='4b4037', rs=.9, porch='part', chim=1), 1.5, 'house', E+'361', 'low', 'wooden porch'),
673982236: (b(5.9, 'f0f0ea', 'vinyl', 'S', dict(k='win', h=2.9, w='six', c='f0efea', p=.7), f=2, w='sashw', p=.6, gs='FL', o=dict(p=.4), t='7a3a36', r=dict(k='gable', c='33343a', sl=.75, ea=.4), x=[['txt', 'F', .5, 3.2, 3.6, .6, 'Window Tinting', '#f4f2ea', '#24367a']]), 2, 'house with car accessory shop', E+'364; KartaView 121312/186', 'high', 'white with dark red trim, low white workshop beside it'),
673982124: (b(8.6, 'cda366', 'brick', 'E', None, f=3, w='slider', wo=dict(bay=4.6, ww=1.9, wh=1.35, sill=.95), t='f2f1ec', gs='', p=.8, o=dict(p=.5), z=[dict(s=s, c='efeee8', m='vinyl') for s in ('W', 'N')]+[dict(s='F', a=k-.055, b=k+.055, c='f0efe9', m='vinyl', p=1) for k in (.17, .63, .87)], r=dict(k='hip', c='5b6160', sl=.38, ea=.6), x=[['can', 'F', .42, 3.4, 1.1, 2.6, .3, 'f0efea']]), 3, 'apartment building', E+'364-366; '+S_+'189', 'high', 'yellow brick with white window strips, west wall white siding'),
673982762: (h('eeeeea', 'cape', f=1, rc='4a4b4d', rs=.9), 1.5, 'house', S_+'187', 'low', 'behind a maple and a spruce'),
673983175: (h('ebe6cf', 'cape', f=1, rc='2f2e30', t='7a6248', shut='6b523c', rs=1.15, attic=1, porch='hood', dorm=0, chim=1), 1.5, 'house', E+'391,392', 'high', 'corner of Jordan Crescent, wooden deck'),
673982117: (h('55304a', 'four', cs='9d4038', m='vinyl', rc='4b5250', end=2, rs=.78, dorm='hip', porch='full', wh=1.5), 2, 'four-square house', E+'391,392', 'high', 'red sides and a purple front, the most coloured house of the road'),
673983077: (h('dfe8df', 'gable', rc='2c2d30', rs=1.2, attic=1, porch='part', wh=1.5), 2, 'house', E+'393', 'high', 'pale mint, steep black gable, bay window'),
673982716: (h('eeeeea', 'split', rc='2f3033', rs=.45, gar=5.6, gdc='b59a74', porch='stoop', lift=.1), 2, 'raised house over a garage', E+'393', 'high', 'wooden deck and stairs on the west side'),
673982875: (b(6, 'c4b795', 'vinyl', 'S', shop('8a5a44', 3.1), f=2, w='slider', wo=dict(bay=5, ww=1.3, wh=1, sill=1.1), p=.7, t='f1f0ea', gs='F', o=dict(p=.6, g=dict(k='win', h=3.1, w='none', m='brick', mc='8e5a44', c='f0efea')), r=dict(k='gable', c='56524a', sl=.35, ea=.5), x=[['awn', 'F', .05, .95, 3.5, '56524a', 1.5, .6], ['txt', 'E', .16, 4.7, 2, 1.3, 'Eat-in & Take-out', '#b3262a', '#f0c93a'], ['txt', 'F', .5, 4.3, 5, .8, 'AK Convenience', '#f4f2ea', '#24367a']]), 2, 'corner shop with flats', E+'393-395', 'high', 'AK Convenience: brick below, beige siding above'),
673982322: (h('f0eedf', 'gable', rc='4a332b', end=2, rs=.4, win=4, ww=.8, wh=.9), 2, 'house', E+'395', 'high', 'plain box, small windows'),
673983064: (h('f1f1ec', 'bung', f=1, rc='8a2230', rs=.6, porch='part', win=2), 1, 'bungalow', E+'397', 'high', 'dark red metal roof'),
673982635: (h('f0efe9', 'cape', f=1, rc='3e5145', rs=1, dorm='shed', attic=1, shut='6d8478', chim=1), 1.5, 'house', E+'398', 'high', 'long dormer, green roof'),
673982219: (h('b9b9b0', 'gable', rc='58595a', rs=.5, win=4), 2, 'house', E+'398', 'high', 'large wooden deck towards the road'),
673983263: (h('eeeee6', 'gable', rc='5f4a3f', rs=1.05, attic=1, wh=1.55), 2, 'house', E+'399', 'high', 'on a concrete base, wooden fence behind'),
673983358: (h('e9e2c4', 'gable', rc='5b4b43', rs=.4, win=2, chim=1), 2, 'house', E+'400', 'high', 'grey front, yellow sides, long board fence'),
673983522: (b(5.8, 'f1f1ec', 'vinyl', 'S', shop('f1f0ea', 2.7), f=2, w='sashw', p=.6, gs='F', o=dict(p=.5), t='f1f0ea', r=dict(k='hip', c='33353a', sl=.38, ea=1.9), bb=3.4, x=[['balc', 'F', 1, 0, 3.3, 'f1f1ec', 1], ['txt', 'F', .3, 2.95, 4, .6, 'AVER', '#b3262a', '#f0f0ea', 1.5]]), 2, 'shop under a veranda', E+'401', 'high', 'white, two-storey veranda with posts, outside stairs'),
126847853: (b(8, '8a4a3a', 'brick', 'E', dict(k='win', h=4, w='ribbon', c='2c2d2e', p=1), f=2, w='ribbon', wo=dict(bay=6, ww=5, wh=1.5), gs='', o={}, t='2c2d2e', b=[[6.6, 1.6, .3, '45453d', 'A']]), 2, 'government office', 'city of Moncton page on the Coliseum', 'medium', 'brick with a dark band under the roof'),
# south side, roundabout to the shed roofs
71270392: (b(4.4, 'c9c2ac', 'rib', 'E', shop('3a3c40', 3), gs='E', w='none', o=dict(p=0), t='e5e3da', r=dict(k='gable', c='54575b', sl=.17, ea=1.1, seam=1), z=[dict(s='N', a=.52, b=.9, g=shop('3a3c40', 3)), dict(s='E', a=0, b=.3, g=dict(k='blank', h=3, m='brick', mc='8a5a44'))], x=[['pan', 'N', 0, 1, 3.4, 5.2, '3f4246', .1, 'seam'], ['txt', 'N', .5, 4.3, 9, 1, 'LAWSONS HOME CENTER', '#f0ead2'], ['can', 'E', .3, 6, 3, 2.7, .3, '2458a8', 2, 'd5d5d0'], ['txt', 'E', .62, 3.55, 5, .7, 'The Fireplace Store', '#2a2422', '#efece2']]), 1, 'home centre of several shops', E+'359-364; leasing page 194 Killam', 'high', 'long hall under a ribbed grey steel roof, stove pipes on it; Lawsons, The Fireplace Store, number 194'),
673983078: (b(3.3, 'dedcd2', 'block', 'E', dict(k='win', h=2.9, w='six', c='e8e6dc', p=.5), gs='E', w='square', wo=dict(bay=3.4, ww=.8, wh=.7, sill=1.9), p=.6, o=dict(p=.6), t='b3343a', r=dict(k='gable', c='3b3b3c', sl=.24, ea=.5), x=[['pan', 'E', .42, .58, 0, 2.3, 'b3343a', .08], ['pan', 'E', 0, 1, 2.9, 3.35, 'b3343a', .1]]), 1, 'old store building', E+'357-361', 'high', 'white block walls, red gable to the roundabout'),
674020113: (b(4.6, 'cfcfc8', 'metal', 'N', dict(k='dock', h=3.8, c='b8bab6'), r=dict(k='gable', c='8a8d8b', sl=.2, ea=.3)), 1, 'lumber shed', E+'351', 'low', "white shed roof behind Cook's"),
674020728: (b(4.6, 'cfcfc8', 'metal', 'N', dict(k='dock', h=3.8, c='b8bab6'), r=dict(k='gable', c='8a8d8b', sl=.2, ea=.3)), 1, 'lumber shed', E+'351', 'low', ''),
# south side, roundabout to Mountain Road
674021039: (b(3.1, '4e3f38', 'brick', 'N', shop('3a322d', 2.7), gs='FL', w='none', o=dict(p=.2), z=[dict(s='E', c='e9e1c8', m='vinyl')], t='e9e7dc', r=dict(k='hip', c='4c4b48', sl=.24, ea=.7), x=[['txt', 'F', .5, 2.95, 4.6, .55, 'Greco Pizza', '#f0cf2e', '#24489a', .5]]), 1, 'pizza shop', E+'351', 'high', 'low brown brick, cream siding on the east side, kitchen hood on the roof'),
674021151: (h('4e4b48', 'bung', f=1, rc='37383a', rs=.35, porch='part'), 1, 'small house', E+'350', 'medium', 'dark, white porch'),
674020915: (h('f0f0ec', 'cape', f=1, rc='38393b', rs=.85, attic=1, dorm=0, chim=1), 1.5, 'house', E+'350', 'high', 'white'),
674020715: (h('efefe9', 'bung', f=1, rc='36373a', rs=.75, porch='stoop'), 1, 'house', E+'349,350', 'high', 'white, dark wooden deck'),
674020306: (h('d8e2cb', 'gable', rc='3b3c3e', rs=.5, chim=1, porch='part', wh=1.4), 2, 'house', E+'348,349', 'high', 'pale green with an olive gable, wooden stairs'),
674020502: (h('eff0ed', 'gable', rc='34363b', shut='26332f', rs=.6, porch='full', wh=1.3), 2, 'house', E+'347,348', 'high', 'closed porch, green-black shutters'),
674020703: (h('eeede8', 'bung', f=1, rc='34363b', rs=.7, xg=1, porch='stoop', chim=1), 1, 'bungalow', E+'347', 'high', 'dark red gable field'),
674020890: (h('b9c0c4', 'gable', rc='3f454c', end=2, rs=.5, porch='part'), 2, 'house', E+'347', 'medium', 'seen at the edge'),
674020283: (h('e9ece8', 'bung', f=1, rc='4a4b4d', rs=.45), 1, 'house', E+'343', 'low', ''),
674020394: (h('eceae2', 'cape', f=1, rc='4b4a4a', rs=.8), 1.5, 'house', E+'343', 'low', ''),
674021112: (h('d3e2e6', 'bung', f=1, rc='4c4b4a', rs=.25, end=2, win=2), 1, 'bungalow', E+'342,343', 'high', 'pale blue, flat roof, dark hedge'),
674021099: (h('f0f0ec', 'bung', f=1, rc='5b5c58', rs=.4, chim=1, win=2), 1, 'bungalow', E+'343', 'high', 'brick chimney'),
674019961: (h('e6d9a6', 'bung', f=1, rc='2e2e30', rs=.55, porch='part', shut='4a4038'), 1, 'bungalow', E+'342', 'high', 'yellow side, tan front'),
674020821: (h('f0f0ea', 'bung', f=1, rc='2f3034', rs=.5, win=2), 1, 'bungalow', E+'341,342', 'high', 'blue gable field, dark hedge'),
674020619: (h('4f7ea3', 'bung', f=1, rc='45464a', rs=.5, win=2, chim=1), 1, 'bungalow', E+'341', 'high', 'blue with a tall dark chimney'),
674021234: (h('dfe0dc', 'gable', rc='3a3b3e', rs=.6, porch='hood'), 2, 'house', E+'339', 'medium', 'stairs with white rail'),
674021135: (h('e9e4cc', 'gable', rc='3b3c3f', rs=.45, chim=1, porch='hood'), 2, 'house', E+'339', 'high', 'very tall brick chimney on the east wall'),
674020524: (h('93ab6d', 'cape', f=1, rc='2b2c2f', rs=.95, attic=1, porch='hood', dorm=0), 1.5, 'house', E+'339', 'high', 'green, white trim, white lattice fence at the corner'),
}
HAND = {i: v[0] for i, v in SEEN.items()}
# ---- the rest of the first rows: the seen houses' shares
def frac(i, s): return ((i*2654435761 ^ s*97531) % 1000003)/1000003
def pick(i, s, a):
    r = frac(i, s)*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
OTHER = {q.get('osm') for f in glob.glob(ROOT+'/docs/survey/*.json') if not f.endswith('/killam.json') for q in json.load(open(f)).get('buildings', [])}; STATS = []
for q in json.load(open(ROOT+'/public/data/buildings.json')):
    i, p = q['id'], q['p']; n = len(p)//2; x, z = sum(p[::2])/n, sum(p[1::2])/n
    if i in SEEN or i in LANDMARK or i in OTHER or not (-3800 < x < -2600 and -1450 < z < -760) or not set(q['t']) <= {'building', 'addr:city'}: continue
    a = abs(sum(p[2*j]*p[(2*j+3) % (2*n)]-p[(2*j+2) % (2*n)]*p[2*j+1] for j in range(n)))/2; d, sd, _ = side(x, z)
    if not 45 < a < 260 or d > 62: continue
    STATS.append(i); ty = pick(i, 1, [('bung', 42), ('cape', 30), ('gable', 20), ('four', 8)])
    HAND[i] = h(pick(i, 2, [('eeeeea', 48), ('e8e0c4', 18), ('c9c3b0', 10), ('b5c3cb', 9), ('a3a6a2', 8), ('d6e0cf', 4), ('6a4a38', 3)]), ty, f=1 if ty in ('bung', 'cape') else 2, rc=pick(i, 3, [('35363a', 55), ('55575a', 20), ('5b463a', 20), ('7a2632', 5)]), rs={'bung': .45, 'cape': .95, 'gable': .75, 'four': .72}[ty], end=2 if ty == 'four' or frac(i, 4) < .15 else 1, chim=int(frac(i, 5) < .4), porch=pick(i, 6, [('stoop', 5), ('part', 3), ('hood', 2)]), dorm=0, attic=int(ty in ('cape', 'gable')))
for v in HAND.values():
    if any(q[0] == 'txt' for q in v.get('x', [])): v['sg'] = [] # names set by hand
AREA = []
# ---- signs
OBJECTS = []
def sign(x, d, w, H, panels, posts=2, pc='5a5d60', **k):
    X, Z, y = at(x, d); y0, pn = H, []
    for hh, c, *l in panels: pn.append([round(y0-hh, 2), round(y0, 2), c, [list(q) for q in l]]); y0 -= hh+.1
    OBJECTS.append(dict(k='mast', x=round(X, 2), z=round(Z, 2), yaw=round(y, 1), w=w, h=H, posts=posts, pc=pc, pn=pn, **k))
one = lambda t, fg=W, f='sans', s=.5: [t, fg, .5, s, f]
sign(-3001, 9.6, 2.9, 7.2, [[1.5, '24489a', one('GRECO', 'f0cf2e', 'black', .5)], [1.3, 'b3262a', one('Capt. Submarine', W, 'sans', .34)], [1.1, W]], posts=1, pc='3a3c3f')
sign(-3030, -9.6, 2.6, 6.2, [[.9, W, one("CHUBBY'S", 'b3262a', 'black', .6)], [.9, '24367a', one('VARIETY', 'f0cf2e', 'black', .7)], [1.7, W, ['POUTINES · SUBS', K, .7, .2, 'read'], ['LICENSE · CARDS', K, .32, .2, 'read']]], posts=1, pc='24489a', slab='24367a')
sign(-3244, 10, 3.8, 5.8, [[1.9, W, ['OSBURN', K, .5, .4, 'slab']], [2, W, ['the Fireplace Store', '3a2a22', .6, .24, 'serif'], ['SALES · SERVICE', K, .16, .12, 'sans']]], pc=K)
sign(-3256, 9, 3.4, 4.4, [[2.6, '2b2d2f', ['LAWSONS', 'c9b27a', .74, .22, 'serif'], ['HOME CENTER', W, .46, .18, 'serif'], ['APPLIANCES', W, .16, .12, 'sans']]], pc='e9e8e2')
sign(-3288, 10, 3.2, 6.6, [[1.1, '8a8c86', one('LAWSONS', 'e9e2c8', 'serif', .4)], [2.8, W, ['Appliance World', K, .7, .1, 'sans'], ['The Fireplace Store', K, .3, .1, 'serif']], [.9, W, one('Waterworks', '2f7fc0', 'script', .5)]], pc=K)
sign(-3325, -10.4, 3.6, 3, [[2.4, K, ['WINDOW TINTING', W, .75, .2, 'black'], ['PROFESSIONALLY', W, .3, .16, 'read']]], pc=K)
sign(-3549, -9.8, 2.8, 5.6, [[1.5, '24367a', ['AK', W, .66, .44, 'black'], ['Convenience', W, .22, .22, 'sans']], [2.2, 'f0b92e', ['DONAIR · POUTINE', K, .74, .14, 'read'], ['KOREAN FOOD', K, .46, .14, 'read'], ['GROCERY', K, .18, .14, 'read']]], posts=1, pc='3a3c3f')
sign(-3720, 10.4, 2.8, 6.4, [[.9, '5b5f62'], [1.3, W, one('METALIUM', '27405e', 'sans', .3)], [1.2, W], [1.2, W, one('300', '27405e', 'sans', .5)]], pc='8d9092', cap='3a3c3f', caph=.5)
sign(-3733, -10.6, 2.7, 5.6, [[1.8, K, one('AVER', 'd83a34', 'black', .5)], [2.2, W, one('CHOCOLATE BARS', K, 'read', .14)]], pc='5a5d60')
sign(-3752, -12, 3.8, 5.4, [[1.4, W, one('COLISEUM', '2f5f9a', 'sans', .5)], [.8, 'b3262a']], pc='24489a')
sign(-3880, -13, 7, 9, [[3.4, 'b3343a', one('COLISÉE · COLISEUM', W, 'sans', .24)]], posts=1, pc='8f9496', pw=.7)
sign(-3978, -11.5, 3.2, 4.2, [[2.8, '1f5a45', ['Agriculture', W, .74, .16, 'sans'], ['Transportation', W, .5, .16, 'sans'], ['Coliseum', W, .26, .16, 'sans']]], pc=W)
for x, d, c in ((-3440, 21, 'c9b27a'), (-3430, 25, 'dfe1e0'), (-3372, 24, 'd9d2c0'), (-4246, -24, '5a5148'), (-4258, -24, 'e3e5e4')): sign(x, d, 7.4, 7.6, [[3.2, c]], posts=1 if d > 0 else 2, pc='4a4c4e', pw=.45) # hoardings, without the advertising
sign(-4378, -16, 1.4, 3.4, [[.8, W, one('15 · 128', '1f6b45', 'sans', .5)]], posts=1, pc='9aa0a3')
sign(-3041, -10.8, 3.2, 3.6, [[1.8, '1f6b45', ['Killam', W, .72, .26, 'sans'], ['Russ Howard · Purdy', W, .3, .18, 'sans']]], pc='9aa0a3')
# weathered board fence behind the corner of the white house with the brown roof
def fence(k, x0, d0, x1, d1, **o): a, c = at(x0, d0), at(x1, d1); OBJECTS.append(dict(k=k, x=round(a[0], 2), z=round(a[1], 2), x2=round(c[0], 2), z2=round(c[1], 2), **o))
fence('fence', -3681, -13.5, -3650, -12.5, h=1.7, c='7d766a')
