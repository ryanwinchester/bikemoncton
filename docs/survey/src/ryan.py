import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from importlib import import_module
W = import_module('survey-write'); B = W.B
K='KartaView 53142/'; D='2017-03'; L='realtor.ca listing 30123860 (859 Ryan Street), agent photos incl. drone, viewed only'; T={'mat':'vinyl','col':'#f2f1ec'}
def semi(id,conf,**k): return B(id,2,'semi-detached',src=L,date='listing photos, undated; building not in the 2017 pictures',conf=conf,facades_seen=['S'],
 massing='two mirrored units under one roof on a raised basement, twin front gables',roof={'form':'gable, two equal front gables','col':'#3a3b3d'},
 windows='white with grid bars; half-height basement windows at ground level',ground_floor='small roofed entrance per unit over brown-stained wooden steps and deck; white rectangular box bay',
 features=['NO garage','long asphalt drives between the buildings','open lawn behind, wooden fence at the back'],**k)
b=[
semi(1488730938,'high',cladding={'main':{'mat':'vinyl','col':'#b9bcc0'},'trim':T}),
semi(1488730939,'high',cladding={'main':{'mat':'vinyl','col':'#b9bcc0'},'trim':T}),
semi(1488730937,'medium',cladding={'main':{'mat':'vinyl','col':'#8f9daa'},'trim':T},note='blue-grey, set further back than the other two, woods against its SE side, large paved/gravel parking in front'),
B(312113443,2,'school',src=K+'150,156,160',date=D,conf='high',facades_seen=['S','W'],massing='long flat-roofed blocks of different heights, far back across an open field',
 cladding={'base':{'mat':'brick','col':'#8a4b3a'},'upper':{'mat':'panel','col':'#e6d9a0'},'accent':{'mat':'panel','col':'#2f8f86'},'accent2':{'mat':'panel','col':'#ecebe6'}},
 roof={'form':'flat','col':'#8a8a86'},features=['upper walls are blocks of pale yellow, teal green and white over red-brown brick'],note='seen from about 200 m: colours certain, panel layout not'),
B(672584553,2,'house',src=K+'164,166',date=D,conf='high',facades_seen=['S','W'],massing='older farmhouse-like house, about 1.5-2 storeys, with a lower garage/outbuilding on its left (W)',
 cladding={'main':{'mat':'clapboard or vinyl','col':'#eceae4'},'trim':T},roof={'form':'gables, main one steep','col':'#8b8d8e'},features=['conical shrubs along the front','large bare tree behind','open mown field between house and road'],note='the lower building may be a footprint of its own'),
B(672584842,2,'house',src=K+'181',date=D,conf='high',facades_seen=['E','S'],height_m=7,massing='old 1.5-storey house, plain box, steep gable; long low flat-roofed white garage/annex on its SE side, near the road',
 cladding={'main':{'mat':'clapboard or vinyl','col':'#efeeea'},'trim':T},roof={'form':'steep gable, end facing the road','col':'#8d9294'},windows='small, white-framed, few; one large dark window in the annex',
 ground_floor='door in the gable end toward the road',features=['very close to the sidewalk, about 5 m','gravel/asphalt parking directly off the road','row of large old maples beside it']),
B(672585313,1,'house',src=K+'173',date=D,conf='medium',facades_seen=['E'],massing='small low bungalow set back from the road',cladding={'main':{'mat':'vinyl','col':'#eeede8'},'trim':T},roof={'form':'low gable','col':'#4a4a4a'},features=['pines and birches in front hide part of it']),
B(1488730934,2,'barn / outbuilding',src=K+'173 (left edge)',date=D,conf='low',facades_seen=['E'],cladding={'main':{'mat':'boards or metal','col':'#8b969e'}},roof={'form':'GAMBREL (barn roof)','col':'#55585a'},note='only the end was in view; it could be a building that has since gone'),
]
street={
'observed':'x -6490 to -7240 (Horsman Road to Evergreen Drive), both sides, March 2017. The east end was seen only from Wheeler Boulevard. Everything else is unseen: see gaps.',
'road':{'lanes':2,'surface':'mid-grey asphalt','centre_line':'single YELLOW, CONTINUOUS, not dashed','edge_lines':'solid white both sides, with a paved strip of about 1-1.5 m between line and kerb','confidence':'high'},
'sidewalks':'concrete on BOTH sides, directly against the kerb, NO grass strip, observed x -6594 to -7222; wider on the NE side',
'kerbs':'concrete, both sides',
'poles':'main line on the SW side: tall wooden poles, crossarms, some transformers, grey cobra lamps on long arms over the road; a few bare service poles on the NE side with wires crossing the road',
'hydrants':'red with silver-grey caps and a tall red marker rod, on the NE side behind the sidewalk; seen at about x -6610, -6700, -6785, -6875 (positions approximate)',
'segments':[
 {'x':[-6530,-6490],'what':'Horsman Road junction, looks like a roundabout: curved kerbs, raised splitter island with yellow hatching, zebra crosswalk, grey steel lamp posts, yellow diamond sign, bike sign','confidence':'medium'},
 {'x':[-6840,-6590],'NE':'open mown field to the school, dead level grass, NO trees near the road','SW':'low scrub, 2-4 m, bare in winter, dark woods well behind; no houses','sign':'school-crossing sign with amber beacon and 30 km/h plate, NE side, about x -6610','confidence':'high'},
 {'x':[-6880,-6840],'NE':'field with a few 1 m planted spruces, then a clump of tall pines and spruces at about x -6880','SW':'single spruces','confidence':'high'},
 {'x':[-7090,-6880],'NE':'wall of white-stemmed birch and aspen with spruce, 12-16 m, starting 2-4 m behind the sidewalk','SW':'spruce groups, small white bungalow, grey barn-roofed building','confidence':'high'},
 {'x':[-7190,-7090],'NE':'birch and pine woods up to the semi-detached houses (built after 2017)','SW':'dark spruces, then the white house 672584842 and big maples; bus-stop-like sign at x about -7113 (NE)','confidence':'high'},
 {'x':[-7240,-7205],'what':'Evergreen Drive: crosswalk with overhead amber flashing pedestrian signals on arms from both sides','confidence':'high'},
 {'x':[-4905,-4860],'what':'east end, seen from Wheeler Boulevard only: a dense belt of mixed trees (bare-stemmed birch/aspen with spruce, about 8-14 m) hides Ryan Street completely; a chain-link fence about 1.8 m high runs along the Wheeler side of it; no opening or house visible','source':'KartaView 1279149/153-154, 1279181/126-127 (2018-08), 107556/27-28, 121295/108 (2017-04)','confidence':'high'},
 {'x':[-7420,-7240],'what':'seen only looking ahead: two lanes curving gently, scattered white houses, fewer trees near the road','confidence':'low'}],
'numbering':'odd on the N/NE side, even on the S/SW/W side, rising westward: 701 school, 859 the semis, 1392 Northrup Frye School at (-8358,-3943)',
'listing_text_only':['951 Ryan: 1998 bungalow, vinyl, attached double garage, big detached garage with metal roof, barn (N side, about x -7516; footprint 672585801 or 672585543)','922 Ryan: large villa with TILE roof, detached garage, mature trees, 3.5 acres (S side, footprint not known)','894/896 Ryan: new two-storey semis, 2025 (S side)','1272 Ryan: 1976 house on a treed lot, detached garage','347 Ryan: 1987 two-storey, shed'],
'statistics_note':'No house statistics are given for the unseen parts. Listing texts suggest a mix: older rural houses of 1970-2000 on large treed lots west of Evergreen, with new semis between them. That is an inference from five texts, not an observation.',
}
W.save('ryan',{'seen':len(b),'total':'172 footprints within 45 m of the street, of which 3 others (672584352, 672585273, 672584623) are already in jonathan-park.json','years':'2017-03 (KartaView, snow patches, bare trees); 2017-04 and 2018-08 for the view from Wheeler Boulevard; undated listing photos for the three semis',
'gaps':['x -5267 to -6470: KartaView drove it (53142/106-149, and 51680/56-104) but the pictures are missing from its storage; a sample of 53142 tried again later was still missing','x -4905 to -5267: no usable pictures on the street; its end was seen only from Wheeler Boulevard, through trees','west of x -7240 to the Mountain Road end: no imagery on KartaView or Mapillary'],'colour_note':'colours by eye'},b,street)
