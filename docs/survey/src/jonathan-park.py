import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from importlib import import_module
W = import_module('survey-write'); B = W.B
K='KartaView 53142/'; D='2017-03'; T={'mat':'vinyl','col':'#f0efea'}
def H(id,col,src,conf='medium',st=2,**k): return B(id,st,'house',src=K+src,date=D,conf=conf,cladding={'main':{'mat':'vinyl','col':col},'trim':T},**k)
b=[
H(672584352,'#dcc288','182,184','high',facades_seen=['S','E'],windows='white, grid muntins, 3 upper windows, middle one under a small gable',roof={'form':'gable, ridge parallel to the street, small centre cross-gable','col':'#3d3c3b'},features=['full-width covered front porch with white posts and railings','6 ft wooden fence round the side yard']),
H(672585273,'#c9bfa6','182',facades_seen=['W','S'],roof={'form':'front gable','col':'#5b554e'}),
H(672584623,'#d8d4c6','186',facades_seen=['E'],roof={'form':'gable with front gable','col':'#4c4a48'}),
H(672584524,'#4a5258','186','high',facades_seen=['E'],windows='five white windows across upstairs',roof={'form':'gable, ridge parallel to the street','col':'#35363a'}),
H(672584815,'#7c2c2c','186,188','high',facades_seen=['E'],roof={'form':'gable with cross-gable','col':'#38383a'},features=['front porch with white posts']),
H(672584256,'#33405a','186,188',facades_seen=['E'],roof={'form':'gable, two front gables','col':'#36373b'},features=['attached garage with white door']),
H(672585076,'#d6b465','188,190','high',facades_seen=['S','E'],roof={'form':'gable with front gable over the garage side','col':'#4a4440'},features=['front porch','attached garage']),
H(672585743,'#8e2427','188,190','high',facades_seen=['S','E'],windows='white, round-topped window over the entrance',roof={'form':'cross gable','col':'#3b3a3c'},features=['attached single-storey garage, white door']),
H(672585213,'#6a5644','188,190','high',facades_seen=['S','E'],roof={'form':'gable with cross-gable','col':'#3f3a37'},features=['garage in front']),
H(672585338,'#dad6c9','190,192','high',st=1,facades_seen=['S','E'],roof={'form':'steep front gable, large','col':'#4d5355'},note='1.5-storey, garage door in the gable front'),
H(672585133,'#4b5554','188','high',facades_seen=['W','S'],windows='white with grids, large pair in each front gable',roof={'form':'several front gables','col':'#3a3c40'},features=['TURQUOISE front door']),
H(672584722,'#454d4b','198',facades_seen=['S','E'],roof={'form':'gable, ridge to the street','col':'#38393b'}),
B(654340626,2,'semi-detached',src=K+'198',date=D,conf='medium',cladding={'main':{'mat':'vinyl','col':'#a9a08f'},'trim':T},roof={'form':'gable with paired front gables','col':'#4b4845'}),
]
street={
'sources':'Evergreen Drive and Ryan Street from the 2017 pass; real-estate photos on Amiens Drive and Picardie Crescent (rew.ca, viewed only) for the inner streets. Houses in listings are described here as types only.',
'age':'Built about 2010-2025. No old houses except a few 1960s-80s bungalows on the west side of Ryan Street.',
'types':{'two-storey detached with attached garage':.55,'semi-detached / 2-storey pairs':.2,'bungalow (1-storey, attached garage)':.15,'1.5-storey with garage in the front gable':.05,'one-storey townhouse rows (Picardie Crescent, "Village at Jonathan Park")':.05},
'types_basis':'shares are estimates from about 40 houses visible on Evergreen Drive plus 3 listings, not a count of Amiens/Salengro',
'cladding':'Vinyl on every house. Many STRONG, DARK colours: slate/charcoal #4a5258 .22, beige/cream #d8cfb8 .2, greige #a9a08f .13, navy #33405a .1, brown #6a5644 .1, dark red #8e2427 .08, mustard yellow #d6b465 .08, sage/dark green #4f5b50 .05, white .04. ALWAYS crisp white window trim, corner boards, fascia. Grey ledge-stone on the garage front or lower third of about a quarter of houses (more on Amiens Drive).',
'windows':'white vinyl, often with grid muntins, wider than high or square pairs; a small window under a centre gable',
'roofs':'asphalt shingle charcoal #3a3a3c mainly, some brown-grey; pitch about 35-45 deg; ridge parallel to street with 1-3 front cross gables. No chimneys. No hips to speak of.',
'garages':'about 75 %: white panelled doors, single on Evergreen, double (or two singles) on Amiens; projecting forward or flush, usually with its own lower front-gable roof',
'porches':'about half have a covered porch across the entrance half, white square posts and white railings',
'setbacks':'house 8-9 m from the kerb on Evergreen, 10-12 m on Amiens/Salengro; gaps of 4-6 m between houses',
'driveways':'wide dark asphalt, 2 cars, straight to the garage',
'fences':'none in front; wooden 1.8 m board fences around some back yards',
'trees':'very few and small in front yards (1 per 2-3 lots, 2-4 m tall, thin); lawns bare; mixed spruce-birch-aspen woods 10-15 m at the edge of the built area',
'sidewalks':'Evergreen: concrete sidewalk and kerb both sides at the kerb. Ryan Street: sidewalk on the east side (right when going NW), kerb both sides. Inner crescents: not seen',
'poles':'Evergreen and Ryan: wooden poles with wires, transformers and grey cobra lamps on the N/W side (Evergreen) and W side (Ryan), low service poles opposite. Inner streets not seen',
'markings':'Evergreen and Ryan: single yellow centre line plus WHITE EDGE lines; 7-9 m of asphalt, slight curves',
'distinctive':[{'what':'traffic: overhead flashing amber beacon at a crosswalk','x':-7225,'z':-2262,'confidence':'medium'},{'what':'Ryan Street SE of Evergreen','detail':'solid wall of birch, aspen and spruce on the NE side right behind the sidewalk, x -7090..-6880','confidence':'high'}]}
W.save('jonathan-park',{'seen':len(b),'total':'about 40 on Evergreen seen, 0 of 104 individually on Amiens and Salengro','years':'2017-03 (KartaView, snow on the ground), listings 2024-2026','gaps':['No open street-level imagery on Amiens Drive, Salengro Crescent or the inner crescents','OSM has no house numbers here, so listing photos cannot be tied to footprints'],'colour_note':'colours estimated by eye'},b,street)
