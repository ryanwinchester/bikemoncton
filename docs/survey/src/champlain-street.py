"""Champlain Street from the mall to the airport, added to the earlier survey of the mall area (docs/survey/champlain.json keeps its first 12 entries).
The readings themselves (colours, storeys, roofs, signs) are written once, as specs, in tools/survey_hand/champlain.py; this lists them with their source."""
import sys, os, json, importlib.util; H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '../../..'); sys.path.insert(0, R+'/tools'); sys.dont_write_bytecode = True
from importlib import import_module
W = import_module('survey-write'); q = importlib.util.spec_from_file_location('hand', R+'/tools/survey_hand/champlain.py'); m = importlib.util.module_from_spec(q); q.loader.exec_module(m)
old = json.load(open(R+'/docs/survey/champlain.json')); keep = old['buildings'][:12]; have = {b['osm'] for b in keep}; P = m.P
def side(x, z):
    X, Z, _ = m.at(min(max(x, P[0][0]+1), P[-1][0]-1), 0); return 'S' if z > Z else 'N'
def src(x): return ('KartaView 1528497, 166913', '2017-05 to 2019-06') if x < 1780 else ('KartaView 2051334, 166913, 122613', '2017-04 to 2019-11') if x < 2100 else ('KartaView 1528557, 1529549, 166913', '2017-05 to 2019-06') if x < 3640 else ('KartaView 122613, 166913', '2017-04/05') if x < 5480 else ('KartaView 2058866, 166913, 122613', '2017-04 to 2019-11')
LM = {97042285: (1, 'city hall and library, ground floor', 'red brick with a round corner, glass towards the square', 'Wikimedia Commons DieppeMairie.JPG (2008); KartaView 1529549/91-99, 1528557/10-14', 'high'), 1576177692: (3, 'city hall, upper floors', 'white panels with window ribbons, blue-green glass towards the square, plant room and half-round skylight on the roof', 'same', 'high'),
 295039150: (3, 'bank and offices', 'red-brown brick, wide windows in pairs, shops below', 'KartaView 1528557/17-26, 1529549/82-91', 'high'), 555584910: (3, 'offices', 'white corner slab with names, brown boards, black frame with glass', 'KartaView 1528557/29-32', 'high'), 555584909: (3, 'offices', 'grey panels, black block with EXIT, orange steel canopy', 'KartaView 1528557/32, 1529549/76', 'high'),
 556816652: (2, 'bank (RBC)', 'orange clapboard, fieldstone and cream tower with pyramid roof', 'KartaView 1528557/23-26, 1529549/82-85', 'high'), 295040280: (2, 'pharmacy', 'cream walls over red brick, glass corner tower', 'KartaView 166913/249-250, 122613/927', 'high'), 1576409943: (6, 'apartments, shops below (Lumina Place, no. 105)', 'charcoal panels, pale and timber strips, balconies; opened November 2026', 'realtor.ca listing NB147506 (architect\'s picture, not a photograph)', 'medium'),
 889975286: (3, 'apartments (no. 296)', 'white and brick-red bays over a dark ground floor', 'rentcafe.com listing (architect\'s picture of the project)', 'medium'), 889975285: (3, 'apartments (no. 304)', 'as 296', 'rentcafe.com listing', 'medium'), 324367304: (3, 'offices', 'half-round blue mirror glass front, cream wings, terracotta ground floor', 'KartaView 122613/1052-1063', 'high'), 1577293892: (1, 'church', 'white wood, corner tower with louvres and dark spire', 'KartaView 122613/1139-1141', 'high')}
out = []
for i, (f, ty, txt, s, c) in LM.items(): b = W.B(i, f, ty, src=s, date='see source', conf=c, massing=txt, note='modelled by hand in src/buildings/landmarks-champlain.js'); b['side'] = side(b['x'], b['z']); out.append(b)
UNSURE = {332794013, 332802109, 332795955, 556816521, 556816522, 556816518, 556816533, 556816530, 557058906, 557058907, 556787020, 672753113, 672752428, 672754602, 672754495, 556816517, 332802431, 332802430, 386209175, 386370724, 386370725, 324261363, 386209174, 386209186, 168521987, 672756246, 672779770, 1577293893, 672754399, 386370739}
for i, s in m.HAND.items():
    if i in have or i in LM: continue
    o = W.M[i]['p']; x = sum(o[::2])/(len(o)/2); a, d = src(x)
    b = W.B(i, s.get('f', 1), 'house' if s.get('house') else 'fuel canopy' if s.get('canopy') else 'commercial' if s.get('g') else 'building', src=a, date=d, conf='low' if i in UNSURE else 'medium' if s.get('house') else 'high')
    if s.get('c'): b['cladding'] = {'main': {'mat': s.get('m', ''), 'col': '#'+s['c']}}
    rc = s.get('rc') or (s.get('r') or {}).get('c')
    if rc: b['roof'] = {'form': s.get('sty') or s['r']['k'], 'col': '#'+rc}
    b['side'] = side(b['x'], b['z']); n = [e[6] for e in s.get('x', []) if e[0] == 'txt']
    if n: b['signs'] = n
    out.append(b)
st = old['street']; st['champlain_east'] = {'lanes': 'four lanes with one unbroken yellow line from Acadie Avenue to the airport, 13-14 m; five and six lanes west of x 1797', 'sidewalks': 'concrete, tight to the kerb: south side all the way, north side only west of Industrial Street (x 4030)', 'poles': 'tall wooden poles with crossarms, many wires and grey lamps on the SOUTH side; between Acadie and Notre-Dame they stand on the NORTH side and tall black lamps and teal lantern posts on the south', 'parking': 'marked bays on the south side only, x 2210-2440 (not built)', 'signals': 'amber heads, five lenses across the road, on grey arms; pedestrian crossing with overhead signs at x 3606', 'planting': 'few trees; a wood on the north side x 4230-4550 and 4720-4880, pines x 5066-5140, open airport field on the north side from x 6110, a row of maples at x 7430-7580', 'signs': 'about fifty pylon signs, positions in tools/survey_hand/champlain.py'}
cov = old['coverage']; tot = 211; cov.update({'seen': len(keep)+len(out), 'total': tot, 'street_years': '2017-04/05, 2019-06, 2019-11 (KartaView), 2026 listings', 'gaps': ['Mall west side and the main Sobeys front', 'Chapters front', '1576464752 (six storeys at Gauvin Road, built after the pictures) and whatever else changed after 2019', 'houses further than about 45 m from the road']})
W.save('champlain', cov, keep+out, st)
