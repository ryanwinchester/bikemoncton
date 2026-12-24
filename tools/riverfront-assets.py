"""Writes src/core/riverfront-assets.js, the plain list of the City's park objects along the riverfront, from docs/survey/parkassets.json. Run again when that file changes."""
import json
P = '/home/claude/game/'
r = json.load(open(P + 'docs/survey/parkassets.json'))['parks']['riverfront']
o = {k: [[a['x'], a['z']] + ([a['type']] if a.get('type') else []) for a in v] for k, v in r['objects'].items()}
l = {}
for a in r['lines']: l.setdefault(a['kind'] + (': ' + a['note'] if a.get('note') else ''), []).extend(a['paths'])
w = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(P + 'src/core/riverfront-assets.js', 'w').write('// Written by tools/riverfront-assets.py from docs/survey/parkassets.json. Positions: City of Moncton, used with the City\'s agreement.\nexport const ASSETS = {\n' + ',\n'.join(f'  {k}: {w(v)}' for k, v in o.items()) + ' };\nexport const LINES = {\n' + ',\n'.join(f'  {w(k)}: {w(v)}' for k, v in l.items()) + ' };\n')
KIND = {'maple': 'norway', 'red maple': 'redmaple', 'sugar': 'sugar', 'silver': 'silver', 'freeman': 'redmaple', 'linden': 'linden', 'elm': 'elm', 'ash': 'ash', 'oak': 'oak', 'birch': 'birch', 'pine': 'pine', 'blue spruce': 'bluespruce', 'colorado spruce': 'bluespruce', 'spruce': 'whitespruce', 'crab': 'crab', 'apple': 'crab', 'cherry': 'crab', 'hawthorn': 'crab', 'lilac': 'crab', 'serviceberry': 'crab', 'cedar': 'cedar', 'larch': 'tamarack', 'poplar': 'aspen', 'aspen': 'aspen'}
TALL = {'norway': 11.5, 'sugar': 14.5, 'redmaple': 12, 'silver': 17, 'elm': 19.5, 'linden': 13, 'birch': 10.5, 'ash': 14, 'oak': 13, 'crab': 4.9, 'young': 5.4, 'aspen': 15.5}
def kind(a):
    n = next((v for k, v in sorted(KIND.items(), key=lambda q: -len(q[0])) if k in a['species'].lower()), 'linden'); h = a.get('height_m') or {}.get(n, 7); n = 'young' if h < 6.5 and n in ('norway', 'redmaple', 'linden', 'ash', 'elm', 'oak', 'sugar', 'silver') else n
    return [a['x'], a['z'], n, round(max(.35, min(1.3, h / TALL.get(n, 14))), 2)]
trees = [kind(a) for a in json.load(open(P + 'docs/survey/parktrees.json'))['parks']['riverfront'] if not a.get('doubt')]
open(P + 'src/core/riverfront-assets.js', 'a').write('export const TREES = ' + w(trees) + '; // x, z, kind, scale\n')
print(len(trees), 'trees'); print({k: len(v) for k, v in o.items()}, len(l))
