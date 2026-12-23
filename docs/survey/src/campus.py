import importlib.util, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tools', 'survey-write.py')
s = importlib.util.spec_from_file_location('sw', p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); B, save = m.B, m.save

# short names of the sources
AER1 = 'umoncton.ca aerial umcm.jpg (from SW, 3000 px)'
AER2 = 'umoncton.ca aerial Campus-Moncton.jpg (from S)'
MAP = 'Mapillary bendauphinee along Université Avenue, evening light'
TOUR = 'YouTube nQCmEGVzkRs campus drive tour'
KV = 'KartaView 1524305, 1563061, 1563257, 1563265, 1563273, 1929249, 1929269'
COM = 'Wikimedia Commons, Université de Moncton (2018 set)'
SLIDE = 'YouTube sdhDzZpS58U photo tour'
FILM = 'YouTube BGZMUCZJ02o official drone film'
DR = 'YouTube B6kMyL2a9T0 drone b-roll'
def mat(a, c): return {'mat': a, 'col': c}
BUFF = '#c9ac7c'; PALE = '#d3bf98'; CREAM = '#dccfae'; BROWN = '#7c5a49'; CEPSB = '#6f5a4e'; PANEL = '#b9b6ae'; DARK = '#23262a'; NAVY = '#262b38'
A = []

# ------------------------------------------------------------------ Université Avenue front, NW to SE
A.append(B(97340383, 1, 'arena', src=f'stadiumjourney.com (front); {SLIDE} 55 s (N side); {AER1} (S side); {TOUR}', date='2025-03 / 2017-05 / 2025-04', conf='high',
  front='W-NW (299 deg), short side, towards Morton Avenue across a lawn and a one-way drive', height_m=11.5,
  facades_seen=['W front', 'N long side', 'S long side (part)'],
  massing='plain low box 8 m high all round; the ice hall behind it stands 3.5 m higher, set back about 6 m from the W front and nearly flush on the long sides',
  cladding={'main': mat('precast', '#c3bfb3'), 'hall': mat('ribbed metal', '#2f3a35'), 'entrance': mat('rough stone', '#6b4f3f'), 'north_fields': mat('ribbed metal', '#2b302f'), 'trim': mat('metal', DARK)},
  windows='none anywhere',
  roof={'form': 'flat, two levels, dark edge', 'col': '#8b8984', 'plant': 'a row of 8 small round white ventilators behind the W parapet'},
  ground_floor='W front, 44 m: grey panels two rows high (joint at mid height, panel about 3.7 m wide), 5 panels left and 4 to 5 right of a recessed centre 12 m wide of brown rough stone. In it 3 separate double doors, blue with a white eagle poster on each leaf, and a thin white canopy of three shallow waves right above the doors. Dark metal band above the stone at roof height.',
  sides='N side (29 deg, 78 m): precast panels interrupted by two recessed dark ribbed fields, each about 18 m wide and full wall height, at 0.15-0.38 and 0.50-0.72 from the E end; the dark ribbed hall runs unbroken above. S side: white panels, one large garage door and one man door in the E third, lower flat annex in front.',
  signs=[{'text': 'ARÉNA J.-LOUIS-LÉVESQUE', 'where': 'on the brown stone above the canopy, one line, about 9 m wide', 'col': '#cfd3d4'}],
  features=['two 9 m blue spruces against the W front, one each side of the entrance at 0.27 and 0.88', 'two black lamp posts beside the entrance', 'low hedge pieces', 'car parks N and E of it, twin-head lamps with yellow concrete feet'],
  recognise=['wave canopy, the same motif as the Arts building', 'two-tone box: light concrete below, dark green-black hall above', 'brown stone entrance']))

A.append(B(98652325, 1, 'laboratory', src=f'{MAP}; {TOUR} 0-44 s; {DR} 2-8 s; {AER1}; stadiumjourney.com', date='2014-05 / 2025-04 / about 2022', conf='high',
  real_name="Pavillon des sciences de l'environnement (Environment Canada laboratory), 443 avenue de l'Université", front='W-SW (252 deg) towards the Morton/Université corner', height_m=6,
  facades_seen=['W front', 'S end', 'E side (aerial)', 'roof'],
  massing='long one-storey box 6 m high; in front of its middle a glazed hall about 30 m long, 4.5 m high; office block at the S end, slightly forward of the main box; blue metal box with a barrel roof on the E side',
  cladding={'main': mat('brick', '#c8a878'), 'bands': mat('brick', '#5d4334'), 'hall': mat('dark glass', '#1f2628'), 'mullions': mat('metal', '#b0283a'), 'masts': mat('metal', '#e8d29a'), 'rear_box': mat('metal', '#2f62b5'), 'trim': mat('metal', '#d8d5cc')},
  bands='5 thin dark brown brick lines round the walls, in two groups (sill height and above the windows), a row of small dark brown squares about 4 m apart under the roof edge',
  windows='square blue-black windows 1.3 m in blue frames: 8 in the N part of the W front, 7 in the S block (W side), 3 on the S end; glazed hall with a red grid of about 1.2 x 1.2 m',
  roof={'form': 'flat, dark red-brown', 'col': '#5a4038', 'plant': 'over the middle a yellow barrel-vaulted lantern about 8 m wide with an arched window with red bars facing W, flanked by a low blue-grey vault; two pairs of tall galvanised fan stacks at the N end; two smaller yellow vault ends to the E'},
  ground_floor='white double door with number 443 in the glazed hall at 0.65 from the N; concrete apron; paved loop drive in front round an oval lawn',
  signs=[{'text': "SCIENCES DE L'ENVIRONNEMENT", 'where': 'on the S block W side, high, small letters', 'col': '#3a2e28'}, {'text': 'Environnement Canada / Environment Canada / Canada', 'where': 'grey board 3 x 2.4 m on two posts, on the lawn S-W of the drive mouth', 'col': '#f2f2f2', 'board': '#4b5358'}],
  features=['row of 11 cream steel masts 7.5 m tall standing 2 m in front of the glazed hall, about 3 m apart, each with two raking struts that hold the edge of the flat roof: the zigzag silhouette is what one remembers', 'white satellite dish 5 m across on concrete feet on the lawn beside the S end', 'entrance sign and 5 flags in front, see grounds'],
  recognise=['masts and struts', 'yellow arched lantern', 'white dish'], note='The map has no name for it.'))

A.append(B(97339981, 3, 'university', src=f'{MAP} (S side); umoncton.ca remi.jpg and daniel_aucoin.jpg (front); {SLIDE} 35 s; {AER1}; {FILM} 16 s (roof)', date='2014-05 / 2017-05 / undated', conf='high',
  front='NE (52 deg): the auditorium drum on the allée des Arts roundabout', height_m=11.5,
  facades_seen=['front', 'S and SW sides along the avenue', 'E wing end', 'W wing', 'roof'],
  massing='four straight wings in an X, 3 storeys (2 visible from the forecourt because the ground is higher there), joined by a curved middle; between the two N wings stands a half-drum of 5 flat facets, 7 m each and about 13 m high, 1.5 m above the wings, raised on columns with the entrance set back below',
  cladding={'main': mat('brick', '#cdb68c'), 'piers': mat('brick', '#cdb68c'), 'spandrels': mat('ribbed panel', '#a79873'), 'drum': mat('brick', '#cfb68a'), 'columns': mat('concrete', '#6d685f'), 'trim': mat('metal', '#3c4044')},
  windows='a projecting brick pier 0.35 m wide and 0.4 m deep every 1.6 m from the ground to the roof slab, on every long side; in every gap on every floor one white-framed window 1.2 x 1.5 m whose lowest quarter is a separate pane, ribbed beige-green panel under it. No bare wall between piers.',
  roof={'form': 'flat slab with a thin dark edge 0.4 m high standing out 0.8 m all round', 'col': '#8f8078', 'plant': 'many small white fans, long white air units on all wings, two tall round stacks near the drum'},
  ground_floor='drum: soffit 4.5 m above the forecourt, pairs of slim dark columns at each facet joint running up the brick as dark vertical strips; 3 to 4 yellow-nosed steps to a glazed wall with 4 white double doors, number 60 above; ramp with a blue-grey rail on the W side',
  sides='wing ends are blank brick 16 to 20 m wide: S wing end (164 deg, close to the avenue) has a white garage door 3 x 4 m left of the middle and one vertical strip of 3 windows with a door below near the right edge; E wing end has 4 small single windows one above the other and a white double door',
  signs=[{'text': 'REMI-ROSSIGNOL', 'where': 'centre facet of the drum, bottom, about 5 m wide', 'col': '#3b2f2a'}, {'text': 'PAVILLON RÉMI-ROSSIGNOL', 'where': 'blank W end of the wing by the avenue, low', 'col': '#4a3b33'}],
  features=['forecourt of red and grey pavers, half round, radiating pattern', '4 slim steel light columns 4.5 m tall with a lit slot', 'blue-grey slatted benches along the edge, long bicycle rack in front of the left wing', 'round raised flower bed', 'lawn with large birches, maples and purple maples between it and the avenue'],
  recognise=['blank half-drum on stilts with the name', 'endless rhythm of brick piers']))

A.append(B(98653978, 2, 'industrial', src=f'{MAP}; {AER1} and its close crop; {TOUR} 74-94 s; {KV} (tower seen from the south entrance)', date='2014-05 / 2025-04', conf='high',
  real_name="La Chaudière, the campus heating plant, 425 avenue de l'Université", front='SW, 12 m from the avenue sidewalk', height_m=10,
  facades_seen=['W', 'SW', 'S', 'roof'],
  massing='sculptural cluster of three blank brick blocks 9 to 10 m high with sharp corners set at angles to each other, separated by full-height glazed slots 1 m wide; low garage part 4 m high on the N side; behind the middle one square slab CHIMNEY 27 m high, about 3.7 m wide and 2.5 m deep, at about (-780,-1922)',
  cladding={'main': mat('brick', '#dccfae'), 'chimney': mat('smooth concrete', '#ddcfb0'), 'slots': mat('glass', '#4d4a42'), 'trim': mat('metal', '#3d3f42')},
  windows='only the slots, and one group of 5 narrow vertical slits 0.25 x 2.2 m in the upper half of the middle block, 1 m apart',
  roof={'form': 'flat, dark thin edge, five white ventilators', 'col': '#7d7169'},
  ground_floor='blank to the avenue; garage doors, yellow kerb stones and silver pipes on the N yard',
  signs=[{'text': 'number 425', 'where': 'N wall by the yard'}, {'text': 'university emblem: three slanted bars, yellow above, blue below, no words', 'where': 'top of the chimney, W face, 3 m wide and 5 m high', 'col': '#e0a92e / #23418f'}],
  features=['the chimney has a vertical groove down the middle and four thin metal flues on top', 'one-way loop drive round it with two mouths on the avenue and red no-entry signs', 'purple maple and crab apple in front'],
  recognise=['the campus tower: seen from both ends of Université Avenue'], note='Any other tower on the campus skyline seen up the avenue is this chimney.'))

A.append(B(97340380, 3, 'library', src=f'{MAP} (4 views); {AER1}; {AER2}; {DR} 82-91 s (NW end)', date='2014-05 / undated / about 2022', conf='high',
  front='SW (215 deg) to the slope and the avenue; the entrance is at the SE end by the car park', height_m=11.5,
  facades_seen=['SW', 'NW end', 'SE wing', 'roof'],
  massing='one long flat-roofed box in three parts: NW extension of brown brick (50 m of the SW side, stands 5 m further out), original building in the middle (35 m), brown brick entrance wing at the SE end, set back 15 m and one storey lower in part',
  cladding={'extension': mat('brick', '#8a5f4c'), 'middle': mat('brick', '#dcc594'), 'strips': mat('dark glass', '#3b3a38'), 'fascia': mat('metal', '#75655c'), 'se_wing': mat('brick', '#7a5545')},
  windows='middle part: 7 full-height dark glazed strips 1.2 m wide, 5 m apart, from the ground to the fascia, the cream brick between them blank. Extension: small square dark windows 1.1 m, SW side bottom row 6 + 5, middle row 5 + 3 and a wide ribbon, top row 3 + 3 + 4 narrower ones under the roof; at the corner next to the middle part a big 5-light window 6 x 2.6 m on the middle floor. NW end (42 m): three rows of 4 to 5 small squares in two groups with a blank middle.',
  roof={'form': 'flat; over the middle part a brown metal fascia 1 m high that stands out about 1.5 m like a lid', 'col': '#86797a', 'plant': 'three brown boxes 4 x 4 x 2.5 m, one per part', 'ridge': 'a low gable ridge runs across the extension above the recess'},
  ground_floor='extension: at 0.45 to 0.60 of its SW side a recess three storeys high with balconies, dark inside, crowned by a small brick gable; SE wing: entrance in the shade under an overhang facing SW, broad path with handrails from the car park, number 415',
  signs=[{'text': 'BIBLIOTHÈQUE CHAMPLAIN', 'where': 'cream brick at the SE end of the middle part, 2 m above the ground, small', 'col': '#4a3a33'}],
  features=['sits on top of a grass slope 5 m above the avenue', 'four curved stone benches in the slope, see grounds'],
  recognise=['seven dark strips in a cream wall under a brown lid', 'brown brick block with the little gable to its left']))

A.append(B(98653983, 3, 'university', src=f'{MAP} (4 views); umoncton.ca photo_faculte.jpg and faculte2; {AER2}; YouTube _tJVs7UwcC0', date='2014-05 / undated', conf='high',
  real_name='Pavillon Adrien-J.-Cormier (Faculty of Law), 409', front='SW (215 deg) onto the library car park', height_m=13,
  facades_seen=['SW', 'S court', 'SE', 'NE side', 'roof'],
  massing='left (NW) wing 37 m long, 2 storeys, 9 m, with a third storey set back 5 m behind it; glazed entrance corner; right (SE) wing 15 m wide, 3 storeys, 13 m, standing a little forward',
  cladding={'base': mat('brick', '#8a5b46'), 'upper': mat('brick', '#dbc295'), 'lines': mat('brick', '#6d4436'), 'red': mat('metal panel', '#b4513a'), 'glass': mat('tinted glass', '#8f7fa6'), 'trim': mat('metal', '#d9c08f')},
  bands='brown brick up to the first-floor sill, cream above; in the brown two cream stripes, in the cream dark brown lines every 0.9 m; cream cornice 0.6 m',
  windows='left wing: upper floor one continuous red-framed window band 3 m high in 4 bays of 7.5 m between piers, ground floor pairs of small square windows; setback storey: red-framed ribbon and one big red bay; right wing: 3 columns, square windows 1.8 m left and right, middle column a red metal bay 5 m wide through all floors with glass at the top and a louvre',
  roof={'form': 'flat, grey', 'col': '#77797a', 'plant': 'two red-violet glazed PYRAMID skylights 6 m square and 2.5 m high in line behind the entrance'},
  ground_floor='far left two ROUND red louvres 2.6 m across side by side, then a recessed grey door, then blank brown brick with bushes; entrance corner: glass front 7 m wide and 9 m high in red frames, two white double doors, in front of it a dark red steel pergola on 4 posts; ramp wall with a long stone cap; planted bed',
  sides='NE side to the ring road: cream brick with thin red-brown lines, two projecting orange-red metal boxes with glass 6 m wide and two storeys high, small square windows between, second entrance in the inner corner',
  signs=[{'text': 'ADRIEN-J.-CORMIER', 'where': 'SW: brown brick left of the entrance, 409 under it; NE: left of the red box, about 5 m wide', 'col': '#d8c49a (SW) / #3f2c26 (NE)'}],
  features=['on every pier of the left wing a black steel bracket with a lamp under the cornice', 'forecourt of grey and red pavers with dark red lamp posts with globe lamps on brick plinths, stone benches, picnic table', 'purple maples, blue sign post'],
  recognise=['two round red louvres', 'pyramid skylights', 'purple-tinted glass in red frames']))

A.append(B(98653971, 1, 'museum', src=f'Wikimedia Commons GALRC PavillonCC2.jpg; {MAP} (3 views); {AER2}', date='2015-09 / 2014-05', conf='high',
  real_name='Pavillon Clément-Cormier: Musée acadien and Galerie d’art Louise-et-Reuben-Cohen, 405', front='SW (223 deg), 13 m from the avenue', height_m=6.8,
  facades_seen=['SW', 'NW', 'recess', 'SE corner', 'roof'],
  massing='one very high windowless storey; left (NW) block 28 m, right (SE) block 20 m stands 9 m further out to the avenue; the NE side steps back in four teeth of 10 m',
  cladding={'main': mat('exposed aggregate precast', '#c4bdb0'), 'recess': mat('dark glass', '#2a2f31'), 'walls': mat('board-marked concrete', '#aaa598'), 'trim': mat('metal', '#383d45')},
  windows='none, only the band under the overhang; one small round vent high on each NE tooth',
  roof={'form': 'flat, grey-white, thin dark edge 0.35 m', 'col': '#a9a7ab'},
  ground_floor='SW side, right half of the left block: the wall is cut away below 2.6 m over 14 m, dark glass set back 3 m, doors in the inner corner next to the right block. In front a terrace behind a raw concrete planter wall 1.2 m high and 22 m long, a second shorter one at right angles, steps with a brown rail between them, brick path to the sidewalk.',
  signs=[{'text': "GALERIE D'ART", 'where': 'left block, top left, letters 0.45 m', 'col': '#4a4d50'}, {'text': 'MUSÉE ACADIEN', 'where': 'same line, right of it', 'col': '#4a4d50'}, {'text': '405', 'where': 'free-standing concrete slab at the steps', 'col': '#4a4d50'}],
  features=['vertical panel joints every 5 m', 'climbing vine left of the opening', 'planters full of flowers and round pines', 'one multi-stem birch in front of the right block', 'purple and silver maples and tall spruces S of it'],
  recognise=['blind concrete box with small spaced letters', 'long concrete flower box']))

A.append(B(98655905, 11, 'residence', src=f'{MAP} (front, ground to 8th floor); Commons UMoncton - wide.jpg (S side), 2018 sign photos; {TOUR} 122-136 s; {KV} from the highway; storeys and 41 m from Wikipedia (Maison Lafrance, opened 1962)', date='2014-05 / 2007 / 2018-01 / 2025-04', conf='high',
  real_name='Résidence Lafrance, 59 rue Clément-Cormier. THIS is the tall tower of the campus, not Lefebvre.', front='SW (227 deg) to the curve of Université Avenue, 45 m back', height_m=41,
  facades_seen=['SW front', 'NW end', 'SE end'],
  massing='slab 33 x 20 m, 11 equal storeys: a body 23 m long between two end blocks 5 m wide that stand 2 m further out on both long sides; lift house on the roof 15 x 6 m, 3.5 m high, over the right half of the front',
  cladding={'main': mat('brick', '#cbb083'), 'dark': mat('brick', '#3a3734'), 'piers': mat('smooth', '#d8c496'), 'panels': mat('panel', '#b9a57d'), 'lift_house': mat('ribbed metal', '#c9c9ba'), 'trim': mat('metal', '#4a4640')},
  windows='SW front, left to right: blank buff block 5 m; dark brick strip 1.2 m; 4 columns of windows; dark strip 2.6 m; 2 columns; dark strip 2.6 m; 4 columns; dark strip 1.2 m; blank buff block 5 m. Columns 1.6 m wide with thin buff piers between; each window 1.2 x 1.5 m, upper half pale (blind), lower half dark, beige panel below. All 11 floors identical, dark strips run unbroken from ground to roof. NW and SE ends (15 m): 3 + 3 columns of smaller windows with a dark strip between, light piers at both edges.',
  roof={'form': 'flat with a thin dark edge standing out 0.4 m', 'col': '#8b8984', 'plant': 'lift house, buff brick at its right end'},
  ground_floor='entrance under the 2-column strip: black stone surround 7 m wide and 5 m high, white shallow-arched canopy on two white posts, glazed doors, number 59',
  signs=[{'text': 'LAFRANCE', 'where': 'black band above the canopy, 3.5 m wide', 'col': '#f0f0ec'}],
  features=['bench, bicycle rack and a blue sign post at the door', 'car park behind and S of it', 'pale weather stains down the blank blocks', 'rows of Lombardy poplars behind'],
  recognise=['dark vertical stripes on a buff tower', 'stands alone on the lawn at the entrance sign']))

# ------------------------------------------------------------------ ring: Arts, CTSS, Ingénierie, Bouchard, Cadieux
A.append(B(1414533, 3, 'university', src=f'umoncton.ca arts.jpg (front); YouTube XzzdN-BTFt8 0-4 s (from W, high) and 4 s (S part); {TOUR} 780-800 s; {AER1}; {DR} 82-91 s', date='undated / about 2021 / 2025-04', conf='high',
  real_name='Pavillon des Arts (N part) and Pavillon des Beaux-Arts (S part), 55 avenue Antonine-Maillet', front='W-SW (254 deg): the court between the two W-facing blocks, z -2060 to -2038', height_m=11,
  facades_seen=['W front', 'NW corner', 'S part from SW and N', 'roof'],
  massing='(1) N block 44 x 22 m, two high storeys over a recessed dark basement; (2) dark glazed link set back 13 m, 22 m wide, two storeys, with the canopy; (3) small S block 14 m wide, same dress as the N block, stands as far out as (1); (4) Beaux-Arts: a skewed buff-brick block 45 x 30 m, 3 storeys, turned about 45 degrees, polygonal corners',
  cladding={'n_block': mat('precast panel', '#e2d9c2'), 'slots': mat('dark glass', '#25282c'), 'link': mat('metal and glass', NAVY), 'canopy': mat('smooth white concrete', '#ecebe5'), 'basement': mat('concrete', '#4a4a4a'), 'beaux_arts': mat('brick', '#c9ab7a'), 'trim': mat('metal', '#20242b')},
  windows='N block W side: 14 cream panels 2.2 m wide, full height of two storeys, folded slightly outwards, with a dark window strip 0.9 m between each two; same on the N side. Link: two rows of dark glass, 5 bays of 4.4 m each with 4 lights, navy panel between the floors. Beaux-Arts: ribbon windows on three floors, 3 lights each, blank brick corners.',
  roof={'form': 'flat, very dark, dark edge band 0.8 m', 'col': '#4a4038', 'plant': 'long row of low units along the N block; on Beaux-Arts a glazed barrel/ridge skylight 16 m long in a raised frame, light grey bars'},
  ground_floor='WAVE CANOPY: a white concrete slab only 0.15 m thick bent into 5 shallow arches of 4.4 m, 3.6 m above the terrace along the whole link, projecting 2.5 m; over the entrance at its N end two larger shells side by side, 5 m wide, project 6 m; all on round black posts 0.12 m thick at every valley. Below: dark glazed doors, broad flight of 6 steps with yellow edges between white cheek walls, S of it a low wall of grey textured stone 9 m long, white bench block.',
  signs=[{'text': 'ARTS', 'where': 'vertical, one letter above the other, on a black panel at the N corner of the N block, facing the roundabout, letters 0.8 m', 'col': '#f0efe8'}, {'text': 'ARTS', 'where': 'Beaux-Arts, buff brick beside the S entrance', 'col': '#4a4f55'}],
  features=['deep lawn in front, sloping to the allée des Arts, with tall spruces and pines hiding half of the N block', 'dry-stone retaining wall and disabled parking W of the N block', 'low glazed corridor from the NW corner to the CTSS'],
  recognise=['the wavy white canopy: the building everybody draws', 'cream piano-key panels with dark slots', 'vertical ARTS']))

A.append(B(341450739, 3, 'university', src=f'umoncton.ca ctss.jpg; {SLIDE} 17 s; {TOUR} 788-804 s; {AER1}; aanb.org', date='undated / 2017-05 / 2025-04', conf='high',
  real_name='Centre des technologies et des sciences de la santé (Architects Four), 53', front='N-NW (344 deg) to a paved plaza towards avenue Antonine-Maillet', height_m=13,
  facades_seen=['N front', 'S side', 'W end'],
  massing='rectangular block 40 x 26 m, 3 storeys, white plant storey 18 x 10 x 3 m on the roof; low glazed corridors to Arts (SE) and Bouchard (E), a bridge at first-floor level to the engineering pavilion (W)',
  cladding={'main': mat('brick', '#cba870'), 'fields': mat('corrugated metal, horizontal', '#b7bbbd'), 'band': mat('metal', '#e6e8e6'), 'trim': mat('metal', '#d5d6d2')},
  windows='S side: first and second floors each one continuous ribbon 1.5 m high of blue-grey glass from end to end; wall above and below alternates brick / corrugated metal / brick in three fields of 12 m; ground floor a few squares 1.6 x 0.9 m. W end the same with one metal field at the S corner.',
  roof={'form': 'flat, light', 'col': '#c9c5bf', 'plant': 'white plant storey with two round stacks'},
  ground_floor='S side: tall white garage door 3.2 x 4.5 m near the W end, then grey doors. N front: two-storey glass lobby at the corner with white mullions, above it a white metal band, and a white CANOPY 15 m long that floats out over the plaza at first-floor height, tapering, carried by three pairs of black steel columns with cross pieces',
  signs=[{'text': 'CENTRE DES TECHNOLOGIES ET DES SCIENCES DE LA SANTÉ', 'where': 'buff brick right of the entrance, two small lines', 'col': '#6b5a3f'}],
  features=['plaza of large grey cobbles, white light columns, young magnolias'], recognise=['long white cantilever', 'brick and corrugated metal chequer']))

A.append(B(98653973, 2, 'university', src=f'YouTube sXubtNqtL50 0-4 s; umoncton.ca UMoncton-Ingenierie-25-ans-2026.png; Commons Ingénierie1/2; {AER1}; {TOUR} 756 s; {DR} 96 s', date='about 2021 / 2026 / 2007-05', conf='high',
  front='W-SW (about 250 deg): glazed arch between two white blocks', height_m=8.5,
  facades_seen=['W front', 'S side', 'roof'],
  massing='five or six flat-roofed white boxes 8 to 9 m high on both sides of one straight glazed street that runs W-E (bearing 74 deg) through the whole building, 60 m long',
  cladding={'main': mat('metal panel', '#dfe1e2'), 'band': mat('metal', '#2f7fb5'), 'vault': mat('glass in blue frames', '#2b63b8'), 'trim': mat('metal', '#eceeee')},
  windows='dark blue glass: ground floor long ribbon 1.3 m high, first floor ribbons of 3 to 10 lights; rounded white corners; blue band 0.5 m between the floors all round',
  roof={'form': 'flat dark roofs with a white edge; BLUE BARREL VAULT 7 m wide, crown 13 m above ground, W part clear glass in a blue grid, E part higher and closed blue ribbed metal', 'col': '#4c4440', 'plant': 'one unit with 7 round fans, lattice antenna'},
  ground_floor='W entrance: glass wall 7 m wide and 11 m high ending in a half round fan of polygonal panes (a big octagon in the middle), with a stepped pair of square blue tubes that climbs across it like a stair; doors below',
  signs=[{'text': "FACULTÉ D'INGÉNIERIE", 'where': 'white wall left of the glass, first-floor height, small', 'col': '#33383d'}],
  features=['spruces, birches and blooming shrubs all round, rarely seen as a whole'], recognise=['blue glass barrel roof', 'spider-web arch window']))

A.append(B(9366298, 1, 'university', src=f'umoncton.ca jacqueline_bouchard_0.jpg; YouTube CkwEzeAtV3c 0-4 s; {AER1}; {KV} 1524305/174-176, 1929249/159', date='undated / about 2021 / 2019-06', conf='high',
  real_name='Pavillon Jacqueline-Bouchard, 51', front='N-NW (344 deg) to avenue Antonine-Maillet, behind a lawn with big trees', height_m=6.5,
  facades_seen=['N', 'W end (aerial)', 'E part'],
  massing='long low building 85 m, one storey over a half-sunk basement, in shallow steps; second, lower wing with saw-tooth strips of roof at the E end',
  cladding={'main': mat('brick', '#cba877'), 'bands': mat('precast', '#8f887d'), 'basement': mat('dark glass', '#2a2c2d'), 'trim': mat('metal', '#c9c6bd')},
  bands='rough concrete bands 0.7 m at floor level and under the roof',
  windows='between the bands blank brick panels 5 m wide alternate with dark full-height windows 2 m wide; basement a continuous dark window strip 1 m high with short concrete piers every 5 m',
  roof={'form': 'flat, light grey; E wing with dark sloping strips between light ones', 'col': '#b3aca4'},
  ground_floor='entrance at 0.45 from the W: recess 3 m wide, dark frames, number 51, path from the street',
  signs=[{'text': 'JACQUELINE-BOUCHARD', 'where': 'brick panel left of the entrance (seen from the street), 4 m wide', 'col': '#3f3a35'}],
  features=['black steel sculpture on the lawn near the W end, about 2.5 m high (shape not legible)', 'large linden and birches'], recognise=['low brick panels floating on a strip of shadow']))

A.append(B(98652747, 3, 'university', src=f'{COM} 39893323624; YouTube cVkdYEKf06I 0-4 s; umoncton.ca admin.jpg; {KV} 1524305/189, 1563273/82-87; {TOUR} 612-620, 917 s', date='2018-01 / about 2021 / 2019-06 / 2025-04', conf='high',
  real_name='Pavillon Jean-Cadieux, 41', front='NE: the inner corner at about (-574,-2083), towards the bend of avenue Antonine-Maillet', height_m=11,
  facades_seen=['NE court', 'N end', 'W side', 'SW corner', 'roof'],
  massing='three boxes about 22 x 22 m stepping up the hill from N to S, each a little higher than the last and shifted; the southern one is 49 m long (E-W) and carries a dark plant storey with sloping sides, 26 x 13 m, 4 m high',
  cladding={'panels': mat('pebble-dash panel', '#bdbbb4'), 'fins': mat('smooth', '#ece9e0'), 'slots': mat('dark glass', '#22262b'), 'band': mat('brick', '#c3a06c'), 'base': mat('ribbed concrete', '#8c8880'), 'penthouse': mat('ribbed metal', '#3a2f2a'), 'trim': mat('metal', '#33302d')},
  bands='buff brick 1 m under the roof and 1.5 m below the panels; the panel zone is 5.5 m high',
  windows='grey panels 2.1 m wide alternate with full-height dark slots 0.9 m; a white fin 0.15 m wide on the left edge of each slot. N wall of the S box: 8 panels and 7 slots; E side of the middle box 8 and 7; N box 7 and 6 per side. In the S box the base is ribbed raw concrete with a long dark ribbon just under the brick band.',
  roof={'form': 'flat, thin dark edge', 'col': '#6f6660'},
  ground_floor='main entrance in the dark glazed joint, 5 m wide and full height, between the S box and the middle box, number 41, reached by three short flights of yellow-edged steps with white tube rails; second door in the middle of the N box N side under a black box canopy',
  signs=[{'text': 'JEAN-CADIEUX', 'where': 'brick band of the S box, right end, next to the entrance', 'col': '#2d2a28'}, {'text': 'JEAN-CADIEUX', 'where': 'also on the W side at the corner entrance', 'col': '#2d2a28'}],
  features=['turning circle in front with a grass island', 'small spruces beside the steps, wooden bench, red shrubs', 'NO PARKING signs'], recognise=['grey and black piano keys between brick bands', 'dark sloping hat']))

A.append(B(97340701, 2, 'sports_centre', src=f'umoncton.ca ceps.JPG and ceps_01.jpg; {TOUR} 340-372, 900-912 s; {KV} 1524305/180-182, 1563265/244, 1929269/47-50; {AER1}', date='undated / 2025-04 / 2019-06', conf='high',
  real_name='CEPS Louis-J.-Robichaud (brick part), 40', front='S-SE (164 deg) to avenue Antonine-Maillet; entrance at about (-496,-2188)', height_m=11,
  facades_seen=['S', 'W', 'E'],
  massing='heavy blank brick boxes of slightly different height, 9 to 12 m; the letters box 34 m wide is the most forward, E of it a recessed two-storey glazed entrance wing 28 m wide, then a higher box at the E end with ribbed metal around its top',
  cladding={'main': mat('brick', '#7d5f4c'), 'tops': mat('ribbed metal', '#4b403a'), 'entrance_bands': mat('ribbed metal', '#6a3b36'), 'strip': mat('metal', '#2a66c8'), 'trim': mat('metal', '#3a3532')},
  windows='only in the entrance wing: upper floor 4 to 5 white-framed windows 3 x 1.6 m between brick piers',
  roof={'form': 'flat, white', 'col': '#c8c3bd', 'plant': 'a few units'},
  ground_floor='entrance wing: ribbed dark red-brown band at the roof, windows, a sloping ribbed canopy 1.5 m deep over the whole width, below it four white double doors at the W end and dark brick; a bright BLUE metal strip 1.2 m wide fills the joint to the letters box from ground to roof',
  signs=[{'text': 'CEPS', 'where': 'letters box, right part, at eye height, line 1, 0.7 m', 'col': '#2b2624'}, {'text': 'LOUIS-J.-ROBICHAUD', 'where': 'line 2, 5 m wide', 'col': '#2b2624'}, {'text': 'white oval badge with a plain blue and yellow bird head, below it U DE M', 'where': 'above the letters, 4 m high. Use a simple oval, not the club logo.', 'col': '#ffffff / #2a50b0 / #e6b32a'}],
  features=['pink crab apples and purple maples along the wall', 'globe lamps', 'drop-off lane with yellow hatching', 'picnic table'], recognise=['brown windowless brick', 'blue strip', 'yellow corner of the hall next door']))

A.append(B(674022808, 1, 'sports_centre', src=f'{TOUR} 900-908, 316 s; {KV} 1524305/180; {AER1}', date='2025-04 / 2019-06', conf='high',
  real_name='CEPS field house (indoor track)', front='W (254 deg), 53 m, closes the view up avenue Antonine-Maillet from the W', height_m=15, facades_seen=['W', 'N (aerial)'],
  massing='one plain hall 79 x 53 m, the highest part of the CEPS', cladding={'main': mat('ribbed metal, vertical', '#77706a'), 'top': mat('ribbed metal, horizontal, darker', '#5a5048'), 'panel': mat('ribbed metal', '#dba92c'), 'trim': mat('metal', '#4b433d')},
  windows='none', roof={'form': 'flat, dark brown', 'col': '#54463d'},
  ground_floor='at the S end of the W side one ochre-YELLOW field 9 m wide from the ground up to the dark top band, with a dark recessed door group at its foot; the top band 4.5 m high runs across the whole front',
  recognise=['the yellow panel'], note='OSM draws it as a separate unnamed building.'))

A.append(B(98652328, 3, 'university', src=f'umoncton.ca JdeV.jpg; YouTube ScvYJmgR8j0 0-4 s (from W, high); {SLIDE} 37 s; {AER1}; {TOUR} 684-700, 860 s', date='undated / about 2021 / 2017-05 / 2025-04', conf='high',
  real_name='Pavillon Jeanne-de-Valois, 68 rue Notre-Dame-du-Sacré-Coeur', front='S-SE (159 deg), entrance at the E end of the 52 m front, about (-943,-2183)', height_m=9.5,
  facades_seen=['S', 'SE entrance', 'NE court', 'W court', 'NW wing', 'roof'],
  massing='two long wings joined by a cross wing (an H): S wing 2 storeys, 9.5 m, NW-E wing 3 storeys, 11 m; blank stage box at the SE beside the entrance, a little higher',
  cladding={'main': mat('brick', '#cfb07c'), 'glass': mat('dark glass, white frames', '#2b3035'), 'trim': mat('metal', '#e9e8e2')},
  windows='S front: narrow vertical dark slots 0.8 m wide and 5.5 m high, groups of 4 and 5 with 2.5 m between, the rest blank. W court: two rows of small square windows 0.9 m. NE court link: two full-width ribbons 2.2 m high, white frames, one sash in three opens. 3-storey wing W side: groups of 3 dark windows between brick piers on every floor.',
  roof={'form': 'flat, light grey, white edge 0.4 m', 'col': '#a9a19c', 'plant': 'one white box 7 x 6 x 3 m on the N wing, long white unit on the S wing'},
  ground_floor='entrance: glazed strip 4 m wide and full height, 3 lights wide and 7 rows high in white frames, white double door at the bottom, number 68 above it, left of the blank box',
  signs=[{'text': 'JEANNE-de-VALOIS', 'where': 'blank brick right of the glazed strip, 2.5 m above ground, 5 m wide (also at the E side entrance)', 'col': '#4a4038'}],
  features=['bench below the letters', 'two concrete cones 1.1 m high painted blue at the path', 'large maples in front'], recognise=['pale brick with a few tall slots', 'one tall glass strip at the door']))

# ------------------------------------------------------------------ east side
A.append(B(97340382, 4, 'residence', src=f'umoncton.ca 1.5.2.3_lefebvreedifice and IMG_7884; {AER2}; {KV} 1524305/225-229; {FILM} 37-39 s', date='undated / 2019-06', conf='high',
  real_name='Résidence Lefebvre, 15 rue Sainte-Croix. Long and LOW, 3 storeys on a basement that shows at the S end; it is not a tower.', front='S-SE (165 deg) end with the name; daily entrance under a canopy on the W side at the N end', height_m=11.5,
  facades_seen=['E long side', 'S end', 'W long side', 'roof'],
  massing='slab 60 x 15 m running N-S; at the N end a cross wing 20 m to the E, same height, and a one-storey wing with a covered drive-up to the W',
  cladding={'main': mat('brick', '#cbb68f'), 'piers': mat('brick', '#cbb68f'), 'spandrels': mat('panel', '#8d8166'), 'trim': mat('metal', '#5b5650')},
  windows='long sides: projecting brick piers every 1.5 m from ground to roof, in every gap a window 1.1 x 1.4 m on each floor, brown-grey panel between floors; about 40 bays on the W side; cream cornice line 0.5 m',
  roof={'form': 'flat, brown-grey', 'col': '#8b7f7a', 'plant': 'a row of small vents, one box'},
  ground_floor='S end: blank brick, split by one recess 2.5 m wide with a glazed strip and door behind a low brick terrace wall; ends of the N wing are blank',
  signs=[{'text': 'LEFEBVRE', 'where': 'S end, left of the recess, half height, 3 m wide', 'col': '#3b342e'}],
  features=['stands on a grass bank with old maples, purple maples and crab apples', 'blue and yellow board SÉCURITÉ with an arrow on the ring road below it'], recognise=['close-set brick piers like Rossignol, but one long bar']))

A.append(B(98653966, 1, 'university', src=f'{DR} 24-29 s (from NE, high); {FILM} 18-24 s (W entrance, courtyard); {AER2}; umoncton.ca image_2.jpg', date='about 2022 / 2016', conf='high',
  real_name='Centre étudiant, 19 avenue Antonine-Maillet', front='W-NW (about 299 deg) at (-443,-1986) at the end of a straight path; second front into the E courtyard', height_m=8.5,
  facades_seen=['W entrance', 'courtyard', 'NE kitchen side', 'roof'],
  massing='low rambling one-storey building, walls only 3 to 4 m high, almost all one sees is roof: several big hip roofs of different size grown together, ridges 8 to 9 m, turned 45 degrees to each other in the N part; flat service roof with fans on the N side',
  cladding={'main': mat('block and brick', '#c9baa0'), 'trim': mat('wood', '#efefea'), 'glass': mat('white-framed glass', '#5f6d70')},
  windows='bands of white-framed windows under the eaves, white fascia 0.5 m',
  roof={'form': 'hips, slope about 30 degrees, eaves almost at head height', 'col': '#3f5f4f', 'mat': 'shingle', 'plant': 'on the main ridge a white triangular glazed lantern, gable shaped, 5 m wide and 2.5 m high, facing W and E; a slanted roof window field 5 x 3 m on the courtyard side'},
  ground_floor='W entrance: small gabled porch in the same green with white glazed gable and doors, blue post beside it. Courtyard: triangular, opens NE to the church, paved light grey, about 25 red-brown wooden picnic tables, clipped hedge, one purple maple and one globe maple, pole lamp.',
  features=['path to the W entrance lined with young maples', 'delivery yard and parking on the N side'], recognise=['big dark green roofs', 'white glass triangle on the ridge'], note='No lettering was seen.'))

A.append(B(98653982, 1, 'church', src=f'{DR} 24-29 s; umoncton.ca image_2.jpg (gable end behind the picnic tables); Edifices_UMCM.pdf', date='about 2022', conf='medium',
  real_name="Église Notre-Dame-d'Acadie, 23 avenue Antonine-Maillet", front='not known; S end has glazing under a deep eave', height_m=8, facades_seen=['roof', 'NE side', 'part of the S end'],
  massing='one plain hall 28 x 16 m along the street, low walls, large hip roof', cladding={'main': mat('block and brick', '#c9b795'), 'trim': mat('wood', '#eceae2')}, windows='few; band of glass at the S end',
  roof={'form': 'hip with a long ridge, same green as the Centre étudiant', 'col': '#3f5f4f', 'mat': 'shingle'}, features=['screened from the street by a dense double row of 15 m spruces (about (-330,-2015) to (-345,-1985))'], note='No cross or bell seen. Unnamed in the map.'))

A.append(B(674022725, 5, 'university', src=f'{COM} 25733987637 and 2021 picture; YouTube ob78U4Lyouo 0-4 s; umoncton.ca Taillon_02; {KV} 1563061/64-72, 1929269/28; {TOUR} 180-186 s', date='2018-01 / 2021 / 2019-06 / 2025-04', conf='high',
  real_name='Pavillon Léopold-Taillon, main block, 18 avenue Antonine-Maillet (rectorate). OSM puts the name on the rear wing 98655903.', front='W-SW (252 deg), 38 m, on avenue Antonine-Maillet', height_m=19,
  facades_seen=['W front', 'S side', 'N side', 'E garden side'],
  massing='5 storeys on a raised basement, flat roof; front block 38 x 15 m, arm of the same height to the E, next wing 4 storeys; long rear wings to the N get lower, see 674022621, 674022594 and 98655903',
  cladding={'main': mat('brick', '#a06a47'), 'base': mat('stone, banded', '#a99f8a'), 'porch': mat('stone, smooth courses with rough bands', '#c2b594'), 'glass': mat('green-blue glass', '#4fa3a5'), 'trim': mat('stone', '#d8d2c2')},
  windows='white sashes 1.1 x 1.7 m with stone sills, single and in pairs with irregular spacing, about 10 across the front on each floor; stone string course under the top floor; basement windows small, white grilles',
  roof={'form': 'flat, thin stone coping', 'col': '#6d6660', 'plant': 'dark brick lift house 6 x 5 x 4 m near the S end, guyed antenna mast 10 m, small white dome'},
  ground_floor='S half of the front: porch 14 m long and 5.5 m high in banded stone with a strip window, then a triangular prow of green-blue glass 9 m high, 5 m wide, with white doors below, then a lower stone wall and a ramp with black rails',
  signs=[{'text': 'LÉOPOLD-TAILLON', 'where': 'porch, upper edge, dark letters 0.5 m on white backing, 6 m wide', 'col': '#1f2430'}],
  features=['two spruces 18 m high left of the entrance loop, clipped round yews and hedge island in front', 'red litter bin and bicycles at the door', 'UNI bank inside'], recognise=['only brown-red brick block of its height', 'pointed glass prow']))

A.append(B(674022621, 4, 'university', src=f'{SLIDE} 77-80 s; YouTube ob78U4Lyouo; {FILM} 39 s', date='2017-05 / about 2021', conf='medium', real_name='Taillon, connecting wing', height_m=15, facades_seen=['E'],
  cladding={'main': mat('brick', '#9a6546'), 'base': mat('stone, banded', '#9b9281'), 'trim': mat('stone', '#d8d2c2')}, windows='white sashes, single and paired, 8 to 9 per floor; two-storey oriel over a stone side door in the inner corner',
  roof={'form': 'flat', 'col': '#8b8984'}, features=['garden with willows, oaks, wooden benches on concrete feet, globe lamps on its E side']))
A.append(B(674022594, 3, 'university', src=f'YouTube ob78U4Lyouo; {FILM} 39 s', date='about 2021', conf='low', real_name='Taillon, N wing', height_m=11, facades_seen=['roof', 'W, far'],
  cladding={'main': mat('brick', '#9a6546'), 'trim': mat('stone', '#d8d2c2')}, windows='white sashes as on the main block', roof={'form': 'flat', 'col': '#b5b0aa'}))
A.append(B(98655903, 1, 'university', src=f'{TOUR} 214-228 s; {FILM} 39 s', date='2025-04 / 2016', conf='medium', real_name='Taillon, low rear wings (gym, services, cafeteria)', height_m=5.5, facades_seen=['W', 'N, far'],
  massing='one-storey flat boxes of 5 to 7 m', cladding={'main': mat('brick', '#c6ab80'), 'trim': mat('metal', '#d9d5ca')}, windows='W side: two groups of 5 dark windows 1.2 x 1.3 m with grey frames in the upper half', roof={'form': 'flat, light', 'col': '#c2bcb4'}, ground_floor='row of parked cars, tall spruce at the NW corner'))
A.append(B(674022824, 1, 'university', src=f'{TOUR} 180 s', date='2025-04', conf='low', real_name='Taillon, side annex', height_m=6, facades_seen=['gable'], cladding={'main': mat('stucco', '#d3c39c'), 'trim': mat('wood', '#e6e2d6')}, windows='few', roof={'form': 'low gable', 'col': '#7a746c'}))
A.append(B(566439605, 2, 'theatre', src=f'{SLIDE} 82 s; Edifices_UMCM.pdf (117 rue du 19-Juin)', date='2017-05', conf='medium', real_name='Studio-Théâtre La Grange', height_m=8, front='gable end; W (252 deg) assumed', facades_seen=['gable', 'part of a side'],
  massing='barn-like box 24 x 10 m with a gable roof', cladding={'main': mat('dark metal panel', '#3a3f44'), 'side': mat('vinyl', '#b9b5a3'), 'trim': mat('wood', '#f0f0ec')}, windows='gable: two white six-pane windows 1.3 x 1.8 m at ground level; more along the side', roof={'form': 'gable, 30 degrees', 'col': '#3c3d3f'},
  signs=[{'text': 'STUDIO-THÉÂTRE LA GRANGE', 'where': 'white board across the gable above the windows, slightly rising to the right in the picture', 'col': '#1e2226', 'board': '#eceae4'}], note='The footprint was chosen by address and place on the campus map; the same picture does not show which end it is.'))
A.append(B(98655909, 4, 'residence', src=f'umoncton.ca medardcolletteedifice and appareil_photo_029; {KV} 1563061/68-72, 1929249/200-205; {TOUR} 171, 1012 s', date='undated / 2019-06 / 2025-04', conf='high',
  real_name='Résidence Médard-Collette, 14', front='N, at the apex of the V, about (-284,-1832), closes the view down avenue Antonine-Maillet', height_m=13.5,
  facades_seen=['N apex', 'W wing N side', 'W end', 'inner court'],
  massing='two wings 40 to 50 m long in a wide V, 4 storeys; entrance tower at the outer corner, 1 m higher; the walls go in and out by 0.5 m every 6 m',
  cladding={'main': mat('brick', '#cfae74'), 'stripes': mat('brick', '#4a2f27'), 'tower': mat('white panel and glass', '#dfe3e4'), 'dormers': mat('metal', '#c9d3da'), 'trim': mat('metal', '#d5d8d8')},
  bands='ground floor striped: 6 to 7 dark brown courses 0.3 m high on buff, all round; the two pylons beside the entrance tower striped to the full height',
  windows='double and triple white sliders 1.8 x 1.3 m, one per 3.5 m; on every other bay the top-floor window sits in a white-grey metal box that rises 0.8 m above the roof edge like a flat dormer',
  roof={'form': 'flat', 'col': '#8b8984'},
  ground_floor='N entrance: tower 5 m wide with white framed glass on 4 floors, blue-dark panes, white flat canopy with round post, glazed doors; court side: a second glazed door in the inner corner',
  signs=[{'text': 'MÉDARD-COLLETTE', 'where': 'buff brick left of the tower between 2nd and 3rd floor, 5 m wide; again on the W end wall', 'col': '#3a2a24'}],
  features=['two blue spruces 12 m high in front of the W wing, benches, red picnic tables', 'black lamp posts with globes'], recognise=['brown and buff stripes', 'metal hats along the roof']))
A.append(B(97340379, 3, 'residence', src=f'umoncton.ca palandryedifice; {KV} 1524305/253, 1530205/252; {SLIDE} 67 s', date='undated / 2019-06 / 2017-05', conf='high',
  real_name='Pavillon Pierre-Armand-Landry, 9 rue Sainte-Croix', front='SW (236 deg) to the loop of rue Sainte-Croix', height_m=11.5, facades_seen=['SW', 'S end', 'E side'],
  massing='bar 63 x 13 m, 3 storeys (4 where the ground falls to the SE), short arm to the NE; stair tower a third from the N end stands 1 m forward and 1.5 m higher',
  cladding={'frame': mat('concrete, white', '#dcd8cc'), 'infill': mat('brick', '#c8b48e'), 'tower': mat('brick', '#6a5344'), 'lift_head': mat('panel', '#e4e3dd'), 'trim': mat('metal', '#4a4642')},
  windows='white concrete posts every 3.6 m, floor slabs visible as thin lines; in each field a tall window 1.4 x 2 m on one side, brick on the other; SE end: three stacked concrete balconies with iron rails',
  roof={'form': 'flat', 'col': '#7d7871', 'plant': 'white lift head'}, ground_floor='entrance under a flat white canopy at the stair tower; above it a tall field of dark vertical slats with a few red and one blue square; bench',
  signs=[{'text': 'PIERRE-A.-LANDRY', 'where': 'blue and white board 1.5 x 3 m at the drive: studios étudiants, éducation permanente, centre de jour L’Éveil', 'col': '#ffffff', 'board': '#2646b0'}],
  features=['day-care yard behind: black fence, white plastic greenhouse tunnel 15 x 6 m, community garden plots NE of the car park', 'day-care signs RÉSERVÉ - GARDERIE 10 MINUTES MAX'], recognise=['white concrete grid, the only one on campus']))

# ------------------------------------------------------------------ stadium
A.append(B(403195814, 1, 'stadium', src=f'{COM} 38794724080; {TOUR} 344-580 s; {KV} 1929269/47; {SLIDE} 52 s; {AER1}', date='2018-01 / 2025-04 / 2019-07', conf='high', real_name='Stade Croix-Bleue Medavie: roofed W stand', front='E (74 deg) to the track', height_m=16,
  massing='137 m long: concrete base wall 3 m, about 20 rows of seats, above them a glazed box level 3 m high, then a cantilever roof over the middle 90 m, front edge higher than the back, no columns in front; open seats at both ends',
  cladding={'roof_edge': mat('metal', '#1f3f9e'), 'soffit': mat('metal deck', '#cfc9b8'), 'concrete': mat('precast', '#cabb9a'), 'boxes': mat('dark glass', '#30383c'), 'back': mat('metal and brick', '#7d5a48')},
  seats='blue #2f7fc4, light blue #7fb6dc, black #24282c and some yellow #d9b93a, scattered; yellow and light ones more frequent at the top',
  roof={'form': 'single slope, deep blue fascia 1.8 m high on all sides, dark steel ribs every 9 m below, floodlights in a row', 'col': '#2447a5'},
  ground_floor='S end: brown brick stair tower 6 x 5 m, 12 m high, broad concrete stair running up behind it, white garage door and doors in the brick base; a service road passes between the stand and the CEPS, crossed by a light metal footbridge',
  signs=[{'text': 'STADE CROIX BLEUE MEDAVIE STADIUM / UNIVERSITÉ DE MONCTON', 'where': 'brick tower, S side, 4 lines, 4 m wide', 'col': '#2a2523'}], recognise=['long deep blue roof seen from everywhere on campus'], facades_seen=['E', 'S', 'top']))
A.append(B(674022752, 1, 'stadium', src=f'{TOUR} 420-572 s; Commons New moncton stadium.JPG; {AER1}; {AER2}', date='2025-04 / 2010-07', conf='high', real_name='Stade Croix-Bleue Medavie: open E stand', front='W (253 deg) to the track', height_m=12,
  massing='106 x 28 m open steel stand without roof, 7 blocks, 6 dark stair mouths a third of the way up, tube rail along the top', cladding={'frame': mat('galvanised steel', '#b8bcbf'), 'base': mat('concrete', '#c9c4b8')},
  seats='lower half grey benches and dark seats, upper half white and light blue #8cc0e2 mixed with blue #2f86c9, white lines of stairs', roof={'form': 'none', 'col': '#a9adb0'}, features=['four light masts 32 m behind it with 3 x 6 lamps'], facades_seen=['W', 'top']))
A.append(B(674022759, 0, 'stadium', src=f'{TOUR} 388-590 s; {COM}; {AER1}', date='2025-04 / 2018-01', conf='high', real_name='Running track and field (footprint, not a building)', height_m=0,
  massing='8-lane 400 m track round an artificial field', cladding={'track': mat('rubber', '#b4503f'), 'apron': mat('rubber', '#3f7a74'), 'field': mat('artificial turf', '#3f7a35'), 'lines': mat('paint', '#f2f2ee')}, roof={'form': 'none', 'col': '#b4503f'},
  features=['football and soccer goals, low black chain-link fence', 'scoreboard at the SE end, about (-338,-2250): dark board 7 x 5 m between four black posts whose hooked tops stand 5 m higher, white head STADE CROIX BLEUE MEDAVIE STADIUM', 'grass bank with a wide concrete stair on the S side', '8 light masts, 4 on each long side', 'warm-up straight W of the CEPS (OSM track -552,-2366), red'], facades_seen=['all']))

# ------------------------------------------------------------------ Morton Avenue
A.append(B(98967287, 2, 'university', src=f'Commons CFMNB.jpg; {AER1}; {DR} 15 s; {KV} 1563257/103; Edifices_UMCM.pdf', date='2010-11 / undated / 2019-06', conf='high',
  real_name='Pavillon J.-Raymond-Frenette: medical school (SW half) and National Research Council (NE half), 100 rue des Aboiteaux', front='S-SE (146 deg) to Morton Avenue behind a strip of trees', height_m=8, facades_seen=['S', 'E end', 'curved W part', 'drum', 'NRC front (aerial)'],
  massing='SW half: white 2-storey box, its W part a low curve of dark glass; on the roof a white DRUM 12 m across and 4 m high and beside it a higher white block with a sloping top; dark grey box behind. NE half: separate long curved blue-glass front, 2 storeys, ending at the E in an oval glass drum 14 m across under a flat white oval roof.',
  cladding={'main': mat('metal panel', '#e9eae9'), 'red': mat('metal', '#c0392b'), 'glass': mat('dark glass', '#23292d'), 'nrc_glass': mat('blue-green glass', '#6b97a8'), 'rear': mat('metal', '#4a4744'), 'trim': mat('metal', '#a83232')},
  windows='S front: two rows of square windows, above each floor a RED steel sunshade 1.5 m deep over the full width; corner fully glazed; E end wall 22 m blank white with 7 tall dark slots 0.9 x 6 m, 2.2 m apart; drum with a ribbon of square panes round it',
  roof={'form': 'flat, light grey, thin red edge line; NRC roofs white', 'col': '#b9babb'}, ground_floor='entrance under the lower sunshade in the S front; free-standing grey steel portal at the W end',
  signs=[{'text': 'J.-RAYMOND-FRENETTE', 'where': 'red and white sign board 3 x 4 m with a triangular top on the lawn at the E corner', 'col': '#ffffff', 'board': '#b5342b'}], features=['slender trees between it and the road, spruce wood behind'], recognise=['white box with red shelves', 'white drum', 'blue glass sister building']))
A.append(B(341461522, 3, 'residence', src='KartaView 1526501/88, 90', date='2019-06', conf='medium', real_name='University residence on Morton Avenue (W one)', front='N (341 deg) to Morton Avenue', height_m=8.5, facades_seen=['N', 'W'],
  massing='compact block 36 x 19 m, lowest storey half sunk', cladding={'main': mat('brick', '#6d4a3c'), 'panels': mat('panel', '#b7b7a4'), 'trim': mat('wood', '#e4e0d4')}, windows='3 rows; vertical strips of windows with pale panels between floors, 4 to 5 strips per side', roof={'form': 'very low hip, white eaves standing out 1 m', 'col': '#6a665f'}, features=['two bushy pines on the lawn', 'car park W and E of it']))
A.append(B(341461523, 3, 'residence', src='KartaView 1563257/153-159', date='2019-06', conf='low', real_name='University residence on Morton Avenue (E one), 160', front='N (342 deg)', height_m=8.5, facades_seen=['N, partly behind trees'],
  massing='same type as its neighbour', cladding={'main': mat('brick', '#bfa67c'), 'panels': mat('panel', '#a9b39f'), 'trim': mat('wood', '#e4e0d4')}, windows='as the neighbour', roof={'form': 'very low hip, wide eaves', 'col': '#6a665f'}, features=['tall spruce at the W corner']))
A.append(B(574487712, 4, 'seniors', src='shannex.com FDM.jpg', date='about 2020', conf='high', real_name='Faubourg du Mascaret (Shannex), 171', front='inner garden court to the S', height_m=17, facades_seen=['garden side'],
  massing='very long building of joined wings, 4 storeys in the W part, 2 to 3 in the E; every 12 to 20 m a gabled bay 0.8 m forward', cladding={'stone': mat('stone veneer', '#8f8b82'), 'stucco': mat('stucco', '#cfc5b0'), 'gables': mat('stucco', '#ddd3bb'), 'porches': mat('wood', '#5b2f28'), 'trim': mat('stucco', '#e2dac6')},
  bands='each bay: windows on grey stone, floors separated by beige stucco bands', windows='dark-framed double windows 1.8 x 1.5 m', roof={'form': 'steep hips and gables, dark brown-grey shingles, small square cupolas with pyramid caps on the ridges', 'col': '#4a4240', 'mat': 'shingle'},
  ground_floor='two flat dark red-brown drive-under porches on square posts', features=['cream gables with a round or half-round white vent', 'octagonal gazebo with a two-tier roof', 'garden with curved asphalt path, small blue spruces, dry stream bed'], recognise=['chateau-like roofs with cupolas']))
A.append(B(722614325, 6, 'seniors', src='KartaView 1524305/152', date='2019-06', conf='high', real_name='Faubourg du Mascaret, 6-storey apartment house', front='S (162 deg) and W', height_m=22, facades_seen=['S', 'E'],
  massing='block 38 x 33 m, 5 storeys and a mansard storey', cladding={'main': mat('stone veneer', '#8a8379'), 'upper': mat('brick', '#a3937c'), 'balconies': mat('metal', '#4b2a26'), 'gables': mat('stucco', '#ddd3bb'), 'trim': mat('stucco', '#c9bda4')}, windows='dark double windows in regular rows, 7 to 8 per side; stacks of dark red-brown balconies at the corners',
  roof={'form': 'mansard, dark brown, one cream gable per side breaking through', 'col': '#443b39'}, ground_floor='flat canopy porch on the S side, car park in front'))

# ------------------------------------------------------------------ south of the highway
A.append(B(97518394, 5, 'hospital', src='YouTube 5027U9PkSFI 372-412 s; gbA0olv32gw 46-49 s (drone); Commons 2006 picture', date='2026-05 / 2020 / 2006', conf='high',
  real_name="Centre hospitalier universitaire Dr-Georges-L.-Dumont, 330 avenue de l'Université", front='E (74 deg) to Université Avenue', height_m=21, facades_seen=['E slab', 'N tower', 'NW extension E side', 'roof'],
  massing='(a) long 5-storey slab beside the avenue, from about (-694,-1232) S to (-650,-1090); its N end is a corner tower one storey higher; stair towers of darker concrete every 20 m rise 2 m above the roof; further wings of 4 to 5 storeys behind. (b) NW extension of 2020 (x -779..-697, z -1294..-1172): a flat box 85 m long and 14 m high. (c) low older parts to the S.',
  cladding={'slab': mat('precast', '#b3aea2'), 'towers': mat('precast', '#77726b'), 'ext_white': mat('metal panel', '#dfe4ea'), 'ext_dark': mat('metal panel', '#3b3a41'), 'ext_base': mat('concrete', '#bdb9ae'), 'trim': mat('metal', '#8b877f')},
  windows='slab: one ribbon 1.5 m high per floor in each bay between two stair towers, 6 bays, dark glass; extension: three big blank white fields 20 x 8 m framed by charcoal piers and beam, a few small yellow-lit windows at the foot, long strip of low windows in the base',
  roof={'form': 'flat; extension light grey with a dozen small ventilators', 'col': '#8d9498', 'plant': 'long green-grey plant storey on the rear wing'},
  ground_floor='main drive loop in the inner corner between tower and extension, dark glazed connector two storeys high above it',
  signs=[{'text': 'H', 'where': 'white letter 2.5 m high near the top of the N tower, on its N and its E side', 'col': '#ffffff'}, {'text': 'white banner with a small blue-green motif', 'where': 'third floor of the tower, both sides, no wording needed', 'col': '#e8eef2'}],
  features=['terraced car parks to the avenue, green P sign, lift gates'], recognise=['stepped grey slab with the white H at the corner', 'white and charcoal extension'], note='Oncology centre: not identified in a picture. The task named relation 1582512744; that is the site outline, this is the building.'))
A.append(B(1582512830, 1, 'industrial', src='mcw.com New Energy Centre; KartaView 1528497/0-9 (chimney from the highway)', date='about 2010 / 2019-06', conf='medium', real_name='Hospital energy centre', front='N (6 deg) towards the highway assumed', height_m=9, facades_seen=['one long side'],
  massing='long flat hall 55 x 24 m', cladding={'glass': mat('glass grid', '#3a4a4e'), 'piers': mat('precast', '#a8a69e'), 'base': mat('brick', '#b89f7c'), 'trim': mat('metal', '#e3e2dc')}, windows='4 bays 10 m wide fully glazed in a small square grid from ground to roof between grey piers; at one end 2 bays with pale louvres above a beige wall',
  roof={'form': 'flat, white edge', 'col': '#b9b7b0'}, features=['round brown chimney 30 m high, 2.8 m across, four thin flues on top, at (-803,-1440): landmark on Wheeler Boulevard']))
A.append(B(1582512788, 6, 'construction', src='YouTube 5027U9PkSFI 371-403 s; map tag (opening 2032)', date='2026-05', conf='high', real_name='Atlantic Science Enterprise Centre, under construction', front='W to the avenue', height_m=26, facades_seen=['NW', 'W'],
  massing='bare frame of 6 concrete floors on columns every 8 m, open sides, scaffolding stairs, orange-red netting round the top NW corner', cladding={'main': mat('concrete', '#8f8d88'), 'net': mat('fabric', '#d8452e')}, roof={'form': 'none', 'col': '#8f8d88'}, windows='none yet',
  features=['yellow-orange tower crane about 45 m high beside it at the W', 'white site cabins, blue hoarding, fence']))
A.append(B(97518496, 6, 'offices', src='YouTube 5027U9PkSFI 410-414 s', date='2026-05', conf='medium', real_name='Gulf Fisheries Centre, 343', front='W (254 deg) to the avenue', height_m=21, facades_seen=['W', 'S end'],
  cladding={'main': mat('precast', '#8b7f6d'), 'trim': mat('precast', '#c3b89f')}, windows='paired windows 1.4 m wide with white blinds in 6 regular rows between shallow piers', roof={'form': 'flat with a light cornice', 'col': '#8b8984'}, massing='stepped slab along the street'))
A.append(B(750310836, 5, 'hospital', src='YouTube 5027U9PkSFI 407-416 s', date='2026-05', conf='medium', real_name='27 rue Providence', height_m=17, facades_seen=['N', 'E'],
  cladding={'main': mat('brick', '#b08a55'), 'trim': mat('concrete', '#c9bfa6')}, windows='5 rows of plain windows, thin light sills, about 9 per side', roof={'form': 'flat', 'col': '#8b8984'}, massing='plain block'))

# ------------------------------------------------------------------ grounds and roads
G = {
 'method': 'positions in game metres, read from camera positions and the aerials: plus or minus 12 m unless stated. Compass sides checked against two directions of travel.',
 'universite_avenue': {
   'section': 'two lanes, 8 m between kerbs, one unbroken yellow centre line, no parking; turning lanes only at rue Clément-Cormier / Antonine-Maillet, at the library car park and at Morton',
   'sidewalk': 'ONE sidewalk, on the campus (NE, later E) side only, light concrete 1.8 m, behind a grass strip of 2 to 3 m; W/SW side: kerb, then grass',
   'lamps': 'campus side, about every 45 m: grey steel pole 9 m with one flat hat-shaped lamp on top (inverted cone, 0.8 m), square concrete foot. On the S curve instead galvanised poles with a long curved arm, on round concrete feet. No overhead wires N of the highway bridge.',
   'trees': 'W/SW side: single row of maples and lindens 8 to 12 m high every 12 to 18 m, some gaps, purple maples among them; campus side: older, looser, birch, maple, willow, crab apple, purple maple, blue spruce',
   'west_side': 'open playing fields sloping down to Halls Creek and Wheeler Boulevard: mown grass, no fence. At about (-890,-1955) hammer cage of six 7 m steel posts with green net and a round throwing circle; at (-795,-1865) red long-jump runway 45 x 2 m with a small white hut with a black roof; ball diamond with red-brown infield at (-668,-1646); view over the city behind',
   'junctions': 'zebra crossings with sharks teeth at both mouths of the library car park, at Antonine-Maillet S end (long zebra across its mouth), at the arena drive (-1008,-2045) and at the Morton end; stop signs ARRÊT-STOP',
   'bus': 'glass shelter with a round roof on the campus side at the W mouth of the library car park, about (-672,-1822); another on the opposite side near Clément-Cormier (-598,-1742); stops also at Rossignol and on Morton at Pascal-Poirier',
   'south': 'from rue Clément-Cormier S: bridge over the creek, bridge over Wheeler with low concrete parapets, traffic signals on curved white mast arms, then hospital on the W and the construction site on the E side; wooden poles with wires on the E side from there on'},
 'south_entrance': {
   'sign': 'at about (-520,-1674) on the E lawn just S of the Antonine-Maillet junction, facing W: rough aggregate concrete base 8.5 m long, 2.2 m high with two square openings below, on it a panel 7.5 x 1.7 m with a shallow arched top: upper field white UNIVERSITÉ DE MONCTON, lower field light blue #a9c9e6 CAMPUS DE MONCTON, letters dark blue #23367a, at the left end three slanted bars yellow over blue. Day lilies and round yews at its foot.',
   'flags': 'four white poles 10 m on concrete drums in a loose square at about (-508,-1642): Canada, New Brunswick, Acadia, university (white with the three bars)',
   'banners': '14 white poles 9 m, 8 m apart, on the OUTER (W) side of the curve from (-530,-1590) to (-556,-1700), each with a tall narrow flag, blue #2347a8 and yellow #e3bb2f in turn, behind them a clipped hedge 1.2 m high (green, red in autumn). The first thing one sees coming up from the bridge.',
   'trees': 'one huge spreading willow or elm between sign and tower, group of 15 m spruces and a big purple maple N of the junction, grass hill'},
 'nw_entrance': 'corner of Morton: the same sign again at about (-1118,-2140) on the lawn in front of the environment pavilion, 5 poles in front of it: Canada, New Brunswick, Acadia, university and a fifth, white and red, not legible, two flat round yews. Signals at (-1162,-2130), arena car park opposite with bare rows of trees on islands.',
 'morton_entrance': 'rue Pascal-Poirier from the signals at (-708,-2403): two lanes between big car parks (W: full of cars; E: warm-up track and wood), low wall of grey blocks with a rail on the E side at (-682,-2309), then the lawn of the Bouchard pavilion ahead',
 'antonine_maillet': {
   'section': 'internal two-lane street 7 to 8 m, unbroken yellow line, kerbs, patched asphalt, 30 km/h signs with the word CAMPUS, sidewalk on the N/E side along the CEPS, stadium and Taillon, on the S side past Bouchard; lamps as on the avenue',
   'crossings': 'zebras with sharks teeth every 60 to 80 m; at (-303,-1920) in front of Taillon a RAINBOW crossing: white field 12 x 3 m with six slanted bars red, orange, yellow, green, blue, violet (2019, still white base later: wear not known)',
   'trees': 'rows of locust and maple between street and car parks S of the CEPS, dense spruce screens at (-330,-2000) and W of Cadieux; old maples on the slope from the S entrance up to Taillon',
   'fence': 'stadium: black iron fence 2.2 m with a frieze of rings, brick piers 0.9 m square and 2.8 m high every 25 m and at the gates, along the whole S curve from (-470,-2190) to (-350,-2190); pavement of grey blocks with light triangles in front of it 4 m wide; 5 flag poles inside at about (-420,-2207): Canada, New Brunswick, Acadia, university, team (blue and gold)',
   'racks': 'spiral bicycle rack in black tube in the shape of a penny-farthing, with a round blue bicycle sign, at the stadium gate (-462,-2196)'},
 'plaza': {
   'name': 'Place Clément-Cormier', 'where': 'at about (-704,-1866), between library and avenue',
   'detail': 'half-round platform with three broad low concrete steps to the S; floor of blue, yellow and dark mosaic squares; at the back a grey curved arch 7 m wide lettered PLACE CLÉMENT-CORMIER on two round blue columns 3 m high with a white disc, below it a blue board INFORMATION with a campus map; tear-shaped asphalt drive with a grass island in front, tall blue banner pole at its mouth; behind it an open-air theatre: four concentric arcs of light stone benches, 15 to 40 m long, in the grass slope up to the library'},
 'statue': 'Clément Cormier (1910-1987), founder: bronze figure 2.4 m in a long robe, standing, on a grey granite plinth 2.2 m high with a wider foot, at about (-744,-1878), facing SW; it stands in a square lawn framed by a light paved path 14 x 14 m, with round clipped shrubs behind and a low granite name wall 3 m long in front; a straight diagonal path runs from the sidewalk past it to the plaza',
 'signs': 'wayfinding posts: blue #2352b8 tube 4 m, white disc with a yellow i, two curved light-blue boards with dark blue, orange and red lines, small map; blue road signs with white boxes at drives; blue and yellow SÉCURITÉ boards; no-entry signs at the heating plant loop',
 'lamps_other': 'paths: black post 3.8 m with a white globe; car parks: 10 m pole with two hat lamps on a yellow painted concrete foot; Taillon and Médard-Collette: ornamental black posts with an acorn lamp',
 'benches': 'wooden slats on concrete feet in the lawns, blue-grey steel benches at Rossignol, red-brown picnic tables everywhere near the Centre étudiant, Médard-Collette and CEPS',
 'lawns': 'the middle of the campus is one big rolling lawn: between library, Rossignol and Arts (hollow, falls to the avenue), and between Cadieux, Centre étudiant and Lefebvre. Asphalt paths 2.5 m, slightly curved, cross it. Full of dandelions in May. Keep the hollow behind the heating plant free of trees except three small spruces and one round maple.',
 'roundabout': 'allée des Arts between Rossignol, Arts and CTSS: small asphalt circle 20 m with a grass and shrub island, disabled bays painted blue, yield signs, two painted concrete cones (one blue, one worn) at the path to the library',
 'car_parks': 'library lot (-630,-1831): grey, yellow lines, one island with two small round maples; big worn lots N of Ingénierie and CTSS (-861,-2238; -744,-2282), almost pink old asphalt; Taillon lot (-364,-1880) with trees between it and the street',
 'woods': 'mixed wood of birch, poplar, maple and spruce 12 to 16 m high along both sides of Morton Avenue from Crowley Farm Road to the university residences, right up to 6 m from the kerb, dark spruce wall behind Frenette; E of the stadium wood to Somerset Drive',
 'millennium_eco_park': {
   'where': 'between Lafrance, Landry, Hillside Drive and rue Clément-Cormier, plus the pond S of that street (OSM park 295040520, pond 295040521)',
   'look': 'rough meadow with more than 600 trees and shrubs in loose groups, mown paths and gravel tracks, picnic benches; rows of about 25 slim poplars 14 m high at about (-383,-1624)',
   'works': [['Entrée, Nils-Udo 2002', -365, -1652, 'triangle of flat stones between two dense hedges of cranberry bush (deep red in autumn), three boulders, one 2 m long at the front'], ['Absorption, Francine Larivée 2004', -338, -1605, 'ring of tall willow stems grown into a green dome 10 m high, round stepping stones inside'], ['Sarcophage pour un orme, Paul Griffin 2012', -301, -1640, 'elm trunk 7 m long completely covered with nails, silver grey, on two timber blocks'], ['Pawakan, Ned Bear 2012', -267, -1700, 'face 1 m high carved into a living maple'], ['gazebo', -272, -1631, 'square wooden pavilion 7 m, brown shingle pyramid roof with a small lantern, lattice corners, grey with age'], ['Renaître, Bob Verschueren 2012', -243, -1604, 'oval bowl 16 x 10 m lined with grey-blue stones, a straight earth path across its middle']],
   'positions': 'read off the illustrated park map by fitting 7 known points: plus or minus 20 m', 'pond': 'irregular, 1900 m2, reed edge, gravel path from a zebra on rue Clément-Cormier at about (-351,-1505)'},
 'morton_avenue': {
   'section': 'four lanes, about 14 m, one unbroken yellow centre line, broken white lane lines, kerbs with a wide concrete gutter; signals with yellow boxes at Pascal-Poirier and McLaughlin; three lanes on the hill to the highway bridge',
   'south_side': 'concrete sidewalk 1.6 m behind 1.5 m of grass over the whole length; steel lamp posts with a short arm, no wires',
   'north_side': 'wooden poles 11 m with wires and arm lamps; from Pascal-Poirier E also a sidewalk; W of it grass shoulder and path (medium confidence)',
   'faubourg': 'N side at about (-470,-2487): entrance sign of grey stone and buff brick, 4 x 3 m, cream panel FAUBOURG du Mascaret with a red light strip below; black iron fence between short grey stone piers with light caps, 90 m to each side',
   'banners': 'small blue banners with a yellow motif on some S-side lamp posts near the campus'},
 'clement_cormier_street': 'two lanes, yellow line, no sidewalk W of the park, asphalt shoulder; dark lamps on wooden poles with one wire on the S side; meadow and young trees both sides, creek and highway to the S; signs shared route for bicycles',
 'halls_creek': 'ditch-like creek through brown reeds along the highway, marsh E of the avenue bridge',
 'colours_season': 'pictures are from April/May (bare trees, 2025-26), June (2019), July-August and January; the hex values are by eye from daylight pictures, the aerial umcm.jpg is over-saturated and was not used for colour'}

save('campus', {'seen': len(A), 'total': len(A) + 1, 'years': '2006-2026, mostly 2014-05, 2018-01, 2019-06, about 2021, 2025-04, 2026-05',
  'gaps': 'Not seen: 9366218 (residential street W of the highway, not a campus building), the back (NE side) of the library and of Clément-Cormier except from the air, the front of the church, N and E sides of the CEPS, S and W sides of the hospital, the oncology centre. Ordinary houses and shops on Morton E of the residences and on Université S of Wheeler were not surveyed one by one. Heights are estimates from proportions except Lafrance (41 m).'}, A, G)
