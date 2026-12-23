"""Hand readings of docs/survey/maplehurst.json, drawn by src/buildings/low.js (see there for the letters of a front; they read left to right from the street).
Houses nobody photographed get the survey's shares for their stretch of the road, chosen by building id. Two readings are guesses: which end of 504 Glencairn the
chimney stands on, and the mirror side of fronts the notes leave open."""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def low(lift, fr=None, **k):
    top = {q: k.pop(q) for q in ('c', 'm', 't', 'rc', 'shut', 'f', 'front', 'eave') if q in k}
    if fr is not None: k['fr'] = [fr] if isinstance(fr, str) else fr
    return {'house': 1, 'lift': lift, 'low': k, 'f': 1, **top}
raised = lambda fr=None, **k: low(1.2, fr, **{'bw': 1, **k})
m = lambda u, v, **k: dict(u=u, v=v, **k)
BLK, GRN, DEEP = '26282b', '66766a', .75
HAND = {
# --- Mountain Road to Glencairn: older, deep eaves
673973691: low(1, 'w.w.d.P.w', bw=1, shut='4a3226', sl=.42, eave=DEEP),
673972182: low(.6, eave=.5, sl=.42, M=[m([0, 20.9], [2.3, 11.3], fr='.w.d.w'), m([7.8, 16.3], [0, 7], rd='v', fr='P.w')]),
673972716: low(.4, m='vinyl', c='eceae3', shut='f0efea', eave=DEEP, sl=.36, hip=1, fc=dict(m='brick', c='7a4a3c'), M=[m([0, 24], [1.7, 12.6], fr='A.A..d.'), m([15.7, 24], [0, 7.2], rd='v', fr='.G.')]),
672585773: low(.35, f=2, sl=.5, M=[m([0, 15.1], [4.5, 14], fr='.d.P', up='W.W'), m([7.2, 15.1], [0, 6], rd='v', h=2.7, sl=.28, fr='.G.')], gd='4a4a4a'),
672586009: low(.35, f=2, sl=.5, shut=BLK, fc=dict(m='brick', c='a07a62'), M=[m([0, 10.2], [0, 9.7], fr='W.d.W', up='w.w.w'), m([10.2, 16.3], [1.5, 9.7], h=2.6, sl=.36, fr='.w.w.')]),
672585596: low(1.3, shut='22302a', bw=1, sl=.45, eave=.5, M=[m([7.4, 20.5], [0, 9.1], fr='W.d.W.P'), m([0, 7.4], [0, 9.1], lift=.2, h=2.5, sl=.42, fr='.W.', L='.g.g.')]),
672584343: low(1.15, 'w.w.D.w.w', front='N', bw=1, hip=1, sl=.4, eave=.6, shut='4a2622', ch=[['L', .25, '7a4636', 1.9]], M=[m([0, 20.9], [0, 9])]),
672585717: low(.5, eave=DEEP, hip=1, sl=.4, fc=dict(m='brick', c='7d5344'), m='vinyl', c='eceae3', M=[m([0, 20.1], [1.6, 10.8], fr='.A.A.d'), m([10.2, 20.1], [0, 7], rd='v', fr='.A.A.')]),
672585978: low(.5, 'w.P.d.w.w', eave=DEEP, hip=1, sl=.36),
672584451: dict(only=1, f=1, H=2.9, m='vinyl', c='a89880', t='f3f2ee', w='slider', p=.7, g=None, gs='', o=dict(p=.4), lift=.4, r=dict(k='mans', c='33302e', h=2.7, bay=6, dw=1.35, arch=1, dc='f0efea')),
673972592: low(.45, eave=DEEP, sl=.36, m='vinyl', c='eceae3', fc=dict(m='brick', c='a98a72'), wood='3a3a3a', M=[m([0, 24], [.3, 9.8], fr='g..P.d.w.w')]),
673971506: low(.35, sl=.5, shut='3f5f86', ch=[['R', .5, 'e9e7e0', 1.5]], fc=dict(m='brick', c='8a5545', k='Pd'), M=[m([9, 19.9], [0, 10], h=5.3, fr='.W.w.', up='w.W'), m([0, 9], [.6, 9], h=2.6, sl=.4, fr='P.d'), m([6.9, 11.9], [8.5, 13.4], h=2.5, sl=.4, rd='v', fr='_')]),
672585734: low(.5, front='N', sl=.45, shut='7d8a80', m='vinyl', c='eceae3', fc=dict(m='brick', c='b98a5c'), ch=[['L', .4, 'b98a5c', .9], ['L', .62, '6d5a4c', .9]], M=[m([0, 15], [0, 9.6], fr='w.w.d.P'), m([15, 19.2], [1.2, 8], h=2.4, sl=.4, fr='.w.')]),
# --- Rockmaple corner
598974831: low(.35, f=2, hip=1, sl=.5, shut=BLK, M=[m([0, 13.2], [5.2, 15.5], fr='.P.', up='W.W'), m([7.6, 15.6], [0, 7], h=2.6, sl=.45, rd='v', fr='d.w.g')]),
599040844: low(.55, front='N', sl=.45, M=[m([0, 19.1], [0, 9.6], fr='w.P.d.w.g', L='_')]),
# --- north-west side, Rockmaple to Twin Oaks
672585065: low(.9, '(p).d.(w)', bw=1, shut=BLK, M=[m([0, 13.2], [.7, 10])]),
672584798: low(.7, ['.dB', 'n.n'], shut='5f666c', sl=.45),
672585964: low(.35, f=1, c='4b4946', h=2.9, eave=.18, M=[m([0, 6.1], [0, 9.3], rd='v', sl=1.62, fr='dg', att=1, ath=1.2, ats=.7), m([6.1, 12.3], [1.9, 9.3], rd='v', sl=1.5, fr='P', att=1, ath=1.2, ats=.7)], fc=dict(m='stone', c='7a6a5a', k='dg')),
672585328: raised('w.w(e)wg', arch=1, shut='1f2022', sl=.6, fc=dict(m='brick', c='7a5a45', k='e')),
672585842: low(.8, ['d.w', 'P'], sl=.48),
672585582: low(.8, c='a8a8a1', sl=.52, M=[m([4, 16], [0, 10.1], fr='(P)[d]w.w'), m([0, 4], [1.8, 9], h=2.35, sl=.5, fr='g')]),
672584766: low(.9, c='949890', sl=.5, wood='4a4846', M=[m([0, 13.7], [2, 10.3], fr='{dw}'), m([0, 6.4], [0, 6], rd='v', fr='P')]),
672585050: low(.7, ['.dw.w', 'B'], shut='2c3b33', sl=.45),
672585263: raised('W.(e).P', front='S', R='_w.s', dk=[['R', .12, .55, 2.6]], sl=.55),
672585778: raised('<e>(P.P)<e>', front='N', L='w_s', sl=.5, M=[m([0, 13.9], [0, 10.4])], dk=[['B', .3, .55, 2.4]]),
672585521: low(.6, '{dw}.P.g', front='N', sl=.45, M=[m([0, 18.1], [1.5, 13.6])]),
672585908: low(.9, '(P).d.w.w', bw=1, shut=GRN, wood='e4e3dd', sl=.5),
672585385: raised('q.e.q', sl=.55),
672585642: raised('.w.e(.g.)', arch=1, shut=BLK, sl=.6),
672585125: low(.6, 'W.d.p', sl=.45),
672585523: low(.75, 'P.(d).w.w', shut='6b3630', sl=.45),
672585780: low(1, '(w).(w)d(P.)', bw=1, shut=GRN, sl=.52),
672585019: raised('(q)._[e].w', sl=.55),
672584721: low(1.05, '(P).d.w', bw=1, shut='1f2022', wood='4f382a', dw=[1.3, 4.2, 2.3], sl=.5),
672585265: raised('w.w[e](P)', shut='4a4c50', sl=.55),
672584391: raised('q.(e)(P.)', fc=dict(m='stone', c='8d8378', k='e'), sl=.55),
672584691: raised('W.(e).P', front='W', R='_p_', dk=[['R', .2, .8, 2.4]], sl=.55),
672584360: low(1, 'P.d', bw=1, front='E', L='___', sl=.5),
672585628: raised('w.(e).q', front='E', arch=1, sl=.55, M=[m([0, 13.6], [0, 9.2])]),
# --- south-east side
672585141: low(.6, shut=BLK, sl=.5, M=[m([0, 13.6], [1, 9.2], fr='(P).d.w.w'), m([13.6, 19.8], [0, 7.1], rd='v', h=2.5, sl=.5, fr='.g.')], gd='f0efea'),
672585401: low(.9, 'p.[d].s.s', front='W', bw=1, sl=.5, dk=[['B', .2, .6, 3]], M=[m([0, 13], [.5, 8.2])]),
672585002: raised('(q).e.q', front='E', sl=.55),
672585673: low(.6, '(w).d.P.w', sl=.45, M=[m([0, 18], [0, 7.8])]),
672584666: raised('w.e.P.w', M=[m([0, 15.3], [1.4, 11.1])], sl=.5),
672584993: raised('(P).e.w', sl=.55),
1107628636: low(.45, f=2, t='222222', gd='2b2d2f', eave=.35, wood='77746e', fc=dict(m='stone', c='8b8a87', k='G'), M=[m([7.7, 18.4], [1.8, 13], rd='v', sl=.92, fr='{.dP.}', up='W.W', att=1.1, ath=1.3, ats=1), m([0, 7.7], [.6, 9.5], h=2.8, sl=.6, fr='.G.')]),
}
# ---------- unseen houses
P = [(-6444.8, -4160.7), (-6489.5, -4064.4), (-6576, -3974.5), (-6602, -3946.7), (-6660.8, -3879.2), (-6680.8, -3858.5), (-6730.2, -3812.2), (-6769.5, -3774.6), (-6797.5, -3739.8), (-6867.5, -3663.4), (-7008.4, -3487), (-7079.3, -3393.3), (-7112.5, -3357.3), (-7187, -3298.6), (-7273, -3224), (-7330.7, -3193.6), (-7373.4, -3183.2), (-7418.9, -3182.3), (-7499.4, -3195.5), (-7557.1, -3205.7), (-7673.7, -3239.6), (-7736.7, -3257.8), (-7787.4, -3264), (-7812.2, -3263.5), (-7861.7, -3250.6), (-8003.9, -3207)]
def place(x, z): # distance from the road
    best = 1e9
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        dx, dz = bx-ax, bz-az; k = max(0, min(1, ((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))); best = min(best, math.hypot(x-ax-dx*k, z-az-dz*k))
    return best
def frac(i, salt): return ((i*2654435761 ^ salt*97531*7919) % 1000003)/1000003
def pick(i, salt, a):
    r = frac(i, salt)*sum(w for _, w in a)
    for v, w in a:
        r -= w
        if r <= 0: return v
    return a[-1][0]
WHITE = [('eceae3', 3), ('f0efea', 2)]
ZONES = [ # up to x, siding, roof, kinds, share with a garage, brick front, shutters, slope, eave
(-6660, [*WHITE, ('e6dfcb', 2), ('d9d0b8', 1)], [('5a4a42', 3), ('54463f', 2), ('4a4744', 3)], [('bung', 6), ('raised', 2), ('two', 2)], .33, .42, .4, (.36, .45), DEEP),
(-6870, [*WHITE, ('d5d7d5', 2), ('d9d0b8', 1)], [('4a4648', 4), ('5a4a42', 2)], [('bung', 5), ('raised', 4), ('two', 1)], .25, .2, .45, (.42, .52), .5),
(-7190, [('eceae3', 32), ('f0efea', 20), ('d5d7d5', 14), ('bfc4c4', 10), ('cdd2d2', 9), ('d9d0b8', 10)], [('3f4042', 40), ('46484b', 35), ('5e3b36', 15), ('6a6d6e', 10)], [('raised', 53), ('bung', 47)], .17, 0, .5, (.47, .58), .4),
(-7500, [('eceae3', 28), ('f0efea', 20), ('d5d7d5', 14), ('bfc4c4', 14), ('d9d0b8', 14)], [('3f4042', 45), ('46484b', 40), ('6a6d6e', 10)], [('raised', 53), ('bung', 47)], .2, 0, .4, (.5, .62), .35),
(-9999, [('f0efea', 5), ('d9d0b8', 3), ('3c4043', 3), ('8f9497', 2)], [('3a3b3d', 1)], [('new', 8), ('bung', 2)], .8, .3, .06, (.6, .8), .35),
]
NOT = {673970314, 673971985, 1107894138, 672585029, 672585292, 672585944} # on Mountain Road or Ryan Street
def unseen():
    seen = set(HAND) | NOT
    for b in json.load(open(ROOT + '/public/data/buildings.json')):
        i, p, t = b['id'], b['p'], b['t']; n = len(p)//2; x, z = sum(p[::2])/n, sum(p[1::2])/n
        if i in seen or not (-8010 < x < -6440 and -4170 < z < -3080) or t.get('building') not in ('yes', 'house', 'detached', 'residential'): continue
        a = abs(sum(p[2*k]*p[(2*k+3) % (2*n)]-p[(2*k+2) % (2*n)]*p[2*k+1] for k in range(n)))/2
        if not 60 < a < 420 or place(x, z) > 46: continue
        _, side, roof, kinds, gar, brick, shut, sl, eave = next(q for q in ZONES if x > q[0]); k = pick(i, 1, kinds); c = pick(i, 2, side)
        s = low(1.2 if k == 'raised' else .35 if k in ('new', 'two') else round(.5+.4*frac(i, 3), 2), c=c, m='vinyl', t='222222' if c == 'f0efea' and k == 'new' and frac(i, 4) < .4 else 'f3f2ee', rc=pick(i, 5, roof), eave=eave, tpl='new' if k in ('new', 'two') else k, sl=round(sl[0]+(sl[1]-sl[0])*frac(i, 6), 2))
        if k in ('new', 'two'): s['f'] = 2
        if k == 'raised': s['low']['bw'] = 1
        if frac(i, 7) < gar and i != 1124319148: s['low']['g'] = 2 if k == 'new' else 1
        if frac(i, 8) < .5: s['low']['gl'] = 1
        if frac(i, 9) < shut and c != '3c4043': s['shut'] = pick(i, 10, [(BLK, 5), (GRN, 2), ('4a3226', 1)])
        if frac(i, 11) < brick: s['low']['fc'] = dict(m='stone', c='8b8a87', k='gG') if k == 'new' else dict(m='brick', c=pick(i, 12, [('7a4a3c', 2), ('8f5f4c', 2), ('a98a72', 2)]))
        HAND[i] = s
unseen()
AREA = []
def at(t, d): # t metres along the road from Mountain Road, d to its right (+ = north-west side)
    for (ax, az), (bx, bz) in zip(P, P[1:]):
        l = math.hypot(bx-ax, bz-az)
        if t <= l: ux, uz = (bx-ax)/l, (bz-az)/l; return round(ax+ux*t-uz*d, 2), round(az+uz*t+ux*d, 2), math.degrees(math.atan2(-uz, -ux))
        t -= l
OBJECTS = [
*[dict(k='box', x=x, z=z, yaw=round(y, 1), hl=1.32, hw=.16, y=-.5, h=.95, m='block', c='b0aea7') for x, z, y in (at(771.5+i*2.6, 9.7) for i in range(6))], # low block wall along the lawn of 672585842
dict(k='fence', x=at(922.6, 17.5)[0], z=at(922.6, 17.5)[1], x2=at(922.6, 28)[0], z2=at(922.6, 28)[1], h=1.6, c='8a7458'),
dict(k='hut', x=-7170.6, z=-3334.3, yaw=128, w=3.6, d=5.4, c='b9c2c8', door='f0efea', rc='46484c'), # white-doored garage north-east of the Twin Oaks corner house, missing on the map
dict(k='hut', x=-7004.8, z=-3536.6, yaw=128, w=2.6, d=3, h=1.9, c='9da2a2', rc='55585a', gambrel=1, rs=1.0), # barn-roofed shed beside 672585050
]
