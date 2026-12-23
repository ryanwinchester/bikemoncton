"""Hand readings of docs/survey/champlain.json. Positions given as [x, z] pick the wall nearest that spot."""
HAND = {
71368943: dict(H=7.3, f=1, m='smooth', c='a89c88', w='none', g=None, gs='', o=dict(p=0), par=.55, cop='cbc5b8', rf='a5a29b', hv=40, sg=[],
  x=[['pan', 'A', 0, 1, -.4, 2.3, '8f8574', .04], ['pan', 'E', 0, 1, -.4, .16, 'd9b21f', .5],
     ['portal', 'E', [1471, -925], 18, 10.2, 3.2, 'b9ae9a', 'a99d88', 8, 5.6], ['txt', 'E', [1471, -925], 8.2, 9, 1, 'Place Champlain', '#3a3632', None, 3.22],
     ['portal', 'E', [1515, -788], 18, 10.2, 3.2, 'b9ae9a', 'a99d88', 8, 5.6],
     ['portal', 'E', [1409, -1043], 18, 10.6, .7, '1f5fae', None, 0], ['txt', 'E', [1409, -1043], 7.6, 11, 2.2, 'Walmart', '#ffffff', None, .75],
     ['pan', 'S', [1321, -799], 78, .1, 7.7, 'd9d2c2', .07], *[['pan', 'S', [1321, -799], 78, y, y + .28, 'f2efe8', .1] for y in (2.4, 3.7, 5, 6.3)],
     ['portal', 'S', [1322, -799], 15, 11.8, 2.6, 'e6e0d2', 'd8d0bf', 5, 6.4], ['pan', 'S', [1250, -820], 11, 3.4, 4.9, 'b3262a', .3],
     ['portal', 'N', [1222, -1010], 20, 9.4, .6, '232324', None, 0], ['txt', 'N', [1222, -1010], 7, 13, 1.7, 'Sport Chek', '#f6f6f4', None, .65],
     ['portal', '', [1282, -1006], 14, 9.6, 2.2, 'c4b9a4', '7f7364', 7, 5.4], ['pan', 'W', [1141, -832], 62, -.4, 7.8, '6e675e', .06], ['txt', 'W', [1141, -832], 6, 12, 1.9, 'Sobeys', '#3f8f4a', None, .1]]),
# Bass Pro Shops and Chapters share this footprint. No open picture of today's fronts: plain walls and glass entrances where the map puts each shop, a placeholder until someone sends a photo.
96674488: dict(H=9.6, f=1, m='smooth', c='b5ab9a', w='none', g=dict(k='plain', h=1.1, c='7d7468', m='block'), gs='', o={}, par=.6, hv=12, x=[['portal', 'S', [1200, -1147], 17, 10.6, 1.4, '3c4246', 'e4e4e0', 11, 5], ['portal', 'E', [1245.4, -1206], 14, 12.5, 2.4, '6b4a33', 'd8ccb4', 9, 5.6]]),
458330650: dict(H=11.6, f=1, m='metal', c='58554f', w='none', g=None, gs='', o={}, par=.5, z=[dict(s='S', m='smooth', c='c4aa78')], hv=12, x=[['portal', 'S', [1108, -1110], 13, 13, 1.6, 'dfe3e4', 'eef0f0', 10, 10]]),
121292121: dict(H=4.4, f=1, m='brick', c='7a4a3a', w='none', g=dict(k='glass', h=3.2, c='6a4034'), gs='NEWS', r=dict(k='hip', c='6fa08b', seam=1, sl=.38, ea=.5), b=[[3.2, 1.2, .18, 'd8c9a4', 'A']], x=[['pan', 'E', .4, .6, 0, 3.2, 'a82a26', .3]]),
121292122: dict(H=8.4, f=2, m='smooth', c='c8681f', t='3a3d40', front='E', w='square', wo=dict(bay=3.4, ww=1.4, wh=1.5, sill=1), g=dict(k='shop', h=4.4, c='e9e7e0', m='smooth', mc='c9bfae'), gs='E', o=dict(p=.3, c='b5a58c'), par=.4,
  x=[['can', 'E', .5, 88, 3, 3.6, .25, '8f8a92', 16, 'c8681f'], ['awn', 'E', 0, 1, 6, '8f8a92', 3.4, 1.8], ['tower', 'SE', 7, 2.2, 'pyr', 3, '8f989c', dict(m='smooth', c='b23324', w='none', gm='smooth', gc='b23324', cc='8a2a1e')]]),
121292125: dict(H=4.4, f=1, w='none', m='smooth', g=dict(k='shop', h=3.6, c='5a2a28'), gs='E', front='E', o=dict(p=.1), r=dict(k='hip', c='7c3230', sl=.4, ea=.8)),
121292120: dict(H=3.5, f=1, m='smooth', c='d9d4c8', w='none', g=dict(k='glass', h=2.9, c='e6e4dc'), gs='NWSE', r=dict(k='mans', h=1.7, **{'in': .7}, c='1f5a9a', seam=1, t='e9e6dc'), sg=[], x=[['txt', 'W', .5, 4.2, 14, 1.2, 'Deluxe French Fries', '#f4c81f', None, .05], ['txt', 'N', .5, 4.2, 14, 1.2, 'Deluxe French Fries', '#f4c81f', None, .05]]),
121292655: dict(H=6, f=1, m='brick', c='6d4a3b', w='none', g=None, gs='', o={}, b=[[4.1, 2.3, .06, 'c9c2b0', 'A'], [3.8, .35, .1, '54525e', 'A']], x=[['portal', 'S', .5, 10, 7.4, 1.4, 'cbbd9c', None, 7, 4]]),
121292652: dict(H=7, f=1, m='brick', c='8a5240', w='none', g=None, gs='', o={}, b=[[5.2, .5, .06, 'c2a683', 'A'], [2.6, .4, .06, 'c2a683', 'A']], x=[['portal', 'S', .5, 14, 8.6, 1.5, 'c2a683', None, 9, 4.4]], hv=8),
168521985: dict(H=4.6, f=1, m='smooth', c='c9bfae', w='none', g=dict(k='glass', h=3.2, c='6a4a38'), gs='NEW', b=[[3.5, .9, .1, 'd8641f', 'NW']]),
97338701: dict(H=5, f=1, m='smooth', c='d5d0c4', w='none', g=dict(k='glass', h=3.4, c='33383c'), gs='NW', z=[dict(s='N', c='1f63b0')], o=dict(p=.2)),
97338533: dict(H=5, f=1, m='smooth', c='c9c0ae', w='none', g=dict(k='shop', h=3.9, c='b5281f'), gs='SE', o=dict(p=0), b=[[3.6, 1.1, .15, 'b5281f', 'SE']]),
123743690: dict(H=7.6, f=1, m='smooth', c='a9987d', w='none', g=None, gs='', o={}, cop='3a3632', x=[['portal', 'S', .5, 14, 8.6, 1.2, 'c4b490', None, 8, 4.2]]),
}
OBJECTS = [
dict(k='letters', wall=1, x=1200.65, z=-1145.55, yaw=157.5, w=9, h=1.7, y=7, s='Chapters', c='f4f2ea'), dict(k='letters', wall=1, x=1248.05, z=-1206.4, yaw=92.5, w=12, h=1.6, y=8.6, s='BASS PRO SHOPS', c='f1e6c8'),
dict(k='pylon', x=1690, z=-821, yaw=65, w=3.2, h=9.3, posts=2, pc='3a3d40', cap='3a3d40', pn=[[1.6+i*.8, 2.3+i*.8, c] for i, c in enumerate(['e9e7e0', 'c4362c', 'e9e7e0', '2f5f9a', 'e9e7e0', 'd8b23a', 'e9e7e0', '3f7f4a', 'e9e7e0'])]),
dict(k='pylon', x=1672, z=-985, yaw=250, w=3.4, h=8.5, posts=2, pc='d9dad6', pn=[[5, 8.5, 'f2f1ec'], [6.4, 7.6, 'c4262c', None, None, 2.4]]),
dict(k='pylon', x=1300, z=-611, yaw=160, w=3.2, h=8, posts=2, pc='2f6b45', cap='2f6b45', pn=[[4.8, 7.8, 'b5281f'], [3.4, 4.6, 'f1efe8'], [2, 3.2, 'f1efe8']]),
dict(k='gantry', x=1225, z=-576, yaw=103, w=27, y=6.3, pn=[[.3, 6.5, 2.6, '1f6b45', ['Moncton', 'Dieppe']], [.68, 6.5, 2.6, '1f6b45', ['Wheeler', 'Boulevard']]]),
]
