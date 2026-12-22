"""Hand readings of docs/survey/jonathan-park.json: the seen houses, and the character of the streets nobody has photographed."""
SIDE = [['4a5258', 22], ['d8cfb8', 20], ['a9a08f', 13], ['33405a', 10], ['6a5644', 10], ['8e2427', 8], ['d6b465', 8], ['4f5b50', 5], ['ecebe6', 4]]
ROOF = [['3a3a3c', 7], ['4a4644', 2], ['5a524c', 1]]
AREA = [
dict(name='Picardie Crescent townhouses', box=[-7630, -2275, -7385, -1890], amin=300, big=1, side=[['a9acaa', 4], ['8d9294', 3], ['c4c0b4', 2]], roof=[['3a3a3c', 1]], sty=[['villa', 1]], trim='f0efea', win=4, nochim=1, plain=1, stone=1, xg=2, drv=1),
dict(name='Jonathan Park', box=[-7620, -2650, -6700, -1600], big=1, side=SIDE, roof=ROOF, sty=[['new2', 80], ['bung', 15], ['cape', 5]], trim='f0efea', win=4, nochim=1, plain=1, stone=.25, gar=.75, pitch=[.68, .92], porch=.5, xg=3, end=[[1, 1]], drv=1),
]
HAND = {672584352: dict(porch='full', sty='new2', xg=1), 672584815: dict(porch='full', sty='new2'), 672585076: dict(porch='part', sty='new2'), 672585338: dict(sty='cape', rs=1.0), **{i: dict(sty='new2') for i in (672585273, 672584623, 672584524, 672584256, 672585743, 672585213, 672585133, 672584722, 654340626)}}
OBJECTS = []
