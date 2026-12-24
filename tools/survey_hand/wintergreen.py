"""Wintergreen Drive: turns docs/survey/wintergreen.json into src/core/wintergreen-map.js (numbers only: course, drives, clearings, poles, brook, trees, footprints).
Run: python3 -I tools/survey_hand/wintergreen.py   The houses themselves are modelled in src/buildings/landmarks-wintergreen*.js."""
import json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = json.load(open(os.path.join(ROOT, 'docs/survey/wintergreen.json'))); S = D['street']; B = D['buildings']
J = lambda o: json.dumps(o, separators=(',', ':'))
flat = lambda p: [c for q in p for c in q]
# junction points of the map: Fiddlers Green, Wichita, Balsam, Zack
C = [[-9147.8, -2518.7], [-9157.0, -2529.2]] + [p for p in S['course']['centre_line'][1:-1]]
C = [[-9217.4, -2880.1] if p[1] == -2880 else p for p in C]
i = next(k for k, p in enumerate(C) if p[1] < -2940); C.insert(i, [-9209.7, -2943.9]); C = [p for p in C if p[1] != -2936.4]; C.append([-9317.3, -3216.2])
COL = {'W2': ('8a8077', 'a'), 'E2': ('4c4a48', 'a'), 'E3': ('5f5d5c', 'a'), 'W3': ('4c4a48', 'a'), 'E4': ('b4afa7', 'g'), 'W4': ('a08a7e', 'g'), 'E5': ('857a70', 'g'), 'W5': ('7e7b77', 'a'),
       'W6': ('777573', 'a'), 'W7': ('95847a', 'g'), 'E6': ('777573', 'a'), 'E8': ('777573', 'a'), 'E10': ('7c6a61', 'a'), 'W9': ('7f766d', 'a'), None: ('948a78', 'g')}
MOUTH = {'E5': 10, 'W5': 10, 'E10': 13, 'W9': 9, None: 6}
dr = [dict(k=d['house'] or 'field', side=d['side'], w=d['width'], m=d.get('mouth', MOUTH.get(d['house'], 9)), col=COL[d['house']][0], g=COL[d['house']][1], p=flat(d['line']), **({'court': flat(d['court'])} if 'court' in d else {}), **({'ring': d['ring']} if 'ring' in d else {})) for d in S['driveways']]
# W5 after the added reference: dead straight from Wichita, flaring to 14 m, into a court across the front (the surveyed court at the garage end stays)
for d in dr:
    if d['k'] == 'W5': d.update(w=4.8, m=14, p=[-9267.6, -2879, -9267.6, -2871.6, -9267.7, -2858, -9267.7, -2849.6], court2=[-9279, -2851.6, -9256, -2849.4, -9256.4, -2844, -9262.4, -2844.4, -9279, -2846])
cl = {k: flat(v) for k, v in S['woods']['polygons'].items()}
pts = [[*p, g] for p, g in zip(S['course']['centre_line'], S['course']['ground_m'])]
HG = {'W2': 63.7, 'E2': 61.7, 'E3': 63.8, 'W3': 65.8, 'E4': 61.7, 'W4': 62.7, 'W4-garage': 62.2, 'W5': 63.9, 'E5': 63.0, 'W6': 63.7, 'W7': 63.3, 'E6': 62.8, 'E8': 60.8, 'E10': 58.8, 'W9': 60.5}  # street.land
K = {b['key']: b for b in B}
pts += [[K[k]['x'], K[k]['z'], g] for k, g in HG.items()]
# footprints: known ones take the measured outline, missing ones get new ids
new, moved, n = [], [], 9800000
for b in B:
    if 'outline' not in b: continue
    if b['osm']: moved.append([b['osm'], flat(b['outline'])])
    else: new.append([b['key'], n, flat(b['outline'])]); n += 1
box = lambda x, z, w, d: [x-w/2, z-d/2, x+w/2, z-d/2, x+w/2, z+d/2, x-w/2, z+d/2]
for k, x, z, w, d in [('zack-N1-garage', -9390.5, -3228.5, 9, 9.5), ('hut-a', -9340.7, -2801.5, 3.6, 4.6), ('hut-b', -9361, -2848.5, 3.6, 4.6), ('hut-c', -9190.5, -3220, 3.6, 4.4), ('hut-d', -9207.5, -3230, 3.4, 4.2), ('hut-e', -9150, -2426, 3.6, 4.6)]:
    new.append([k, n, box(x, z, w, d)]); n += 1
P = S['poles']
out = f"""// Numbers of Wintergreen Drive, written by tools/survey_hand/wintergreen.py from docs/survey/wintergreen.json. Metres: x east, z south. Do not edit by hand.
// Sources: City of Moncton aerial photos and open data; GeoNB orthophoto 2020 and building outlines (Open Government Licence - New Brunswick).
export const COURSE = {J(flat(C))};
export const DRIVES = {J(dr)};
export const CLEAR = {J(cl)};
export const HEIGHTS = {J(pts)};
export const BROOK = {J(flat(S['brook']['line']))};
export const POLES = {J(P['west_line'])};
export const BRANCH = {J([[b['from'], b['poles'], b['to']] for b in P['east_branches']])};
export const MOVED = {J(moved)};
export const NEW = {J(new)};
export const TREES = {J([[t['k'], t['h'], t['at'], t.get('stems', 1)] for t in S['single_trees']])};
"""
LANDMARK = {b['osm']: b['key'] for b in B if b['osm']}  # every house is modelled in src/buildings, none by the generator
if __name__ == '__main__':
    open(os.path.join(ROOT, 'src/core/wintergreen-map.js'), 'w').write(out)
    print(len(out), 'bytes', len(new), 'new footprints', len(C), 'course points')
