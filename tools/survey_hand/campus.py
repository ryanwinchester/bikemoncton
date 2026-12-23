"""Hand readings of docs/survey/campus.json. Modelled by hand in src/buildings/landmarks-campus*.js: every pavilion and residence, stadium, hospital, energy centre, building site."""
LANDMARK = {i: 1 for i in (97340383, 98652325, 97339981, 98653978, 97340380, 98653983, 98653971, 98655905, 1414533, 341450739, 98653973, 9366298, 98652747, 97340701, 674022808, 98652328, 97340382, 98653966, 98653982,
    674022725, 674022621, 674022594, 98655903, 674022824, 566439605, 98655909, 97340379, 403195814, 674022752, 674022759, 98967287, 97518394, 1582512830, 1582512788, 574487712, 722614325)}
res = lambda c, pan: dict(f=3, H=8.4, m='brick', c=c, w='slider', t='ece8dc', p=1, par=0, g=None, gs='', wo=dict(bay=3.8, ww=1.9, wh=1.35, sill=.95), o=dict(p=1), r=dict(k='hip', c='6a665f', sl=.18, ea=1), z=[dict(s=s, a=a, b=a + .14, c=pan, m='smooth') for s in 'NS' for a in (.14, .43, .72)])
HAND = {
341461522: res('6d4a3c', 'b7b7a4'), 341461523: res('bfa67c', 'a9b39f'),
97518496: dict(f=6, H=21, m='precast', c='8b7f6d', w='punch', t='c3b89f', p=1, par=.8, cop='c3b89f', cor='plain', cc='c3b89f', wo=dict(bay=3.4, ww=1.35, wh=1.8, sill=.95, k=1, trim='c3b89f'), g=None, gs='', o=dict(p=1)),
750310836: dict(f=5, H=17, m='brick', c='b08a55', w='square', t='c9bfa6', p=1, par=.6, wo=dict(bay=3, ww=1.4, wh=1.5, sill=1), g=None, gs='', o=dict(p=1)),
}
