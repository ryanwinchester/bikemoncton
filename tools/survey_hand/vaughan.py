"""Hand readings of docs/survey/vaughan.json. Modelled by hand in src/buildings/landmarks-vaughan.js: YMCA, Oulton College, the finned tower, Tannery Place."""
LANDMARK = {123535294: 1, 297126793: 1, 559772792: 1, 865465245: 1, 1152513604: 1}
F = dict(gs='', g=None, o={}); SH = lambda c, h=3: dict(k='shop', h=h, c=c); D = lambda c='e6e5df', h=3.4: dict(k='dock', h=h, c=c)
def ho(sty, c, rc, f=1, **k): return dict(house=1, sty=sty, f=f, m='vinyl', c=c, t='f1efe9', rc=rc, chim=1, **k)
sq = dict(bay=3.6, ww=1.3, wh=1.4, sill=1)
HAND = {
559772779: dict(f=3, H=10.5, m='rib', c='c9b98a', w='square', p=.35, wo=sq, t='6b5a48', par=.4, cop='7a6a52', g=dict(k='win', h=3.6, m='brick', mc='7a4030', w='square', c='d8d2c2', wo=dict(bay=3.4, ww=1.9, wh=1.6, sill=1)), gs='A', o=dict(p=.35)),
559772791: dict(f=4, H=12, m='brick', c='7a4a3a', w='slider', t='e4e0d4', g=None, gs='', o=dict(p=.9), x=[['balc', 'E', 3, 1, 2.8, 'd9d5c9'], ['balc', 'W', 3, 1, 2.8, 'd9d5c9']]),
71495375: dict(f=3, H=11, m='metal', c='dcdedb', w='square', p=1, wo=dict(bay=6, ww=1.5, wh=1.3, sill=1.2), t='f0f0ec', tp=dict(m='metal', c='74777a'), g=None, gs='', o=dict(p=1), x=[['box', 0, 0, 5, 3, 3, 'e3e5e3']]),
561658488: dict(H=8.5, m='metal', c='e6eaea', w='none', par=.5, cop='4f8a72', **F, x=[['pan', 'W', .55, .95, 0, 3.4, '32454e', .3]]),
575772641: dict(f=4, H=10.8, m='vinyl', c='b39d78', w='slider', t='f0eee8', par=0, wo=dict(bay=3.4, ww=1.2, wh=1.4, sill=.8), g=dict(k='win', h=2.6, m='vinyl', mc='6b4636', w='slider', c='f0eee8', wo=dict(bay=3.4, ww=1.2, wh=1.2, sill=.8)), gs='A', o=dict(p=.9), r=dict(k='gable', c='5a544c', sl=.42, ea=.4), z=[dict(s='W', a=.42, b=.58, c='6b4636', w='none'), dict(s='S', a=.3, b=.62, c='6b4636')]),
575772639: dict(f=3, H=9, m='vinyl', c='b0a78e', w='slider', t='f0eee8', par=0, g=None, gs='', o=dict(p=.9), r=dict(k='hip', c='55544f', sl=.42, ea=.5), x=[['balc', 'S', 3, 1, 2.6, 'e6e4dc']]),
575772640: dict(H=5, m='metal', c='7f868a', w='none', g=SH('2a3a5c', 2.8), gs='W', o={}, par=.4, x=[['pan', 'W', .1, .9, 3.2, 4.5, '27407c', .12], ['txt', 'W', .5, 3.85, 6.5, .9, 'Auto Parts', '#f0f0ec', None, .16]]),
674020403: dict(H=4.6, m='metal', c='e4e5e2', w='none', par=0, **F, r=dict(k='gable', c='a83a32', sl=.16, seam=1, t='a83a32', ea=.6), z=[dict(s='E', a=.12, b=.92, g=D('f0f0ec', 3.6))]),
674020603: dict(H=4.8, m='rib', c='dfe1df', w='none', par=0, **F, r=dict(k='gable', c='c3c8c9', sl=.35, seam=1, ea=.3), z=[dict(s='E', a=.3, b=.7, g=D())]),
575772481: dict(H=4.6, m='metal', c='e6e7e4', w='wide', p=.3, wo=dict(bay=6, ww=2, wh=1.3, sill=1.1, t='3a3f43'), par=.4, cop='b9bcbb', **F, x=[['awn', 'E', .4, .6, 2.9, '2a4a9a', 1.2, .8], ['pan', 'E', .46, .54, 0, 2.3, '2b3136', .07]]),
575772479: dict(H=4.4, m='shingle', c='4a372e', w='wide', wo=dict(bay=5, ww=2.4, wh=1.6, sill=.9, t='2a2421'), g=None, gs='', par=0, o=dict(p=.6), r=dict(k='hip', c='3c332c', sl=.4, ea=.8)),
575772486: dict(H=4.2, m='metal', c='8f6a4e', w='none', g=SH('d8d4c8', 3), gs='E', o={}, par=.4),
674021232: dict(H=4.2, m='brick', c='6e5344', w='wide', wo=dict(bay=5, ww=2.6, wh=1.7, sill=.7, t='eceae2'), g=None, gs='', par=0, o=dict(p=.6), r=dict(k='gable', c='4d5a68', sl=.25, seam=1, ea=.7)),
674020865: dict(f=2, H=5.8, m='vinyl', c='e6e6e1', w='slider', t='f2f1ec', par=0, g=dict(k='win', h=2.8, m='brick', mc='8a4434', w='slider', c='f2f1ec'), gs='A', o=dict(p=.8), r=dict(k='hip', c='5a5854', sl=.4, ea=.5)),
674105512: dict(H=4.6, m='metal', c='d9dcdc', w='none', b=[[0, 1.5, .05, '2f466c', 'A']], par=.3, cop='b9bcbb', **F, z=[dict(s='N', a=.62, b=.88, par=2.6, c='e9ebe9')], x=[['pan', 'N', .68, .78, 0, 2.6, 'c9cccb', .08]]),
674105573: dict(H=7, m='rib', c='e2e4e2', w='none', b=[[0, 1.5, .05, '2f466c', 'A']], par=.3, cop='b9bcbb', **F),
297122212: dict(H=5.2, m='brick', c='b8a58c', w='none', g=SH('3a3d40', 3.6), gs='SW', o={}, par=.8, cop='8a2a2a', z=[dict(s='W', a=0, b=.35, par=2.4), dict(s='S', a=0, b=.3, par=2.4)], x=[['pan', 'W', 0, 1, 4, 4.8, 'b3262b', .14], ['pan', 'S', 0, .6, 4, 4.8, 'b3262b', .14], ['txt', 'W', .5, 5.6, 9, 1, 'Shoppers Drug Mart', '#b3262b', '#f1f0ec', .2]]),
533253725: dict(H=7.4, m='metal', c='dfe0de', w='none', g=SH('24282b', 3.6), gs='E', o={}, par=.6, cop='3a3d40', z=[dict(s='E', a=0, b=.45, c='44484c', par=1.6), dict(s='N', c='44484c')], x=[['txt', 'E', .22, 6.4, 8, 1.1, 'GoodLife Fitness', '#f0f0ec', None, .16]]),
674020566: ho('bung', 'e8e6dc', '4a4846'), 674021082: ho('four', 'eeeeea', '4a4846', 2, dorm='hip'), 674019945: ho('bung', 'eceae4', '4a4846'), 674020440: ho('cape', 'a9b4bf', '45464a'), 674020640: ho('bung', 'c9d0d4', '7b8790'), 674020021: ho('four', 'b9a98e', '4a4644', 2, dorm='hip'), 674021046: ho('four', 'ecebe6', '4a4644', 2, dorm='hip'),
674019904: ho('gable', 'eceae3', '55524e', 2), 674020637: ho('four', '35383b', '2f3032', 2), 674020841: ho('bung', 'cfd0cc', '6a6a68'), 674020828: ho('four', '8d8f8e', '4f4c49', 2),
575772484: None,
}
W = 'f1f1ec'
def pyl(x, z, yaw, w, h, pn, pc='8d9294', posts=2): return dict(k='pylon', x=x, z=z, yaw=yaw, w=w, h=h, posts=posts, pc=pc, pn=pn)
OBJECTS = [pyl(-838.5, 520, 200, 3.6, 8, [[4.6, 7.9, W, 'Sobeys', '2a6b3c'], [3.4, 4.5, 'd9762c', 'NB Liquor', W], [2.2, 3.3, W, 'Dollarama', '2a6b3c']]),
 pyl(-1969.5, -905, 70, 2.4, 6.2, [[4, 6.1, 'e8b820', 'Shell', 'b3262b'], [2.6, 3.9, 'ecebe4', '', W]]), pyl(-1928.5, -797, 70, 3.2, 4.8, [[3.2, 4.7, '23272a', 'Signway', W], [1.6, 3.1, '2a4a9a', '', W]]),
 pyl(-1865.5, -754, 250, 3.2, 2.6, [[.9, 2.5, W, 'Auto Parts', '27407c']]), pyl(-905.5, 262, 250, 2.4, 2.4, [[.6, 2.3, W, '', W]])]
