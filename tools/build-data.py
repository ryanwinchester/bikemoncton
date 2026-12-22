#!/usr/bin/env python3
"""Compile data/raw (OpenStreetMap extract + elevation tiles) into public/data.

    pip install osmium numpy pillow shapely && python3 tools/build-data.py

World frame: metres, x = east, z = SOUTH, y = up. Origin is downtown Moncton (LAT0, LON0).
"""
import json, math, os, zlib
import numpy as np, osmium, shapely
from shapely.geometry import box, Polygon, MultiPolygon, LineString
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RAW, OUT = os.path.join(ROOT, 'data/raw'), os.path.join(ROOT, 'public/data')
B = json.load(open(f'{RAW}/bounds.json'))
LAT0, LON0 = 46.0878, -64.7782
KY = 111132.95 - 559.85*math.cos(2*math.radians(LAT0)) + 1.17*math.cos(4*math.radians(LAT0))
KX = 111412.88*math.cos(math.radians(LAT0)) - 93.5*math.cos(3*math.radians(LAT0))
X = lambda lon: (lon-LON0)*KX
Zf = lambda lat: (LAT0-lat)*KY
X0, X1, Z0, Z1 = X(B['west']), X(B['east']), Zf(B['north']), Zf(B['south'])
BOX = box(X0, Z0, X1, Z1)
r1 = lambda v: round(v, 1)
inside = lambda x, z: X0 <= x <= X1 and Z0 <= z <= Z1

W = dict(motorway=3.7, trunk=3.7, primary=3.5, secondary=3.5, tertiary=3.5, residential=4.2, unclassified=3.8,
         living_street=3.2, motorway_link=4.5, trunk_link=4.5, primary_link=4.2, secondary_link=4.2,
         tertiary_link=4.2, service=2.9, track=1.6, pedestrian=2.5, construction=3.5)
FOOT = dict(footway=1.8, cycleway=2.8, path=1.5, steps=2.0, bridleway=1.8, corridor=1.8)
CARS = set(W) - {'track', 'pedestrian', 'construction'}

def num(v, d=None):
    try: return float(str(v).replace(',', '.').split()[0].rstrip('m'))
    except Exception: return d

def road(t):
    c = t['highway']
    if c in FOOT: return FOOT[c] if not num(t.get('width')) else num(t['width']), 0
    if c not in W: return None
    one = t.get('oneway') in ('yes', '1', '-1') or c == 'motorway' or t.get('junction') == 'roundabout'
    n = num(t.get('lanes'))
    if not n: n = 1 if (one and 'link' in c) else 2
    if c == 'service' and t.get('service') in ('driveway', 'parking_aisle', 'drive-through'):
        return (3.2 if t['service'] != 'parking_aisle' else 6.0), 1
    w = num(t.get('width')) or n*W[c] + (3.0 if c in ('motorway', 'trunk') else 0)
    return max(w, 3.0), int(n)

roads, rails, lines, points, areas, buildings, parts = [], [], [], [], [], [], []
AREA = ('natural', 'landuse', 'leisure', 'waterway', 'amenity', 'man_made', 'water', 'area:highway', 'highway', 'aeroway', 'public_transport','tourism')
PT = ('highway', 'natural', 'amenity', 'shop', 'tourism', 'historic', 'power', 'man_made', 'railway', 'place', 'office',
      'craft', 'healthcare', 'leisure', 'addr:housenumber', 'emergency', 'barrier', 'public_transport')

def rings(o):
    out = []
    for ring in o.outer_rings():
        p = [(X(n.lon), Zf(n.lat)) for n in ring]
        hs = [[(X(n.lon), Zf(n.lat)) for n in h] for h in o.inner_rings(ring)]
        if len(p) > 3 and any(inside(*q) for q in p) or (len(p) > 3 and Polygon(p).envelope.intersects(BOX)):
            out.append((p, hs))
    return out
flat = lambda ps: [r1(c) for p in ps for c in p]

for o in osmium.FileProcessor(f'{RAW}/new-brunswick.osm.pbf').with_locations().with_areas():
    if o.is_node():
        if B['west'] < o.lon < B['east'] and B['south'] < o.lat < B['north'] and any(k in o.tags for k in PT):
            points.append(dict(id=o.id, x=r1(X(o.lon)), z=r1(Zf(o.lat)), t=dict(o.tags)))
    elif o.is_way():
        t = dict(o.tags)
        hw, rw = t.get('highway'), t.get('railway')
        keep = hw or rw or any(k in t for k in ('waterway', 'barrier', 'power')) or t.get('natural') in ('tree_row', 'coastline') or t.get('man_made') in ('embankment', 'dyke', 'pier', 'bridge')
        if not keep or (hw and t.get('area') == 'yes'): continue
        if len(o.nodes) == 0: continue
        try: pts = [(n.ref, X(n.lon), Zf(n.lat)) for n in o.nodes if n.location.valid()]
        except Exception: continue
        run, runs = [], []
        for p in pts:
            if inside(p[1], p[2]): run.append(p)
            elif run: runs.append(run); run = []
        if run: runs.append(run)
        for run in runs:
            if len(run) < 2: continue
            rec = dict(id=o.id, p=flat([q[1:] for q in run]))
            if hw:
                w = road(t)
                if not w: continue
                if t.get('oneway') == '-1': run = run[::-1]; rec['p'] = flat([q[1:] for q in run])
                rec.update(c=hw, w=r1(w[0]), l=w[1], n=[q[0] for q in run], car=int(hw in CARS))
                if t.get('oneway') in ('yes', '1', '-1') or hw == 'motorway' or t.get('junction') == 'roundabout': rec['one'] = 1
                if t.get('bridge', 'no') != 'no': rec['bridge'] = 1
                if t.get('tunnel', 'no') != 'no': rec['tunnel'] = 1
                if t.get('layer'): rec['layer'] = int(num(t['layer'], 0))
                for k in ('name', 'ref', 'surface', 'maxspeed', 'service', 'junction', 'turn:lanes', 'sidewalk', 'cycleway', 'footway', 'lit', 'lanes:forward', 'lanes:backward', 'access'):
                    if k in t: rec[k] = t[k]
                roads.append(rec)
            elif rw: rec['t'] = t; rails.append(rec)
            else: rec['t'] = t; lines.append(rec)
    elif o.is_area():
        t = dict(o.tags)
        isb = 'building' in t and t['building'] != 'no'; isp = 'building:part' in t
        if not (isb or isp or any(k in t for k in AREA)): continue
        if t.get('highway') and t.get('area') != 'yes' and 'area:highway' not in t: continue
        for p, hs in rings(o):
            if isb or isp:
                if not inside(*p[0]): continue
                rec = dict(id=o.orig_id(), p=flat(p[:-1]), t={k: v for k, v in t.items() if not k.startswith(('source', 'geobase', 'attribution', 'wikidata'))})
                if hs: rec['h'] = [flat(h[:-1]) for h in hs]
                (buildings if isb else parts).append(rec)
            else:
                g = Polygon(p, hs)
                if not g.is_valid: g = g.buffer(0)
                g = g.intersection(BOX)
                for q in ([g] if isinstance(g, Polygon) else getattr(g, 'geoms', [])):
                    if isinstance(q, Polygon) and q.area > 2:
                        rec = dict(id=o.orig_id(), a=round(q.area), p=flat(list(q.exterior.coords)[:-1]), t=t)
                        if q.interiors: rec['h'] = [flat(list(h.coords)[:-1]) for h in q.interiors]
                        areas.append(rec)
areas.sort(key=lambda a: -a['a'])

# ---------- elevation: 10 m grid, centimetres, int16 ----------
STEP = 10
nx, nz = int((X1-X0)//STEP)+1, int((Z1-Z0)//STEP)+1
k = 256*2**B['zoom']; tx, ty = B['x1']-B['x0']+1, B['y1']-B['y0']+1
dem = np.zeros((ty*256, tx*256), np.float32)
for i in range(tx):
    for j in range(ty):
        a = np.asarray(Image.open(f"{RAW}/dem/{B['zoom']}_{B['x0']+i}_{B['y0']+j}.png").convert('RGB')).astype(np.float32)
        dem[j*256:j*256+256, i*256:i*256+256] = a[..., 0]*256+a[..., 1]+a[..., 2]/256-32768
gx, gz = np.meshgrid(X0+np.arange(nx)*STEP, Z0+np.arange(nz)*STEP)
lon, lat = np.radians(gx/KX+LON0), np.radians(LAT0-gz/KY)
px = (np.degrees(lon)+180)/360*k-B['x0']*256-.5
py = (1-np.log(np.tan(lat)+1/np.cos(lat))/math.pi)/2*k-B['y0']*256-.5
xi, yi = np.clip(px.astype(int), 0, tx*256-2), np.clip(py.astype(int), 0, ty*256-2); fx, fy = px-xi, py-yi
h = (dem[yi, xi]*(1-fx)+dem[yi, xi+1]*fx)*(1-fy)+(dem[yi+1, xi]*(1-fx)+dem[yi+1, xi+1]*fx)*fy
def blur(a, s):
    r = int(3*s)+1; g = np.exp(-.5*(np.arange(-r, r+1)/s)**2); g /= g.sum()
    for ax in (0, 1):
        q = np.pad(a, [(r, r) if i == ax else (0, 0) for i in (0, 1)], 'edge')
        a = sum(g[i]*np.take(q, range(i, i+a.shape[ax]), ax) for i in range(2*r+1))
    return a
h = blur(h, 1.5)
def binz(name, a): open(f'{OUT}/{name}.binz', 'wb').write(zlib.compress(a.tobytes(), 9))
binz('height', np.round(h*100).astype('<i2'))

# ---------- land cover raster, 4 m, uint8 ----------
LC = 4; lx, lz = int((X1-X0)//LC)+1, int((Z1-Z0)//LC)+1
CL = dict(open=0, road=1, building=2, water=3, wood=4, wetland=5, farmland=6, park=7, paved=8, pitch=9, sand=10, residential=11, industrial=12, path=13, rail=14, scrub=15, cemetery=16)
im = Image.new('L', (lx, lz), 0); d = ImageDraw.Draw(im)
P = lambda p: [((p[i]-X0)/LC, (p[i+1]-Z0)/LC) for i in range(0, len(p), 2)]
def cls(t):
    n, l, e, a = t.get('natural'), t.get('landuse'), t.get('leisure'), t.get('amenity')
    if n in ('water', 'bay') or t.get('waterway') == 'riverbank' or 'water' in t or l in ('basin', 'reservoir'): return 3
    if n == 'wood' or l == 'forest': return 4
    if n == 'wetland': return 5
    if l in ('farmland', 'meadow', 'orchard', 'vineyard', 'farmyard'): return 6
    if a in ('parking',) or t.get('highway') or t.get('area:highway') or t.get('aeroway') in ('apron', 'runway', 'taxiway'): return 8
    if e in ('pitch', 'track'): return 9
    if n in ('sand', 'beach', 'shingle', 'mud', 'bare_rock') or l in ('quarry', 'construction', 'brownfield'): return 10
    if n in ('scrub', 'heath'): return 15
    if l in ('cemetery', 'churchyard') or a == 'grave_yard': return 16
    if e in ('park', 'garden', 'golf_course', 'playground', 'dog_park', 'nature_reserve') or l in ('grass', 'recreation_ground', 'flowerbed') or n in ('grassland', 'grass'): return 7
    if l == 'residential': return 11
    if l in ('industrial', 'commercial', 'retail', 'railway'): return 12
for a in areas:
    c = cls(a['t'])
    if c is None: continue
    if 'h' in a:   # holes: draw through a mask
        m = Image.new('1', im.size); md = ImageDraw.Draw(m); md.polygon(P(a['p']), 1)
        for q in a['h']: md.polygon(P(q), 0)
        im.paste(c, mask=m)
    else: d.polygon(P(a['p']), c)
for l in lines:
    if l['t'].get('waterway') in ('river', 'stream', 'canal'): d.line(P(l['p']), 3, 1)
for r in rails:
    if r['t']['railway'] in ('rail', 'spur', 'siding', 'yard'): d.line(P(r['p']), 14, 1)
for pas in (0, 1):
    for r in roads:
        if r['car'] == pas and not r.get('tunnel') and not (r.get('bridge') and not r['car']): d.line(P(r['p']), 1 if pas else 13, max(1, round(r['w']/LC)))
for b in buildings: d.polygon(P(b['p']), 2)
binz('landcover', np.asarray(im)); open(f'{RAW}/landcover-osm.binz', 'wb').write(open(f'{OUT}/landcover.binz', 'rb').read())  # then run tools/build-woods.py

J = lambda n, o: json.dump(o, open(f'{OUT}/{n}.json', 'w'), separators=(',', ':'), ensure_ascii=False)
J('roads', roads); J('rails', rails); J('lines', lines); J('points', points); J('areas', areas); J('buildings', buildings); J('parts', parts)
J('meta', dict(lat0=LAT0, lon0=LON0, kx=KX, ky=KY, x0=X0, x1=X1, z0=Z0, z1=Z1, height=dict(nx=nx, nz=nz, step=STEP, unit=0.01, min=float(h.min()), max=float(h.max())),
     landcover=dict(nx=lx, nz=lz, step=LC, classes=CL), attribution='© OpenStreetMap contributors (ODbL); elevation: Terrain Tiles on AWS (Mapzen/Tilezen, NRCan CDEM and others); tree cover: © ESA WorldCover 2021 (CC BY 4.0), contains modified Copernicus Sentinel data'))
print(dict(roads=len(roads), rails=len(rails), lines=len(lines), points=len(points), areas=len(areas), buildings=len(buildings), parts=len(parts)), 'h', h.min(), h.max(), 'grid', nx, nz, lx, lz)
