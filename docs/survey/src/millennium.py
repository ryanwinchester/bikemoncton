import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from importlib import import_module
W = import_module('survey-write'); B = W.B
SRC='Mapillary, westbound pass by bendauphinee'; D='2019-06-22'
def H(i, st, ty, h, mat, col, roof, rcol, conf='high', sides=('S',), feat=(), src=SRC, date=D, win='', **k):
    return B(i, st, ty, src=src, date=date, conf=conf, facades_seen=list(sides), height_m=h, cladding={'main':{'mat':mat,'col':col}}, windows=win, roof={'form':roof,'col':rcol}, features=list(feat), **k)
b=[
H(575772579,2,'office',8.5,'precast','#dcd8ce','flat','#c9c6bd',sides=('S','E'),win='square windows in even rows, dark glass bay at the corner',feat=['on a grass bank behind a row of maples']),
H(575772578,2,'office',8.5,'precast','#dcd8ce','flat','#c9c6bd',sides=('S',),win='square windows in even rows',src=SRC+'; LoopNet, 21 Ocean Limited Way (2 storeys, 2010)'),
H(561658489,3,'office',11.5,'precast','#dcd8ce','flat','#c9c6bd','low',sides=(),src='LoopNet, 12 Millennium Blvd (3 storeys, 2007); text only, the look is taken from the two offices opposite',date='undated',win='square windows'),
H(575772577,1,'strip',4.2,'stucco','#a58f82','flat','#8b8780','medium',sides=('N',),feat=['small shops, seen through trees']),
H(674020180,1,'workshop',3.8,'ribbed metal','#b3a88e','low gable','#a0686a',sides=('S','E'),feat=['faded red metal roof','name board on the east wall']),
H(674020701,1,'workshop',4.8,'smooth','#3d3a38','flat','#2a2a2a',sides=('S','E'),win='two wide windows in the brick part',feat=['low red-brown brick office at the west end toward the street','big curved duct on the roof','chain-link fence and rough lot to the east']),
H(674020512,1,'garage',5,'ribbed metal','#6d7276','gable to the street','#75797b',sides=('S','E'),feat=['red eaves','red awning over the door','red sign: Roger B\'s Automotive','white roll-up doors']),
H(674021121,1,'garage',4.6,'ribbed metal','#777c80','flat','#55585a',sides=('S',),feat=['three dark roll-up doors with blue posts between','black awning']),
H(674020192,1,'warehouse',4.6,'board','#a08e69','low gable to the street','#b9bcbb',sides=('S','E'),feat=['white door']),
H(674019983,2,'office',7.3,'horizontal siding','#3d3b3b','flat','#222224',sides=('S','E','W'),win='tall dark-framed windows',feat=['two fieldstone entrance towers with black canopies on posts','names Connetik, Millennium, StanceWise','clipped shrubs, lawn','greyer west wing with slit windows'],src=SRC+' (13 pictures in all along it)'),
H(674019973,1,'office',2.8,'smooth','#e4e2da','low hip','#6e4038',sides=('S','E'),feat=['used-car lot with bunting to the west'],note='name on today\'s map: Lintex Motors'),
H(251085683,1,'warehouse',5.3,'block','#e2e0d8','flat','#8b8780',sides=('S','E','W'),feat=['east to west: white block with black sign, red awning; two tall white doors; dark red mansard, green door; long red-and-white striped awning; pale block; brown brick workshop with a cream awning; brick garage with green sign and two white doors at the west end'],win='few'),
H(251085682,2,'shop',6.2,'vertical metal siding','#3a66a6','gable to the street','#8d9092',sides=('S','E'),win='white windows, two over door and window',feat=['white gable','blue and white sign over the door']),
H(251085681,1,'house',3.2,'stucco','#aba79d','hip','#3a3a3c',sides=('S','E'),feat=['glazed porch to the street']),
H(674020812,2,'office',6.4,'clapboard siding','#93824a','low gable','#4a4642',sides=('S','E','W'),win='ribbon window across the upper floor',feat=['fieldstone ground floor, stone wall on the west part','black outside stair on the east wall']),
H(674020118,1,'office',3,'brick','#7c5342','hip','#3b3d40',sides=('S','E'),win='white window pairs',feat=['porch on white columns','two tall pines']),
H(673983169,1,'warehouse',7.6,'ribbed metal','#393b3e','flat','#2c2d2f',sides=('S','E'),win='few',feat=['tall blank east block with the name Ermen','lower west wing with entrance porch','big boulders on the grass']),
H(674019959,1,'cape',3,'vinyl','#e2e0d8','gable','#5a4a40','medium',sides=('N','E')),
H(674021111,1.5,'cape',3,'vinyl','#dedfdc','steep gable','#6a6460','medium',sides=('N','E'),feat=['window pair in the gable']),
H(674020391,1.5,'cape',3,'vinyl','#a4aebd','steep gable','#5b5350','medium',sides=('N','E'),feat=['pale gable with a small window']),
H(674020293,1,'bungalow',2.8,'vinyl','#d9d0ae','gable','#5b5650','low',sides=('N',)),
H(674020714,1,'shop',3.4,'vinyl','#c9c3b4','hip','#4a4644',sides=('N','E'),win='white windows',feat=['two brown gabled porches with white double doors','black letter-board sign and two spruces at the corner'],note='BJW Electronics on the map'),
H(251085680,1,'factory',8,'metal','#dcd9ce','flat','#9ea6a8','medium',sides=('N','E'),win='none',feat=['grey-blue roll-up doors','green unit on the roof'],note='only the wall toward Tenth Street is seen well'),
H(71495411,1,'factory',7.2,'smooth','#d6cfbf','flat','#b9b3a5',sides=('N','E','W'),win='windows in two rows at the street end',feat=['number 120 on the corner','roll-up doors east','red-brown west wall','three flag poles on the lawn']),
H(71495403,1,'bus garage',8,'metal','#e5e7e6','flat','#b8bcbd',sides=('N','E'),win='none',feat=['five bus doors numbered 1-5','tall panels in magenta, green, blue, yellow','blue-grey block foot'],src='stantec.com project page (Codiac Transit Facility), '+SRC,date='undated; 2019-06-22'),
H(674020704,1,'garage',4.2,'smooth','#4a4b4c','flat','#2f3031',sides=('N','E'),win='white wide windows',feat=['glazed roll-up door']),
H(674020604,1,'office',4.4,'brick','#4a3f39','flat','#2f3031','medium',sides=('N','E'),win='ribbon of white-framed windows',feat=['low glazed front to the street'],note='Comfort Car Care on the map'),
H(674021129,1,'workshop',3.8,'smooth','#55554f','flat','#3a3b3b','medium',sides=('N','E'),win='few'),
H(71495394,1,'warehouse',6.4,'metal','#51463e','low gable','#6a6763',sides=('N','E'),win='few',feat=['fieldstone foot','large unit on the roof','grey company board on the lawn'],src=SRC+'; therightchoicerealty.ca, 160 Millennium'),
H(674020611,2,'house',5.6,'vinyl','#e8e7e2','gable','#5f5c5a',sides=('N','E','W'),win='white sash',feat=['dark shutters','side deck and outside stair to the east']),
H(674019901,1,'shop',3.4,'vinyl','#e4e3dd','low gable','#c2c4c3',sides=('N','E'),win='white windows',feat=['name board: Unplugged Power Systems','blue swoosh on the long wall','wooden steps']),
H(674020324,2,'shop',6,'vinyl','#742824','low gable','#a3a5a3',sides=('N','E'),win='white windows two over two',feat=['long blank red wall to the west','white timber sign frame with a wheel']),
H(98969411,1,'sports dome',14.8,'fabric','#eceeed','air-supported dome','#eceeed',sides=('SW',),src='Wikimedia Commons, DundeeSportsDome.jpg; en.wikipedia.org/wiki/Moncton_Sports_Dome (120 x 36 x 15 m)',date='undated',feat=['low entrance house with green roof']),
]
apt=dict(source='rentcafe.com owner pictures of 280 and 332 Millennium (aerial, uploaded 2026-07); skyscraperpage.com (numbers, dates); CBC (six storeys)',place='from two aerial pictures by proportion, 10 m or so out; only 280 and 332 are numbered in the pictures, 290, 310 and 320 are placed in order',
 look='six storeys, about 95 x 20 m, flat white roof, parapet, stacks of balconies with black rails, wraparound corner balconies, pale entrance tower in the middle, parking lots between. 332: four charcoal floors, two pale ones, pale open boxes round pairs of balconies, brown wood in the tower. 280: two white floors with grey stone at the ends, four charcoal ones with brown panels, white corner frame.')
street={'width_m':11.4,'width_source':'by proportion from pictures: two lanes and two bicycle lanes','lanes':'one lane and one bicycle lane each way; wider with turning lanes at Vaughan Harvey Boulevard and Russ Howard Drive','centre_line':'single unbroken yellow, broken on short stretches','edge_lines':'white, bicycle lane signs on posts on the north side',
 'sidewalks':'NORTH: concrete against the kerb from Vaughan Harvey Boulevard to Russ Howard Drive; west of it 4 m of grass, then the asphalt trail. SOUTH: at the houses near Ninth Street; grass from Tenth Street to Russ Howard Drive; concrete against the kerb from there west.',
 'poles':'main line with cross-arms, transformers and cobra-head lamps on the SOUTH side all the way (left in every westbound picture); lower bare poles on the NORTH side between Ninth Street and number 151. Steel lamps by Vaughan Harvey Boulevard. Side checked again in the 280 Millennium aerial: poles between kerb and building, trail on the other side.',
 'signs':'SportsPlexe board on the north-west corner at Russ Howard Drive; 50 km/h north side by the red barn','guard_rail':'south side at about x -3850 to -3915','planting':'maples on banks both sides by Vaughan Harvey Boulevard; hardly any trees at the workshops; maples in front of number 120; elms and pines near the brick bungalow; mixed wood both sides to Killam Drive',
 'new_buildings':apt,'to_come':'a one-storey retail plaza (246) is advertised for 2027: not built in the game'}
W.save('millennium',{'seen':len(b)-1,'total':40,'years':'2019 (Mapillary), 2026 (owner aerials)','gaps':'nothing at street level after 2019; 4-Plex arena outside not found; east faces of the factories only from an angle; 12 Millennium and houses behind the first row not seen'},b,street)
