"""Hand readings of docs/survey/magnetic-hill.json."""
LANDMARK = {1592390128: 1, 175681959: 1}
HAND = {
673256515: dict(house=1, H=None, w=None, g=None, sty='gable', f=2, m='board', c='5f86ad', t='f0f0ec', rc='6d7478', win=4, porch='full', chim=0, rs=1.0),
673256402: dict(house=1, sty='gable', f=2, m='board', c='8d9296', t='f0f0ec', rc='5a5d60', win=4, chim=0),
673256523: dict(house=1, sty='bung', f=1, m='board', c='b8322e', t='f4f4f0', rc='a8413a', win=4, chim=0, rs=.8),
673256619: dict(H=5.6, f=2, m='board', c='6e4a38', t='ecebe4', w='six', wo=dict(bay=2.2, ww=1.1, wh=1.4, sill=.8), g=None, gs='', o={}, r=dict(k='gable', c='9c4338', seam=1, sl=.55, ea=.6), x=[['box', 0, 0, 3.4, 1.3, 3, '6e4a38', 'board']]),
71697423: dict(H=6, f=2, m='smooth', c='e6e4dc', t='efeee8', w='picture', wo=dict(bay=4, ww=1.9, wh=1.35, sill=.9), g=None, gs='', o={}, r=dict(k='gable', c='8b8983', sl=.3), sg=[]),
377210608: dict(only=1, canopy='2b3f9e'),
43347811: dict(H=4.6, f=1, m='brick', c='7a5a48', w='none', g=dict(k='glass', h=3, c='3a3532'), gs='ESN', o=dict(p=.2)),
549150383: dict(H=4.4, f=1, m='smooth', c='c9bfae', w='none', g=dict(k='glass', h=3.2, c='4a4d50'), b=[[3.4, .9, .12, 'c4262c', 'A']], o=dict(p=0)),
175683786: dict(H=11.6, f=4, m='smooth', c='e4e2da', w='hotel', wo=dict(bay=3.7, ww=1.3, wh=1.35, sill=.9), g=None, gs='', o={}, r=dict(k='mans', h=2, **{'in': 1.4}, c='4a4a4d'), sg=['Quality']),
175683782: dict(H=11.8, f=4, m='brick', c='8b3a30', t='ecebe6', w='slider', wo=dict(bay=3.8, ww=1.8, wh=1.4, sill=.9), g=None, gs='', o={}, bb=3.8, r=dict(k='hip', c='7c7f82', sl=.35), x=[['gabs', 'S', 3, 5, 1.8, '7c7f82', 'ecebe6'], ['gabs', 'E', 2, 5, 1.8, '7c7f82', 'ecebe6'], ['balc', 'S', 3, 0, 2.7, 'eeeeea'], ['balc', 'E', 3, 0, 2.7, 'eeeeea']]),
175683783: dict(H=6.4, f=1, m='metal', w='none', g=dict(k='glass', h=3.4, c='4a4d50'), gs='S', front='S', o=dict(p=0), r=dict(k='gable', c='a9a49a', seam=1, sl=.12, ea=.3), b=[[4.6, 1.6, .15, '3f2a22', 'S']]),
656303677: dict(H=3.4, f=1, m='board', c='c9c2b2', w='none', g=dict(k='shop', h=2.9, c='a5382f', rec=1.6, cs=3, cw=.16, cc='efece4'), gs='EN', o=dict(p=.4, w='six'), r=dict(k='hip', c='7a4a42', sl=.32, ea=.7)),
}
B, R, W = '2b4f9e', 'c23a32', 'f2f2ee'
OBJECTS = [
dict(k='magnet', x=-8507, z=-5319, yaw=225, r=1.45),
dict(k='block', x=-8501.6, z=-5313.6, yaw=225, w=8.8, h=1.9, s='MAGNETIC', c='#1f3f8f'.strip('#'), c2='6f9fd8', y=.15), dict(k='block', x=-8496.4, z=-5308.4, yaw=225, w=4.4, h=1.9, s='HILL', c='1f3f8f', c2='6f9fd8', y=0),
*[dict(k='box', x=-8509.2+i*1.5, z=-5317.6+i*1.5, yaw=225, hl=.95, hw=.5, y=-.25, h=.42, c=c) for i, c in enumerate(['b8323a', 'e9e4dc', 'b8323a', 'c8505a', 'e9e4dc', 'b8323a', 'c8505a', 'e9e4dc', 'b8323a'])],
dict(k='pylon', x=-8562, z=-5254, yaw=215, w=2.6, h=5, posts=2, pw=.4, pc='1f3f8f', t=.6, pn=[[1.2, 4, W, 'Magnetic Hill', '1f3f8f'], [4.1, 5.4, '2f8f8a', None, None, 1.8], [.8, 1.1, R]]),
dict(k='pylon', x=-8529, z=-5343, yaw=350, w=3, h=3.5, posts=2, pc='1f3f8f', t=.25, pn=[[2.8, 3.5, B], [2.15, 2.7, R, 'Magnetic Hill', 'ffffff'], [1.6, 2.1, W, 'Wharf Village', '1f3f8f'], [1.05, 1.55, B, 'Magic Mountain', 'ffffff'], [.5, 1, W, 'Zoo', '1f3f8f']]),
dict(k='blade', x=-8550, z=-5290, yaw=330, pn=[[R, 'Wharf Village', 'ffffff'], ['7fb0dc', 'Magic Mountain', '1f2f5f'], ['8a8f94', 'Zoo', 'ffffff'], ['1f3f8f', 'Exit', 'ffffff']]),
dict(k='blade', x=-8538, z=-5268, yaw=330, pn=[['1f3f8f', 'Magnetic Hill', 'ffffff'], ['7fb0dc', 'Magic Mountain', '1f2f5f'], [R, 'Zoo', 'ffffff']]),
dict(k='pylon', x=-8556, z=-5434, yaw=20, w=3.2, h=1.9, posts=2, pc='8a8274', t=.4, cap='c23a32', caph=.5, pn=[[.5, 1.9, R, 'Wharf Village', 'ffffff'], [0, .5, '8a8274']]),
dict(k='booth', x=-8605, z=-5356, yaw=235, w=2.8, d=2.4), dict(k='booth', x=-8606, z=-5385, yaw=235, w=2.6, d=2.6),
dict(k='fence', x=-8474, z=-5562, x2=-8412, z2=-5601, h=2.6, c='8b867c', panel='2b62b8'),
dict(k='pylon', x=-8475, z=-5205, yaw=215, w=3.6, h=6, posts=2, pc='f0f0ec', pn=[[3.6, 6, W, 'Hotel Moncton', 'c23a32']]),
dict(k='pylon', x=-8330, z=-5055, yaw=215, w=2.4, h=8, posts=1, pc='2b3f9e', pn=[[4.8, 8, '2b3f9e'], [3, 4.6, 'f1f1ed']]),
dict(k='pylon', x=-8022, z=-4748, yaw=215, w=2.2, h=7, posts=1, pc='c4262c', pn=[[4.6, 7, 'c4262c'], [2.6, 4.4, 'f1f1ed']]),
]
