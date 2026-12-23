import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from importlib import import_module
W = import_module('survey-write'); B = W.B
S='realtor.ca 30373826 (listing for 29 Salengro), agent exterior photos '; D='2026-10 (upload stamp and autumn leaves)'; T={'mat':'vinyl','col':'#f0efea'}
def V(c): return {'main':{'mat':'vinyl, horizontal','col':c},'trim':T}
b=[
B(672585111,1,'split-entry bungalow',src=S+'1-4, 38, 40-43; listing pin on the footprint',date=D,conf='high',facades_seen=['S','W','N','E (oblique)'],
 massing='one storey over a half-exposed basement; upper floor overhangs the basement slightly; lower garage wing at the WEST end (left from the street), set at ground level; ground falls to the east, so the basement shows most at the right',
 cladding={'main':{'mat':'vinyl, horizontal','col':'#b8ab93'},'trim':T,'basement front':{'mat':'ledge stone, mixed brown and grey','col':'#8d8172'}},
 windows='white sliders and a triple, NO grid bars; three upstairs windows on the front with charcoal shutters; three low wide basement windows in the stone; small transom over the white front door',
 roof={'form':'low-pitched gable, ridge parallel to the street, three small front gables plus a separate gabled portico; garage wing has its own lower side gable with a small front gable','col':'#4b4a49'},
 ground_floor='one wide charcoal panelled garage door (#3b3c40), white frame',
 features=['tall gabled entry portico on two white square columns, two storeys of height to its peak','low stone-edged planting bed along the front, shrubs, no front lawn tree','a young yellow-leaved tree at the front right (east) edge','driveway at the west end, worn grey asphalt/gravel look, one car wide widening beside the garage','raised grey wooden deck with stairs at the back','matching beige garden shed with white trim in the back yard','overhead service wires to the east wall'],note='29 Salengro. Roof looks charcoal from the front, brown-grey from behind.'),
B(672585250,1,'bungalow',src=S+'2, 4, 42, 43; next house EAST of 29',date=D,conf='high',facades_seen=['S (left part)','W gable'],
 cladding=V('#b3a898'),windows='white front window with grid bars',roof={'form':'side gable, ridge parallel to the street, low pitch; a small second gable behind the ridge','col':'#7a6656'},
 features=['round white vent high in the west gable','stands lower than 29'],note='Siding looks beige in sun, taupe-grey in shade. Garage side not in view.'),
B(672584851,2,'house',src=S+'1, 2, 38, 41; next house WEST of 29',date=D,conf='high',facades_seen=['E','N'],
 massing='tall two-storey block over a basement with small windows, single-storey bay at the back',
 cladding=V('#4a4745'),windows='white; back bay and patio door with grid bars; east wall has no windows apart from low basement ones',roof={'form':'hip','col':'#45434a'},
 features=['raised wooden deck with dark red-brown railing at the back','small chimney-like bump-out with its own roof on the east wall'],note='Dark charcoal-brown; reads navy in one phone photo in shade. Front not seen, so porch and garage unknown.'),
B(672585643,2,'house',src=S+'41, 38; second house west of 29, position solved from the photo',date=D,conf='medium',facades_seen=['E','N'],
 cladding=V('#85868a'),windows='white',roof={'form':'side gable','col':'#6d6259'},features=['screened garden pavilion with pale roof behind the house'],note='Partly hidden. Front not seen.'),
B(672585507,1,'bungalow',src=S+'4; across the street, camera position solved from four known corners',date=D,conf='medium',facades_seen=['W'],
 cladding=V('#dcdad6'),windows='none on the visible west wall',roof={'form':'hip, low pitch','col':'#4a4a4c'},features=['open lawn to the kerb, rising from the street, no front tree'],note='Distant and small in the picture. Only the west side wall is seen; could be its garage end.'),
B(672584439,2,'house',src='listing text for 46 Salengro (mapliv.com), pin exactly on the footprint; NO photo',date='undated',conf='medium',facades_seen=[],features=['attached double garage'],note='Text only: storeys and garage. Colour, roof and stone unknown.'),
B(1456804390,2,'house',src='listing text for 121 Salengro (plsrealestate.com), listing coordinates on the footprint; NO photo',date='built 2018, listing about 2021',conf='medium',facades_seen=[],cladding={'main':{'mat':'vinyl','col':None}},features=['attached double garage'],note='Text only: storeys, vinyl, garage. Colour unknown. Another site puts the address at (-7003,-1766), an interpolated point, not used.'),
]
street={
'basis':'OBSERVED: 5 houses, all between x -7340 and -7250. TEXT ONLY: 5 more (46, 121 placed; 40, 94, 128 not placed). Everything marked carried over comes from Evergreen Drive (KartaView 2017) and two Amiens Drive listing photos, in jonathan-park.json and src/amiens-notes.md.',
'types':{'two-storey detached':.6,'bungalow, including split-entry':.4},
'types_basis':'10 houses: two-storey 672584851, 672585643, 46, 121, 40, 94; one-storey 672585111, 672585250, 672585507, 128. Small sample, but far more bungalows than the .15 carried over from Evergreen. No semi-detached or row house seen or mentioned on this street.',
'cladding':'observed: beige, greige, charcoal-brown, mid grey, off-white, one each: neutral, no reds, yellows or blues in 5 houses. White trim, fascia and gutters on all. Strong colours are carried over from Evergreen: use sparingly here.',
'stone':'ledge stone on the front of 29; text says stone and vinyl for 40 and 94, vinyl only for 121. Suggests about half the fronts have some stone (3 of 4 with a statement), on the front only.',
'windows':'white vinyl; grid bars on 2 of 3 houses seen closely, none on 29',
'roofs':'dark or brown-grey shingle; 3 side gables, 2 low hips among 5. Low pitch on the bungalows. No chimneys.',
'garages':'attached. 29 has one wide charcoal door in a low wing at the side; 40, 46, 121, 128 have double garages by text. White doors are carried over from Evergreen.',
'porches':'29: gabled portico on two white columns. Others not seen.',
'driveways':'29: grey worn asphalt at the garage end, about 1-2 cars wide. 85: paved, by text.',
'setbacks':'from footprints, not photos: house fronts about 9-13 m behind the kerb; side gaps mostly 3-8 m',
'ground':'lots slope: 29 falls to the east and shows its basement; lawn opposite rises from the kerb',
'trees':'observed: no front lawn trees in four of the views, one young tree beside 29, shrubs at foundations; back yards open mown grass with a few young trees and a strip of shrubs, then an open field to the north. Same as Evergreen.',
'fences':'none seen in front or between the yards',
'sidewalks':'S side at the hydrant: grass runs to the kerb, no sidewalk (one photo). N/E side: mapped in OSM from Amiens Drive to about (-6994,-1751), not seen in a photo.',
'kerbs':'a kerb line shows on the S side at x about -7285; type not clear',
'poles':'OBSERVED: wooden poles with overhead wires along the street, several lines, service drops to the houses. One pole at x about -7280 (+-6), beside 29; which side of the road is not certain. Remaining poles not located.',
'streetlights':'not seen; cobra lamps on the wooden poles are carried over from Evergreen',
'markings':'not seen; assume none on a residential crescent',
'hydrant':{'x':-7285,'z':-1919,'side':'S','look':'red body, silver-white cap, tall orange-red marker rod','confidence':'medium'},
'text_only_not_placed':['40 Salengro: two-storey, stone and vinyl, attached double garage, 2012 (S side, west of 46: 672585965 or 672585765)','94 Salengro: two-storey, stone and vinyl, 2021 (S/W side, east part)','128 Salengro: bungalow, double garage, large back deck (S/W side, far end)','85 Salengro: paved drive, backs onto the trail; pin 10 m from 672584282 and near 672585171'],
'numbering':'odd on the N/E (outer) side: 29 at x -7283, 85 near -7061, 121 at (-6956,-1687). Even on the S/W (inner) side: 46 at x -7191. Rising from Amiens Drive.'}
W.save('salengro',{'seen':5,'text_only':2,'total':'50 footprints within 45 m by survey-near.py, some of them belonging to Amiens Drive, Belidor Street and Valentin Court','years':'2026-10 (one listing with exterior photos); other listing texts 2012-2026','gaps':['No KartaView within 150 m of 17 points along Salengro and at every cross street; no Mapillary lines','No house seen east of x -7250: the curve and the whole south-east leg are unseen','115 Salengro: page behind a bot check, not opened further','17, 52, 55: listings gone or unreachable, nothing recorded'],'colour_note':'colours by eye'},b,street)
