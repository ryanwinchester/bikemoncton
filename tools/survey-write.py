#!/usr/bin/env python3
"""Helper for docs/survey/*.json: B(id, ...) fills x,z,name from OSM and refuses unknown ids; save() writes the area file."""
import json, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
M = {b['id']: b for b in json.load(open(R+'/public/data/buildings.json'))}
def B(id, storeys, type, *, src, date, conf, **k):
    b = M[id]; p = b['p']; n = len(p)/2
    o = {'osm': id, 'x': round(sum(p[::2])/n), 'z': round(sum(p[1::2])/n)}
    if b['t'].get('name'): o['name'] = b['t']['name']
    o.update({'storeys': storeys, 'type': type}); o.update(k); o.update({'source': src, 'imagery_date': date, 'confidence': conf}); return o
def save(area, coverage, buildings, street):
    ids = [b['osm'] for b in buildings]; d = {i for i in ids if ids.count(i) > 1}; assert not d, d
    json.dump({'area': area, 'coverage': coverage, 'buildings': buildings, 'street': street}, open(f'{R}/docs/survey/{area}.json', 'w'), indent=1, ensure_ascii=False)
    print(area, len(buildings))
