import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from importlib import import_module
W = import_module('survey-write'); B = W.B
N='KartaView 510471'; S='KartaView 467140'; DN='2017-08'; DS='2017-06'
def H(i, st, ty, h, mat, col, roof, rcol, conf='high', sides=(), feat=(), src=N, date=DN, win='', **k):
    return B(i, st, ty, src=src, date=date, conf=conf, facades_seen=list(sides), height_m=h, cladding={'main':{'mat':mat,'col':col}}, windows=win, roof={'form':roof,'col':rcol}, features=list(feat), **k)
b=[
H(123535294,2,'YMCA',10.6,'brick','#8b4531','flat','#b3b2ac',sides=('S','W'),win='glass drum at the west corner under a metal crown; long band of glass over low brick',feat=['brick panel with the letter and name','grey metal upper walls to the road','name board on the lawn at the corner of Millennium Boulevard'],src=N+'/1014,1016,1018; moncton.ymca.ca (two levels, 70,000 sq ft)'),
H(297126793,1,'college',9.5,'stucco','#c9a24e','hip with cross gables','#54342f',sides=('N','W'),win='dark shopfront glass behind square yellow posts',feat=['two square cupolas with swept caps','brick feet to the posts'],src=S+'/56-59, 510471/996'),
H(559772792,6,'office',22,'precast fins','#cfc3a4','flat','#3d3a36',sides=('S','E','W'),win='five rows of dark slots between cream fins',feat=['brick ground floor','dark ribbed concrete to the east','blank brick wall and plant room to the west'],src=N+'/976-978, '+S+'/75,76',note='map says 5 levels, the pictures show five over a brick base'),
H(865465245,6,'apartments over shops',20,'siding','#8f9294','flat','#d6d5d0',sides=('E','S'),win='pairs of large dark-framed windows in white bays',feat=['brick shop floor','glass-railed balconies between white, charcoal and brown bays','dark cornices over the bays'],src='Stantec project page; apartments.com aerial',date='2020-2024'),
H(1152513604,6,'apartments over shops',20,'siding','#8f9294','flat','#d6d5d0',sides=('E',),win='as Tannery Place South',feat=['as Tannery Place South, more charcoal'],src='apartments.com aerial; Huddle 2021-06-02 (start of work)',date='2022-2024'),
H(559772779,3,'office',10.5,'ribbed metal','#c9b98a','flat','#8b8780',sides=('S','W'),win='brick ground floor with square windows, few windows above',feat=['dark brick part with recessed cream balconies to the east','big pines in front'],src=N+'/972-974'),
H(559772791,4,'apartments',12,'brick','#7a4a3a','flat','#8b8780','low',feat=['behind the finned tower, seen only as a brown block'],src=S+'/65'),
H(71495408,1,'shops',6.5,'stucco','#cfc3a2','gable with cross gables','#1f8a58',sides=('S','E'),win='shopfronts under an arcade',feat=['bright green metal roof','two wide cream gables with a half-round window'],src=N+'/990,992'),
H(71495375,3,'office',11,'metal','#7b7d7c','flat','#8b8780',sides=('S',),win='single square windows in two rows',feat=['white lower half, grey upper half','white plant room'],src=N+'/990,992'),
H(561658488,1,'warehouse',8.5,'metal','#e6eaea','flat','#b9bab6',sides=('S','W'),win='none; low glass entrance to the west',feat=['thin green edge','on a mown bank'],src=N+'/1008,1009'),
H(575772641,4,'apartments',11.5,'vinyl','#b39d78','gable','#5a544c',sides=('S','W'),win='small white windows',feat=['brown panels up the gable, stone corner, brick-brown foot'],src=N+'/1021-1024'),
H(575772639,3,'apartments',10,'vinyl','#b0a78e','hip','#55544f','medium',sides=('S',),win='white windows',src=N+'/1021'),
H(575772640,1,'store',5,'metal','#7f868a','flat','#8b8780','medium',sides=('S','W'),feat=['car parts store with a blue board'],src=N+'/1026'),
H(674020403,1,'garage',5.2,'metal','#e4e5e2','low gable','#a83a32',sides=('E',),win='four white panelled doors with small panes',feat=['red roof edge'],src=S+'/30,31'),
H(674020603,1,'workshop',5.5,'metal','#dfe1df','low gable','#c3c8c9',sides=('E',),src=S+'/31,32'),
H(575772481,1,'office and store',4.6,'metal','#e6e7e4','flat','#8b8780',sides=('E','N'),win='a few dark windows',feat=['round blue awning over the door'],src=S+'/30'),
H(575772479,1,'store',4.6,'brick','#4a372e','low hip','#3c332c','medium',sides=('N',),feat=['dark building behind big pines at the corner of Millennium/Edmonton'],src=S+'/29'),
H(575772486,1,'petrol station shop',4.2,'metal','#8f6a4e','flat','#8b8780','medium',sides=('E',),src=S+'/22,23'),
H(575772484,1,'petrol station canopy',5.4,'metal','#ecebe4','flat','#ecebe4',sides=('N','E'),feat=['white canopy with a red and yellow edge'],src=S+'/22-24'),
H(674021232,1,'strip',4.6,'brick','#6e5344','low gable','#4d5a68','medium',sides=('E',),win='white-framed shop windows',src=S+'/24,25'),
H(674020865,2,'house',7,'vinyl','#e6e6e1','hip','#5a5854',sides=('S','W'),feat=['brick-red ground floor'],src=N+'/1036'),
H(674020566,1,'house, bungalow',4,'vinyl','#e8e6dc','gable','#4a4846',sides=('E','N'),feat=['wooden deck in front','dark shutters'],src=S+'/15'),
H(674021082,2,'house, foursquare',7.5,'vinyl','#eeeeea','hip','#4a4846',sides=('E','N'),feat=['small roof dormer','brick chimney'],src=S+'/15,16'),
H(674019945,1,'house, bungalow',4,'vinyl','#eceae4','gable','#4a4846',sides=('E','N'),src=S+'/16'),
H(674020440,1,'house, cape',5.5,'vinyl','#a9b4bf','gable','#45464a',sides=('N','E'),src=S+'/17,18'),
H(674020640,1,'house, bungalow',4,'vinyl','#c9d0d4','gable','#7b8790','medium',sides=('N','E'),feat=['white porch'],src=S+'/18'),
H(674020021,2,'house, foursquare',7.8,'vinyl','#b9a98e','hip','#4a4644',sides=('N','E'),feat=['roof dormer','chimney'],src=S+'/17,18'),
H(674021046,2,'house, foursquare',7.4,'vinyl','#ecebe6','hip','#4a4644','medium',sides=('N','E'),feat=['roof dormer','black shutters'],src=S+'/20'),
H(674019904,2,'house, gable',7,'vinyl','#eceae3','steep gable','#55524e','medium',sides=('N','E'),feat=['glazed porch'],src=S+'/21'),
H(674020637,2,'house, foursquare',8,'vinyl','#35383b','hip','#2f3032',sides=('N','E'),feat=['white windows'],src=S+'/20,21'),
H(674020841,1,'house, bungalow',4,'vinyl','#cfd0cc','gable','#6a6a68',sides=('N','E'),feat=['white steps and railing'],src=S+'/21,22'),
H(674020828,2,'house, foursquare',7.4,'vinyl','#8d8f8e','hip','#4f4c49','medium',sides=('N','E'),src=S+'/21,22'),
H(674105512,1,'industrial',4.6,'metal','#d9dcdc','flat','#8b8780',sides=('N','W'),feat=['dark blue foot, pale upper wall','taller white block with the name'],src=S+'/69-72'),
H(674105573,1,'industrial',7.5,'metal','#e2e4e2','flat','#8b8780','medium',sides=('N',),feat=['ribbed white upper wall over a blue foot'],src=S+'/69,70'),
H(297122212,1,'drugstore',6.5,'brick','#b8a58c','flat','#8b8780',sides=('W','S'),win='shop windows at the west corner',feat=['red band'],src=S+'/95,99; aerial 2024'),
H(533253725,1,'gym',8,'metal','#dfe0de','flat','#8b8780','medium',sides=('N','E'),feat=['dark grey block beside a white one'],src=S+'/99; aerial 2024')]
street={'lanes':'two carriageways of two lanes from Mountain Road to the bridge approach, turning lanes at every signal; south of Assomption Boulevard four lanes with a double yellow line, no median',
 'median':'mown grass with a few young trees between the crossings; brick-coloured concrete with pale kerbs near them and all the way from Main Street to Canada Street; low junipers north and south of the railway bridge; shrubs before Cornhill Street; five white flags north of Main Street',
 'edge_lines':'white line 1.5 m from the right-hand kerb (bicycle lane); between Main and St. George Street northbound a second line with hatching; no yellow line on the left',
 'sidewalks':'both sides behind a strip of grass as far as Canada Street, at the kerb northbound between Main and St. George Street; south of Canada Street only on the EAST side',
 'poles':'sub-transmission line on the WEST side from Mountain Road to Pacific Avenue (every pole is on the map); none on the east side, none south of St. George Street',
 'lamps':'tall grey masts with one flat head, both sides, from Mountain Road to Main Street; black scrolled posts with a hanging lantern and two banner bars, both sides, from Main Street to the bridge to Riverview',
 'bridge':'railway bridge at about (-842,730): concrete deck, centre pier, abutment walls with brick panels, two dark boards above','gantry':'black truss with two green signs at about (-690,1046), facing northbound traffic',
 'fence':'low dark posts and rail on the WEST side at about x -1185..-1118','planting':'maples on the east lawns from z -840 to -600, dense hedge of trees z -1230..-930 on the east side, pines at (-930,240) east side, spruces on both banks by the railway'}
W.save('vaughan',{'seen':len(b),'total':88,'years':'2017 (KartaView both ways), 2020-2024 for Tannery Place','gaps':'nothing newer than 2017 for the road itself; houses on the east side north of Edmonton Avenue are hidden by trees'},b,street)
