# City of Moncton park objects in and around Irishtown Nature Park -> docs/survey/src/irishtown-assets.json (game metres).
# Read 24 December 2026 from the City's public services (ParkAssets_gdb, Trails, Parks, Porta_Potty_Locations; use agreed by the City, credit it).
# Left out: asset numbers, notes, editors, names of donors. Input = raw extracts in /tmp/irw (not kept).
import json, os, math, datetime, re
H = os.path.dirname(os.path.abspath(__file__)); R = json.load(open('/tmp/irw/city1.json'))
yr = lambda a: datetime.datetime.fromtimestamp(a['last_edited_date']/1000, datetime.UTC).year if a.get('last_edited_date') else None
r1 = lambda r: [[round(q[0], 1), round(q[1], 1)] for q in r]
def dp(p, e):
    if len(p) < 3: return p
    (x0, y0), (x1, y1) = p[0], p[-1]; L = math.dist(p[0], p[-1]); m, k = 0, 0
    for i in range(1, len(p)-1):
        d = math.dist(p[i], p[0]) if L < 1e-6 else abs((p[i][0]-x0)*(y1-y0)-(p[i][1]-y0)*(x1-x0))/L
        if d > m: m, k = d, i
    return dp(p[:k+1], e)[:-1]+dp(p[k:], e) if m > e else [p[0], p[-1]]
K = {'BENCH':'bench','BENCh':'bench','GARBAGE CAN':'bin','GARCAN':'bin','GATE':'gate','DOG POLE':'dog_bag_pole','DOGPOLE':'dog_bag_pole','PICNIC TABLE':'picnic_table','BIKE RACK':'bike_rack','SHELTER':'shelter','SPILLWAY':'spillway',
     'PARK RULES':'sign','PARK RULES SIGN':'sign','TRAIL NAME':'sign','WAYFINIDNG MAP':'sign','WAYFINDING AND TRAIL NAME':'sign','INTERPRETIVE SIGN':'sign','INTERPETIVE SIGN':'sign','By-law #H-302 sign':'sign'}
T = {'PARK RULES':'park rules','PARK RULES SIGN':'park rules','TRAIL NAME':'trail name','WAYFINIDNG MAP':'trail map','WAYFINDING AND TRAIL NAME':'trail map with trail name','INTERPRETIVE SIGN':'interpretive panel','INTERPETIVE SIGN':'interpretive panel','By-law #H-302 sign':'by-law notice'}
fix = [('MALCOLMS WAY @ WINCE','Malcom\'s Way at Vince\'s Walk'),('BOUCTOUCHE LINE @ JOHN HOWARD','Bouctouche Line at John Howard'),('CANOE @ ANGUILLE','Canoe at Anguille'),('SPILLWAY @ HAWK','Spillway at Hawk'),('HAWK AT SHORT CUT','Hawk at the short cut to Spillway'),('HAWK @ BOUCTOUCHE','Hawk at Bouctouche Line'),('BOUCTOUCHE LINE @ FORET','Bouctouche Line at Foret Acadienne'),('OGILVIE BROOK AT PARKING','Ogilvie Brook at the parking lot'),('DRAGONFLY AT GERHARDT','Dragonfly at Gerhardt'),('WHITE PINE','about the white pine'),('ANIMAL TRACKS','about animal tracks'),('OLD WATERSHED','about the old watershed'),('AT INTERSECTION OF SPILLWAY, BUNNYHOP','Spillway, Bunny Hop, Scout, Spillway Access'),('CALEDONIA @ CANOE','Caledonia at Canoe'),('FORET ACADIENNE @ CALEDONIA','Foret Acadienne at Caledonia Road'),('AT INTERSECTION WIHT DRAGONFLY','Dragonfly at Bunny Hop'),('TRAIL SIGN ON HAWK','Hawk, 35 m from Spillway'),('SEAT','')]
O = []
for f in R['ParkAssets_gdb/1']:
    a, (x, z) = f['a'], f['g']
    if z > -5700: continue
    d = a.get('UNITDESC') or a.get('UNITTYPE'); q = a.get('ADDRQUAL', ''); k = K.get(d) or K.get(a.get('UNITTYPE')) or d
    if 'BENCH' in str(a): k = 'bench' if a.get('UNITTYPE') == 'BENCH' or d == 'BENCH' else k
    o = {'kind': k, 'x': round(x, 1), 'z': round(z, 1), 'rec': yr(a)}
    if d in T: o['type'] = T[d]
    for s, t in fix:
        if s in q and k == 'sign': o['at'] = t
    if k == 'bench':
        if 'WITH BACK' in q: o['type'] = 'with back rest'
        elif 'WITHOUT A BACK' in q: o['type'] = 'without back rest'
        if 'UNDER SHELTER' in q: o['at'] = 'under the shelter on the old gatehouse foundation'
        if 'LOOKOUT' in q: o['at'] = ('second' if 'SECOND LOOKOUT' in q else 'first')+' lookout on Malcom\'s Way'
        if 'COMMEMERATIVE' in q: o['type'] = 'memorial bench'
    if x < -350 and k != 'gate' and z > -8200: o['outside_park'] = 'Royal Oaks neighbourhood'
    O.append(o)
O.sort(key=lambda o: (o['kind'], o['x']))
S = [{'kind': {'PUNCHEON': 'puncheon', 'FENCE': 'fence', 'SAFETY LINE': 'safety line across the water'}[f['a']['UNITDESC']], 'where': f['a']['ADDRQUAL'].title(), 'lines': [r1(r) for r in f['g']], 'rec': yr(f['a'])} for f in R['ParkAssets_gdb/0']]
Bn = {'IRISBR14': 'boardwalks between the bridges on Malcom\'s Way'}
Br = [{'kind': 'boardwalk' if f['a']['UNITDESC'] == 'BOARDWALK' else 'bridge', 'where': f['a'].get('ADDRQUAL', '').title(), 'outlines': [r1(r) for r in f['g']], 'rec': yr(f['a'])} for f in R['ParkAssets_gdb/2']]
Pl = [{'name': (f['a'].get('ADDRQUAL') or f['a'].get('UNITDESC')).title(), 'rings': [r1(dp(r, .3)) for r in f['g']]} for f in R['ParkAssets_gdb/3'] if f['a'].get('UNITTYPE') == 'PLOT']
Gr = [{'name': f['a']['ADDRQUAL'].title(), 'rings': [r1(dp(r, .4)) for r in f['g']]} for f in R['ParkAssets_gdb/4'] if f['a'].get('UNITTYPE') in ('GRASS', 'BEDFLO') and str(f['a']['UNITID']).startswith('IRIS')]
Tr = [{'name': f['a']['TRAIL_NAME'], 'surface': f['a']['SURFACE_TYPE'].lower(), 'class': f['a'].get('CLASS', '').lower(), 'winter': f['a'].get('WINTER_USE'), 'lines': [r1(dp(r, .15)) for r in f['g']]} for f in R['Trails/0']]
Pk = [[r1(dp(r, .5)) for r in f['g']] for f in R['Parks/0'] if f['a']['NAME'].startswith('Irish')][0]
json.dump({'area': 'irishtown-assets', 'source': 'City of Moncton, services ParkAssets_gdb, Trails, Parks, Porta_Potty_Locations; read 24 December 2026; used with the City\'s agreement as reported by the owner; credit: City of Moncton', 'units': 'game metres x east, z south',
  'fields': {'rec': 'year the record was last edited (many 2025 dates are bulk edits)', 'surface': 'the City\'s word; tailings = crushed stone fines'}, 'no_direction': 'the service gives no direction for any object',
  'objects': O, 'washroom_cabins': [[round(v, 1) for v in f['g']] for f in R['Porta_Potty_Locations/0']], 'lines': S, 'bridges': Br, 'parking_lots': Pl, 'mown_grass': Gr, 'trails': Tr, 'park_outline': Pk}, open(os.path.join(H, 'irishtown-assets.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
import collections; print(len(O), collections.Counter(o['kind'] for o in O)); print([o for o in O if o['kind'] == 'sign'])
