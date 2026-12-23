"""Hand readings of docs/survey/ryan.json. Only Horsman Road to Evergreen Drive was seen. NOT_SEEN footprints carry no observed colour or detail:
they are only kept house-like for their size (one storey, or a row for the largest mapped 'house'), because big two-storey boxes read as apartment blocks."""
AREA = []
SEMI = dict(sty='new2', semi=1, gar=0, porch='hood', lift=1.15, chim=0, stone='', brickf='', shut='', brown=1, rs=.62, c='b9bcc0', t='f2f1ec', rc='3a3b3d')
Y, T, W = 'e6d9a0', '2f8f86', 'ecebe6'
top = lambda c: dict(c=c, m='smooth')
NOT_SEEN = {i: dict(house=1, sty='bung', f=1, rs=.38, gar=0) for i in (672584884, 672584891, 672585029, 672585083, 672585669, 672585861, 672585929, 672585944, 673970831, 673970965, 673971162, 673971596, 1107894120, 1107894138, 1107894152, 1107894187, 1137242994)}
NOT_SEEN[673970001] = dict(house=1, sty='terrace', f=2, rs=.4)
NOT_SEEN[672585801] = dict(house=1, sty='bung', f=1, rs=.4, m='vinyl')
HAND = {
1488730938: SEMI, 1488730939: SEMI, 1488730937: dict(SEMI, c='8f9daa'),
# coloured panel blocks over brick; which colour goes where is not known
312113443: dict(f=2, H=8.2, m='brick', c='8a4b3a', t='d9d6cc', w='wide', wo=dict(bay=4.6, ww=2.6, wh=1.5, sill=1.05), p=.7, g=None, gs='', o={}, par=.5, cop='d9d6cc', rf='8a8a86', tp=top(Y), z=[
  dict(s='S', a=0, b=.14, tp=top(Y)), dict(s='S', a=.14, b=.24, tp=top(T), par=1.5), dict(s='S', a=.24, b=.4, tp=top(W)), dict(s='S', a=.4, b=.56, tp=top(Y), par=1.1), dict(s='S', a=.56, b=.66, tp=top(T)), dict(s='S', a=.66, b=.84, tp=top(W), par=1.1), dict(s='S', a=.84, b=1, tp=top(Y)),
  dict(s='W', a=0, b=.35, tp=top(T)), dict(s='W', a=.35, b=.7, tp=top(W)), dict(s='W', a=.7, b=1, tp=top(Y))]),
672584553: dict(f=1, xg=0, sty='cape', c='eceae4', rc='8b8d8e', rs=.95, extra=1.3, gar=0, dorm=0, porch='stoop', stone='', brickf='', shut=''),
672584842: dict(f=1, xg=0, sty='cape', c='efeeea', rc='8d9294', rs=.82, extra=.5, end=1, gar=0, dorm=0, porch='stoop', chim=0, stone='', brickf='', shut='', attic=1, flatw=1, dark=1, lift=.35,
  rects=[[-7220.65, -2233.3, .818, -.575, 3.85, 4.5], [-7220.45, -2222.35, .584, .811, 4.62, 4.75]]),
672585313: dict(xg=0, sty='bung', c='eeede8', rc='4a4a4a', rs=.36, gar=0, end=1, stone='', brickf='', shut=''),
1488730934: dict(only=1, shed=1, gambrel=1, H=3.2, rs=.95, m='board', c='8b969e', rc='55585a'),
**NOT_SEEN}
# overhead amber pedestrian signals at Evergreen Drive, school crossing sign at the field
OBJECTS = [dict(k='pedarm', x=-7216.6, z=-2263.3, x2=-7219.7, z2=-2258.9), dict(k='pedarm', x=-7225.4, z=-2249.3, x2=-7222.2, z2=-2253.8), dict(k='school', x=-6609.3, z=-1813.9, yaw=127, sp='30')]
