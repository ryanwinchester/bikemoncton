#!/usr/bin/env python3
"""Writes docs/survey/stgeorge.json from the readings kept in tools/survey_hand/stgeorge.py (one place for both)."""
import importlib.util, os, sys, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
def load(n, p): q = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(q); q.loader.exec_module(m); return m
W = load('survey_write', R+'/tools/survey-write.py'); H = load('hand_stgeorge', R+'/tools/survey_hand/stgeorge.py'); out = []
SHOW = {71495376: (1, 'church', 'stone', '7b694a'), 559772676: (3, 'church', 'brick', '8f3f2c'), 674013092: (1, 'church', 'brick', '8a4632'), 297301148: (1, 'park pavilion', 'logs', '5a4632'), 1583389111: (4, 'convent', 'brick', '95513c')}
for i, (note, conf, src) in H.ROWS.items():
    s = H.HAND.get(i, {}); f, ty, m, c = SHOW.get(i) or (s.get('f', 1), 'house' if s.get('house') else 'building', s.get('m'), s.get('c')); yr = sorted(set(re.findall(r'20\d\d', src))) or ['undated']; r = s.get('r') or {}
    out.append(W.B(i, f, ty, src=src, date=', '.join(yr), conf=conf, height_m=s.get('H'), cladding={'main': {'mat': m, 'col': '#'+(c or '888888')}, 'trim': {'col': '#'+s.get('t', 'ecebe4')}}, roof={'form': r.get('k') or ('hip' if s.get('end') == 2 else 'gable') if (r or s.get('house')) else 'flat', 'col': '#'+(r.get('c') or s.get('rc') or '6b6966')}, note=note))
hi = sum(b['confidence'] == 'high' for b in out)
W.save('stgeorge', {'seen': len(out), 'total': len(out)+len(H.STATS), 'high_confidence': hi, 'years': '2017 (Apr), 2019 (Jan, Nov)', 'sources': 'KartaView public sequences 123831, 2058866, 1324945, 121829, 121431 (CC BY-SA); Parks Canada, historicplaces.ca, waymarking.com, unb.ca pages',
  'gaps': ['364 St. George (1383553369) was only seen as a shell in 2019: the finish is a guess', 'the apartment block 1582529027 is newer than all pictures', 'x -2860..-3090 and -3620..-3730: frames missing, woods on both sides as far as seen', 'x -4510..-4750 not driven', 'houses more than 30 m behind the front row'],
  'colour_note': 'by eye; April 2017 is sunny (123831) or backlit (121829), January 2019 snow, November 2019 grey light. Tenants are of 2017-2019, map names win'}, out,
 {'lanes': 'x 487..-95: 2 lanes, about 9.8 m, one yellow line. x -95..-1210: 2 lanes with marked parking bays on both sides, about 12 m. x -1210..-1345: 4 lanes. Boulevard: 4 lanes and one yellow line, 14 m to Woodland Drive (x -1917), then 16 m with a painted 1.5 m shoulder on both sides',
  'sidewalks': 'both sides, against the kerb, east of Vaughan Harvey Boulevard; on the boulevard behind a grass verge', 'poles': 'crossarm line with street lamps at the kerb: south side x 487..36, NORTH side x 36..-345, south side from x -345 west to the end; on the boulevard a second row of lamp poles with low wires on the north side',
  'rail': 'level crossing with gates and an overhead gantry just west of Church Street, about x -105', 'bridge': 'Wheeler Boulevard crosses above at x -3770..-3880 on concrete beams, grass banks', 'trees': 'few street trees; big old maples at Ivan’s corner, Capitol Avenue (south), Fairview Drive; pines at x -2570..-2640 south; woods both sides x -2870..-3300',
  'unseen_houses': {'count': len(H.STATS), 'colours': dict(H.COLS), 'forms': 'tall gabled 45, hip 25, low with steep roof 30'}})
