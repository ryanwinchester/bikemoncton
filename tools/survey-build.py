#!/usr/bin/env python3
"""Compiles the street survey (docs/survey/*.json) into public/buildings/survey.json, read by src/buildings (see spec.js for the keys).
Every surveyed building gets a spec: worked out from the survey's fields by auto(), then refined by the hand readings of its notes in
tools/survey_hand/<area>.py. LANDMARK entries are modelled in src/buildings/landmarks.js and only listed. Prints what was applied."""
import json, glob, os, re, sys, importlib.util
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = ROOT + '/docs/survey/'
osm = {b['id']: b for b in json.load(open(ROOT + '/public/data/buildings.json'))}
MATS = [('rubble', 'stone'), ('stone', 'stone'), ('brick', 'brick'), ('ribbed', 'rib'), ('cedar', 'cedar'), ('shingle', 'cedar'), ('vinyl', 'vinyl'), ('clapboard', 'vinyl'), ('siding', 'vinyl'), ('board', 'board'), ('wood', 'board'), ('block', 'block'), ('precast', 'precast'), ('concrete', 'precast'), ('stucco', 'smooth'), ('panel', 'smooth'), ('metal', 'metal')]
def mat(t):
    t = (t or '').lower()
    for k, v in MATS:
        if k in t: return v
    return 'smooth'
def hexc(c): return (c or '').lstrip('#').lower() or None
HOUSE = re.compile(r'house|duplex|bungalow|cape|split|semi|townhouse|row ?house|cottage|dwelling', re.I)
def clad(b):
    c = b.get('cladding') or {}; main = None; rest = {}
    for k, v in c.items():
        if isinstance(v, str): v = {'mat': 'glass' if 'glass' in k else k, 'col': v}
        if not isinstance(v, dict): continue
        if main is None and not re.search('glass|trim|roof|band|door', k): main = v
        else: rest[k] = v
    return main, rest
def auto(b):
    ty = (b.get('type') or '') + ' ' + (b.get('massing') or ''); f = b.get('storeys') or 1; m, rest = clad(b); s = {'f': max(1, int(f))}
    ro = b.get('roof') or {}; form = (ro.get('form') or '').lower() if isinstance(ro, dict) else str(ro).lower(); rc = hexc(ro.get('col')) if isinstance(ro, dict) else None
    if m: s['m'] = mat(m.get('mat')); s['c'] = hexc(m.get('col'))
    for k, v in rest.items():
        if 'trim' in k and v.get('col'): s['t'] = hexc(v['col'])
    w = (b.get('windows') or '').lower()
    if HOUSE.search(b.get('type') or '') and not re.search('warehouse|apartment', b.get('type') or '', re.I):
        s['house'] = 1
        if s.get('c') is None: s.pop('c', None)
        if rc: s['rc'] = rc
        lay = ty.lower() + ' ' + form
        s['sty'] = 'split' if 'split' in lay else 'cape' if re.search(r'cape|1\.5|one and a half', lay) or f == 1.5 else 'bung' if f == 1 else 'four' if 'hip' in form and f == 2 else 'gable' if 'steep' in form else 'new2'
        if 'hip' in form: s['end'] = 2
        elif 'gable' in form: s['end'] = 1
        return s
    if b.get('height_m'): s['H'] = b['height_m']
    s.setdefault('c', '8b8780')
    s['w'] = 'fins' if 'fin' in w.split() or 'vertical fins' in w else 'ribbon' if 'ribbon' in w else 'curtain' if 'curtain' in w else 'slider' if 'slider' in w else 'sashw' if re.search('white.*sash|sash.*white', w) else 'sash' if 'sash' in w else 'square' if 'square' in w else 'slot' if 'slot' in w or 'narrow' in w else 'punch'
    if re.search('blank|few', w): s['p'] = .25
    if re.search('gable|hip', form) and not re.search('parapet|flat', form): s['r'] = {'k': 'hip' if 'hip' in form else 'gable', 'c': rc or '4a4846', 'sl': .6 if 'steep' in form else .25 if re.search('low|shallow', form) else .4}; s['par'] = 0
    if re.search('garage', b.get('type') or '', re.I): s['g'] = {'k': 'dock', 'h': 3.8, 'c': 'd8d8d4'}
    elif re.search('shop|store|restaurant|cafe|retail|mall|bank|strip|plaza|pub', b.get('type') or '', re.I): s['g'] = {'k': 'shop', 'h': 4 if s['f'] > 1 else 3.6, 'c': '33383c'}
    return s
def merge(a, b):
    o = dict(a); o.pop('p', None)
    for k, v in b.items():
        if v is None: o.pop(k, None)
        else: o[k] = v
    return o
out, rep, stats, OBJ = {}, {}, {}, []
for f in sorted(glob.glob(S + '*.json')):
    area = os.path.basename(f)[:-5]; d = json.load(open(f)); h = ROOT + '/tools/survey_hand/' + area + '.py'; HAND, LM, AREA = {}, {}, []
    if os.path.exists(h):
        q = importlib.util.spec_from_file_location('hand_' + area, h); m = importlib.util.module_from_spec(q); q.loader.exec_module(m); HAND = getattr(m, 'HAND', {}); LM = getattr(m, 'LANDMARK', {}); AREA = getattr(m, 'AREA', []); OBJ += getattr(m, 'OBJECTS', [])
    r = rep[area] = {'spec': 0, 'hand': 0, 'landmark': 0, 'skip': 0, 'missing': []}
    for b in d.get('buildings', []):
        i = b.get('osm')
        if i in LM: r['landmark'] += 1; continue
        if i is None or i not in osm: r['missing'].append(i); continue
        s = auto(b)
        if i in HAND:
            if HAND[i] is None: r['skip'] += 1; continue
            s = HAND[i] if HAND[i].get('only') else merge(s, HAND[i]); r['hand'] += 1
        s.pop('only', None); out[str(i)] = s; r['spec'] += 1
    for i, s in HAND.items(): # neighbours read from the same notes
        if s and str(i) not in out and i in osm: s = dict(s); s.pop('only', None); out[str(i)] = s; r['extra'] = r.get('extra', 0) + 1
    stats[area] = AREA
stats = [a for l in stats.values() for a in l]
if stats: out['areas'] = stats
if OBJ: out['objects'] = OBJ
os.makedirs(ROOT + '/public/buildings', exist_ok=True); p = ROOT + '/public/buildings/survey.json'; json.dump(out, open(p, 'w'), separators=(',', ':'))
for a, r in rep.items(): print(a, r)
print(len(out), 'entries', os.path.getsize(p), 'bytes')
