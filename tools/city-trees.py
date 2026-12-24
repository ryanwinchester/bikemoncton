#!/usr/bin/env python3
"""City of Moncton open data, layer "Trees" (credit: City of Moncton) -> public/data/citytrees.binz
Input: JSON rows [x, z, code, trunk cm, height m, -, -, space, year] in game metres (outside the repo; read from the City's public feature service).
Output (zlib): per tree uint16 x, uint16 z (quarter metres from X0, Z0), uint8 species, uint8 height in quarter metres, sorted by 256 m chunk."""
import json, sys, zlib, struct, math
from collections import Counter
X0, Z0 = -10240, -8960
SP = ['norway', 'crimson', 'sugar', 'redmaple', 'silver', 'elm', 'linden', 'birch', 'ash', 'oak', 'crab', 'young', 'aspen', 'bluespruce', 'whitespruce', 'redspruce', 'fir', 'pine', 'tamarack', 'cedar', 'yew']  # same order as src/trees/city.js
G = {'norway': 'MapNor MapHed MapTat MapSyc MapNorGlo HorEur HorCom CatNo CatWes MapMan', 'crimson': 'MapNorCri MapBlkcol LinCrim BeeCop', 'sugar': 'MapSug', 'redmaple': 'MapRed MapFr MapFrSg Amswtgum CITYTREE PrivTree GumBla Tui.Tree', 'silver': 'MapSil PlatExcl AM.Syc PlaLon EasCot WilBla WilGol PopWhi',
  'elm': 'ElmAme ElmAco ElmAmPrinc ElmChi ElmSib ElmEng ElmCam ElmAmVF Hackberry ZeSe', 'linden': 'LinLit Basswood LinGreen BeeEur BeeAme HorEurFas Ironwood KatJap HazTur GinBib GinBibAg', 'birch': 'BirWhi BirPap BirGre BirRiv BirYel AldEur AldSpe', 'ash': 'AshGre AshWhi AshEu AshBla LocHon LocBla KenCof KenCof.Esp WalBla WalEng HicSha HicBit Butternut',
  'oak': 'OakRed OakBur OakEng OakPin OakCrim OakScar OakWhi OakBla OakSwa', 'crab': 'AppCra LilJap Ser SerCumulus SerxgRH SerSpFl AshMou Apple HawEng RedEas MapAmu MapJap CheFlo CheMa ChePin CheBla CheCho CheBi CheSte BeeBlu LilCom MagSau GolTre MulWhi JapPa PeaCom ViOp AmrCo DogRed SuSh BucYel BucOhi', 'aspen': 'PopTre PopLom PopLar PopBal OakPyr',
  'bluespruce': 'SprBlu', 'whitespruce': 'SprWhi SprNor SprSerb', 'redspruce': 'SprBla HemEas', 'fir': 'FirBal FirWhi', 'pine': 'PinRed PinEas PinSco PinAus PinJac', 'tamarack': 'Larch', 'cedar': 'CedWhi CedRed', 'yew': 'YewJap PinMug'}
CODE = {c: s for s, l in G.items() for c in l.split()}
H = dict(norway=11.5, crimson=11.5, sugar=14.5, redmaple=12, silver=17, elm=19.5, linden=13, birch=10.5, ash=14, oak=13, crab=4.9, young=5.4, aspen=15.5, bluespruce=10.5, whitespruce=13.5, redspruce=15, fir=13, pine=18.5, tamarack=13, cedar=6, yew=.95)  # height of the model at scale 1
CON = {'bluespruce', 'whitespruce', 'redspruce', 'fir', 'pine', 'tamarack', 'cedar', 'yew'}
def num(v):
    try: return float(v)
    except ValueError: return 0.
out, skip, seen = [], Counter(), set()
for x, z, c, d, h, _, _, space, year in json.load(open(sys.argv[1])):
    s = CODE.get(c.strip()); x, z, d, h, yr = float(x), float(z), num(d), num(h), int(num(year))
    if not s: skip[c.strip()] += 1; continue
    k = (round(x / 1.2), round(z / 1.2))
    if k in seen: skip['double'] += 1; continue
    seen.add(k)
    if d > 150: d = 0
    if h > 28: h = 0
    by = 2.6 + .30 * d if d < 25 else 6.6 + .14 * d  # height to expect from the trunk
    if s in CON: by *= 1.05
    if h <= 0: h = by if d else 3 if yr >= 2012 else 7
    elif d >= 25 and h < by * .55: h = by * .75
    elif d and h > by * 1.6: h = by * 1.3
    if yr: h = min(h, 2.8 + .5 * max(0, 2026 - yr))  # a planting year caps the height
    h = max(1.6, h)
    if s == 'crab': h = min(h, 7)
    elif s not in CON and h < 5.2: s = 'young'
    if s == 'yew': h = 1.1
    h = min(h, H[s] * 1.28)
    out.append((math.floor(x / 256), math.floor(z / 256), x, z, SP.index(s), h))
out.sort(); b = b''.join(struct.pack('<HHBB', round((x - X0) * 4), round((z - Z0) * 4), s, min(255, round(h * 4))) for _, _, x, z, s, h in out)
open('public/data/citytrees.binz', 'wb').write(zlib.compress(b, 9))
print(len(out), 'trees', len(b), '->', len(zlib.compress(b, 9)), 'bytes; left out:', dict(skip)); print(Counter(SP[o[4]] for o in out).most_common())
