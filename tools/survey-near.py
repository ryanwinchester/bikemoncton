#!/usr/bin/env python3
"""Which building is that? Match a street photo to OSM footprints.
  survey-near.py LAT LON [BEARING [FOV]]    footprints hit by rays in a fan, nearest first (use x,z with --xz)
  survey-near.py --frame X Z DIR [FOV]      the same as image columns, left to right
  survey-near.py --street "Main Street" [--box x0,z0,x1,z1]   buildings fronting a street, in order along it
"""
import json, math, sys, os, re
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'data')
M = json.load(open(D + '/meta.json')); B = json.load(open(D + '/buildings.json')); PT = json.load(open(D + '/points.json')); R = json.load(open(D + '/roads.json'))
def area(p): return abs(sum(p[i]*p[(i+3)%len(p)]-p[(i+2)%len(p)]*p[i+1] for i in range(0, len(p), 2)))/2
def cen(p): return sum(p[::2])/(len(p)/2), sum(p[1::2])/(len(p)/2)
def inside(p, x, z):
    c = False; n = len(p)
    for i in range(0, n, 2):
        a, b, c2, d = p[i], p[i+1], p[(i+2)%n], p[(i+3)%n]
        if (b > z) != (d > z) and x < (c2-a)*(z-b)/(d-b)+a: c = not c
    return c
def segd(x, z, a, b, c, d):
    dx, dz = c-a, d-b; t = max(0, min(1, ((x-a)*dx+(z-b)*dz)/((dx*dx+dz*dz) or 1))); return math.hypot(a+dx*t-x, b+dz*t-z), t
def names(b):
    p = b['p']; x0, x1, z0, z1 = min(p[::2])-6, max(p[::2])+6, min(p[1::2])-6, max(p[1::2])+6
    return [q['t']['name'] for q in PT if x0 < q['x'] < x1 and z0 < q['z'] < z1 and q['t'].get('name') and inside(p, q['x'], q['z'])]
def desc(b):
    t = b['t']; x, z = cen(b['p']); a = ' '.join(filter(None, [t.get('addr:housenumber'), t.get('addr:street')]))
    return f"{b['id']} ({x:.0f},{z:.0f}) {area(b['p']):.0f}m2 {t.get('building')}{' L'+t['building:levels'] if 'building:levels' in t else ''} | {t.get('name','')} | {a} | {', '.join(names(b)[:5])}"
def front(b, name):
    best = (1e9, 0, 0, '')
    for r in R:
        if not r.get('name') or not re.search(name, r['name']): continue
        q = r['p']
        for i in range(0, len(q)-2, 2):
            for k in range(0, len(b['p']), 2):
                d, t = segd(b['p'][k], b['p'][k+1], *q[i:i+4])
                if d < best[0]:
                    x, z = b['p'][k], b['p'][k+1]; s = (q[i+2]-q[i])*(z-q[i+1])-(q[i+3]-q[i+1])*(x-q[i])
                    if q[i+2] < q[i]: s = -s
                    best = (d, x, z, 'S/E' if s > 0 else 'N/W')
    return best
def main():
    a = sys.argv[1:]
    if a[0] == '--street':
        name = a[1]; bx = [float(v) for v in a[a.index('--box')+1].split(',')] if '--box' in a else [-1e9, -1e9, 1e9, 1e9]
        out = []; S = [r for r in R if r.get('name') and re.search(name, r['name'])]
        X = [v for r in S for v in r['p'][::2]]; Z = [v for r in S for v in r['p'][1::2]]
        for b in B:
            x, z = cen(b['p'])
            if not (min(X)-80 < x < max(X)+80 and min(Z)-80 < z < max(Z)+80 and bx[0] <= x <= bx[2] and bx[1] <= z <= bx[3]) or area(b['p']) < 45: continue
            f = front(b, name)
            if f[0] < 45: out.append((x if max(X)-min(X) > max(Z)-min(Z) else z, f, b))
        for _, f, b in sorted(out, key=lambda o: o[0]): print(f"{f[3]} {f[0]:.0f}m", desc(b))
        print(len(out)); return
    if a[0] == '--frame':  # x z dir [fov=62]: footprints left to right with image column %, for a photo taken at x,z looking along dir
        x, z, br = map(float, a[1:4]); fov = float(a[4]) if len(a) > 4 else 62; seen = {}
        near = [b for b in B if math.hypot(cen(b['p'])[0]-x, cen(b['p'])[1]-z) < 330]; f = .5/math.tan(math.radians(fov/2))
        for c in range(0, 101, 1):
            th = math.radians(br)+math.atan((c/100-.5)/f); dx, dz = math.sin(th), -math.cos(th); best = None
            for b in near:
                p = b['p']; m = len(p)
                for k in range(0, m, 2):
                    ax, az, ex, ez = p[k]-x, p[k+1]-z, p[(k+2)%m]-p[k], p[(k+3)%m]-p[k+1]; den = dx*ez-dz*ex
                    if abs(den) < 1e-9: continue
                    t = (ax*ez-az*ex)/den; u = (ax*dz-az*dx)/den
                    if t > 0 and 0 <= u <= 1 and (best is None or t < best[0]): best = (t, b)
            if best and best[0] < 260:
                h = seen.setdefault(best[1]['id'], [best[1], c, c, best[0]]); h[2] = c; h[3] = min(h[3], best[0])
        print(f'-- {x:.0f},{z:.0f} dir {br:.0f}')
        for b, c0, c1, d in sorted(seen.values(), key=lambda h: h[1]): print(f'{c0:3d}-{c1:<3d}% {d:4.0f}m', desc(b))
        return
    if '--xz' in a: a.remove('--xz'); x, z = float(a[0]), float(a[1])
    else: x, z = (float(a[1])-M['lon0'])*M['kx'], -(float(a[0])-M['lat0'])*M['ky']
    print(f"camera x={x:.1f} z={z:.1f}")
    br = float(a[2]) if len(a) > 2 else None; fov = float(a[3]) if len(a) > 3 else (60 if br is not None else 360)
    near = [b for b in B if math.hypot(cen(b['p'])[0]-x, cen(b['p'])[1]-z) < 260]; hit = {}
    n = max(1, int(fov/2)); 
    for i in range(n+1):
        th = (br or 0)-fov/2+fov*i/n; dx, dz = math.sin(math.radians(th)), -math.cos(math.radians(th)); best = None
        for b in near:
            p = b['p']; m = len(p)
            for k in range(0, m, 2):
                ax, az, ex, ez = p[k]-x, p[k+1]-z, p[(k+2)%m]-p[k], p[(k+3)%m]-p[k+1]; den = dx*ez-dz*ex
                if abs(den) < 1e-9: continue
                t = (ax*ez-az*ex)/den; u = (ax*dz-az*dx)/den
                if t > 0 and 0 <= u <= 1 and (best is None or t < best[0]): best = (t, b)
        if best and best[0] < 200:
            h = hit.setdefault(best[1]['id'], [best[1], th, th, best[0]]); h[2] = th; h[3] = min(h[3], best[0])
    for b, t0, t1, d in hit.values(): print(f"{t0%360:4.0f}-{t1%360:<4.0f} {d:4.0f}m", desc(b))
main()
