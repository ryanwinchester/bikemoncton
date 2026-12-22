#!/usr/bin/env python3
"""Procedural tileable ground textures -> public/terrain/ground.webp, a vertical strip of 1024 px layers.
R,G = surface normal (x, z), B = brightness (mean 0.5). Layer 8 (wear): R = cracks, G = tar seams/patch edges, B = stains.
    pip install numpy scipy pillow && python3 tools/terrain-tex.py"""
import numpy as np, os, math
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image, ImageDraw
N = 1024; R = np.random.default_rng(7); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/terrain')
fx = np.fft.fftfreq(N)[:, None]*N; fy = np.fft.fftfreq(N)[None]*N; F = np.hypot(fx, fy)+1e-9
def noise(lo, hi, p=1.0):   # band-limited tileable noise, sd 1
    s = np.fft.fft2(R.standard_normal((N, N)))*np.where((F >= lo) & (F <= hi), F**-p, 0); a = np.fft.ifft2(s).real; return a/a.std()
gx, gy = np.meshgrid(np.arange(N), np.arange(N)); PTS = np.stack([gx.ravel(), gy.ravel()], 1)
def cells(n, jit=None):
    p = R.random((n, 2))*N; t = cKDTree(p, boxsize=N); d, i = t.query(PTS, k=2); return d[:, 0].reshape(N, N), d[:, 1].reshape(N, N), i[:, 0].reshape(N, N)
blur = lambda a, s: gaussian_filter(a, s, mode='wrap')
def layer(h, lum, k):   # height in px, brightness sd-ish around 0, normal strength k
    nx, ny = (np.roll(h, 1, 1)-np.roll(h, -1, 1))/2*k, (np.roll(h, 1, 0)-np.roll(h, -1, 0))/2*k; l = np.sqrt(1+nx*nx+ny*ny); lum = lum-lum.mean()
    return np.stack([nx/l*.5+.5, ny/l*.5+.5, np.clip(.5+lum, 0, 1)], -1)
out = []
# 0 asphalt (2.5 m): stones in binder
d1, d2, i = cells(52000); s = R.random(52000)[i]; e = np.clip((d2-d1)/2.2, 0, 1); d1b, d2b, ib = cells(9000); sb = R.random(9000)[ib]; big = (sb > .72)*np.clip((d2b-d1b)/2.5, 0, 1)*(d1b < 4.5)
h = e*(.5+s*.7)+big*.9; out.append(layer(blur(h, .6), (s-.5)*.26*e+(e-.8)*.13+big*(sb-.78)*1.0+noise(2, 14)*.018+noise(100, 400)*.02, .55))
# 1 concrete (2.5 m): fine broom finish and pores
b = np.fft.ifft2(np.fft.fft2(R.standard_normal((N, N)))*np.exp(-(fy/7)**2)*(np.abs(fx) > 30)*(np.abs(fx) < 260)).real; b /= b.std(); pore = np.clip(noise(120, 420)-2.0, 0, 1)
out.append(layer(b*.25-pore*1.2, b*.018+noise(1, 12)*.035+noise(12, 90, .6)*.022-pore*.22, .5))
def strokes(n, l0, l1, w, spread, base):
    S = 2; im = Image.new('F', (N*S, N*S), base); dr = ImageDraw.Draw(im); th0 = noise(1, 5)*spread
    for k in range(n):
        x, y = R.random(2)*N; l = R.uniform(l0, l1); a = R.normal()*1.3+th0[int(y), int(x)]; v = (k/n)*.55+R.random()*.45; dx, dy = math.cos(a)*l, math.sin(a)*l
        for ox in (0, N, -N):
            for oy in (0, N, -N):
                X, Y = x+ox, y+oy
                if -l1 < X < N+l1 and -l1 < Y < N+l1: dr.line([(X*S, Y*S), ((X+dx)*S, (Y+dy)*S)], fill=v, width=max(1, round(w*S*R.uniform(.7, 1.3))))
    return np.asarray(im.resize((N, N), Image.BOX))
# 2 lawn (2.2 m)
g = strokes(70000, 8, 22, 1.6, 1.2, 0); cl = noise(6, 60, .8); out.append(layer(blur(g, .5)*2.2+cl*.25, (g-.5)*.62+cl*.05+noise(1, 6)*.04, .8))
# 3 rough grass (3 m)
g = strokes(26000, 24, 70, 2.0, 1.6, 0); cl = noise(3, 30, .8); out.append(layer(blur(g, .6)*3+cl*.8, (g-.5)*.72+cl*.08, .7))
# 4 forest floor (3 m): litter
im = Image.new('F', (N, N), .3); dr = ImageDraw.Draw(im)
for k in range(15000):
    x, y = R.random(2)*N; a = R.random()*7; l, w = R.uniform(5, 15), R.uniform(2, 6); v = .2+.35*k/15000+R.random()*.5; c, s_ = math.cos(a), math.sin(a)
    for ox in (0, N, -N):
        for oy in (0, N, -N):
            X, Y = x+ox, y+oy
            if -16 < X < N+16 and -16 < Y < N+16: dr.polygon([(X+c*l, Y+s_*l), (X-s_*w, Y+c*w), (X-c*l, Y-s_*l), (X+s_*w, Y-c*w)], fill=v)
g = np.asarray(im); out.append(layer(blur(g, .7)*2.5+noise(2, 20)*.8, (g-.5)*.6+noise(2, 20)*.06, .8))
# 5 bare earth / silt (3 m)
a = noise(2, 300, 1.35); r_ = noise(3, 60, 1.0); out.append(layer(a*3+np.abs(r_)*1.2, a*.07+np.minimum(np.abs(r_), 1)*.05+noise(80, 400)*.02, .7))
# 6 gravel (2 m)
d1, d2, i = cells(16000); s = R.random(16000)[i]; e = np.clip((d2-d1)/4, 0, 1); out.append(layer(blur(e**.6*(2+s*2.5), .7), (s-.5)*.45*e+(e-.7)*.36, .8))
# 7 pavers (1.6 m): running bond 20 x 10 cm
u, v = gx/N*8, gy/N*16; row = np.floor(v).astype(int); uu = (u+.5*(row % 2)) % 8; fu, fv = uu % 1, v % 1; dj = np.minimum(np.minimum(fu, 1-fu)*128, np.minimum(fv, 1-fv)*64); e = np.clip((dj-1.2)/3, 0, 1); t = R.random((16, 8))[row, np.floor(uu).astype(int)]
out.append(layer(e*2.2+noise(60, 300)*.12, (t-.5)*.24+(e-1)*.3+noise(60, 300)*.03+noise(1, 8)*.02, .8))
# 8 wear (14 m)
def lines(n, steps, w, wander, S=2):
    im = Image.new('L', (N*S, N*S), 0); dr = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = R.random(2)*N; a = R.random()*7
        for k in range(int(R.uniform(.4, 1)*steps)):
            a += R.normal()*wander; X, Y = x+math.cos(a)*5, y+math.sin(a)*5
            for ox in (0, N, -N):
                for oy in (0, N, -N): dr.line([((x+ox)*S, (y+oy)*S), ((X+ox)*S, (Y+oy)*S)], fill=255, width=w)
            x, y = X % N, Y % N
    return np.asarray(im.resize((N, N), Image.BOX))/255
cr = lines(26, 80, 2, .32); d1, d2, i = cells(2600); al = np.clip(1.4-(d2-d1), 0, 1)*(np.clip((noise(1, 5)-1.25)*3, 0, 1)); seam = lines(7, 150, 7, .06)*(noise(20, 100) > -1.5); st = np.clip(noise(2, 40, 1.1)-1.1, 0, 1.6)/1.6
out.append(np.stack([np.clip(cr+al*.8, 0, 1), np.clip(seam, 0, 1), np.clip(st, 0, 1)], -1))
a = (np.concatenate(out)*255).clip(0, 255).round().astype(np.uint8); Image.fromarray(a).save(f'{OUT}/ground.webp', quality=80, method=6); Image.fromarray(np.concatenate([o[:512, :512] for o in out[:9]], 1)[..., :] .__mul__(255).astype(np.uint8)).save('/tmp/tex.png'); print(os.path.getsize(f'{OUT}/ground.webp')//1024, 'KB', [round(float(o[..., 2].std()), 3) for o in out])
