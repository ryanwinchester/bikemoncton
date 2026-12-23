"""Hand readings of docs/survey/downtown-side.json."""
LANDMARK = {71495376: 1, 321476799: 1}
FLAT = dict(g=None, gs='', o={})
def apt(**k): return dict(dict(m='brick', c='a85a40', t='e9e4d8', w='slider', wo=dict(bay=4.2, ww=1.15, wh=1.4, sill=.9, k=2, gap=.12), bb=4.2, par=.7, cor='thin', cc='d2c4a8', **FLAT), **k)
HAND = {
360439407: dict(house=None, sty=None, H=18, f=5, m='precast', c='8f8b80', w='ribbon', wo=dict(bay=5, wh=1.6, sill=1.05, glass=90), g=dict(k='glass', h=3.8, c='5a5850'), cor='thin', cc='5f9c7c', cop='5f9c7c', o=dict(p=1), par=.8),
560099315: dict(sty='gable', end=1, rs=1.0, porch='hood'), 560099319: dict(sty='four', end=2, chim=1), 560099299: dict(sty='cape', brickf=0),
560099294: dict(H=6.4, f=2, m='vinyl', w='sashw', t='efeee8', g=None, gs='', o=dict(p=.7)),
360438755: dict(H=8.8, f=3, m='brick', c='7d4a3c', w='square', wo=dict(bay=3.8, ww=.95, wh=1.2, sill=1, k=2, gap=.15), bb=3.8, r=dict(k='gable', c='5a5c5e', sl=.45), x=[['gabs', 'T', 3, 4.4, 2, '5a5c5e', '8a8d8e'], ['balc', 'T', 3, 1, 2.8, '355a4c']], **FLAT),
559772678: dict(H=6.4, f=2, m='brick', c='6f4335', t='4a3a32', w='slot', wo=dict(bay=2.2, ww=.6, wh=2.4, sill=.4), g=dict(k='win', h=3.2, w='slot', c='4a3a32', wo=dict(bay=2.2, ww=.6, wh=2.6, sill=.3)), gs='A', o={}, par=.2, hv=1, x=[['vault', 'F', 8, 2.4, 1.3, 'e2ded0']]),
559772677: dict(H=7.6, f=2, m='smooth', c='4c5356', w='ribbon', wo=dict(bay=5, wh=1.2, sill=1.2, glass=70), z=[dict(s='S', m='brick', c='6b3a30', p=.3)], **FLAT),
321476903: dict(H=4.4, f=1, m='block', c='a99a72', w='none', g=None, gs='', o={}, z=[dict(s='W', g=dict(k='win', w='doors', c='a83228', wo=dict(bay=4.2, ww=3, wh=2.8, sill=.05)))], x=[['pan', 'S', 0, 1, 0, 4.8, '2fa3cf', .05], ['pan', 'S', .08, .22, .4, 3.4, 'f0b83a', .07], ['pan', 'S', .3, .42, 1.2, 4.3, 'e2593f', .07], ['pan', 'S', .5, .7, .3, 2.2, '7ac36a', .07], ['pan', 'S', .76, .9, 1.4, 4.4, 'f4f1e6', .07]]),
321476684: apt(H=18, f=5, c='b0603a', w='square', wo=dict(bay=3.6, ww=1.7, wh=1.7, sill=.9, glass=150), z=[dict(s='W', a=.42, b=.58, w='curtain', wo=dict(bay=1.5, sill=0, tint='3f78a8', glass=190)), dict(s='N', a=.42, b=.58, w='curtain', wo=dict(bay=1.5, sill=0, tint='3f78a8', glass=190))]),
321476686: apt(H=16, f=5, z=[dict(s='W', a=.44, b=.56, w='curtain', wo=dict(bay=1.4, sill=0, tint='2f7fb5', glass=170)), dict(s='N', a=.44, b=.56, w='curtain', wo=dict(bay=1.4, sill=0, tint='2f7fb5', glass=170))], b=[[3.2, .5, .06, 'd2c4a8', 'A'], [12.8, .5, .06, 'd2c4a8', 'A']], x=[['balc', 'W', 3, 0, 2.8, 'eeeeea'], ['balc', 'N', 3, 0, 2.8, 'eeeeea']]),
321476683: apt(H=13, f=4, z=[dict(s='S', a=0, b=.2, m='smooth', c='cfc3ab'), dict(s='S', a=.8, b=1, m='smooth', c='cfc3ab'), dict(s='S', a=.42, b=.58, w='curtain', wo=dict(bay=1.4, sill=0, tint='2f7fb5', glass=170)), dict(s='W', a=.42, b=.58, w='curtain', wo=dict(bay=1.4, sill=0, tint='2f7fb5', glass=170))], x=[['balc', 'S', 4, 0, 2.8, 'eeeeea'], ['balc', 'W', 4, 0, 2.8, 'eeeeea']]),
}
